import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M } from '../../game/art';
import { HIP, type Pose } from '../../game/avatar';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { EYE } from '../../player/player';
import { lambert } from '../../render/materials';

import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';
import { flat } from './things';

/** Number 4: the lid of a chimney on a factory roof. Every puff lifts it, tack, tack. Without a lid the chimney finds out what else it can do. */
const Q = SPOTS.chimney, L = SPOTS.ladder, { sin, cos, min, max, hypot, floor, PI } = Math;
/** Rim of the flue over the roof. */
export const RIM = 1.12;
/** One round of the lid: three small hops, then a big one. */
export const ROUND = 3.3;
const HOPS: [at: number, long: number, high: number][] = [[0.25, 0.22, 0.035], [0.75, 0.24, 0.05], [1.2, 0.26, 0.06], [1.75, 1.0, 0.36]];
export const lift = (t: number) => { const q = ((t % ROUND) + ROUND) % ROUND; for (const [a, l, h] of HOPS) if (q > a && q < a + l) return h * sin(((q - a) / l) * PI) ** 0.7; return 0; };
/** High enough to get one's fingers under it. */
export const LOOSE = 0.13;
/** Rings that are on their way, how often one comes, and how long it lasts. */
const RINGS = 5, EVERY = 6.4, LAST = 30;

const tack = (v: number, big = false) => { if (v < 0.004) return; audio.tone(big ? 640 : 820, 0.10 * v, 0.035, 'triangle', 0, 0.001, big ? 420 : 610); audio.hiss(2400, 1.6, 0.11 * v, 0.02, 0, 0.001); if (big) audio.tone(210, 0.10 * v, 0.06, 'sine', 0, 0.002, 150); };
/** The chimney says it: a soft oh. */
const oh = (v: number) => { if (v < 0.004) return; audio.tone(138, 0.16 * v, 0.55, 'sine', 0, 0.09, 104); audio.hiss(420, 1.2, 0.12 * v, 0.5, 0, 0.1, 'bandpass', 260); };

export function chimney(g: Game, book: Book, glint: Glint) {
  const P = g.player, W = g.world, foot = { x: L.x - L.nx * 0.46, z: L.z - L.nz * 0.46 }, head = { x: L.x + L.nx * 0.95, z: L.z + L.nz * 0.95 }, yaw = Math.atan2(-L.nx, -L.nz), low = () => W.surface(foot.x - L.nx * 0.5, foot.z - L.nz * 0.5).y;
  let t = 0, was = 0, misses = 0, rec: THREE.Mesh | null = null, seed = 0;
  glint.add(4, () => (rec && !book.has(4) ? [Q.x, Q.roof + RIM + 0.05, Q.z] : null));
  { const c = (u: number, v: number): [number, number] => [L.x + L.nx * u - L.nz * v, L.z + L.nz * u + L.nx * v]; g.world.clearing([c(-6, -3.2), c(-0.3, -3.2), c(-0.3, 3.2), c(-6, 3.2)], { trees: true, furniture: true, cars: false }); }
  g.sites.add({ id: 'records-roof', x: Q.x, z: Q.z, r: 430, build() {
    const B = new Builder(Q.x, Q.roof, Q.z, Math.atan2(-L.nz, L.nx)), S = B.draw; // +x goes on from the ladder
    // A brick foot, a flue of old steel with a collar, two stays, and a pipe that comes from somewhere.
    B.box(0, 0.26, 0, 0.86, 0.52, 0.86, 0x8f4f3b, M.BRICK, 'b'); S.box(0, 0.55, 0, 0.98, 0.07, 0.98, 0xb9b0a0, M.CONCRETE); S.cyl(0, 0, 0.5, RIM, 0.142, 0.136, 20, 0x6d6f70, M.STEEL, false); S.cyl(0, 0, 0.5, RIM - 0.01, 0.118, 0.118, 20, 0x0d0c0b, 0, false);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2, b = ((i + 1) / 20) * PI * 2; S.quad([cos(a) * 0.136, RIM, -sin(a) * 0.136], [cos(b) * 0.136, RIM, -sin(b) * 0.136], [cos(b) * 0.112, RIM, -sin(b) * 0.112], [cos(a) * 0.112, RIM, -sin(a) * 0.112], 0x4d4f50, M.STEEL, true); }
    S.disc(0, 0, 0, 0.001, 3, 0); S.cyl(0, 0, RIM - 0.13, RIM - 0.10, 0.156, 0.156, 20, 0x57595a, M.STEEL); S.cyl(0, 0, 0.6, 0.61, 0.117, 0.117, 14, 0x060505);
    for (const s of [1, -1]) S.beam([0, RIM - 0.115, s * 0.15], [0.05, 0.58, s * 0.44], 0.012, 0x57595a); S.tube([[-0.4, 0.2, 0.2], [-1.5, 0.2, 0.2], [-1.5, 0.2, 2.6], [-1.5, -0.1, 2.6]], [0.06, 0.06, 0.06, 0.06], 8, 0x8b8f90, M.STEEL); B.block([[-1.56, 0.14], [-0.4, 0.14], [-0.4, 0.26], [-1.56, 0.26]], 0, 0.26);
    B.post(0, 0, 0.17, 0.4, RIM);
    // The ladder on the wall, with hoops from two and a half metres on, and its rails over the edge.
    const [lx, , lz] = B.local(L.x, 0, L.z), y0 = low() - Q.roof, X = lx - 0.17, rail = (s: number) => [[X, y0 + 0.05, lz + s * 0.23], [X, 0.95, lz + s * 0.23], [X + 0.12, 1.08, lz + s * 0.23], [X + 0.5, 1.08, lz + s * 0.23], [X + 0.58, 0.96, lz + s * 0.23], [X + 0.58, 0, lz + s * 0.23]], IR = 0x4b3f38;
    for (const s of [1, -1]) S.tube(rail(s), rail(s).map(() => 0.022), 6, IR, M.STEEL);
    for (let y = y0 + 0.3; y < 0.05; y += 0.3) S.tube([[X, y, lz - 0.23], [X, y, lz + 0.23]], [0.013, 0.013], 5, IR, M.STEEL);
    for (let y = y0 + 0.9; y < 0; y += 1.7) for (const s of [1, -1]) S.beam([X, y, lz + s * 0.23], [lx, y, lz + s * 0.23], 0.03, IR, M.STEEL);
    const hoop = (y: number) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * PI; return [X - sin(a) * 0.62, y, lz + cos(a) * 0.3]; }); for (let y = y0 + 2.6; y < 0.95; y += 0.95) S.tube(hoop(y), hoop(y).map(() => 0.011), 4, IR, M.STEEL, false); for (const i of [2, 4, 6]) { const [a, , b] = hoop(0)[i]; S.beam([a, y0 + 2.6, b], [a, 0.9, b], 0.02, IR, M.STEEL); }
    const { mesh } = record(4, {}, { uDust: { value: 0.55 } }); mesh.position.y = RIM + 0.004; mesh.visible = !book.has(4); rec = mesh;
    const smoke = rings(), flags = smoke.geometry.getAttribute('fade') as THREE.InstancedBufferAttribute, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), k = new THREE.Vector3(); smoke.visible = book.has(4);
    const root = new THREE.Group(), here = mesh; root.add(B.group(mesh), smoke); smoke.position.set(Q.x, Q.roof, Q.z); seed = t;
    return { root, solids: B.solids, update: (dt, d) => {
      if (!(dt > 0)) return; was = t; t += dt;
      const v = audio.near(Q.x, Q.z, 55) * (P.y > Q.roof - 4 ? 1 : 0.35), [wx, wz] = g.stage.conditions.wind, wind = min(1, 6 / (1 + hypot(wx, wz)));
      if (!book.has(4)) {
        const h = lift(t); here.position.y = RIM + 0.004 + h; here.rotation.set(0.5 * h * sin(t * 9), t * 0.4, 0.5 * h * cos(t * 7));
        for (const [a, l, high] of HOPS) { const c = (((t % ROUND) - a - l) + ROUND) % ROUND; if (c < dt) tack(v, high > 0.2); const o = (((t % ROUND) - a) + ROUND) % ROUND; if (o < dt && d < 170) { const n = high > 0.2 ? 9 : 2; for (let i = 0; i < n; i++) { const b = Math.random() * 7, f = 0.25 + Math.random() * 0.3; g.fx.add(Q.x + cos(b) * 0.13, Q.roof + RIM + 0.05, Q.z + sin(b) * 0.13, cos(b) * f + wx * 0.1, 0.5 + Math.random() * 0.7, sin(b) * f + wz * 0.1, 1.6 + Math.random() * 1.4, 0.10 + Math.random() * 0.1, 0xd9d8d4, high > 0.2 ? 0.3 : 0.16, 0.42, -0.12); } if (high > 0.2) audio.hiss(500, 0.7, 0.07 * v, 0.6, 0, 0.12); } }
        return;
      }
      smoke.visible = true;
      // From now on for good: one ring after the other. They widen, waver, lean with the wind and thin out.
      for (let i = 0; i < RINGS; i++) {
        const age = (((t - seed - 1.2 - i * EVERY) % (RINGS * EVERY)) + RINGS * EVERY) % (RINGS * EVERY), first = t - seed > 1.2 + i * EVERY, a = age / LAST;
        if (first && age < dt) oh(v * 1.4);
        if (!first || a > 1) { flags.setX(i, 0); smoke.setMatrixAt(i, m.makeScale(0, 0, 0)); continue; }
        const r = 0.13 + 3.1 * (1 - Math.exp(-age / 13)) * min(1, age / 0.8 + 0.15), y = RIM + 0.04 + 1.45 * age - 0.012 * age * age, s = 0.09 * age * (1 - wind) + 0.0045 * age * age, thick = 0.75 + 0.35 * a;
        p.set(wx * s, y, wz * s); q.setFromEuler(e.set(0.10 * sin(age * 0.5 + i) + 0.02 * wz * a, i * 1.9, 0.10 * cos(age * 0.43 + i * 2) - 0.02 * wx * a)); k.set(r, r * thick, r); smoke.setMatrixAt(i, m.compose(p, q, k)); flags.setX(i, min(1, age / 0.5) * (1 - a) ** 1.3);
      }
      smoke.instanceMatrix.needsUpdate = flags.needsUpdate = true;
    }, dispose: () => { if (rec === mesh) rec = null; } };
  } });

  /** Up or down the wall. E turns back. */
  const climb = (up: boolean) => {
    const y0 = low(), len = Q.roof - y0, from = { x: P.x, z: P.z, yaw: P.yaw }; let h = up ? 0 : len, way = up ? 1 : -1, a = 0, rung = floor(h / 0.3);
    P.autoRun = false; const turn = Math.atan2(sin(yaw - from.yaw), cos(yaw - from.yaw)); audio.play('step-metal', 0.6);
    g.act = {
      title: up ? 'Up the ladder' : 'Down the ladder', keys: [key('KeyE', 'E', 'Turn back')], why: 'Not on a ladder',
      update: (dt) => {
        if (g.input.hit('KeyE')) { g.input.eat('KeyE'); way = -way; }
        const b = min(1, a / 0.4); a += dt; const k = min(1, a / 0.4); P.x = from.x + (foot.x - from.x) * k; P.z = from.z + (foot.z - from.z) * k; P.yaw += turn * (k - b);
        const run = g.input.held('ShiftLeft', 'KeyW') ? 3.4 : 2.7; if (k >= 1) h = min(len, max(0, h + way * run * dt)); P.y = y0 + h; P.eyeY = P.y + EYE; P.vx = P.vy = P.vz = 0; P.grounded = true;
        const r = floor(h / 0.3); if (r !== rung) { rung = r; if (r % 2) audio.play('step-metal', 0.6); }
        if (k < 1 || (way > 0 ? h < len : h > 0)) return;
        if (way > 0) { P.x = head.x; P.z = head.z; P.y = W.floor(head.x, head.z, Q.roof + 0.6).y; } else { P.x = foot.x - L.nx * 0.5; P.z = foot.z - L.nz * 0.5; P.y = W.floor(P.x, P.z, y0 + 1).y; }
        P.eyeY = P.y + EYE; g.act = null;
      },
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, yaw + PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: rungs(h) }); },
      cancel: () => { if (P.y > y0 + 1 && g.act === null) { P.x = foot.x - L.nx * 0.5; P.z = foot.z - L.nz * 0.5; } },
    };
  };
  g.each.push(() => {
    if (!free(g) || Math.abs(P.x - Q.x) > 40 || Math.abs(P.z - Q.z) > 40) return;
    if (P.y > Q.roof - 0.5 && P.y < Q.roof + 1) {
      const d = hypot(P.x - head.x, P.z - head.z); if (d < 1.5) g.prompts.offer({ label: 'Climb down', dist: d, act: () => climb(false) });
      const c = hypot(P.x - Q.x, P.z - Q.z); if (rec && !book.has(4) && c < 1.75) g.prompts.offer({ label: 'Catch the lid', dist: c * 0.5, act: grab });
    } else { // a big house is loaded with its middle, which is a hundred meters from here: no ladder before there is a roof
      const d = hypot(P.x - foot.x + L.nx * 0.3, P.z - foot.z + L.nz * 0.3); if (d < 1.6 && P.y < low() + 1.2 && Math.abs(W.floor(head.x, head.z, Q.roof + 0.6).y - Q.roof) < 0.3) g.prompts.offer({ label: 'Climb up', dist: d, act: () => climb(true) }); }
  });
  /** It only comes off while it is up. Whoever misses it three times finds it a little easier. */
  const grab = () => {
    const h = max(lift(t), lift(t - 0.09), misses > 2 ? lift(t + 0.12) : 0, misses > 2 ? lift(t - 0.2) : 0);
    if (h < LOOSE || !rec) { misses++; tack(1, true); if (misses === 1 || misses % 3 === 0) g.hud.say(misses === 1 ? 'It sits tight between two puffs. Wait for a big one.' : 'Tack, tack, tack, and then a big one.', 4); return; }
    const m = rec, a = Math.atan2(P.x - Q.x, P.z - Q.z); takeRecord(g, book, { n: 4, from: { x: Q.x + sin(a) * 0.84, z: Q.z + cos(a) * 0.84 }, lies: flat(Q.x, Q.roof + RIM + max(0.15, m.position.y - RIM), Q.z, t * 0.4), dust: 1, color: 0x57534e, grab: () => { m.visible = false; seed = t + 2.2; was = t; }, done: () => { seed = min(seed, t); } });
  };
  void was;
}
/** Hands and feet on rungs that are 30 cm apart. */
function rungs(h: number): Pose {
  const on = (phase: number, from: number): [number, number] => { const c = h / 0.6 + phase, n = floor(c), u = max(0, (c - n) * 2 - 1); return [-0.09 * sin(u * PI), 0.6 * (n + u * u * (3 - 2 * u)) + from - h]; }, far = 0.29, [rx, ry] = on(0, 1.5), [lx, ly] = on(0.5, 1.2), [ax, ay] = on(0.5, 0), [bx, by] = on(0, 0.3), s = sin((h / 0.6) * PI * 2);
  return { hip: [-0.06, HIP, 0.02 * s], lean: 0.05, twist: 0.1 * s, look: -0.25, chest: [0, 0, 0.06 * s], hands: [[far + rx, ry, 0.13], [far + lx, ly, -0.13]], bar: [[0, 0, -1], [0, 0, 1]], feet: [[far - 0.1 + ax, ay + 0.09, 0.11], [far - 0.1 + bx, by + 0.09, -0.11]], toe: [0.08, 0.08], out: [0.1, 0.1] };
}
/** Rings of smoke: thick in the middle of the tube, nothing at its edges, never quite round. */
function rings() {
  const T = new THREE.TorusGeometry(1, 0.21, 9, 40).rotateX(PI / 2), geo = new THREE.InstancedBufferGeometry(); geo.index = T.index; for (const n of ['position', 'normal', 'uv']) geo.setAttribute(n, T.getAttribute(n)); geo.setAttribute('fade', new THREE.InstancedBufferAttribute(new Float32Array(RINGS), 1));
  const m = lambert({
    name: 'smokering', vHead: 'attribute float fade;\nvarying float vF;\nvarying vec2 vRing;',
    vBegin: 'vF = fade; vRing = uv; float ga = uv.x * 6.2832; transformed += normal * (0.05 * sin(ga * 3.0 + uTime * 0.7) + 0.04 * sin(ga * 5.0 - uTime * 0.9)); transformed.y += 0.05 * sin(ga * 2.0 + uTime * 0.5);',
    fHead: 'varying float vF;\nvarying vec2 vRing;',
    color: 'float e = abs(dot(n, V)), curl = 0.86 + 0.14 * sin(vRing.y * 12.566 + vRing.x * 50.0 + uTime * 1.5); diffuseColor.rgb = vec3(0.80, 0.80, 0.79) * curl; diffuseColor.a = vF * smoothstep(0.05, 0.95, e) * 0.86; glow = mix(vec3(0.34, 0.35, 0.36) * curl * (0.4 + 0.6 * e), vec3(0.09, 0.09, 0.10), uNight);',
  }, { transparent: true, depthWrite: false });
  m.userData.own = true; const o = new THREE.InstancedMesh(geo, m, RINGS); o.frustumCulled = false; o.renderOrder = 6; o.name = 'smoke-rings'; return o;
}
