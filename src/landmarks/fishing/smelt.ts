import * as THREE from 'three';
import type { Motion } from '../../anim/clips';
import { DOING, Sketch } from '../../anim/modes';
import { Body } from '../../anim/rig';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { People, WEAR } from '../../render/people';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { Radio } from '../baseball/radio';
import { chair } from '../jobs/dibs';
import { behead } from './acting';
import { act, AT, Flow, Keys, row } from './keys';
import { SIGN, Signs } from './tackle';

/** Smelt, for a few weeks in April, from seven in the evening until one in the morning: a square net on a boom at the lake wall, a lantern, and silver that goes by below. */

/** The evening a moment belongs to, as a date, if the smelt run then. The first nights of May count, so that spring in the settings has them too. */
export function run(t: Date): string | null {
  const c = new Date(t.getTime() - 5 * 3600000), h = c.getUTCHours(); // summer time
  if (h >= 1 && h < 19) return null;
  const e = new Date(c.getTime() - (h < 1 ? 3600000 : 0)), m = e.getUTCMonth(), d = e.getUTCDate();
  return m === 3 || (m === 4 && d <= 5) ? e.toISOString().slice(0, 10) : null;
}

export const NET = { lift: 1.1, wet: 0.42, show: 1.2, down: 1.0, wide: 0.75, speed: 1.15, gap: [6, 14] as [number, number], n: [10, 60] as [number, number] };
export interface School { x: number; to: 1 | -1; n: number }
/** Rules only: silver goes by from one side to the other, and whoever holds the button lifts the net. What is over it when it leaves the water comes along. */
export class Dip {
  /** 0 the net lies on the bottom, 1 it hangs over the water. */
  up = 0; schools: School[] = []; next = 3; caught = 0;
  /** Seconds it still hangs there to be looked at, or -1. */
  hang = -1;
  cues: ('school' | 'pull' | 'out' | 'full' | 'empty' | 'drop' | 'back')[] = [];
  private was = false;
  constructor(private rnd: () => number) {}
  step(dt: number, hold: boolean) {
    const r = this.rnd, before = this.up;
    if ((this.next -= dt) <= 0) { this.next = NET.gap[0] + (NET.gap[1] - NET.gap[0]) * r(); const to = r() < 0.5 ? 1 : -1; this.schools.push({ x: -2.7 * to, to, n: Math.round(NET.n[0] + (NET.n[1] - NET.n[0]) * r() ** 1.3) }); this.cues.push('school'); }
    for (const s of this.schools) s.x += s.to * NET.speed * dt;
    this.schools = this.schools.filter((s) => s.x * s.to < 3 && s.n > 0);
    if (this.hang >= 0) { if ((this.hang -= dt) < 0) { this.hang = -1; this.cues.push('back'); this.caught = 0; this.was = true; } return; }
    const lifts = hold && !this.was; if (!hold) this.was = false;
    if (lifts) { if (!before) this.cues.push('pull'); this.up = Math.min(1, this.up + dt / NET.lift); } else { this.up = Math.max(0, this.up - dt / NET.down); if (this.caught && before >= NET.wet && this.up < NET.wet) { this.cues.push('drop'); this.caught = 0; } }
    if (before < NET.wet && this.up >= NET.wet) { // it leaves the water: whoever is above the frame
      for (const s of this.schools) { const k = Math.min(1, Math.max(0, 1.3 - Math.abs(s.x) / NET.wide)); const n = Math.round(s.n * k); if (n > 0) { this.caught += n; s.n -= n; } }
      this.cues.push('out');
    }
    if (this.up >= 1 && before < 1) { this.hang = NET.show; this.cues.push(this.caught ? 'full' : 'empty'); }
  }
}

const { sin, cos, max, min, hypot, PI, random } = Math;
/** Middle of the back edge of the platform; +x is out over the lake. */
const AT0 = { x: 1578, z: -1104 }, DECK = 1.62, OUT = 3.75, STAND = 1.02;
const HOME = { hip: [-0.02, 0.9, 0] as [number, number, number], hl: 4, cl: 6, look: [0, -18] as [number, number], rf: [-0.16, 0.15, -16, 0], lf: [0.16, -0.14, 6, 0], eR: [-0.7, -0.4, 0.6] as [number, number, number], eL: [-0.6, -0.6, -0.5] as [number, number, number], gR: 0.95, gL: 0.95 };
/** Hand over hand down the rope. One round lifts the net by about a third. */
const HAUL = new Keys([
  { ...HOME, t: 0, R: [0.5, 1.72, 0.03], L: [0.5, 1.02, -0.03], cl: 0, look: [0, -8] }, { ...HOME, t: 0.16, hip: [-0.05, 0.86, 0], hl: 8, cl: 13, R: [0.5, 1.4, 0.03], L: [0.42, 0.92, -0.1], gL: 0.4 },
  { ...HOME, t: 0.32, hip: [-0.05, 0.84, 0], hl: 8, cl: 12, R: [0.5, 1.04, 0.03], L: [0.5, 1.7, -0.03] }, { ...HOME, t: 0.48, hip: [-0.05, 0.86, 0], hl: 8, cl: 13, R: [0.42, 0.94, 0.12], L: [0.5, 1.38, -0.03], gR: 0.4 }, { ...HOME, t: 0.64, R: [0.5, 1.72, 0.03], L: [0.5, 1.02, -0.03], cl: 0, look: [0, -8] },
], true);
const REST = new Keys([{ ...HOME, t: 0, R: [0.5, 1.32, 0.03], L: [0.5, 1.1, -0.03] }]);
const BITE = new Keys([{ ...HOME, t: 0, R: [0.4, 1.1, 0.2], L: [0.5, 1.1, -0.03], gR: 0.6 }, { ...HOME, t: 0.35, R: [0.21, 1.53, 0.07], L: [0.5, 1.1, -0.03], cl: 0, look: [0, 6], eR: [0.2, -0.7, 0.9], gR: 0.7 }, { ...HOME, t: 0.6, R: [0.2, 1.54, 0.06], L: [0.5, 1.1, -0.03], cl: 8, look: [0, -10], eR: [0.2, -0.7, 0.9], gR: 0.7 }, { ...HOME, t: 1.1, R: [0.3, 1.2, 0.2], L: [0.5, 1.1, -0.03], look: [10, 0], gR: 0.5 }]);

export function smelt(g: Game) {
  let live = false, pull: ((dt: number) => void) | null = null;
  g.sites.add({ id: 'smelt', x: AT0.x, z: AT0.z, r: 150, build: () => {
    const night = run(g.stage.conditions.time);
    live = !!night;
    if (!night) return {};
    const W = g.world, sea = W.surface(AT0.x + 5, AT0.z).y, B = new Builder(AT0.x, sea, AT0.z), D = B.draw, P0 = 0x8d6f4a, P1 = 0x6f5638;
    // The platform, its posts, the boom with its two blocks.
    B.floor(0, -1.15, 2.3, 1.15, DECK, P0, 0, 0.07, C.BOARDWALK);
    for (let i = 0; i < 10; i++) D.box(0.115 + i * 0.23, DECK + 0.006, 0, 0.212, 0.014, 2.3, i % 3 ? P0 : 0x9c7d55);
    for (const [x, z] of [[0.2, -1.05], [0.2, 1.05], [2.2, -1.05], [2.2, 1.05]]) D.box(x, (DECK - 0.6) / 2 + 0.2, z, 0.1, DECK + 0.3, 0.1, P1);
    D.tube([[2.05, DECK - 0.5, 0.42], [2.05, DECK + 2.55, 0.42]], [0.05, 0.045], 8, P1); B.post(2.05, 0.42, 0.07, DECK - 0.5, DECK + 2.5);
    D.tube([[1.2, DECK + 2.3, 0.08], [2.05, DECK + 2.42, 0.2], [OUT + 0.1, DECK + 2.66, 0]], [0.035, 0.045, 0.03], 8, 0x9c7d55); D.tube([[2.05, DECK + 1.2, 0.42], [2.9, DECK + 2.52, 0.12]], [0.022, 0.022], 6, P1);
    for (const x of [STAND + 0.5, OUT]) D.cylZ(x, DECK + (x > 2 ? 2.52 : 2.24), 0, 0.055, 0.03, 12, 0x59626a, M.GLOSS);
    D.tube([[STAND + 0.5, DECK + 2.29, 0], [OUT, DECK + 2.57, 0]], [0.007, 0.007], 4, 0xd9c79a);
    // Lantern on the post, a bucket for the silver, one for the radio.
    D.tube([[2.05, DECK + 1.75, 0.42], [2.3, DECK + 1.82, 0.42]], [0.012, 0.01], 5, 0x3a4045); D.cyl(2.3, 0.42, DECK + 1.4, DECK + 1.44, 0.062, 0.058, 12, 0x3a4045, M.GLOSS); D.cyl(2.3, 0.42, DECK + 1.44, DECK + 1.6, 0.046, 0.046, 12, 0xf5ae52, M.SIGN); D.cyl(2.3, 0.42, DECK + 1.6, DECK + 1.68, 0.064, 0.02, 12, 0x3a4045, M.GLOSS); D.tube([[2.3, DECK + 1.68, 0.42], [2.3, DECK + 1.82, 0.42]], [0.004, 0.004], 4, 0x9aa0a4);
    const by = DECK, bx = 0.72, bz = -0.72; for (let i = 0; i < 14; i++) { const a = i * PI / 7, b = (i + 1) * PI / 7, p = (q: number, r: number, h: number) => [bx + cos(q) * r, h, bz + sin(q) * r]; D.quad(p(a, 0.125, by), p(b, 0.125, by), p(b, 0.155, by + 0.36), p(a, 0.155, by + 0.36), 0xf1efe8, 0, true); }
    // Three folding chairs up on the path, and whoever sits in them.
    const root = new THREE.Group(), people = new People(3, 90, 30), seats: [number, number, number][] = [[-2.9, -2.5, 0.12], [-3.05, -1.05, 0], [-2.85, 0.75, -0.15]], one0 = chair();
    seats.forEach(([x, z, a], i) => { const y = W.surface(AT0.x + x, AT0.z + z).y - sea, c = i ? one0.clone() : one0; c.position.set(x, y, z); c.rotation.y = a; root.add(c); B.post(x, z, 0.3, y, y + 0.9);
      people.add({ x: AT0.x + x - 0.03 * cos(a), y: y + sea, z: AT0.z + z, yaw: -PI / 2 + a, mode: 'sit', seat: 0.4, scale: [1, 0.94, 1.03][i], phase: i * 2.1, pose: sitting(i), folk: [{ skin: 0xe2b594, hair: 0xb9b6b0, top: 0x3d4a5c, low: 0x2f3338, accent: 0x9a2f2a, wear: WEAR.coat | WEAR.beanie }, { skin: 0x8a5a3c, hair: 0x1d1613, top: 0x6b4a2e, low: 0x3a3f46, accent: 0xd9b23c, wear: WEAR.coat | WEAR.beanie }, { skin: 0xd9a37c, hair: 0x5a3a24, top: 0x47603f, low: 0x2b3034, accent: 0x5a5444, wear: WEAR.coat | WEAR.cap }][i] }); });
    { const x = -2.7, z = -0.1, y = W.surface(AT0.x + x, AT0.z + z).y - sea; D.cyl(x, z, y, y + 0.36, 0.15, 0.135, 14, 0x3f6fa0); D.box(x, y + 0.45, z, 0.1, 0.17, 0.27, 0xa9372c, M.GLOSS); D.cylZ(x + 0.05, y + 0.45, z - 0.06, 0.001, 0.001, 3, 0x17252f); for (let i = 0; i < 6; i++) D.box(x + 0.052, y + 0.39 + i * 0.022, z - 0.06, 0.004, 0.008, 0.11, 0x2b2621); D.cyl(x + 0.01, z + 0.09, y + 0.535, y + 0.55, 0.02, 0.02, 10, 0xd9dcde); D.tube([[x, y + 0.53, z - 0.12], [x - 0.12, y + 0.95, z - 0.2]], [0.003, 0.002], 4, 0xc9ced2, M.GLOSS); }
    const net = new THREE.Group(), N = new Shape(), R = 0.75;
    for (const s of [R, -R]) { N.tube([[-R, 0, s], [R, 0, s]], [0.014, 0.014], 6, 0x8a9094, M.GLOSS); N.tube([[s, 0, -R], [s, 0, R]], [0.014, 0.014], 6, 0x8a9094, M.GLOSS); }
    const sag = (u: number, v: number) => -0.34 * (1 - (u / R) ** 2) * (1 - (v / R) ** 2);
    for (let i = 0; i <= 12; i++) { const u = -R + (i / 12) * 2 * R; for (let j = 0; j < 8; j++) { const a = -R + (j / 8) * 2 * R, b = -R + ((j + 1) / 8) * 2 * R; N.beam([u, sag(u, a), a], [u, sag(u, b), b], 0.0045, 0xcfd8c8); N.beam([a, sag(a, u), u], [b, sag(b, u), u], 0.0045, 0xcfd8c8); } }
    for (const [u, v] of [[R, R], [R, -R], [-R, R], [-R, -R]]) N.beam([u, 0, v], [0, 0.8, 0], 0.006, 0xd9c79a);
    net.add(solid(N));
    // One fish, sixty times: in the net, then in the bucket.
    const F = new Shape(); F.tube([[-0.062, 0, 0], [-0.03, 0, 0], [0.02, 0, 0], [0.066, 0, 0]], [[0.004, 0.002], [0.0105, 0.006], [0.0125, 0.0075], [0.003, 0.002]], 6, 0xd5e4ea, M.GLOSS); F.quad([-0.058, 0, 0], [-0.085, 0.013, 0], [-0.08, 0, 0], [-0.085, -0.013, 0], 0xb9cdd6, 0, true);
    const one = solid(F), many = new THREE.InstancedMesh(one.geometry, one.material as THREE.Material, 60); many.count = 0; many.frustumCulled = false; net.add(many);
    const heap = new THREE.InstancedMesh(one.geometry, one.material as THREE.Material, 40); heap.count = 0; heap.frustumCulled = false; heap.position.set(bx, by, bz);
    const rope = solid((() => { const q = new Shape(); q.tube([[0, 0, 0], [0, 1, 0]], [0.007, 0.007], 5, 0xd9c79a); return q; })()), tail = rope.clone(); rope.castShadow = tail.castShadow = false;
    const signs = new Signs(), place = Array.from({ length: 60 }, () => { const a = random() * 6.28, r = Math.sqrt(random()) * 0.42; return [cos(a) * r, sin(a) * r, random() * 6.28, random() * 0.09]; }), mat = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one1 = new THREE.Vector3(1, 1, 1);
    root.add(net, heap, rope, tail); signs.mesh.position.set(-AT0.x, -sea, -AT0.z); root.add(signs.mesh); people.root.position.set(-AT0.x, -sea, -AT0.z); root.add(people.root);
    const drawing = B.built({ extra: [root] }), light: Room = { x: AT0.x + 2.3, z: AT0.z + 0.3, a: 0, hx: 5.4, hz: 5.4, y0: sea - 1, y1: sea + 4.6, color: 0xffb765, level: 0, keep: 1, soft: 4.8 }, radio = new Radio(g, 'Radio');
    const dip = new Dip(random); Object.assign(drawing.root!.userData, { dip }); const L = g.store.data.fish, id = night; let t = 0, busy = false, wind = 0;
    if (L.smelt.night !== id) { L.smelt.night = id; L.smelt.n = 0; }
    const fill = () => { heap.count = min(40, Math.ceil(L.smelt.n / 5)); for (let i = 0; i < heap.count; i++) { const [a, b, c, h] = place[i]; e.set(h * 3, c, 0.3 * sin(c)); q.setFromEuler(e); heap.setMatrixAt(i, mat.compose(v.set(a * 0.24, 0.03 + (i / 40) * 0.29 + h * 0.1, b * 0.24), q, one1)); } heap.instanceMatrix.needsUpdate = true; };
    fill();

    /** Take the rope. */
    const first = () => g.store.data.camera.foot === 'first';
    const take = () => {
      const P = g.player, A = g.avatar, b = new Body(), flow = new Flow(), r = row(), now = row();
      let hold = 0, was = '', bite = -1, mouse = false, seen = first(), told = false;
      busy = true; g.avatar.ghost('none'); P.x = AT0.x + STAND; P.z = AT0.z; P.y = sea + DECK + 0.014; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.autoRun = false; P.yaw = -PI / 2 - (first() ? 0 : 0.62); P.pitch = first() ? -0.5 : -0.4; g.rig.cut();
      const motion: Motion & { grips: [number, number] } = { length: 1, loop: false, grips: [0.95, 0.95], sample(_t, o) { o.hips.set(b.hips); o.q.set(b.q); } };
      const down = (ev: MouseEvent) => { if (ev.button === 0 && g.input.locked) mouse = true; }, up = () => { mouse = false; }; addEventListener('mousedown', down); addEventListener('mouseup', up);
      const clean = () => { busy = false; pull = null; behead(g.avatar, false); removeEventListener('mousedown', down); removeEventListener('mouseup', up); };
      pull = (dt) => {
        dip.step(dt, g.input.held('Space') || mouse);
        for (const c of dip.cues) {
          if (c === 'pull') audio.hiss(500, 0.9, 0.08, 0.2, 0, 0.03);
          if (c === 'out') { g.fx.burst(AT0.x + OUT, sea + 0.1, AT0.z, 16, 1.1, { color: 0xeef8fb, life: 0.6, size: 0.05, up: 1.2, alpha: 0.8 }); g.fx.foam.add(AT0.x + OUT, sea + 0.03, AT0.z, 0.7, 1.4, 0.7, 0.5); audio.play('splash', 0.2); }
          if (c === 'drop') { audio.play('splash', 0.25); if (g.act) g.act.note = 'They went back in'; }
          if (c === 'empty') { audio.tone(300, 0.05, 0.16, 'sine', 0, 0.01, 210); if (g.act) g.act.note = 'Nobody in it. Wait for the silver'; }
          if (c === 'full') {
            const n = dip.caught, c2 = g.store.data.counts, year = Number(id.slice(0, 4)); L.smelt.n += n; L.smelt.best = max(L.smelt.best, L.smelt.n); g.store.touch(); audio.play('ching', 0.3);
            if (g.act) g.act.note = `${n} of them. ${L.smelt.n.toLocaleString('en-US')} tonight`;
            if (c2['smelt:year'] !== year) { c2['smelt:year'] = year; g.progress.gain(30, 'The smelt are running'); }
            if (!c2['smelt:first'] && !told) { told = true; void g.ask('Folding chair', 'First one? Bite its head off. Tradition.', ['Yes'], 'No, thank you').then((i) => { if (i === null && !busy) return; /* gone without a word: they ask again next time */ c2['smelt:first'] = 1; g.store.touch(); if (i === 0) { bite = 0; audio.hiss(2600, 1.2, 0.12, 0.05, 0.4, 0.002); } g.hud.line('Folding chair', i === 0 ? 'Crunchy. That is all there is to say about it.' : 'More for the bucket.', 4); }); }
          }
          if (c === 'back') { fill(); audio.hiss(1100, 0.7, 0.12, 0.35, 0, 0.05, 'bandpass', 600); }
        }
        dip.cues.length = 0;
      };
      g.act = {
        title: 'Smelt', note: 'Wait for the silver, then hold', why: 'Let go of the rope first', easy: true, keys: [key('Space', 'Space', 'Lift'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View')],
        update: () => { if (g.input.hit('KeyE')) { g.input.eat('KeyE'); g.act = null; clean(); } },
        view: (dt) => { if (first() !== seen) { seen = first(); P.yaw = -PI / 2 - (seen ? 0 : 0.62); P.pitch = seen ? -0.5 : -0.4; g.rig.cut(); } behead(g.avatar, seen, P.yaw + PI / 2); if (seen) { g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch); return true; } const tall = innerHeight > innerWidth; g.rig.third(dt, P.x + (tall ? 1.1 : 1.35), P.y + 0.55, P.z, P.yaw, P.pitch, tall ? 5.4 : 4.5, 0); return true; }, // from the left, so that one sees over the edge into the light
        pose: (dt) => {
          const lifting = dip.up > 0 && dip.hang < 0 && dip.up > wind, id2 = bite >= 0 ? 'bite' : lifting ? 'haul' : 'rest';
          if (lifting) hold += dt; if (bite >= 0 && (bite += dt) > 1.15) bite = -1;
          (id2 === 'bite' ? BITE : id2 === 'haul' ? HAUL : REST).at(id2 === 'bite' ? bite : hold, r); r[AT.cl] -= 0.01 * sin(t * 1.6);
          now.set(flow.toward(r, dt, id2 !== was)); was = id2; act(b, now); motion.grips[0] = min(1, max(0, now[AT.gR])); motion.grips[1] = min(1, max(0, now[AT.gL]));
          A.root.visible = true; A.root.position.set(P.x - (first() ? 0.17 : 0), P.y, P.z); A.root.rotation.set(0, 0, 0); A.update(dt, 'ride', 0, { motion: { motion, t: 0 } });
          wind = dip.up;
        },
        cancel: clean,
      };
    };

    return { ...drawing, rooms: [light], update: (dt, dist) => {
      t += dt; light.level = 0.8 * max(0.35, U.uNight.value); people.update(g.stage.camera.position);
      radio.update(dt, 0.5 * audio.near(AT0.x - 2.7, AT0.z, 16));
      if (pull) pull(dt); else { dip.step(dt, false); dip.cues.length = 0; }
      // The net in the water and out of it, its rope, and who is in it.
      const y = -0.62 + 1.55 * dip.up ** 0.9, shake = dip.up > NET.wet ? 0.02 * sin(t * 23) : 0; net.position.set(OUT, y, 0); net.rotation.set(shake, 0.12 * sin(t * 0.7), 0.6 * shake); net.visible = y > -0.35;
      rope.position.set(OUT, y + 0.8, 0); rope.scale.set(1, max(0.05, DECK + 2.5 - y - 0.8), 1); tail.position.set(STAND + 0.52, DECK + 0.25 - 0.1 * dip.up, 0); tail.scale.set(1, 1.98 + 0.1 * dip.up, 1);
      many.count = dip.up > NET.wet ? min(60, dip.caught) : 0;
      for (let i = 0; i < many.count; i++) { const [a, b, c, h] = place[i], k = sin(t * (17 + 5 * h) + i) * 0.5; e.set(k, c + 0.4 * k, 0.5 * k); q.setFromEuler(e); many.setMatrixAt(i, mat.compose(v.set(a, sag(a, b) + 0.015 + h + 0.018 * Math.abs(k), b), q, one1)); }
      if (many.count) many.instanceMatrix.needsUpdate = true;
      signs.begin(); for (const s of dip.schools) signs.add(SIGN.school, AT0.x + OUT, sea, AT0.z + s.x, 1.05, min(1, s.n / 26) * min(1, (2.9 - s.x * s.to) / 0.7, (s.x * s.to + 2.8) / 0.5), t * 2 + s.n, s.to > 0 ? -PI / 2 : PI / 2); signs.end();
      const P = g.player;
      if (!busy && dist < 9 && !g.act && g.garage.walking && !P.swimming && hypot(P.x - AT0.x - STAND, P.z - AT0.z) < 1.7) g.prompts.offer({ label: 'Lift the net', dist: hypot(P.x - AT0.x - STAND, P.z - AT0.z), act: take });
    }, dispose: () => { one.geometry.dispose(); many.dispose(); heap.dispose(); } };
  } });
  let look = 0;
  g.each.push((dt) => { if ((look -= dt) > 0) return; look = 1; if (g.sites.live.has('smelt') && live !== !!run(g.stage.conditions.time) && g.act?.title !== 'Smelt') g.sites.drop('smelt'); });
}

const S = new Sketch();
/** Patient people: hands in the lap, in the pockets, around a cup. */
const sitting = (i: number) => (t: number) => {
  S.rest(); DOING.sit(S, t, 0.4, i);
  const p = S.p; S.hip(-0.06, 0.45, 0); p.lean = i === 1 ? 0.12 : -0.16; p.look = 0.12 + 0.04 * sin(t * 0.3 + i); p.face = 0.1 * sin(t * 0.17 + i * 2);
  S.foot(0, 0.36 + 0.05 * i, 0.075, 0.14, 0, 0.2).foot(1, 0.42 - 0.05 * i, 0.075, -0.15, 0, 0.2);
  if (i === 1) S.hand(0, 0.26, 0.72, 0.09).hand(1, 0.27, 0.71, -0.08); else S.hand(0, 0.16, 0.62, 0.17).hand(1, 0.17, 0.6, -0.16);
  p.grip[0] = p.grip[1] = 0.5; return p;
};
