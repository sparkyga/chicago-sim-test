import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { lambert, U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';

/** Rod, line, bobber, and the quiet signs on the water. Bending, cranking and rippling happen in the vertex and
 *  fragment shaders, so nothing is rebuilt while fishing. */

type V3 = [number, number, number];
/** Vertices with this alpha code turn with the handle of the reel. */
const TURNS = 40;
/** Where the blank starts to bend, in metres ahead of the right hand. */
const STIFF = 0.14;

export interface RodModel {
  mesh: THREE.Mesh;
  /** From the right hand to the tip, and back to the butt. */
  length: number; butt: number;
  /** Axle of the reel and the reach of its handle, in the rod's frame: +x to the tip, +y up, +z right. */
  axle: V3; crank: number;
  /** Shift of the tip (x, y, z). */
  bend: THREE.Vector4;
  /** Angle of the handle. */
  turn: THREE.Vector4;
}

interface Style { len: number; butt: number; r0: number; r1: number; blank: number; code?: number; grip: number; wrap: number; reel: number; size: number; kind: 'taped' | 'spin' | 'drum'; nodes?: number; tip?: number }
const STYLES: Record<string, Style> = {
  cane: { len: 2.9, butt: 0.34, r0: 0.0145, r1: 0.0045, blank: 0xd2b06a, grip: 0x2a2c2e, wrap: 0x8a6b33, reel: 0x7a5530, size: 1, kind: 'taped', nodes: 9 },
  spin: { len: 2.05, butt: 0.3, r0: 0.0095, r1: 0.003, blank: 0x23272b, code: M.GLOSS, grip: 0xc99a62, wrap: 0xd3243b, reel: 0xb9bfc4, size: 1, kind: 'spin' },
  light: { len: 1.75, butt: 0.22, r0: 0.0072, r1: 0.0022, blank: 0x4aa5d8, code: M.GLOSS, grip: 0xd9b27c, wrap: 0xf5f4ee, reel: 0xe9ecee, size: 0.78, kind: 'spin' },
  surf: { len: 3.15, butt: 0.55, r0: 0.0145, r1: 0.0046, blank: 0xf1efe8, code: M.GLOSS, grip: 0x1f2326, wrap: 0x24406e, reel: 0x33393e, size: 1.4, kind: 'spin', tip: 0xf26b21 },
  ice: { len: 0.66, butt: 0.16, r0: 0.0058, r1: 0.0022, blank: 0xff7a2a, code: M.GLOSS, grip: 0xd9b27c, wrap: 0x2b3034, reel: 0x59626a, size: 0.74, kind: 'spin' },
  split: { len: 2.5, butt: 0.24, r0: 0.0105, r1: 0.003, blank: 0xa86a2c, code: M.GLOSS, grip: 0xcf9f66, wrap: 0x7a1420, reel: 0xc79a43, size: 1, kind: 'drum' },
  gold: { len: 2.4, butt: 0.28, r0: 0.0105, r1: 0.003, blank: 0xe2ae2e, code: M.GLOSS, grip: 0xf4efe2, wrap: 0xfff1b8, reel: 0xf0c243, size: 1.05, kind: 'drum', tip: 0xffe9a0 },
};

function shape(q: Style) {
  const S = new Shape(), n = 13, at = (u: number): V3 => [STIFF + (q.len - STIFF) * u, 0, 0];
  // Blank, thinner toward the tip.
  S.tube(Array.from({ length: n }, (_, i) => at(i / (n - 1))), Array.from({ length: n }, (_, i) => q.r0 + (q.r1 - q.r0) * (i / (n - 1)) ** 0.8), 6, q.blank, q.code ?? 0);
  if (q.nodes) for (let i = 1; i < q.nodes; i++) { const u = (i / q.nodes) ** 1.1, r = q.r0 + (q.r1 - q.r0) * u ** 0.8, [x] = at(u); S.tube([[x - 0.006, 0, 0], [x + 0.006, 0, 0]], [r * 1.22, r * 1.22], 6, 0x7d5f2c, 0, false); }
  if (q.tip) { const r = q.r1 * 1.25; S.tube([at(0.9), at(1)], [r, r], 6, q.tip, q.kind === 'drum' ? M.LAMP : 0); }
  // Grip and butt.
  const g = Math.max(0.0125, q.r0 * 1.35);
  S.tube([[-q.butt, 0, 0], [-q.butt + 0.02, 0, 0], [-0.05, 0, 0], [0.04, 0, 0], [STIFF + 0.05, 0, 0]], [g * 0.9, g * 1.1, g, g * 1.08, g * 0.75], 9, q.grip, q.kind === 'taped' ? 0 : M.FABRIC);
  S.tube([[STIFF + 0.05, 0, 0], [STIFF + 0.085, 0, 0]], [g * 0.76, q.r0 * 1.1], 8, q.wrap, M.GLOSS, false);
  // Guides with their wraps, and the line that runs through them.
  const guides = Math.round(3 + q.len * 1.3), under: number[][] = [];
  for (let i = 0; i <= guides; i++) {
    const u = i === guides ? 0.997 : 0.16 + 0.84 * (i / guides) ** 0.85, [x] = at(u), r = 0.0135 - 0.0095 * u, b = q.r0 + (q.r1 - q.r0) * u ** 0.8, y = -(b + r * 1.25);
    S.tube(Array.from({ length: 7 }, (_, k) => [x, y + Math.sin(k * 1.0472) * r, Math.cos(k * 1.0472) * r]), Array(7).fill(0.0012), 3, 0xc9ced2, M.GLOSS, false);
    S.tube([[x - 0.02, 0, 0], [x + 0.02, 0, 0]], [b * 1.3, b * 1.3], 6, q.wrap, M.GLOSS, false);
    under.push([x, y, 0]);
  }
  // Reel, hanging under the rod, handle on the left.
  const k = q.size, axle: V3 = [0.085, -0.075 * k, 0], crank = 0.052 * k;
  S.beam([0.085, 0, 0], [0.085, -0.045 * k, 0], 0.012, q.kind === 'taped' ? 0x9aa0a4 : 0x3a4045);
  if (q.kind === 'spin') {
    S.ball(axle[0] - 0.008, axle[1], 0, 0.026 * k, 0.028 * k, 0.018 * k, 9, q.reel, M.GLOSS);
    S.tube([[0.105, axle[1], 0], [0.115, axle[1], 0], [0.145, axle[1], 0], [0.15, axle[1], 0]], [0.026 * k, 0.019 * k, 0.019 * k, 0.026 * k], 12, 0xdfe6ea, M.GLOSS);
    S.tube(Array.from({ length: 7 }, (_, i) => { const a = -0.2 + i * 0.6; return [0.13 + 0.012 * Math.sin(a), axle[1] + Math.cos(a) * 0.036 * k, Math.sin(a) * 0.036 * k]; }), Array(7).fill(0.0017), 4, 0xc9ced2, M.GLOSS);
  } else {
    S.cylZ(axle[0], axle[1], 0, 0.04 * k, 0.026, 16, q.reel, q.kind === 'taped' ? 0 : M.GLOSS); S.cylZ(axle[0], axle[1], 0, 0.028 * k, 0.03, 14, 0xe6e2d4);
    if (q.kind === 'taped') for (const x of [0.055, 0.115]) S.tube([[x - 0.014, 0, 0], [x + 0.014, 0, 0]], [q.r0 * 1.6, q.r0 * 1.6], 8, 0xaab0b3, M.GLOSS, false);
  }
  const z = -0.03;
  S.beam([axle[0], axle[1], -0.012], [axle[0], axle[1], z], 0.008, 0x3a4045, TURNS); S.beam([axle[0] - crank * 0.25, axle[1], z], [axle[0] + crank, axle[1], z], 0.009, 0x3a4045, TURNS); S.tube([[axle[0] + crank, axle[1], z], [axle[0] + crank, axle[1], z - 0.034]], [0.008, 0.0095], 7, q.kind === 'taped' ? 0x5a3c1e : 0x1d2124, TURNS);
  under.unshift([0.14, axle[1] + 0.02 * k, 0]);
  for (let i = 1; i < under.length; i++) S.beam(under[i - 1], under[i], 0.0016, 0xf1f4f5);
  return { S, axle, crank };
}

export function makeRod(id: string): RodModel {
  const q = STYLES[id] ?? STYLES.cane, { S, axle, crank } = shape(q), bend = new THREE.Vector4(0, 0, 0, q.len), turn = new THREE.Vector4(axle[0], axle[1], 0, 0);
  const mat = lambert({
    name: 'rod', uniforms: { uBend: { value: bend }, uTurn: { value: turn } },
    vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nuniform vec4 uBend, uTurn;',
    vBegin: `vCol = pcol;
      if (abs(pcol.a * 255.0 - ${TURNS}.0) < 0.5) { vec2 d = transformed.xy - uTurn.xy; float c = cos(uTurn.z), s = sin(uTurn.z); transformed.xy = uTurn.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c); }
      float k = clamp((transformed.x - ${STIFF}) / (uBend.w - ${STIFF}), 0.0, 1.0);
      transformed += uBend.xyz * k * k;`,
    fHead: 'varying vec4 vCol;',
    color: `int k = int(vCol.a * 255.0 + 0.5);
      vec3 c = pow(vCol.rgb, vec3(2.2));
      if (k == 1) glow = c * (0.25 + 1.6 * uNight);
      if (k == 10) glow = skyAt(reflect(-V, n)) * (0.05 + 0.4 * pow(1.0 - abs(dot(n, V)), 4.0));
      diffuseColor.rgb = c * (1.0 - 0.15 * uWet);`,
  });
  mat.userData.own = true;
  const mesh = new THREE.Mesh(geometry(S.done()), mat);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, length: q.len, butt: q.butt, axle, crank, bend, turn };
}

/** A rod from the side, for the journal. All are drawn to the same scale, so one sees which is long; `dark` is an outline only. */
export function drawRod(c: CanvasRenderingContext2D, id: string, w: number, h: number, dark?: string) {
  const q = STYLES[id] ?? STYLES.cane, k = (w - 16) / 3.72, fat = k * 2.4, x0 = 8 + q.butt * k, rise = (h * 0.38) / 3.72, col = (n: number) => dark ?? `#${n.toString(16).padStart(6, '0')}`;
  const at = (m: number, down = 0): [number, number] => [x0 + m * k, h * 0.52 - (m + q.butt) * rise + 0.09 * k * Math.max(0, m / q.len) ** 3 + down * fat];
  const thick = (u: number) => q.r0 + (q.r1 - q.r0) * u ** 0.8, bar = (a: number, b: number, r: number, color: number) => { c.strokeStyle = col(color); c.lineWidth = Math.max(1.6, 2 * r * fat); c.beginPath(); c.moveTo(...at(a)); c.lineTo(...at(b)); c.stroke(); };
  c.lineCap = 'round';
  const guides = Math.round(3 + q.len * 1.3), n = 26;
  // A thin dark edge, so that a white rod shows on white paper.
  if (!dark) { c.strokeStyle = '#17252f'; for (let i = 0; i < n; i++) { c.lineWidth = Math.max(1.6, 2 * thick(i / n) * fat) + 2.4; c.beginPath(); c.moveTo(...at(q.len * (i / n))); c.lineTo(...at(q.len * ((i + 1) / n))); c.stroke(); } }
  for (let i = 0; i < n; i++) bar(q.len * (i / n), q.len * ((i + 1) / n), thick(i / n), q.tip && i / n > 0.88 ? q.tip : q.blank);
  for (let i = 1; i < (q.nodes ?? 0); i++) { const u = (i / q.nodes!) ** 1.1; bar(q.len * u - 0.004, q.len * u + 0.004, thick(u) * 1.35, 0x7d5f2c); }
  for (let i = 0; i <= guides; i++) { const u = i === guides ? 0.99 : 0.16 + 0.84 * (i / guides) ** 0.85, r = 0.0125 - 0.008 * u; bar(q.len * u - 0.012, q.len * u + 0.012, thick(u) * 1.3, q.wrap); c.strokeStyle = col(0x7e888d); c.lineWidth = 1.4; c.beginPath(); c.ellipse(...at(q.len * u, thick(u) + r * 1.1), r * fat * 0.55, r * fat, 0, 0, 7); c.stroke(); }
  const g = Math.max(0.0125, q.r0 * 1.35);
  bar(-q.butt, STIFF + 0.04, g, q.grip); bar(STIFF + 0.05, STIFF + 0.08, g * 0.8, q.wrap);
  // Reel under the grip.
  const [rx, ry] = at(0.095, 0.05 * q.size), R = 0.03 * q.size * fat;
  c.strokeStyle = col(0x59626a); c.lineWidth = 3; c.beginPath(); c.moveTo(...at(0.095)); c.lineTo(rx, ry); c.stroke();
  const edge = () => { c.fill(); if (!dark) { c.strokeStyle = '#17252f'; c.lineWidth = 1.4; c.stroke(); } };
  c.fillStyle = col(q.reel); c.beginPath(); if (q.kind === 'spin') c.ellipse(rx - R * 0.35, ry, R * 0.75, R * 0.9, 0, 0, 7); else c.arc(rx, ry, R * 1.15, 0, 7); edge();
  if (q.kind === 'spin') { c.fillStyle = col(0xdfe6ea); c.beginPath(); c.roundRect(rx + R * 0.3, ry - R * 0.75, R * 1.15, R * 1.5, 2); edge(); } else { c.fillStyle = col(0xe6e2d4); c.beginPath(); c.arc(rx, ry, R * 0.62, 0, 7); c.fill(); }
  c.strokeStyle = col(0x2b3136); c.lineWidth = 2.6; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + R * 0.9, ry + R * 1.25); c.stroke(); c.lineWidth = 4.6; c.beginPath(); c.moveTo(rx + R * 0.9, ry + R * 1.25); c.lineTo(rx + R * 1.2, ry + R * 1.25); c.stroke();
}

/** Bend a rod toward a point, `pull` 0..1, and give the tip in the rod's own frame. `to` is a unit vector in that frame. */
export function flex(r: RodModel, to: THREE.Vector3, pull: number, out: THREE.Vector3) {
  // The part of the pull that is across the rod bends it; the tip comes back a little so the rod keeps its length.
  const y = to.y, z = to.z, l = Math.hypot(y, z) || 1, soft = Math.min(1, 0.55 + r.length * 0.12), b = r.length * 0.52 * soft * (1 - Math.exp(-1.7 * pull)) * Math.min(1, l * 1.25 + Math.max(0, -to.x) * 0.8);
  r.bend.set((-0.66 * b * b) / r.length, (b * y) / l, (b * z) / l, r.length);
  return out.set(r.length + r.bend.x, r.bend.y, r.bend.z);
}

/** The line, a ribbon of constant width on screen. Slack hangs down and lies on the water. */
export class Line {
  readonly mesh: THREE.Mesh;
  private u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uSag: { value: 0 }, uSea: { value: -99 }, uTint: { value: new THREE.Color() }, uWide: { value: 1.5 }, uRes: { value: new THREE.Vector2(1, 1) }, uNight: U.uNight };

  constructor() {
    const n = 30, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { pos.push(i / n, 1, 0, i / n, -1, 0); if (i) { const o = i * 2; idx.push(o - 2, o - 1, o, o, o - 1, o + 1); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `uniform vec3 uA, uB; uniform float uSag, uSea, uWide; uniform vec2 uRes; varying float side;
        vec3 at(float t) { vec3 p = mix(uA, uB, t); p.y = max(p.y - uSag * 4.0 * t * (1.0 - t), min(uSea, max(uA.y, uB.y))); return p; }
        void main() {
          float t = position.x; side = position.y;
          vec4 a = projectionMatrix * viewMatrix * vec4(at(t), 1.0), b = projectionMatrix * viewMatrix * vec4(at(t < 0.99 ? t + 0.01 : t - 0.01), 1.0);
          vec2 d = (b.xy / b.w - a.xy / a.w) * uRes * (t < 0.99 ? 1.0 : -1.0);
          d = dot(d, d) < 1e-8 ? vec2(1.0, 0.0) : normalize(d);
          a.xy += vec2(-d.y, d.x) * side * uWide / uRes * a.w;
          gl_Position = a;
        }`,
      fragmentShader: `uniform vec3 uTint; uniform float uNight; varying float side;
        void main() { gl_FragColor = vec4(uTint * (1.0 - 0.55 * uNight), 0.88 * smoothstep(1.0, 0.45, abs(side)));
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 16;
    this.mesh.visible = false;
  }

  /** From the tip to the end. `sea` is the level the slack lies on, `alarm` 0..1 turns it red. */
  set(a: THREE.Vector3, b: THREE.Vector3, sag: number, sea: number, alarm: number, px: number, w: number, h: number) {
    const u = this.u;
    u.uA.value.copy(a); u.uB.value.copy(b); u.uSag.value = sag; u.uSea.value = sea + 0.02; u.uWide.value = px; u.uRes.value.set(w, h);
    const k = Math.min(1, Math.max(0, alarm));
    u.uTint.value.setRGB(0.92, 0.95 - 0.86 * k, 0.95 - 0.9 * Math.min(1, k * 1.6), THREE.SRGBColorSpace);
    this.mesh.visible = true;
  }
}

/** Red and white, with a light on the tip that shows after dark. The origin is at the water line. */
export function bobber() {
  const S = new Shape();
  S.ball(0, 0.004, 0, 0.034, 0.036, 0.034, 12, 0xf7f5ee, M.GLOSS, -1, 0.05); S.ball(0, 0.004, 0, 0.0343, 0.0363, 0.0343, 12, 0xe4002b, M.GLOSS, 0.05, 1);
  S.cyl(0, 0, -0.07, -0.028, 0.004, 0.006, 6, 0x2b3034); S.cyl(0, 0, 0.036, 0.096, 0.0068, 0.0058, 6, 0xf26b21); S.ball(0, 0.1, 0, 0.0115, 0.0135, 0.0115, 7, 0xffc27a, M.LAMP);
  return bare(S);
}
/** A spoon of hammered silver with one red side, a ring at each end and a hook. The origin is at the ring the line is tied to, it hangs down. */
export function spoon() {
  const S = new Shape(), n = 7, w = [0.004, 0.0085, 0.0115, 0.0125, 0.0115, 0.008, 0.0035], y = (i: number) => -0.012 - i * 0.0085, z = (i: number) => 0.004 * Math.sin((i / (n - 1)) * Math.PI);
  for (const [s, c] of [[1, 0xf2f5f7], [-1, 0xd3243b]] as const) for (let i = 0; i + 1 < n; i++) S.quad([w[i], y(i), z(i) + s * 0.0009], [-w[i], y(i), z(i) + s * 0.0009], [-w[i + 1], y(i + 1), z(i + 1) + s * 0.0009], [w[i + 1], y(i + 1), z(i + 1) + s * 0.0009], c, M.GLOSS, true);
  S.tube(Array.from({ length: 7 }, (_, k) => [Math.sin(k * 1.0472) * 0.0045, -0.007 + Math.cos(k * 1.0472) * 0.0045, 0]), Array(7).fill(0.0008), 4, 0xc9ced2, M.GLOSS, false);
  S.tube([[0, -0.064, 0], [0, -0.082, 0], [0.004, -0.09, 0], [0.009, -0.086, 0], [0.01, -0.078, 0]], Array(5).fill(0.0011), 4, 0x8a9094, M.GLOSS, false);
  return bare(S);
}
/** A small thing that casts no shadow and waits to be shown. */
function bare(S: Shape) { const m = solid(S); m.castShadow = false; m.visible = false; return m; }

/** The tackle box, 34 cm high, big enough to sit on. Its long side runs across, the lid opens away from whoever sits. */
export function crate() {
  const S = new Shape(), g = 0x2f6f73, d = 0x24565a, t = 0xc9ced2;
  S.box(0, 0.145, 0, 0.29, 0.27, 0.48, g); S.box(0, 0.012, 0, 0.27, 0.024, 0.46, d); S.box(0, 0.305, 0, 0.305, 0.05, 0.495, d); S.box(0, 0.334, 0, 0.26, 0.014, 0.42, g);
  for (const z of [-0.15, 0.15]) { S.box(0.156, 0.285, z, 0.014, 0.055, 0.04, t, M.GLOSS); }
  S.tube([[0, 0.338, -0.07], [0, 0.356, -0.055], [0, 0.356, 0.055], [0, 0.338, 0.07]], Array(4).fill(0.008), 6, t, M.GLOSS);
  const m = solid(S); m.castShadow = m.receiveShadow = true; return m;
}

/** Casimir's second thermos: red, dented, with the cup off and full. */
export function thermos() {
  const S = new Shape(), r = 0xc0392f, s = 0xd9dcde;
  S.cyl(0, 0, 0, 0.022, 0.047, 0.047, 14, 0x8a2a22, M.GLOSS); S.cyl(0, 0, 0.022, 0.235, 0.046, 0.046, 14, r, M.GLOSS); S.cyl(0, 0, 0.235, 0.262, 0.045, 0.031, 14, s, M.GLOSS); S.cyl(0, 0, 0.262, 0.285, 0.024, 0.024, 12, 0x2b3034);
  S.tube([[0, 0.2, 0.045], [0, 0.19, 0.085], [0, 0.09, 0.085], [0, 0.075, 0.045]], Array(4).fill(0.007), 5, 0x2b3034);
  S.cyl(0.13, 0.02, 0, 0.06, 0.032, 0.038, 14, s, M.GLOSS); S.cyl(0.13, 0.02, 0.05, 0.0515, 0.034, 0.034, 14, 0x3a1f10);
  const m = solid(S); m.castShadow = m.receiveShadow = true; return m;
}

/** What a sign looks like. Drawn in this order, so rings lie over shadows. */
export const SIGN = { weeds: 0, shadow: 1, glow: 2, ring: 3, mark: 4, halo: 5, glint: 6, school: 7 } as const;
const SLOTS = 32;

/** Flat things on the water, in one draw call: weeds and shadows below, a golden glow, rings, the mark where a cast will land, the soft ring around the bobber, and the glint of a lure below the surface. */
export class Signs {
  readonly mesh: THREE.Mesh;
  private at = new Float32Array(SLOTS * 4); // x, y, z, turn
  private how = new Float32Array(SLOTS * 4); // kind, size, strength, phase
  private n = 0;

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(this.at, 4)); g.setAttribute('how', new THREE.InstancedBufferAttribute(this.how, 4));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight, uTime: U.uTime, uSkyMid: U.uSkyMid },
      vertexShader: 'attribute vec4 at, how; varying vec2 q; varying vec4 h; void main() { q = position.xz; h = how; float c = cos(at.w), s = sin(at.w); vec2 r = vec2(q.x * c + q.y * s, -q.x * s + q.y * c) * how.y; gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + vec3(r.x, 0.0, r.y), 1.0); }',
      fragmentShader: `uniform float uNight, uTime; uniform vec3 uSkyMid; varying vec2 q; varying vec4 h;
        float r1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r1(i), r1(i + vec2(1, 0)), f.x), mix(r1(i + vec2(0, 1)), r1(i + vec2(1, 1)), f.x), f.y); }
        /** A fish from above, nose at +x. */
        float fish(vec2 p, float ph) {
          p.y += sin(ph + p.x * 2.6) * 0.10 * (1.0 - p.x) * 0.6;
          float x = (p.x - 0.18) / 0.74, w = 0.27 * sqrt(max(0.0, 1.0 - x * x)) * (1.0 - 0.5 * smoothstep(0.2, -1.0, x)); // stout, because one sees it from a flat angle
          float b = smoothstep(0.08, -0.05, abs(p.y) - w) * step(abs(x), 1.0);
          float t = p.x < -0.45 ? smoothstep(0.07, -0.04, abs(p.y) - 0.05 - 0.6 * (-0.45 - p.x)) * smoothstep(-0.96, -0.86, p.x) : 0.0;
          float fins = smoothstep(0.06, -0.03, abs(p.y) - 0.24 - 0.22 * smoothstep(0.32, 0.12, p.x)) * smoothstep(-0.02, 0.1, p.x) * smoothstep(0.36, 0.28, p.x);
          return max(max(b, t), fins * 0.8);
        }
        void main() {
          int k = int(h.x + 0.5);
          float d = length(q), a = 0.0;
          vec3 c = vec3(1.0);
          if (k == 0) { float m = n2(q * 3.2 + h.w * 7.0) * 0.6 + n2(q * 8.5 + h.w * 3.0 + vec2(uTime * 0.12, 0.0)) * 0.4; a = smoothstep(0.42, 0.66, m) * smoothstep(1.0, 0.55, d) * 0.55; c = mix(vec3(0.03, 0.12, 0.06), vec3(0.08, 0.21, 0.07), n2(q * 14.0)); }
          else if (k == 1) { a = fish(q, h.w) * 0.7; c = vec3(0.012, 0.05, 0.07); }
          else if (k == 2) { float f = fish(q * 1.7, h.w); a = (exp(-d * d * 4.5) * (0.42 + 0.08 * sin(uTime * 2.3)) + f * 0.5) * smoothstep(1.0, 0.8, d); c = mix(vec3(1.0, 0.62, 0.12), vec3(1.0, 0.88, 0.45), f); }
          else if (k == 3) {
            float r = h.w, w = 0.035 + 0.05 * r, o = abs(d - r * 0.93), i = abs(d - r * 0.58);
            float hi = smoothstep(w, 0.0, o) + 0.6 * smoothstep(w, 0.0, i) * step(0.25, r), lo = smoothstep(w, 0.0, abs(d - r * 0.93 + w * 1.6)) * 0.55;
            a = max(hi, lo) * (1.0 - r) * 0.9; c = mix(vec3(0.05, 0.16, 0.2), mix(uSkyMid, vec3(1.0), 0.65), step(lo, hi)) ;
          } else if (k == 5) { // strength of the ring in h.w: it gets brighter when somebody nibbles
            float o = abs(d - 0.72); a = smoothstep(0.26, 0.0, o) * (0.30 + 0.45 * h.w) + smoothstep(0.62, 0.1, d) * 0.16; c = mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.72, 0.42), max(h.w, 0.75 * uNight));
          } else if (k == 6) { // metal that turns on its way: a flash, then only a pale spot
            float s = 0.5 + 0.5 * sin(h.w), f = pow(s, 4.0), ray = exp(-abs(q.y) * 13.0) * exp(-abs(q.x) * 2.2) + exp(-abs(q.x) * 13.0) * exp(-abs(q.y) * 2.2), core = exp(-dot(q * vec2(1.0, 2.0), q * vec2(1.0, 2.0)) * 11.0);
            a = max(core * 0.9, ray * f); c = mix(vec3(0.03, 0.17, 0.22), vec3(1.0, 0.99, 0.94), max(f, 0.9 * smoothstep(0.72, 0.96, core) * (0.35 + 0.65 * s)));
          } else if (k == 7) { // a few hundred small ones, all going the same way: streaks that light up and are gone
            float s = 0.0;
            for (int i = 0; i < 3; i++) { vec2 g = q * vec2(5.5, 15.0) + vec2(-h.w * (0.6 + 0.2 * float(i)), float(i) * 7.3), o = floor(g), f = fract(g) - 0.5; float n = r1(o + float(i) * 3.1); f.x += (n - 0.5) * 0.5; s = max(s, smoothstep(0.42, 0.1, abs(f.x)) * smoothstep(0.30, 0.05, abs(f.y)) * step(0.42, n) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (5.0 + 6.0 * n) + n * 40.0), 3.0))); }
            float e = smoothstep(1.0, 0.45, length(q * vec2(1.0, 1.35))); a = max(s * e * 0.95, e * 0.22); c = mix(vec3(0.05, 0.16, 0.18), vec3(0.92, 0.98, 1.0), s);
          } else { float s = atan(q.y, q.x) / 6.28318 * 10.0 + uTime * 0.35; a = smoothstep(0.09, 0.045, abs(d - 0.84)) * smoothstep(0.62, 0.5, abs(fract(s) - 0.5) * 2.0) + smoothstep(0.2, 0.12, d); a *= 0.9; }
          a *= h.z;
          if (a < 0.01) discard;
          if (k != 2) c *= 1.0 - (k == 4 ? 0.25 : k == 5 ? 0.1 : k == 6 || k == 7 ? 0.35 : 0.7) * uNight;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
  }

  /** Start a new frame. Then add signs in the order of SIGN. */
  begin() { this.n = 0; }
  add(kind: number, x: number, y: number, z: number, size: number, strength: number, phase = 0, turn = 0) {
    if (this.n >= SLOTS || strength <= 0.01) return;
    const o = this.n++ * 4;
    this.at[o] = x; this.at[o + 1] = y + 0.012 + 0.003 * kind; this.at[o + 2] = z; this.at[o + 3] = turn;
    this.how[o] = kind; this.how[o + 1] = size; this.how[o + 2] = strength; this.how[o + 3] = phase;
  }
  end() {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const k of ['at', 'how']) (g.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true;
  }
}
