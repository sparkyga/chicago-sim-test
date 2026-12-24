import { M } from '../../game/art';
import { arc, steps } from '../exteriors/masonry';
import { glaze } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { flat, roofed, type XZ } from '../exteriors/roofs';
import { above, bays, brick, letters } from './depaul-halls';
import { B, body, course, CUT, face, light, spots, ST } from './depaul-parts';

/** The sports halls, the old orphanage and the residences of the campus, after the pictures of the university. */
const LIMB = 0xd2c9b4, FR = 0x2b3034, GL = 0x3b4c56, SL = 0x5c6268;

/** Sanctuary Hall, once an orphanage: dark red brick on rough stone, small windows under flat arches, wings with hipped slate roofs and green gutters, brick shafts between them. */
export function sanctuary(k: Kit) {
  const R: XZ[] = [[-359.0, -554.19], [-358.64, -549.93], [-352.7, -546.59], [-334.22, -546.8], [-334.2, -544.83], [-341.61, -544.75], [-341.47, -533.55], [-346.9, -533.49], [-346.74, -520.29], [-328.29, -520.5], [-328.22, -514.19], [-336.57, -514.09], [-336.45, -503.23], [-314.67, -503.48], [-314.81, -515.05], [-323.28, -514.95], [-323.33, -519.22], [-316.4, -519.31], [-316.55, -532.34], [-319.78, -532.31], [-319.82, -535.91], [-323.22, -535.87], [-323.35, -547.3], [-318.16, -547.36], [-318.28, -558.5], [-323.91, -558.43], [-324.04, -570.71], [-321.8, -570.73], [-321.84, -574.24], [-318.3, -574.28], [-318.43, -585.91], [-320.06, -587.48], [-324.49, -587.54], [-326.52, -585.69], [-348.79, -585.91], [-348.79, -584.86], [-353.67, -584.91], [-353.61, -573.44], [-342.38, -573.61], [-342.19, -560.5], [-334.72, -560.61], [-334.69, -558.68], [-353.09, -558.41]], H = 14.8, br = 0x84493a, cu = 0x4f7464;
  const { p } = body(k, { ring: R, y: k.ground(-320, -589.5), h: H, wall: br, parapet: 0.2, coping: cu, roof: 0x6d6f70 }, (S, l) => {
    brick(S, l, H, br); face(S, 0.08, -l / 2, l / 2, -1, 1.3, 0x9a9080, M.HEWN); course(S, 1.35, l, 0.18, LIMB, 0.14); course(S, H - 0.55, l, 0.3, br, 0.14); course(S, H - 0.1, l, 0.32, cu, 0.4); if (l < 3.2) return;
    bays(S, l, Math.max(1, Math.round(l / 3.1)), [1.9, 5.3, 8.6, 11.8].map((y) => ({ y, w: 1.15, h: y > 11 ? 1.9 : 2.1, frame: 0x3a3230, glass: GL, trim: LIMB })), { edge: 0.4 }); for (const z of spots(l, Math.max(1, Math.round(l / 3.1)), 0.4)) for (const y of [1.9, 5.3, 8.6, 11.8]) S.box(0.05, y + (y > 11 ? 2.05 : 2.25), z, 0.1, 0.28, 1.5, 0x6d3a30, B, 'klrt');
  });
  p.frame(); const o = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, roof = (a: XZ, b: XZ, h: number, hip: number) => roofed(p, o(...a), o(...b), h, H, H + h * 0.72, SL, M.SHINGLE, { hipA: hip, hipB: hip, over: 0.25 });
  roof([-353.2, -579.7], [-318.6, -580.4], 5.7, 5.2); roof([-353, -552.9], [-318.4, -552.9], 5.5, 5); roof([-346.6, -527.1], [-316.7, -525.9], 6.4, 5.6); roof([-336.4, -508.9], [-314.8, -509.4], 5.4, 5); roofed(p, o(-329.8, -576), o(-329.2, -508), 5.6, H, H + 3.4, SL, M.SHINGLE, {});
  for (const [x, z, h] of [[-321.3, -572.2, 20.5], [-338, -559, 19.4], [-321, -534.2, 19.6]]) { const [u, v] = o(x, z); p.box(u, h / 2, v, 3.6, h, 3.4, br, B, 'b'); p.draw.box(u, h + 0.1, v, 3.9, 0.24, 3.7, LIMB, CUT); }
}

/** Ray Meyer Fitness Center: brick with bands of stone, tall fields of glass in stone frames, a pale top storey with a long window. */
export function gym(k: Kit) {
  const R: XZ[] = [[-283.71, -341.57], [-281.21, -248.81], [-244.0, -249.62], [-246.26, -342.57]], H = 15.6, br = 0x86533f, pan = 0xcfcabd;
  const { p, r } = body(k, { ring: R, y: k.ground(-286, -296), h: H, wall: br, parapet: 0.7, coping: 0xdedace }, (S, l, i, q) => {
    brick(S, l, H, br); face(S, 0.04, -l / 2, l / 2, 12.2, H, pan, CUT); course(S, 0.3, l, 1.6, LIMB, 0.14); for (const y of [4.6, 8.6, 12.1]) course(S, y, l, 0.32, LIMB, 0.14); course(S, H - 0.1, l, 0.4, 0xdedace, 0.26); const m = Math.round(l / 5); for (let j = 1; j < m; j++) face(S, 0.06, -l / 2 + (l * j) / m - 0.03, -l / 2 + (l * j) / m + 0.03, 12.4, H - 0.4, 0xa9a598);
    if (i === 1 || i === 3) { bays(S, l, 6, [{ y: 5.3, w: 1.8, h: 2.4 }, { y: 1.3, w: 1.8, h: 2.4 }].map((e) => ({ cols: 2, rows: 2, frame: FR, glass: GL, trim: LIMB, ...e })), { seed: i }); return; }
    const field = (z: number, w: number, n: number, high = 12) => { const u = (w - 0.7) / n; for (let j = 0; j <= n; j++) S.box(0.2, high / 2, z - (w - 0.7) / 2 + u * j, 0.4, high, 0.75, LIMB, CUT, 'kb'); S.box(0.16, high, z, 0.34, 0.5, w, LIMB, CUT, 'k'); for (let j = 0; j < n; j++) for (const [y, h] of [[0.9, 3.4], [5.0, 3.2], [9.0, 2.6]]) if (y < high) light(S, y, z - (w - 0.7) / 2 + u * (j + 0.5), u - 0.9, h, { cols: 3, rows: 3, frame: FR, glass: 0x4f6470, trim: LIMB, x: 0.06, lit: 0.6 }); };
    if (i === 2) { for (const z of [-30, 0, 30]) field(z, 16, 3); return; }
    field(22, 4.4, 1); field(6.5, 11.4, 2); for (const [z, w, n] of [[-10, 12, 3], [-28.5, 16, 4]]) field(z, w, n); field(-41.5, 5, 1); light(S, 13, -8, 72, 1.5, { cols: 30, rows: 1, frame: FR, glass: 0x4f6470, sill: false, x: 0.05 });
    light(S, 0.1, 6.5, 8.5, 3.2, { cols: 8, rows: 1, frame: 0x6a2f26, glass: 0x5a5140, lit: 1, sill: false, x: 0.36 }); S.box(1.9, 3.75, 6.5, 3.4, 0.24, 11, 0x50626a); for (const e of [2.2, 10.8]) S.beam([3.4, 3.85, e], [0.4, 6.2, e], 0.07, 0x50626a);
    letters(q, 'RAY MEYER FITNESS CENTER', 0.05, 7.3, 35, 9.2, 0.62, '#2b3034');
  }); p.frame(); above(p, r, 11, H - 0.7, H + 3, 0xbdb9ad, M.CORRUGATED);
}

/** Sullivan Athletic Center: brick, stone piers and pale metal in two storeys, a taller block of brick at its north end, and a wall of glass over the doors. */
export function sullivan(k: Kit) {
  const R: XZ[] = [[-286.81, -480.48], [-284.47, -409.33], [-277.17, -409.57], [-277.18, -406.56], [-243.31, -407.1], [-244.34, -459.52], [-245.43, -462.76], [-247.02, -462.8], [-247.41, -481.3]], H = 12.4, br = 0x86533f, pan = 0xc9c6bd;
  const row = (y: number, h: number) => ({ y, w: 3.0, h, cols: 4, rows: 2, frame: FR, glass: GL, trim: LIMB, head: 0.3 });
  const { p } = body(k, { ring: R, y: k.ground(-289, -445), h: H, wall: br, parapet: 0.7, coping: 0xdbd8ce }, (S, l, i, q) => {
    brick(S, l, H, br); face(S, 0.05, -l / 2, l / 2, 8.4, H, pan, CUT); course(S, 0.2, l, 1.0, LIMB, 0.1); course(S, 4.4, l, 0.4, LIMB, 0.14); course(S, 8.3, l, 0.4, LIMB, 0.2); course(S, H - 0.15, l, 0.4, 0xdbd8ce, 0.3); const m = Math.round(l / 2.4); for (let j = 1; j < m; j++) face(S, 0.07, -l / 2 + (l * j) / m - 0.02, -l / 2 + (l * j) / m + 0.02, 8.6, H - 0.4, 0xa5a298); for (const y of [9.7, 11]) face(S, 0.07, -l / 2, l / 2, y - 0.02, y + 0.02, 0xa5a298); if (l < 8) return;
    if (i) { bays(S, l, Math.round(l / 6), [row(1, 2.8), row(5.2, 2.4)], { seed: i }); return; }
    for (const z of [12.6, 7.4, 2.2, -22.5, -29.5]) { light(S, 0.9, z, 3.2, 2.9, row(0, 0)); light(S, 5.1, z, 3.0, 2.5, row(0, 0)); } for (const z of [15.2, 10, 4.8, -0.6, -14.6, -19]) { S.box(0.4, 4.8, z, 0.8, 9.6, 0.9, 0xa79b86, CUT, 'kb'); }
    glaze(S, 0.3, 0.1, 9.4, -13.8, -1.2, 9, 7, { glass: 0x7f959c, bar: 0xdcdad0, lit: 0.7 }); S.box(0.15, 4.8, -7.5, 0.3, 9.6, 13.2, 0xd6d3c8, CUT, 'kb'); S.box(1.2, 3.4, -7.5, 2.0, 0.24, 8, 0x50585c); letters(q, 'SULLIVAN ATHLETIC CENTER', 0.42, 9.0, -7.5, 8.6, 0.52, '#3a3f42');
  });
  // The block at the north end, one storey more.
  const N: XZ[] = ([[-286.81, -480.48], [-286.3, -464.5], [-262, -465], [-262.4, -481]] as XZ[]).map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v]; }), T = 17.2; p.frame(); p.block(N, H - 1, T); flat(p.draw, N, T, 0xa7a59e, CUT);
  N.forEach((a, i) => { const b = N[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), D = p.draw; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); const f = i === 0 || i === 3 ? 0.09 : 0, y0 = f ? -0.6 : H - 1; face(D, f, -l / 2, l / 2, y0, T, br, B); course(D, T - 0.2, l, 0.5, LIMB, 0.24, f); if (!f) return; for (const y of [4.4, 8.3, 12.6]) course(D, y, l, 0.36, LIMB, 0.12, f); bays(D, l, i ? 4 : 3, [1, 5.2, 9.1, 13.5].map((y) => ({ ...row(y, 2.5), w: 2.7, x: f })), { seed: 7 + i }); }); p.frame();
}

/** Munroe Hall: a slab of khaki brick from the sixties, wide white windows in even rows, over a lower house of red brick and glass on Clifton. */
export function munroe(k: Kit) {
  const y = k.ground(-606, -440), L: XZ[] = [[-643.35, -465.55], [-641.44, -412.21], [-633.56, -412.4], [-633.51, -410.64], [-623.26, -410.9], [-623.17, -407.56], [-608.43, -407.94], [-608.89, -425.75], [-616.65, -425.55], [-616.97, -437.93], [-613.0, -438.04], [-613.55, -458.91], [-617.15, -458.82], [-617.75, -465.66]], br = 0x88533f, kh = 0x9a946f, H = 20.8;
  body(k, { ring: L, y, h: 7.4, wall: br, parapet: 0.5, coping: LIMB }, (S, l, i) => { brick(S, l, 7.4, br); course(S, 0.1, l, 1, LIMB, 0.1); course(S, 4.5, l, 0.3, LIMB, 0.12); course(S, 7.2, l, 0.4, LIMB, 0.2); if (l < 5) return; bays(S, l, Math.round(l / 4.4), [{ y: 0.8, w: 3.2, h: 3.1, cols: 3, rows: 2, lit: 0.7 }, { y: 5.0, w: 3.2, h: 1.5, cols: 3, rows: 1 }].map((e) => ({ frame: FR, glass: 0x3f5a62, trim: LIMB, ...e })), { seed: i }); });
  const T: XZ[] = [[-641.6, -464.2], [-640, -413.6], [-624.8, -414], [-626.4, -464.6]];
  body(k, { ring: T, y, h: H, wall: kh, code: B, parapet: 0.4, coping: 0xaaa582 }, (S, l, i) => { brick(S, l, H, kh); course(S, H - 0.1, l, 0.3, 0xaaa582, 0.08); if (i % 2) { for (let f = 0; f < 5; f++) light(S, 7.9 + f * 2.6, 3.4, 1.6, 1.4, { cols: 2, rows: 1, frame: 0xe3e1d8, glass: GL }); return; } bays(S, l, 13, Array.from({ length: 5 }, (_, f) => ({ y: 7.9 + f * 2.6, w: 2.7, h: 1.55, cols: 2, rows: 2, frame: 0xe3e1d8, glass: GL, trim: 0xc2bd9b })), { seed: i }); });
  const p = k.at(-632.6, -440, -Math.PI / 2, y); p.box(0, H + 1.4, 0, 14, 3.4, 5, kh, B, 'b'); for (const s of [1, -1]) p.draw.box(0, H + 1.6, s * 2.52, 11, 1.8, 0.06, 0x4c4a40, M.LOUVER);
}

/** The Vincentian residence: five plain storeys in bands of grey stone, small windows, a round door in a stone frame up some steps. */
export function residence(k: Kit) {
  const R: XZ[] = [[-378.18, -300.43], [-377.92, -278.71], [-349.23, -279.07], [-349.44, -296.04], [-363.16, -295.87], [-363.22, -300.61]], H = 15.8, st = 0x9a9583, li = 0xaea996;
  body(k, { ring: R, y: k.ground(-381, -289), h: H, wall: st, code: ST, parapet: 0.5, coping: li }, (S, l, i) => {
    brick(S, l, H, st, ST); for (const y of [3.3, 6.4, 9.4, 12.4]) course(S, y, l, 0.7, li, 0.08); course(S, H - 0.3, l, 0.6, li, 0.16); const front = i === 0, at = front ? [-9, -7.2, -4.2, -1.6, 0.2, 9.4] : spots(l, Math.max(1, Math.round(l / 2.7)));
    for (const z of at) for (const y of [0.9, 4.0, 7.0, 10.1, 13.0]) light(S, y, z, 1.05, y < 1 ? 1.5 : 1.6, { frame: 0xd9d6ca, glass: 0x4c5f70, trim: li, seed: i }); if (!front) return;
    S.box(0.3, H / 2 + 0.3, 5, 0.6, H + 1.4, 4.6, li, CUT, 'kb'); for (const e of [-1, 1]) for (const y of [6.3, 9.6, 12.7]) light(S, y, 5 + e * 0.75, 0.95, 1.7, { frame: 0xd9d6ca, glass: 0x4c5f70, trim: li, x: 0.6 }); S.box(0.75, 2.6, 5, 0.5, 5.6, 4.0, li, CUT, 'kb'); light(S, 1.3, 5, 2.1, 3.3, { arch: true, cols: 2, rows: 2, frame: 0x3a302a, glass: 0x4c4438, trim: li, ring: 0.34, x: 1.0, lit: 1, sill: false }); S.box(1.02, 5.3, 5, 0.6, 0.3, 4.4, li, CUT);
  }); { const q = k.at(-378.05, -294.5, Math.PI, k.ground(-381, -289)); q.floor(0.9, -1.7, 2.4, 1.7, 1.25, li, CUT, 1.5); steps(q, 2.4, 4.2, 1.25, 0, 3.4, li, [1.6, -1.6]); }
}

/** What stands out from houses that a page of the book draws: the glass gable of the music center on Halsted, the crown of Ozanam Hall, the
 *  stair tower of the parking deck. */
export function music(k: Kit) {

  const g = 0x55595c, q = k.at(78.4, -500, 0), S = q.draw, r = 5.6, y = 11.6; q.box(1.3, y / 2, 0, 2.6, y, r * 2 + 0.6, 0x86533f, B, 'b'); glaze(S, 2.65, 0.4, y, -r + 0.3, r - 0.3, 8, 8, { glass: 0x4d6470, bar: g, lit: 0.7 });
  for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 12, b = (Math.PI * (i + 1)) / 12, P = (t: number, x: number, e = r) => [x, y + Math.sin(t) * e, Math.cos(t) * e], c = [2.66, y, 0]; S.quad(c, c, P(b, 2.66), P(a, 2.66), 0x4d6470, M.WINDOW); S.quad(P(a, 3.0, r + 0.3), P(b, 3.0, r + 0.3), P(b, -12, r + 0.3), P(a, -12, r + 0.3), g, M.CORRUGATED, true); if (i) S.beam([2.72, y, 0], P(a, 2.72), 0.08, g); } arc(S, 2.6, y, 0, r - 0.2, r + 0.4, 0.4, g, 0, 0, Math.PI, 14); arc(S, 2.68, y, 0, r * 0.5, r * 0.54, 0.05, g, 0, 0, Math.PI, 10); S.box(2.9, y, 0, 0.5, 0.36, r * 2 + 0.8, g); q.block([[-12, -r], [2.6, -r], [2.6, r], [-12, r]], y, y + 3.4);
  letters(q, 'HOLTSCHNEIDER PERFORMANCE CENTER', 2.95, 5.0, 0, 9.6, 0.6, '#ece8dc'); S.box(2.8, 5.0, 0, 0.24, 0.9, 10.2, g); S.box(3.6, 3.3, 0, 1.9, 0.2, 6, g);
  { const h = k.at(52, -488, 0, q.y), T = h.draw; h.box(0, 17, 0, 36, 5.4, 22, 0xcdc8ba, M.CORRUGATED, 'b'); T.box(0, 19.8, 0, 36.6, 0.3, 22.6, 0xa9a59a); }
}
/** The welcome center turns to the lot on Sheffield: a stone attic with the name over three arches, slopes of grey metal over the wide windows beside them. */
export function welcome(k: Kit) {
  const y = k.ground(-372, -628.5), p = k.at(-375.4, -628.5, 0.02, y), S = p.draw, br = 0xa9775a;
  p.box(0.6, 3.5, 0, 3.0, 7.2, 7.2, br, B, 'b'); S.box(0.65, 7.5, 0, 3.4, 1.4, 7.6, LIMB, CUT); letters(p, 'WELCOME CENTER', 2.37, 7.6, 0, 6.6, 0.66, '#5a5140'); light(S, 0.1, 0, 3.7, 4.7, { arch: true, cols: 4, rows: 2, frame: FR, glass: 0x4a4436, trim: LIMB, ring: 0.45, x: 2.1, lit: 1, sill: false }); letters(p, 'DEPAUL UNIVERSITY', 2.14, 6.3, 0, 4.4, 0.42, '#efe9d8');
  for (const s of [1, -1]) { p.frame(0.6, 0, s * 3.62, s > 0 ? -Math.PI / 2 : Math.PI / 2); light(S, 0.1, 0, 1.7, 4.2, { arch: true, cols: 2, rows: 2, frame: FR, glass: 0x4a4436, trim: LIMB, ring: 0.3, lit: 1, sill: false }); p.frame(); }
  for (const [z, w] of [[-13, 15], [13.6, 15]]) S.quad([-1.9, 4.6, z + w / 2], [-1.9, 4.6, z - w / 2], [-3.1, 6.4, z - w / 2], [-3.1, 6.4, z + w / 2], 0x6f767b, M.CORRUGATED, true);
}
/** The door of University Hall on Clifton: set back in the dark under a field of stone, a ramp with rails before it. */
export function university(k: Kit) {
  const p = k.at(-586.3, -535.5, Math.PI, k.ground(-589, -535.5)), S = p.draw; S.box(0.15, 12.1, 0, 0.3, 1.9, 6.4, LIMB, CUT, 'kb'); S.box(0.2, 13.1, 0, 0.5, 0.3, 6.8, LIMB, CUT); S.box(0.12, 1.5, 0, 0.24, 3.2, 5.2, 0x2a2422, 0, 'kb'); light(S, 0.3, 0, 3.4, 2.5, { cols: 4, rows: 1, frame: 0x3a2c28, glass: 0x6a5a40, lit: 1, sill: false, x: 0.26 }); S.box(0.3, 3.3, 0, 0.6, 0.35, 5.6, LIMB, CUT, 'k'); p.board(1.2, 1.2, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#a89f8a'; c.lineWidth = w * 0.06; c.beginPath(); c.arc(w / 2, h / 2, w * 0.38, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w / 2, h * 0.2); c.lineTo(w / 2, h * 0.8); c.moveTo(w * 0.3, h * 0.42); c.lineTo(w * 0.7, h * 0.42); c.stroke(); }, 0.32, 12.1, 0, { cut: true, px: 60 });
}
export function ozanam(k: Kit) {
  const y = k.ground(-612, -582), p = k.at(-615.4, -575.4, Math.PI / 4, y), S = p.draw, c = 0xc9bfa8; S.cyl(0, 0, 22.6, 24.6, 4.1, 4.1, 8, c, CUT); S.cyl(0, 0, 24.6, 24.95, 4.6, 4.9, 8, 0xd8d0bb, CUT); S.cyl(0, 0, 22.4, 22.8, 4.7, 4.7, 8, 0xd8d0bb, CUT); p.block([[-3.4, -3.4], [3.4, -3.4], [3.4, 3.4], [-3.4, 3.4]], 22, 25.4);
}
export function deck(k: Kit) {
  const p = k.at(-610.2, -546.6, 0, k.ground(-607, -548)), S = p.draw, H = 19.4; p.box(0, H / 2 - 0.5, 0, 6.2, H + 1, 6.2, 0x2f3a40, 0, 'b'); for (let i = 0; i < 4; i++) { p.frame(Math.cos(i * Math.PI / 2) * 3.12, 0, -Math.sin(i * Math.PI / 2) * 3.12, i * Math.PI / 2); if (i !== 2) glaze(S, 0.02, 0.2, H - 0.2, -3, 3, 6, 18, { glass: 0x51686f, bar: 0x2a3034, lit: 0.45, seed: i }); } p.frame(); S.box(0, H + 0.1, 0, 6.8, 0.3, 6.8, 0x8d9192, CUT);
}

/** Corcoran Hall: four low storeys of tan brick in long level bands, dark windows between white boards, a flat dark porch on posts toward the field. */
export function corcoran(k: Kit) {
  const R: XZ[] = [[-201.71, -545.59], [-201.42, -534.9], [-172.6, -536.26], [-172.48, -527.33], [-155.3, -527.77], [-155.43, -536.59], [-129.71, -536.81], [-130.0, -547.51]], H = 11.8, br = 0xa06c4e, blk = 0x2b2725;
  body(k, { ring: R, y: k.ground(-166, -524), h: H, wall: br, parapet: 0.3, coping: blk }, (S, l, i) => {
    brick(S, l, H, br); course(S, H - 0.1, l, 0.35, blk, 0.3); if (l < 5) return; const n = Math.max(1, Math.round(l / 7.5)), u = l / n;
    for (const z of spots(l, n)) for (const y of [1.0, 3.8, 6.6, 9.35]) { face(S, 0.03, z - u / 2 + 0.7, z + u / 2 - 0.7, y - 0.05, y + 1.35, blk); light(S, y, z + 0.5, u - 3.2, 1.25, { cols: 3, rows: 1, frame: blk, glass: 0x39434a, sill: false, x: 0.02, seed: i }); face(S, 0.06, z - u / 2 + 0.8, z - u / 2 + 1.5, y, y + 1.3, 0xe0d8ca); S.box(0.05, y - 0.16, z, 0.12, 0.14, u - 1.2, LIMB, CUT, 'klrb'); }
  });
  const q = k.at(-167, -527.4, -Math.PI / 2, k.ground(-166, -524)), S = q.draw; q.box(2.1, 3.15, 0, 4.2, 0.45, 11, blk, 0); S.box(2.1, 3.42, 0, 4.5, 0.1, 11.3, 0x8d8678); for (let i = 0; i < 6; i++) { const z = -5.2 + i * 2.08; q.box(4.0, 1.5, z, 0.16, 3.1, 0.16, blk, 0, 'b'); if (i < 5) S.box(3.4, 2.6, z + 1.04, 0.28, 0.6, 0.28, 0xffc98a, M.LAMP); } light(S, 0.05, 1, 5, 2.7, { cols: 5, rows: 1, frame: blk, glass: 0x5a4a38, lit: 1, sill: false, x: 0.06 });
}

/** A parking house: brick piers with sloped caps over a foot of concrete, dark openings behind bars, small ones under the roof. */
function parking(k: Kit, R: XZ[], y: number, H: number, levels: number, way: (i: number, z: number) => boolean) {
  const br = 0x6f4238, con = 0xbcb7aa, dk = 0x1d2022, step = (H - 2.4) / levels;
  body(k, { ring: R, y, h: H, wall: br, parapet: 0.9, coping: con }, (S, l, i) => {
    brick(S, l, H, br); const n = Math.round(l / 6.2), u = l / n; course(S, H - 0.1, l, 0.3, con, 0.12);
    spots(l, n).forEach((z) => {
      const w = u - 1.0, open = way(i, z); if (!open) S.box(0.1, 0.4, z, 0.2, 2.2, u, con, CUT, 'klrb'); face(S, 0.03, z - w / 2, z + w / 2, open ? -0.4 : 1.5, 3.4, dk); if (open) { S.box(0.12, 3.6, z, 0.3, 0.6, u - 0.4, con, CUT, 'k'); S.box(0.2, 3.1, z, 0.1, 0.3, 2.6, 0xe0b83a, 0, 'k'); }
      for (let f = 0; f < levels; f++) { const a = 3.9 + f * step, top = f === levels - 1; if (top) { for (const e of [-w / 4, w / 4]) { face(S, 0.03, z + e - w * 0.2, z + e + w * 0.2, a + 0.5, a + step * 0.62, dk); S.box(0.05, a + step * 0.62 + 0.15, z + e, 0.12, 0.3, w * 0.42, con, CUT, 'klrt'); } } else { face(S, 0.03, z - w / 2, z + w / 2, a, a + step * 0.62, dk); S.box(0.05, a - 0.12, z, 0.14, 0.24, w + 0.2, con, CUT, 'klrb'); for (let b = 1; b < 4; b++) face(S, 0.06, z - w / 2, z + w / 2, a + b * step * 0.155 - 0.04, a + b * step * 0.155 + 0.04, 0x3f3a38); } for (const e of [-w / 4, 0, w / 4]) if (!top) face(S, 0.05, z + e - 0.06, z + e + 0.06, a, a + step * 0.62, 0x3f3a38); }
      for (const e of [-w / 4, 0, w / 4]) if (!open) face(S, 0.05, z + e - 0.05, z + e + 0.05, 1.5, 3.4, 0x3f3a38);
    });
    for (let j = 0; j <= n; j++) { const z = -l / 2 + u * j, t = H - step * 0.72; S.box(0.17, 0.9, z, 0.34, 3.0, 1.0, con, CUT, 'kb'); S.box(0.14, (2.4 + t) / 2, z, 0.28, t - 2.4, 0.8, br, B, 'ktb'); S.quad([0.3, t - 0.1, z + 0.42], [0.3, t - 0.1, z - 0.42], [0, t + 0.7, z - 0.42], [0, t + 0.7, z + 0.42], con, CUT); }
  });
}
export const garage = (k: Kit) => parking(k, [[-288.31, -551.6], [-286.85, -480.1], [-248.6, -480.8], [-250, -552.3]], k.ground(-291, -516), 9.8, 2, (i, z) => i === 0 && z < -26 && z > -33);
export function clifton(k: Kit) { parking(k, [[-647.63, -547.36], [-645.73, -469.99], [-607.77, -470.48], [-610.95, -548.33]], k.ground(-606, -510), 16.2, 4, (i, z) => i === 2 && z > 8 && z < 21); deck(k); }

/** The older half of the School of Music: upright strips of brick and dark glass between fins of concrete, a dark band under the roof. */
export function strips(k: Kit) {
  const R: XZ[] = [[12.45, -585.69], [13.05, -564.37], [60.29, -565.4], [60.64, -548.75], [74.85, -549.16], [74.01, -587.15]], H = 11.6, con = 0xb5ab98, br = 0x835044, dk = 0x20262a;
  body(k, { ring: R, y: k.ground(44, -590), h: H, wall: con, code: CUT, parapet: 0.4, coping: 0x4a4642 }, (S, l, i) => {
    brick(S, l, H, con, CUT); course(S, H - 0.15, l, 0.35, 0x4a4642, 0.4); course(S, 3.5, l, 0.8, con, 0.2); course(S, 0, l, 0.9, con, 0.24); if (l < 3) return; const n = Math.round(l / 1.55), u = l / n;
    for (let j = 0; j < n; j++) { const a = -l / 2 + u * j + 0.2, b = a + u - 0.4, g = j % 2 > 0; face(S, 0.03, a, b, 4.0, H - 1.9, g ? dk : br, g ? M.GLASS : B); face(S, 0.03, a, b, H - 1.5, H - 0.5, dk, M.GLASS); face(S, 0.03, a, b, 0.6, 3.0, g ? dk : br, g ? M.GLASS : B); if (g) face(S, 0.05, a, b, 7.1, 7.4, 0x3a3f42); }
    for (let j = 0; j <= n; j++) S.box(0.2, H / 2 - 0.1, -l / 2 + u * j, 0.4, H - 0.4, 0.34, con, CUT, 'kbt'); if (i === 4) { S.box(1.2, 3.3, 0, 2.6, 0.3, 7, con, CUT); light(S, 0.05, 0, 5.6, 2.9, { cols: 6, rows: 1, frame: dk, glass: 0x565040, lit: 1, sill: false, x: 0.42 }); }
  });
}

/** Mayer School on Clifton: the way in under a flat roof of concrete, the name, a sign and a flag in the yard before it. */
export function mayer(k: Kit) {
  const p = k.wall(-608.72, -288.81, -610.14, -368.68), S = p.draw, z = -1.5; S.box(0.1, 1.9, z, 0.2, 4.2, 8.6, 0xcfc6b2, CUT, 'kb'); light(S, 0.12, z, 5.6, 2.8, { cols: 6, rows: 1, frame: 0x8f9698, glass: 0x4f5a5e, lit: 1, sill: false, x: 0.2 }); p.box(1.6, 3.5, z, 3.2, 0.32, 9.4, 0xd6cfbf, CUT); for (const s of [1, -1]) { p.box(2.8, 1.6, z + s * 4.2, 0.22, 3.6, 0.22, 0x5b6468, 0, 'b'); }
  letters(p, 'OSCAR MAYER SCHOOL', 0.23, 4.5, z, 6.6, 0.55, '#4a4438');
}

/** Sanctuary Townhomes: three storeys of brick, and before it grey bays with low gables, two rows of small windows in each; in the middle a round arch
 *  with a round window over it. */
export function townhomes(k: Kit) {
  const R: XZ[] = [[-385.62, -572.96], [-384.04, -500.87], [-345.51, -501.7], [-345.75, -512.77], [-371.26, -512.22], [-372.58, -572.62], [-368.17, -572.72], [-368.11, -570.12], [-361.33, -570.26], [-361.41, -573.93], [-363.22, -573.89], [-363.3, -577.76], [-354.92, -577.94], [-355.08, -585.76], [-379.47, -585.24], [-379.3, -577.38], [-376.34, -577.44], [-376.25, -573.16]], H = 9.2, br = 0x8a4e3e, gry = 0x9a968a, y = k.ground(-386.4, -543);
  body(k, { ring: R, y, h: H, wall: br, parapet: 0.3, coping: 0x6b675f }, (S, l, i) => {
    brick(S, l, H, br); if (l < 6) { return; }
    if (i !== 0) { for (const z of spots(l, Math.round(l / 4))) for (const v of [1.2, 4, 6.8]) light(S, v, z, 1.3, 1.4, { cols: 2, rows: 1, frame: 0x5d7f9a, glass: 0x4a6478, trim: LIMB, seed: i }); return; }
    const n = 9, u = l / n; for (let j = 0; j < n; j++) {
      const z = -l / 2 + u * (j + 0.5); if (j === 4) { // the way through
        S.quad([0.5, H, z + u * 0.3], [0.5, H, z - u * 0.3], [0.5, H + 1.5, z], [0.5, H + 1.5, z], br, B); S.box(0.25, H / 2, z, 0.5, H, u * 0.62, br, B, 'kb'); arc(S, 0.5, 3.2, z, 0, 1.5, 0.05, 0x2a2422, 0, 0, Math.PI, 10); face(S, 0.55, z - 1.5, z + 1.5, -0.2, 3.2, 0x2a2422); arc(S, 0.5, 3.2, z, 1.5, 2.0, 0.14, 0x9c5a48, B, 0, Math.PI, 10); arc(S, 0.5, H - 0.6, z, 0, 0.5, 0.06, 0x4a6478, M.GLASS, 0, Math.PI * 2, 10); arc(S, 0.5, H - 0.6, z, 0.5, 0.75, 0.12, 0x9c5a48, B, 0, Math.PI * 2, 10); continue; }
      const w = u * 0.66, x = 1.3; S.box(x / 2, 6.1, z, x, 6.2, w, gry, CUT, 'k'); S.quad([x, 9.2, z + w / 2], [x, 9.2, z - w / 2], [x, 10.5, z], [x, 10.5, z], gry, CUT); for (const s of [1, -1]) { S.quad([x + 0.15, 9.15, z + s * (w / 2 + 0.15)], [x + 0.15, 10.6, z], [-3, 10.6, z], [-3, 9.15, z + s * (w / 2 + 0.15)], 0x5c6a62, M.SHINGLE, true); S.beam([x + 0.12, 9.15, z + s * (w / 2 + 0.1)], [x + 0.12, 10.62, z], 0.18, 0x4f6458); }
      for (const v of [4.0, 7.0]) { for (const e of [-1.75, -0.85, 0.85, 1.75]) light(S, v, z + e, 0.62, 1.15, { frame: 0x5d7f9a, glass: 0x4a6478, sill: false, rows: 2, x, seed: j }); } S.box(x + 0.1, 5.9, z, 0.25, 0.7, 1.9, 0x8d897d, CUT, 'k'); face(S, 0.04, z - w / 2, z + w / 2, 0, 2.9, 0x2a2624); light(S, 0.1, z - 0.8, 0.95, 2.1, { rows: 1, frame: 0x3c4c48, glass: 0x54483a, lit: 1, sill: false, x: 0.05 }); light(S, 0.6, z + 1, 1.7, 1.5, { cols: 2, rows: 1, frame: 0x5d7f9a, glass: 0x4a6478, sill: false, x: 0.05 });
    }
  });
}
