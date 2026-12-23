// Puts the filmed shots in order and makes the film: node trailer/cut.cjs [--frames dir] [--track file.wav] [--out film.mp4] [--rate 30] [--draft]
// Needs ffmpeg. Missing pictures are reported; with --draft the last one there is stands in for them.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const FPS = 30, a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; }, draft = a.includes('--draft');
const frames = path.resolve(opt('frames', path.join(__dirname, 'out'))), track = opt('track', path.join(__dirname, 'out', 'track.wav')), film = path.resolve(opt('out', path.join(__dirname, 'out', 'trailer.mp4')));
const cut = JSON.parse(fs.readFileSync(path.join(__dirname, 'cut.json'), 'utf8')), seq = path.join(frames, '.seq'), gone = [];
fs.rmSync(seq, { recursive: true, force: true }); fs.mkdirSync(seq, { recursive: true });
let n = 0, at = 0, last = null;
for (const c of cut) {
  if (Math.abs(c.start - at) > 1e-6) throw new Error(`${c.shot} starts at ${c.start}, but the film is at ${at}`);
  const N = Math.round(c.seconds * FPS), dir = path.join(frames, c.shot); let miss = 0;
  for (let f = 0; f < N; f++) { const p = path.join(dir, `${String(f).padStart(5, '0')}.jpg`); if (fs.existsSync(p)) last = p; else miss++; if (last) fs.symlinkSync(last, path.join(seq, `${String(n).padStart(5, '0')}.jpg`)); n++; }
  if (miss) gone.push(`${c.shot}: ${miss} of ${N}`);
  at += c.seconds;
}
console.log(`${at} seconds, ${n} pictures${gone.length ? `\nmissing: ${gone.join(', ')}` : ''}`);
if (gone.length && !draft) process.exit(1);
// "gamma": 1.2 in the cut list makes a dark shot lighter. It comes after the conversion: before it, ffmpeg would squeeze the range of the whole film a second time.
// By time, not by picture number: that one starts again when a picture has another JPEG format than the one before.
const lift = cut.filter((c) => c.gamma).map((c) => `lutyuv=y='16+219*pow(clip((val-16)/219\\,0\\,1)\\,${(1 / c.gamma).toFixed(4)})':u='128+(val-128)*1.2':v='128+(val-128)*1.2':enable='between(t\\,${(c.start - 0.01).toFixed(2)}\\,${(c.start + c.seconds - 0.02).toFixed(2)})'`);
const sound = fs.existsSync(track) ? ['-i', track, '-c:a', 'aac', '-b:a', '224k'] : [];
const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'warning', '-framerate', String(FPS), '-i', path.join(seq, '%05d.jpg'), ...sound, '-vf', ['scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', ...lift].join(','), '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'slow', '-crf', draft ? '26' : '20', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', ...(sound.length ? ['-shortest'] : []), film], { stdio: 'inherit' });
fs.rmSync(seq, { recursive: true, force: true });
if (r.status) process.exit(r.status);
console.log(`${film}, ${(fs.statSync(film).size / 1e6).toFixed(1)} MB`);
