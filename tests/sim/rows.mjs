// Openings side by side on the second floor of homes with a page, beside the number that the photo has. Started by tests/tools/rows.mjs, see there.
import { suite } from './boot.mjs';
import { readFileSync } from 'node:fs';
import { buildFacades } from '../../src/world/build/facades';
import { cutCorners, dress, lookOf, settle } from '../../src/world/build/look';
import { pages } from '../../src/world/book/shelf';
import { loadPack } from '../../src/world/format';

suite('rows');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; }, LIST = Number(arg('--list', 0)), EVERY = Number(arg('--every', 1)), COUNTS = arg('--counts') ? JSON.parse(readFileSync(arg('--counts'), 'utf8')) : null; // for a version whose pages have no `row` yet
const PAGES = await pages(), man = JSON.parse(readFileSync(`${process.env.SIM_ROOT ?? '.'}/public/data/manifest.json`, 'utf8')), S = man.chunk, url = (f) => new URL(`data/${f}`, location.href).href, looks = (await loadPack(url('houses.bin'))).a;
const rowOf = (p) => (COUNTS ? COUNTS[p.at.join()] : p.row), want = PAGES.filter((p) => rowOf(p)), KEY = (p) => `${Math.floor((p.at[0] - man.x0) / S)} ${Math.floor((p.at[1] - man.z0) / S)}`;
/** The windows of a piece of wall on one floor, as `facade` in render/walls.ts lays them out: [middle, width] each. The same names as there. */
function windows(q, floor) {
  let { L, H, plan, win, mark, st, lv, b0, spare, w, f } = q, sp = 2.45, ww = 1, m2 = 1, skip = false; const ent = !!(f & 4), bay = !!(f & 32), topH = (st === 1 ? 0.4 : 0.8) + spare, fh = Math.max(2.2, (H - b0 - topH) / lv), old = (mark & 128) !== 0;
  if (L < 0.95 || floor >= lv) return [];
  let row = false, told = 0; if (plan > 127) { row = true; told = ((plan >> 2) & 3) + ((plan >> 4) & 4); plan = (plan & 51) + (old ? 8 : 0); }
  if (win === 1) { ww = 1.9; sp = 3; } else if (win === 2) { ww = 2.5; sp = 3.5; } else if (win === 3) { ww = 1.05; sp = 2.3; } else if (win === 5) { ww = plan & 8 ? 2 : 2.5; sp = 3.3; } else if (win === 6) { ww = 2; sp = 3.2; } else if (win === 7) { ww = 1.75; sp = 2.9; } else if (win === 4) { ww = 3; sp = 4; }
  if (bay) return [[L / 2, L > 2.4 ? Math.min(L - 0.6, 3.5) : L > 1.3 ? Math.min(1.3, L - 0.28) : Math.min(0.72, L - 0.36)]];
  const gate = ent && L > 1.9 && q.ground, lay = plan & 3, below = gate && floor === 0, dx = q.w / 255 * L, twin = st < 4 && (mark & 64) !== 0, out = new Map(); let n = Math.max(1, Math.floor((L - 0.35) / sp));
  if ((plan & 7) === 7 && !row) return [];
  for (let u = 0.01; u < L; u += 0.02) {
    let W = ww, k = win, cw = L / n, iu = Math.floor(u / cw), fu = u - (iu + 0.5) * cw, on = true;
    if (row && lay === 0 && !below) { if (told < 1) on = false; const m = Math.max(told, 1); cw = L / m; iu = Math.min(Math.floor(u / cw), m - 1); fu = u - (iu + 0.5) * cw; }
    else if (lay > 0 || row) {
      const near = Math.min(dx, L - dx), cd = Math.abs(dx - L / 2) < 0.7 ? Math.min(L * 0.36, 2.5) : 2 * Math.min(near, 1.3), s = u > dx ? 1 : -1, alone = row && lay > 0 && !(told & 3), room = alone ? 0 : (s > 0 ? L - dx : dx) - cd / 2;
      if (Math.abs(u - dx) < cd / 2 || room < 1.3) { iu = 0; fu = u - dx; cw = alone ? Math.min(2 * near, 2.6) : cd; if (!(row && lay === 2 && win !== 0)) { W = Math.min(lay === 2 ? 1 : 0.88, 2 * near - 0.4); k = 0; } if (lay === 3 && near > 1) { iu = fu > 0 ? 0 : 20; fu -= fu > 0 ? 0.46 : -0.46; W = 0.62; } }
      else {
        let m = row ? (lay > 0 ? told & 3 : near > L / 2 - 0.7 ? (told + 1) >> 1 : told < 2 ? told : told - 1) : Math.max(1, Math.floor((room - 0.02) / (win === 0 || win === 3 ? (lay === 2 ? 1.85 : 2.3) : sp - 0.2)));
        if (row && below && lay > 0 && told > 3) { m = 1; k = 2; W = 2.5; } if (m < 0.5) { on = false; m = 1; }
        cw = room / m; const t = (Math.abs(u - dx) - cd / 2) / cw; iu = Math.min(Math.floor(t), m - 1); fu = (t - iu - 0.5) * cw * s;
        if (row && lay === 1 && m > 1.5) { const o = t * cw, r = room - 1.9; if (o > r) { iu = 1; fu = (o - r - 0.95) * s; cw = 1.9; k = 0; W = 0.95; } else { iu = 0; fu = (o - r / 2) * s; cw = r; } } else if (row && lay === 2 && m < 1.5 && k === 0) fu = (t * cw - Math.max(room / 2, room - Math.max(near, 1.15))) * s;
        iu += s > 0 ? 1 : 9; if (below) W = Math.min(W, cw - 0.36, 2 * (Math.abs(u - fu - dx) - (twin ? 1.43 : 0.97)));
      }
    }
    W = Math.min(W, cw - 0.3); if (below && Math.abs(u - fu - dx) < W / 2 + (twin ? 1.41 : 0.95)) on = false;
    if (on && Math.abs(fu) < W / 2) { const e = out.get(iu); if (e) e[1] = u; else out.set(iu, [u, u]); }
  }
  return [...out.values()].map(([a, b]) => [(a + b) / 2, b - a]);
}
const chunks = new Map(); for (const p of process.env.SHOW ? want.filter((p) => process.env.SHOW.split(' ').includes(`${p.at}`)) : want) for (const k of [KEY(p)]) (chunks.get(k) ?? chunks.set(k, []).get(k)).push(p);
const T = {}, bad = [], edge = []; let all = 0, same = 0, near = 0, c = 0;
for (const [key, L_] of chunks) {
  if (c++ % EVERY) continue; const [i, j] = key.split(' ').map(Number); let pack; try { pack = await loadPack(url(`c/${i}_${j}.bin`)); } catch { continue; }
  const a = pack.a; dress(a, looks, j * man.nx + i, [man.x0 + (i + 0.5) * S, man.z0 + (j + 0.5) * S], PAGES.filter((p) => Math.abs(p.at[0] - man.x0 - (i + 0.5) * S) < S && Math.abs(p.at[1] - man.z0 - (j + 0.5) * S) < S)); if (!a.page) continue; cutCorners(a); settle(a, S); const F = buildFacades(pack);
  a.page.forEach((p, b) => {
    if (!p || !L_.includes(p)) return; const K = lookOf(a, b), st = K.style; if (K.open || K.type || st < 1 || st > 6 || st === 5) return;
    const Q = []; for (let v = F.own[b]; v < F.own[b + 1]; v += 4) { const f = F.inf[v * 4 + 1]; if (f & 200 || (f & 3) !== 2) continue; const I = (A, k) => A[v * 4 + k], lz = I(F.inf, 2), y = F.uv[v * 4 + 1] * 0.01; Q.push({ L: Math.abs(I(F.uv, 2)) * 0.01, H: I(F.uv, 3) * 0.01, u0: I(F.uv, 0) * 0.01, u1: F.uv[(v + 1) * 4] * 0.01, y0: y, y1: Math.max(F.uv[(v + 2) * 4 + 1], F.uv[(v + 3) * 4 + 1]) * 0.01, plan: 255 - I(F.col, 3), st: I(F.inf, 0) & 15, b0: (I(F.inf, 0) >> 4) * 0.15, lv: lz & 63, spare: (lz >> 6) * 0.4, win: I(F.lk, 0) & 7, mark: I(F.lk, 2), w: I(F.lk, 3), f, ground: !!(f & 16), A: [F.pos[v * 3], F.pos[v * 3 + 2]], B: [F.pos[v * 3 + 3], F.pos[v * 3 + 5]], nx: F.nrm[v * 4] / 127, nz: F.nrm[v * 4 + 2] / 127 }); }
    const D = Q.find((q) => (q.f & 4) && q.ground); if (!D || D.L > 26) return;
    const low = K.b0 + (D.H - D.b0 - 0.8) / D.lv * (D.lv > 1 ? 1.5 : 0.5), floor = D.lv > 1 ? 1 : 0; if (D.lv < 2) return; // of one floor the photo's number is that of the gable
    const B = Q.filter((q) => q.f & 32), feet = []; for (let i = 0; i + 2 < B.length; i += 3) feet.push([B[i].A, B[i + 2].B]);
    let n = 0; for (const q of Q) { if (q.nx * D.nx + q.nz * D.nz < 0.35 || q.y0 > low || q.y1 < low || !(q.f & 32) && feet.some(([m, n]) => [q.A, q.B].every((e) => { const l = Math.hypot(n[0] - m[0], n[1] - m[1]), t = ((e[0] - m[0]) * (n[0] - m[0]) + (e[1] - m[1]) * (n[1] - m[1])) / l, d = ((e[0] - m[0]) * (n[1] - m[1]) - (e[1] - m[1]) * (n[0] - m[0])) / l; return Math.abs(d) < 0.03 && t > -0.03 && t < l + 0.03; }))) continue; // behind a bay
      const W = windows(q, floor); for (const [u, w] of W) if (u > q.u0 && u <= q.u1 + 0.001) { n += q.f & 32 && q.L > 2.4 && (K.win === 0) ? 3 : 1; if (u - w / 2 < 0.12 || u + w / 2 > q.L - 0.12) edge.push(`${p.at} L ${q.L.toFixed(2)} at ${u.toFixed(2)} wide ${w.toFixed(2)} plan ${q.plan}`); } }
    if (process.env.SHOW && process.env.SHOW.split(' ').includes(`${p.at}`)) console.log(`${p.at}`, 'bay', K.bay, 'count', K.count, Q.map((q) => `L ${q.L.toFixed(2)} u ${q.u0.toFixed(1)}-${q.u1.toFixed(1)} y ${q.y0.toFixed(1)}-${q.y1.toFixed(1)} f ${q.f} plan ${q.plan} n ${(q.nx * D.nx + q.nz * D.nz).toFixed(2)}: ${windows(q, floor).map((w) => w.map((v) => v.toFixed(1)).join('/')).join(' ')}`).join('\n    '));
    const r = rowOf(p), k = `${['tall', 'pair', 'triple', 'small', 'steel', 'wide', 'slider', 'french'][K.win]}${K.bay ? ' + bay' : ''}`; all++; if (n === r) same++; if (Math.abs(n - r) < 2) near++; (T[k] ??= [0, 0, 0])[n === r ? 0 : n < r ? 1 : 2]++; if (n !== r) bad.push(`${p.at}  ${k}, photo ${r}, game ${n}, front ${D.L.toFixed(1)} m`);
  });
}
console.log(`${all} homes whose photo was counted: ${same} (${Math.round(same / all * 100)} %) have as many openings side by side on the second floor, ${Math.round(near / all * 100)} % within one; ${edge.length} windows nearer than 12 cm to the end of a wall`); if (LIST) for (let i = 0; i < edge.length; i += Math.ceil(edge.length / 8)) console.log('    ', edge[i]);
for (const [k, [s, l, m]] of Object.entries(T).sort((p, q) => q[1][0] + q[1][1] + q[1][2] - p[1][0] - p[1][1] - p[1][2])) console.log(`  ${k.padEnd(14)} ${String(s + l + m).padStart(5)}  same ${Math.round(s / (s + l + m) * 100)} %   too few ${l}   too many ${m}`);
if (LIST) { const s = Math.max(1, Math.floor(bad.length / LIST)); for (let i = 0; i < bad.length; i += s) console.log('   ', bad[i]); }
