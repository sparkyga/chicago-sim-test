import * as THREE from 'three';
import { lambert } from '../../../render/materials';
import { HEAD, SILL } from '../car';
import { PANE, type Stroke } from './hand';

const { min, max, floor, random } = Math;
/** Panes of the car that one can write on: from and to, metres ahead of its middle. */
export const PANES: [number, number][] = [[-2.14, -0.8], [-0.67, 0.67], [0.8, 2.14]];
/** Just inside of the glass. */
const IN = 1.334;

/** A drop that runs down: it takes what is in its way along and leaves a clear track. */
interface Drop { x: number; y: number; v: number; rest: number; size: number; to: number }

/** The breath on one window, with what a finger has drawn in it. The picture says how clear each spot is; how much breath there is, is one number. */
export class Mist {
  readonly mesh: THREE.Mesh;
  /** How much breath is on the glass, 0 to 1, and how much of a draught blows it away: then it goes from the door side on. */
  k = 0;
  private cv = document.createElement('canvas'); private c: CanvasRenderingContext2D | null; private tex: THREE.CanvasTexture; private W: number; private H: number;
  private u = { uDraw: { value: null as THREE.Texture | null }, uK: { value: 0 }, uRun: { value: 0 }, uBreath: { value: new THREE.Vector3(0.5, 0.5, 0) }, uDim: { value: new THREE.Vector2(PANE.w, PANE.h) }, uRainy: { value: 0 } };
  private drops: Drop[] = []; private dirty = false; private wait = 0;

  constructor(small: boolean) {
    this.W = this.cv.width = small ? 640 : 1024; this.H = this.cv.height = Math.round((this.W * PANE.h) / PANE.w);
    this.c = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.tex.colorSpace = THREE.NoColorSpace;
    this.u.uDraw.value = this.tex;
    const g = new THREE.PlaneGeometry(PANE.w, PANE.h), m = lambert({
      name: 'mist',
      vHead: 'varying vec2 vQ;', vBegin: 'vQ = uv;',
      fHead: `varying vec2 vQ; uniform sampler2D uDraw; uniform float uK, uRun, uRainy; uniform vec3 uBreath; uniform vec2 uDim;
        // A lamp far away, seen through breath: a soft disc that goes by.
        vec3 blur(vec2 p, float seed, float way, float r) { float x = p.x + uRun * way, i = floor(x / 0.31), h = h21(vec2(i, seed)), g = h21(vec2(i, seed + 7.0)); vec2 c = vec2((i + 0.3 + 0.4 * h) * 0.31, 0.10 + 0.70 * g * g); float q = r * (0.6 + 0.8 * g), d = length(vec2(x, p.y) - c);
          vec3 t = h < 0.62 ? vec3(1.0, 0.66, 0.32) : h < 0.86 ? vec3(1.0, 0.88, 0.70) : h < 0.95 ? vec3(0.9, 0.16, 0.10) : vec3(0.30, 0.62, 0.42); return t * (1.0 - smoothstep(q * 0.15, q, d)) * step(0.35, h21(vec2(i, seed + 3.0))); }`,
      uniforms: this.u,
      color: `rm = vec4(vec3(1.0, 0.95, 0.86) * mix(0.46, 0.64, uNight), 0.5); gDry = 1.0; // the light in the car, as for everything in there
        vec2 p = vQ * uDim; vec4 dr = texture2D(uDraw, vQ);
        float clear_ = dr.r, rim = clamp((texture2D(uDraw, vQ + vec2(0.0, 0.0032)).r - texture2D(uDraw, vQ - vec2(0.0, 0.0032)).r), -1.0, 1.0);
        // It settles in patches, thickest in the middle and thin along the frame, and where somebody breathes.
        float e = min(min(p.x, uDim.x - p.x), min(p.y, uDim.y - p.y)), patch_ = 0.55 * vnoise(p * 3.1 + 4.0) + 0.45 * vnoise(p * 11.0), own = exp(-dot(p - uBreath.xy, p - uBreath.xy) / 0.05) * uBreath.z;
        float mist = clamp(uK * 1.75 - patch_ * 0.75 - 0.35 * (1.0 - smoothstep(0.0, 0.10, e)) * (1.0 - 0.6 * uK), 0.0, 1.0); mist = max(mist * mist * (3.0 - 2.0 * mist), own * (0.55 + 0.45 * patch_));
        float px = max(fwidth(p.x), 1e-5), grain = (h21(floor(p * 420.0)) - 0.5) * (1.0 - smoothstep(0.0012, 0.004, px));
        float a = mist * (0.86 + 0.10 * grain + 0.05 * patch_) * (1.0 - 0.94 * clear_);
        // By day it is milk with the sky behind it, by night a dark pane that takes some of the light in here.
        vec3 day = mix(uSkyLow, vec3(dot(uSkyLow, vec3(0.33))), 0.55) * 0.80 + 0.05;
        diffuseColor = vec4(mix(vec3(0.42), vec3(0.26, 0.30, 0.36), uNight), a);
        glow = day * (1.0 - uNight) * (0.86 + 0.14 * vQ.y) + uNight * (vec3(0.035, 0.042, 0.060) + 0.34 * (blur(p, 1.0, 0.055, 0.070) + 0.7 * blur(p, 21.0, 0.10, 0.105) + blur(p, 43.0, 0.03, 0.045)));
        // Water along the lower edge of a stroke catches the light, the upper one is dark.
        float wet = rim * mist * (1.0 - clear_ * 0.75); glow += max(wet, 0.0) * mix(vec3(0.16), vec3(0.09, 0.08, 0.06), uNight); glow *= 1.0 - 0.22 * max(-wet, 0.0); diffuseColor.a = clamp(diffuseColor.a + 0.10 * abs(wet), 0.0, 0.97);
        // Drops outside, when it rains.
        if (uRainy > 0.01) { vec2 q = vec2(p.x + p.y * 0.10, p.y) * 26.0; vec2 i = floor(q); vec2 f = fract(q) - 0.5 - 0.3 * vec2(h21(i) - 0.5, h21(i + 9.0) - 0.5); float r = 0.10 + 0.22 * h21(i + 3.0), on = step(1.0 - 0.6 * uRainy, h21(i + floor(uTime * 0.4 + h21(i + 5.0) * 9.0))), d = length(f); float s = on * (1.0 - smoothstep(r * 0.75, r, d)); vec3 l = mix(uSkyLow * (1.0 - uNight), vec3(0.6, 0.45, 0.28) * uNight, 0.5); glow = mix(glow, l * (0.35 + 1.4 * smoothstep(-r, r, -f.y)), s * 0.40); diffuseColor.a = max(diffuseColor.a, s * 0.30 * (1.0 - 0.5 * mist)); }`,
      glow: '',
    }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.userData.own = true;
    this.mesh = new THREE.Mesh(g, m); this.mesh.name = 'mist'; this.mesh.renderOrder = 4; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.matrixAutoUpdate = false;
    this.wipe();
  }
  get texture() { return this.cv; }

  /** Hang it into pane `n` on side `s` (1 right) of a car whose matrix is `car`. */
  hang(car: THREE.Matrix4, n: number, s: 1 | -1) {
    const [a, b] = PANES[n];
    // As the one inside sees it: right is where the train comes from on the right side, and where it goes to on the left.
    M.makeRotationY(s > 0 ? Math.PI : 0).setPosition((a + b) / 2, (SILL + HEAD) / 2, IN * s);
    this.mesh.matrix.multiplyMatrices(car, M); this.mesh.matrixWorldNeedsUpdate = true;
  }

  /** Nothing is drawn. */
  wipe() { const c = this.c; this.drops.length = 0; if (!c) return; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, this.H); this.dirty = true; }
  /** Everything anew. */
  show(l: readonly Stroke[], old: readonly Stroke[] = []) { this.wipe(); for (const s of old) this.stroke(s, 0.55); for (const s of l) { this.stroke(s); this.weep(s); } }
  stroke(s: Stroke, k = 1) { this.line(s.p, 0, s.p.length / 2 - 1, s.w ?? 0.013, k); }
  /** A piece of a stroke, from point i to j. */
  line(p: ArrayLike<number>, i: number, j: number, w: number, k = 1) {
    const c = this.c, u = this.W / PANE.w; if (!c || j < i) return;
    c.globalCompositeOperation = 'lighten'; c.lineCap = c.lineJoin = 'round';
    for (const [wide, l] of [[1.5, 0.35], [1.15, 0.75], [0.85, 1]]) { const g = Math.round(255 * l * k); c.strokeStyle = `rgb(${g},${g},${g})`; c.lineWidth = w * wide * u; c.beginPath(); c.moveTo(p[i * 2] * u, (PANE.h - p[i * 2 + 1]) * u); if (i === j) c.lineTo(p[i * 2] * u + 0.01, (PANE.h - p[i * 2 + 1]) * u); for (let e = i + 1; e <= j; e++) c.lineTo(p[e * 2] * u, (PANE.h - p[e * 2 + 1]) * u); c.stroke(); }
    this.dirty = true;
  }
  /** Water gathers at the lowest point of a stroke, and now and then it runs. */
  weep(s: Stroke, often = 0.16) {
    if (random() > often || this.drops.length > 9) return;
    let x = 0, y = 9; for (let i = 0; i < s.p.length; i += 2) if (s.p[i + 1] < y) { y = s.p[i + 1]; x = s.p[i]; }
    this.drops.push({ x, y: y - 0.004, v: 0, rest: 1.5 + random() * 14, size: 0.0038 + random() * 0.0022, to: max(0.015, y - 0.05 - random() * 0.22) });
  }

  /** `run` is how far the train has gone, metres. */
  update(dt: number, run: number, rain: number, seen: boolean) {
    const u = this.u; u.uK.value = this.k; u.uRun.value = run % 20000; u.uRainy.value = rain;
    u.uBreath.value.z = max(0, u.uBreath.value.z - dt * 0.055);
    this.mesh.visible = this.k > 0.01 || u.uBreath.value.z > 0.02 || rain > 0.01;
    if (!seen || !(dt > 0)) return;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; if ((d.rest -= dt) > 0 || this.k < 0.5) continue;
      // It holds on, lets go, and holds on again.
      d.v += ((0.012 + 0.05 * max(0, Math.sin(d.y * 90 + d.x * 40))) - d.v) * min(1, dt * 7);
      const a = d.y, x = d.x; d.y -= d.v * dt; d.x += Math.sin(d.y * 60 + i) * 0.006 * dt * (d.v > 0.02 ? 1 : 0);
      if (floor(a * 700) !== floor(d.y * 700)) this.line([x, a, d.x, d.y], 0, 1, d.size, 0.8);
      if (d.y < d.to) this.drops.splice(i, 1);
    }
    if (this.dirty && (this.wait -= dt) <= 0) { this.wait = 0.03; this.dirty = false; this.tex.needsUpdate = true; }
  }
  /** At once, for a finger that draws. */
  send() { if (this.dirty) { this.dirty = false; this.tex.needsUpdate = true; } }
  /** Somebody breathes against it. */
  breathe(x: number, y: number) { this.u.uBreath.value.set(x, y, 1); }
  get breath() { return this.u.uBreath.value.z; }
}
const M = new THREE.Matrix4();
