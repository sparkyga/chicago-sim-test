// The openings that the shader for walls lays out, without a browser. For tests/sim/rows.mjs and the suite `rows`.
import { readFileSync } from 'node:fs';
import { C } from '../../src/world/classes';
import { buildFacades } from '../../src/world/build/facades';
import { cutCorners, dress, lookOf, settle } from '../../src/world/build/look';
import { pages } from '../../src/world/book/shelf';
import { loadPack } from '../../src/world/format';

export const PAGES = await pages();
const man = JSON.parse(readFileSync(`${process.env.SIM_ROOT ?? '.'}/public/data/manifest.json`, 'utf8')), S = man.chunk, url = (f) => new URL(`data/${f}`, location.href).href, looks = (await loadPack(url('houses.bin'))).a;
/** The versions before December 30, 05:00, had another meaning for bit 128: OLD=1. */
const OLD = !!process.env.OLD;
/** The windows of a piece of wall on one floor, as `facade` in render/walls.ts lays them out: [middle, width] each. The same names as there. */
export function windows(q, floor) {
  let { L, H, plan, win, mark, st, lv, b0, spare, w, f } = q, sp = 2.45, ww = 1, m2 = 1, skip = false; const ent = !!(f & 4), bay = !!(f & 32), topH = (st === 1 ? 0.4 : 0.8) + spare, fh = Math.max(2.2, (H - b0 - topH) / lv), old = (mark & 128) !== 0;
  if (OLD) plan &= 127; if (L < 0.95 || floor >= lv) return [];
  let row = false, told = 0; if (plan > 127 && !OLD) { row = true; told = ((plan >> 2) & 3) + ((plan >> 4) & 4); plan = (plan & 51) + (old ? 8 : 0); }
  if (win === 1) { ww = 1.9; sp = 3; } else if (win === 2) { ww = 2.5; sp = 3.5; } else if (win === 3) { ww = 1.05; sp = 2.3; } else if (win === 5) { ww = plan & 8 ? 2 : 2.5; sp = 3.3; } else if (win === 6) { ww = 2; sp = 3.2; } else if (win === 7) { ww = 1.75; sp = 2.9; } else if (win === 4) { ww = 3; sp = 4; }
  if (bay) return [[L / 2, L > 2.4 ? Math.min(L - 0.6, 3.5) : L > 1.3 ? Math.min(1.3, L - 0.28) : Math.min(0.72, L - 0.36)]];
  const gate = ent && L > 1.9 && q.ground, lay = plan & 3, below = gate && floor === 0, dx = q.w / 255 * L, twin = st < 4 && (mark & 64) !== 0, out = new Map(); let n = Math.max(1, Math.floor((L - 0.35) / sp));
  if ((plan & 7) === 7 && !row) return [[L / 2, 1]]; // the side of a corner house, where the lot decides
  if (lay === 0 && !row && below && !(st === 4 && L > 3) && n < 2.5) { const m = twin ? 1.42 : 0.96, r = Math.min(ww, L / n - 0.36) / 2 + m - 0.01, s = dx > L / 2 ? -1 : 1, room = (s > 0 ? L - dx : dx) - m - 0.29; if (Math.abs(L / n / 2 - dx) < r && (n < 1.5 || Math.abs((1.5 * L) / n - dx) < r) && room > 0.7) return [[dx + s * (m + room / 2), Math.min(ww, room)]]; } // one moves aside from the door
  for (let u = 0.01; u < L; u += 0.02) {
    let W = ww, k = win, cw = L / n, iu = Math.floor(u / cw), fu = u - (iu + 0.5) * cw, on = true;
    if (row && lay === 0 && !below) { if (told < 1) on = false; const m = Math.max(told, 1); cw = L / m; iu = Math.min(Math.floor(u / cw), m - 1); fu = u - (iu + 0.5) * cw; if (told === 4 && win !== 0 && win !== 3 && Math.abs(iu - 1.5) < 1) W = 0.95; }
    else if (lay > 0 || row) {
      const near = Math.min(dx, L - dx), cd = Math.abs(dx - L / 2) < 0.7 ? Math.min(L * 0.36, 2.5) : 2 * Math.min(near, 1.3), s = u > dx ? 1 : -1, alone = row && lay > 0 && !(told & 3), room = alone ? 0 : (s > 0 ? L - dx : dx) - cd / 2;
      if (Math.abs(u - dx) < cd / 2 || room < 1.3) { iu = 0; fu = u - dx; cw = alone ? Math.min(2 * near, 2.6) : cd; if (!(row && lay === 2 && win !== 0)) { W = Math.min(lay === 2 ? 1 : 0.88, 2 * near - 0.4); k = 0; } if (lay === 3 && near > 1) { iu = fu > 0 ? 0 : 20; fu -= fu > 0 ? 0.46 : -0.46; W = 0.62; } }
      else {
        let m = row ? (lay > 0 ? told & 3 : near > L / 2 - 0.7 ? (told === 4 && win !== 0 && win !== 3 ? 1 : (told + 1) >> 1) : told < 2 ? told : told - 1) : Math.max(1, Math.floor((room - 0.02) / (win === 0 || win === 3 ? (lay === 2 ? 1.85 : 2.3) : sp - 0.2)));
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
/** Every home of the map that has flats over its ground floor, `tell(a, b, K, Q, D, at)`: its look, its walls toward a street (behind a bay left out), the one with the door, and the middle of the block. `wants`: a page has to be of these. */
export async function homes(tell, { every = 1, wants = null } = {}) {
  let c = 0; const mine = wants && new Set(wants.map((p) => `${Math.floor((p.at[0] - man.x0) / S)} ${Math.floor((p.at[1] - man.z0) / S)}`));
  for (const [i, j] of man.chunks) {
    if (mine && !mine.has(`${i} ${j}`) || c++ % every) continue; const pack = await loadPack(url(`c/${i}_${j}.bin`)), a = pack.a, cx = man.x0 + (i + 0.5) * S, cz = man.z0 + (j + 0.5) * S; if (!a.bstyle?.length) continue;
    dress(a, looks, j * man.nx + i, [cx, cz], PAGES.filter((p) => Math.abs(p.at[0] - cx) < S && Math.abs(p.at[1] - cz) < S)); cutCorners(a); settle(a, S); const F = buildFacades(pack);
    for (let b = 0; b < a.bstyle.length; b++) {
      if (a.bflag[b] & 4 || wants && !(a.page?.[b] && wants.includes(a.page[b]))) continue; const K = lookOf(a, b), st = K.style; if (K.open || K.type || st < 1 || st > 6 || st === 5) continue;
      const Q = []; for (let v = F.own[b]; v < F.own[b + 1]; v += 4) { const f = F.inf[v * 4 + 1]; if (f & 200 || (f & 3) !== 2) continue; const I = (A, k) => A[v * 4 + k], lz = I(F.inf, 2); Q.push({ L: Math.abs(I(F.uv, 2)) * 0.01, H: I(F.uv, 3) * 0.01, u0: I(F.uv, 0) * 0.01, u1: F.uv[(v + 1) * 4] * 0.01, y0: F.uv[v * 4 + 1] * 0.01, y1: Math.max(F.uv[(v + 2) * 4 + 1], F.uv[(v + 3) * 4 + 1]) * 0.01, plan: 255 - I(F.col, 3), st: I(F.inf, 0) & 15, b0: (I(F.inf, 0) >> 4) * 0.15, lv: lz & 63, spare: (lz >> 6) * 0.4, win: I(F.lk, 0) & 7, mark: I(F.lk, 2), w: I(F.lk, 3), f, ground: !!(f & 16), A: [F.pos[v * 3], F.pos[v * 3 + 2]], B: [F.pos[v * 3 + 3], F.pos[v * 3 + 5]], nx: F.nrm[v * 4] / 127, nz: F.nrm[v * 4 + 2] / 127 }); }
      const B = Q.filter((q) => q.f & 32), feet = []; for (let i = 0; i + 2 < B.length; i += 3) feet.push([B[i].A, B[i + 2].B]);
      const seen = Q.filter((q) => q.f & 32 || !feet.some(([m, n]) => [q.A, q.B].every((e) => { const l = Math.hypot(n[0] - m[0], n[1] - m[1]), t = ((e[0] - m[0]) * (n[0] - m[0]) + (e[1] - m[1]) * (n[1] - m[1])) / l, d = ((e[0] - m[0]) * (n[1] - m[1]) - (e[1] - m[1]) * (n[0] - m[0])) / l; return Math.abs(d) < 0.03 && t > -0.03 && t < l + 0.03; })));
      tell(a, b, K, seen, seen.find((q) => (q.f & 4) && q.ground), [cx, cz]);
    }
  }
}
/** Is there a street within 25 m straight before the middle of a wall, and no house between? Past the edge of its block nobody can say: null. */
export function street(a, q) {
  const x0 = (q.A[0] + q.B[0]) / 2, z0 = (q.A[1] + q.B[1]) / 2, { bp0, pr0, rv0, vxy } = a;
  for (let d = 0.6; d < 25; d += 0.8) {
    const x = x0 + q.nx * d, z = z0 + q.nz * d; if (Math.abs(x) > S / 2 || Math.abs(z) > S / 2) return null; const X = x * 100, Z = z * 100, k = a.cls[Math.min(511, Math.floor((z + S / 2) * 2)) * 512 + Math.min(511, Math.floor((x + S / 2) * 2))];
    if (k === C.STREET || k === C.PAINT_WHITE || k === C.PAINT_YELLOW || k === C.PAINT_GREEN) return true;
    for (let b = 0; b < a.bstyle.length; b++) { let c = false; const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; if (Math.abs(vxy[s * 2] - X) > 9000 || Math.abs(vxy[s * 2 + 1] - Z) > 9000) continue; for (let i = s, j = e - 1; i < e; j = i++) if (vxy[i * 2 + 1] > Z !== vxy[j * 2 + 1] > Z && X < ((vxy[j * 2] - vxy[i * 2]) * (Z - vxy[i * 2 + 1])) / (vxy[j * 2 + 1] - vxy[i * 2 + 1]) + vxy[i * 2]) c = !c; if (c) return false; }
  }
  return false;
}
/** Walls of 4 m and more toward a street without one opening on any floor over the ground floor, and of 5 m and more with a front door and no window beside it. */
export async function bare(every = 1) {
  const out = [], low = []; let all = 0, doors = 0;
  const at = (a, b, q, cx, cz) => `${(cx + (q.A[0] + q.B[0]) / 2).toFixed(1)},${(cz + (q.A[1] + q.B[1]) / 2).toFixed(1)} ${q.L.toFixed(1)} m${a.page?.[b] ? ' page' : ''}`;
  await homes((a, b, K, Q, D, [cx, cz]) => {
    if (D && D.L >= 5 && D.L < 13 && !Q.some((q) => q.f & 32 && q.y0 < 1)) { doors++; if (!windows(D, 0).length) low.push(`${at(a, b, D, cx, cz)} plan ${D.plan} bay ${K.bay}${K.oriel ? ' oriel' : ''} count ${K.count} win ${D.win} door ${(D.w / 255 * D.L).toFixed(1)}`); }
    for (const q of Q) { if (q.f & 32 || q.L < 4 || q.lv < 2 || q.y1 - q.y0 < 3 || !street(a, q)) continue; all++; if (Array.from({ length: q.lv - (q.ground ? 1 : 0) }, (_, k) => k + (q.ground ? 1 : 0)).every((k) => !windows(q, k).length)) out.push(at(a, b, q, cx, cz)); }
  }, { every });
  return { all, out, doors, low };
}
/** How many openings side by side the second floor of a front has. */
export function abreast(K, Q, D) {
  const low = K.b0 + ((D.H - D.b0 - 0.8) / D.lv) * 1.5; let n = 0; const edge = [];
  for (const q of Q) { if (q.nx * D.nx + q.nz * D.nz < 0.35 || q.y0 > low || q.y1 < low) continue; for (const [u, w] of windows(q, 1)) if (u > q.u0 && u <= q.u1 + 0.001) { n += q.f & 32 && q.L > 2.4 && K.win === 0 ? 3 : 1; if (u - w / 2 < 0.12 || u + w / 2 > q.L - 0.12) edge.push(`L ${q.L.toFixed(2)} at ${u.toFixed(2)} wide ${w.toFixed(2)}`); } }
  return { n, edge };
}
