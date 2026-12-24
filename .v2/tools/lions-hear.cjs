// The concert, or a scene of the sea lions, as a sound file:   URL=$URL node .v2/tools/lions-hear.cjs out.wav concert|sing|<number> [seconds]
const { writeFileSync } = require('fs'), { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const [out, what, secs = '30'] = process.argv.slice(2), { b, p, errs } = await open({ w: 320, h: 180, settings: { viewRadius: 200, shadows: false, renderScale: 0.3 }, save: { tutorial: true, xp: 9000 } });
  const wav = await p.evaluate(async ([what, sec]) => {
    const C = sim.store.data.counts, c = (await import('/src/landmarks/seventeen/choir.ts')).choirs[0], { STRAYS } = await import('/src/landmarks/seventeen/plan.ts'), { OUT } = await import('/src/landmarks/seventeen/outing.ts');
    if (+what) { await sim.teleport(...STRAYS[what - 1].stand, 0, 0); if (+what === 2) sim.player.y = 8.2; } else { for (let i = 1; i <= 17; i++) C[`lion:${i}`] = 1; if (what === 'sing') sim.store.data.quests.seventeen = 1; await sim.teleport(1294.5, -184.4, Math.PI, 0); } sim.advance(1, 1 / 30);
    const { audio } = sim; let off; const real = window.AudioContext, rate = 32000; window.AudioContext = function () { off = new OfflineAudioContext(2, rate * sec, rate); off.createMediaElementSource = () => off.createGain(); return off; };
    audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 0.6; window.AudioContext = real; if (what === 'concert') c.listen(); else if (what === 'sing') c.sing();
    for (let i = 0; i < sec * 30 - 1; i++) off.suspend(i / 30 + 0.001).then(() => { sim.advance(1 / 30, 1 / 30); off.resume(); });
    const R = await off.startRendering(), A = R.getChannelData(0), B = R.getChannelData(1), q = new Int16Array(A.length); for (let i = 0; i < A.length; i++) q[i] = Math.max(-1, Math.min(1, (A[i] + B[i]) / 2)) * 32767;
    let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [what, +secs]);
  const d = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(64000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  writeFileSync(out, Buffer.concat([h, d])); console.log(out, errs.join('\n').slice(0, 300)); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 500)); process.exit(1); });
