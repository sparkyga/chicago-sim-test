import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { ANKLE, type Pose } from '../../game/avatar';
import { M, PROP } from '../../game/art';
import type { Game } from '../../game/game';
import { EYE } from '../../player/player';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { MILKING } from './barns';
import { gate } from './gates';
import type { Kit } from './kit';
import { PENS, type PenId } from './pens';
import { Yard, type P2 } from './life';
import type { Zone } from './zones';

const PAINT = 0xe9e2d2;

/** Gate standing open: a leaf swung to one side of the gap. */
function leaf(k: Kit, x: number, z: number, dx: number, dz: number, w: number, h: number) {
  const l = Math.hypot(dx, dz), ex = x + (dx / l) * w, ez = z + (dz / l) * w, a = (t: number) => k.p(x, k.y(x, z) + t, z), b = (t: number) => k.p(ex, k.y(ex, ez) + t, ez);
  for (const t of [0.3, 0.62, 0.94]) k.S.beam(a(h * t), b(h * t), 0.075, PAINT, M.BOARDS);
  k.S.beam(b(0.12), b(h), 0.09, PAINT, M.BOARDS); k.S.beam(a(h * 0.3), b(h * 0.94), 0.06, PAINT, M.BOARDS);
  k.B.fence(x - k.x0, z - k.z0, ex - k.x0, ez - k.z0, k.y(x, z) - 0.2, k.y(x, z) + h);
}

/** Box of water to drink from. */
function trough(k: Kit, x: number, z: number, a: number, l = 1.8, fill = 0x6fa7ad, code: number = M.POOL) {
  const y = k.y(x, z), S = k.S, X = x - k.x0, Z = z - k.z0, c = Math.cos(a), s = Math.sin(a);
  S.at(X, y, Z, a); S.box(0, 0.24, 0, l, 0.56, 0.62, 0x8a8f8c, M.BOARDS); S.quad([-l / 2 + 0.06, 0.525, 0.25], [l / 2 - 0.06, 0.525, 0.25], [l / 2 - 0.06, 0.525, -0.25], [-l / 2 + 0.06, 0.525, -0.25], fill, code); S.at(0, 0, 0, 0);
  const q = (u: number, v: number): P2 => [X + u * c + v * s, Z - u * s + v * c];
  k.B.block([q(-l / 2, -0.31), q(l / 2, -0.31), q(l / 2, 0.31), q(-l / 2, 0.31)], y - 0.2, y + 0.55);
  return { x, z, r: l / 2 };
}

/** Pens you can walk into, and a cow to milk. */
export function farm(z: Zone) {
  const k = z.kit, pen = (id: PenId, gate: [number, number, number], h: number) => { for (const l of PENS[id].fence as P2[][]) k.fence(l, { style: 'wood', color: PAINT, h, gates: [gate] }); return PENS[id].fence as P2[][]; };
  const open = (id: PenId, g: [number, number, number]) => { const y = z.yard(id); y.avoid.push({ x: g[0], z: g[1], r: 1.7 }); return y; };

  const cg: [number, number, number] = [1369.85, 279.05, 1], cl = pen('cow', cg, 1.35), cow = open('cow', cg);
  leaf(k, 1370.5, 279.8, 0.85, -0.5, 1.9, 1.35); k.patch(1370.6, 278.4, 2.4, 1.8, 0xa98f68, 0.6); k.patch(1376, 263, 4, 3, 0xa98f68); k.patch(1379, 287, 3, 3.4, 0xa98f68);
  cow.avoid.push(k.rack(1376.4, 262, 1.2), k.rack(1379, 287.6, 1.2), trough(k, 1377.6, 247.4, 0.4), trough(k, 1384.4, 293.6, -1.1), { x: 1371, z: 278.6, r: 1.6 });
  k.board(1367.7, 277.9, -0.75, 0.66, 'cow');
  z.meet(cow, { cow: 2 }, cl, [1367, 281, 0.9], { open: true });

  const gg: [number, number, number] = [1342.3, 265.3, 0.85], gl = pen('goat', gg, 1.15), goat = open('goat', gg);
  leaf(k, 1343.15, 265.35, 0.25, -1, 1.6, 1.15); k.patch(1342.6, 262.4, 2.6, 3, 0xa98f68);
  goat.avoid.push(k.rock(1341.6, 255.4, 1.3, 1, 0.7, { color: 0xa39a8b }), k.rock(1343, 254.4, 0.9, 0.8, 1.1, { color: 0xa39a8b }), trough(k, 1345.8, 259.6, 1.55, 1.3), { x: 1343.4, z: 264.6, r: 0.9 });
  k.log(1340, 259.4, 1341.6, 258.2, 0.2); goat.avoid.push({ x: 1340.8, z: 258.8, r: 1.1 });
  k.board(1346, 266.3, 0.3, 1, 'goat');
  z.meet(goat, { goat: 4 }, gl, [1342.3, 267.4, 0], { open: true });

  const pg: [number, number, number] = [1378.8, 316.15, 0.95], pl = pen('pig', pg, 1.1), pig = open('pig', pg);
  leaf(k, 1379.25, 316.98, 0.9, -0.42, 1.8, 1.1); k.patch(1389, 317, 5, 3.4, 0x6f5438, 0.3); k.patch(1386.6, 306, 2.6, 3, 0x6f5438); k.patch(1380.4, 315.4, 2, 1.6, 0x8d7353);
  pig.avoid.push(trough(k, 1384.4, 322.6, 0.02, 2), trough(k, 1391.6, 308.4, 1.05, 1.6, 0xb79b5e, M.FABRIC), k.hut(1396.4, 319.4, Math.PI, 2.6, 2.4, 1.5, RED, 0x5d5a58), { x: 1380.4, z: 316.2, r: 1.2 });
  k.board(1376.9, 313.6, -0.88, 0.47, 'pig');
  z.meet(pig, { pig: 3 }, pl, [1376.4, 317.4, -1.1], { open: true });

  const yg: [number, number, number] = [1377.75, 352.25, 1], yl = pen('pony', yg, 1.35), pony = open('pony', yg);
  leaf(k, 1377.25, 353.1, 0.9, 0.5, 1.9, 1.35); k.patch(1390, 356, 5, 3.4, 0xa98f68); k.patch(1379.6, 353, 2, 1.8, 0xa98f68);
  pony.avoid.push(k.rack(1390, 356, 1.15), trough(k, 1399.6, 354, 1.5), k.hut(1397.2, 367.6, 2.6, 3.4, 2.8, 2.4, RED, 0x5d5a58), { x: 1378.4, z: 353.8, r: 1.4 });
  k.board(1375.4, 354.9, -0.97, -0.2, 'pony');
  z.meet(pony, { pony: 2 }, yl, [1375.6, 351.4, -1.2], { open: true });

  // Hens: wire up to the hip, a coop on legs with a ladder.
  const hg: [number, number, number] = [1337.25, 305.75, 0.8], hl = PENS.chicken.fence as P2[][], hen = open('chicken', hg);
  hen.avoid[hen.avoid.length - 1].r = 0.9;
  for (const l of hl) k.fence(l, { style: 'low', h: 1.15, gates: [hg] });
  leaf(k, 1337.27, 306.55, -1, 0.12, 1.5, 1.1); k.patch(1332, 306, 4.4, 2.2, 0xb09769);
  hen.avoid.push(coop(k, 1325.7, 304.6), trough(k, 1331.6, 308.6, 0.02, 1, 0xd9bf6a, M.FABRIC), { x: 1336.4, z: 306.7, r: 0.7 });
  k.board(1338.2, 303.5, 1, 0, 'chicken');
  z.meet(hen, { chicken: 8 }, hl, [1339.4, 305.8, Math.PI / 2], { open: true });

  gate(k, 1322.6, 264.3, -0.85, -0.527, 2.3, 'farm', [0.27, 0.73], 0);

  // The one who waits to be milked, in the dairy barn.
  const stall = new Yard(MILKING.stall, () => MILKING.floor);
  const m = z.meet(stall, {}, [], [MILKING.stool[0], MILKING.stool[1] + 2, 0], { open: true });
  z.extra(m, 'cow', 0, MILKING.cow, MILKING.turn, { roam: 0, tied: true, bold: 0, acts: [['stand', 3, 4, 9], ['browse', 3, 6, 14]] }, 1, stall);
  const act = new Milking(z.g);
  z.each.push(() => { if (!m.animals.some((a) => a.away)) act.offer(); }); // at night she has company
  z.off.push(() => act.leave());
}
const RED = 0xa03c2e;

/** Hen house on legs. */
function coop(k: Kit, x: number, z: number) {
  const y = k.y(x, z), S = k.S;
  S.at(x - k.x0, y, z - k.z0, 0);
  for (const u of [-0.75, 0.75]) for (const v of [-0.55, 0.55]) S.box(u, 0.28, v, 0.1, 0.8, 0.1, 0x7b5a3a, M.BOARDS, 'tb');
  S.box(0, 1.1, 0, 1.7, 0.95, 1.3, RED, M.BOARDS); S.box(0.86, 1.02, 0.15, 0.02, 0.42, 0.36, 0x241d18); S.box(0.87, 1.02, 0.36, 0.03, 0.5, 0.06, 0xefe9dc); S.box(0.87, 1.02, -0.06, 0.03, 0.5, 0.06, 0xefe9dc); S.box(0.87, 1.26, 0.15, 0.03, 0.06, 0.48, 0xefe9dc);
  for (const s of [-1, 1]) { const e = [[-1, 1.5, s * 0.86], [1, 1.5, s * 0.86], [1, 2.05, 0], [-1, 2.05, 0]]; if (s > 0) S.quad(e[0], e[1], e[2], e[3], 0x5d5a58, M.SHINGLE, true); else S.quad(e[1], e[0], e[3], e[2], 0x5d5a58, M.SHINGLE, true); }
  for (const u of [-0.85, 0.85]) S.quad([u, 1.57, 0.65], [u, 1.57, -0.65], [u, 2.0, 0], [u, 2.0, 0], RED, M.BOARDS, true);
  S.beam([0.9, 0.8, 0.15], [1.9, 0.02, 0.15], 0.05, 0x7b5a3a); S.quad([0.88, 0.82, 0.33], [1.9, 0.03, 0.33], [1.9, 0.03, -0.03], [0.88, 0.82, -0.03], 0x9d7a52, M.BOARDS, true);
  S.at(0, 0, 0, 0);
  k.B.block([[-0.85, -0.65], [0.85, -0.65], [0.85, 0.65], [-0.85, 0.65]].map(([u, v]) => [x - k.x0 + u, z - k.z0 + v]), y - 0.2, y + 1.6);
  return { x: x + 0.4, z, r: 1.7 };
}

/** One full pail, squeezed left and right in turn. */
class Milking {
  private on = false;
  private full = 0; private last = 0; private pull: [number, number] = [0, 0]; private rest = 0; private jet = 0;
  private things: THREE.Group | null = null; private milk!: THREE.Mesh; private spurt!: THREE.Mesh;
  constructor(private g: Game) {}

  offer() {
    const { g } = this, [x, z] = MILKING.stool, P = g.player, d = Math.hypot(P.x - x, P.z - z);
    if (g.act || !g.garage.walking || d > 2 || Math.abs(P.y - MILKING.floor) > 1) return;
    g.prompts.offer({ label: 'Milk the cow', dist: d * 0.4, act: () => this.start() });
  }

  private start() {
    const { g } = this, P = g.player, [x, z] = MILKING.stool, F = MILKING.floor;
    this.on = true; this.full = 0; this.last = 0; this.rest = 0; this.pull = [0, 0]; this.jet = 0;
    P.x = x; P.z = z; P.y = F; P.vx = P.vy = P.vz = 0; P.yaw = MILKING.yaw; P.pitch = -0.4; P.eyeY = F + 1.1;
    this.things = this.build();
    g.stage.scene.add(this.things);
    audio.play('mount', 0.6);
    g.act = { title: 'Milking', note: 'Left, right, left, right', keys: [key('KeyA', 'A', 'Left hand'), key('KeyD', 'D', 'Right hand'), key('KeyE', 'E', 'Stand up')], update: (dt) => this.update(dt), view: (_dt, cam) => this.view(cam), pose: (dt) => this.sit(dt), cancel: () => this.clear() };
  }

  private build() {
    const G = new THREE.Group(), S = new Shape(), [x, z] = MILKING.pail, [u, v] = MILKING.stool, F = MILKING.floor;
    S.cyl(0, 0, F + 0.02, F + 0.3, 0.13, 0.17, 14, 0xb9bfc2, M.GLOSS, false); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832, b = ((i + 1) / 14) * 6.2832, p = (t: number, r: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r]; S.quad(p(a, 0.125, F + 0.03), p(b, 0.125, F + 0.03), p(b, 0.165, F + 0.3), p(a, 0.165, F + 0.3), 0x9aa1a5, M.GLOSS); }
    S.cyl(0, 0, F + 0.02, F + 0.03, 0.12, 0.12, 14, 0x8d9498);
    S.cyl(u - x, v - z, F + 0.3, F + 0.36, 0.17, 0.17, 12, 0x9d7a52, M.BOARDS); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; S.beam([u - x + Math.cos(a) * 0.1, F + 0.31, v - z + Math.sin(a) * 0.1], [u - x + Math.cos(a) * 0.17, F, v - z + Math.sin(a) * 0.17], 0.04, 0x7b5a3a); }
    const solid = new THREE.Mesh(geometry(S.done()), PROP), W = new Shape(), J = new Shape();
    W.cyl(0, 0, -0.01, 0, 0.13, 0.13, 14, 0xfbf8ee); this.milk = new THREE.Mesh(geometry(W.done()), PROP);
    J.cyl(0, 0, F + 0.1, F + 0.5, 0.009, 0.006, 5, 0xfbf8ee, 0, false); this.spurt = new THREE.Mesh(geometry(J.done()), PROP);
    solid.castShadow = true; this.spurt.visible = false;
    G.add(solid, this.milk, this.spurt); G.position.set(x, 0, z);
    return G;
  }

  /** From the side and a little behind, so the hands and the pail are both in the picture. */
  private view(cam: THREE.PerspectiveCamera) { const [x, z] = MILKING.stool, F = MILKING.floor; cam.position.set(x - 1.75, F + 1.35, z + 0.75); cam.lookAt(x + 0.15, F + 0.62, z - 0.55); return true; }

  private sit(dt: number) {
    const { avatar: A } = this.g, [x, z] = MILKING.stool, h = (i: number): [number, number, number] => [0.6, 0.56 - this.pull[i] * 0.09, i ? -0.09 : 0.09];
    const p: Pose = { hip: [0, 0.45, 0], lean: 0.42, look: -0.25, hands: [h(0), h(1)], bar: [[0, 1, 0], [0, 1, 0]], grip: [0.55 + 0.45 * this.pull[0], 0.55 + 0.45 * this.pull[1]], seat: true, feet: [[0.42, ANKLE, 0.27], [0.42, ANKLE, -0.27]], toe: [0, 0] };
    A.root.position.set(x, MILKING.floor, z); A.root.rotation.set(0, MILKING.yaw + Math.PI / 2, 0);
    A.update(dt, 'ride', 0, { pose: p });
  }

  private update(dt: number) {
    const { g } = this, F = MILKING.floor, r = g.input.move(false)[1], I = g.input, sides = [I.hit('KeyA') || I.hit('ArrowLeft') || r < -0.5 ? -1 : 0, I.hit('KeyD') || I.hit('ArrowRight') || r > 0.5 ? 1 : 0];
    this.pull = [this.pull[0] * Math.exp(-7 * dt), this.pull[1] * Math.exp(-7 * dt)];
    if ((this.jet -= dt) <= 0) this.spurt.visible = false;
    if (g.input.hit('KeyE')) { g.input.eat('KeyE'); this.stand(); return; }
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) this.stand(); return; }
    // A press counts even when it was shorter than a frame, and both hands may come within one.
    if (sides[0] === this.last) sides.reverse();
    for (const side of sides) if (side && side !== this.last && this.full < 1) {
      this.last = side; this.pull[side > 0 ? 0 : 1] = 1; this.jet = 0.14; this.full = Math.min(1, this.full + 1 / 16);
      this.spurt.visible = true; this.spurt.position.set(side * 0.06, 0, 0);
      audio.hiss(1500 + this.full * 900, 2.4, 0.16, 0.13, 0, 0.01, 'bandpass', 700 + this.full * 500); if (this.full < 0.3) audio.tone(900 + Math.random() * 120, 0.03, 0.12, 'triangle');
      g.act!.note = `Pail ${Math.round(this.full * 100)}% full`;
      if (this.full >= 1) this.done();
    }
    this.milk.visible = this.full > 0.03; this.milk.position.y = F + 0.04 + this.full * 0.24; this.milk.scale.set(0.94 + this.full * 0.24, 1, 0.94 + this.full * 0.24);
  }

  private done() {
    const { g } = this, c = g.store.data.counts;
    this.rest = 1.6;
    audio.play('ching', 0.7);
    g.act!.note = 'A full pail';
    g.hud.say('A full pail. The cow has seen better.', 3.5);
    if (!c['zoo:milk']) { c['zoo:milk'] = 1; g.store.touch(); g.progress.gain(15, 'Milked a cow'); }
  }

  private clear() { if (!this.on) return; this.on = false; if (this.things) { this.g.stage.scene.remove(this.things); this.things.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.things = null; } }
  leave() { if (this.on) { this.g.act = null; this.clear(); } }

  private stand() { const P = this.g.player, [x, z] = MILKING.stool; this.leave(); P.x = x - 1.1; P.z = z + 0.15; P.y = MILKING.floor; P.eyeY = P.y + EYE; P.pitch = -0.1; P.grounded = true; this.g.rig.cut(); }
}
