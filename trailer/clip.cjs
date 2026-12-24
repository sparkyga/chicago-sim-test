// Packs filmed shots for the cut: node trailer/clip.cjs <shot ...> [--in dir] [--out dir]
// trailer/out/<shot>/*.jpg becomes trailer/clips/<shot>.mp4, with <shot>.sound.json (for sound.cjs) and <shot>.keys.json (for text.cjs) beside it.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a.splice(i, 2)[1]; }, from = path.resolve(opt('in', path.join(__dirname, 'out'))), to = path.resolve(opt('out', path.join(__dirname, 'clips')));
fs.mkdirSync(to, { recursive: true });
for (const id of a) {
  const dir = path.join(from, id), n = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d+\.jpg$/.test(f)).sort() : [];
  if (!n.length || n.some((f, i) => parseInt(f) !== i)) { console.log(`${id}: ${n.length} pictures, not one after the other from 0. Film it in full first`); process.exitCode = 1; continue; }
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%05d.jpg'), '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(to, `${id}.mp4`)], { stdio: 'inherit' });
  if (r.status) { process.exitCode = 1; continue; }
  for (const k of ['sound', 'keys']) if (fs.existsSync(path.join(dir, `${k}.json`))) fs.copyFileSync(path.join(dir, `${k}.json`), path.join(to, `${id}.${k}.json`));
  console.log(`${id}: ${n.length} pictures, ${(n.length / 30).toFixed(2)} s, ${(fs.statSync(path.join(to, `${id}.mp4`)).size / 1e6).toFixed(1)} MB`);
}
