import * as THREE from 'three';
import { clip } from '../../anim/clips';
import { B } from '../../anim/rig';
import { BIND, J } from '../../anim/skin';
import { stand, type Pose } from '../../anim/solve';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { People, WEAR, type Folk, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import type { Wears } from './cards';

const { sin, cos, PI, hypot, atan2, min, max } = Math;

// ------------------------------------------------------------------- hats --
/** In the frame of the head: x ahead, y up from the joint at its base, z to the right. */
function brim(S: Shape, x: number, y: number, rx: number, rz: number, color: number, curl = 0, tip = 0) {
  const n = 16, at = (i: number, k: number, h: number) => { const a = (i / n) * 2 * PI, u = cos(a) * rx * k, w = sin(a) * rz * k; return [x + u, y + h - tip * u + curl * Math.abs(sin(a)) ** 3 * k, w]; };
  for (let i = 0; i < n; i++) { S.quad(at(i + 1, 1, 0.008), at(i, 1, 0.008), at(i, 0.5, 0.012), at(i + 1, 0.5, 0.012), color, M.FABRIC); S.quad(at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, 0.5, 0.004), at(i, 0.5, 0.004), color, M.FABRIC); S.quad(at(i, 1, 0), at(i, 1, 0.008), at(i + 1, 1, 0.008), at(i + 1, 1, 0), color, M.FABRIC); }
}
const HATS: Record<string, (S: Shape, c: number) => void> = {
  bowler(S, c) { brim(S, 0, 0.158, 0.175, 0.158, c, 0.022); S.ball(-0.006, 0.17, 0, 0.13, 0.128, 0.122, 12, c, M.FABRIC, 0, 1); S.cyl(-0.006, 0, 0.162, 0.19, 0.133, 0.133, 12, 0x15120f, M.FABRIC, false); },
  boater(S, c) { brim(S, 0, 0.17, 0.19, 0.176, c); S.cyl(-0.004, 0, 0.172, 0.262, 0.131, 0.129, 14, c, M.FABRIC); S.cyl(-0.004, 0, 0.176, 0.208, 0.134, 0.134, 14, 0x23262f, M.FABRIC, false); },
  cap(S, c) { S.ball(-0.022, 0.178, 0, 0.158, 0.078, 0.148, 12, c, M.FABRIC, -0.45, 1); S.quad([0.10, 0.176, 0.085], [0.10, 0.176, -0.085], [0.185, 0.156, -0.055], [0.185, 0.156, 0.055], c, M.FABRIC, true); S.ball(-0.022, 0.256, 0, 0.012, 0.008, 0.012, 5, c); },
  peak(S, c) { S.cyl(-0.008, 0, 0.15, 0.20, 0.128, 0.130, 12, c, M.FABRIC, false); S.cyl(-0.008, 0, 0.20, 0.245, 0.130, 0.150, 12, c, M.FABRIC); S.quad([0.095, 0.158, 0.082], [0.095, 0.158, -0.082], [0.178, 0.134, -0.05], [0.178, 0.134, 0.05], 0x14110f, M.GLOSS, true); S.box(0.132, 0.196, 0, 0.012, 0.03, 0.05, 0xc9a24c, M.METAL); },
  wide(S, c) { brim(S, -0.005, 0.176, 0.245, 0.235, c, 0.03, 0.10); S.ball(-0.02, 0.19, 0, 0.135, 0.105, 0.13, 12, c, M.FABRIC, -0.1, 1); S.cyl(-0.018, 0, 0.18, 0.212, 0.137, 0.137, 12, 0x8a5b52, M.FABRIC, false); for (const [x, y, z, r, q] of [[0.09, 0.225, 0.085, 0.04, 0xe9d8c4], [0.045, 0.238, 0.118, 0.034, 0xc58f7c], [0.12, 0.222, 0.03, 0.03, 0xd9b38c], [-0.03, 0.23, 0.13, 0.03, 0xe9d8c4]]) S.ball(x, y, z, r, r * 0.8, r, 6, q, M.FABRIC); S.tube([[-0.06, 0.24, 0.10], [-0.14, 0.33, 0.12], [-0.24, 0.35, 0.10], [-0.31, 0.31, 0.06]], [0.03, 0.036, 0.03, 0.006], 5, 0xf0e8da, M.FABRIC); },
  small(S, c) { brim(S, 0, 0.18, 0.17, 0.165, c, 0.03, -0.06); S.ball(-0.02, 0.195, 0, 0.12, 0.085, 0.115, 10, c, M.FABRIC, -0.1, 1); S.ball(0.085, 0.225, -0.06, 0.036, 0.03, 0.036, 6, 0xd9b38c, M.FABRIC); S.ball(0.055, 0.235, -0.09, 0.03, 0.026, 0.03, 6, 0xe9d8c4, M.FABRIC); },
  toque(S, c) { S.cyl(-0.008, 0, 0.15, 0.24, 0.128, 0.13, 12, c, M.FABRIC, false); S.ball(-0.012, 0.25, 0, 0.16, 0.07, 0.155, 10, c, M.FABRIC); },
};
/** A knot of hair under a lady's hat. */
const bun = (S: Shape, c: number) => { S.ball(-0.115, 0.115, 0, 0.055, 0.05, 0.062, 8, c); S.ball(-0.045, 0.115, 0, 0.098, 0.10, 0.125, 10, c, 0, -0.6, 0.6); };
/** A skirt down to the shoes, in the frame of the hips but upright: ruffled at the hem, longer behind. */
function skirt(S: Shape, c: number, long: number, apron = 0) {
  const n = 18, R = [[0.045, 0.142, 0.112], [-0.09, 0.178, 0.150], [-0.40, 0.225, 0.196], [-0.72, 0.292, 0.262], [-long, 0.350, 0.318]] as const;
  const at = (k: number, i: number) => { const a = (i / n) * 2 * PI, [y, x, z] = R[k], f = 1 + (k > 1 ? 0.045 * (k - 1) * cos(a * 9) : 0) / 2, back = cos(a) < 0 ? 1 + 0.05 * k * -cos(a) : 1; return [cos(a) * x * f * back - 0.012 * k, y, sin(a) * z * f]; };
  for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < n; i++) S.quad(at(k + 1, i + 1), at(k + 1, i), at(k, i), at(k, i + 1), k === 3 && i % 2 ? shadeOf(c, 0.9) : c, M.FABRIC, true);
  if (apron) for (let k = 0; k < 3; k++) for (let i = -3; i < 3; i++) { const p = (u: number, v: number) => { const q = at(u, v + n); return [q[0] * 1.03 + 0.006, q[1], q[2] * 1.03]; }; S.quad(p(k + 1, i + 1), p(k + 1, i), p(k, i), p(k, i + 1), apron, M.FABRIC, true); }
}
/** The same for somebody who sits: over the lap to the knees, and down from there. */
function lap(S: Shape, c: number) {
  const R = [[-0.16, 0.10, 0.13, 0], [-0.13, 0.11, 0.155, -0.13], [0.10, 0.125, 0.175, -0.10], [0.34, 0.115, 0.195, -0.08], [0.47, 0.045, 0.215, -0.06], [0.50, -0.10, 0.235, -0.12], [0.49, -0.235, 0.25, -0.20]] as const;
  const at = (k: number, i: number) => { const [x, y, z] = R[k], a = (i / 8) * PI, s = cos(a), u = sin(a); return k < 5 ? [x - 0.02 * (1 - u) * k * 0.5, y - 0.26 * (1 - u ** 0.45) , s * z] : [x - 0.16 * (1 - u ** 0.6), y - 0.015 * (i % 2), s * z * (1 + 0.04 * (i % 2))]; };
  for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < 8; i++) S.quad(at(k, i), at(k + 1, i), at(k + 1, i + 1), at(k, i + 1), k > 4 && i % 2 ? shadeOf(c, 0.92) : c, M.FABRIC, true);
}
const shadeOf = (h: number, k: number) => [16, 8, 0].reduce((o, s) => o | (min(255, Math.round(((h >> s) & 255) * k)) << s), 0);

const SKIN = [0xf3cfb3, 0xe3ad88, 0xc78a5f, 0x704327], HAIR = [0x1f1a19, 0x2c1f18, 0x4e3020, 0x7a5232, 0xa9a7a3], WOOL = [0x37322e, 0x4a4038, 0x2c2f36, 0x5a4b3c, 0x3f4238], LIGHT = [0xf1ebdf, 0xe4dccb, 0xd8cdd0, 0xe9dfc3, 0xcfd6d4], SKIRTS = [0x4b3a3a, 0xe8e0d0, 0x5b5348, 0x3a4048, 0xd9cdb6, 0x6b4a44];
type Kind = Wears | 'boy';
interface Suit { folk: Folk; hat?: [string, number]; skirt?: number; apron?: number; tall: number }
/** One wardrobe for the whole city, from a number: the same one is always the same person. */
export function suit(kind: Kind, n: number): Suit {
  const p = <T,>(a: T[], k = 1) => a[(n * k) % a.length], f = (o: Partial<Folk>): Folk => ({ skin: p(SKIN, 3), hair: p(HAIR, 7), top: p(WOOL), low: p(WOOL, 2), accent: 0x2a2622, wear: 0, ...o });
  switch (kind) {
    case 'gent': return { folk: f({ top: p(WOOL), low: p(WOOL, 3), wear: WEAR.coat }), hat: n % 3 === 1 ? ['boater', 0xdcc48e] : ['bowler', n % 2 ? 0x2a2420 : 0x4a3a2c], tall: 1.0 + (n % 4) * 0.015 };
    case 'lady': return { folk: f({ top: p(LIGHT, 3), low: p(SKIRTS, 5), wear: WEAR.coat }), hat: n % 2 ? ['small', 0x5c4038] : ['wide', p([0xe7dcc6, 0x3a302c, 0xcbb38a])], skirt: p(SKIRTS, 5), tall: 0.94 + (n % 3) * 0.015 };
    case 'worker': return { folk: f({ top: p(LIGHT, 2), accent: p(WOOL, 3), wear: WEAR.vest }), hat: ['cap', p([0x5a5044, 0x3d3a38, 0x6e5f4a])], tall: 0.99 + (n % 3) * 0.015 };
    case 'cook': return { folk: f({ top: 0xf1ebdf, low: 0x3c4148 }), hat: ['toque', 0xf4efe4], skirt: 0x3c4148, apron: 0xf4efe4, tall: 0.95 };
    case 'agent': return { folk: f({ top: 0x2b3040, low: 0x2b3040, wear: WEAR.coat }), hat: ['peak', 0x2b3040], tall: 1.0 };
    case 'priest': return { folk: f({ top: 0x1d1b1c, low: 0x1d1b1c, wear: WEAR.coat }), skirt: 0x1d1b1c, tall: 1.03 };
    default: return { folk: f({ top: p(LIGHT, 2), accent: p(WOOL), wear: WEAR.vest | WEAR.shorts }), hat: ['cap', 0x5a5044], tall: kind === 'child' ? 0.68 : 0.78 };
  }
}

/** Somebody of 1909, with what they have on. */
export interface Soul { p: Person; kind: Kind; hat: THREE.Object3D | null; skirt: THREE.Object3D | null; walk?: { from: [number, number]; to: [number, number]; s: number; long: number; v: number; ends?: boolean }; hop?: (dt: number) => void }

/** Everybody who is in the street that afternoon. */
export class Crowd {
  readonly people = new People(30, 150, 30);
  readonly all: Soul[] = [];
  readonly root = new THREE.Group();
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion();
  constructor(private g: Game) { this.root.add(this.people.root); this.root.name = 'postcard-crowd'; }

  add(kind: Kind, n: number, x: number, y: number, z: number, yaw: number, o: Partial<Person> = {}): Soul {
    const w = suit(kind, n), p = this.people.add({ x, y, z, yaw, folk: w.folk, scale: w.tall, phase: ((n * 0.37) % 1 + 1) % 1, lives: !o.pose && !o.motion && !o.mode, ...o });
    const s: Soul = { p, kind, hat: null, skirt: null };
    if (w.hat || kind === 'lady') { const S = new Shape(); if (w.hat) HATS[w.hat[0]](S, w.hat[1]); if (w.skirt && kind !== 'priest') bun(S, w.folk.hair); s.hat = solid(S); s.hat.castShadow = false; this.root.add(s.hat); }
    if (w.skirt && !o.pose) { const S = new Shape(); if (o.mode === 'sit') lap(S, w.skirt); else skirt(S, w.skirt, 0.86, w.apron); s.skirt = solid(S, true); this.root.add(s.skirt); }
    this.all.push(s);
    return s;
  }
  /** Along a line and back again. `at` is where on it, 0 to 1. */
  stroll(kind: Kind, n: number, line: [number, number, number, number], at: number, v: number, o: { side?: number; back?: boolean; ends?: boolean; y?: number } = {}): Soul {
    let [ax, az, bx, bz] = line; const l = hypot(bx - ax, bz - az), k = o.side ?? 0, nx = -(bz - az) / l * k, nz = (bx - ax) / l * k; ax += nx; bx += nx; az += nz; bz += nz; if (o.back) [ax, az, bx, bz] = [bx, bz, ax, az];
    const x = ax + (bx - ax) * at, z = az + (bz - az) * at, s = this.add(kind, n, x, this.g.world.floor(x, z, 60).y, z, atan2(-(bx - ax), -(bz - az)), { mode: 'walk', speed: v, lives: true, style: kind === 'gent' ? 'stroll' : 'plain' });
    s.walk = { from: [ax, az], to: [bx, bz], s: at * l, long: l, v, ends: o.ends };
    return s;
  }

  /** Time passes for them. With 0 they stand as in the picture. */
  update(dt: number, cam: { x: number; y: number; z: number }) {
    const { g, people: Q } = this, P = g.player;
    if (dt > 0) for (const s of this.all) {
      const w = s.walk, p = s.p;
      if (w) {
        const near = hypot(p.x - P.x, p.z - P.z), ahead = (P.x - p.x) * -sin(p.yaw) + (P.z - p.z) * -cos(p.yaw), slow = near < 1.7 && ahead > 0 ? max(0, (near - 0.95) / 0.75) : 1; // nobody walks through the player
        w.s += w.v * slow * dt;
        if (w.s > w.long) { if (w.ends) { w.s = w.long; } else { w.s = 0; [w.from, w.to] = [w.to, w.from]; } }
        const k = w.s / w.long, x = w.from[0] + (w.to[0] - w.from[0]) * k, z = w.from[1] + (w.to[1] - w.from[1]) * k, yaw = atan2(-(w.to[0] - w.from[0]), -(w.to[1] - w.from[1]));
        p.x = x; p.z = z; p.y = g.world.floor(x, z, p.y + 0.7).y; p.yaw += Math.atan2(sin(yaw - p.yaw), cos(yaw - p.yaw)) * min(1, dt * 5); p.speed = w.v * slow; p.mode = slow > 0.05 && !(w.ends && k >= 1) ? 'walk' : 'stand';
        p.look = near < 7 && ahead > -1 ? { x: P.x, y: P.eyeY - 0.5, z: P.z } : null; // one's clothes
      }
      s.hop?.(dt);
    }
    Q.update(cam);
    for (const s of this.all) this.dress(s);
  }
  /** Hats and skirts follow the bones, and far away the figure. */
  private dress(s: Soul) {
    const { p, hat, skirt } = s, Q = this.people, m = this.m, k = p.scale, a = p.yaw + PI / 2;
    const seen = !p.hidden;
    if (hat) {
      hat.visible = seen;
      if (!Q.onBone(p, B.head, hat)) { const h = BIND[J.head], low = p.mode === 'sit' ? 0.45 - (p.seat ?? 0.355) + 0.12 : 0; hat.position.set(p.x + h[0] * cos(a) * k, p.y + (h[1] - low) * k, p.z - h[0] * sin(a) * k); hat.rotation.set(0, a, 0); hat.scale.setScalar(k); }
    }
    if (skirt) {
      skirt.visible = seen;
      const on = Q.bone(p, 'hips', m); if (on) skirt.position.setFromMatrixPosition(m); else skirt.position.set(p.x, p.y + 0.93 * k, p.z);
      this.q.setFromAxisAngle(UP, a); const v = p.mode === 'walk' ? min(1, p.speed) : 0, f = 0.045 * v * sin(p.stride * 4 * PI);
      skirt.quaternion.copy(this.q).multiply(LEAN.setFromEuler(EU.set(0.03 * v * sin(p.stride * 2 * PI), 0, -0.05 * v + f * 0.5))); skirt.scale.setScalar(k);
    }
  }
  dispose() { this.people.dispose(); this.root.removeFromParent(); for (const s of this.all) for (const o of [s.hat, s.skirt]) if (o instanceof THREE.Mesh) o.geometry.dispose(); }
}
const UP = new THREE.Vector3(0, 1, 0), LEAN = new THREE.Quaternion(), EU = new THREE.Euler();

// ------------------------------------------------------------------ poses --
/** Reaching out for the card, holding it to read, and looking up from it. `k` 0 to 1 is how far the hand is out, `read` how much they look at it. */
export function takes(k: number, read: number, up: number): Pose {
  const p = stand(), e = (a: number, b: number) => a + (b - a) * k, r = (a: number, b: number, c: number) => a + (b - a) * k + (c - a) * read * (1 - k);
  p.hands[0] = [r(0.05, 0.50, 0.27), r(0.86, 1.18, 1.17), r(0.26, 0.10, 0.07)]; p.hands[1] = [0.05 + 0.20 * read, 0.86 + 0.29 * read, -0.26 + 0.17 * read];
  p.lean = e(0, 0.12); p.look = 0.45 * read * (1 - up) - 0.05 * up; p.palm = [[0, 0.5 * k + 0.2, -1], null]; p.grip = [0.35, 0.25 + 0.2 * read];
  return p;
}
/** On the rungs of a ladder, screwing at something in front of the face. */
export function screws(t: number): Pose {
  const p = stand(), w = sin(t * 5.2), rest = max(0, sin(t * 0.55)) ** 6;
  p.hip = [-0.05, 0.93, 0]; p.lean = 0.08; p.feet = [[0.13, 0.08, 0.11], [0.13, 0.36, -0.11]];
  p.hands = [[0.42 - 0.1 * rest, 1.46 - 0.12 * rest, 0.05], [0.40, 1.40, -0.17]]; p.palm = [[0, -0.4, -1], [0.2, 0, 1]]; p.elbow = [0.5 + 0.25 * w * (1 - rest), 0.3]; p.grip = [0.9, 0.8]; p.look = -0.02; p.face = 0.05 * sin(t * 0.7);
  return p;
}
/** Rowing with one's back to the bow: `t` in strokes. In the frame of whoever sits there; the hips are at the height of the seat over their feet. */
export function rows(t: number, seat = 0.3): Pose {
  const u = t % 1, pull = u < 0.45 ? (1 - cos((u / 0.45) * PI)) / 2 : (1 + cos(((u - 0.45) / 0.55) * PI)) / 2, p = stand(), out = oar(t);
  p.hip = [0, seat + 0.1, 0]; p.seat = true; p.lean = 0.42 - 0.52 * pull; p.look = 0.05; p.feet = [[0.62, 0.09, 0.11], [0.62, 0.09, -0.11]]; p.toe = [0.35, 0.35];
  p.hands = [[out.x, out.y + seat, 0.17], [out.x, out.y + seat, -0.17]]; p.bar = [[0, 0, -1], [0, 0, 1]]; p.grip = [1, 1];
  return p;
}
/** Where the grip of an oar is during a stroke: ahead of the hips and over the seat. High while the blade is in the water. */
export const oar = (t: number) => { const u = t % 1, pull = u < 0.45 ? (1 - cos((u / 0.45) * PI)) / 2 : (1 + cos(((u - 0.45) / 0.55) * PI)) / 2, wet = u < 0.45 ? sin((u / 0.45) * PI) ** 0.5 : -(sin(((u - 0.45) / 0.55) * PI) ** 0.7); return { x: 0.60 - 0.36 * pull, y: 0.36 + 0.05 * wet, wet }; };
/** On a bench with the hands in the lap, or one of them holding a parasol. */
export function sits(seat: number, parasol: boolean, t: number, wave = 0): Pose {
  const p = stand(); p.hip = [0, seat + 0.1, 0]; p.seat = true; p.lean = -0.04 + 0.02 * sin(t * 0.8); p.feet = [[0.40, 0.08, 0.07], [0.42, 0.08, -0.07]];
  p.hands = [parasol ? [0.17, seat + 0.42, 0.16] : [0.24, seat + 0.23, 0.06], [0.22, seat + 0.22, -0.07]]; p.look = 0.02; p.face = 0.25 * sin(t * 0.31); if (parasol) { p.bar = [[-0.12, 1, 0.1], null]; p.grip = [1, 0.3]; }
  if (wave > 0) { const w = wave; p.hands[1] = [0.22 + 0.1 * w, seat + 0.22 + 0.62 * w, -0.07 - 0.22 * w + 0.07 * w * sin(t * 8)]; p.palm = [null, [1, 0, 0]]; p.hold = [1, w]; }
  return p;
}
export const nod = () => clip('bow');
