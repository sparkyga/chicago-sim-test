// Opens the sim to phones on the same Wi-Fi: builds it, serves it from this computer and prints the
// address as a QR code. Nothing leaves the local network, and it stops when you close this window.
//   npm run phone            build first
//   npm run phone -- --keep  serve the last build again
import { existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { renderUnicodeCompact } from 'uqr';
import { build, preview } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), port = Number(process.env.PORT) || 4173;
process.chdir(root);
if (!process.argv.includes('--keep') || !existsSync('dist/index.html')) { console.log('Building. This takes a moment.'); await build({ root, logLevel: 'warn' }); }
const server = await preview({ root, logLevel: 'warn', preview: { host: '0.0.0.0', port, strictPort: false } });
const at = server.httpServer.address().port;
// Home networks first; virtual adapters (Docker, VPNs) last.
const rank = (n, a) => (/^(docker|br-|veth|vmnet|utun|tun|tap|vEthernet|vboxnet)/i.test(n) ? 9 : a.startsWith('192.168.') ? 0 : a.startsWith('10.') ? 1 : a.startsWith('172.') ? 2 : 5);
const found = Object.entries(networkInterfaces()).flatMap(([n, l]) => (l ?? []).filter((i) => i.family === 'IPv4' && !i.internal).map((i) => [rank(n, i.address), i.address])).sort((a, b) => a[0] - b[0]).map(([, a]) => `http://${a}:${at}/`);
if (!found.length) console.log(`\nNo network found. On this computer: http://localhost:${at}/`);
else {
  console.log(`\n${renderUnicodeCompact(found[0], { border: 2 })}\n\nScan it with the phone camera, or type ${found[0]}`);
  if (found.length > 1) console.log(`If that does not load, try ${found.slice(1).join(' or ')}`);
  console.log('The phone has to be on the same Wi-Fi. If the computer asks whether Node may use the network, allow it for private networks.');
}
console.log('Ctrl+C stops it.');
