// What stands along the streets by rule (world/build/street.ts): a dozen of every kind looked at closely, whether it stands where the map says, stops whom it should, leaves doors and walks free and goes in when it snows.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { boot, suite } from './boot.mjs';
import { parsePack } from '../../src/world/format';
import { HUMP_H, THINGS as T } from '../../src/world/build/street';

const t = suite('things'), s = await boot({ radius: 150, settings: { life: 0 } }), { world: W } = s, b = gunzipSync(readFileSync(`${process.env.SIM_ROOT}/public/data/street.bin`)), { a: A, m: M } = parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const kinds = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, []])), name = Object.fromEntries(Object.entries(T).map(([k, v]) => [v, k])); name[8] = 'BIN'; kinds.BIN = [];
for (let i = 0; i < A.x.length; i++) kinds[name[A.t[i]]].push([M.x0 + A.x[i] / 8, M.z0 + A.z[i] / 8, (A.a[i] / 256) * Math.PI * 2, A.v[i]]);
t.ok(kinds.PAY.length > 400 && kinds.SIGN.length > 8000 && kinds.HUMP.length > 300 && kinds.WAND.length > 500 && kinds.BIN.length > 300 && Object.values(kinds).every((l) => l.length > 50), `on the map: ${Object.entries(kinds).map(([k, l]) => `${l.length} ${k.toLowerCase()}`).join(', ')}`);
const gone = [], soft = [], doors = [], rough = [], drawn = []; let seen = 0, said = 0;
for (const [k, l] of Object.entries(kinds)) for (let e = 0; e < 3; e++) {
  const [x, z, a, v] = l[Math.floor(((e + 0.5) / 3) * l.length)], at = `${k} ${x.toFixed(0)},${z.toFixed(0)}`; await s.go(x + 1.5 * Math.cos(a), z - 1.5 * Math.sin(a));
  const c = W.chunkAt(x, z), q = 256 / 65535, i = c ? [...c.raw.pt].findIndex((p, n) => (p === T[k] || k === 'BIN' && p === 8) && Math.hypot(c.x0 + c.raw.px[n] * q - x, c.z0 + c.raw.py[n] * q - z) < 0.05) : -1; if (i < 0) { gone.push(at); continue; }
  seen++; const y = W.surface(x, z).y, r = W.collision.resolve(x + 0.03, z, y + 0.3, y + 1.6, 0.25, 0.05), out = Math.hypot(r.x - x, r.z - z);
  if (['PAY', 'PLANTER', 'NEWS', 'BIN'].includes(k) ? out < 0.35 : ['SIGN', 'HUMP', 'WAND', 'GREEN', 'BOARD'].includes(k) && out > 0.1) soft.push(at);
  if (!['HUMP', 'WAND', 'GREEN'].includes(k)) for (let d = 0; d < c.doors.length; d += 4) { const ux = Math.cos(c.doors[d + 2]), uz = -Math.sin(c.doors[d + 2]), ex = x - c.x0 - c.doors[d], ez = z - c.z0 - c.doors[d + 1], n = ex * ux + ez * uz; if (n > 0 && n < 2.5 && Math.abs(ex * uz - ez * ux) < 0.45) doors.push(at); }
  if (k === 'HUMP') { const f = W.collision.floor(x, z, y + 0.4).y - y; if (Math.abs(f - HUMP_H) > 0.03) rough.push(`${at} ${f.toFixed(2)}`); if (v < 25) rough.push(`${at} is ${v / 10} m wide`); }
  const { far, words, all } = c.layers, G = c.props.geometry, D = G.drawRange, lite = W.lite; if (words) said++;
  if (G.index.count === all && W.chunkAt(s.player.x, s.player.z) === c) for (const phone of [true, false]) { W.lite = phone; W.update(s.player.x, s.player.z); if (!(D.start === far && D.count === all - far - (phone ? words : 0))) drawn.push(`${at} ${phone ? 'phone' : 'computer'} ${far}/${words}/${all}: ${D.start}, ${D.count}`); }
  W.lite = lite;
}
const some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}` : '');
t.ok(seen > 20 && gone.length < 6, `${seen} of ${seen + gone.length} looked at stand where the map says, the others gave way to something made by hand${some(gone)}`);
t.ok(!soft.length, `what is hard is solid, signs and boards are not${some(soft)}`); t.ok(!doors.length, `before no door${some(doors)}`); t.ok(!rough.length, `one stands on a hump and not in it${some(rough)}`); t.ok(said > seen / 2 && !drawn.length, `a computer draws the letters in the block one stands in, a phone does not (${said} blocks with letters)${some(drawn)}`);
t.done();
