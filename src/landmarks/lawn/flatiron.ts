import * as THREE from 'three';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { LOFT } from '../exteriors/flatiron';
import { ART, lit, plateAt, ROOM } from './artgolf';
import { ARTY, DIALS, P, sheet } from './arty';
import type { Hole, Kerb } from './course';
import { BLACK, HIDDEN, label, PIECES, Walls, written } from './gallery';
import { rounds } from './golf';
import { golf as sound } from './golfsounds';
import { arrows, course, cup, felt, flags, folding, tees } from './greens';
import { audio, Boards, clamp, cos, hypot, type Kit, lag, letters, max, min, mix, PI, type Play, seeded, sin, type V3 } from './kit';
import type { P2 } from './putt';
import { bird, diner, fork, gates, lake, mobile, shop, sunday } from './sculptures';

/** The third floor of the Flat Iron: nine holes by nine artists. By day a white room with windows on North Avenue; after dark the
 *  lamps go off, and under black light the paint shows what else it can do. One gets there by the freight elevator behind the
 *  studio doors at 1579 Milwaukee Avenue. The room only exists while somebody is up there. */

// --------------------------------------------------------------- the lanes --
/** How a hole is painted: its felt, the line along its border, and the arrows on its slopes. */
const LOOK: Record<number, { felt: number[]; line: number; arrow: number; mat: number }> = {
  11: { felt: [0xefece3], line: 0x9fd8ff, arrow: 0xb9bec2, mat: 0xd9d5ca }, 12: { felt: [0xaeb6b4], line: 0xff5a3c, arrow: 0xffffff, mat: 0x6f7a7a }, 13: { felt: [0x3b3f45], line: 0xff7a1e, arrow: 0x8a8f96, mat: 0x23262b },
  14: { felt: [0x2f5f5c, 0x2f5f5c], line: 0x54f0c0, arrow: 0x8fc9bd, mat: 0x1f4240 }, 15: { felt: [0x7d8f4e], line: 0xe8ff5a, arrow: 0xc9d79a, mat: 0x55652f }, 16: { felt: [0x86ad55], line: 0xffd23c, arrow: 0xffffff, mat: 0x5f8238 },
  17: { felt: [0xe6b53a], line: 0xff4b36, arrow: 0xffffff, mat: 0xb98a22 }, 18: { felt: [0xdcc79a, -1, 0xdcc79a], line: 0x4ae0ff, arrow: 0xffffff, mat: 0xb39b68 }, 19: { felt: [0xe593a8, 0xf2efe8], line: 0xff62b8, arrow: 0xffffff, mat: 0xb8607a },
};
/** White border with a line of paint along its inner edge. `floor` is how far below the felt the floor of the room lies. */
function rim(S: Shape, h: Hole, K: Kerb, line: number, floor: number) {
  const loop = !!K.loop, T = K.kind === 'crust' ? 0.11 : 0.1, top = K.top ?? 0.115, H = ([x, z]: P2) => (h.id === 18 ? 0.06 : h.h(x, z, 0) ?? 0.06), pts: P2[] = [];
  K.p.forEach((a, i) => { pts.push(a); if (!loop && i === K.p.length - 1) return; const b = K.p[(i + 1) % K.p.length], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / (h.id === 11 || h.id === 19 ? 0.3 : 1.2)); for (let q = 1; q < n; q++) pts.push([mix(a[0], b[0], q / n), mix(a[1], b[1], q / n)]); });
  const n = pts.length, dir = (i: number): P2 => { const a = pts[(i + n) % n], b = pts[(i + 1 + n) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const off = (t: number) => pts.map((p, i): P2 => { const a = loop || i > 0 ? dir(i - 1) : dir(i), b = loop || i < n - 1 ? dir(i) : dir(i - 1), q = max(0.4, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + ((a[1] + b[1]) / q) * t, p[1] - ((a[0] + b[0]) / q) * t]; });
  const mid = off(0.032), out = off(T), y = pts.map((p) => H(p) + top);
  for (let i = 0; i + (loop ? 0 : 1) < n; i++) {
    const j = (i + 1) % n, [a, b, c, d, e, f] = [pts[i], pts[j], mid[i], mid[j], out[i], out[j]], q = (p: P2, v: number): V3 => [p[0], v, p[1]];
    S.quad(q(a, y[i] - top - 0.02), q(b, y[j] - top - 0.02), q(b, y[j]), q(a, y[i]), 0xe9e6de, P.FAINT); S.quad(q(a, y[i]), q(b, y[j]), q(d, y[j]), q(c, y[i]), line, P.GLOW); S.quad(q(c, y[i]), q(d, y[j]), q(f, y[j]), q(e, y[i]), 0xf6f4ee); S.quad(q(f, -floor), q(e, -floor), q(e, y[i]), q(f, y[j]), 0xe4e1d8);
    if (!loop && (i === 0 || i === n - 2)) { const [g, k, w] = i ? [b, f, y[j]] : [e, a, y[i]]; S.quad(q(g, -floor), q(k, -floor), q(k, w), q(g, w), 0xe4e1d8); }
  }
}

// ---------------------------------------------------------------- the room --
/** Edges of the room from its middle, height of the ceiling, how far the lanes stand off the floor. The north wall follows the street. */
const W0 = -20, E0 = 18, S0 = 10, HIGH = 3.5, LIFT = 0.03, DOOR = 1.32, DEEP = 21.05;
const street = (x: number) => -12.68 - 0.025614 * (x - 21.67), north = (x: number) => street(x) + 0.42;
/** Windows on North Avenue, from x to x: they stand between the piers of the front outside. */
const SILL = 0.9, HEAD = 2.98, WINDOWS = (() => { const [, , , b, a] = LOFT.outline, k = (b[0] - a[0]) / hypot(b[0] - a[0], b[1] - a[1]), x = (s: number) => a[0] + s * k - ROOM.x; return LOFT.north.slice(1).map((s, i): P2 => [max(W0 + 0.3, x(LOFT.north[i]) + 0.55), min(E0 - 0.3, x(s) - 0.55)]).filter(([p, q]) => q - p > 3); })();
/** Walls between the rows, from x to x, at z. */
const SCREENS: [number, number, number][] = [[6.3, 15.4, -3.9], [-5.8, 2.8, -3.9], [-18.2, -9.2, -3.9], [6.3, 15.4, 2.9], [-5.8, 2.8, 2.9], [-18.2, -9.2, 2.9]], TALL = 2.55, THICK = 0.16;
const LAMP_ROWS = [-9.6, -5.6, 1.6, 5, 8.4];
const HOUSE = { x: ROOM.x, z: ROOM.z };

/** What hangs where: piece, x, height, z and the way it faces, with the words on the card beside it. */
type Hung = [keyof typeof PIECES, number, number, number, number, string, string, number?];
const N_ = PI / 2, S_ = -PI / 2, E_ = 0, H1 = SCREENS[0][2], H2 = SCREENS[3][2], T2 = THICK / 2;
const SHOW: Hung[] = [
  ['white', 10.9, 1.52, H1 - T2, N_, 'White on white', 'Also available in white.'], ['outlet', -1.5, 1.5, H1 - T2, N_, 'Outlet', 'Found object. Still works.'], ['line', -13.6, 1.5, H1 - T2, N_, 'Self-portrait in one line', 'She never lifted the pen. She was late.'],
  ['blue', 10.9, 1.52, H1 + T2, S_, 'Blue, first minute', 'It gets bluer.'], ['rings', -1.5, 1.52, H1 + T2, S_, 'Rings', 'Please sit down first.'], ['dogs', -13.7, 1.55, H1 + T2, S_, 'Thirty-two hot dogs', 'One is wrong.'],
  ['tiny', 10.9, 1.55, H2 - T2, N_, 'Monumental', 'The wall is part of it.'], ['stripes', -1.5, 1.52, H2 - T2, N_, 'Seven stripes', 'Two are the same.'], ['back', -13.7, 1.52, H2 - T2, N_, 'Portrait from behind', 'She asked not to be recognized.'],
  ['sunday', -1.5, 1.5, H2 + T2, S_, 'A Sunday', 'Best seen from across the street.'], ['square', -12.2, 1.5, H2 + T2, S_, 'Square, nearly', 'Do not straighten.'], ['drips', -4.6, 1.72, S0, N_, 'Thrown, not painted', 'The floor came out better.'],
];

export function flatiron(g: Game, kit: Kit) {
  const W = g.world, Q = g.player, SITE = 'flatiron:room', FRONT = 'ext:flatiron', R = rounds(g, kit), foot = () => W.surface(...LOFT.ground).y, level = () => foot() + LOFT.floor;
  /** Somebody is up there, or on the way. */
  let open = false, cabin: THREE.Group | null = null, gate: THREE.Object3D | null = null, front: THREE.Object3D | null = null;
  // The studio doors on Milwaukee Avenue, and the sidewalk in front of them.
  const [A, B] = LOFT.outline, far = hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / far, uz = (B[1] - A[1]) / far, arch: P2 = [A[0] + ux * LOFT.door, A[1] + uz * LOFT.door], step = (d: number): P2 => [arch[0] - uz * d, arch[1] + ux * d], away = Math.atan2(uz, -ux);
  const room: Room = { x: ROOM.x - 1, z: ROOM.z - 0.73, a: 0.0256, hx: 19.45, hz: 11.33, y0: 0, y1: 0, level: 0.9, keep: 0, color: 0xfff6ea }, car: Room = { x: ROOM.x + 19.7, z: ROOM.z, hx: 1.65, hz: 1.6, y0: 0, y1: 0, level: 0.55, keep: 0, color: 0xffdfae };
  W.clearing([[-2237, 1060.9], [-2187.6, 1060.9], [-2187.6, 1064.2], [-2237, 1065.6]], { furniture: false, cars: false }); // trees that grow through the wall into the room
  g.sites.add({ id: SITE, x: ROOM.x, z: ROOM.z, r: 90, build: () => (open ? build() : sidewalk()) });
  R.add({ id: 'flatiron', site: SITE, holes: ART, x: ROOM.x, z: ROOM.z, near: 26, leave: 30, rack: { x: ROOM.x + 16.7, z: ROOM.z + 3, r: 1.25 }, take: 'Nine holes by nine artists, par 24.', left: 'The putter stays upstairs.', name: 'Nine by nine artists', counts: true });

  g.each.push(() => {
    if (open && !g.act && (hypot(Q.x - ROOM.x, Q.z - ROOM.z) > 34 || Math.abs(Q.y - level()) > 6)) shut(); // gone by map, not by elevator
    if (g.act || !g.input.active || !g.garage.walking) return;
    if (!open) { const [x, z] = step(0.9), d = hypot(Q.x - x, Q.z - z); if (d < 2.3 && Math.abs(Q.y - foot()) < 1.6) g.prompts.offer({ label: 'Freight elevator, third floor', dist: d, act: () => ride(true) }); } else { const d = hypot(Q.x - ROOM.x - 18.7, Q.z - ROOM.z); if (d < 2 && Math.abs(Q.y - level()) < 1) g.prompts.offer({ label: 'Down to the street', dist: d, act: () => ride(false) }); }
  });
  function shut() { open = false; g.sites.drop(SITE); if (cabin) cabin.visible = false; outside(true); }
  /** The front of the house is drawn from both sides, so from in here it would hang in the windows. */
  function outside(on: boolean) { const o = g.sites.live.get(FRONT)?.root; if (o) o.visible = on; }

  /** While nobody is up there: a folding board beside the doors. */
  function sidewalk(): Built {
    const BB = new Builder(arch[0], 0, arch[1], 0), art = new Boards(512, 260), [x, z] = [arch[0] - uz * 1.1 + ux * 2.5, arch[1] + ux * 1.1 + uz * 2.5];
    const s = art.draw(0.62, 0.86, (c, w, h) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fbfaf5'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); ['NINE BY', 'NINE ARTISTS'].forEach((t, i) => letters(c, t, w / 2, h * (0.17 + i * 0.15), w * 0.84, h * 0.145, '#ff8a3c', 800)); ['Mini golf on the', 'third floor. Take', 'the freight elevator.'].forEach((t, i) => letters(c, t, w / 2, h * (0.52 + i * 0.13), w * 0.84, h * 0.095, '#fbfaf5', 650)); });
    folding(BB.draw, art, x - arch[0], W.surface(x, z).y, z - arch[1], Math.atan2(-ux, -uz) + 0.3, s);
    return BB.built({ extra: [art.mesh(0.35)] });
  }

  /** Two and a half seconds of rumble. The room is built meanwhile, or taken away. */
  function ride(up: boolean) {
    const Y = level(), x = ROOM.x + 19.75, z = ROOM.z + 0.1;
    if (up) { open = true; g.sites.drop(SITE); }
    cabin ??= lift(); cabin.position.set(ROOM.x, Y, ROOM.z); cabin.visible = true;
    let t = 0, v = 0, done = false; const LONG = 2.5, ready = () => !up || (g.sites.live.has(SITE) && !!g.sites.live.get(SITE)!.root?.parent);
    Q.yaw = PI / 2; Q.pitch = -0.05; sound.lift(LONG + 0.4);
    const a: Play = {
      title: 'Freight elevator', note: up ? 'Third floor' : 'Street', keys: [], why: 'Wait until it stops', peek: () => ({ game: 'lift', t, up }),
      update: (dt) => {
        t += dt; kit.feet(x, z, Y); Q.yaw = PI / 2;
        const go = t > 0.35 && (t < LONG - 0.1 || !ready()) ? 1 : 0; v += (go - v) * lag(5, dt); DIALS.uLift.value += (up ? 1 : -1) * v * 3 * dt;
        // The gate comes down, and goes up again when it stands.
        const shutter = t < 0.35 ? 1 - t / 0.35 : v < 0.12 && t > LONG ? min(1, 1 - v / 0.12) : 0; if (gate) gate.position.y = shutter * 2.2; if (front) front.visible = t < LONG || v > 0.12;
        if (!(t > LONG + 0.45 && v < 0.02 && ready()) && t < 7) return;
        done = true; kit.stop(true);
        if (up) { kit.feet(ROOM.x + 16.6, ROOM.z + 0.1, Y); Q.yaw = PI / 2; if (gate) gate.position.y = 2.2; if (front) front.visible = false; g.hud.announce('Nine by nine artists', 'Flat Iron Arts Building, third floor', '', true, true); } else { const [sx, sz] = step(1.5); shut(); Q.x = sx; Q.z = sz; Q.y = W.surface(sx, sz).y; Q.eyeY = Q.y + 1.66; Q.vx = Q.vz = 0; Q.grounded = true; Q.yaw = away; }
        g.rig.cut();
      },
      view: (_, cam) => { const s = 0.012 * v; cam.position.set(ROOM.x + 20.75 + s * sin(t * 47), Y + 2.18 + s * sin(t * 61), ROOM.z + 1.02 + s * sin(t * 53)); cam.rotation.set(-0.36, 1.03, 0); const w = 74 - g.settings.fov; if (g.stage.zoom !== w) { g.stage.zoom = w; g.stage.lens(); } return true; },
      pose: (dt) => { const o = g.avatar.root; o.visible = true; o.position.set(x, Y, z); o.rotation.set(0, PI, 0); g.avatar.update(dt, 'stand', 0); },
    };
    kit.start(a, () => { g.stage.zoom = 0; g.stage.lens(); if (!done) { DIALS.uLift.value = 0; if (up || hypot(Q.x - ROOM.x, Q.z - ROOM.z) > 34) shut(); } });
  }

  /** The car of the elevator, with a gate of slats and the shaft around it. Counted from the middle of the room, floor at 0. */
  function lift() {
    const S = new Shape(), G = new Shape(), WOOD = 0x9a744a, STEEL = 0x4b5358, x0 = 18.2, x1 = DEEP;
    S.box((x0 + x1) / 2, -0.02, 0, x1 - x0, 0.06, 2.7, 0x6b6f70, M.CHECKER); S.box((x0 + x1) / 2, 2.62, 0, x1 - x0, 0.06, 2.7, 0x8d7a5c, M.PLANKS);
    for (let i = 0; i < 9; i++) { const y = 0.16 + i * 0.29; for (const s of [-1, 1]) S.box((x0 + x1) / 2, y, s * 1.32, x1 - x0, 0.2, 0.05, WOOD, M.BOARDS); S.box(x1 - 0.03, y, 0, 0.05, 0.2, 2.64, WOOD, M.PLANKS); }
    for (const [x, z] of [[x0 + 0.05, -1.3], [x0 + 0.05, 1.3], [x1 - 0.06, -1.3], [x1 - 0.06, 1.3], [(x0 + x1) / 2, -1.3], [(x0 + x1) / 2, 1.3]]) S.box(x, 1.3, z, 0.1, 2.6, 0.1, STEEL);
    S.ball(19.7, 2.42, 0, 0.09, 0.09, 0.09, 8, 0xffe2a6, P.ON); S.cyl(19.7, 0, 2.5, 2.6, 0.14, 0.05, 10, STEEL); S.box(18.75, 1.35, -1.27, 0.22, 0.34, 0.05, 0x3a3f42); for (const [y, c] of [[1.42, 0x3fbf6a], [1.28, 0xd8432f]]) S.cylZ(18.75, y, -1.235, 0.028, 0.03, 8, c, P.ON);
    // The shaft: brick on three sides that slides past, seen between the slats.
    const wall = (a: V3, b: V3, c: V3, d: V3) => S.quad(a, b, c, d, 0x9a5b45, P.SHAFT);
    wall([17.98, -1, -1.62], [x1 + 0.2, -1, -1.62], [x1 + 0.2, 4, -1.62], [17.98, 4, -1.62]); wall([x1 + 0.2, -1, 1.62], [17.98, -1, 1.62], [17.98, 4, 1.62], [x1 + 0.2, 4, 1.62]); wall([x1 + 0.18, -1, -1.7], [x1 + 0.18, -1, 1.7], [x1 + 0.18, 4, 1.7], [x1 + 0.18, 4, -1.7]);
    for (let i = 0; i < 8; i++) G.box(x0 - 0.02, 0.16 + i * 0.3, 0, 0.04, 0.17, 2.56, WOOD, M.PLANKS); for (const z of [-1.1, 0, 1.1]) G.box(x0 + 0.02, 1.22, z, 0.03, 2.44, 0.06, STEEL);
    const a = new Boards(256, 200), s = a.draw(0.74, 0.4, (c, w, h) => { c.fillStyle = '#e9dfc4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8c2f2a'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); letters(c, '4,000 POUNDS', w / 2, h * 0.36, w * 0.84, h * 0.34, '#8c2f2a', 800); letters(c, 'or one sculpture', w / 2, h * 0.7, w * 0.8, h * 0.24, '#3a2f26', 600); });
    a.put(s, 19.85, 1.62, -1.285, S_);
    // What is in front of the gate between the floors.
    const F = new Shape(); F.quad([17.98, -1, 1.7], [17.98, -1, -1.7], [17.98, 4, -1.7], [17.98, 4, 1.7], 0x9a5b45, P.SHAFT);
    const o = new THREE.Group(), body = new THREE.Mesh(geometry(S.done()), ARTY); gate = new THREE.Mesh(geometry(G.done()), ARTY); front = new THREE.Mesh(geometry(F.done()), ARTY); o.add(body, gate, front, a.mesh(0.3)); o.name = 'flatiron-lift'; g.stage.scene.add(o); return o;
  }

  function build(): Built {
    const Y = level(), BB = new Builder(HOUSE.x, 0, HOUSE.z, 0), S = new Shape(), art = new Walls(), signs = new Boards(1280, 250), rnd = seeded(12), base = Y + LIFT;
    // ---- light that is painted on: pools of the lamps on what hangs, corners a little darker ----
    const shone = SHOW.map(([k, x, y, z, a]) => ({ x, y, z: z + (a === N_ ? -0.02 : 0.02), r: max(0.9, PIECES[k].w * 0.62) }));
    const wall = (x: number, y: number, z: number) => { const v = y - Y; let l = 0.84 - 0.15 * Math.exp(-v / 0.14) - 0.1 * Math.exp(-(HIGH - v) / 0.4); for (const s of shone) { const d = hypot((x - s.x) / s.r, (v - s.y) / 1.2, (z - s.z) * 1.2); if (d < 2.4) l += 0.17 * Math.exp(-d * d); } return min(1.03, l); };
    const boxes: [number, number, number, number][] = [...SCREENS.map(([x0, x1, z]): [number, number, number, number] => [x0, x1, z - T2, z + T2]), ...ART.map((h): [number, number, number, number] => { const p = h.patches.flatMap((q) => [q.at(0, 0), q.at(1, 1), q.at(0.25, 1), q.at(0.75, 1), q.at(0.5, 1)]), s = cos(h.a), X = p.map((e) => h.x - HOUSE.x + e[0] * s), Z = p.map((e) => h.z - HOUSE.z + e[1] * s); return [min(...X) - 0.1, max(...X) + 0.1, min(...Z) - 0.1, max(...Z) + 0.1]; }), [W0 - 1, W0, -13, 11], [E0, E0 + 1, -13, 11], [W0, E0, S0, S0 + 1]];
    const floor = (x: number, _: number, z: number) => { let l = 0.86; for (const [a, b, c, d] of boxes) { const e = hypot(max(0, a - x, x - b), max(0, c - z, z - d)); if (e < 1) l -= 0.2 * Math.exp(-e / 0.17); } return max(0.5, l + 0.12 * Math.exp((north(x) - z) / 2.2)); };

    // ---- floor, ceiling, walls ----
    { const z0 = -12.4, n = 76, m = 45; sheet(S, [W0, Y + 0.004, S0], [E0 - W0, 0, 0], [0, 0, z0 - S0], n, m, 0xb9b4a9, floor, M.CONCRETE); }
    BB.floors.quad([ROOM.x + W0, Y, ROOM.z + S0], [ROOM.x + DEEP, Y, ROOM.z + S0], [ROOM.x + DEEP, Y, ROOM.z - 12.5], [ROOM.x + W0, Y, ROOM.z - 12.5], 0.2, C.PAVED);
    sheet(S, [W0, Y + HIGH, -12.4], [E0 - W0, 0, 0], [0, 0, 22.4], 2, 2, 0xe6e3da, () => 0.9);
    for (let i = 0; i < 16; i++) S.box(W0 + 1.2 + i * 2.4, Y + HIGH - 0.13, -1.2, 0.16, 0.26, 22.4, 0xeeebe2, 0, 't');
    for (const z of [-10.6, 3.6]) { S.tube([[W0, Y + 3.05, z], [E0, Y + 3.05, z]], [0.2, 0.2], 10, 0xc9ccca, 0, false); for (let i = 0; i < 7; i++) S.box(W0 + 3 + i * 5.4, Y + 3.05, z, 0.05, 0.44, 0.44, 0xb0b4b3); }
    const white = 0xf5f3ed;
    sheet(S, [E0, Y, S0], [W0 - E0, 0, 0], [0, HIGH, 0], 60, 7, white, wall); sheet(S, [W0, Y, S0], [0, 0, -22.4], [0, HIGH, 0], 36, 7, white, wall);
    sheet(S, [E0, Y, -12.5], [0, 0, 12.5 - DOOR], [0, HIGH, 0], 18, 7, white, wall); sheet(S, [E0, Y, DOOR], [0, 0, S0 - DOOR], [0, HIGH, 0], 14, 7, white, wall); sheet(S, [E0, Y + 2.5, -DOOR], [0, 0, DOOR * 2], [0, HIGH - 2.5, 0], 4, 2, white, wall);
    { // The wall on the street with its windows, following the front of the house.
      const at = (x: number, y: number, d = 0): V3 => [x, Y + y, north(x) - d], face = (x0: number, x1: number, y0: number, y1: number) => { const a = at(x0, y0), b = at(x1, y0); sheet(S, a, [b[0] - a[0], 0, b[2] - a[2]], [0, y1 - y0, 0], max(1, Math.round((x1 - x0) / 0.7)), max(1, Math.round((y1 - y0) / 0.6)), white, wall); };
      const cuts = WINDOWS; let x = W0; for (const [p, q] of [...cuts, [E0, E0]] as P2[]) { if (p > x) face(x, p, 0, HIGH); x = max(x, q); }
      for (const [p, q] of cuts) {
        face(p, q, 0, SILL); face(p, q, HEAD, HIGH); const D = 0.4;
        S.quad(at(p, SILL), at(q, SILL), at(q, SILL, D), at(p, SILL, D), 0xfaf8f2); S.quad(at(p, HEAD, D), at(q, HEAD, D), at(q, HEAD), at(p, HEAD), 0xd9d6cd); S.quad(at(p, SILL, D), at(p, SILL), at(p, HEAD), at(p, HEAD, D), 0xe2dfd6); S.quad(at(q, SILL), at(q, SILL, D), at(q, HEAD, D), at(q, HEAD), 0xe2dfd6);
        // Two or three wide panes between two narrow ones, in white wood, and a radiator below.
        const a = 0.72 / (q - p), n = q - p > 5.2 ? 3 : 2;
        for (const f of [0, a, ...Array.from({ length: n - 1 }, (_, i) => a + ((1 - 2 * a) * (i + 1)) / n), 1 - a, 1]) S.box(mix(p + 0.04, q - 0.04, f), Y + (SILL + HEAD) / 2, north(mix(p, q, f)) - D + 0.05, 0.07, HEAD - SILL, 0.07, 0xf4f1e9); for (const y of [SILL + 0.03, mix(SILL, HEAD, 0.54), HEAD - 0.03]) S.beam(at(p, y, D - 0.05), at(q, y, D - 0.05), 0.06, 0xf4f1e9);
        const m = (p + q) / 2; for (let i = 0; i < 13; i++) S.box(m - 0.78 + i * 0.13, Y + 0.33, north(m) + 0.13, 0.075, 0.5, 0.15, 0xe9e5da, 0, 'b'); S.box(m, Y + 0.62, north(m) + 0.13, 1.7, 0.05, 0.13, 0xe9e5da); S.box(m, Y + 0.12, north(m) + 0.13, 1.7, 0.05, 0.12, 0xe9e5da);
      }
      BB.block([[W0, north(W0)], [E0, north(E0)], [E0, north(E0) - 0.3], [W0, north(W0) - 0.3]], Y - 0.2, Y + HIGH + 0.4);
    }
    // ---- walls between the rows, iron posts, lamps ----
    for (const [x0, x1, z] of SCREENS) {
      const n = Math.round((x1 - x0) / 0.5); sheet(S, [x1, Y, z - T2], [x0 - x1, 0, 0], [0, TALL, 0], n, 6, white, wall); sheet(S, [x0, Y, z + T2], [x1 - x0, 0, 0], [0, TALL, 0], n, 6, white, wall);
      S.box((x0 + x1) / 2, Y + TALL + 0.005, z, x1 - x0, 0.01, THICK, 0xe9e6dd); for (const x of [x0, x1]) S.box(x, Y + TALL / 2, z, 0.012, TALL, THICK, 0xe2dfd6); BB.block([[x0, z - T2], [x1, z - T2], [x1, z + T2], [x0, z + T2]], Y - 0.1, Y + TALL);
    }
    for (const x of [4.55, -7.5]) for (const z of [-3.9, 2.9]) { S.cyl(x, z, Y, Y + HIGH, 0.1, 0.09, 12, 0xe4e1d7, 0, false); S.cyl(x, z, Y, Y + 0.16, 0.17, 0.13, 12, 0xd2cec3); S.cyl(x, z, Y + HIGH - 0.4, Y + HIGH - 0.26, 0.1, 0.19, 12, 0xe4e1d7); BB.post(x, z, 0.13, Y, Y + HIGH); }
    for (const z of LAMP_ROWS) {
      S.box(-1, Y + 3.18, z, 36, 0.04, 0.05, 0x2b2d30); for (let i = 0; i < 9; i++) { const x = -17 + i * 4, s = z === 8.4 || z === -5.6 || z === 1.6 ? 1 : -1; S.tube([[x, Y + 3.14, z], [x, Y + 2.98, z + s * 0.12]], [0.06, 0.075], 8, 0x2b2d30); S.ball(x, Y + 2.965, z + s * 0.13, 0.06, 0.045, 0.06, 6, 0xfff4dc, P.LENS); }
      for (let i = 0; i < 6; i++) S.box(-16 + i * 6, Y + 3.24, z + 0.1, 1.2, 0.05, 0.05, 0x7a4bff, P.BLACK);
    }
    // Stars on the ceiling that nobody sees by day.
    for (let i = 0; i < 150; i++) { const x = W0 + 0.6 + rnd() * 36.8, z = -11.6 + rnd() * 21, r = 0.012 + rnd() ** 3 * 0.035; if (Math.abs(((x - W0) % 2.4) - 1.2) < 0.2) continue; S.quad([x - r, Y + HIGH - 0.006, z], [x, Y + HIGH - 0.006, z - r], [x + r, Y + HIGH - 0.006, z], [x, Y + HIGH - 0.006, z + r], 0xe3e0ce, P.GLOW); }
    BB.block([[W0 - 0.3, -13], [W0, -13], [W0, S0 + 0.3], [W0 - 0.3, S0 + 0.3]], Y - 0.2, Y + HIGH + 0.4); BB.block([[W0, S0], [E0 + 0.2, S0], [E0 + 0.2, S0 + 0.3], [W0, S0 + 0.3]], Y - 0.2, Y + HIGH + 0.4);
    for (const s of [-1, 1]) { const z1 = s < 0 ? -12.8 : S0; BB.block([[E0, s * DOOR], [E0 + 0.2, s * DOOR], [E0 + 0.2, z1], [E0, z1]], Y - 0.2, Y + HIGH + 0.4); BB.block([[E0, s * 1.3], [DEEP, s * 1.3], [DEEP, s * 1.6], [E0, s * 1.6]], Y - 0.2, Y + HIGH + 0.4); }
    BB.block([[DEEP - 0.05, -1.6], [DEEP + 0.3, -1.6], [DEEP + 0.3, 1.6], [DEEP - 0.05, 1.6]], Y - 0.2, Y + HIGH + 0.4);

    // ---- the lanes ----
    for (const h of ART) {
      const L = LOOK[h.id]; course.base[h.id] = base; felt(S, BB, h, base, HOUSE, (k) => L.felt[k] ?? L.felt[0]); S.at(h.x - HOUSE.x, base, h.z - HOUSE.z, h.a);
      for (const k of h.kerbs) rim(S, h, k, L.line, LIFT);
      if (h.id !== 18 && h.id !== 15) arrows(S, h, () => L.arrow, 0.02, P.FAINT); S.box(-0.02, h.h(0, 0, 0)! + 0.004, 0, 0.42, 0.012, 0.5, L.mat, M.FABRIC, 'b'); cup(S, h);
    }
    S.at(0, 0, 0);
    const on = (id: number) => { const h = ART[id - 11]; S.at(h.x - HOUSE.x, base, h.z - HOUSE.z, h.a); return h; }, local = (id: number, x: number, z: number): P2 => { const h = ART[id - 11], c = cos(h.a), s = sin(h.a); return [h.x - HOUSE.x + x * c + z * s, h.z - HOUSE.z - x * s + z * c]; };
    const solid = { block: (id: number, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => BB.block(([[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as P2[]).map(([x, z]) => local(id, x, z)), base + y0, base + y1), post: (id: number, x: number, z: number, r: number, h: number) => { const [X, Z] = local(id, x, z); BB.post(X, Z, r, base - 0.1, base + h); } };
    on(12); bird(S, solid); on(13); gates(S, solid); on(14); diner(S, solid, art, local, base); on(15); fork(S, art, local, base, solid); on(16); sunday(S, solid, rnd); on(17); mobile(S, HIGH - LIFT); on(18); lake(S, solid); on(19); shop(S, solid, art, local, base, rnd); S.at(0, 0, 0);

    // ---- pictures and their cards ----
    const card = (title: string, text: string) => art.art(0.5, 0.215, 290, label(title, text));
    for (const [k, x, y, z, a, title, text] of SHOW) {
      const q = PIECES[k], s = art.art(q.w, q.h, q.px, q.day, q.ink), d = a === N_ ? -1 : 1, t = k === 'tiny' ? 0.012 : 0.05, out = z + d * 0.045;
      if ('frame' in q) { const c = q.frame; S.box(x, Y + y + q.h / 2 + t / 2, z + d * 0.025, q.w + t * 2, t, 0.05, c); S.box(x, Y + y - q.h / 2 - t / 2, z + d * 0.025, q.w + t * 2, t, 0.05, c); for (const e of [-1, 1]) S.box(x + e * (q.w / 2 + t / 2), Y + y, z + d * 0.025, t, q.h, 0.05, c); S.box(x, Y + y, z + d * 0.018, q.w, q.h, 0.036, c, 0, 'k'); }
      art.hang(s, x, Y + y, out, a); art.hang(card(title, text), x - d * (q.w / 2 + 0.42) * (k === 'drips' ? -1 : 1), Y + 1.18, z + d * 0.008, a);
    }
    // The wall at the elevator, and the things that are not art.
    const say = (w: number, h: number, t: string, c: string, dark: string, weight = 800) => art.art(w, h, 120, written(t, c, weight), written(t, dark, weight));
    art.hang(say(7.4, 0.85, 'NINE BY NINE ARTISTS', '#17181a', '#ff8a3c'), E0 - 0.01, Y + 2.05, -6.4, PI); art.hang(say(6.2, 0.24, 'They were asked for one hole each. Par 24.', '#3b3d40', '#ffd9a8', 550), E0 - 0.01, Y + 1.42, -6.4, PI);
    art.hang(say(4.6, 0.34, 'EXIT THROUGH THE GIFT SHOP', '#c4202c', '#ff5fa8'), E0 - 0.01, Y + 2.62, 5.2, PI);
    const exit = [E0 - 0.16, Y + 1.0, 8.9] as const; S.cyl(exit[0], exit[2], Y + 0.62, Y + 1.12, 0.085, 0.085, 10, 0xc4202c); S.cyl(exit[0], exit[2], Y + 1.12, Y + 1.2, 0.05, 0.03, 8, 0x26282b); S.box(exit[0] - 0.02, Y + 1.22, exit[2], 0.12, 0.03, 0.04, 0x26282b); art.hang(card('Fire extinguisher', 'Not part of the exhibition.'), E0 - 0.01, Y + 1.5, exit[2], PI);
    art.hang(card('North Avenue', 'Changes every day.'), 3.91, Y + 1.5, north(3.91) + 0.01, S_); art.hang(card('Radiator', 'Heat, 1913. On loan from the basement.'), -13.05, Y + 0.6, north(-13.05) + 0.01, S_);
    // Two benches, and what shows after dark on the empty walls and the floor.
    for (const [x, z] of [[-1.5, -10], [10.9, -10.3], [-13.3, -10]]) { S.box(x, Y + 0.41, z, 1.9, 0.1, 0.5, 0x2b2927, M.FABRIC); for (const e of [-0.75, 0.75]) S.box(x + e, Y + 0.18, z, 0.06, 0.36, 0.44, 0x8d9396); BB.block([[x - 0.95, z - 0.25], [x + 0.95, z - 0.25], [x + 0.95, z + 0.25], [x - 0.95, z + 0.25]], Y, Y + 0.46); }
    art.hang(art.art(13.5, 2.2, 66, null, HIDDEN.sky), 9.6, Y + 1.72, S0 - 0.01, N_); art.hang(art.art(7.6, 2.5, 62, null, HIDDEN.moon), W0 + 0.01, Y + 1.65, 5.2, E_); art.hang(art.art(6.4, 2.5, 62, null, HIDDEN.sky), W0 + 0.01, Y + 1.65, -4.2, E_);
    { const s = art.art(0.13, 0.32, 180, null, HIDDEN.foot); for (let i = 0; i < 19; i++) { const k = i / 18, x = mix(17.2, 16.7, k) + 0.5 * sin(k * 3), z = mix(-0.2, -6.4, k), e = i % 2 ? 0.13 : -0.13; art.lay(s, x + e, Y + 0.012, z, PI / 2); } }
    // Putters in an umbrella stand.
    { const [x, z] = [16.7, 3.05]; S.cyl(x, z, Y, Y + 0.55, 0.17, 0.2, 14, 0x17181a, 0, false); S.cyl(x, z, Y + 0.02, Y + 0.1, 0.165, 0.17, 12, 0x3a3d40); for (let i = 0; i < 5; i++) { const a = i * 1.26, dx = cos(a), dz = sin(a); S.beam([x + dx * 0.06, Y + 0.08, z + dz * 0.06], [x + dx * 0.19, Y + 0.95, z + dz * 0.19], 0.013, 0xb9bec2); S.box(x + dx * 0.2, Y + 0.96, z + dz * 0.2, 0.12, 0.028, 0.03, [0x8a9094, 0xc4202c][i % 2]); } BB.post(x, z, 0.2, Y, Y + 0.7); }
    // The frame of the elevator.
    for (const s of [-1, 1]) S.box(E0 - 0.03, Y + 1.25, s * (DOOR + 0.09), 0.1, 2.5, 0.18, 0x3f5a4b, 0, 'b'); S.box(E0 - 0.03, Y + 2.6, 0, 0.1, 0.2, DOOR * 2 + 0.36, 0x3f5a4b); art.hang(art.art(1.5, 0.15, 150, written('FREIGHT  3  PEOPLE', '#f4ead0'), written('FREIGHT  3  PEOPLE', '#54f0c0')), E0 - 0.085, Y + 2.6, 0, PI);

    // ---- signs at the tees ----
    const stand = (h: Hole): P2 => [1.45, h.hw + 0.5], stars = tees(signs, S, ART, HOUSE, () => Y, (h) => R.star(h), { paper: '#fbfaf5', ink: '#17181a', band: '#17181a', post: 0x2a2c2f }, stand);
    ART.forEach((h, i) => { const s = signs.draw(1.02, 0.25, (c, w, hh) => { c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, hh); JOKES[i].forEach((t, k, l) => letters(c, t, w / 2, hh * (l.length > 1 ? 0.3 + k * 0.42 : 0.5), w * 0.93, hh * (l.length > 1 ? 0.36 : 0.42), '#3b3d40', 600)); }), [px, pz] = stand(h), [X, Z] = local(h.id, px, pz), a = h.a + PI - 0.12, up = base + h.h(0, 0, 0)! + 0.9 - 0.48; S.at(X, up, Z, a); S.box(0.02, 0, 0, 0.045, 0.28, 1.05, 0x2a2c2f); signs.put(s, X + cos(a) * 0.052, up, Z - sin(a) * 0.052, a); });
    S.at(0, 0, 0);

    const body = new THREE.Mesh(geometry(S.done()), ARTY), sign = signs.mesh(0.3, true), pictures = art.mesh(), cloth = flags(ART, HOUSE, 0xff4b36, 0xf7f3e6, { material: ARTY, code: P.GLOW });
    body.name = 'flatiron-room'; pictures.name = 'flatiron-art'; stars(sign); cloth.castShadow = false;
    room.y0 = car.y0 = Y - 0.15; room.y1 = car.y1 = Y + HIGH + 0.15;
    const day = new THREE.Color(), dark = new THREE.Color(), c0 = 0xfff6ea, c1 = 0x5a3cff;
    return BB.built({
      extra: [body, sign, pictures, cloth], rooms: [room, car],
      update: (dt) => {
        const n = U.uNight.value, k = BLACK.value = clamp((n - 0.3) / 0.35), T = course.clock; for (const h of ART) T[h.id] += dt;
        day.setHex(c0); dark.setHex(c1); room.color = day.lerp(dark, k).getHex(); room.level = mix(1.22, 0.56, k); outside(false);
        for (let i = 0; i < 4; i++) { const v = DIALS.uTubes.value.getComponent(i), w = lit(i >> 1, T[13]) === (i % 2 ? 1 : -1) ? 1 : 0; DIALS.uTubes.value.setComponent(i, v + (w - v) * lag(30, dt)); if (w && v < 0.2 && g.act && hypot(Q.x - ART[2].x + 4, Q.z - ART[2].z) < 9) audio.tone(118, 0.012, 0.09, 'square'); }
        DIALS.uPlates.value.set(plateAt(0, T[17]), plateAt(1, T[17])); DIALS.uWave.value = T[18];
      },
      dispose: () => { for (const h of ART) { delete course.base[h.id]; course.star.delete(h.id); course.flag.delete(h.id); } (pictures.userData.ink as THREE.Texture).dispose(); cloth.dispose(); },
    });
  }
}
/** The line under each name, for whoever reads signs. */
const JOKES = [['Felt, doubt.'], ['Steel, paint, four legs.', 'The artist was asked about it.'], ['Neon, two opinions.'], ['Glass, coffee.', 'The kitchen is the way out.'], ['The faces are at lunch.'], ['Do not connect them.'], ['It was here first.'], ['Not to scale.'], ['Everything ends here.']];
