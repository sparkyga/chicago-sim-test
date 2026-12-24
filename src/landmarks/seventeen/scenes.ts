import * as THREE from 'three';
import { audio } from '../../core/audio';
import { DISPLAY, M, PANE, paint, panel, solid } from '../../game/art';
import { WEAR, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { geometry } from '../../render/models';
import { floorAt, HOUSE, seatAt } from '../musicbox/plan';
import { HELD } from '../musicbox/show';
import type { Lion } from './lion';
import type { Outing, Scene } from './outing';
import { SEAT, type XZ } from './plan';

const { sin, cos, PI, min, max, abs, hypot, random } = Math, TAU = PI * 2;
const V = { gruff: { hz: 120, quick: 1 }, calm: { hz: 165, quick: 0.9 }, bright: { hz: 215, quick: 1.1 } };

/** Something it wears or carries, on the bone it hangs on. Call it every frame; it is drawn in the frame of the animal at rest. */
const wear = (o: Outing, thing: THREE.Object3D | undefined, bone = 'head') => { if (!thing) return; const L = o.L, m = L.body.P.m, q = L.body.k.id[bone] * 12; thing.matrixAutoUpdate = false; thing.matrix.set(m[q], m[q + 1], m[q + 2], m[q + 3] + L.x, m[q + 4], m[q + 5], m[q + 6], m[q + 7] + L.y, m[q + 8], m[q + 9], m[q + 10], m[q + 11] + L.z, 0, 0, 0, 1); thing.matrixWorldNeedsUpdate = true; };
/** A thing of its own: with the scene, or loose in the world. */
const thing = (o: Outing, name: string, draw: (S: Shape) => void, { loose = false, both = false } = {}) => { const S = new Shape(); draw(S); const m = solid(S, both); o.parts[name] = m; (loose ? o.root : o.at).add(m); return m; };
/** A board with lettering, looking along +x of its own frame. */
const board = (o: Outing, w: number, h: number, x: number, y: number, z: number, turn: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, lit = 0, px = 220) => { const p = panel(paint(Math.round(w * px), Math.round(h * px), draw), w, h, lit); p.position.set(x, y, z); p.rotation.y = turn; o.at.add(p); return p; };
const text = (c: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center', weight = 700) => { c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.font = `${weight} ${size}px ${DISPLAY}`; c.fillText(t, x, y); };
/** Somebody who only stands there. */
const bystander = (o: Outing, x: number, z: number, yaw: number, top: number, low: number, wear = 0, y = o.y) => o.g.locals.extra({ x, y, z, yaw, mode: 'stand', folk: { skin: [0xe3ad88, 0xc78a5f, 0x704327][abs(top) % 3], hair: 0x2c1f18, top, low, accent: 0x8a7f63, wear: (o.g.stage.conditions.snowCover > 0.2 || [11, 0, 1, 2].includes(o.g.stage.conditions.time.getUTCMonth()) ? WEAR.coat | WEAR.beanie : 0) | wear }, phase: random() });
const people = new WeakMap<Outing, Person[]>();
const send = (o: Outing) => { for (const p of people.get(o) ?? []) o.g.locals.dismiss(p); people.delete(o); };
/** A point of its frame in the world. */
const spot = (o: Outing, x: number, z: number): XZ => { const c = cos(o.s.a), s = sin(o.s.a); return [o.s.at[0] + x * c + z * s, o.s.at[1] - x * s + z * c]; };
const splash = (o: Outing, x: number, y: number, z: number, n = 26) => { o.g.fx.burst(x, y + 0.1, z, n, 1.8, { life: 0.7, size: 0.09, color: 0xe6f4f8, alpha: 0.7, fall: 9, up: 3 }); o.g.fx.foam.add(x, y + 0.01, z, 0.5, 1.4, 0.7, 0.6); audio.play('splash', audio.near(x, z, 40)); };
const month = (o: Outing) => o.g.stage.conditions.time.getUTCMonth();

export const SCENES: Record<number, Scene> = {
  // ------------------------------------------------------------ 1: at the bus stop on Clark, first in line
  1: {
    call: 'Somebody in a dark coat is waiting for the 22 on Clark. The coat is wet.',
    posture: 'proud', line: 'It lets every bus go by. They want exact change, and it has herring.',
    props: (S) => {
      // A paper bag with its fare.
      S.box(0.5, 0.11, 0.62, 0.2, 0.22, 0.14, 0xb08a5a); for (const [x, a] of [[0.46, 0.3], [0.54, -0.2]]) { S.tube([[x, 0.16, 0.62], [x + a * 0.1, 0.27, 0.62], [x + a * 0.2, 0.36, 0.63]], [0.025, 0.035, 0.012], 6, 0x8fa3ad, M.GLOSS); S.box(x + a * 0.2, 0.385, 0.63, 0.015, 0.05, 0.07, 0x7f939d, M.GLOSS); }
    },
    ready: (o) => { const f = (d: number) => spot(o, d, 0.1), yaw = o.s.a - PI / 2, a = f(-2.2), b = f(-3.1); people.set(o, [bystander(o, a[0], a[1], yaw, 0x5a6b78, 0x33363c, WEAR.bag), bystander(o, b[0], b[1], yaw, 0x7b6a7d, 0x3f4247, WEAR.longHair)]); },
    idle: (o) => { const k = (o.age % 11) / 11; if (o.asleep || o.near < 5) return; if (k < 0.3) { o.L.body.eye = 1.9; o.L.body.eyeUp = 0.05; return true; } if (k < 0.36) { o.L.body.eye = 0.5 * sin(o.age * 14); return true; } },
    off: (o, dt) => { const p = people.get(o); if (!p || o.t < 1.6) return; const go = min(1.9, (o.mind.up ?? 0) + dt * 0.9), d = go - (o.mind.up ?? 0); o.mind.up = go; const c = cos(o.s.a), s = sin(o.s.a); for (const q of p) { q.x += d * c; q.z -= d * s; q.mode = d > 0 ? 'walk' : 'stand'; q.speed = 0.9; } if (!o.mind.said && go > 1) { o.mind.said = 1; o.say('Somebody', 'Finally.', V.gruff); } },
    dispose: send,
  },
  // ------------------------------------------------------------ 2: Music Box, row five, seat eleven
  2: {
    call: 'The movie house on Southport has sold a ticket, and was paid in herring.',
    posture: 'chair', asleep: 'chair', first: true, line: 'Row five, seat eleven. It has seen this one.',
    y: () => HOUSE.y + floorAt(seatAt(...SEAT).z) + 0.44,
    ready: (o) => {
      HELD.push(SEAT);
      thing(o, 'box', (S) => { const c = [0xb8322c, 0xf3ead6]; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU, p = (t: number, r: number, h: number) => [cos(t) * r, h, sin(t) * r]; S.quad(p(b, 0.055, 0), p(a, 0.055, 0), p(a, 0.085, 0.2), p(b, 0.085, 0.2), c[i % 2], 0, true); } S.disc(0, 0.02, 0, 0.05, 8, 0xf3ead6); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i / 26); S.ball(cos(a) * r, 0.2 + (i % 3) * 0.013 + 0.03 * (1 - r / 0.075), sin(a) * r, 0.018, 0.016, 0.018, 4, i % 4 ? 0xf6e7b4 : 0xf0d27a); } }, { loose: true });
    },
    idle: (o, dt) => {
      const b = o.parts.box, L = o.L, n = L.body.nose; if (!b) return; L.body.tilt = 0.05 * sin(o.age * 1.7);
      if (o.asleep) { b.position.set(L.x + cos(L.a) * 0.36, L.y - 0.02, L.z - sin(L.a) * 0.36); return; }
      L.body.eye = 0.05 * sin(o.age * 0.9); L.body.eyeUp = 1.05 + 0.03 * sin(o.age * 2.1); b.position.set(L.x + n[0], L.y + n[1] + 0.012, L.z + n[2]); b.rotation.set(0.09 * sin(o.age * 2.3), 0, 0.09 * sin(o.age * 1.9 + 1));
      if (!o.mind.shh && o.near < 6 && o.age > 9) { o.mind.shh = 1; o.say('Somebody', 'Down in front.', V.calm); } void dt; return true;
    },
    hello: (o) => { const n = o.L.body.nose; for (let i = 0; i < 18; i++) o.g.fx.add(o.L.x + n[0], o.L.y + n[1] + 0.2, o.L.z + n[2], (random() - 0.5) * 1.3, 1.6 + random() * 1.4, (random() - 0.5) * 1.3, 1, 0.05, 0xf6e7b4, 0.95, 0, 7); o.mind.fall = 1; audio.play('pop', audio.near(o.L.x, o.L.z, 20)); },
    pause: 0.4,
    down: (o) => { const [x, z] = o.s.way[0]; HELD.length = 0; o.L.hold('stand', 7); o.L.leap([x, HOUSE.y + floorAt(seatAt(...SEAT).z), z], 0.25, 0.7, () => o.walk()); },
    off: (o) => { if (!o.mind.dot && o.t > 3) { o.mind.dot = 1; o.g.hud.line('Dot', 'He paid in herring.', 4); } },
    dispose: () => { HELD.length = 0; },
  },
  // ------------------------------------------------------------ 3: first base at Wrigley Field, a step off the bag
  3: {
    call: 'The ballpark says first base is taken.',
    posture: 'stand', line: 'It has been taking a lead since the second inning.',
    idle: (o, dt) => {
      const L = o.L, b = L.body, m = o.mind; o.free = L.shown = o.g.claims.free('wrigley', 'seventeen'); if (o.asleep || !L.shown) { L.v = 0; return; }
      // Sideways off the bag, one flipper at a time, never letting go of the pitcher; then all the way back in one scramble.
      const k = o.age % 12, off = m.off ?? 0, to = k < 1.5 ? 0 : k < 8 ? min(2.6, (k - 1.5) * 0.45) : 0, s = max(-2.4 * dt, min(0.5 * dt, to - off)), mound: XZ = [-471, -3114.7]; m.off = off + s;
      L.x = o.s.at[0] - 0.114 * m.off; L.z = o.s.at[1] - 0.993 * m.off; const back = to < off - 0.05; L.turnTo(back ? Math.atan2(-0.993, 0.114) : o.s.a, dt, back ? 9 : 5); L.v = back ? 2.4 : 0;
      if (s < -0.02 * dt && !m.dust && off > 1.4) { m.dust = 1; o.g.fx.burst(L.x, L.y + 0.1, L.z, 9, 1, { color: 0xb98a62, alpha: 0.5, life: 0.7, size: 0.22, grow: 0.5, fall: 0, up: 0.5 }); } if (k < 1) m.dust = 0;
      if (back) L.idle(); else { L.watch(mound[0], L.y + 1.2, mound[1]); b.eyeUp -= 0.05; b.tilt = 0.12 * sin(o.age * 2); L.hold(m.off > 0.5 ? 'peer' : 'stand'); } return true;
    },
    hello: (o) => { o.L.hold('proud'); o.L.v = 0; o.L.body.tilt = 0; },
  },
  // ------------------------------------------------------------ 4: the platform at Wellington
  4: {
    call: 'A rider on the platform at Wellington has whiskers. Long ones.',
    posture: 'stand', line: 'In front of everybody, behind the blue strip.',
    y: (o) => o.g.world.floor(o.s.at[0], o.s.at[1], 14.4).y,
    ready: (o) => { thing(o, 'ticket', (S) => { S.box(1.2, -0.03, 0.02, 0.1, 0.004, 0.065, 0x4a90b8); S.box(1.2, -0.027, 0.02, 0.1, 0.002, 0.02, 0xf1efe8); }, { loose: true }); },
    idle: (o) => { if (!o.asleep && o.near > 7) { const k = (o.age % 9) / 9; o.L.body.eye = k < 0.5 ? 1.35 : k < 0.62 ? 0 : -1.2; o.L.body.eyeUp = -0.1; wear(o, o.parts.ticket); return true; } wear(o, o.parts.ticket); },
    talk: [[2.6, 'Somebody', 'He has a ticket.', V.calm], [4.7, 'Somebody else', 'It is wet.', V.gruff]],
    pause: 3.4,
    off: (o) => { wear(o, o.parts.ticket); },
  },
  // ------------------------------------------------------------ 5: the fish shack on Goose Island
  5: {
    call: 'The line at the shrimp house on Division has not moved since morning.',
        posture: 'nose', asleep: 'lie', line: 'First in line since morning. It knows the menu by heart.', turn: 1.45,
    props: (S, _T, o) => {
      S.box(0.74, 1.85, -0.95, 0.06, 1.42, 1.5, 0x3a2c22, M.PLANKS); board(o, 1.4, 1.32, 0.705, 1.85, -0.95, PI, (c, w, h) => {
        c.fillStyle = '#20302c'; c.fillRect(0, 0, w, h); text(c, 'TODAY', w / 2, h * 0.11, h * 0.13, '#f2c14e');
        [['PERCH', 'YES'], ['SHRIMP', 'YES'], ['SMELT', 'APRIL'], ['CATFISH', 'YES'], ['HERRING', 'SOLD OUT']].forEach(([a, b], i) => { const y = h * (0.28 + i * 0.15); text(c, a, w * 0.07, y, h * 0.105, '#f3efe2', 'left', 600); text(c, b, w * 0.93, y, h * 0.105, i === 4 ? '#e2664f' : '#b9d6c4', 'right', 600); });
      }, 0.25);
    },
    idle: (o) => { if (o.asleep) return; const b = o.L.body, k = o.age % 12, line = Math.floor(k / 2.2); b.eye = -0.8 + 0.2 * sin((k % 2.2) * 2.85 - 1.5); b.eyeUp = -0.62 - line * 0.09; if (o.near < 4 && k > 9) { o.L.watchPlayer(); } b.tongue = k > 11 ? sin((k - 11) * PI) : 0; return true; },
    hello: (o) => { o.L.hold('proud'); o.L.body.tongue = 0; },
    off: (o) => { o.L.body.tongue = 0; },
  },
  // ------------------------------------------------------------ 6: laps at Hamlin Park
  6: {
    call: 'One person in the pool at Hamlin Park, and it is not a person.',
    posture: 'swim', asleep: 'back', line: 'Nine hundred laps. It keeps to the right side of the lane.',
    ready: (o) => {
      o.mind.wet = month(o) >= 4 && month(o) <= 8 ? 1 : 0; thing(o, 'cap', (S) => { S.ball(0.95, 0.07, 0, 0.112, 0.092, 0.112, 12, 0xd8443a, M.GLOSS, 0, 1); S.box(0.95, 0.163, 0, 0.12, 0.012, 0.012, 0xf4f1e8); }, { loose: true });
      if (o.mind.wet) { o.L.body.free = true; for (const s of [-1.25, 1.25]) thing(o, `rope${s}`, (S) => { for (let i = -34; i < 13; i++) S.box(i * 0.5, 0.02, s, 0.42, 0.07, 0.07, Math.floor((i + 40) / 3) % 2 ? 0xd8443a : 0xf4f1e8, M.GLOSS); }); } else o.L.y = o.y;
    },
    idle: (o, dt) => {
      wear(o, o.parts.cap); const L = o.L, b = L.body; if (!o.mind.wet) { if (!o.asleep) L.hold('proud'); else L.hold('lie'); return; }
      // Up one side of the lane and down the other, with a turn at the wall.
      if (o.asleep) { L.y = o.y + 0.02 + 0.02 * sin(o.age); L.v = 0; b.eye = 0; b.eyeUp = 0; return true; }
      const len = 21, u = ((o.mind.lap = (o.mind.lap ?? 4) + dt * 1.5) % (2 * len + 5)), back = u > len + 2.5, turning = (u > len && u < len + 2.5) || u > 2 * len + 2.5, k = u < len ? u : u < len + 2.5 ? len : u < 2 * len + 2.5 ? 2 * len + 2.5 - u : 0, q = u < len + 2.5 ? (u - len) / 2.5 : (u - 2 * len - 2.5) / 2.5, side = turning ? cos(q * PI) * (back ? -1 : 1) : back ? -1 : 1, bow = turning ? sin(q * PI) * 0.8 * (back ? -1 : 1) : 0;
      const [x, z] = spot(o, 4 - len + k + bow, side * 0.55), dx = x - L.x, dz = z - L.z; if (hypot(dx, dz) > 1e-4) L.turnTo(Math.atan2(-dz, dx), dt, 5); L.x = x; L.z = z; L.v = 1.5; L.y = o.y - 0.05 + 0.03 * sin(o.age * 3); b.eye = null; b.eyeUp = 0.12;
      if ((o.mind.foam = (o.mind.foam ?? 0) - dt) < 0 && o.near < 60) { o.mind.foam = 0.16; o.g.fx.foam.add(L.x - cos(L.a) * 0.5, o.y + 0.015, L.z + sin(L.a) * 0.5, 0.22, 0.5, 0.9, 0.35); } return true;
    },
    hello: (o) => { if (o.mind.wet) { o.L.hold('bob', 5); o.mind.up = 1; } },
    reply: (o, dt) => { wear(o, o.parts.cap); const L = o.L; if (o.mind.wet) { L.v = 0; L.y += (o.y - 0.52 * L.look.size + 0.03 * sin(o.age * 2.4) - L.y) * min(1, dt * 4); } },
    down: (o) => { const { L } = o, [x, z] = o.s.way[0], hop = () => { L.body.free = false; if (o.mind.wet) splash(o, L.x, o.y, L.z, 34); L.hold('stand', 6); L.leap([x, o.g.world.surface(x, z).y, z], o.mind.wet ? 0.9 : 0.4, 0.75, () => o.walk()); }; if (!o.mind.wet) { hop(); return; } L.hold('swim', 6); o.mind.up = 0; o.mind.swim = 1; },
    // To the end of the lane first, in a hurry, and out over the edge there.
    downing: (o, dt) => { wear(o, o.parts.cap); const { L, mind: m } = o; if (!m.swim) return false; const e = spot(o, 4.3, 0), at = { i: 0 }; L.y += (o.y - 0.05 - L.y) * min(1, dt * 6); if ((m.foam = (m.foam ?? 0) - dt) < 0) { m.foam = 0.1; o.g.fx.foam.add(L.x - cos(L.a) * 0.5, o.y + 0.015, L.z + sin(L.a) * 0.5, 0.26, 0.6, 0.9, 0.4); } L.follow([e], at, 3.6, dt); if (at.i || o.t > 9) { m.swim = 0; L.body.free = false; splash(o, L.x, o.y, L.z, 34); L.hold('stand', 7); const [x, z] = o.s.way[0]; L.v = 0; L.leap([x, o.g.world.surface(x, z).y, z], 0.9, 0.75, () => o.walk()); } return true; },
    off: (o) => wear(o, o.parts.cap),
    dispose: () => {},
  },
  // ------------------------------------------------------------ 7: on top of the fountain in Wicker Park
  7: {
    call: 'The fountain in Wicker Park has one figure more than last week.',
    posture: 'statue', asleep: 'statue', line: 'Nobody had noticed. Not even the pigeon.', first: true, reach: (o) => o.near < 10.5 && o.g.garage.walking,
    y: (o) => o.g.world.surface(o.s.at[0] + 7, o.s.at[1]).y + 3.35,
    ready: (o) => {
      o.L.body.still = true;
      thing(o, 'pigeon', (S) => { const g = 0x7d8791; S.ball(0, 0.075, 0, 0.115, 0.062, 0.06, 8, g); S.ball(0.1, 0.15, 0, 0.034, 0.036, 0.032, 7, 0x59636d); S.tube([[0.06, 0.09, 0], [0.095, 0.14, 0]], [0.042, 0.03], 7, 0x4f7a6a, M.GLOSS); S.tube([[0.13, 0.148, 0], [0.16, 0.142, 0]], [0.009, 0.003], 5, 0x33363a); S.box(-0.15, 0.07, 0, 0.12, 0.016, 0.06, 0x59636d); for (const s of [-1, 1]) { S.ball(-0.02, 0.085, s * 0.045, 0.1, 0.045, 0.02, 7, 0x8f99a3); S.box(0.01, 0.01, s * 0.022, 0.008, 0.045, 0.008, 0xb0584a); S.box(-0.05, 0.095, s * 0.06, 0.03, 0.05, 0.012, 0x3a4148); } }, { loose: true });
      thing(o, 'wings', (S) => { for (const s of [-1, 1]) S.quad([-0.07, 0, s * 0.04], [0.06, 0, s * 0.04], [0.03, 0, s * 0.3], [-0.09, 0, s * 0.26], 0x8f99a3, 0, true); }, { loose: true }).visible = false;
    },
    idle: (o) => { const b = o.L.body; b.eye = 0; b.eyeUp = 0; b.P.at(b.k.id.head, 0.94, 0.135, 0); o.parts.pigeon.position.set(o.L.x + b.P.x, o.L.y + b.P.y, o.L.z + b.P.z); o.parts.pigeon.rotation.y = o.L.a + 0.7 + 0.5 * Math.sign(sin(o.age * 0.7)); return true; },
    hello: (o) => { o.L.body.still = false; o.mind.fly = 0.001; audio.hiss(900, 0.8, 0.25 * audio.near(o.L.x, o.L.z, 40), 0.5, 0, 0.02); },
    pause: 0.6,
    down: (o) => { const { L } = o, e = o.g.world.surface(o.s.at[0] + 7, o.s.at[1]).y, [x, z] = o.s.way[0]; L.hold('swim', 6); L.leap([o.s.at[0] + 3.3, e + 0.45, o.s.at[1]], 0.35, 0.85, () => { splash(o, L.x, e + 0.45, L.z, 40); L.hold('stand', 7); L.leap([x, o.ground(x, z, e + 0.5), z], 0.9, 0.95, () => o.walk()); }); },
  },
  // ------------------------------------------------------------ 8: outside the blues club on Halsted
  8: {
    call: 'The blues club on Halsted has a guest outside who knows one note.',
    posture: 'proud', line: 'Always the right note. Always late.', turn: -1.35,
    props: (S) => { const x = -0.1, z = 0.95; S.cyl(x, z, 0, 0.16, 0.085, 0.085, 12, 0xb9b3a4, M.METAL, false); S.disc(x, 0.03, z, 0.08, 10, 0x6d6a62); for (let i = 0; i < 7; i++) S.box(x + cos(i * 2.4) * 0.045, 0.045 + i * 0.004, z + sin(i * 2.4) * 0.045, 0.024, 0.004, 0.024, i % 2 ? 0xb87a3a : 0xc9ccc8, M.METAL); S.tube([[x - 0.05, 0.09, z], [x + 0.02, 0.17, z + 0.01], [x + 0.08, 0.26, z + 0.03]], [0.02, 0.032, 0.012], 6, 0x8fa3ad, M.GLOSS); S.box(x + 0.095, 0.285, z + 0.035, 0.015, 0.05, 0.065, 0x7f939d, M.GLOSS); },
    idle: (o, dt) => {
      if (o.asleep) return; o.next = 9; const b = o.L.body, t = (o.mind.bar = (o.mind.bar ?? 5) + dt); b.eye = 0.55 + 0.1 * sin(t * 5.2); b.eyeUp = 0.12 * sin(t * 5.2); b.tilt = 0.12 * sin(t * 2.6);
      // Through the wall: a guitar asks, the band stops, and somebody outside answers.
      if (t > 7.2) { o.mind.bar = 0; o.mind.due = 0; const l = audio.near(o.L.x, o.L.z, 34); [[0, 67], [0.23, 70], [0.46, 72], [0.8, 75], [0.98, 74], [1.15, 72], [1.38, 70], [1.72, 67], [1.95, 63]].forEach(([at, m]) => { const f = 440 * 2 ** ((m - 12 - 69) / 12); audio.tone(f, 0.2 * l, 0.42, 'sawtooth', at, 0.012, f, [520, 1.1]); }); for (const at of [0, 0.69, 1.38, 2.07]) { audio.tone(65.4, 0.22 * l, 0.3, 'sine', at, 0.01, 62); audio.hiss(330, 0.7, 0.1 * l, 0.09, at + 0.345, 0.004, 'lowpass'); } audio.tone(130.8, 0.13 * l, 0.8, 'sawtooth', 2.3, 0.02, 130.8, [420, 1]); audio.tone(196, 0.1 * l, 0.8, 'sawtooth', 2.3, 0.02, 196, [420, 1]); }
      if (!o.mind.due && t > 3.05 && t < 5) { o.mind.due = 1; if (o.near < 45) o.L.bark({ long: 0.5, clean: 0.45, level: 0.85 }); } return true;
    },
  },
  // ------------------------------------------------------------ 9: among the angels of Bucktown
  9: {
    call: 'The church with the angels, on Hermitage. Please count them.',
    posture: 'fold', asleep: 'fold', line: 'Twenty-six stone angels up there, and one with whiskers.',
    y: () => 30.62,
    reach: (o) => o.near < 48 && lookingAt(o),
    idle: (o) => { const b = o.L.body, k = o.age % 14; if (o.asleep) return; if (o.near < 45 && k > 9) { o.L.watchPlayer(); b.eyeUp = max(-0.5, b.eyeUp); } else { b.eye = 0; b.eyeUp = k > 7 && k < 7.6 ? 0.25 : 0; } return true; },
    pause: 0.8,
    down: (o) => { const { L } = o, c = cos(L.a), s = sin(L.a); L.hold('stand', 5); L.leap([L.x - c * 3.2, L.y - 1.4, L.z + s * 3.2], 0.5, 0.9, () => { o.phase = 'home'; }); },
  },
  // ------------------------------------------------------------ 10: at the violin maker's window
  10: {
    call: 'The violin maker on Roscoe reports nose prints on the window.',
    posts: [[0.95, -0.8, 0.3, 2.6], [0.95, 0, 0.3, 2.6], [0.95, 0.8, 0.3, 2.6]],
    posture: 'proud', line: 'The violin in the window is tuned to it.',
    props: (S, _T, o) => {
      // A shallow bay with a lamp in it, and four violins on a rail.
      const w = 0x5a3a26, x = 0.74; S.box(x + 0.12, 0.42, 0, 0.36, 0.84, 2.3, w, M.PLANKS); S.box(x + 0.12, 2.42, 0, 0.42, 0.14, 2.4, w); for (const s of [-1.12, 1.12]) S.box(x + 0.12, 1.62, s, 0.36, 1.5, 0.08, w); S.box(x + 0.27, 1.62, 0, 0.03, 1.5, 2.2, 0xe8cf9a, M.LIT); S.beam([x + 0.12, 2.26, -1.08], [x + 0.12, 2.26, 1.08], 0.025, 0xb08a4a, M.METAL);
      board(o, 2.2, 0.26, x - 0.1, 2.68, 0, PI, (c, W, H) => { c.fillStyle = '#23170f'; c.fillRect(0, 0, W, H); text(c, 'VIOLINS MADE AND MENDED', W / 2, H * 0.55, H * 0.6, '#e6c98f'); });
      const S2 = new Shape(); S2.quad([x - 0.05, 0.86, 1.08], [x - 0.05, 0.86, -1.08], [x - 0.05, 2.34, -1.08], [x - 0.05, 2.34, 1.08], 0xffffff); const pane = new THREE.Mesh(geometry(S2.done()), PANE); pane.renderOrder = 6; o.at.add(pane);
      for (let i = 0; i < 4; i++) { const v = violin(i ? [0x8a4a22, 0xa35a26, 0x6f3a1c][i - 1] : 0xb5672a, i === 3 ? 1.12 : 1); v.position.set(x + 0.12, 2.24, -0.78 + i * 0.52); o.at.add(v); o.parts[`v${i}`] = v; }
    },
    idle: (o, dt) => {
      const b = o.L.body, barks = b.mouth > 0.5 ? 1 : 0; if (barks && !o.mind.was) { o.mind.ring = 1; const l = audio.near(o.L.x, o.L.z, 26); for (const [f, v] of [[440, 0.05], [441.6, 0.035], [880, 0.016], [1320, 0.01]]) audio.tone(f, v * l, 2.6, 'triangle', 0.22, 0.12); } o.mind.was = barks;
      o.mind.ring = max(0, (o.mind.ring ?? 0) - dt * 0.4); for (let i = 0; i < 4; i++) o.parts[`v${i}`].rotation.x = (i ? 0.025 : 0.11) * o.mind.ring * sin(o.age * (5.2 + i * 0.4)); if (o.asleep || o.near < 3.5) return; b.eye = -0.12; b.eyeUp = 0.12 + (o.mind.ring > 0.4 ? 0.12 : 0); b.tilt = o.mind.ring > 0.3 ? 0.3 : 0; return true;
    },
    hello: (o) => { o.L.body.tilt = 0; },
  },
  // ------------------------------------------------------------ 11: the book drop of the library
  11: {
    call: 'The library on Belmont asks who will pay the late fee.',
    posts: [[1.55, 0, 0.42, 1.3]],
    posture: 'stand', line: 'Returned wet. It was due in 1889.',
    props: (S, _T, o) => {
      const x = 1.55, g = 0x35617a; S.box(x, 0.62, 0, 0.62, 1.2, 0.8, g, M.GLOSS); S.box(x, 1.25, 0, 0.7, 0.08, 0.88, 0x28495c); S.box(x - 0.32, 0.92, 0, 0.03, 0.2, 0.62, 0x11202a); S.box(x, 0.03, 0, 0.7, 0.06, 0.88, 0x28495c);
      board(o, 0.62, 0.3, x - 0.318, 0.55, 0, PI, (c, w, h) => { c.fillStyle = '#f1ead8'; c.fillRect(0, 0, w, h); text(c, 'BOOK RETURN', w / 2, h * 0.36, h * 0.34, '#28495c'); text(c, 'Books only', w / 2, h * 0.74, h * 0.24, '#8a3a2e', 'center', 600); });
    },
    ready: (o) => { thing(o, 'book', (S) => { S.box(1.2, -0.055, 0, 0.17, 0.045, 0.24, 0x7a2f2a); S.box(1.205, -0.055, 0.004, 0.165, 0.032, 0.232, 0xe4d8ba); }, { loose: true }); },
    idle: (o, dt) => {
      wear(o, o.parts.book); if (o.asleep) return; const b = o.L.body, k = o.age % 10; if (k < 5) { o.L.hold('peer'); b.eye = 0; b.eyeUp = 0.18 + 0.1 * sin(k * 5); } else { o.L.hold('stand'); if (o.near < 8) o.L.watchPlayer(); else { b.eye = 0.9 * sin(o.age * 0.8); b.eyeUp = 0; } }
      if ((o.mind.drip = (o.mind.drip ?? 0) - dt) < 0 && o.near < 25) { o.mind.drip = 0.35; const n = b.nose; o.g.fx.add(o.L.x + n[0], o.L.y + n[1] - 0.06, o.L.z + n[2], 0, 0, 0, 0.5, 0.03, 0xbcd8e4, 0.8, 0, 9.8); } return true;
    },
    hello: (o) => { o.L.hold('stand'); o.mind.drop = 1; const b = o.parts.book; b.visible = false; audio.hiss(240, 0.8, 0.5 * audio.near(o.L.x, o.L.z, 30), 0.16, 0.1, 0.004, 'lowpass'); audio.tone(130, 0.2 * audio.near(o.L.x, o.L.z, 30), 0.3, 'triangle', 0.1, 0.004, 90); },
  },
  // ------------------------------------------------------------ 12: beside a certain fountain on Augusta
  12: {
    call: 'Augusta and Wolcott, by that fountain. You know the one.',
    posture: 'proud', line: 'It saw nothing. It was looking the other way.',
    idle: (o, dt) => { const b = o.L.body; if ((o.mind.drip = (o.mind.drip ?? 0) - dt) < 0 && o.near < 30 && month(o) > 2 && month(o) < 11) { o.mind.drip = 0.07; b.P.at(b.k.id.n2, 0.62, 0.17, 0); o.g.fx.add(o.L.x + b.P.x + (random() - 0.5) * 0.2, o.L.y + b.P.y + 0.12, o.L.z + b.P.z + (random() - 0.5) * 0.2, (random() - 0.5) * 0.9, 0.7, (random() - 0.5) * 0.9, 0.5, 0.05, 0xd4e8f0, 0.7, 0, 8); }
      if (o.asleep) return; const P = o.g.player, L = o.L; if (o.near < 14) { L.watch(P.x, P.y + 1.5, P.z); const e = b.eye ?? 0, k = o.age % 7; if (k > 1.1) { b.eye = e > 0 ? -1.5 : 1.5; b.eyeUp = 0.35; } } else { b.eye = 0; b.eyeUp = 0.1; } return true; },
  },
  // ------------------------------------------------------------ 13: the wind tunnel on Halsted
  13: {
    call: 'Halsted, below North Avenue: one is flying. Indoors.',
    posts: [-1.4, -0.7, 0, 0.7, 1.4].flatMap((x) => [-0.4, 0.4].map((z) => [x, z, 0.36, 6.4] as [number, number, number, number])),
    posture: 'swim', asleep: 'back', line: 'Indoor flying, by the half hour. It has been up there since Tuesday.',
    props: (S, _T, o) => {
      // A glass shaft in front of the wall, steel at the corners, a net at the bottom and light from above.
      const h = 6.4, a = 1.7, b = 0.75, c = 0x39444c; for (const x of [-a, a]) for (const z of [-b, b]) { S.box(x, h / 2, z, 0.1, h, 0.1, c, M.METAL); S.box(x * 0.96, h / 2, z * 0.94, 0.03, h - 0.6, 0.03, 0xbfe6ff, M.LIT); } for (const y of [0.35, 4.3, h]) { for (const z of [-b, b]) S.box(0, y, z, a * 2, 0.1, 0.1, c, M.METAL); for (const x of [-a, a]) S.box(x, y, 0, 0.1, 0.1, b * 2, c, M.METAL); } S.box(0, 0.16, 0, a * 2.06, 0.32, b * 2.08, 0x2a3238); S.box(0, h + 0.08, 0, a * 2.06, 0.1, b * 2.08, 0x2a3238); S.box(0, h - 0.01, 0, a * 1.7, 0.03, b * 1.6, 0xdff2ff, M.LIT);
      const G = new Shape(); for (const z of [b, -b]) G.quad([-a, 0.35, z], [a, 0.35, z], [a, h, z], [-a, h, z], 0xffffff, 0, true); for (const x of [-a, a]) G.quad([x, 0.35, -b], [x, 0.35, b], [x, h, b], [x, h, -b], 0xffffff, 0, true); const g = new THREE.Mesh(geometry(G.done()), PANE); g.renderOrder = 6; o.at.add(g);
      board(o, 1.7, 0.42, 0, 0.72, b + 0.07, -PI / 2, (c2, w, H) => { c2.fillStyle = '#12303f'; c2.fillRect(0, 0, w, H); text(c2, 'LEARN TO FLY', w / 2, H * 0.55, H * 0.66, '#f4f1e8'); }, 0.6);
    },
    ready: (o) => { o.L.body.free = true; },
    idle: (o, dt) => { const L = o.L, t = o.age; L.y = o.y + 2.45 + 0.5 * sin(t * 0.7) + 0.12 * sin(t * 2.9); L.a = o.s.a + 0.3 * sin(t * 0.33); L.v = 0.5; L.body.eyeUp = 0.25; L.body.eye = 0.3 * sin(t * 0.5); if (!o.asleep) { const r = (t % 16) / 5; L.body.want = { ...L.body.want, roll: r < 1 ? r * TAU : 0 }; if (r >= 1 && r < 1.1) L.body.settle(); L.body.flap = 0.3 + 0.3 * sin(t * 31) * sin(t * 7); }
      audio.loop('hum', 0.12 * audio.near(L.x, L.z, 22), 1.3); if ((o.mind.w = (o.mind.w ?? 0) - dt) < 0 && o.near < 25) { o.mind.w = 0.12; o.g.fx.add(L.x + (random() - 0.5) * 1, o.y + 0.5, L.z + (random() - 0.5) * 2.4, 0, 6.5, 0, 0.85, 0.05, 0xe8f4fa, 0.3); } return true; },
    hello: (o) => { o.L.body.flap = 0; o.L.hold('swim', 4); },
    down: (o) => { const { L } = o, [x, z] = o.s.way[0], x0 = L.x, z0 = L.z; L.hold('stand', 3); L.leap([x0, o.y + 0.34, z0], 0, 1.3, () => { L.body.free = false; audio.play('door', audio.near(x0, z0, 30)); L.leap([x, o.ground(x, z, o.y + 0.3), z], 0.35, 1.1, () => o.walk()); }); },
  },
  // ------------------------------------------------------------ 14: the helicopter pad of the hospital
  14: {
    call: 'The hospital on Division has a passenger, and no flight.',
    props: (S, _T, o) => {
      // The pad: a round slab that follows the lawn, a ring, and the H that was missing.
      const W = o.g.world, up = (r: number, t: number, h: number) => { const x = cos(t) * r, z = sin(t) * r, [X, Z] = spot(o, x, z); return [x, W.surface(X, Z).y - o.y + h, z]; }, n = 40;
      for (const [a, b, h, c, m] of [[0.01, 2.2, 0.05, 0xb4b2aa, M.CONCRETE], [2.2, 4.4, 0.05, 0xb0aea6, M.CONCRETE], [4.4, 6.6, 0.05, 0xb4b2aa, M.CONCRETE], [5.7, 6.0, 0.075, 0xf4f3ee, 0]] as const) for (let i = 0; i < n; i++) { const t = (i / n) * TAU, u = ((i + 1) / n) * TAU; S.quad(up(b, u, h), up(b, t, h), up(a, t, h), up(a, u, h), c, m, true); }
      const flat = (x0: number, z0: number, x1: number, z1: number) => { const p = (x: number, z: number) => up(hypot(x, z), Math.atan2(z, x), 0.08); for (let i = 0; i < 6; i++) { const f = i / 6, g = (i + 1) / 6, L2 = (k: number): [number, number] => (x1 - x0 > z1 - z0 ? [x0 + (x1 - x0) * k, 0] : [0, z0 + (z1 - z0) * k]); const [xa, za] = L2(f), [xb, zb] = L2(g); if (x1 - x0 > z1 - z0) S.quad(p(xa, z1), p(xb, z1), p(xb, z0), p(xa, z0), 0xf4f3ee, 0, true); else S.quad(p(x0, zb), p(x1, zb), p(x1, za), p(x0, za), 0xf4f3ee, 0, true); } };
      flat(-2.6, -2.1, 2.6, -1.3); flat(-2.6, 1.3, 2.6, 2.1); flat(-0.4, -1.3, 0.4, 1.3);
    },
    posture: 'stand', line: 'No flights today. It has packed anyway.',
    ready: (o) => { thing(o, 'case', (S) => { const c = 0x7a4a2a; S.box(0, 0.19, 0, 0.16, 0.36, 0.52, c); for (const s of [-0.17, 0.17]) S.box(0, 0.19, s, 0.17, 0.37, 0.035, 0x4d2e1a); S.box(0, 0.4, 0, 0.025, 0.02, 0.15, 0x4d2e1a); for (const s of [-0.07, 0.07]) S.box(0, 0.385, s, 0.02, 0.04, 0.02, 0x4d2e1a); S.box(0.083, 0.24, 0.02, 0.004, 0.12, 0.16, 0xe9e2cf); S.box(0.085, 0.24, 0.02, 0.004, 0.05, 0.12, 0x3a7ca5); S.box(-0.083, 0.14, -0.1, 0.004, 0.1, 0.1, 0xd8a43a); }, { loose: true }); },
    idle: (o) => { const c = o.parts.case, [x, z] = spot(o, 0.55, 0.62); c.position.set(x, o.y, z); c.rotation.y = o.s.a + 0.2; if (o.asleep || o.near < 6) return; const b = o.L.body, k = o.age % 13; b.eye = k < 7 ? 0.7 * sin(o.age * 0.35) : 0; b.eyeUp = k < 7 ? 0.85 : 0; return true; },
    hello: (o) => { o.mind.grab = 0; },
    off: (o) => { carry(o, o.parts.case, 0.4); },
  },
  // ------------------------------------------------------------ 15: the pool on the roof of the garage, four floors up under seventeen more
  15: {
    call: 'There is a pool on a roof on Stone Street, and somebody in it.',
    posture: 'peer', asleep: 'back', line: 'It says it will take the elevator.', posts: [[-2.9, -9.6, 0.12, 2.5], [-2.9, -8.8, 0.3, 2.5], [-0.9, -9.6, 0.12, 2.5], [-0.9, -8.8, 0.3, 2.5], [-1.9, -10.5, 0.9, 2.5]],
    y: (o) => o.g.world.floor(1981, 1757, 30).y,
    reach: (o) => (o.g.player.y > o.y - 3 ? o.near < 16 : o.near < 30 && lookingAt(o)),
    props: (S, _T, o) => {
      // Frame of the scene: x is east, over the edge; the pool lies behind it.
      for (const [x, z, w, d] of [[-7.6, 5.4, 8.6, 0.35], [-7.6, -7.2, 8.6, 0.35], [-3.4, -0.9, 0.35, 12.8], [-11.8, -0.9, 0.35, 12.8]]) S.box(x, 0.13, z, w, 0.3, d, 0xd9d3c4, M.STONE); S.box(-7.6, 0.16, -0.9, 8.2, 0.08, 12.3, 0x49b8d0, M.POOL);
      S.cyl(-0.9, 1.3, 0, 2.3, 0.03, 0.03, 6, 0xe9e2cf); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU, e = (t: number) => [-0.9 + cos(t) * 1.35, 1.95, 1.3 + sin(t) * 1.35]; S.quad(e(b), e(a), [-0.9, 2.42, 1.3], [-0.9, 2.42, 1.3], i % 2 ? 0xd8443a : 0xf4f1e8, 0, true); }
      S.box(-1.95, 0.28, 2.6, 1.5, 0.08, 0.6, 0xe0a63a);
      // The top of the elevator, at the end of the deck, with its doors toward the pool.
      const c = 0xc9c2b4, X = -1.9, Z = -9.6; S.box(X, 1.25, Z - 0.95, 2.1, 2.5, 0.12, c); for (const s of [-1, 1]) { S.box(X + s * 1.0, 1.25, Z, 0.12, 2.5, 1.9, c); S.box(X + s * 0.84, 1.05, Z + 0.9, 0.42, 2.1, 0.12, c); } S.box(X, 2.3, Z + 0.9, 2.1, 0.44, 0.12, c); S.box(X, 2.54, Z, 2.25, 0.1, 2.05, 0x8f897c); S.box(X, 0.03, Z, 1.9, 0.05, 1.8, 0x5a4a3c); S.box(X, 2.4, Z, 1.2, 0.03, 1.2, 0xfff1cf, M.LIT); board(o, 0.9, 0.2, X, 2.28, Z + 0.97, -PI / 2, (q, w, h) => { q.fillStyle = '#2a2f31'; q.fillRect(0, 0, w, h); text(q, 'ELEVATOR', w / 2, h * 0.55, h * 0.7, '#f3d48a'); }, 0.5);
      for (const s of [-1, 1]) thing(o, `door${s}`, (D) => D.box(X + s * 0.315, 1.04, Z + 0.88, 0.63, 2.08, 0.05, 0xaeb4b6, M.METAL));
    },
    ready: (o) => {
      thing(o, 'mat', (S) => { for (let i = 0; i < 6; i++) S.tube([[-0.95, 0.07, -0.36 + i * 0.145], [0.8, 0.07, -0.36 + i * 0.145]], [0.075, 0.075], 7, i % 2 ? 0xf4d35e : 0xee964b, M.GLOSS); S.tube([[0.88, 0.12, -0.4], [0.88, 0.12, 0.42]], [0.12, 0.12], 8, 0xf4d35e, M.GLOSS); }, { loose: true });
      thing(o, 'shades', (S) => { for (const s of [-1, 1]) { S.box(1.045, 0.066, s * 0.052, 0.012, 0.042, 0.062, 0x101214, M.GLOSS); S.box(1.0, 0.072, s * 0.092, 0.1, 0.012, 0.008, 0xd8443a); } S.box(1.05, 0.074, 0, 0.012, 0.012, 0.05, 0xd8443a); }, { loose: true });
    },
    idle: (o, dt) => {
      const L = o.L, up = o.g.player.y > o.y - 3 || o.asleep || o.near > 60, m = o.parts.mat, c = o.mind; c.up ??= up ? 1 : 0; void dt;
      const [px, pz] = spot(o, -7.2, -1.2), wob = 0.02 * sin(o.age * 1.3), my = o.y + 0.24 + wob; m.position.set(px, my - 0.06, pz); m.rotation.set(wob, 0.6 + 0.2 * sin(o.age * 0.11), 0);
      if (up) { L.body.free = true; L.x = px; L.z = pz; L.y = my + 0.3; L.a = m.rotation.y; L.hold('back', 6); L.body.eye = 0; L.body.eyeUp = 0; } else { L.body.free = false; L.x = o.s.at[0]; L.z = o.s.at[1]; L.y = o.y + 0.32; L.a = o.s.a; L.hold('peer', 6); L.watchPlayer(); L.body.eyeUp = -0.9; }
      if (up !== !!c.up) { c.up = up ? 1 : 0; L.body.settle(); } wear(o, o.parts.shades); return true;
    },
    pause: 1.2,
    down: (o) => { o.L.body.free = false; o.L.hold('stand', 5); const [x, z] = spot(o, -1.8, -1.5); if (o.mind.up) splash(o, o.L.x, o.y + 0.2, o.L.z, 30); o.L.leap([x, o.y, z], 0.6, 1, () => { if (o.g.player.y > o.y - 3) { o.s.way.length = 0; o.s.way.push(spot(o, -1.9, -6.2), spot(o, -1.9, -9.5)); o.walk(); } else o.phase = 'home'; }); },
    // It does take the elevator: the doors open for it, and shut.
    off: (o, dt) => {
      wear(o, o.parts.shades); const m = o.mind, L = o.L, near = audio.near(L.x, L.z, 25); m.door ??= 0; const inside = o.way.i > 1; if (inside && !m.in) { m.in = o.t; } if (o.way.i > 0 && !m.ding) { m.ding = 1; audio.tone(988, 0.12 * near, 0.9, 'sine'); audio.tone(784, 0.1 * near, 1.1, 'sine', 0.35); }
      const open = o.way.i > 0 && !(m.in && o.t > m.in + 0.9) ? 1 : 0; m.door += max(-dt * 1.3, min(dt * 1.6, open - m.door)); for (const s of [-1, 1]) o.parts[`door${s}`].position.x = s * 0.62 * m.door; if (m.in && o.t > m.in + 0.9 && m.door < 0.02) { L.shown = false; o.phase = 'home'; }
    },
  },
  // ------------------------------------------------------------ 16: Dog Beach
  16: {
    call: 'Dog Beach at Belmont Harbor. The caller says it is not a dog.',
    posture: 'stand', line: 'It brings the stick back. Roughly.',
    ready: (o) => {
      thing(o, 'collar', (S) => { S.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return [0.62, 0.012 + cos(a) * 0.168, sin(a) * 0.162]; }), Array(17).fill(0.016), 5, 0xc8372d); S.disc(0.62, -0.18, 0, 0.03, 8, 0xe0b040, M.METAL); }, { loose: true });
      thing(o, 'stick', (S) => { S.tube([[0, 0, -0.34], [0.02, 0.015, 0], [-0.01, 0, 0.36]], [0.016, 0.02, 0.014], 6, 0x6d5238); S.tube([[0.02, 0.01, 0.1], [0.08, 0.05, 0.17]], [0.011, 0.006], 5, 0x6d5238); }, { loose: true }); o.mind.step = 0; o.mind.i = 0;
      const [x, z] = spot(o, 5, -1.5); o.mind.sx = x; o.mind.sz = z;
    },
    idle: (o, dt) => {
      const L = o.L, m = o.mind, st = o.parts.stick, b = L.body; wear(o, o.parts.collar, 'n2'); const lay = () => { st.position.set(m.sx, o.ground(m.sx, m.sz, o.y + 0.4) + 0.03, m.sz); st.rotation.set(0, m.i * 1.3, 0); };
      if (o.asleep) { L.v = 0; lay(); return; } L.floor = (x, z) => o.ground(x, z) - L.y; L.y += (o.ground(L.x, L.z) - L.y) * min(1, dt * 8); m.wait = (m.wait ?? 2) - dt;
      if (m.step === 0) { lay(); L.v += (0 - L.v) * min(1, dt * 6); b.eye = null; if (o.near < 6) L.watchPlayer(); L.hold('stand'); if (m.wait < 0) { m.step = 1; m.k = 0; } } // proud of itself
      else if (m.step === 1) { lay(); b.eye = 0; const at = { i: 0 }; if (L.follow([[m.sx, m.sz]], at, 1.5, dt) || at.i) { m.step = 2; m.wait = 0.8; L.hold('peer', 7); } }
      else if (m.step === 2) { lay(); L.v *= 0.9; b.eyeUp = -0.5; if (m.wait < 0) { m.step = 3; m.i++; const a = m.i * 2.4; [m.gx, m.gz] = spot(o, 2.2 + cos(a) * 3.2, sin(a) * 1.8 - 0.4); } }
      else { L.hold('stand'); b.eye = 0; b.eyeUp = 0.1; carry(o, st, 0, true); const at = { i: 0 }; if (L.follow([[m.gx, m.gz]], at, 1.2, dt) || at.i) { m.step = 0; m.wait = 3.5 + random() * 2; m.sx = L.x + b.nose[0]; m.sz = L.z + b.nose[2]; } }
      return true;
    },
    hello: (o) => { const m = o.mind; if (m.step === 3) { m.sx = o.L.x + o.L.body.nose[0]; m.sz = o.L.z + o.L.body.nose[2]; } o.L.v = 0; m.step = 0; o.parts.stick.position.set(m.sx, o.ground(m.sx, m.sz, o.y + 0.4) + 0.03, m.sz); o.parts.stick.rotation.set(0, 1, 0); m.paula = 1; },
    pause: 1.4,
    off: (o) => { wear(o, o.parts.collar, 'n2'); if (o.mind.paula && o.t > 0.4) { o.mind.paula = 0; const q = o.g.locals.list.find((l) => l.id === 'paula'); if (q && o.g.locals.figure(q)) o.say('Paula', 'Biscuit, leave him. He is new.', V.bright, [q.x, q.z]); } },
  },
  // ------------------------------------------------------------ 17: the Salt Shed
  17: {
    call: 'The Salt Shed on Elston says somebody is eating the building.',
    posture: 'lick',
    // Where it has been at work the bricks are as good as new.
    props: (S) => { for (const [x, y, w, h, c] of [[0.862, 1.0, 0.33, 0.44, 0xb87a62], [0.858, 1.02, 0.27, 0.37, 0xcf9a82], [0.854, 1.04, 0.2, 0.29, 0xe2bba4]]) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU, r = (t: number) => 1 + 0.07 * sin(t * 3 + 1) + 0.05 * sin(t * 5), p = (t: number) => [x, y + sin(t) * h * r(t), cos(t) * w * r(t)]; S.quad(p(b), p(a), [x, y, 0], [x, y, 0], c, M.BRICK, true); } },
    line: 'The building tastes like home.',
    idle: (o) => { if (o.asleep) return; const b = o.L.body, k = o.age % 6.5; if (k < 4.8) { const u = (k % 1.2) / 1.2; b.eye = 0.12 * sin(o.age * 0.5); b.eyeUp = -0.3 + 0.85 * u; b.tongue = u < 0.82 ? min(1, u * 6) : 0; o.L.body.haste = 5; if (u < 0.1 && !o.mind.s) { o.mind.s = 1; audio.hiss(1700, 0.8, 0.07 * audio.near(o.L.x, o.L.z, 14), 0.5, 0, 0.12, 'bandpass', 900); } else if (u > 0.5) o.mind.s = 0; } else { b.tongue = 0; if (o.near < 7) o.L.watchPlayer(); else { b.eye = 0.9; b.eyeUp = 0.1; } } return true; },
    hello: (o) => { o.L.body.tongue = 0.9; }, off: (o) => { o.L.body.tongue = 0; },
  },
};

/** Up there is small: it counts when it is about in the middle of the picture and nothing is in between. */
function lookingAt(o: Outing) { const g = o.g, c = g.stage.camera, L: Lion = o.L, dx = L.x - c.position.x, dy = L.y + 0.8 - c.position.y, dz = L.z - c.position.z, d = hypot(dx, dy, dz); AIM.set(0, 0, -1).applyQuaternion(c.quaternion); return (AIM.x * dx + AIM.y * dy + AIM.z * dz) / d > 0.9 && !g.world.hidden(c.position.x, c.position.y, c.position.z, L.x + cos(L.a) * 0.7, L.y + 1, L.z - sin(L.a) * 0.7); }
const AIM = new THREE.Vector3();
/** Held in the mouth: across it, `low` metres under the teeth. */
function carry(o: Outing, t: THREE.Object3D, low: number, across = false) { const n = o.L.body.nose, c = cos(o.L.a), s = sin(o.L.a); t.position.set(o.L.x + n[0] - c * 0.08, max(o.L.y + 0.01, o.L.y + n[1] - 0.05 - low), o.L.z + n[2] + s * 0.08); t.rotation.set(0, o.L.a + (across ? 0 : PI / 2 + 0.2 * sin(o.age * 9)), 0); }
/** Hangs by its scroll from the origin, front toward -x. */
function violin(c: number, k: number) {
  const S = new Shape(), G = M.GLOSS, dark = 0x1c1410; S.tube([[0, -0.02, 0], [-0.012, -0.05, 0], [0, -0.08, 0]], [0.02, 0.016, 0.012], 6, c, G); S.box(-0.005, -0.18, 0, 0.022, 0.22, 0.026, dark);
  for (const [y, w, h] of [[-0.355, 0.082, 0.072], [-0.43, 0.058, 0.05], [-0.52, 0.103, 0.09]]) S.ball(0.01, y, 0, 0.024, h, w, 12, c, G); S.box(-0.022, -0.41, 0, 0.006, 0.14, 0.022, dark); S.box(-0.026, -0.47, 0, 0.02, 0.012, 0.05, 0xd9b98a); S.box(-0.022, -0.545, 0, 0.01, 0.09, 0.024, dark); for (const s of [-1, 1]) S.box(-0.0155, -0.45, s * 0.042, 0.004, 0.06, 0.007, dark);
  const m = solid(S); m.scale.setScalar(k); return m;
}
