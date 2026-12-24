// Speech without voices, drawn into memory instead of played: no clicks, softer than a footstep, and gone when one walks away. `--picture out.png` draws the spectrograms.
const { writeFileSync } = require('fs');
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 1100, h: 900, settings: { viewRadius: 320, shadows: false } }), t = suite('murmur');
  const r = await p.evaluate(async () => {
    const { audio } = sim, M = await import('/src/core/murmur.ts'), out = {}, waves = {};
    /** Two poles and two zeros, for measuring. */
    const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let p = 0, q = 0, r = 0, s = 0; for (let i = 0; i < x.length; i++) { y[i] = b0 * x[i] + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = x[i]; s = r; r = y[i]; } return y; };
    const rise = (x, f) => { const k = Math.exp((-2 * Math.PI * f) / 44100), y = new Float64Array(x.length); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { q = k * (q + x[i] - p); p = x[i]; y[i] = q; } return y; };
    /** Loudness over all that sounds (ITU-R BS.1770: K-weighted, 0.4 s at a time, pauses left out), and the level a meter would show (A-weighted, the loudest eighth of a second). */
    const lufs = (d) => { const k = biquad(biquad(d, [1.5308412300503478, -2.6509799951547297, 1.169079079921587, -1.6636551132560204, 0.7125954280732254]), [1, -2, 1, -1.9891696736297957, 0.9891990357870394]), l = []; for (let i = 0; i + 17640 <= k.length; i += 4410) { let s = 0; for (let j = 0; j < 17640; j++) s += k[i + j] ** 2; l.push(s / 17640); } const mean = (a) => a.reduce((m, v) => m + v, 0) / (a.length || 1), on = l.filter((v) => v > 1e-7), g = mean(on) / 10; return -0.691 + 10 * Math.log10(mean(on.filter((v) => v > g)) + 1e-12); };
    const meter = (d) => { const a = rise(rise(rise(rise(d, 20.6), 20.6), 107.7), 737.9); let e = 0, m = 0; const k = Math.exp(-1 / (44100 * 0.125)); for (const v of a) { e = e * k + v * v * 1.585 * (1 - k); m = Math.max(m, e); } return 10 * Math.log10(m + 1e-12); };
    /** What `f` sounds like: loudest sample, loudness, meter, and the largest jolt above 6 kHz. */
    const hear = async (name, sec, f) => {
      let off; const real = window.AudioContext, was = { ctx: audio.ctx, out: audio.out, noise: audio.noise, loops: audio.loops, onStart: audio.onStart, stood: audio.stood }, R = 44100;
      window.AudioContext = function () { return (off = new OfflineAudioContext(1, R * sec, R)); };
      audio.ctx = null; audio.stood = null; audio.loops = new Map(); audio.onStart = []; /* the music has players of its own, which cannot be recorded this way */ audio.start(); audio.out.gain.value = 1; window.AudioContext = real;
      const said = f(off); const d = (await off.startRendering()).getChannelData(0); Object.assign(audio, was);
      const band = async (make) => { const c = new OfflineAudioContext(1, d.length, R), s = c.createBufferSource(), q = c.createBuffer(1, d.length, R); q.copyToChannel(d, 0); s.buffer = q; let n = s; for (const k of make) { const g = c.createBiquadFilter(); g.type = k[0]; g.frequency.value = k[1]; g.Q.value = 0.707; n.connect(g); n = g; } n.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
      const most = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0), db = (v) => 20 * Math.log10(v + 1e-9);
      const high = await band([['highpass', 6000], ['highpass', 6000], ['highpass', 6000]]);
      waves[name] = d; out[name] = { said, peak: db(most(d)), loud: lufs(d), ear: meter(d), jolt: db(most(high)), end: d.length - 1 - [...d].reverse().findIndex((v) => Math.abs(v) > 2e-4) };
      return d;
    };
    const line = 'The clouds on the ceiling move. Did nobody tell you?', V = { woman: { hz: 205 }, man: { hz: 105 }, child: { hz: 310, quick: 1.25 }, hoarse: { hz: 120, rough: 1, quick: 0.8 }, square: { hz: 160, wave: 'square' }, saw: { hz: 160, wave: 'sawtooth' }, sine: { hz: 220, wave: 'sine' }, triangle: { hz: 180, wave: 'triangle' } };
    for (const [n, v] of Object.entries(V)) await hear(n, 5, () => M.murmur(line, v));
    await hear('shout', 5, () => M.murmur('NO! NO! NO!', { hz: 200, wave: 'square' }, 9));
    // Three seconds of walking, as Garage.steps does it, on paving and on grass.
    for (const [n, k] of [['step', 'step'], ['grass', 'step-soft']]) await hear(n, 4, (c) => { const at = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime'); let t = 0; Object.defineProperty(c, 'currentTime', { configurable: true, get: () => at.get.call(c) + t }); for (; t < 3; t += 0.33) audio.play(k, 0.6); return 3; });
    // Two notes of a wave cut off hard, to see whether a click would be noticed.
    await hear('click', 1, (c) => { const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0.024; o.frequency.value = 200; o.connect(g).connect(audio.out); o.start(0.2); o.stop(0.40125); return 1; });
    // Walking away in the middle of a line.
    const pic = document.createElement('canvas'); pic.width = 1100; const names = ['woman', 'man', 'hoarse', 'click', 'step'], H = 176; pic.height = H * names.length; const g = pic.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, pic.width, pic.height);
    names.forEach((n, row) => { // spectrogram, 0 to 8 kHz, 70 dB deep
      const d = waves[n], N = 1024, re = new Float32Array(N), im = new Float32Array(N), cols = 1060, img = g.createImageData(cols, H - 18);
      for (let x = 0; x < cols; x++) {
        const at = Math.floor((x / cols) * (d.length - N)); for (let i = 0; i < N; i++) { re[i] = d[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0; }
        for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
        for (let l = 2; l <= N; l <<= 1) { const a = (-2 * Math.PI) / l; for (let i = 0; i < N; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), q = i + k + l / 2, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c; re[q] = re[i + k] - xr; im[q] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } }
        for (let y = 0; y < H - 18; y++) { const f = Math.floor(((H - 19 - y) / (H - 18)) * (8000 / 44100) * N), m = 20 * Math.log10((Math.hypot(re[f], im[f]) * 4) / N + 1e-9), v = Math.max(0, Math.min(1, (m + 100) / 70)), o = (y * cols + x) * 4; img.data[o] = 255 * Math.min(1, v * 1.8); img.data[o + 1] = 255 * v * v; img.data[o + 2] = 255 * (v < 0.4 ? v * 1.5 : 0.6 - v * 0.4); img.data[o + 3] = 255; }
      }
      g.putImageData(img, 38, row * H + 16); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(`${n}  (${(d.length / 44100).toFixed(0)} s, 0 to 8 kHz)  peak ${out[n].peak.toFixed(1)} dBFS`, 40, row * H + 12); g.fillText('8k', 8, row * H + 28); g.fillText('0', 14, row * H + H - 4);
    });
    // In the game: the caption, and the loudness as one walks off.
    await sim.teleport(1290, -2380); sim.advance(0.1); const P = sim.player, G = sim.game;
    let knob = null; const cg = AudioContext.prototype.createGain; const made = []; AudioContext.prototype.createGain = function () { const q = cg.call(this); made.push(q); return q; };
    const s = M.talk(G, 'Walt', 'Best seat in the house. Nobody knows why.', { hz: 110 }, [P.x + 2, P.z]); AudioContext.prototype.createGain = cg; knob = made[1];
    const near = knob?.gain.value, cap = document.querySelector('.notes .speech')?.textContent; sim.advance(0.3); P.x += 40; sim.advance(0.2); await new Promise((r) => setTimeout(r, 900)); const far = knob?.gain.value;
    return { out, png: pic.toDataURL(), s, near, far, cap, state: audio.ctx?.state };
  });
  const o = r.out, voices = Object.keys(o).filter((k) => !['step', 'grass', 'click'].includes(k));
  for (const [k, v] of Object.entries(o)) console.log(`     ${k.padEnd(9)} ${String(v.said.toFixed(2)).padStart(5)} s  peak ${v.peak.toFixed(1)} dBFS  ${v.loud.toFixed(1)} LUFS  meter ${v.ear.toFixed(1)} dB(A)  above 6 kHz ${v.jolt.toFixed(1)} dB`);
  t.ok(voices.every((k) => o[k].peak < -30 && o[k].peak > -42), `every voice stays below -30 dBFS, even shouting at nine times the loudness (${voices.map((k) => o[k].peak.toFixed(1)).join(', ')})`);
  { const w = Math.max(...voices.map((k) => o[k].loud)), m = Math.max(...voices.map((k) => o[k].ear)); t.ok(w < o.step.loud && m < o.step.ear, `and is softer than one's own steps on paving (${w.toFixed(1)} against ${o.step.loud.toFixed(1)} LUFS, on a meter ${m.toFixed(1)} against ${o.step.ear.toFixed(1)} dB(A))`); }
  t.ok(voices.every((k) => o[k].jolt < (['square', 'saw', 'shout'].includes(k) ? -62 : -80)) && o.click.jolt > -62, `no clicks: ${voices.map((k) => o[k].jolt.toFixed(0)).join(', ')} dB above 6 kHz, where a cut-off tone has ${o.click.jolt.toFixed(0)}`);
  t.ok(voices.every((k) => o[k].end / 44100 < o[k].said + 0.35), 'over when it says so');
  t.ok(r.cap === 'WaltBest seat in the house. Nobody knows why.' && Math.abs(r.s - (1.2 + 0.055 * 41)) < 1e-9, `the line is on the screen for ${r.s.toFixed(2)} s`);
  t.ok(r.state !== 'running' || (r.near > 0.7 && r.far < 0.02), `it fades when one walks off: ${r.near?.toFixed(2)} at 2 m, ${r.far?.toFixed(3)} at 38 m (${r.state})`);
  const i = process.argv.indexOf('--picture'); if (i > 0) writeFileSync(process.argv[i + 1], Buffer.from(r.png.split(',')[1], 'base64'));
  t.end(errs); await b.close();
})();
