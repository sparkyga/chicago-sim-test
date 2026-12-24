// Makes the sound of all shots of the cut. The rig wrote down what the game wanted to hear and when (clips/<shot>.sound.json, lists/<shot>.sound.json or out/<shot>/sound.json).
// Here the game's own sound engine plays that into memory, picture by picture, and the result goes to out/sound/<shot>.wav. A shot that is not filmed yet
// gets the sounds that foley.cjs has for it, and the backgrounds that run across the cuts are made too.
//   node trailer/sound.cjs [--fetch] [shot id ...]          without ids: every shot. 60 is all that begin with 60. --fetch brings the lists of the cameras first
// The dev server is URL, or http://localhost:5173/. Only src/core/audio.ts is loaded from it, not the game.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { SHOTS, MORE, SKIP, OVER } = require('./foley.cjs');
const FPS = 30, CLIPS = path.join(__dirname, 'clips'), OUT = path.join(__dirname, 'out'), SOUND = path.join(OUT, 'sound');
const RATE = 48000, TAIL = 1; // seconds after the last picture, so that a cheer need not stop dead at a cut

/** In the page: play `log` and hand back both sides as text. */
const PLAY = async ({ log, seconds, rate, fps, volume, seed }) => {
  const LEAD = 1, LATE = 0.006; // running sounds get a second to settle; the engine's compressor answers 6 ms late
  const { audio } = await import('/src/core/audio.ts'), a = new audio.constructor(), off = new OfflineAudioContext(2, Math.round((LEAD + LATE + seconds) * rate), rate);
  const real = window.AudioContext, rnd = Math.random;
  // The same noise every time.
  Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try {
    window.AudioContext = function () { return off; };
    a.volume = volume; a.start(); a.out.gain.value = volume;
    const unknown = new Set(), run = ([, f, args, pan]) => { if (typeof a[f] !== 'function') { unknown.add(f); return; } a.pan = pan; try { a[f](...args.map((v) => v ?? undefined)); } catch (e) { unknown.add(`${f}(${args}): ${e.message}`); } a.pan = 0; };
    // What runs when the shot begins has been running before: the rig puts that at the front, with picture 0.
    const first = new Map();
    for (const e of log) if (e[1] === 'loop' && e[0] === 0 && !first.has(e[2][0])) first.set(e[2][0], e);
    for (const e of first.values()) run(e);
    const at = new Map();
    for (const e of log) if (e[0] / fps < seconds) at.set(e[0], [...(at.get(e[0]) ?? []), e]);
    for (const [f, list] of at) off.suspend(LEAD + f / fps).then(() => { list.forEach(run); return off.resume(); });
    const B = await off.startRendering(), from = Math.round((LEAD + LATE) * rate), text = (c) => { const u = new Uint8Array(B.getChannelData(c).slice(from).buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    return { l: text(0), r: text(1), unknown: [...unknown] };
  } finally { window.AudioContext = real; Math.random = rnd; }
};

/** 24 bit WAV from two sides. */
function wav(l, r) {
  const n = l.length, b = Buffer.alloc(44 + n * 6);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40);
  const put = (v, at) => b.writeIntLE(Math.round(Math.max(-1, Math.min(1, v)) * 8388607), at, 3);
  for (let i = 0; i < n; i++) { put(l[i], 44 + i * 6); put(r[i], 47 + i * 6); }
  return b;
}
const floats = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const dB = (v) => (v > 1e-6 ? `${(20 * Math.log10(v)).toFixed(1)} dB` : 'silent');

/** All sounds of a shot, in the form of the rig: what the game wrote down, or else what foley.cjs says, and what it always adds. */
function sounds(shot, start, seconds) {
  const files = [path.join(CLIPS, `${shot}.sound.json`), path.join(__dirname, 'lists', `${shot}.sound.json`), path.join(OUT, shot, 'sound.json')], f = files.find((e) => fs.existsSync(e)), hand = (l) => (l ?? []).map(([t, ...e]) => [Math.round(t * FPS), ...e]);
  if (!f) return { log: hand(SHOTS[shot]), from: 'by hand' };
  // Backgrounds that already run across the cuts are not needed twice.
  const under = OVER.some((o) => o.start <= start + 0.1 && o.start + o.seconds >= start + seconds - 0.1), log = JSON.parse(fs.readFileSync(f, 'utf8')).filter((e) => !SKIP[shot]?.(e) && !(under && e[1] === 'loop' && ['city', 'breeze', 'crickets'].includes(e[2][0])));
  return { log: [...log, ...hand(MORE[shot])].sort((a, b) => a[0] - b[0]), from: `game${MORE[shot] ? ' and by hand' : ''}` };
}
/** Brings the lists of the cameras from their branches: only text, no films. */
function fetch() {
  const git = (...a) => execFileSync('git', a, { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 28 }); let n = 0;
  fs.mkdirSync(CLIPS, { recursive: true });
  for (const c of 'abcd') { let names = []; try { git('fetch', '-q', 'origin', `+claude/v2-film-${c}:refs/remotes/origin/claude/v2-film-${c}`); names = git('ls-tree', '--full-tree', '--name-only', `origin/claude/v2-film-${c}`, 'trailer/clips/').split('\n').filter((f) => f.endsWith('.sound.json')); } catch { console.log(`nothing from camera ${c} yet`); }
    for (const f of names) { fs.writeFileSync(path.join(CLIPS, path.basename(f)), git('show', `origin/claude/v2-film-${c}:${f}`)); n++; } }
  console.log(`${n} lists of sounds from the cameras`);
}

(async () => {
  const a = process.argv.slice(2), url = process.env.URL || 'http://localhost:5173/', t0 = Date.now();
  if (a[0] === '--fetch') { fetch(); a.shift(); }
  let t = 0; const cut = JSON.parse(fs.readFileSync(path.join(__dirname, 'cut.json'), 'utf8')).map((c) => { const start = c.start ?? t; t = start + c.seconds; return { ...c, start }; });
  const odd = a.filter((id) => !cut.some((c) => c.shot.startsWith(id)) && !OVER.some((o) => o.id === id)); if (odd.length) { console.log(`not in the cut: ${odd.join(' ')}`); process.exitCode = 1; }
  const jobs = [
    ...cut.map((c) => { const seconds = (c.from ?? 0) + c.seconds; return { id: c.shot, seconds, ...sounds(c.shot, c.start, seconds) }; }),
    ...OVER.map((o) => ({ id: `over-${o.id}`, name: o.id, seconds: o.seconds, from: 'background', log: o.list.map(([s, ...e]) => [Math.round(s * FPS), ...e]).sort((x, y) => x[0] - y[0]) })),
  ].filter((j) => !a.length || a.some((id) => j.id.startsWith(id) || j.name === id));
  fs.mkdirSync(SOUND, { recursive: true });
  fs.writeFileSync(path.join(SOUND, 'over.json'), JSON.stringify(OVER.map(({ list, ...o }) => o)));
  const b = await chromium.launch(), total = jobs.length, lines = [];
  try {
    const work = async () => {
      const p = await b.newPage();
      p.on('pageerror', (e) => console.log(e.stack || e.message));
      await p.route('**/quiet.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>quiet</title>' }));
      await p.goto(new URL('quiet.html', url).href);
      for (let j = jobs.shift(); j; j = jobs.shift()) {
        const { id, seconds, log, from } = j, o = await p.evaluate(PLAY, { log, seconds: seconds + TAIL, rate: RATE, fps: FPS, volume: 0.7, seed: [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) });
        const l = floats(o.l), r = floats(o.r); let peak = 0, sum = 0; for (let k = 0; k < l.length; k++) { peak = Math.max(peak, Math.abs(l[k]), Math.abs(r[k])); sum += l[k] ** 2 + r[k] ** 2; }
        fs.writeFileSync(path.join(SOUND, `${id}.wav`), wav(l, r));
        const once = log.filter((e) => e[1] !== 'loop'), run = [...new Set(log.filter((e) => e[1] === 'loop' && e[2][1] > 0.001).map((e) => e[2][0]))];
        lines.push(`${id}: ${from}, peak ${dB(peak)}, average ${dB(Math.sqrt(sum / l.length / 2))}, ${once.length} single sounds, running: ${run.join(', ') || 'nothing'}${o.unknown.length ? `\n  NOT PLAYED: ${o.unknown.join('; ')}` : ''}`);
      }
    };
    await Promise.all([work(), work(), work()]);
    console.log(lines.sort().join('\n')); console.log(`${total} sounds in ${((Date.now() - t0) / 1000).toFixed(0)} s, in ${SOUND}`);
  } finally { await b.close(); }
})();
