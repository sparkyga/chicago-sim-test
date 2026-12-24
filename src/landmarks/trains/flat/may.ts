import * as THREE from 'three';
import type { Motion } from '../../../anim/clips';
import { Body } from '../../../anim/rig';
import { pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { lambert } from '../../../render/materials';
import { People } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { FLOOR } from '../line';
import { rides } from './deck';
import { abs, cos, dice, ease, hypot, max, min, mix, once, PI, sin, speaker } from './kit';
import { place, type Month, type Scene } from './month';
import { Worn } from './worn';

/** Where the grass lies, how high it grows and how high it is behind the mower, seconds until it is that high again. He walks up one half and down the other. */
const X0 = -5.35, X1 = 5.35, HZ = 1.24, TALL = 0.27, SHORT = 0.045, SOIL = 0.05, PACE = 0.62, SPOT = 0.42, TURN = 2.4, WAY = (X1 - X0 - 1.5) / PACE, ROUND = 2 * (WAY + TURN), GROW = ROUND * 0.98;
/** Where he is `t` seconds into his round: x, z, how far he is turned to the left, and whether he pushes. */
function walk(t: number): { x: number; z: number; a: number; go: number } {
  const u = ((t % ROUND) + ROUND) % ROUND, A = X0 + 0.75, B = X1 - 0.75;
  if (u < WAY) return { x: mix(A, B, u / WAY), z: SPOT, a: 0, go: 1 };
  if (u < WAY + TURN) { const k = ease((u - WAY) / TURN); return { x: B + 0.25 * sin(k * PI), z: mix(SPOT, -SPOT, k), a: k * PI, go: 0.3 }; }
  if (u < 2 * WAY + TURN) return { x: mix(B, A, (u - WAY - TURN) / WAY), z: -SPOT, a: PI, go: 1 };
  const k = ease((u - 2 * WAY - TURN) / TURN); return { x: A - 0.25 * sin(k * PI), z: mix(-SPOT, SPOT, k), a: PI + k * PI, go: 0.3 };
}
/** Seconds since the mower, which runs `HEAD` metres ahead of him, was at a place. The shader does the same. */
const HEAD = 0.62;

const GRASS = /* glsl */ `
  float since(vec2 p, float t) { float far = p.y > 0.0 ? (p.x - ${(X0 + 0.75 + HEAD).toFixed(3)}) / ${PACE.toFixed(3)} : ${(WAY + TURN).toFixed(3)} + (${(X1 - 0.75 - HEAD).toFixed(3)} - p.x) / ${PACE.toFixed(3)}; return mod(t - far, ${ROUND.toFixed(3)}); }
  float tall(vec2 p, float t) { float k = clamp(since(p, t) / ${GROW.toFixed(3)}, 0.0, 1.0); return mix(${SHORT.toFixed(3)}, ${TALL.toFixed(3)}, k * k * (1.6 - 0.6 * k)); }`;
/** Blades in tufts, each three leaves, that know by themselves when they were cut. */
function lawn() {
  const r = dice(77), pos: number[] = [], nrm: number[] = [], at: number[] = [], idx: number[] = [], u = { uMow: { value: 0 }, uLean: { value: new THREE.Vector2() } };
  for (let x = X0 + 0.03; x < X1 - 0.02; x += 0.105) for (let z = -HZ + 0.04; z < HZ - 0.02; z += 0.105) {
    const px = x + (r() - 0.5) * 0.09, pz = z + (r() - 0.5) * 0.09, h = 0.75 + 0.45 * r(), tone = r(); for (let k = 0; k < 3; k++) { const a = r() * PI * 2, c = cos(a), s = sin(a), w = 0.012 + 0.008 * r(), o = 0.035 * r(), bx = px + c * o, bz = pz + s * o, i = pos.length / 3, l = 0.05 + 0.05 * r(); pos.push(bx - s * w, 0, bz + c * w, bx + s * w, 0, bz - c * w, bx + c * l, h, bz + s * l); for (let e = 0; e < 3; e++) { nrm.push(c * 0.35, 0.9, s * 0.35); at.push(px, pz, tone); } idx.push(i, i + 1, i + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('root', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(idx);
  const mat = lambert({ name: 'flatcar-grass', uniforms: u, vHead: `attribute vec3 root; uniform float uMow; uniform vec2 uLean; varying vec3 vBlade;${GRASS}`,
    vBegin: `float H = tall(root.xy, uMow), up = position.y; float gust = sin(uTime * 3.1 + root.x * 1.9 + root.y * 2.3) * 0.5 + sin(uTime * 5.3 + root.x * 4.1) * 0.3; transformed.y = up * H; transformed.xz = mix(root.xy, position.xz, 0.55 + 0.45 * min(1.0, H * 5.0)) ; transformed.xz += up * H * (uLean + vec2(0.16, 0.12) * gust); vBlade = vec3(up, root.z, H);`, fHead: 'varying vec3 vBlade;',
    color: 'vec3 c = mix(vec3(0.05, 0.16, 0.025), mix(vec3(0.16, 0.42, 0.05), vec3(0.30, 0.50, 0.09), vBlade.y), 0.25 + 0.75 * vBlade.x); if (vBlade.z < 0.1) c = mix(c, vec3(0.34, 0.55, 0.13), 0.45); diffuseColor.rgb = weathered(c, vec3(0.0, 0.7, 0.0), vBlade.yx * 3.0, 0.5); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.6));' }, { side: THREE.DoubleSide });
  mat.userData.own = true; const m = new THREE.Mesh(g, mat); m.position.y = FLOOR + SOIL; m.frustumCulled = false; m.receiveShadow = true; return { m, u };
}

/** Earth in a frame of boards, a picket fence at each end, a mailbox, a garden chair, a birdbath, tulips: whatever belongs to a front yard. */
function yard() {
  const S = new Shape(), y = FLOOR, B = y + SOIL, white = 0xf2efe6;
  S.quad([X0, B - 0.004, HZ], [X1, B - 0.004, HZ], [X1, B - 0.004, -HZ], [X0, B - 0.004, -HZ], 0x3c5a24, M.MOWN); for (const s of [1, -1]) { S.box((X0 + X1) / 2, y + 0.035, s * (HZ + 0.015), X1 - X0, 0.09, 0.035, 0x7f6040, M.BOARDS, 'b'); S.box(s > 0 ? X1 : X0, y + 0.035, 0, 0.035, 0.09, 2 * HZ, 0x7f6040, M.PLANKS, 'b'); }
  for (const x of [X0 - 0.13, X1 + 0.13]) for (let i = 0; i < 17; i++) { const z = -1.2 + i * 0.15; if (abs(z) < 0.32) continue; S.box(x, y + 0.36, z, 0.022, 0.72, 0.085, white, 0, 'b'); S.quad([x + 0.011, y + 0.72, z + 0.0425], [x + 0.011, y + 0.72, z - 0.0425], [x + 0.011, y + 0.79, z], [x + 0.011, y + 0.79, z], white, 0, true); } for (const x of [X0 - 0.13, X1 + 0.13]) for (const s of [1, -1]) for (const h of [0.2, 0.55]) S.box(x + (x > 0 ? 0.022 : -0.022), y + h, s * 0.8, 0.022, 0.06, 0.88, white);
  // The mailbox, with its flag up.
  S.box(5.72, y + 0.5, 0.62, 0.075, 1.0, 0.075, 0x8a6a48, M.BOARDS, 'b'); S.tube([[5.55, y + 1.09, 0.62], [5.93, y + 1.09, 0.62]], [0.1, 0.1], 14, 0x3a4a56, M.GLOSS); S.box(5.74, y + 1.04, 0.62, 0.38, 0.1, 0.2, 0x3a4a56, M.GLOSS); S.box(5.7, y + 1.2, 0.735, 0.02, 0.2, 0.012, 0xd8342a); S.box(5.75, y + 1.28, 0.735, 0.1, 0.06, 0.012, 0xd8342a);
  // Shells of steel to sit in, one mint, one red; between them a table with lemonade.
  for (const [x, z, c] of [[-6.05, 0.62, 0x7fc4a8], [-6.05, -0.62, 0xd8584a]] as const) { S.at(x, y, z, 0); const p = (u: number, v: number) => { const w = 0.27 * (v > 0.5 ? 1 - 0.35 * ((v - 0.5) / 0.5) ** 3 : 1); return v < 0.5 ? [0.24 - v * 0.9, 0.44 - 0.07 * sin(v * 2 * PI) - 0.05 * (1 - u * u) * sin(v * 2 * PI * 0.5), u * w] : [-0.2 - (v - 0.5) * 0.34, 0.42 + (v - 0.5) * 1.0, u * w]; }; for (let i = 0; i < 10; i++) for (let k = 0; k < 6; k++) { const v0 = i / 10, v1 = (i + 1) / 10, u0 = -1 + k / 3, u1 = u0 + 1 / 3; S.quad(p(u1, v0), p(u0, v0), p(u0, v1), p(u1, v1), k % 2 && i > 4 ? white : c, M.GLOSS, true); } for (const s of [1, -1]) S.tube([[-0.36, 0.02, 0.27 * s], [0.24, 0.02, 0.27 * s], [0.3, 0.1, 0.28 * s], [0.26, 0.62, 0.3 * s], [0.18, 0.66, 0.3 * s], [-0.22, 0.62, 0.29 * s]], [0.014, 0.014, 0.014, 0.014, 0.018, 0.016], 6, white, M.GLOSS); S.at(0, 0, 0); }
  S.cyl(-6.02, 0, y + 0.44, y + 0.47, 0.2, 0.2, 14, white, M.GLOSS); S.cyl(-6.02, 0, y, y + 0.44, 0.02, 0.02, 6, white); S.cyl(-6.02, 0, y, y + 0.02, 0.14, 0.12, 12, white); S.cyl(-6.06, 0.05, y + 0.47, y + 0.68, 0.055, 0.065, 10, 0xf2dc6a, M.GLOSS); for (const z of [-0.09]) S.cyl(-5.95, z, y + 0.47, y + 0.58, 0.026, 0.032, 8, 0xf2dc6a, M.GLOSS);
  // A small maple in a barrel with a tire on a rope, which belongs to a bigger tree. Tulips along the front.
  S.cyl(6.35, -0.75, y, y + 0.36, 0.24, 0.27, 12, 0x8a6240, M.PLANKS); for (const h of [0.08, 0.28]) S.cyl(6.35, -0.75, y + h, y + h + 0.03, 0.275, 0.275, 12, 0x3a3f42, 0, false); S.tube([[6.35, y + 0.34, -0.75], [6.32, y + 1.0, -0.74], [6.38, y + 1.6, -0.76]], [0.05, 0.04, 0.025], 7, 0x6f5540); { const r = dice(12); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.32 * Math.sqrt(r()), h = 1.42 + 0.55 * r(); S.ball(6.36 + cos(a) * q * 0.9, y + h, -0.75 + sin(a) * q, 0.21, 0.17, 0.21, 7, [0x5f9a3a, 0x6fa944, 0x518a34][i % 3], M.FOLIAGE); } }
  for (let i = 0; i < 26; i++) { const x = 6.3 + (i % 5) * 0.14, z = -0.02 + Math.floor(i / 5) * 0.2 + 0.05 * (i % 2), h = 0.28 + 0.07 * abs(sin(i * 2.1)), c = [0xe0403a, 0xf2c234, 0xe87fa8, 0xf4efe2][(i * 3) % 4]; S.beam([x, y + 0.04, z], [x + 0.01, y + h, z], 0.009, 0x4f8a3a); S.ball(x + 0.01, y + h + 0.03, z, 0.026, 0.042, 0.026, 6, c, 0, -1, 0.75); S.tri([x, y + 0.04, z], [x + 0.05, y + 0.18, z + 0.04], [x + 0.02, y + 0.05, z + 0.02], 0x4f8a3a); S.tri([x + 0.02, y + 0.05, z + 0.02], [x + 0.05, y + 0.18, z + 0.04], [x, y + 0.04, z], 0x4f8a3a); }
  S.box(6.58, y + 0.03, 0.5, 0.78, 0.06, 1.24, 0x4a3524);
  // A flamingo keeps the other corner, and a hose lies ready.
  for (const [x, z, a] of [[-6.72, 1.02, 0.6], [-6.78, -1.04, -0.5]]) { S.at(x, y, z, a); S.beam([0, 0, 0.02], [0, 0.42, 0.02], 0.01, 0x9aa2a6); S.beam([0, 0, -0.03], [0.02, 0.42, -0.03], 0.01, 0x9aa2a6); S.ball(0, 0.5, 0, 0.16, 0.1, 0.075, 10, 0xf07aa0, M.GLOSS); S.tube([[0.1, 0.53, 0], [0.2, 0.62, 0], [0.16, 0.76, 0], [0.22, 0.84, 0], [0.28, 0.8, 0]], [0.035, 0.026, 0.022, 0.03, 0.02], 7, 0xf07aa0, M.GLOSS); S.ball(0.3, 0.775, 0, 0.018, 0.028, 0.014, 6, 0x1c1c1c); S.at(0, 0, 0); }
  return S;
}
/** The kind without a motor: five blades on a reel between two wheels, and a long wooden handle. x ahead, at the axle. */
function mower() {
  const S = new Shape(), R = new Shape(), red = 0xc23a2c; for (const s of [1, -1]) { S.tube([[0, 0.13, 0.27 * s - 0.02 * s], [0, 0.13, 0.27 * s + 0.02 * s]], [0.13, 0.13], 18, 0x24282a); S.tube([[0, 0.13, 0.27 * s - 0.021 * s], [0, 0.13, 0.27 * s + 0.023 * s]], [0.1, 0.1], 14, red, M.GLOSS); S.box(-0.02, 0.15, 0.225 * s, 0.24, 0.12, 0.018, red, M.GLOSS); S.beam([-0.08, 0.16, 0.225 * s], [-0.36, 0.44, 0.03 * s], 0.022, red); }
  S.box(-0.09, 0.05, 0, 0.05, 0.02, 0.44, 0x9aa2a6, M.METAL); S.tube([[-0.14, 0.06, -0.22], [-0.14, 0.06, 0.22]], [0.03, 0.03], 8, 0x9a7650); S.beam([0.1, 0.2, -0.22], [0.1, 0.2, 0.22], 0.022, red); S.beam([-0.34, 0.42, 0], [-0.86, 0.9, 0], 0.034, 0xb98a55); S.beam([-0.86, 0.9, -0.24], [-0.86, 0.9, 0.24], 0.034, 0xb98a55);
  S.tube([[-0.5, 0.2, -0.21], [-0.5, 0.2, 0.21]], [0.012, 0.012], 5, 0x9aa2a6); for (const [a, b, c, d] of [[-0.16, 0.09, -0.56, 0.07], [-0.56, 0.07, -0.6, 0.32], [-0.16, 0.09, -0.16, 0.28]]) S.quad([a, b, -0.21], [a, b, 0.21], [c, d, 0.21], [c, d, -0.21], 0x6f7d5a, M.FABRIC, true); for (const s of [1, -1]) S.quad([-0.16, 0.09, 0.21 * s], [-0.56, 0.07, 0.21 * s], [-0.6, 0.32, 0.21 * s], [-0.16, 0.28, 0.21 * s], 0x6f7d5a, M.FABRIC, true); // the bag
  for (let b = 0; b < 5; b++) for (let i = 0; i < 8; i++) { const p = (k: number, r: number) => { const a = (b / 5) * 2 * PI + (k / 8) * 1.1; return [cos(a) * r, sin(a) * r, -0.21 + k * 0.0525]; }; R.quad(p(i, 0.088), p(i + 1, 0.088), p(i + 1, 0.068), p(i, 0.068), 0xb9c1c5, M.METAL, true); } for (const s of [-0.12, 0.12]) R.tube([[0, 0, s - 0.004], [0, 0, s + 0.004]], [0.075, 0.075], 5, red);
  const g = new THREE.Group(), reel = rides(R, false, true); reel.position.y = 0.13; g.add(rides(S, false, true), reel); return { g, reel };
}
/** Both hands on the handle, over legs that walk by themselves. */
const ARMS = new Body(); pose(ARMS, { hip: [0, 0.9, 0], lean: 0.2, hands: [[0.44, 0.94, 0.17], [0.44, 0.94, -0.17]], bar: [[0, 0, -1], [0, 0, -1]], grip: [0.9, 0.9], feet: [[0, 0.075, 0.09], [0, 0.075, -0.09]], look: 0.34 });
const PUSH: Motion = { length: 1, loop: true, sample: (_, o) => { o.hips.set(ARMS.hips); o.q.set(ARMS.q); } };
const brim = (S: Shape) => { S.tube([[-0.01, 0.175, 0], [-0.01, 0.185, 0]], [[0.205, 0.2], [0.2, 0.195]], 18, 0xd9c08a, M.FABRIC); S.tube([[-0.01, 0.185, 0], [-0.012, 0.275, 0], [-0.012, 0.285, 0]], [[0.139, 0.131], [0.118, 0.112], [0.09, 0.085]], 16, 0xd9c08a, M.FABRIC); S.tube([[-0.01, 0.187, 0], [-0.01, 0.213, 0]], [[0.1405, 0.1325], [0.136, 0.128]], 16, 0x3a5a78, 0, false); for (const s of [1, -1]) S.tube([[0.12, 0.062, 0.003 * s], [0.114, 0.056, 0.03 * s], [0.1, 0.05, 0.045 * s]], [0.011, 0.012, 0.005], 6, 0xd8d4ca, M.FABRIC); };
const braces = (S: Shape) => { for (const s of [1, -1]) S.tube([[0.118, -0.1, 0.075 * s], [0.128, 0.05, 0.07 * s], [0.085, 0.215, 0.075 * s], [-0.02, 0.243, 0.07 * s], [-0.105, 0.17, 0.05 * s], [-0.115, -0.08, 0.03 * s]], Array(6).fill([0.017, 0.006]), 6, 0x9c3b30); };

/** A lawn, and a man who mows it, end to end. */
export function may(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(1, 160, 160), grass = lawn(), push = mower(), V = new THREE.Vector3();
  root.add(rides(yard()), grass.m); world.add(people.root, push.g); push.g.matrixAutoUpdate = false;
  const man = people.add({ x: 0, y: -99, z: 0, mode: 'walk', phase: 0.4, keen: true, scale: 1.0, folk: { skin: 0xe3ad88, hair: 0xd8d4ca, top: 0xe6e0cf, low: 0x55606a, accent: 0xd9c08a, wear: 0 } }), worn = new Worn([{ p: man, bone: 'head', draw: brim }, { p: man, bone: 'chest', draw: braces }]); world.add(worn.mesh);
  const say = speaker(g, 'Walt', { hz: 112, rough: 0.3, quick: 0.82 }), M4 = new THREE.Matrix4(); let mt = 0, key = -1, click = 0, hold = 0, lean = 0, chat = 0;

  /** He is done at Armitage: the train arrives there when he arrives at the front fence for the last time. */
  const plan = (s: Scene) => { const A = s.tr.line.halts.find((h) => h.id === 'armitage')!; return s.tr.t - (A.from + 4) + WAY + 40 * ROUND; };
  return {
    id: 5, root, world, tones: [0xffe9b8, 0xfff2d8, 0xffe9b8, 0xd8f0b0, 0xffe9b8], light: 0xffe6bc, wave: 0.1, sits: 'Sit',
    free: (x, z) => { const h = hypot(x - pos0, z - pos1); if (h < 0.55) return false; if (x < X0 + 0.02 || x > X1 - 0.02) { if (abs(x - (x < 0 ? X0 - 0.13 : X1 + 0.13)) < 0.2) return abs(z) < 0.22; if (x < 0) return x > -6.7 && (abs(z) < 0.95 && x > -5.72 || abs(z) > 1.0 && x > -6.4); return x < 6.1 && abs(z) < 0.95 && !(hypot(x - 5.72, z - 0.62) < 0.24) && !(hypot(x - 6.35, z + 0.75) < 0.4); } return true; },
    seats: [[-6.03, 0.62, 0, -0.03], [-6.03, -0.62, 0, -0.03]],
    does: (s) => {
      if (s.halt && s.stood > 0.5) return null; const w = walk(mt);
      return s.out === 0 && s.trip!.seat < 0 && hypot(s.me.x - w.x, s.me.z - w.z) < 1.5 ? { label: 'Lift your feet', act: () => { chat++; g.hud.line('Walt', ['Other foot too.', 'Thank you. You missed nothing, it is all grass.', 'My father mowed the Green Line.'][min(2, chat - 1)], 3.2); audio.play('step-soft', 0.6); } } : null;
    },
    step: (_dt, s) => {
      if (s.halt) { if (s.halt === 'armitage' && s.stood > 6) say(s, 'done', 'Done.'); return; } const first = s.trip!.from === s.last, T = s.since;
      if (first && T > 8.6) say(s, 'hello', 'Mind the edges. I just did those.');
      if (first && T > 14.5 && !once(s, 'smell')) g.hud.say('It smells like Saturday.', 4);
      if (s.last === 'armitage' && T > 9) say(s, 'grown', 'It has grown.');
      if (s.last === 'armitage' && T > 58) say(s, 'why', 'Some people ride it to get somewhere. I ride it to get it done.');
      if (s.last === 'fullerton' && T > 20) say(s, 'neighbor', 'The next car over never did a thing with theirs.');
    },
    update: (dt, s) => {
      const far = s.tr.near > 170; root.visible = s.tr.near < 220; man.hidden = far; push.g.visible = !far;
      if (s.tr.key !== key) { key = s.tr.key; mt = plan(s); hold = 0; }
      // At Armitage he stands at the fence and looks at it. At Sedgwick he has gone home; the grass has not.
      const T = s.tr.t, A = s.tr.line.halts.find((h) => h.id === 'armitage')!, rests = T > A.from + 4 && T < A.to + 9, w = walk(mt), away = s.out > 0 || s.gone > 0;
      // Somebody in the way: he waits.
      const c = cos(w.a), n = -sin(w.a), ax = s.me.x - w.x, az = s.me.z - w.z, ahead = ax * c + az * n, side = abs(-ax * n + az * c); hold = s.trip && s.trip.seat < 0 && ahead > 0.2 && ahead < 1.55 && side < 0.5 ? min(1, hold + dt * 5) : max(0, hold - dt * 3);
      const stop = rests || away ? 1 : hold; if (dt > 0 && !(s.halt && away)) mt += dt * (1 - ease(stop));
      if (rests) mt = Math.round((mt - WAY) / ROUND) * ROUND + WAY - 0.001;
      grass.u.uMow.value = ((mt % ROUND) + ROUND) % ROUND; lean += (-s.curve * 0.12 - lean) * (1 - Math.exp(-5 * dt)); grass.u.uLean.value.set(-min(0.9, s.tr.v * 0.045), lean);
      const v = walk(mt), go = v.go * (1 - ease(stop)); man.speed = PACE * go; man.style = 'old'; man.mode = go > 0.05 ? 'walk' : 'stand'; man.on = s.q;
      place(man, s, v.x, v.z, v.a, SOIL + 0.01); pos0 = v.x; pos1 = v.z;
      man.over = PUSH; man.lives = true;
      M4.makeRotationY(v.a).setPosition(v.x + cos(v.a) * (HEAD + 0.62), FLOOR + SOIL, v.z - sin(v.a) * (HEAD + 0.62)); push.g.matrix.multiplyMatrices(s.m, M4); push.g.matrixWorldNeedsUpdate = true; push.reel.rotation.z = -mt * PACE * 26;
      people.update(g.stage.camera.position); worn.update(people);
      if (dt <= 0 || far) return;
      // Clippings, and the sound of the reel: a whirr that ticks with every blade.
      if (go > 0.4 && Math.random() < dt * 26) { V.set(v.x + cos(v.a) * 0.95, FLOOR + 0.16, v.z - sin(v.a) * 0.95 + (Math.random() - 0.5) * 0.4).applyMatrix4(s.m); const k = cos(s.q.a) * s.tr.v * 0.75, l = -sin(s.q.a) * s.tr.v * 0.75; g.fx.add(V.x, V.y, V.z, k + (Math.random() - 0.5), 0.9 + Math.random() * 0.7, l + (Math.random() - 0.5), 0.8, 0.035, Math.random() < 0.5 ? 0x7fb43c : 0x5f9a30, 0.95, 0, 5); }
      const near = s.trip ? max(0.25, 1 - hypot(s.me.x - v.x, s.me.z - v.z) / 9) : audio.near(s.q.x, s.q.z, 45); if (go > 0.2 && (click -= dt) < 0) { click = 0.07; audio.hiss(3400 + 500 * Math.random(), 1.6, 0.016 * near, 0.045); audio.hiss(1250, 2.4, 0.012 * near, 0.03); }
    },
    peek: () => ({ x: pos0, z: pos1, t: mt }),
    dispose: () => { people.dispose(); worn.dispose(); push.g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); },
  };
}
/** Where he is at the moment, for the feet of others. */
let pos0 = 0, pos1 = 0;
