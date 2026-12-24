// The sounds of the scoreboard and of the siren, played into memory: nothing clips, nothing is much louder than what is there already, and none is missing.
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('zero-sound'), { b, p, errs } = await open({ w: 320, h: 200, start: false });
  const r = await p.evaluate(async () => {
    const { audio } = await import('/src/core/audio.ts'), Z = await import('/src/landmarks/wrigley/zero/sound.ts'), S = await import('/src/landmarks/wrigley/zero/story.ts'), { Howl } = await import('/src/landmarks/siren.ts'), R = 22050, out = {}; audio.onStart.splice(0);
    /** `f(a, b)` is called thirty times a second while the sound is worked out, as the game does. */
    const hear = async (name, from, to, f) => {
      let off; const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops, onStart: audio.onStart, vol: audio.vol, hushed: audio.hushed, stood: audio.stood }, sec = to - from; window.AudioContext = function () { return (off = new OfflineAudioContext(2, R * sec, R)); };
      audio.ctx = null; audio.loops = new Map(); audio.onStart = []; audio.vol = 1; audio.hushed = false; audio.stood = null; audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
      f(from, from + 1 / 30); for (let k = 1; k < sec * 30 - 1; k++) void off.suspend(k / 30).then(() => { f(from + k / 30, from + (k + 1) / 30); audio.beat(); off.resume(); });
      const B = await off.startRendering(), d = [B.getChannelData(0), B.getChannelData(1)]; let peak = 0, loud = 0, bad = false; for (let s = 0; s + R / 2 <= d[0].length; s += 5512) { let q = 0; for (const c of d) for (let i = s; i < s + R / 2; i++) { const v = c[i]; if (!Number.isFinite(v)) bad = true; peak = Math.max(peak, Math.abs(v)); q += v * v; } loud = Math.max(loud, q / R); }
      Object.assign(audio, was); out[name] = { peak: +peak.toFixed(3), loud: +(10 * Math.log10(loud + 1e-12)).toFixed(1), bad };
    };
    await hear('step', 0, 1, (a) => { if (a === 0) audio.play('step'); }); await hear('cheer', 0, 2, (a) => { if (a === 0) audio.play('cheer', 1); }); await hear('engine', 0, 3, () => audio.loop('engine', 0.2));
    for (const [n, a, e] of [['title', 0, 8], ['zero', 8, 16], ['pairs', 16, 26], ['belt', 26, 36], ['six', 36, 44], ['years', 44, 54], ['roar', 54, 62], ['organ', 62, 70], ['rain', 70, 87], ['one', 87, 98], ['ten', 98, 107], ['end', 107, S.LENGTH]]) { Z.rewind(); await hear(n, a, e, (x, y) => Z.hear(x, y, 1)); }
    await hear('clap', 0, 2, (a) => { if (a === 0) Z.clap(); }); await hear('answer', 0, 2, (a) => { if (a === 0) Z.answer(); });
    { const H = new Howl(); await hear('siren', 0, 14, (a) => H.set(Howl.pitch(a, 14), 0.055 * Howl.loud(a, 14))); }
    return out;
  });
  const story = ['title', 'zero', 'pairs', 'belt', 'six', 'years', 'roar', 'organ', 'rain', 'one', 'ten', 'end'], top = Math.max(...story.map((k) => r[k].loud));
  for (const [k, v] of Object.entries(r)) console.log(`     ${k.padEnd(8)} peak ${v.peak.toFixed(3)}  loudest half second ${v.loud} dB`);
  t.ok(Object.values(r).every((v) => !v.bad && v.peak < 0.9), 'nothing clips');
  t.ok(story.every((k) => r[k].loud > -62), 'every scene can be heard');
  t.ok(top < r.cheer.loud + 3, `the loudest scene has ${top} dB, a cheering crowd ${r.cheer.loud}`);
  t.ok(r.siren.loud < r.cheer.loud + 3 && r.siren.loud > r.step.loud, `the siren has ${r.siren.loud} dB, between a step (${r.step.loud}) and a crowd`);
  t.ok(r.answer.loud < r.clap.loud - 6, `whoever claps back is far away (${r.answer.loud} against ${r.clap.loud})`);
  t.end(errs); await b.close();
})();
