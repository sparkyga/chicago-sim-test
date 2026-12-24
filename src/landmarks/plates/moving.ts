import * as THREE from 'three';
import { Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { talk } from '../../core/murmur';
import { M, solid } from '../../game/art';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { bowlOf } from './things';
import { lathe } from './lathe';
import { atan2, cos, Once, PI, type Play, sin, type Stage } from './stage';

/** The river at Goose Island, on somebody's moving day. */
const OUT = 8.6, PACE = 1.22, FROM = 17.5;

const chair = (S: Shape) => {
  const c = 0x7c3b34, d = 0x693029; S.box(0, 0.28, 0, 0.78, 0.3, 0.62, d, M.FABRIC); S.box(0.03, 0.46, 0, 0.66, 0.13, 0.58, c, M.FABRIC); S.box(-0.34, 0.74, 0, 0.2, 0.86, 0.72, c, M.FABRIC); for (const s of [1, -1]) { S.box(0.02, 0.45, s * 0.42, 0.8, 0.5, 0.2, c, M.FABRIC); S.tube([[-0.38, 0.72, s * 0.42], [0.43, 0.70, s * 0.42]], [0.115, 0.115], 8, c, M.FABRIC); } S.quad([-0.232, 1.17, 0.26], [-0.232, 1.17, -0.26], [-0.232, 0.9, -0.24], [-0.232, 0.9, 0.24], 0xf2ecdc, M.FABRIC, true);
};
const floorlamp = (S: Shape) => { lathe(S, [[0.17, -0.04, 0x8a7340, M.METAL], [0.17, 0.0], [0.03, 0.03], [0.016, 0.06], [0.016, 1.42], [0.0, 1.43]], 12); lathe(S, [[0.27, 1.24, 0xffe2a4, M.LIT], [0.15, 1.6, 0xffe2a4, M.LIT]], 14); lathe(S, [[0.15, 1.6, 0xffeec4, M.LIT], [0.27, 1.24]], 14); S.box(0.1, 1.17, 0.05, 0.006, 0.17, 0.006, 0xd8c890); };
const rug = (S: Shape) => { const n = 9, p = (i: number, j: number) => { const x = -0.95 + (i / n) * 1.9, z = -0.6 + j * 0.3; return [x, 0.05 + 0.03 * sin(i * 1.4) * (Math.abs(x) / 0.95), z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const edge = i === 0 || i === n - 1 || j === 0 || j === 3; S.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), edge ? 0x2d3f63 : (i + j) % 2 ? 0xa8332a : 0xbd4a34, M.FABRIC, true); } for (const s of [1, -1]) for (let j = 0; j < 12; j++) S.box(s * 0.99, 0.05, -0.57 + j * 0.104, 0.08, 0.008, 0.016, 0xe7dcc0); };
/** A cat that lies like a loaf. The head is a part of its own, because it has seen something. */
const loaf = (S: Shape) => { const c = 0x3c3a3a; S.ball(0, 0.13, 0, 0.23, 0.13, 0.13, 12, c); S.ball(0.11, 0.14, 0, 0.13, 0.12, 0.115, 10, c); S.tube([[-0.2, 0.06, 0.03], [-0.18, 0.04, 0.14], [0.02, 0.035, 0.17], [0.12, 0.035, 0.15]], [0.034, 0.032, 0.028, 0.018], 7, c); for (const s of [1, -1]) S.ball(0.21, 0.03, s * 0.05, 0.045, 0.028, 0.03, 7, 0xf0ece4); };
const catHead = (S: Shape) => { const c = 0x3c3a3a; S.ball(0, 0.05, 0, 0.082, 0.074, 0.084, 11, c); S.ball(0.062, 0.028, 0, 0.034, 0.026, 0.036, 8, 0xf0ece4); S.box(0.098, 0.040, 0, 0.01, 0.01, 0.014, 0xc77a72); for (const s of [1, -1]) { S.tri([0.02, 0.10, s * 0.065], [-0.015, 0.10, s * 0.022], [0, 0.17, s * 0.056], c); S.tri([-0.015, 0.10, s * 0.022], [0.02, 0.10, s * 0.065], [0, 0.17, s * 0.056], c); S.ball(0.068, 0.062, s * 0.036, 0.012, 0.015, 0.014, 6, 0xd9c04a, M.SHOW); S.box(0.080, 0.062, s * 0.037, 0.004, 0.018, 0.005, 0x16130f); } };
const tub = (S: Shape) => {
  const n = 20, P = (r: number, y: number, a: number) => [cos(a) * r * 0.86 + (cos(a) < 0 ? -0.04 * y : 0), y + (cos(a) < 0 && y > 0.5 ? 0.09 * -cos(a) : 0), sin(a) * r * 0.42], prof: [number, number, number][] = [[0.55, -0.02, 0xf1eee6], [0.85, 0.16, 0xf1eee6], [0.95, 0.52, 0xf1eee6], [1.02, 0.56, 0xfaf8f2], [0.99, 0.60, 0xfaf8f2], [0.92, 0.56, 0xfaf8f2], [0.8, 0.2, 0xe4e0d6], [0.5, 0.12, 0xe4e0d6]];
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, [r0, y0] = prof[j], [r1, y1, c] = prof[j + 1]; S.quad(P(r0, y0, b), P(r0, y0, a), P(r1, y1, a), P(r1, y1, b), c, M.GLOSS); }
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; S.tri(P(0.5, 0.12, b), P(0.5, 0.12, a), [0, 0.12, 0], 0xe4e0d6, M.GLOSS); }
  S.tube([[0.93, 0.56, 0.05], [0.93, 0.74, 0.05], [0.80, 0.76, 0.05], [0.78, 0.70, 0.05]], [0.018, 0.018, 0.018, 0.02], 7, 0xb9bec2, M.METAL); for (const s of [1, -1]) S.ball(0.93, 0.62, 0.05 + s * 0.09, 0.03, 0.03, 0.03, 6, 0xb9bec2, M.METAL);
};
const frontdoor = (S: Shape) => {
  const c = 0x285243, y0 = -0.1; S.box(0, y0 + 1.04, 0, 0.05, 2.08, 0.92, c, M.GLOSS); for (const s of [1, -1]) S.box(0, y0 + 1.04, s * 0.49, 0.13, 2.16, 0.08, 0xf0ece2); S.box(0, y0 + 2.12, 0, 0.13, 0.09, 1.06, 0xf0ece2); S.box(0.02, y0 + 0.02, 0, 0.3, 0.05, 1.12, 0x9a958c, M.STONE);
  for (const d of [1, -1]) { for (const [y, h] of [[0.45, 0.6], [1.15, 0.5]]) for (const s of [1, -1]) S.box(d * 0.026, y0 + y, s * 0.2, 0.012, h, 0.28, 0x31614f, M.GLOSS); S.box(d * 0.028, y0 + 1.72, 0, 0.012, 0.32, 0.62, 0xffdf9c, M.LIT); S.box(d * 0.034, y0 + 0.82, 0, 0.012, 0.05, 0.24, 0xc7a24a, M.METAL); S.ball(d * 0.06, y0 + 1.0, 0.36, 0.034, 0.034, 0.034, 8, 0xc7a24a, M.METAL); }
  S.box(0.2, y0 + 0.055, 0, 0.36, 0.02, 0.62, 0x8a6a42, M.FABRIC);
};
/** A broom: the stick along y, the hands at 0 and 0.62, the bristles far below. */
const broom = (S: Shape) => { S.cyl(0, 0, -1.0, 0.72, 0.014, 0.013, 7, 0xb58a52); lathe(S, [[0.10, -1.42, 0xd9b65c], [0.075, -1.12, 0xd9b65c], [0.03, -0.98, 0xb03a2e], [0.02, -0.92, 0xb03a2e]], 9, 0, 0, 0.45); };

export function moving(s: Stage): Play {
  const m = s.side(OUT, FROM * 0.94, 1, -1), once = new Once(), P = s.g.player, turn = m > 0 ? PI : 0; // +x of a model points downstream
  const make = (draw: (S: Shape) => void) => { const S = new Shape(); draw(S); const o = new THREE.Group(); o.add(solid(S)); s.root.add(o); return o; };
  const lampLight = bowlOf(0xffd98c, 1.6);
  const things = [{ o: make(chair), at: 0, f: 0, tilt: -0.1, yaw: 0.7, low: -0.16 }, { o: make(floorlamp), at: 6.4, f: 1.2, tilt: 0.16, yaw: 0, low: -0.1 }, { o: make(rug), at: 13, f: -0.6, tilt: 0, yaw: 0.25, low: 0 }, { o: make(tub), at: 21, f: -1.3, tilt: 0, yaw: 0, low: -0.17 }, { o: make(frontdoor), at: 38.5, f: -0.2, tilt: -0.07, yaw: PI / 2 + 0.25, low: 0 }];
  things[1].o.add(lampLight); lampLight.position.y = 1.42;
  const cat = new Shape(), head = new Shape(); loaf(cat); catHead(head); const C = solid(cat), H = solid(head), F = new THREE.Group(); C.position.set(0.1, 0.06, 0); H.position.set(0.31, 0.24, 0); F.add(C, H); F.scale.setScalar(1.25); things[2].o.add(F);
  const B = new Shape(); broom(B); const stick = solid(B); s.root.add(stick); stick.visible = false;
  const rower = s.person({ mode: 'sit', scale: 1 }, { wear: WEAR.cap | WEAR.vest, top: 0x51758c, accent: 0xb5482f, low: 0x3a3f46 }), S = new Sketch(), hands = [new THREE.Vector3(), new THREE.Vector3()], low = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), W2 = new THREE.Vector3();
  let clock = 0, greet = 0;
  /** One stroke in 2.6 s, on the side of the bench. In the frame of the rower: forward, up, right. */
  const side = m > 0 ? 1 : -1, stroke = (t: number) => { const a = (t / 2.6) * 2 * PI, fore = cos(a), lift = Math.max(0, -sin(a)); low.set(0.42 * fore + 0.05, -0.42 + 0.34 * lift, side * 0.82); up.set(-0.12 * fore + 0.22, 0.93 + 0.05 * lift, side * -0.06); return a; };
  rower.pose = () => { stroke(clock); S.rest(); const lean = 0.12 + 0.15 * cos((clock / 2.6) * 2 * PI); S.hip(-0.18, 0.26, 0); S.p.seat = true; S.p.lean = lean; S.p.twist = side * -0.18 * cos((clock / 2.6) * 2 * PI); S.foot(0, 0.52, 0.22, 0.12, -0.5); S.foot(1, 0.52, 0.22, -0.12, -0.5); dir.copy(up).sub(low).normalize(); const near = side > 0 ? 0 : 1, g = (i: 0 | 1, k: number) => { W2.copy(up).addScaledVector(dir, -k); S.hand(i, W2.x, W2.y, W2.z); S.p.grip[i] = 1; }; g((1 - near) as 0 | 1, 0.03); g(near as 0 | 1, 0.56); if (greet > 0.02) { const i = (1 - near) as 0 | 1; void i; S.p.look = 0.05; } return S.p; };
  void hands; void atan2;
  return { length: 68, gift: 53, step(t, dt) {
    clock += dt;
    things.forEach((q, i) => {
      const w = m * (FROM - PACE * (t - q.at) + 0.4 * sin(t * 0.21 + i)), on = t >= q.at && Math.abs(w) < FROM + 0.8, [x, z] = s.at(OUT + q.f + 0.5 * sin(t * 0.17 + i * 2), w); q.o.visible = on; if (!on) { if (i === 3) { stick.visible = false; rower.hidden = true; } return; }
      const y = 0.02 + q.low + 0.05 * sin(t * 1.5 + i * 1.7) + 0.02 * sin(t * 2.7 + i), a = s.yaw + turn + (i === 3 ? 0.04 * sin(clock * 2.4) : q.yaw + 0.25 * sin(t * 0.26 + i));
      q.o.position.set(x, y, z); q.o.rotation.set(0.05 * sin(t * 1.3 + i), a, q.tilt + 0.05 * sin(t * 1.1 + i * 2), 'YXZ');
      if (Math.floor(t * 1.6 + i * 0.3) !== Math.floor((t - dt) * 1.6 + i * 0.3)) s.g.fx.foam.add(x + (s.rnd() - 0.5), 0.05, z + (s.rnd() - 0.5), 0.5, 2.2, 0.5, 0.35);
      if (i === 2) { // it looks at whoever sits there, all the way past
        const b = Math.atan2(-(P.z - z), P.x - x) - a, r = Math.atan2(sin(b), cos(b)); H.rotation.y += (Math.max(-1.9, Math.min(1.9, r)) - H.rotation.y) * Math.min(1, dt * 2.2);
      }
      if (i === 3) {
        Object.assign(rower, { x, y: y + 0.12, z, yaw: a - PI / 2, hidden: false }); greet = t > 32.6 && t < 37.5 ? 1 : 0; rower.look = greet ? { x: P.x, y: P.y + 1.2, z: P.z } : null;
        stroke(clock); dir.copy(up).sub(low).normalize(); const c = cos(a), e = sin(a), k = rower.scale, X = up.x * k, Z = up.z * k; stick.visible = true; stick.position.set(x + X * c + Z * e, y + 0.12 + up.y * k, z - X * e + Z * c); W2.set(dir.x * c + dir.z * e, dir.y, -dir.x * e + dir.z * c); stick.quaternion.setFromUnitVectors(Y, W2);
        once.at(clock, Math.floor(clock / 2.6) * 2.6 + 0.4, () => { const L = s.near(x, z, 60); audio.hiss(900, 0.5, 0.09 * L, 0.5, 0, 0.12, 'bandpass', 420); s.g.fx.foam.add(x + (side * e) * 0.8, 0.05, z + side * c * 0.8, 0.5, 1.6, 1, 0.6); s.hush(); });
      }
    });
    if (s.narrow) { const q = things.filter((e) => e.o.visible && t > e.at + 5).at(-1); if (q) s.glance(q.o.position.x, 1.2, q.o.position.z, dt, 1); }
    once.at(t, 33.4, () => { const [x, z] = [rower.x, rower.z]; talk(s.g, 'Somebody in a bathtub', 'Morning.', { hz: 132, quick: 0.8 }, [P.x + (x - P.x) * 0.25, P.z + (z - P.z) * 0.25]); });
    once.at(t, 52.2, () => { for (const a of [0, 0.22, 0.44]) { const L = s.near(things[4].o.position.x, things[4].o.position.z, 60); audio.tone(170, 0.16 * L, 0.07, 'triangle', a, 0.002, 120); audio.hiss(700, 1, 0.10 * L, 0.03, a); s.hush(); } });
  } };
}
