import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { group, label, type Kit } from '../exteriors/kit';
import { cross, flat, pitched, walls, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { parishSign } from './parts';
import { course, CUT, Q, sashes, sheet } from './northcenter-parts';

const B = M.BRICK, ROOF = M.SHINGLE;

/** Concordia Lutheran Church at Seeley and Byron, 1912, after photos: dark red brick, a square tower with stepped battlements at the corner, a gable with a broad pointed window, a second gable on
 *  Byron Street, and two pointed doors under stepped tops of stone. +x is west, out of the front; z runs to the north. */
export function concordia(k: Kit) {
  const p = k.at(-2465, -3573.6, Math.PI, 6.2), D = p.draw, brick = 0x7a5246, dark = 0x63433a, st = 0xc9a88c, slate = 0x6e7175, pale = 0xdfe6df, box4 = (u0: number, u1: number, v0: number, v1: number): XZ[] => [[u1, v1], [u1, v0], [u0, v0], [u0, v1]].reverse() as XZ[], W = 6.6, E = 9.6, R = 15.6;
  const body = (u0: number, u1: number, v0: number, v1: number, h: number, top = 0) => { const r = box4(u0, u1, v0, v1); walls(D, r, -0.6, h, brick, B); p.block(r, -0.6, h); if (top) flat(D, r, h, top, CUT); };
  body(-32.6, 0, -W, W, E); pitched(D, [0, 0], [-32.6, 0], W, E, R, slate, ROOF, { wall: brick, wallCode: B, over: 0.35 }); p.slopes([0, 0], [-32.6, 0], W, E, R);
  body(-33, -22.4, -W, 6.9, 9.2); pitched(D, [-27.7, 7], [-27.7, 0], 5.3, 9.2, 14.8, slate, ROOF, { wall: brick, wallCode: B, over: 0.3 }); body(-33, -11.4, -18, -W, 7.2, 0x99938a); body(-11.4, -9.8, -11, -W, 5, 0x99938a);
  // The tower.
  const T = 2.65, tu = -1.4, tv = 4.3, H = 19.4; body(tu - T, tu + T, tv - T, tv + T, H, 0x8a857b);
  for (let i = 0; i < 4; i++) {
    const S = p.frame(tu, 0, tv, i * Q).draw; for (const s of [1, -1]) { S.box(T + 0.1, 8.6, s * (T - 0.45), 0.2, 18.2, 0.9, brick, B, 'kb'); light(S, T, 13.8, s * 0.82, 0.95, 3.1, { pointed: false, trim: dark, plain: 0xaebfc0 }); S.box(T - 0.12, H + 0.75, s * (T - 0.45), 0.44, 1.5, 1.1, brick, B, 'b'); S.box(T - 0.12, H + 1.55, s * (T - 0.45), 0.6, 0.16, 1.3, st, CUT); }
    course(S, 13.1, T * 2, 0.26, 0.2, st); course(S, 18.2, T * 2, 0.24, 0.16, st); S.box(T - 0.12, H + 0.45, 0, 0.44, 0.9, 1.3, brick, B, 'b'); S.box(T - 0.12, H + 0.95, 0, 0.6, 0.16, 1.5, st, CUT); S.box(T - 0.12, H + 0.06, 0, 0.5, 0.14, T * 2, st, CUT); if (i < 2) { S.disc(T + 0.05, 10.5, 0, 1.05, 16, st, CUT); S.disc(T + 0.08, 10.5, 0, 0.85, 16, pale, M.GLASS); }
    S.box(T + 0.1, 0.2, 0, 0.22, 1.6, T * 2 + 0.2, brick, B, 'kb'); course(S, 2.3, T * 2, 0.36, 0.26, st);
  }
  // The gable on Seeley Avenue.
  const S = p.frame(0, 0, 0).draw; light(S, 0, 8.4, -2.1, 3.9, 4.9, { pointed: true, trim: dark, plain: 0xc9d3cb }); for (const e of [-3.1, -1.1]) S.box(0.08, 10, e, 0.06, 3, 0.1, dark, 0, 'k'); S.box(0.1, 8.15, -2.1, 0.24, 0.3, 4.8, st, CUT, 'k');
  for (const e of [-0.85, -2.1, -3.35]) { S.box(0.05, 5.7, e, 0.1, 2.2, 1.0, st, CUT, 'k'); S.box(0.08, 5.7, e, 0.08, 1.9, 0.78, 0xc3cbbd, M.GLASS, 'k'); } S.box(0.08, 4.5, -2.1, 0.2, 0.22, 4.2, st, CUT, 'k'); course(S, 2.3, 7.4, 0.36, 0.2, st, 0.01);
  for (const e of [-1, -2.4, -3.6]) S.box(0.04, 1.1, e, 0.08, 1.1, 1, 0x30383c, M.GLASS, 'k'); for (const s of [1, -1]) { S.beam([0.1, E - 0.1, s * (W + 0.2)], [0.1, R + 0.2, 0], 0.36, st, CUT); } S.box(0.2, 5.2, -W + 0.5, 0.4, 10.4, 0.9, brick, B, 'kb'); S.box(0.2, 10.5, -W + 0.5, 0.6, 0.2, 1.1, st, CUT); cross(S, 0, 0, R + 0.2, 1.1, st, CUT, Q);
  // Doors: under the tower and at the far end, each in a brick porch with a stepped top.
  for (const [x, z, w] of [[tu + T, tv, 2.15], [0, -5.2, 1.55]] as const) { const Y = 1.0, d = 1.1; p.frame(x, 0, z); S.box(d / 2, 1.9, 0, d, 5, w * 2, brick, B, 'kb'); S.box(d / 2, 4.5, 0, d + 0.2, 0.22, w * 2 + 0.2, st, CUT); S.box(d / 2, 4.95, 0, d, 0.8, w * 1.1, brick, B, 'b'); S.box(d / 2, 5.4, 0, d + 0.2, 0.2, w * 1.1 + 0.2, st, CUT); for (const s of [1, -1]) { S.box(d / 2 + 0.05, 4.9, s * (w - 0.2), d, 0.7, 0.42, brick, B, 'b'); S.box(d / 2 + 0.05, 5.3, s * (w - 0.2), d + 0.12, 0.14, 0.56, st, CUT); }
    light(S, d, Y, 0, 1.75, 3.0, { pointed: true, trim: dark, plain: 0x9fb0a0 }); S.box(d + 0.06, Y + 1.05, 0, 0.1, 2.1, 1.7, 0x2b2623, 0, 'k'); for (const e of [-0.42, 0.42]) S.box(d + 0.1, Y + 1.2, e, 0.08, 1.4, 0.55, 0x33424a, M.GLASS, 'k'); p.bump(0, d, -w, w, -0.5, 5); p.frame(); p.stairs(x + d + 2.6, p.under(x + d + 2.6, z), z, x + d + 0.9, Y, z, 2.6, 0xbab1a2, CUT); p.floor(x + d - 0.05, z - 1.3, x + d + 0.95, z + 1.3, Y, 0xbab1a2, CUT, 1.2); }
  // The side on Byron Street.
  { const N = p.frame(-13.2, 0, W, -Q).draw; for (const e of [-6.5, -3.2, 0.1, 3.4, 6.7]) { light(N, 0, 4.1, e, 1.15, 3.7, { pointed: false, trim: dark, plain: 0xb9c6c0 }); N.box(0.04, 1.1, e, 0.08, 1.1, 1, 0x30383c, M.GLASS, 'k'); } for (const e of [-4.9, -1.6, 1.8, 5.1]) N.box(0.2, 4, e, 0.4, 9, 0.6, brick, B, 'kb'); course(N, 2.3, 18.4, 0.34, 0.2, st); course(N, 9.3, 18.4, 0.24, 0.16, st); }
  { const N = p.frame(-27.7, 0, 6.95, -Q).draw; light(N, 0, 3.6, 0, 3.3, 6.6, { pointed: true, trim: dark, plain: 0xc9d3cb }); for (const e of [-0.85, 0.85]) N.box(0.08, 6, e, 0.06, 4.6, 0.1, dark, 0, 'k'); course(N, 2.3, 10.6, 0.34, 0.2, st); for (const s of [1, -1]) { N.box(0.2, 4.6, s * 4.9, 0.4, 10, 0.8, brick, B, 'kb'); N.beam([0.1, 9, s * 5.5], [0.1, 14.95, 0], 0.34, st, CUT); N.box(0.04, 1.1, s * 2.6, 0.08, 1.1, 1.1, 0x30383c, M.GLASS, 'k'); } }
  { const N = p.frame(-22.2, 0, -18, Q).draw; for (let e = -8.8; e < 9; e += 2.9) for (const y of [1.2, 4.3]) sashes(N, y, e, 1.5, 1.7, 2, 0xd9d3c4, e + y); course(N, 7.1, 21.6, 0.2, 0.16, st); }
  // The south side, toward the lawn: the same windows and piers, the low rooms behind with sashes.
  { const N = p.frame(-5, 0, -W, Q).draw; for (const e of [-3.3, 0, 3.3]) { light(N, 0, 4.1, e, 1.15, 3.7, { pointed: false, trim: dark, plain: 0xb9c6c0 }); N.box(0.04, 1.1, e, 0.08, 1.1, 1, 0x30383c, M.GLASS, 'k'); } for (const e of [-4.7, -1.65, 1.65]) { N.box(0.2, 4, e, 0.4, 9, 0.6, brick, B, 'kb'); N.quad([0.42, 8.45, e + 0.34], [0.42, 8.45, e - 0.34], [0, 9.0, e - 0.34], [0, 9.0, e + 0.34], st, CUT, true); } course(N, 2.3, 9.8, 0.34, 0.2, st); course(N, 9.3, 9.8, 0.24, 0.16, st); }
  { const N = p.frame(-11.4, 0, -14.5, 0).draw; for (const e of [-2.1, 0.1, 2.3]) for (const y of [1.2, 4.3]) { sashes(N, y, e, 1.4, 1.7, 2, 0xd9d3c4, e + y); N.box(0.06, y - 0.08, e, 0.14, 0.16, 1.7, st, CUT, 'k'); } course(N, 7.1, 7, 0.2, 0.16, st); }
  { const N = p.frame(-9.8, 0, -8.8, 0).draw; N.box(0.05, 1.25, -0.9, 0.1, 2.5, 1.3, 0x2b2623, 0, 'k'); N.box(0.11, 1.6, -0.9, 0.04, 1.3, 0.8, 0x33424a, M.GLASS, 'k'); sashes(N, 1.5, 1.1, 1.3, 1.6, 2, 0xd9d3c4, 3); course(N, 4.8, 4.4, 0.2, 0.16, st); }
  p.frame(); const s = k.at(-2471.5, -3570.5, Math.PI); for (const e of [1, -1]) s.draw.box(0, 0.9, e * 0.95, 0.1, 1.9, 0.1, 0x23272a, 0, 'b'); s.box(0, 1.4, 0, 0.14, 1, 2, 0x23272a); s.fence(0, -1, 0, 1, 0, 1.6); for (const f of [0, Math.PI]) s.board(1.9, 0.9, (c, w, h) => { label('', '#fff', '#1f2a44')(c, w, h); c.fillStyle = '#fff'; c.fillRect(w * 0.1, h * 0.2, w * 0.03, h * 0.6); c.fillRect(w * 0.045, h * 0.36, w * 0.14, h * 0.07); c.textAlign = 'left'; c.font = `700 ${h * 0.24}px Georgia`; c.fillText('Concordia', w * 0.24, h * 0.4); c.font = `600 ${h * 0.17}px Georgia`; c.fillText('Lutheran Church', w * 0.24, h * 0.68); }, f ? -0.08 : 0.08, 1.4, 0, { a: f, px: 80, key: 'concordia' });
}

/** Addison Street Community Church, 2132 W Addison, after photos: a white wooden house of God, its broad gable with eaves that curve outward, dark windows in pairs, a small roof over the door at the
 *  right, a low iron fence round the lawn. +x is south, out of the front; z runs west. */
export function addisonChurch(k: Kit) {
  const p = k.at(-2689.98, -2994.83, -Q, 5.55), D = p.draw, white = 0xeceae2, roof = 0x6f7174, dark = 0x2c3033, W = 7.45, E = 6.4, R = 13.6, L = 21, H = M.BOARDS, ring: XZ[] = [[0, W], [0, -W], [-L, -W], [-L, W]].reverse() as XZ[];
  walls(D, ring, -0.5, E, white, H); p.block(ring, -0.5, E); const back: XZ[] = [[-L, 5.9], [-L, -7.2], [-26, -7.2], [-26, 5.9]].reverse() as XZ[]; walls(D, back, -0.5, 5.6, white, H); p.block(back, -0.5, 5.6); flat(D, back, 5.6, roof, ROOF);
  // Steep in the middle, flatter over the eaves.
  const K = 4.6, Y = 9.1, u0 = 0.5, u1 = -L - 0.4; for (const s of [1, -1]) { const q = (u: number, v: number, y: number) => [u, y, s * v]; for (const [a, ya, b, yb] of [[0, R, K, Y], [K, Y, 7, 6.95], [7, 6.95, W + 0.9, 6.2]]) D.quad(q(u0, b, yb), q(u1, b, yb), q(u1, a, ya), q(u0, a, ya), roof, ROOF, true); D.quad(q(0.02, W, E), q(0.02, 0, E), q(0.02, 0, R - 0.3), q(0.02, K, Y - 0.15), white, H, true); D.quad(q(0.02, W, E), q(0.02, K, Y - 0.15), q(0.02, 7, 6.8), q(0.02, W, E), white, H, true); D.quad(q(-L, W, E), q(-L, 0, E), q(-L, 0, R - 0.3), q(-L, K, Y - 0.15), white, H, true); D.beam([u0, 6.15, s * (W + 0.9)], [u0, 6.9, s * 7], 0.24, white); D.beam([u0, 6.9, s * 7], [u0, Y, s * K], 0.24, white); D.beam([u0, Y, s * K], [u0, R, 0], 0.24, white); }
  p.slopes([0, 0], [-L, 0], W, E, R);
  const S = p.frame(0.02, 0, 0).draw, two = (y: number, z: number, w: number, h: number) => { for (const e of [-1, 1]) sashes(S, y, z + (e * (w + 0.18)) / 2, w, h, 2, dark, y + e + z); S.box(0.06, y - 0.08, z, 0.14, 0.14, w * 2 + 0.6, white, 0, 'k'); S.box(0.05, y + h + 0.08, z, 0.12, 0.18, w * 2 + 0.6, white, 0, 'k'); };
  two(7.35, 0, 1.45, 2.2); sashes(S, 11.1, 0, 0.8, 0.8, 1, dark, 1); two(3.1, 2.9, 1.7, 2.7); two(0.5, 1.9, 2, 1.45); sashes(S, 4.1, -3.2, 1.7, 1.45, 2, dark, 5); S.quad([0, 6.75, 4.9], [0.75, 6.1, 4.9], [0.75, 6.1, -5.4], [0, 6.75, -5.4], roof, ROOF, true); S.box(0.1, 6.0, 0, 0.2, 0.2, 14, white, 0, 'k');
  // Door, its roof on brackets, steps.
  const z = -3.2; S.box(0.05, 2.5, z, 0.1, 2.7, 2, white, 0, 'k'); S.box(0.1, 2.35, z, 0.08, 2.25, 1.6, 0x23272a, 0, 'k'); for (const e of [-0.38, 0.38]) S.box(0.14, 2.6, z + e, 0.06, 1.3, 0.5, 0x33424a, M.GLASS, 'k'); S.quad([0, 4.4, z + 1.7], [1.5, 3.85, z + 1.7], [1.5, 3.85, z - 1.7], [0, 4.4, z - 1.7], roof, ROOF, true); S.box(0.75, 3.8, z, 1.5, 0.14, 3.4, white); for (const e of [-1.5, 1.5]) S.beam([0.05, 3, z + e], [1.2, 3.75, z + e], 0.12, white);
  p.frame(); p.floor(0, z - 1.5, 1.6, z + 1.5, 1.22, 0xb9b1a2, CUT, 1.4); p.stairs(4.1, p.under(4.1, z), z, 1.6, 1.22, z, 2.6, 0xb9b1a2, CUT); for (const e of [-1.35, 1.35]) p.rail(4, p.under(4, z), z + e, 1.6, 1.22, z + e, 0.95, 0x24282a);
  for (const [a, n] of [[-Q, 1], [Q, -1]]) { const N = p.frame(-L / 2, 0, n * W, a).draw; for (const e of [-7, -3.2, 0.6, 4.4, 8]) { sashes(N, 3.1, e, 1.6, 2.6, 2, dark, e); sashes(N, 0.6, e, 1.6, 1.1, 2, dark, e + 4); } sheet(N, 0.03, -0.5, 0.4, -L / 2, L / 2, 0xa9a498, CUT); }
  p.frame(); const s = k.at(-2682.4, -2990.2, -Q); s.draw.box(0, 1, 0.75, 0.1, 2.2, 0.1, dark, 0, 'b'); s.draw.box(0, 1, -0.75, 0.1, 2.2, 0.1, dark, 0, 'b'); s.box(0, 1.6, 0, 0.12, 1.1, 1.6, dark); s.fence(0, -0.8, 0, 0.8, 0, 1.7); for (const f of [0, Math.PI]) s.board(1.5, 1, label('ADDISON STREET COMMUNITY CHURCH', '#f0ede2', '#23282a', { border: '#f0ede2' }), f ? -0.07 : 0.07, 1.6, 0, { a: f, px: 90, key: 'addison' });
}

/** Epiphany United Church of Christ at Damen and Bradley, after photos: red-brown brick, a tall narrow gable over the pointed door, piers with sloping stone caps beside it, two smaller gables along Damen
 *  Avenue. The trees in front hide its roof on every picture, so its height is a guess. +x is south, out of the front; z runs west. */
export function epiphany(k: Kit) {
  const p = k.at(-2392.3, -3303.05, -Q, 6.45), D = p.draw, brick = 0x8f5846, dark = 0x74463a, st = 0xcdc2ac, slate = 0x5f6468, wood = 0x5b3230, W = 7.75, E = 7.4, R = 12.6, ring = (u0: number, u1: number, v0: number, v1: number): XZ[] => [[u0, v1], [u0, v0], [u1, v0], [u1, v1]], body = (u0: number, u1: number, v0: number, v1: number, h: number, top = 0) => { const r = ring(u0, u1, v0, v1); walls(D, r, -0.6, h, brick, B); p.block(r, -0.6, h); if (top) flat(D, r, h, top, CUT); };
  body(0, -33, -W, W, E); pitched(D, [0, 0], [-33, 0], W, E, R, slate, ROOF, { wall: brick, wallCode: B, over: 0.3 }); p.slopes([0, 0], [-33, 0], W, E, R); body(-20, -33, W, 14, 4.6, 0x99938a);
  // The bay of the door stands out and goes up to a gable of its own.
  body(1.1, -1.2, -2.7, 2.7, 11.6); pitched(D, [1.1, 0], [-1.2, 0], 2.7, 11.6, 14.8, slate, ROOF, { wall: brick, wallCode: B }); const S = p.frame().draw;
  for (const s of [1, -1]) { S.beam([1.15, 11.5, s * 2.85], [1.15, 15, 0], 0.36, st, CUT); S.beam([0.1, E - 0.1, s * (W + 0.15)], [0.1, R + 0.15, 0], 0.32, st, CUT); for (const [z, h] of [[2.9, 9.4], [W - 0.4, 6]]) { S.box(z < 4 ? 1.35 : 0.45, h / 2 - 0.3, s * z, z < 4 ? 1.5 : 0.9, h + 0.6, 0.9, brick, B, 'b'); const x = z < 4 ? 1.35 : 0.45, d = z < 4 ? 0.75 : 0.45; S.quad([x + d + 0.05, h - 0.1, s * z + 0.5], [x + d + 0.05, h - 0.1, s * z - 0.5], [x - d, h + 1.1, s * z - 0.5], [x - d, h + 1.1, s * z + 0.5], st, CUT, true); } light(S, 0, 2.6, s * 5.1, 1.1, 3.2, { pointed: true, trim: st }); }
  p.block([[2.1, 3.35], [2.1, 2.45], [0, 2.45], [0, 3.35]], -0.6, 9); p.block([[2.1, -2.45], [2.1, -3.35], [0, -3.35], [0, -2.45]], -0.6, 9);
  light(S, 1.1, 6.6, 0, 2.3, 4.2, { pointed: true, trim: st }); const Y = 1.15; light(S, 1.1, Y, 0, 2.5, 3.9, { pointed: true, trim: st, plain: wood }); for (const e of [-0.62, 0.62]) for (const y of [0.9, 2.1]) S.box(1.17, Y + y, e, 0.05, 0.08, 1.0, 0x24201f, 0, 'k'); for (const e of [-0.14, 0.14]) S.box(1.2, Y + 1.5, e, 0.06, 0.3, 0.05, 0xb99a5a, M.GLOSS); S.box(1.3, 6.0, 0, 0.3, 0.36, 0.3, 0xffd999, M.LAMP); cross(S, 1.0, 0, 14.9, 1.3, st, CUT, Q);
  p.floor(1.05, -1.6, 2.4, 1.6, Y, 0xbdb5a6, CUT, 1.3); p.stairs(4.7, p.under(4.7, 0), 0, 2.4, Y, 0, 3, 0xbdb5a6, CUT); for (const e of [-1.55, 1.55]) p.rail(4.6, p.under(4.6, e), e, 2.4, Y, e, 0.95, 0x24282a);
  for (const [v, a] of [[-W, Q], [W, -Q]]) { const N = p.frame(-16.5, 0, v, a).draw, near = v < 0; for (const e of near ? [-14.4, -11.8, -4, 0, 4, 11.8, 14.4] : [4, 8, 12]) light(N, 0, 2.7, e, 1.05, 3.4, { pointed: true, trim: dark }); course(N, 2.1, 32.6, 0.24, 0.14, st); for (const e of [-6.4, -2, 2, 6.4]) { if (!near) continue; N.box(0.3, 2.9, e, 0.6, 7, 0.7, brick, B, 'kb'); N.quad([0.62, 6.35, e + 0.4], [0.62, 6.35, e - 0.4], [0, 7.2, e - 0.4], [0, 7.2, e + 0.4], st, CUT, true); }
    if (near) for (const e of [-13.1, 13.1]) { sheet(N, 0.12, -0.5, 7.4, e - 3.1, e + 3.1, brick, B); for (const m of [1, -1]) N.quad([0.12, -0.5, e + m * 3.1], [0, -0.5, e + m * 3.1], [0, 7.4, e + m * 3.1], [0.12, 7.4, e + m * 3.1], brick, B, true); pitched(N, [0.12, e], [-5.4, e], 3.1, 7.4, 11, slate, ROOF, { wall: brick, wallCode: B }); for (const m of [1, -1]) N.beam([0.16, 7.3, e + m * 3.25], [0.16, 11.15, e], 0.3, st, CUT); for (const q of [-1.3, 1.3]) light(N, 0.12, 2.7, e + q, 1.05, 4.6, { pointed: true, trim: dark }); } }
  p.frame(); parishSign(k.at(-2383.2, -3301, -Q / 2), { name: 'EPIPHANY', lines: ['UNITED CHURCH OF CHRIST'] });
}

export function churches(g: Game) {
  const drop = (_x: number, _z: number, ring: XZ[]) => g.world.clearing(ring, { cars: false, doors: true, buildings: true });
  drop(-2448, -3571, [[-2469, -3582], [-2469, -3566], [-2454, -3555], [-2431, -3555], [-2431, -3582]]); drop(-2690, -3005, [[-2698.5, -3021.5], [-2698.5, -2990], [-2681.5, -2990], [-2681.5, -3021.5]]);
  group(g, 'nc-concordia', -2452, -3572, 'chunk', concordia); drop(-2393, -3318, [[-2407, -3337], [-2407, -3299], [-2382, -3299], [-2382, -3337]]); group(g, 'nc-epiphany', -2392, -3318, 'chunk', epiphany);
  group(g, 'nc-addison', -2690, -3004, 'chunk', addisonChurch);
}
