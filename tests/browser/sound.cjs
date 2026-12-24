// The sound of the city, drawn into memory instead of played: loud enough to notice, never loud, no clipping.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 480, h: 270, settings: { viewRadius: 320, shadows: false } }), t = suite('sound');
  const r = await p.evaluate(async () => {
    sim.audio.onStart.splice(0); // the songs are files: they cannot be played into memory, and nothing here is about them
    const { audio } = sim, out = {};
    /** Play `f` into a buffer of some seconds and measure it: loudest sample, and the average loudness in dB. */
    const hear = async (name, sec, f) => {
      let off;
      const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops, onStart: audio.onStart, stood: audio.stood };
      window.AudioContext = function () { return (off = new OfflineAudioContext(2, 44100 * sec, 44100)); };
      audio.ctx = null; audio.stood = null; audio.loops = new Map(); audio.onStart = []; /* the music has players of its own, which cannot be recorded this way */ audio.start(); audio.out.gain.value = 1;
      window.AudioContext = real;
      f(audio);
      const B = await off.startRendering(), d = [B.getChannelData(0), B.getChannelData(1)];
      let peak = 0, sum = 0, n = 0, bad = false;
      for (const c of d) for (let i = sec > 4 ? 44100 : 0; i < c.length; i++) { const v = Math.abs(c[i]); if (!Number.isFinite(v)) bad = true; if (v > peak) peak = v; sum += v * v; n++; }
      for (const c of d) for (let i = 0; i < c.length; i++) peak = Math.max(peak, Math.abs(c[i]));
      Object.assign(audio, was);
      out[name] = { peak: +peak.toFixed(4), db: +(10 * Math.log10(sum / n + 1e-12)).toFixed(1), bad };
    };
    const A = sim.game.ambience, set = (o) => { Object.assign(sim.stage.conditions, o); }, L = {};
    // What the loops are set to in a few places.
    const at = async (name, x, z, o = {}) => {
      set({ rain: 0, cloud: 0.2, wind: [2.4, 0.8], waves: 1.5, snowCover: 0, thunder: false, ...o });
      sim.game.outside = () => {}; // keep this weather
      await sim.teleport(x, z, 0, 0); sim.draw(); sim.advance(12, 1 / 15); // the picture sets the height of the sun
      L[name] = Object.fromEntries(Object.entries(A.level).map(([k, v]) => [k, +v.toFixed(4)]));
    };
    await at('beach', 2150, 640); await at('Oz Park', 360, -99); await at('Clark and Belmont', -62, -2238); await at('beside the Kennedy', -1500, 1500); await at('rain in Wicker Park', -2290, 1000, { rain: 0.8, wind: [7, 3] });
    await at('summer night, North Pond', 1034, -951, { time: new Date('2026-08-12T22:30:00-05:00') });
    for (const [k, l] of Object.entries(L)) await hear(k, 12, (a) => { for (const [n, v] of Object.entries(l)) a.loop(n, v); });
    await hear('step', 1, (a) => a.play('step')); await hear('step on grass', 1, (a) => a.play('step-soft')); await hear('bike bell', 1, (a) => a.play('bell')); await hear('engine', 4, (a) => a.loop('engine', 0.2));
    const rnd = Math.random;
    for (const [n, k, leaves] of [['crow', 0.1, false], ['chickadee', 0.2, true], ['cardinal', 0.4, true], ['robin', 0.6, true], ['sparrow', 0.9, true]]) await hear(n, 4, () => { let i = 0; Math.random = () => (i++ === 1 ? k : 0.4 + 0.3 * rnd()); A.sing(leaves, 1); Math.random = rnd; });
    await hear('gull', 4, () => A.cry(1)); await hear('far horn', 8, () => A.farHorn());
    await hear('thunder', 9, () => { A.flash = 0; sim.stage.air.flash = 1; A.thunder(); });
    // Bells ring when the world's clock turns the hour, and only then.
    let rung = 0; const tone = audio.tone; audio.tone = (...a) => { rung++; }; // counted, not played
    set({ time: new Date('2026-06-21T14:59:58-05:00') }); await sim.teleport(763, 870, 0, 0); set({ time: new Date('2026-06-21T14:59:58-05:00') }); sim.advance(1.5, 0.1); const before = rung;
    set({ time: new Date('2026-06-21T15:00:01-05:00') }); A.sing = () => {}; A.cry = () => {}; rung = 0; sim.advance(1.5, 0.1); const three = rung; rung = 0; sim.advance(3, 0.1); const after = rung;
    audio.tone = tone;
    return { out, L, three, after };
  });
  for (const [k, v] of Object.entries(r.out)) console.log(`     ${k.padEnd(26)} peak ${v.peak.toFixed(3)}  ${v.db} dB  ${r.L[k] ? JSON.stringify(r.L[k]) : ''}`);
  const o = r.out, amb = Object.keys(r.L);
  t.ok(Object.values(o).every((v) => !v.bad && v.peak < 0.85), 'nothing clips');
  t.ok(o.step.peak > 0.02 && amb.filter((k) => !/rain/.test(k)).every((k) => o[k].peak < 1.6 * o.step.peak), `steps can be heard over it (${o.step.peak}, ${o['step on grass'].peak})`);
  t.ok(amb.every((k) => o[k].db < -27 && o[k].db > -58), `the background is there and stays quiet (${amb.map((k) => o[k].db).join(', ')} dB)`);
  t.ok(o.beach.db > o['Oz Park'].db && o['beside the Kennedy'].db > o['Oz Park'].db, 'the beach and the expressway are louder than a park');
  t.ok(r.L['summer night, North Pond'].crickets > 0.005 && !r.L['Oz Park'].crickets && r.L['rain in Wicker Park'].rain > 0.05, 'crickets on a summer night, rain in the rain');
  t.ok(['crow', 'chickadee', 'cardinal', 'robin', 'sparrow', 'gull', 'far horn'].every((k) => o[k].peak > 0.002 && o[k].peak < 0.12), 'birds and the far train are soft');
  t.ok(r.three === 18 && r.after === 0, `St. Michael strikes three at three o'clock (${r.three / 6})`);
  t.end(errs); await b.close();
})();
