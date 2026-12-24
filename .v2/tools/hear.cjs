// A drive (or anything else that keys do), rendered into a sound file instead of played, at the speed of the machine. Then look at it with hear.py.
//   URL=$URL node .v2/tools/hear.cjs out.wav boat|jetski|cab|... "@1,W@6,WA@3,W@2"      keys W A S D _ (Space) @ seconds
const { writeFileSync } = require('fs'), { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const [out, id, steps] = process.argv.slice(2), { b, p, errs } = await open({ w: 320, h: 180, settings: { viewRadius: 300, shadows: false, renderScale: 0.3 }, save: { tutorial: true, xp: 9000 } });
  const wav = await p.evaluate(async ([id, steps]) => {
    const g = sim.game, wet = ['boat', 'jetski', 'swan'].includes(id); await sim.teleport(...(wet ? [2500, 1100] : [360, -99])); const v = sim.garage.board(id, wet ? 2500 : 360, wet ? 1100 : -99, Math.PI); if (wet) v.flat = true;
    const { audio } = sim, sec = steps.reduce((a, q) => a + q[1], 0); let off; const real = window.AudioContext;
    window.AudioContext = function () { return (off = new OfflineAudioContext(1, Math.ceil(22050 * sec), 22050)); };
    audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 0.6; window.AudioContext = real;
    const plan = []; for (const [k, s] of steps) for (let i = 0; i < Math.round(s * 30); i++) plan.push(k);
    plan.forEach((k, i) => { off.suspend(i / 30 + 0.001).then(() => { for (const [c, q] of [['W', 'KeyW'], ['A', 'KeyA'], ['D', 'KeyD'], ['S', 'KeyS'], ['_', 'Space']]) sim.input.set(q, k.includes(c)); sim.advance(1 / 30); off.resume(); }); });
    const B = (await off.startRendering()).getChannelData(0), q = new Int16Array(B.length); for (let i = 0; i < B.length; i++) q[i] = Math.max(-1, Math.min(1, B[i])) * 32767;
    let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [id, steps.split(',').map((q) => { const [k, s] = q.split('@'); return [k, +s]; })]);
  const d = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  writeFileSync(out, Buffer.concat([h, d])); console.log(out, errs.join('\n').slice(0, 600) || 'no errors'); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
