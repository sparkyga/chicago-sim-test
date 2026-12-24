// The sound of the show, rendered into a file: node .v2/tools/wedding/hear.cjs out.wav FROM TO. Prints the level of every second in dB, and the loudest sample.
const { writeFileSync } = require('fs'); if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`; const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const [out, f, to] = process.argv.slice(2), { b, p, errs } = await open({ w: 160, h: 90, settings: { viewRadius: 60 }, save: { tutorial: true } });
  const wav = await p.evaluate(async ([a, z]) => {
    const { Sound } = await import('/src/landmarks/wedding/sound.ts'), { audio } = sim, real = window.AudioContext, sec = z - a, R = 32000; let off;
    window.AudioContext = function () { return (off = new OfflineAudioContext(1, Math.ceil(R * sec), R)); }; audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
    const S = new Sound(); S.from(a); for (let i = 0; i < sec * 30; i++) off.suspend(i / 30 + 0.001).then(() => { S.play(a + (i + 1) / 30, false); off.resume(); });
    const B = (await off.startRendering()).getChannelData(0), q = new Int16Array(B.length); for (let i = 0; i < B.length; i++) q[i] = Math.max(-1, Math.min(1, B[i] * 2)) * 32767; let top = 0; const l = []; for (let k = 0; k < sec; k++) { let s = 0; for (let i = k * R; i < (k + 1) * R; i++) { s += B[i] * B[i]; top = Math.max(top, Math.abs(B[i])); } l.push(Math.round(10 * Math.log10(s / R + 1e-12))); }
    console.log('x'); window.lev = [top.toFixed(3), l.join(' ')]; let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [+f, +to]);
  const d = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(64000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(out, Buffer.concat([h, d]));
  console.log((await p.evaluate(() => window.lev)).join('  '), errs.join('\n').slice(0, 600) || 'no errors'); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
