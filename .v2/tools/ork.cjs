// The barks of the sea lions as a sound file, and how well they hit their notes:   URL=$URL node .v2/tools/ork.cjs out.wav
const { writeFileSync } = require('fs'), { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const out = process.argv[2], { b, p } = await open({ w: 320, h: 180, settings: { viewRadius: 200, shadows: false, renderScale: 0.3 }, save: { tutorial: true } });
  const wav = await p.evaluate(async () => {
    const { audio } = await import('/src/core/audio.ts'), { ork, snore } = await import('/src/landmarks/seventeen/voice.ts'), { VOICES } = await import('/src/landmarks/zoo/voices.ts');
    let off; const real = window.AudioContext, sec = 17; window.AudioContext = function () { off = new OfflineAudioContext(1, 44100 * sec, 44100); off.createMediaElementSource = () => off.createGain(); return off; };
    audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 0.6; window.AudioContext = real;
    [60, 62, 64, 65, 67, 68, 69, 72].forEach((m, i) => ork(m, 1, { at: i * 0.75, size: 1.1 - i * 0.07 }));
    [60, 62, 64, 65, 67, 68, 69, 72].forEach((m, i) => ork(m, 1, { at: 6 + i * 0.75, size: 1.1 - i * 0.07, clean: 0.8, long: 0.4 }));
    const go = (t, f) => { const T = audio.tone.bind(audio), H = audio.hiss.bind(audio); audio.tone = (a, b, c, d, e = 0, ...r) => T(a, b, c, d, e + t, ...r); audio.hiss = (a, b, c, d, e = 0, ...r) => H(a, b, c, d, e + t, ...r); f(); audio.tone = T; audio.hiss = H; };
    go(12.2, () => VOICES.seal(1)); go(14, () => snore(67, 1)); 
    const B = (await off.startRendering()).getChannelData(0), q = new Int16Array(B.length); for (let i = 0; i < B.length; i++) q[i] = Math.max(-1, Math.min(1, B[i])) * 32767;
    let s = ''; const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  });
  const d = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  writeFileSync(out, Buffer.concat([h, d])); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
