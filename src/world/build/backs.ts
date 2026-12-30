import type { Shape } from './shape';
import { TRIMS, dice, type Look } from './look';

/** The wooden stairs behind the flats, floor by floor, and the decks behind new houses. Everything is measured from the foot of the wall: x out of it, y up, z along it, to the left as one stands before it. */
export const BARS = 40, BOARDS = 22, TREADS = 61;
const SHEET = 0x67625c, dim = (c: number, k: number) => [16, 8, 0].reduce((v, s) => v | (Math.min(255, Math.round(((c >> s) & 255) * k)) << s), 0);
/** Gray paint or wood gone gray, brown stain, new lumber, dark red. */
const WOOD = [0x74726c, 0x65645f, 0x7f7c74, 0x6d6a63, 0x5b5a57, 0x7f7c74, 0x756f64, 0x6f5c49, 0x6e513d, 0x7a5f45, 0x86705a, 0x8c7759, 0x5b3e33, 0xa09b8e], DOOR = [0x3b2f28, 0x2c3a33, 0x8f8b82, 0x4d3a2e, 0x27292b, 0x5e2f28];

/** Where a tool wants to know what was built (tests/tools/backs.mjs), it puts a list here. */
export const tally: { to: { what: string; x: number; z: number; [more: string]: unknown }[] | null } = { to: null };

export interface Porch {
  K: Look; /** Height of floor k over the ground. */ z0: (k: number) => number; /** Floors, and the height of one. */ n: number; fh: number;
  /** Along the wall and out of it. */ w: number; D: number; /** The top of the wall. */ H0: number; /** The end where the stairs are: 1 or -1. */ dir: number;
  /** Can one walk around it? Only then it may be closed with boards. */ roomy: boolean;
  /** Where the middles of the windows behind it lie, along z. One of them becomes the door. */ holes: number[];
  /** For what nobody sees from afar: bars, doors, braces. */ near: Shape['idx'];
  /** A floor one can stand on, or with `low` and `high` a solid room: from and to out of the wall and along it. */ pad: (u0: number, u1: number, w0: number, w1: number, low: number, high: number) => void;
  /** Is there room on the ground beside it, at the end 1 or -1, for steps that reach so far? */ way: (end: number, reach: number) => boolean;
  /** The ground it takes, for fences: from and to out of the wall and along it. */ foot: (u0: number, u1: number, w0: number, w1: number) => void;
}

/** A railing between two points of the same height or not. Its bars go into `near`: further away the shader leaves nothing of them. */
export function railing(S: Shape, near: Shape['idx'], p: number[], q: number[], h: number, col: number) {
  const main = S.idx; S.idx = near; S.quad(p, q, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], col, BARS, true); S.idx = main;
  S.quad([p[0], p[1] + h - 0.04, p[2]], [q[0], q[1] + h - 0.04, q[2]], [q[0], q[1] + h + 0.05, q[2]], [p[0], p[1] + h + 0.05, p[2]], col, 0, true);
}

/** A door onto the porch, with a pane in it and one over it, or a pair of sliding ones. It takes the place of a window, so it is as high as that one. */
function door(S: Shape, z: number, y: number, top: number, trim: number, col: number, wide: boolean, lit: number) {
  const at = (u: number, a: number, b: number, y0: number, y1: number, c: number, code = 0) => S.quad([u, y + y0, z + b], [u, y + y0, z + a], [u, y + y1, z + a], [u, y + y1, z + b], c, code);
  if (wide) { at(0.04, -0.98, 0.98, 0, top, trim); for (const o of [-1, 1]) at(0.05, o * 0.46 - 0.41, o * 0.46 + 0.41, 0.1, top - 0.1, 0x15191c, lit); return; }
  at(0.04, -0.68, 0.68, 0, top, trim); at(0.05, -0.45, 0.45, 0.02, 2.06, col); at(0.06, -0.29, 0.29, 1.12, 1.88, 0x15191c, lit);
  if (top > 2.5) at(0.05, -0.5, 0.5, 2.18, top - 0.1, 0x15191c, 9);
}

export function backPorch(S: Shape, P: Porch) {
  const { K, z0, n, w, D, near } = P, main = S.idx, sd = K.seed, d = (k: number) => dice(sd, k), fresh = K.era > 1965, h = Math.min(z0(n - 1) + 2.45, Math.max(P.H0 + 0.3, z0(n - 1) + 2.2)), black = fresh && d(22) < 0.4;
  const col = black ? 0x2a2c2e : fresh ? [0x8c7759, 0x86705a, 0x7a5f45, 0x8b857b][Math.floor(d(22) * 40) % 4] : WOOD[Math.floor(d(22) * 14)], post = dim(col, 0.9), board = black ? 0x8a8378 : dim(col, 1.07);
  /** A floor with the beam under its edges. */
  const deck = (y: number, a: number, e: number, x0 = 0, x1 = D) => { const was = S.idx; S.quad([x0, y, e], [x1, y, e], [x1, y, a], [x0, y, a], board, BOARDS, true); S.quad([x1, y - 0.24, e], [x1, y - 0.24, a], [x1, y, a], [x1, y, e], col); S.idx = near; for (const [z, o] of [[e, 1], [a, -1]]) S.quad([o > 0 ? x0 : x1, y - 0.24, z], [o > 0 ? x1 : x0, y - 0.24, z], [o > 0 ? x1 : x0, y, z], [o > 0 ? x0 : x1, y, z], col); S.idx = was; };
  /** Treads, the board at their side, and a railing along it. */
  const flight = (x0: number, x1: number, ya: number, za: number, yb: number, zb: number, bars = true) => {
    const was = S.idx; S.quad([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], board, TREADS, true); S.idx = near; S.quad([x1, ya - 0.14, za], [x1, yb - 0.14, zb], [x1, yb + 0.12, zb], [x1, ya + 0.12, za], col, 0, true); S.idx = was;
    if (bars) railing(S, near, [x1, ya + 0.1, za], [x1, yb + 0.1, zb], 0.82, col); else S.quad([x1, ya + 0.8, za], [x1, yb + 0.8, zb], [x1, yb + 0.88, zb], [x1, ya + 0.88, za], col, 0, true);
  };
  if (n < 2) { // a cottage: a floor before the back door, and steps down beside it
    const y = z0(0), dir = P.way(P.dir, y * 1.25) || !P.way(-P.dir, y * 1.25) ? P.dir : -P.dir, end = dir * (w / 2 + y * 1.25); P.foot(0, D, Math.min(-w / 2, end), Math.max(w / 2, end)); deck(y + 0.03, -w / 2, w / 2); railing(S, near, [D - 0.03, y, w / 2], [D - 0.03, y, -w / 2], 0.95, col); railing(S, near, [0, y, (-dir * w) / 2], [D, y, (-dir * w) / 2], 0.95, col);
    if (P.holes.some((z) => Math.abs(z) < 0.2)) { S.idx = near; door(S, 0, y + 0.04, Math.min(P.fh - Math.min(0.42, P.fh * 0.2), Math.min(0.72, P.fh * 0.32) + 2.25) + 0.12, TRIMS[K.trim], DOOR[sd % 6], false, d(60) < 0.35 ? 13 : 9); S.idx = main; } else tally.to?.push({ what: 'cottage landings without a door', x: 0, z: 0 });
    flight(0.15, D - 0.1, -0.1, dir * (w / 2 + y * 1.25), y, dir * (w / 2)); for (const o of [-1, 1]) S.box(D - 0.06, y / 2 + 0.3, o * (w / 2 - 0.06), 0.11, y + 0.9, 0.11, post, 0, 'b');
    return;
  }
  P.foot(0, D, -w / 2, w / 2);
  const k = !P.roomy || fresh ? 1 : K.closed ? 0 : K.closed === false ? 0.4 : d(23), shut = k < 0.17, half = !shut && k < 0.36 && w > 4.8, room = half ? w - 3.05 : w, foot = z0(0) > 0.3 ? z0(0) * 1.2 : 0, dir = half || foot && !P.way(-P.dir, foot) && P.way(P.dir, foot) ? -P.dir : P.dir; // half: a room on one side, the stairs on the other
  const a0 = half ? (dir > 0 ? -w / 2 : w / 2 - room) : -w / 2, a1 = a0 + room, s0 = half ? (dir > 0 ? a1 : -w / 2) : -w / 2, s1 = half ? (dir > 0 ? w / 2 : a0) : w / 2;
  if (shut || half) { // boards all around down to the ground, with a pair of windows on every floor
    const bc = [0x8b8579, 0xa39a89, 0x77716a, 0x7f8a80, 0xb7b4ab, 0x9aa0a0][sd % 6], m = (a0 + a1) / 2;
    S.quad([D, -0.3, a1], [D, -0.3, a0], [D, h, a0], [D, h, a1], bc, BOARDS); S.quad([0, -0.3, a1], [D, -0.3, a1], [D, h, a1], [0, h, a1], bc, BOARDS); S.quad([D, -0.3, a0], [0, -0.3, a0], [0, h, a0], [D, h, a0], bc, BOARDS);
    for (let k = 0; k < n; k++) for (const o of room > 3 ? [-1, 1] : [0]) { // sashes in a frame
      const y = z0(k) + 0.95, q = m + o * room * 0.24, lit = d(90 + k * 2 + o) < 0.35 ? 13 : 9, at = (u: number, e: number, y0: number, y1: number, c: number, code: number) => S.quad([D + u, y0, q + e], [D + u, y0, q - e], [D + u, y1, q - e], [D + u, y1, q + e], c, code);
      at(0.02, 0.68, y - 0.1, y + 1.27, [0xc9c2b2, 0x4a4640, 0xb8b4aa][sd % 3], 0); at(0.035, 0.56, y, y + 0.56, 0x15191c, lit); at(0.035, 0.56, y + 0.62, y + 1.17, 0x15191c, lit);
    }
    P.pad(0, D, a0, a1, -0.4, h);
    if (shut) { S.box(D / 2 + 0.1, h + 0.06, 0, D + 0.3, 0.13, w + 0.3, SHEET, 0, 'k'); return; }
  }
  // Where the stairs turn on a landing between two floors they have a well of their own at one end, and the rest is floor. In a narrow porch every flight goes from floor to floor before the doors.
  const l = s1 - s0, turn = !half && w > 5.1 && D > 1.9 && d(27) < 0.72, out = (dir * w) / 2, run = turn ? Math.min(3.1, w - 2.4) : 0, zi = out - dir * run, zl = out - dir * 0.95, zig = d(29) < 0.55, up = (k: number) => (zig && k % 2 ? -dir : dir), p = (e: number) => (s0 + s1) / 2 + e;
  const f0 = turn ? Math.min(zi, -out) : s0, f1 = turn ? Math.max(zi, -out) : s1, y1 = z0(0) > 0.3, stairs = !fresh || turn, mid = (f0 + f1) / 2, hole = P.holes.filter((z) => z > f0 + 0.62 && z < f1 - 0.62).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ?? (f1 - f0 > 2 && P.holes.every((z) => Math.abs(z - mid) > 1.3) ? mid : undefined);
  if (hole === undefined) tally.to?.push({ what: 'porches without a door', x: turn ? 1 : half ? 2 : 0, z: 0 });
  const beside = y1 && !turn && !half && P.way(-dir, foot); // the lowest flight comes from beside the porch, or from under it where there is no room
  if (y1 && !turn && !half && !beside) tally.to?.push({ what: 'lowest flights under the porch', x: 0, z: 0 });
  if (beside) { const e = foot; P.foot(D - 1.1, D, dir > 0 ? -w / 2 - e : w / 2, dir > 0 ? -w / 2 : w / 2 + e); } // the lowest flight
  for (let k = 0; k < n; k++) {
    const y = z0(k), u = up(k);
    if (k || y1) {
      deck(y + 0.03, f0, f1);
      railing(S, near, [D - 0.03, y, f1], [D - 0.03, y, f0], 1.02, col); S.idx = near; for (const z of [f0, f1]) if (!(half && Math.abs(z) < w / 2 - 0.01) && !(turn && z === zi)) railing(S, near, [0, y, z], [D, y, z], 1.02, col); S.idx = main;
      if (y > 2.3) P.pad(0, D, f0, f1, y - 0.2, y + 0.04);
    }
    if (turn) {
      if (k) { // up along the outside, over the landing, and back along the wall
        const ya = z0(k - 1), ym = (ya + y) / 2; flight(D - 0.95, D - 0.08, ya, zi, ym, zl); S.idx = near; flight(0.1, D - 1.02, ym, zl, y, zi, false);
        deck(ym + 0.02, Math.min(zl, out), Math.max(zl, out)); railing(S, near, [D - 0.03, ym, Math.max(zl, out)], [D - 0.03, ym, Math.min(zl, out)], 1, col); railing(S, near, [0, ym, out], [D, ym, out], 1, col); S.idx = main;
        if (ym > 2.3) P.pad(0, D, Math.min(zl, out), Math.max(zl, out), ym - 0.2, ym + 0.03);
      } else if (y1) flight(0.1, D - 1.02, -0.1, zi + dir * Math.min(run, y * 1.2), y, zi, false);
    } else if (stairs && k) flight(D - 0.95, D - 0.15, z0(k - 1), p(u * (-l / 2 + 0.25)), y, p(u * (l / 2 - Math.min(0.9, l * 0.2))));
    else if (!k && y1) flight(D - 0.95, D - 0.15, -0.1, p((half ? dir : -dir) * (l / 2 + (beside ? foot : 0))), y, p((half ? dir : -dir) * (l / 2 - (beside ? 0 : Math.min(l - 0.9, foot)))));
    if (hole !== undefined && (k || y1)) { S.idx = near; door(S, hole, y + 0.04, Math.min(P.fh - Math.min(0.42, P.fh * 0.2), Math.min(0.72, P.fh * 0.32) + 2.25) + 0.12, fresh ? 0x2b2d2f : TRIMS[K.trim], DOOR[sd % 6], fresh, d(60 + k) < 0.35 ? 13 : 9); S.idx = main; }
  }
  if (!y1) P.pad(0, D, s0, s1, -0.5, -0.2); // nothing grows under it
  const Z = turn ? [out - dir * 0.07, zi, -out + dir * 0.07] : half ? [dir > 0 ? s1 - 0.07 : s0 + 0.07] : [s0 + 0.07, s1 - 0.07], long = turn ? Math.abs(zi + out) : l, ht = fresh && !turn ? z0(n - 1) + 1.06 : h + 0.02; if (long > (turn ? 3.6 : 4)) Z.push(mid);
  for (const z of Z) S.box(D - 0.07, ht / 2 - 0.15, z, 0.15, ht + 0.3, 0.15, post, 0, 'tbk');
  // Braces under the floors, from post to post, and short ones under the roof.
  S.idx = near;
  if (!fresh && d(30) < 0.7) for (let k = 1; k < n; k++) for (const z of [f0 + 0.1, f1 - 0.1]) { const o = z < mid ? 1 : -1, y = z0(k) - 0.22; S.quad([D - 0.1, y - 0.75, z], [D - 0.1, y - 0.62, z], [D - 0.1, y, z + o * 0.72], [D - 0.1, y - 0.13, z + o * 0.72], post, 0, true); }
  S.idx = main;
  if (fresh ? turn && d(28) < 0.3 : d(28) < 0.75 || half) { S.box(D / 2 + 0.1, h + 0.08, 0, D + 0.3, 0.15, w + 0.3, [SHEET, 0x807d77, 0x4f5150][sd % 3], 0, 'k'); } // the newer ones have no roof
}
