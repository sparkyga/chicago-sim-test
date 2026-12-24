// The sounds of volleyball drawn into memory: loudness, length, brightness, and a picture of each (time across, pitch up, 60 Hz to 12 kHz). Needs the game server.
//   node .v2/tools/volley/hear.cjs out.png
const path = require('path'), { writeFileSync } = require('fs'), ROOT = path.join(__dirname, '../../..');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs'));
(async () => {
  const { b, p, errs } = await open({ w: 480, h: 270, settings: { viewRadius: 320, shadows: false } });
  const r = await p.evaluate(async () => {
    const { audio } = sim, { sound: S } = await import('/src/landmarks/volley/sounds.ts'), rows = [];
    const hear = async (name, sec, f) => {
      let off; const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops };
      window.AudioContext = function () { return (off = new OfflineAudioContext(1, 44100 * sec, 44100)); }; audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
      f(); const d = (await off.startRendering()).getChannelData(0); Object.assign(audio, was);
      let peak = 0, sum = 0; for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
      let end = 0; const W = 441; for (let i = 0; i + W < d.length; i += W) { let m = 0; for (let k = 0; k < W; k++) m = Math.max(m, Math.abs(d[i + k])); if (m > peak * 0.03) end = (i + W) / 44100; }
      // Loudest 50 ms, as the ear takes it, and a spectrum of every 5 ms by brute force at 48 pitches.
      let loud = 0; for (let i = 0; i + 2205 < d.length; i += 441) { let e = 0; for (let k = 0; k < 2205; k++) e += d[i + k] ** 2; loud = Math.max(loud, e / 2205); }
      const F = Array.from({ length: 48 }, (_, k) => 60 * 200 ** (k / 47)), T = Math.min(140, Math.floor(d.length / 220)), M = []; let num = 0, den = 0;
      for (let t = 0; t < T; t++) { const col = []; for (const f of F) { const n = Math.max(220, Math.min(1764, Math.round((44100 / f) * 5))); let a = 0, c = 0; for (let k = 0; k < n; k++) { const v = d[t * 220 + k] ?? 0, w = 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / n), x = (2 * Math.PI * f * k) / 44100; a += v * w * Math.cos(x); c += v * w * Math.sin(x); } const m = Math.hypot(a, c) / n; col.push(m); num += m * m * f; den += m * m; } M.push(col); }
      rows.push({ name, peak: +peak.toFixed(3), loud: +(10 * Math.log10(loud + 1e-12)).toFixed(1), ms: Math.round(end * 1000), hz: Math.round(num / (den || 1)), M });
    };
    const list = { 'game: step': () => audio.play('step', 1), 'game: honk': () => audio.play('honk', 1), 'game: bell': () => audio.play('bell', 1), pass: () => S.pass(1, 1), 'catch': () => S.pass(0, 0.32), set: () => S.set(1), 'hit, hard': () => S.hit(1, 1), 'hit, poor': () => S.hit(0.5, 1), serve: () => S.hit(0.45, 1), tip: () => S.tip(1), block: () => S.block(1), 'sand 18 m/s': () => S.sand(18, 1, false), 'sand 6 m/s': () => S.sand(6, 1, false), 'snow 12 m/s': () => S.sand(12, 1, true), 'net 14 m/s': () => S.net(14, 1), dive: () => S.dive(1), 'step sand': () => S.step(0.8, 1, false), 'step snow': () => S.step(0.8, 1, true), mine: () => S.mine(0.8), perfect: () => S.now(true), five: () => S.five(0.8), 'claps of 5': () => S.claps(5, 0.7, 1.4), fire: () => S.fire(1) };
    for (const [n, f] of Object.entries(list)) await hear(n, 2, f);
    const cv = document.createElement('canvas'), C = cv.getContext('2d'), cw = 300, ch = 130, cols = 4; cv.width = cols * cw; cv.height = Math.ceil(rows.length / cols) * ch; C.fillStyle = '#10141c'; C.fillRect(0, 0, cv.width, cv.height); C.font = '12px sans-serif';
    rows.forEach((q, i) => { const x0 = (i % cols) * cw, y0 = Math.floor(i / cols) * ch; let top = 1e-9; for (const c of q.M) for (const v of c) top = Math.max(top, v); q.M.forEach((c, t) => c.forEach((v, k) => { const a = Math.max(0, 1 + Math.log10(v / top + 1e-9) / 2.2); C.fillStyle = `hsl(${260 - 230 * a},90%,${8 + 58 * a}%)`; C.fillRect(x0 + 6 + t * 2, y0 + 18 + (47 - k) * 2.2, 2, 2.3); })); C.fillStyle = '#fff'; C.fillText(`${q.name}  ${q.loud} dB  ${q.ms} ms`, x0 + 6, y0 + 12); });
    return { rows: rows.map(({ M, ...q }) => q), png: cv.toDataURL('image/png').split(',')[1] };
  });
  writeFileSync(process.argv[2] ?? 'hear.png', Buffer.from(r.png, 'base64'));
  for (const q of r.rows) console.log(q.name.padEnd(14), 'peak', String(q.peak).padEnd(6), 'loudest 50 ms', String(q.loud).padEnd(6), 'dB', String(q.ms).padStart(5), 'ms', String(q.hz).padStart(6), 'Hz');
  if (errs.length) console.log(errs.join('\n').slice(0, 1500)); await b.close();
})();
