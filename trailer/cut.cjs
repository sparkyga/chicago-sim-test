// Puts the film together: node trailer/cut.cjs [--clips dir] [--text dir] [--track file.wav] [--out film.mp4] [--draft] [--only 601,602] [--mb 90] [--join]
// Every shot of cut.json comes from clips/<shot>.mp4 (clip.cjs) and gets its words from text/<shot> (text.cjs). A shot without a clip is a gray
// card with its number; without --draft that is an error. Finished pieces are kept in seg/ and made again only when something about them changed.
// --join puts the pieces one after the other as they are, large and quick, to look at. --mb is the size of the finished film.
// In cut.json: "from": 0.5 leaves out the beginning of a clip, "gamma": 1.2 makes it lighter, "sat": 1.1 stronger in colour, "speed": 1.5 faster, "zoom": 1.06 closer.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn, spawnSync } = require('child_process');
const FPS = 30, a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; }, draft = a.includes('--draft'), at = (d) => path.join(__dirname, d);
const clips = path.resolve(opt('clips', at('clips'))), text = path.resolve(opt('text', at('text'))), track = path.resolve(opt('track', at('out/track.wav'))), film = path.resolve(opt('out', at('out/film.mp4'))), seg = at(draft ? 'seg/draft' : 'seg/full'), only = opt('only', '').split(',').filter(Boolean);
const cut = JSON.parse(fs.readFileSync(at('cut.json'), 'utf8')).filter((c) => !only.length || only.some((o) => c.shot.startsWith(o))), gone = [], size = draft ? [960, 540] : [1920, 1080], [W, H] = size;
fs.mkdirSync(seg, { recursive: true }); fs.mkdirSync(path.dirname(film), { recursive: true });
const run = (args) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}: ${args.join(' ')}`)) : ok())); });
const time = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
async function piece(c) {
  const N = Math.round(c.seconds * FPS), clip = path.join(clips, `${c.shot}.mp4`), have = fs.existsSync(clip), words = path.join(text, c.shot), said = fs.existsSync(path.join(words, '00000.png')), v = c.speed ?? 1;
  if (!have) gone.push(c.shot);
  const id = crypto.createHash('md5').update(JSON.stringify([c, time(clip), time(path.join(words, 'stamp')), size, 5])).digest('hex').slice(0, 10), file = path.join(seg, `${c.shot}-${id}.mp4`);
  if (fs.existsSync(file)) return file;
  for (const f of fs.readdirSync(seg)) if (f.startsWith(`${c.shot}-`)) fs.rmSync(path.join(seg, f));
  const src = have ? ['-ss', String(c.from ?? 0), '-i', clip] : ['-f', 'lavfi', '-i', `color=0x55606a:s=${W}x${H}:r=${FPS}:d=${c.seconds}`];
  const tone = [v !== 1 ? `setpts=PTS/${v}` : '', c.gamma ? `lutyuv=y='16+219*pow(clip((val-16)/219\\,0\\,1)\\,${(1 / c.gamma).toFixed(4)})'` : '', c.sat ? `lutyuv=u='128+(val-128)*${c.sat}':v='128+(val-128)*${c.sat}'` : ''].filter(Boolean).map((s) => `${s},`).join(''), z = c.zoom ?? 1;
  const base = c.phone && have
    ? `[0:v]${tone}split[p0][p1];[p0]scale=-2:${H},crop=${W}:${H},gblur=sigma=${W / 60},lutyuv=y='16+(val-16)*0.42'[back];[p1]scale=${Math.round((W * 1624) / 1920)}:${Math.round((W * 750) / 1920)}:flags=lanczos[glass];[back][glass]overlay=(W-w)/2:${(H * 52) / 720}`
    : `[0:v]${tone}scale=${Math.round((W * z) / 2) * 2}:${Math.round((H * z) / 2) * 2}:flags=lanczos,crop=${W}:${H}`;
  const pad = `fps=${FPS},tpad=stop_mode=clone:stop_duration=2`;
  const card = have ? '' : `,drawtext=text='${c.shot}':fontcolor=white@0.6:fontsize=${H / 12}:x=(w-tw)/2:y=h*0.3`;
  await run([...src, ...(said ? ['-framerate', String(FPS), '-i', path.join(words, '%05d.png')] : []), '-filter_complex', `${base},${pad}${card}[a]${said ? `;[1:v]scale=${W}:${H}:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuva444p[w];[a][w]overlay=0:0:format=yuv420[o]` : ''}`, '-map', said ? '[o]' : '[a]', '-frames:v', String(N), '-an', '-r', String(FPS), '-video_track_timescale', '15360', '-c:v', 'libx264', '-preset', draft ? 'ultrafast' : 'fast', '-crf', draft ? '26' : '12', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-f', 'mp4', `${file}.part`]);
  // A run that is stopped halfway must not leave a piece that looks finished, and a clip that is too short must not move everything after it.
  const n = Number(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', `${file}.part`]).stdout); if (n !== N) throw new Error(`${c.shot} has ${n} pictures instead of ${N}`);
  fs.renameSync(`${file}.part`, file);
  return file;
}
(async () => {
  const files = Array(cut.length), todo = cut.map((c, i) => [c, i]), one = async () => { for (let w = todo.shift(); w; w = todo.shift()) files[w[1]] = await piece(w[0]); };
  await Promise.all([one(), one(), one()]);
  const S = cut.reduce((n, c) => n + c.seconds, 0); console.log(`${cut.length} shots, ${S} s${gone.length ? `\nno clip yet (${gone.length}): ${gone.join(' ')}` : ''}`);
  if (gone.length && !draft) process.exit(1);
  const list = path.join(seg, 'list.txt'); fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
  const sound = fs.existsSync(track) && !only.length ? ['-i', track, '-map', '0:v', '-map', '1:a', ...(/\.m4a$/.test(track) ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '224k', '-ar', '48000'])] : [], put = ['-f', 'concat', '-safe', '0', '-i', list];
  const colour = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  if (draft || a.includes('--join')) await run([...put, ...sound, '-c:v', 'copy', '-movflags', '+faststart', film]);
  else { // in two passes, as good as the size allows
    const rate = Math.min(20000, Math.floor((Number(opt('mb', '90')) * 8000) / S - 232)), log = path.join(seg, 'pass'), x = ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-b:v', `${rate}k`, '-maxrate', `${rate * 3}k`, '-bufsize', `${rate * 6}k`, '-profile:v', 'high', ...colour, '-r', String(FPS), '-passlogfile', log];
    await run([...put, '-an', ...x, '-pass', '1', '-f', 'null', '-']); await run([...put, ...sound, ...x, '-pass', '2', '-movflags', '+faststart', film]);
  }
  console.log(`${film}, ${(fs.statSync(film).size / 1e6).toFixed(1)} MB${sound.length ? '' : ', silent'}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
