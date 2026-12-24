// node .v2/tools/site.mjs [port] &   Serves $OUT/site/<tag>/ (see bundle.mjs) at http://localhost:6532/<tag>/. Every tag uses the map data in public/.
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
const here = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, ''), root = `${process.env.OUT ?? `${here}/node_modules/.cache/look`}/site`, pub = `${here}/public`, type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
createServer((q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, ''), [tag, ...rest] = p.split('/'), f = rest.join('/') || 'index.html';
  for (const file of [join(root, tag, f), join(pub, f)]) { try { const s = statSync(file); if (!s.isFile()) continue; r.writeHead(200, { 'content-type': type[extname(file)] ?? 'application/octet-stream', 'content-length': s.size, 'cache-control': 'no-store' }); createReadStream(file).pipe(r); return; } catch { /* next */ } }
  r.writeHead(404); r.end('not here');
}).listen(Number(process.argv[2] ?? 6532), 'localhost', () => console.log('site up'));
