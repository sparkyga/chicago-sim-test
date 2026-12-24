import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Motion } from '../../anim/clips';
import { Body } from '../../anim/rig';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { inRing } from '../../world/collision';
import { iceAt, onIce, OVER, SHEETS, sweep } from '../ice';
import { behead, eyes } from './acting';
import { act, AT, row } from './keys';
import type { Water } from './kinds';
import { auger } from './moves';

/** What stands on the ice of Diversey Harbor in winter: steps down from the wall, three holes that are open to everybody, a red shelter with somebody in it. And holes of one's own. */

/** A hole in the ice, and which way whoever sits at it looks. */
export interface Lair { x: number; z: number; /** Top of the ice. */ y: number; yaw: number; /** Metres of water below. */ deep: number; water: Water; own?: boolean }
/** From the feet of whoever sits to the middle of the hole. */
export const REACH = 0.62;
const { sin, cos, hypot, PI, max, min, abs, random } = Math, clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));

/** They look over their hole toward the open end of the slip. */
const OPEN: [number, number, number][] = [[1296.5, -1070.5, 0.35], [1308.5, -1074.5, 0.1], [1321, -1081.5, 0.6]];
const SHELTER = { x: 1302.4, z: -1077.6, a: 2.2 }, STEPS = { x: 1279.35, z: -1061.75, a: 0.381 };
const WAYS: Record<string, { water: Water; deep: number }> = { harbor: { water: 'harbor', deep: 4.6 }, northpond: { water: 'pond', deep: 2.6 } };
const MINE = 3, APART = 3.2, LAMP = [-0.16, -0.5];
/** Light of the lantern beside a hole. */
const glow = (h: Pick<Lair, 'x' | 'z' | 'y' | 'yaw'>): Room => { const c = cos(h.yaw + PI / 2), s = sin(h.yaw + PI / 2); return { x: h.x + LAMP[0] * c + LAMP[1] * s, z: h.z - LAMP[0] * s + LAMP[1] * c, a: 0, hx: 3.4, hz: 3.4, y0: h.y - 0.8, y1: h.y + 2.7, color: 0xffb765, level: 0, keep: 1, soft: 3 }; };

/** The black hole with its rim of slush, the bucket one sits on, and the sounder with its lit window. Local +x is where the sitter looks, the origin is the hole. */
function furnish(own: boolean) {
  const S = new Shape(), rnd = (i: number) => { const v = Math.sin(i * 127.1 + (own ? 3 : 0)) * 43758.5; return v - Math.floor(v); };
  S.cyl(0, 0, 0.004, 0.006, 0.155, 0.155, 20, 0x060d12, M.GLOSS); // water, a hand below the edge as far as one can tell
  S.tube(Array.from({ length: 17 }, (_, i) => [cos(i * 0.3927) * 0.17, 0.008, sin(i * 0.3927) * 0.17]), Array(17).fill(0.018), 5, 0xb9cbd4, 0, false);
  for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 0.2 + rnd(i + 40) * 0.24, q = 0.018 + rnd(i + 80) * 0.03; S.ball(cos(a) * r, 0.006, sin(a) * r, q, q * 0.55, q * 0.9, 5, i % 3 ? 0xdfe8ee : 0xa9c0cc); }
  const b = -REACH - 0.09; // the bucket: white with a red lid, or a blue one of one's own
  S.cyl(b, 0, 0, 0.35, 0.125, 0.15, 14, own ? 0x3f6fa0 : 0xf1efe8); S.cyl(b, 0, 0.35, 0.385, 0.157, 0.157, 14, own ? 0x2b4e73 : 0xc8372d);
  S.tube([[b, 0.3, 0.152], [b + 0.05, 0.17, 0.2], [b + 0.05, 0.17, 0.2]], [0.004, 0.004, 0.004], 4, 0x9aa0a4);
  S.at(0.12, 0, 0.42, 0.75); // the sounder
  S.box(0, 0.085, 0, 0.13, 0.17, 0.19, 0x20292f); S.box(-0.01, 0.185, 0, 0.09, 0.03, 0.16, 0x2f3b43); S.tube([[-0.066, 0.1, 0], [-0.074, 0.1, 0]], [0.066, 0.062], 18, 0xcfe3ea, M.GLOSS); S.tube([[-0.0745, 0.1, 0], [-0.076, 0.1, 0]], [0.05, 0.05], 18, 0xff9a3a, M.LAMP);
  S.tube([[0, 0.17, 0.04], [-0.06, 0.12, -0.12], [-0.16, 0.02, -0.3]], [0.005, 0.005, 0.005], 4, 0x101418);
  S.at(LAMP[0], 0, LAMP[1], 0); // a lantern
  S.cyl(0, 0, 0, 0.035, 0.062, 0.058, 12, 0x3a4045, M.GLOSS); S.cyl(0, 0, 0.035, 0.165, 0.044, 0.044, 12, 0xf5ae52, M.SIGN); S.cyl(0, 0, 0.165, 0.225, 0.062, 0.022, 12, 0x3a4045, M.GLOSS);
  for (let i = 0; i < 4; i++) S.tube([[cos(i * PI / 2) * 0.054, 0.03, sin(i * PI / 2) * 0.054], [cos(i * PI / 2) * 0.054, 0.17, sin(i * PI / 2) * 0.054]], [0.004, 0.004], 4, 0x3a4045); S.tube([[0, 0.22, -0.045], [0, 0.29, -0.03], [0, 0.29, 0.03], [0, 0.22, 0.045]], Array(4).fill(0.004), 4, 0x9aa0a4);
  S.at(0, 0, 0, 0);
  return S;
}

export class IceField {
  /** Every hole there is now: three open ones and one's own. */
  readonly holes: Lair[] = [];
  private mine: { h: Lair; m: THREE.Mesh; off: () => void }[] = [];
  private lamps = new Map<Lair, Room>();
  private swept: (() => void)[] = [];
  private boom = 8;

  /** `sit` begins to fish at a hole. */
  constructor(private g: Game, private sit: (h: Lair) => void) {
    g.sites.add({ id: 'icefield', x: 1302, z: -1071, r: 170, build: () => this.build() });
    onIce.push((s, there) => {
      if (s.id === 'harbor') g.sites.drop('icefield');
      if (!there) for (const q of [...this.mine]) if (inRing(s.ring, q.h.x, q.h.z)) this.fill(q);
      if (there) this.reopen(s.id);
    });
    g.each.push((dt) => this.each(dt));
  }

  /** The sheet somebody stands on, if it is one with water enough below. */
  private sheet(x: number, z: number) { return iceAt(x, z) === null ? null : SHEETS.find((s) => WAYS[s.id] && inRing(s.ring, x, z)) ?? null; }

  private each(dt: number) {
    const { g } = this, P = g.player;
    for (const l of this.lamps.values()) l.level = 0.5 * U.uNight.value * (1 + 0.04 * sin(performance.now() * 0.011 + l.x));
    const y = iceAt(P.x, P.z), on = y !== null && abs(P.y - y) < 0.4;
    // The ice talks: a boom from far away, and the chirp that runs along under it.
    if (on || (this.holes.length && hypot(P.x - 1302, P.z + 1071) < 60)) if ((this.boom -= dt) <= 0) { this.boom = 20 + 40 * random(); this.sing(); }
    if (!on || g.act || !g.garage.walking || !g.input.active || g.emote) return;
    let near: Lair | null = null, d = 1.7;
    for (const h of this.holes) { const q = hypot(h.x + sin(h.yaw) * 0.5 - P.x, h.z + cos(h.yaw) * 0.5 - P.z); if (q < d) { d = q; near = h; } }
    if (near) { const h = near; g.prompts.offer({ label: 'Sit down and fish', dist: d, act: () => this.sit(h) }); return; }
    if (hypot(P.vx, P.vz) < 0.4 && this.room(P.x, P.z, P.yaw)) g.prompts.offer({ label: 'Drill a hole', dist: 9, act: () => this.drill() });
  }
  private sing() {
    const near = 0.35 + 0.3 * random();
    audio.tone(58 + 20 * random(), 0.5 * near, 1.5, 'sine', 0, 0.02, 27); audio.hiss(110, 0.8, 0.35 * near, 0.9, 0, 0.01, 'lowpass', 60);
    if (random() < 0.7) for (const [at, k] of [[0.05, 1], [0.28, 0.45], [0.47, 0.2]] as const) audio.tone(2300 + 600 * random(), 0.055 * near * k, 0.32, 'sine', at, 0.002, 180);
  }

  /** Is there room for a hole in front of somebody? */
  private room(x: number, z: number, yaw: number): Lair | null {
    const hx = x - sin(yaw) * 0.55, hz = z - cos(yaw) * 0.55, s = this.sheet(hx, hz), y = iceAt(hx, hz);
    if (!s || y === null || this.holes.some((h) => hypot(h.x - hx, h.z - hz) < APART)) return null;
    for (let i = 0; i < 8; i++) { const u = hx + cos(i * 0.7854) * 2.2, w = hz + sin(i * 0.7854) * 2.2; if (!inRing(s.ring, u, w) || this.g.world.collision.blocked(u, w, y + 0.2, y + 1.4) || this.g.world.surface(u, w).water === false) return null; }
    return { x: hx, z: hz, y, yaw, ...WAYS[s.id], own: true };
  }

  // --------------------------------------------------------- one's own holes --
  /** Open a hole of one's own. Only the last three stay: the oldest one freezes over. */
  open(h: Lair) {
    this.place(h);
    while (this.mine.length > MINE) this.fill(this.mine[0]);
    this.keep();
  }
  private place(h: Lair) {
    const m = solid(furnish(true)), l = glow(h), off = sweep(h.x, h.z, 1.3, 0.16);
    m.position.set(h.x, h.y, h.z); m.rotation.y = h.yaw + PI / 2;
    this.g.stage.scene.add(m); this.holes.push(h); this.lamps.set(h, l); this.g.rooms.add(l);
    this.mine.push({ h, m, off: () => { off(); this.lamps.delete(h); this.g.rooms.remove(l); } });
  }
  private fill(q: { h: Lair; m: THREE.Mesh; off: () => void }) { q.off(); q.m.removeFromParent(); q.m.geometry.dispose(); this.mine.splice(this.mine.indexOf(q), 1); this.holes.splice(this.holes.indexOf(q.h), 1); this.keep(); }
  private keep() { this.g.store.data.fish.holes = this.mine.map(({ h }) => [Math.round(h.x * 100) / 100, Math.round(h.z * 100) / 100, Math.round(h.yaw * 100) / 100]); this.g.store.touch(); }
  /** Those of the last visit are still there, as long as it is cold. */
  private reopen(id: string) {
    const s = SHEETS.find((q) => q.id === id)!;
    for (const [x, z, yaw] of [...this.g.store.data.fish.holes]) { const y = inRing(s.ring, x, z) ? iceAt(x, z) : null; if (y === null || this.holes.some((h) => hypot(h.x - x, h.z - z) < 1)) continue; this.place({ x, z, y, yaw, ...WAYS[id], own: true }); }
  }

  /** Hold the button and lean on it. */
  private drill() {
    const { g } = this, P = g.player, h = this.room(P.x, P.z, P.yaw);
    if (!h || g.act) return;
    const A = g.avatar, b = new Body(), r = row(), S = new Shape(), TIME = 3.5;
    // A hand auger: crank on top, a red spiral, 86 cm high when it stands on the ice.
    S.tube([[0, 0.46, 0], [0, 0.8, 0]], [0.012, 0.012], 8, 0x59626a, M.GLOSS); S.tube([[0, 0.8, 0], [0.15, 0.8, 0], [0.15, 0.98, 0], [0, 0.98, 0], [0, 1.02, 0]], Array(5).fill(0.0115), 8, 0x59626a, M.GLOSS); S.ball(0, 1.035, 0, 0.035, 0.025, 0.035, 10, 0x1d2124); S.tube([[0.15, 0.83, 0], [0.15, 0.95, 0]], [0.019, 0.019], 9, 0x1d2124);
    S.tube([[0, 0, 0], [0, 0.46, 0]], [0.02, 0.02], 8, 0xd3372c); { const n = 46; for (let i = 0; i < n; i++) { const p = (k: number, q: number): number[] => { const a = (k / n) * 3.4 * 2 * PI; return [cos(a) * q, 0.01 + (k / n) * 0.44, sin(a) * q]; }; S.quad(p(i, 0.018), p(i + 1, 0.018), p(i + 1, 0.118), p(i, 0.118), 0xe0483a, M.GLOSS, true); } }
    const bit = solid(S), at = 0.4;
    let k = 0, turn = 0, speed = 0, sink = 0, noise = 0, seen = 0 /* 1 through the eyes, 2 from outside */, done = -1;
    const motion: Motion & { grips: [number, number] } = { length: 1, loop: false, grips: [0.95, 0.7], sample(_t, o) { o.hips.set(b.hips); o.q.set(b.q); } };
    P.vx = P.vz = 0; P.autoRun = false; A.ghost('none');
    A.root.add(bit);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a151b, transparent: true, opacity: 0 })); hole.position.set(h.x, h.y + 0.012, h.z); g.stage.scene.add(hole);
    const clean = () => { behead(A, false); bit.removeFromParent(); bit.geometry.dispose(); hole.removeFromParent(); hole.geometry.dispose(); hole.material.dispose(); };
    const face = h.yaw, eye = new THREE.Vector3(), now = new THREE.Vector3(), cf = cos(face + PI / 2), sf = sin(face + PI / 2);
    auger.at(auger.from, r); act(b, r); eyes(b, eye);
    g.act = {
      title: 'A hole of your own', note: 'Hold it down', why: 'The hole is not finished', easy: true, keys: [key('Space', 'Space', 'Drill'), key('KeyE', 'E', 'Leave it'), key('KeyV', 'V', 'View')],
      update: (dt) => {
        const I = g.input;
        if (I.hit('KeyE')) { I.eat('KeyE'); g.act = null; clean(); return; }
        const on = done < 0 && (I.held('Space') || (I.locked && I.held('Mouse0')));
        speed += ((on ? 1 : 0) - speed) * (1 - Math.exp(-7 * dt));
        turn += speed * 7.1 * dt; k = min(1, k + (speed * dt) / TIME);
        if ((noise -= dt * speed) <= 0 && speed > 0.2) { noise = 0.075; audio.hiss(1500 + 700 * sin(turn) + 300 * random(), 1.1, 0.12 + 0.05 * k, 0.075, 0, 0.01); audio.hiss(260, 0.7, 0.1, 0.06, 0, 0.01, 'lowpass'); if (random() < 0.5) { const a = random() * 6.28; g.fx.add(h.x + cos(a) * 0.13, h.y + 0.03, h.z + sin(a) * 0.13, cos(a) * 0.7, 0.5 + random() * 0.6, sin(a) * 0.7, 0.5, 0.05, 0xeaf3f7, 0.9, 0, 6); } }
        if (g.act) g.act.note = done >= 0 ? 'Through' : k < 0.04 ? 'Hold it down' : `${Math.round(k * 18)} of 18 inches`;
        if (done < 0 && k >= 1) { done = 0; audio.hiss(500, 0.7, 0.3, 0.5, 0, 0.04); audio.tone(140, 0.2, 0.25, 'sine', 0, 0.01, 70); g.fx.burst(h.x, h.y + 0.05, h.z, 16, 0.8, { color: 0xdfeaf0, life: 0.5, size: 0.06, up: 1.6, alpha: 0.9 }); }
        if (done >= 0 && (done += dt) > 0.75) { g.act = null; clean(); this.open(h); this.sit(h); }
      },
      view: (dt) => { // from the side, low enough to see the bit go in
        const first = g.store.data.camera.foot === 'first'; behead(A, first, P.yaw - face);
        if (seen !== (first ? 1 : 2)) { seen = first ? 1 : 2; P.pitch = first ? -1.12 : -0.3; P.yaw = first ? face : face + 0.85; g.rig.cut(); }
        if (first) { eye.lerp(eyes(b, now), 1 - Math.exp(-6 * dt)); g.rig.first(P.x + eye.x * cf + eye.z * sf, P.y + eye.y, P.z - eye.x * sf + eye.z * cf, P.yaw, P.pitch); return true; }
        g.rig.third(dt, P.x, P.y + 0.95, P.z, P.yaw, P.pitch, 2.9, 0); return true;
      },
      pose: (dt) => {
        const near = 1 - Math.exp(-9 * dt); P.x += (h.x + sin(face) * at - P.x) * near; P.z += (h.z + cos(face) * at - P.z) * near; // up to where the hands reach the crank
        const up = done < 0 ? 0 : clamp(done / 0.6); sink = 0.45 * k * (1 - up);
        auger.at(auger.from + (turn / (2 * PI)) * 0.88, r);
        for (const i of [AT.R, AT.L]) r[i + 1] -= sink;
        r[AT.hip + 1] -= sink * 0.42; r[AT.hl] += sink * 0.35; r[AT.cl] += sink * 0.55;
        act(b, r);
        A.root.visible = true; A.root.position.set(P.x, P.y, P.z); A.root.rotation.set(0, face + PI / 2, 0);
        A.update(dt, 'ride', 0, { motion: { motion, t: 0 } });
        bit.position.set(hypot(h.x - P.x, h.z - P.z), -sink + 0.02, 0); bit.rotation.y = -turn; hole.material.opacity = clamp(k * 5) * 0.9;
      },
      cancel: clean,
    };
    audio.hiss(400, 0.8, 0.2, 0.12);
  }

  // --------------------------------------------------------- what stands there --
  private build(): Built {
    const { g } = this, y = iceAt(1306, -1074);
    for (let i = this.holes.length - 1; i >= 0; i--) if (!this.holes[i].own) this.holes.splice(i, 1);
    if (y === null) return {};
    const root = new THREE.Group(), rooms: Room[] = [], solids = { prisms: [] as Builder['solids']['prisms'], segs: [] as Builder['solids']['segs'], posts: [] as Builder['solids']['posts'] };
    const join = (B: Builder) => { solids.prisms.push(...B.solids.prisms); solids.segs.push(...B.solids.segs); solids.posts.push(...B.solids.posts); };

    // Three open holes.
    for (const [x, z, yaw] of OPEN) {
      const m = solid(furnish(false)); m.position.set(x, y, z); m.rotation.y = yaw + PI / 2; root.add(m);
      const h: Lair = { x, z, y, yaw, ...WAYS.harbor }, l = glow(h);
      this.holes.push(h); this.swept.push(sweep(x, z, 1.4, 0.16)); this.lamps.set(h, l); rooms.push(l);
    }

    // Wooden steps down from the wall, with a rope to hold on to and a word of advice.
    const top = g.world.floor(STEPS.x, STEPS.z, 4).y, T = new Builder(STEPS.x, 0, STEPS.z, STEPS.a), D = T.draw, W = 0x9a7a52, W2 = 0x7d6242;
    T.stairs(0.55, top, 0, 4.4, y + 0.02, 0, 1.4, W, 0, C.DECK);
    for (const q of [-0.62, 0.62]) D.beam([0.5, top - 0.14, q], [4.45, y - 0.02, q], 0.09, W2);
    for (const [u, h] of [[0.5, top], [2.45, (top + y) / 2], [4.4, y]]) { D.box(u, h + 0.32, 0.72, 0.09, 1.3, 0.09, W2); T.post(u, 0.72, 0.06, h - 0.3, h + 0.95); }
    D.tube([[0.5, top + 0.9, 0.72], [1.5, (top * 3 + y) / 4 + 0.74, 0.72], [2.45, (top + y) / 2 + 0.9, 0.72], [3.45, (top + y * 3) / 4 + 0.74, 0.72], [4.4, y + 0.9, 0.72]], Array(5).fill(0.016), 6, 0xd9c79a, M.FABRIC);
    for (const u of [2.45]) for (const q of [-0.62, 0.62]) D.box(u, (y + (top + y) / 2) / 2 - 0.1, q, 0.1, (top - y) / 2 + 0.1, 0.1, W2);
    D.box(-0.05, top + 0.6, -0.98, 0.07, 1.4, 0.07, W2); D.box(-0.05, top + 1.12, -0.98, 0.04, 0.46, 0.86, 0xf4f1e6); T.post(-0.05, -0.98, 0.07, top, top + 1.3);
    const word = panel(paint(512, 256, (c, w, h) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#17252f'; c.textAlign = 'center'; c.font = `800 92px ${DISPLAY}`; c.fillText('ICE: 7 INCHES', w / 2, 112); c.font = `650 58px ${DISPLAY}`; c.fillText('Walk, do not stomp', w / 2, 198); }), 0.8, 0.4); word.position.set(-0.08, top + 1.12, -0.98); word.rotation.y = PI;
    root.add(T.group(word)); join(T);

    // The shelter: red canvas over poles, a lit window, and somebody in it.
    const B = new Builder(SHELTER.x, y, SHELTER.z, SHELTER.a), H = B.thin, R1 = 0xc8322b, R2 = 0xa92620, r = 1.05, hi = 1.92, e = 0.16;
    for (const [ax, az, bx, bz] of [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]]) { // each side bulges out a little, as such tents do
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, n = [mx * e / r, mz * e / r], q = (x: number, z: number, h: number, o: number) => [x + n[0] * o, h, z + n[1] * o];
      const door = ax === -r && bx === r; // the side with the zipped door and the window
      for (const [y0, y1, o0, o1] of [[0, 0.95, 0.15, 1], [0.95, hi, 1, 0.1]]) { H.quad(q(ax, az, y0, 0), q(mx, mz, y0, o0), q(mx, mz, y1, o1), q(ax, az, y1, 0), R1, M.FABRIC); H.quad(q(mx, mz, y0, o0), q(bx, bz, y0, 0), q(bx, bz, y1, 0), q(mx, mz, y1, o1), R2, M.FABRIC); }
      H.quad([ax, hi, az], [bx, hi, bz], [0, hi + 0.26, 0], [0, hi + 0.26, 0], door ? R2 : R1, M.FABRIC);
      if (door) { D2(B, mx, mz, e); }
    }
    for (const [x, z] of [[-r, -r], [r, -r], [r, r], [-r, r]]) { B.draw.tube([[x, 0, z], [x, hi, z]], [0.018, 0.018], 6, 0x2b3034); B.draw.ball(x * 1.02, 0.05, z * 1.02, 0.17, 0.1, 0.17, 7, 0xe6edf2); }
    B.block([[-r, -r], [r, -r], [r, r], [-r, r]], 0, hi);
    // A lantern on a hook beside the door, a sled, a flag on a line somebody has set.
    B.draw.tube([[-1.25, 0, -1.3], [-1.25, 1.5, -1.3], [-1.12, 1.62, -1.36], [-1.0, 1.56, -1.4]], [0.014, 0.014, 0.011, 0.009], 6, 0x2b3034, M.GLOSS); B.post(-1.25, -1.3, 0.05, 0, 1.5);
    B.draw.cyl(-1, -1.4, 1.26, 1.29, 0.06, 0.055, 10, 0x3a4045); B.draw.cyl(-1, -1.4, 1.29, 1.43, 0.045, 0.045, 10, 0xf5ae52, M.SIGN); B.draw.cyl(-1, -1.4, 1.43, 1.5, 0.06, 0.02, 10, 0x3a4045); B.draw.tube([[-1, 1.5, -1.4], [-1, 1.56, -1.4]], [0.005, 0.005], 4, 0x3a4045);
    { const s = B.draw; s.at(1.9, 0, -0.7, 0.5); for (const z of [-0.24, 0.24]) s.tube([[-0.7, 0.03, z], [0.55, 0.03, z], [0.72, 0.1, z], [0.8, 0.22, z]], Array(4).fill(0.018), 5, 0x8a5c30); for (let i = 0; i < 4; i++) s.box(-0.02, 0.14, -0.2 + i * 0.133, 1.15, 0.02, 0.1, 0xb98a50); for (const x of [-0.45, 0.35]) s.box(x, 0.08, 0, 0.05, 0.1, 0.5, 0x8a5c30); s.box(-0.2, 0.27, 0, 0.42, 0.24, 0.34, 0x3f6b52); s.cyl(0.25, 0.05, 0.15, 0.42, 0.11, 0.13, 12, 0xf26b21); s.at(0, 0, 0, 0); }
    for (const [x, z] of [[3.6, 1.6], [-3.1, 2.6]]) { B.draw.box(x, 0.03, z, 0.52, 0.03, 0.07, 0xb98a50); B.draw.box(x, 0.03, z, 0.07, 0.03, 0.42, 0xb98a50); B.draw.tube([[x, 0.03, z], [x + 0.02, 0.62, z]], [0.006, 0.005], 5, 0xd9dcde, M.GLOSS); H.quad([x + 0.02, 0.61, z], [x + 0.02, 0.46, z], [x + 0.17, 0.48, z + 0.03], [x + 0.17, 0.6, z + 0.03], 0xff6a1a, M.FABRIC, true); }
    root.add(B.group()); join(B);
    this.swept.push(sweep(SHELTER.x, SHELTER.z, 2.1));
    const [lx, , lz] = B.world(-1, 1.36, -1.4), lamp: Room = { x: lx, z: lz, a: 0, hx: 5.2, hz: 5.2, y0: y - 0.8, y1: y + 3.4, color: 0xffb765, level: 0, keep: 1, soft: 4.6 };
    rooms.push(lamp);

    const [dx, , dz] = B.world(0, 0, -1.2);
    let knock = 0;
    const said = ['Occupied.', 'Still occupied.', 'You will know when it is free. The light goes out. It never does.', 'Occupied. It was yesterday as well.'];
    return {
      root, solids, floors: T.floors, rooms,
      update: () => {
        const P = g.player, d = hypot(P.x - dx, P.z - dz);
        lamp.level = 0.62 * U.uNight.value;
        if (d < 1.7 && !g.act && g.garage.walking && abs(P.y - y) < 0.5) g.prompts.offer({ label: 'Knock', dist: d, act: () => { for (const at of [0, 0.19]) { audio.hiss(220, 1.2, 0.35, 0.05, at, 0.002, 'lowpass'); audio.tone(150, 0.12, 0.05, 'triangle', at, 0.002, 90); } g.hud.line('The shelter', said[min(knock++, said.length - 1)], 3.5); } });
      },
      dispose: () => { for (const f of this.swept.splice(0)) f(); for (let i = this.holes.length - 1; i >= 0; i--) if (!this.holes[i].own) { this.lamps.delete(this.holes[i]); this.holes.splice(i, 1); } },
    };
  }
}

/** The door of the shelter: a zip, a flap, and a window with light behind it and somebody's back. */
function D2(B: Builder, mx: number, mz: number, e: number) {
  const H = B.thin, z = mz - e - 0.012, at = (x: number, y: number) => [mx + x, y, z + 0.1 * abs(x) * abs(x) + (y > 0.95 ? (y - 0.95) * 0.15 : (0.95 - y) * 0.15)];
  H.quad(at(-0.34, 1.12), at(0.02, 1.12), at(0.02, 1.52), at(-0.34, 1.52), 0x8fa6b0, M.WINDOW, true);
  for (const [a, b, c, d] of [[-0.36, 1.1, 0.04, 1.13], [-0.36, 1.51, 0.04, 1.54], [-0.36, 1.1, -0.33, 1.54], [0.01, 1.1, 0.04, 1.54]]) H.quad([at(a, b)[0], b, at(a, b)[2] - 0.006], [at(c, b)[0], b, at(c, b)[2] - 0.006], [at(c, d)[0], d, at(c, d)[2] - 0.006], [at(a, d)[0], d, at(a, d)[2] - 0.006], 0x2b3034, M.FABRIC, true);
  const s = [[-0.27, 1.13], [-0.25, 1.26], [-0.2, 1.3], [-0.2, 1.4], [-0.12, 1.43], [-0.07, 1.39], [-0.08, 1.3], [-0.02, 1.25], [0, 1.13]].map(([x, y]) => { const p = at(x, y); p[2] -= 0.008; return p; }), c = at(-0.14, 1.2); c[2] -= 0.008;
  for (let i = 0; i + 1 < s.length; i++) H.quad(c, s[i], s[i + 1], s[i + 1], 0x4a2a16, 0, true);
  H.quad(c, s[s.length - 1], s[0], s[0], 0x4a2a16, 0, true);
  for (const x of [0.22, 0.62]) H.quad([at(x - 0.012, 0.05)[0], 0.05, at(x, 0.05)[2] - 0.004], [at(x + 0.012, 0.05)[0], 0.05, at(x, 0.05)[2] - 0.004], [at(x + 0.012, 1.7)[0], 1.7, at(x, 1.7)[2] - 0.004], [at(x - 0.012, 1.7)[0], 1.7, at(x, 1.7)[2] - 0.004], 0x1d2124, 0, true);
}
void OVER;
