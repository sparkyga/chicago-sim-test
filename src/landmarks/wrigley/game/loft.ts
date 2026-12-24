import { audio } from '../../../core/audio';
import { key } from '../../../core/input';
import { M } from '../../../game/art';
import { HIP, type Pose } from '../../../game/avatar';
import { Builder } from '../../../game/builder';
import type { Game } from '../../../game/game';
import type { Built } from '../../../game/sites';
import { EYE } from '../../../player/player';
import type { Room } from '../../../render/rooms';
import { C } from '../../../world/classes';
import { PAINT, Signs, shade } from '../kit';
import { BOARD, DECK_Y } from '../plan';
import { WINDOWS } from './openings';

/** Inside the hand-turned scoreboard: a ladder up from the walkway of the bleachers, a hatch, and a narrow room full of plates.
 *  Places are given along the board (e, to the right as seen from the plate) and out from its face (p, negative is behind). */
const E0 = 2.5, E1 = 9.7, P0 = -0.22, P1 = -2.3, FLOOR = BOARD.y0 + 0.15, TOP = FLOOR + 2.4;
/** The ladder: its middle, and where one stands to climb it. */
const LADDER = { e: 3.7, p: -0.8, stand: -1.16 };
const builder = () => new Builder(BOARD.x, 0, BOARD.z, Math.atan2(BOARD.nx, BOARD.nz));
const spot = (e: number, p: number) => { const [x, , z] = builder().world(e, 0, p); return { x, z }; };
/** Where the scorekeeper sits, and which way he looks. */
export const KEEPER = { ...spot(6.25, -0.78), y: FLOOR, yaw: Math.atan2(-BOARD.nx, -BOARD.nz) };
const FOOT = spot(LADDER.e, LADDER.stand), HEAD = spot(LADDER.e + 1.05, -1.25), DOWN = spot(LADDER.e, -2.15);
/** Yaw of someone on the ladder. */
const YAW = Math.atan2(-BOARD.nx, -BOARD.nz);
/** Tests and the map may want to know. */
export const LOFT = { foot: FOOT, head: HEAD, floor: FLOOR, yaw: YAW };

/** Prompts at both ends of the ladder. */
export function ladder(g: Game) {
  const P = g.player;
  if (g.act || !g.garage.walking) return;
  if (Math.abs(P.y - DECK_Y) < 0.4) { const d = Math.hypot(P.x - DOWN.x, P.z - DOWN.z); if (d < 1.7) g.prompts.offer({ label: 'Climb into the scoreboard', dist: d, act: () => climb(g, true) }); } else if (Math.abs(P.y - FLOOR) < 0.4) { const d = Math.hypot(P.x - FOOT.x, P.z - FOOT.z); if (d < 1.5) g.prompts.offer({ label: 'Climb down', dist: d, act: () => climb(g, false) }); }
}

/** Up or down, a rung at a time. E turns back. */
function climb(g: Game, up: boolean) {
  const P = g.player, len = FLOOR - DECK_Y, from = { x: P.x, z: P.z, yaw: P.yaw };
  let h = up ? 0 : len, way = up ? 1 : -1, t = 0, rung = Math.floor(h / 0.3);
  P.autoRun = false; P.vx = P.vy = P.vz = 0;
  let turn = (YAW - from.yaw) % (Math.PI * 2);
  if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
  const steps = (dt: number) => Math.min(1, t / 0.35) - Math.min(1, Math.max(0, t - dt) / 0.35);
  g.act = {
    title: up ? 'Up to the scoreboard' : 'Down to the bleachers', keys: [key('KeyE', 'E', 'Turn back')], why: 'Not on a ladder',
    update: (dt) => {
      if (g.input.hit('KeyE')) { g.input.eat('KeyE'); way = -way; }
      t += dt;
      const k = Math.min(1, t / 0.35);
      P.x = from.x + (FOOT.x - from.x) * k; P.z = from.z + (FOOT.z - from.z) * k; P.yaw += turn * steps(dt);
      if (k >= 1) h = Math.min(len, Math.max(0, h + way * 2.5 * dt));
      P.y = DECK_Y + h; P.eyeY = P.y + EYE; P.vx = P.vy = P.vz = 0; P.grounded = true;
      const r = Math.floor(h / 0.3);
      if (r !== rung) { rung = r; audio.play('step-metal', 0.7); }
      if (k < 1 || (way > 0 ? h < len : h > 0)) return;
      const to = way > 0 ? HEAD : DOWN;
      P.x = to.x; P.z = to.z; P.y = way > 0 ? FLOOR : DECK_Y; P.eyeY = P.y + EYE; P.pitch = 0;
      if (way > 0) { P.yaw = Math.atan2(-BOARD.nz, BOARD.nx) - 0.1; g.rig.cut(); } // the room lies in front, not the wall
      g.act = null;
      if (way > 0 && !g.store.data.counts.loft) { g.store.data.counts.loft = 1; g.store.touch(); g.progress.gain(20, 'Climbed into the scoreboard'); }
    },
    pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, YAW + Math.PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: climber(h) }); },
  };
}
/** Hands and feet on the rungs, which are 30 cm apart: right hand and left foot, then the other two, each to the one after the next. */
function climber(h: number): Pose {
  /** Where a limb is that takes its turn at `phase`: it holds on, then reaches higher. */
  const on = (phase: number, from: number): [number, number] => { const c = h / 0.6 + phase, n = Math.floor(c), u = Math.max(0, (c - n) * 2 - 1); return [-0.09 * Math.sin(u * Math.PI), 0.6 * (n + u * u * (3 - 2 * u)) + from - h]; };
  const far = LADDER.p - LADDER.stand, [rx, ry] = on(0, 1.5), [lx, ly] = on(0.5, 1.2), [ax, ay] = on(0.5, 0), [bx, by] = on(0, 0.3), s = Math.sin((h / 0.6) * Math.PI * 2);
  return { hip: [0.01, HIP, 0.02 * s], lean: 0.05, twist: 0.1 * s, look: -0.25, chest: [0, 0, 0.06 * s], hands: [[far + rx, ry, 0.13], [far + lx, ly, -0.13]], bar: [[0, 0, -1], [0, 0, 1]], feet: [[far - 0.1 + ax, ay + 0.09, 0.11], [far - 0.1 + bx, by + 0.09, -0.11]], toe: [0.08, 0.08], out: [0.1, 0.1] };
}

/** The ladder and the room. */
export function loft(): Built {
  const B = builder(), D = B.draw, S = new Signs(1024), wood = 0x8d6f4c, plank = 0x7a6045, green = 0x1f4d38, steel = shade(PAINT.steel, 1.1), up = [0, 1, 0];
  // Ladder with a cage, from the walkway up through the hatch.
  { const { e, p } = LADDER, w = 0.23, y0 = DECK_Y, y1 = FLOOR + 0.95;
    for (const s of [-w, w]) D.beam([e + s, y0, p], [e + s, y1, p], 0.05, steel);
    for (let y = y0 + 0.3; y < y1 - 0.1; y += 0.3) D.beam([e - w, y, p], [e + w, y, p], 0.03, steel);
    for (const y of [y0 + 1.2, y0 + 4, y0 + 6.7]) for (const s of [-w, w]) D.beam([e + s, y, p], [e + s, y, 0.2], 0.04, steel);
    const ring = (y: number) => { const n = 7, q = (i: number) => { const a = (i / n) * Math.PI; return [e - Math.cos(a) * 0.4, y, p - Math.sin(a) * 0.78]; }; for (let i = 0; i < n; i++) D.beam(q(i), q(i + 1), 0.035, steel); };
    for (let y = y0 + 2.6; y < FLOOR - 0.5; y += 1.3) ring(y);
    for (const a of [0.55, Math.PI / 2, Math.PI - 0.55]) D.beam([e - Math.cos(a) * 0.4, y0 + 2.6, p - Math.sin(a) * 0.78], [e - Math.cos(a) * 0.4, FLOOR - 0.35, p - Math.sin(a) * 0.78], 0.03, steel);
    B.fence(e - w, p, e + w, p, y0 - 0.5, y0 + 2.2);
    // The hatch, seen from below and from above, with its lid thrown back.
    const h = [e - 0.42, e + 0.42, p - 0.72, p + 0.08], flat = (y: number, o: number, c: number, m: number, below: boolean) => { const q = [[h[0] - o, y, h[2] - o], [h[0] - o, y, h[3] + o], [h[1] + o, y, h[3] + o], [h[1] + o, y, h[2] - o]]; if (below) q.reverse(); D.quad(q[0], q[1], q[2], q[3], c, m); };
    flat(BOARD.y0 - 0.02, 0.07, PAINT.cream, 0, true); flat(BOARD.y0 - 0.035, 0, 0x0b0d0c, 0, true);
    flat(FLOOR + 0.012, 0.06, wood, M.BOARDS, false); flat(FLOOR + 0.02, 0, 0x0b0d0c, 0, false);
    B.draw.box(h[0] - 0.06, FLOOR + 0.42, (h[2] + h[3]) / 2, 0.05, 0.84, 0.86, plank, M.BOARDS); }

  // The room: a floor, a low ceiling, boards all round.
  B.floor(E0, P1, E1, P0, FLOOR, 0x8a7355, M.BOARDS, 0.04);
  D.quad([E0, TOP, P1], [E1, TOP, P1], [E1, TOP, P0], [E0, TOP, P0], shade(plank, 0.8), M.BOARDS);
  B.floors.quad(B.world(E0, TOP + 0.15, P1), B.world(E1, TOP + 0.15, P1), B.world(E1, TOP + 0.15, P0), B.world(E0, TOP + 0.15, P0), 0.15, C.BUILDING); // something to bump one's head on
  B.wall(E1, P0 + 0.03, E0, P0 + 0.03, FLOOR, TOP, 0.06, shade(green, 0.95), M.BOARDS, WINDOWS.map(([a, b, lo, hi]): [number, number, number, number] => [E1 - b, E1 - a, lo - FLOOR, hi - FLOOR]));
  B.wall(E0, P1 - 0.03, E1, P1 - 0.03, FLOOR, TOP, 0.06, plank, M.BOARDS);
  for (const e of [E0 - 0.03, E1 + 0.03]) B.wall(e, P0, e, P1, FLOOR, TOP, 0.06, shade(plank, 0.9), M.BOARDS);
  for (let e = E0 + 0.9; e < E1; e += 1.45) D.box(e, TOP - 0.08, (P0 + P1) / 2, 0.09, 0.16, P0 - P1, shade(wood, 0.75), M.BOARDS, 't');
  // Sills, and a shutter propped up over each opening.
  for (const [a, b, lo, hi] of WINDOWS) { D.box((a + b) / 2, lo - 0.02, P0 - 0.05, b - a + 0.12, 0.04, 0.22, wood, M.BOARDS); D.quad([a, hi, P0 - 0.01], [b, hi, P0 - 0.01], [b, hi + 0.34, P0 - 0.42], [a, hi + 0.34, P0 - 0.42], green, M.BOARDS, true); }

  // Number plates: on hooks beside the openings, and in racks along the back wall, sorted and not sorted.
  const num = (n: string) => S.text(n, 0.72, '#e9eadb', '#19422f', 140, { weight: 800, size: 0.95 }), team = (t: string) => S.text(t, 4.4, '#e9eadb', '#19422f', 76, { weight: 700, size: 0.9 });
  const inward = [-1, 0, 0], outward = [1, 0, 0]; // the reader's right on the front wall, and on the back wall
  let q = 3;
  for (let e = E0 + 0.34; e < E1 - 0.2; e += 0.42) for (const y of [0.62, 1.12, 1.62]) if (!WINDOWS.some(([a, b]) => e > a - 0.24 && e < b + 0.24 && y > 0.9) && Math.abs(e - LADDER.e) > 0.62) { D.box(e, FLOOR + y, P0 - 0.03, 0.31, 0.43, 0.02, 0x143526); S.put(num(String((q = (q * 7 + 3) % 10))), [e, FLOOR + y, P0 - 0.045], inward, up, 0.29, 0.4); }
  // Racks: shelves with plates standing on edge like records.
  for (const y of [0.32, 0.9, 1.48]) { D.box((5.2 + E1) / 2, FLOOR + y, P1 + 0.17, E1 - 5.2 - 0.1, 0.035, 0.34, wood, M.BOARDS); for (let e = 5.3, i = 0; e < E1 - 0.2; e += 0.062 + 0.02 * ((i * 5) % 3), i++) if ((i * 7) % 11 > 1) D.box(e, FLOOR + y + 0.235, P1 + 0.17, 0.018, 0.42 + 0.02 * ((i * 3) % 3), 0.28, [0x19422f, 0x143526, 0x23553e][i % 3], 0, 'b'); }
  for (let e = 5.2; e < E1 + 0.1; e += (E1 - 5.2) / 3) D.box(Math.min(E1 - 0.04, e), FLOOR + 0.98, P1 + 0.17, 0.045, 1.96, 0.34, shade(wood, 0.9), M.BOARDS, 'b');
  // Names of towns, over the racks and on the end wall.
  ['ST LOUIS', 'NEW YORK', 'CHICAGO', 'MILWAUKEE'].forEach((t, i) => { const e = 5.85 + i * 1.08; D.box(e, FLOOR + 2.12, P1 + 0.05, 1, 0.25, 0.02, 0x143526); S.put(team(t), [e, FLOOR + 2.12, P1 + 0.065], outward, up, 0.97, 0.22); });
  ['CINCINNATI', 'PITTSBURGH', 'LOS ANGELES'].forEach((t, i) => { D.box(E1 - 0.04, FLOOR + 1.5 + i * 0.3, -1.2, 0.02, 0.25, 1, 0x143526); S.put(team(t), [E1 - 0.055, FLOOR + 1.5 + i * 0.3, -1.2], [0, 0, 1], up, 0.97, 0.22); });
  S.put(S.text(['MIND', 'YOUR HEAD'], 1.7, '#26302b', '#e8dfc7', 130), [E0 + 0.02, FLOOR + 1.55, -1.3], [0, 0, -1], up, 0.6, 0.35);
  // A table with a radio, a thermos and the score so far; a stool; a crate; a lamp.
  D.box(4.75, FLOOR + 0.72, P1 + 0.3, 0.75, 0.04, 0.5, wood, M.BOARDS); for (const [a, b] of [[4.42, P1 + 0.1], [5.08, P1 + 0.1], [4.42, P1 + 0.5], [5.08, P1 + 0.5]]) D.box(a, FLOOR + 0.35, b, 0.045, 0.7, 0.045, shade(wood, 0.8), 0, 'tb');
  D.box(4.6, FLOOR + 0.84, P1 + 0.2, 0.3, 0.2, 0.13, 0x9a4433, M.GLOSS); D.box(4.6, FLOOR + 0.85, P1 + 0.268, 0.16, 0.12, 0.005, 0xd9c9a0); D.beam([4.72, FLOOR + 0.94, P1 + 0.16], [4.84, FLOOR + 1.3, P1 + 0.12], 0.008, 0xb9bfbe); D.cyl(4.94, P1 + 0.2, FLOOR + 0.74, FLOOR + 1.02, 0.045, 0.045, 9, 0x39577a, M.GLOSS); D.cyl(4.94, P1 + 0.2, FLOOR + 1.02, FLOOR + 1.08, 0.04, 0.036, 9, 0xd8d4c8); D.box(4.78, FLOOR + 0.748, P1 + 0.42, 0.3, 0.015, 0.2, 0xf2efe4);
  B.block([[4.38, P1], [5.12, P1], [5.12, P1 + 0.55], [4.38, P1 + 0.55]], FLOOR - 0.2, FLOOR + 1.1); /* nobody stands on it: the ceiling is too low */ B.block([[5.2, P1], [E1, P1], [E1, P1 + 0.35], [5.2, P1 + 0.35]], FLOOR - 0.2, FLOOR + 2);
  D.cyl(8.1, -1.35, FLOOR + 0.42, FLOOR + 0.46, 0.17, 0.17, 12, wood, M.BOARDS); for (const [a, b] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) D.beam([8.1 + a * 1.4, FLOOR, -1.35 + b * 1.4], [8.1 + a, FLOOR + 0.42, -1.35 + b], 0.03, shade(wood, 0.8)); B.post(8.1, -1.35, 0.17, FLOOR - 0.2, FLOOR + 0.45);
  for (const e of [4.7, 7.2]) { D.beam([e, TOP, -1.2], [e, TOP - 0.3, -1.2], 0.012, 0x2b2f2d); D.cyl(e, -1.2, TOP - 0.38, TOP - 0.29, 0.13, 0.03, 10, steel, 0, false); D.ball(e, TOP - 0.38, -1.2, 0.045, 0.055, 0.045, 7, 0xffe2a8, M.LIT); }

  const [cx, , cz] = B.world((E0 + E1) / 2, 0, (P0 + P1) / 2), room: Room = { x: cx, z: cz, a: B.a, hx: (E1 - E0) / 2 + 0.05, hz: (P0 - P1) / 2 + 0.04, y0: FLOOR - 0.06, y1: TOP + 0.05, color: 0xffd9a0, level: 0.46, keep: 0.3 };
  return B.built({ extra: S.meshes(0.2), rooms: [room] });
}
