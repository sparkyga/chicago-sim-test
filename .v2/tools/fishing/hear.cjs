// The sounds of fishing drawn into memory: peak, loudness of the loudest 50 ms, length and brightness, beside a few of the game's own. Needs the game server.
//   node .v2/tools/fishing/hear.cjs
const path = require('path'), ROOT = path.join(__dirname, '../../..');
if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs'));
(async () => {
  const { b, p, errs } = await open({ w: 480, h: 270, settings: { viewRadius: 200, shadows: false } });
  const rows = await p.evaluate(async () => {
    const { audio } = sim, rows = [];
    const hear = async (name, f, sec = 2) => {
      let off; const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops };
      window.AudioContext = function () { return (off = new OfflineAudioContext(1, 44100 * sec, 44100)); }; audio.ctx = null; audio.loops = new Map(); audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
      f(); const d = (await off.startRendering()).getChannelData(0); Object.assign(audio, was);
      let peak = 0, end = 0, loud = 0, zero = 0, n = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i + 441 < d.length; i += 441) { let m = 0; for (let k = 0; k < 441; k++) m = Math.max(m, Math.abs(d[i + k])); if (m > peak * 0.03) end = (i + 441) / 44100; }
      for (let i = 0; i + 2205 < d.length; i += 441) { let e = 0; for (let k = 0; k < 2205; k++) e += d[i + k] ** 2; loud = Math.max(loud, e / 2205); }
      for (let i = 1; i < d.length; i++) if (Math.abs(d[i]) > peak * 0.05) { n++; if (d[i] * d[i - 1] < 0) zero++; }
      rows.push({ name, peak, db: 10 * Math.log10(loud + 1e-12), ms: end * 1000, hz: (zero / Math.max(1, n)) * 22050 });
    };
    const near = 0.65, A = audio, bell = (l) => { for (const [f, k, d] of [[523, 0.17, 2.6], [1245, 0.08, 1.5], [1911, 0.045, 0.8], [262, 0.07, 2.2]]) A.tone(f, k * l, d, 'sine', 0, 0.003); A.hiss(3200, 1.5, 0.05 * l, 0.03, 0, 0.001); };
    const list = {
      'game: step': () => A.play('step', 1), 'game: honk': () => A.play('honk', 1), 'game: bell': () => A.play('bell', 1), 'game: splash 0.4': () => A.play('splash', 0.4),
      'cast': () => { A.hiss(900, 1.2, 0.13, 0.3, 0, 0.06, 'bandpass', 2600); A.hiss(4200, 2.2, 0.05, 0.9, 0.12, 0.05, 'bandpass', 5200); }, 'reel, fast': () => { for (let i = 0; i < 24; i++) A.hiss(2300 + 500 + 300 * Math.random(), 1.6, 0.21, 0.016, i * 0.06, 0.001); },
      'bite': () => { A.tone(400, 0.17, 0.17, 'sine', 0, 0.004, 120); A.hiss(900, 0.8, 0.09, 0.2); }, 'strike': () => { A.tone(1180, 0.09, 0.1, 'triangle', 0.02, 0.002, 1500); A.hiss(2600, 2, 0.26, 0.14, 0, 0.004, 'bandpass', 4200); A.play('splash', 0.34); },
      'drag, full run': () => A.loop('drag', 0.2, 1.35), 'line at its limit': () => A.loop('line', 0.22, 1.25), 'line snaps': () => { A.hiss(4200, 1.2, 0.62, 0.05, 0, 0.001); A.tone(900, 0.16, 0.12, 'triangle', 0, 0.002, 260); }, 'golden one': () => A.play('fanfare', 0.8), 'bell, 12 m': () => bell((1 - 12 / 260) ** 2), 'bell, 120 m': () => bell((1 - 120 / 260) ** 2),
      'boom in the ice': () => { A.tone(68, 0.5 * near, 1.5, 'sine', 0, 0.02, 27); A.hiss(110, 0.8, 0.35 * near, 0.9, 0, 0.01, 'lowpass', 60); for (const [at, k] of [[0.05, 1], [0.28, 0.45], [0.47, 0.2]]) A.tone(2600, 0.055 * near * k, 0.32, 'sine', at, 0.002, 180); },
      'auger': () => { for (let i = 0; i < 20; i++) { A.hiss(1500 + 700 * Math.sin(i * 0.53) + 300 * Math.random(), 1.1, 0.17, 0.075, i * 0.075, 0.01); A.hiss(260, 0.7, 0.1, 0.06, i * 0.075, 0.01, 'lowpass'); } }, 'through the ice': () => { A.hiss(500, 0.7, 0.3, 0.5, 0, 0.04); A.tone(140, 0.2, 0.25, 'sine', 0, 0.01, 70); },
      'knock': () => { for (const at of [0, 0.2, 0.4]) { A.hiss(220, 1.2, 0.35, 0.05, at, 0.002, 'lowpass'); A.tone(150, 0.12, 0.05, 'triangle', at, 0.002, 90); } }, 'net comes up': () => { A.play('splash', 0.2); }, 'somebody bites': () => A.hiss(2600, 1.2, 0.12, 0.05, 0.4, 0.002),
    };
    for (const [n, f] of Object.entries(list)) await hear(n, f);
    return rows;
  });
  for (const q of rows) console.log(q.name.padEnd(20), 'peak', q.peak.toFixed(3), ' loudest 50 ms', q.db.toFixed(1).padStart(6), 'dB', String(Math.round(q.ms)).padStart(5), 'ms', String(Math.round(q.hz)).padStart(6), 'Hz');
  if (errs.length) console.log(errs.join('\n').slice(0, 900)); await b.close();
})();
