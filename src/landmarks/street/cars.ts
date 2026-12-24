import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { cabin, CABIN_V, COACH, crew, type Cabin } from '../../render/cabin';
import { lambert, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { BUS, CYCLE, TAXI, type Car } from './traffic';
import { LEFT, type Net } from './net';

/** Alpha codes of the vertex colours in this file. */
const PAINT = 255, HEAD = 1, TAIL = 2, GLASS = 5, SIGN = 6, ROUTE = 8, TOP = 10, LOW = 11, SKIN = 12;
const TYRE = 0x2b2b2d, HUB = 0xa9abad, DARK = 0x1c2429, TRIM = 0x33373a, WHITE = 0xffffff;
/** Height of a row in the picture of the bus signs, in pixels, and the routes in the order of the rows. */
const ROW = 72;
const ROUTES: [number, string][] = [[8, 'Halsted'], [9, 'Ashland'], [22, 'Clark'], [36, 'Broadway'], [49, 'Western'], [50, 'Damen'], [56, 'Milwaukee'], [70, 'Division'], [72, 'North'], [73, 'Armitage'], [74, 'Fullerton'], [76, 'Diversey'], [77, 'Belmont'], [80, 'Irving Park'], [152, 'Addison']];

type Geo = { S: Shape; wheel: number[] };

/** One of three car bodies. All three make the same calls in the same order, so one mesh can turn into any of them. */
function car(type: number, near: boolean): Geo {
  const S = new Shape(), wheel: number[] = [], W = type === 2 ? 1.94 : 1.82, hw = W / 2, len = [4.6, 4.65, 5][type], roof = [1.43, 1.72, 2.05][type], belt = [0.92, 1.05, 1.15][type];
  const mark = (w: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) wheel[i] = w; };
  const x0 = -len / 2, x1 = len / 2, cab = [[x0 + 0.75, x0 + 1.35, x1 - 1.95, x1 - 1.2], [x0 + 0.1, x0 + 0.45, x1 - 1.85, x1 - 1.15], [x0 + 0.03, x0 + 0.12, x1 - 1.35, x1 - 0.7]][type];
  const prof = [[x0, 0.42, belt * 0.92], [cab[0], 0.3, belt], [cab[3], 0.3, belt], [x1 - 0.12, 0.34, belt * 0.8], [x1, 0.42, belt * 0.66]], P = WHITE, m = PAINT, tuck = near ? 0.05 : 0;
  mark(0, () => {
    // Sides in two bands with a soft shoulder, then bonnet and boot.
    for (let i = 0; i + 1 < prof.length; i++) {
      const [a, al, ah] = prof[i], [b, bl, bh] = prof[i + 1], am = al + (ah - al) * 0.72, bm = bl + (bh - bl) * 0.72;
      for (const s of [1, -1]) {
        const q = (p: number[][]) => { if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], P, m); };
        if (near) { q([[a, al, s * hw], [b, bl, s * hw], [b, bm, s * hw], [a, am, s * hw]]); q([[a, am, s * hw], [b, bm, s * hw], [b, bh, s * (hw - tuck)], [a, ah, s * (hw - tuck)]]); } else q([[a, al, s * hw], [b, bl, s * hw], [b, bh, s * hw], [a, ah, s * hw]]);
      }
      S.quad([a, ah, hw - tuck], [b, bh, hw - tuck], [b, bh, tuck - hw], [a, ah, tuck - hw], P, m);
    }
    S.quad([x0, 0.42, -hw], [x0, 0.42, hw], [x0, belt * 0.92, hw - tuck], [x0, belt * 0.92, tuck - hw], P, m);
    S.quad([x1, 0.42, hw], [x1, 0.42, -hw], [x1, belt * 0.66, tuck - hw], [x1, belt * 0.66, hw - tuck], P, m);
    const iw = hw - 0.17, [a, b, c, d] = cab, t = roof, o = hw - 0.06;
    S.quad([a, belt, -o], [a, belt, o], [b, t, iw], [b, t, -iw], DARK, GLASS); S.quad([d, belt, o], [d, belt, -o], [c, t, -iw], [c, t, iw], DARK, GLASS);
    S.quad([b, t, iw], [c, t, iw], [c, t, -iw], [b, t, -iw], P, m);
    S.quad([a, belt, o], [d, belt, o], [c, t, iw], [b, t, iw], DARK, GLASS); S.quad([d, belt, -o], [a, belt, -o], [b, t, -iw], [c, t, -iw], DARK, GLASS);
    // Lamps: in front, behind, and the amber corners.
    for (const s of [1, -1]) {
      const z = s * (hw - 0.3), w = 0.17, ly = belt * 0.6, ty = belt * 0.76;
      S.quad([x1 + 0.012, ly - 0.075, z + w], [x1 + 0.012, ly - 0.075, z - w], [x1 + 0.012, ly + 0.075, z - w], [x1 + 0.012, ly + 0.075, z + w], 0xf4f3ea, HEAD);
      S.quad([x0 - 0.012, ty - 0.085, z - w], [x0 - 0.012, ty - 0.085, z + w], [x0 - 0.012, ty + 0.085, z + w], [x0 - 0.012, ty + 0.085, z - w], 0xb01c1c, TAIL);
      const y = s > 0 ? 4 : 3, e = s * (hw - 0.07), f = 0.05;
      S.quad([x1 + 0.014, ly - 0.07, e + f], [x1 + 0.014, ly - 0.07, e - f], [x1 + 0.014, ly + 0.07, e - f], [x1 + 0.014, ly + 0.07, e + f], 0xd98a1e, y); S.quad([x0 - 0.014, ty - 0.08, e - f], [x0 - 0.014, ty - 0.08, e + f], [x0 - 0.014, ty + 0.08, e + f], [x0 - 0.014, ty + 0.08, e - f], 0xc9731a, y);
    }
    if (near) {
      const px = (b + c) / 2 + 0.05, r = 0.375, cx = [x0 + 0.85, x1 - 0.85];
      for (const s of [1, -1]) {
        S.box(px, (belt + t) / 2, s * (hw - 0.115), 0.09, t - belt, 0.06, P, m, 'tbfk'); // pillar
        S.box(d - 0.15, belt + 0.06, s * (hw + 0.07), 0.12, 0.13, 0.18, P, m);
        for (const q of cx) for (let i = 0; i < 6; i++) { // wheel arches
          const e = (k: number): number[] => [q + Math.cos((k / 6) * Math.PI) * r, 0.33 + Math.sin((k / 6) * Math.PI) * r, s * (hw + 0.004)], p = [q, 0.33, s * (hw + 0.004)];
          if (s > 0) S.quad(p, e(i), e(i + 1), p, 0x121314); else S.quad(p, e(i + 1), e(i), p, 0x121314);
        }
        for (const q of [px, d - 0.35]) { const z = s * (hw + 0.003), l = [[q - 0.006, 0.36, z], [q + 0.006, 0.36, z], [q + 0.006, belt * 0.86, z], [q - 0.006, belt * 0.86, z]]; if (s < 0) l.reverse(); S.quad(l[0], l[1], l[2], l[3], TRIM); } // door gaps
        S.box(px + 0.22, belt * 0.8, s * (hw + 0.005), 0.16, 0.025, 0.03, 0x8d9093, 0, s > 0 ? 'l' : 'r');
      }
      S.box(x1 + 0.02, 0.44, 0, 0.13, 0.2, W - 0.06, TRIM); S.box(x0 - 0.02, 0.44, 0, 0.13, 0.2, W - 0.06, TRIM);
      S.quad([x0 - 0.09, 0.5, -0.16], [x0 - 0.09, 0.5, 0.16], [x0 - 0.09, 0.62, 0.16], [x0 - 0.09, 0.62, -0.16], 0xe4e9ee);
      S.quad([x1 + 0.013, belt * 0.42 + 0.12, 0.34], [x1 + 0.013, belt * 0.42 + 0.12, -0.34], [x1 + 0.013, belt * 0.62, -0.34], [x1 + 0.013, belt * 0.62, 0.34], 0x1a1c1e);
    }
    S.quad([x0, 0.36, hw - 0.02], [x0, 0.36, 0.02 - hw], [x1, 0.36, 0.02 - hw], [x1, 0.36, hw - 0.02], 0x17181a); // underside, which also casts the shadow
    S.box((b + c) / 2, t + 0.08, 0, 0.2, 0.15, 0.62, 0xfff0b8, SIGN, 'b'); // roof light, taxis only
  });
  if (near) for (const [x, k] of [[x0 + 0.85, -1], [x1 - 0.85, 1]]) for (const s of [1, -1]) mark(k, () => {
    const z = s * (hw - 0.1);
    S.wheel(x, 0.33, z, 0.33, 0.24, 12, TYRE, HUB);
    for (let i = 0; i < 5; i++) { // openings in the rim, so that the turning shows
      const u = (i / 5) * 6.2832, e = 0.3, o = z + s * 0.136, q = (r: number, v: number) => [x + Math.cos(v) * r, 0.33 + Math.sin(v) * r, o], l = [q(0.07, u), q(0.165, u - e), q(0.165, u + e), q(0.07, u)];
      if (s < 0) l.reverse();
      S.quad(l[0], l[1], l[2], l[3], 0x3a3d40);
    }
  }); else mark(0, () => { for (const x of [x0 + 0.85, x1 - 0.85]) S.box(x, 0.33, 0, 0.62, 0.62, W - 0.06, TYRE, 0, 'tb'); });
  return { S, wheel };
}

/** City bus, 12 m long, in the colours of the one in the garage. */
function bus(): Geo & { uv: number[] } {
  const S = new Shape(), wheel: number[] = [], uv: number[] = [], L = 6, hw = 1.27, h = 2.98, PALE = 0xf2f3f1;
  const mark = (w: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) { wheel[i] = w; uv[i * 2] ??= 0; uv[i * 2 + 1] ??= 0; } };
  const z = (y: number) => hw - (0.05 * (y - 0.35)) / 2.63, prof = [[-L, 0.35], [L - 0.05, 0.35], [L + 0.08, 0.7], [L, 2.7], [L - 0.35, h], [-L + 0.15, h], [-L, 2.8]];
  mark(0, () => {
    for (let i = 0; i < prof.length; i++) { const [a, b] = [prof[i], prof[(i + 1) % prof.length]]; S.quad([a[0], a[1], z(a[1])], [a[0], a[1], -z(a[1])], [b[0], b[1], -z(b[1])], [b[0], b[1], z(b[1])], PALE, PAINT); }
    for (const s of [1, -1]) {
      for (let i = 0; i < prof.length; i++) { const [a, b] = [prof[i], prof[(i + 1) % prof.length]], p = [0, 1.6, s * z(1.6)], q = [a[0], a[1], s * z(a[1])], r = [b[0], b[1], s * z(b[1])]; if (s > 0) S.quad(p, q, r, p, PALE, PAINT); else S.quad(p, r, q, p, PALE, PAINT); }
      const q = (x0: number, x1: number, y0: number, y1: number, c: number, m: number, o = 0.014) => { const p = [[x0, y0, s * (z(y0) + o)], [x1, y0, s * (z(y0) + o)], [x1, y1, s * (z(y1) + o)], [x0, y1, s * (z(y1) + o)]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], c, m); };
      q(-5.8, 5.75, 0.62, 0.86, 0x1f62a8, 0); q(-5.8, 5.75, 0.88, 0.95, 0xc8102e, 0);
      for (let i = 0; i < 7; i++) if (!(s > 0 && (i === 6 || i === 3))) q(-5.6 + i * 1.6, -4.12 + i * 1.6, 1.25, 2.35, DARK, GLASS);
      if (s > 0) for (const x of [4.05, -0.75]) { q(x, x + 1.25, 0.42, 2.45, DARK, GLASS, 0.018); q(x + 0.6, x + 0.65, 0.42, 2.45, 0x55606a, 0, 0.024); }
      for (const x of [3.35, -3.1]) for (let i = 0; i < 6; i++) { const e = (k: number): number[] => { const y = 0.48 + Math.sin((k / 6) * Math.PI) * 0.6; return [x + Math.cos((k / 6) * Math.PI) * 0.6, y, s * (z(y) + 0.01)]; }, p = [x, 0.48, s * (z(0.48) + 0.01)]; if (s > 0) S.quad(p, e(i), e(i + 1), p, 0x121314); else S.quad(p, e(i + 1), e(i), p, 0x121314); }
      S.quad(...([[L + 0.075, 0.55, s * 0.9 + 0.17], [L + 0.075, 0.55, s * 0.9 - 0.17], [L + 0.075, 0.76, s * 0.9 - 0.17], [L + 0.075, 0.76, s * 0.9 + 0.17]] as [number[], number[], number[], number[]]), 0xfff5dc, HEAD);
      S.quad(...([[-L - 0.02, 0.8, s * 1.05 - 0.08], [-L - 0.02, 0.8, s * 1.05 + 0.08], [-L - 0.02, 1.15, s * 1.05 + 0.08], [-L - 0.02, 1.15, s * 1.05 - 0.08]] as [number[], number[], number[], number[]]), 0xc31818, TAIL);
      S.box(L + 0.12, 2.1, s * 1.36, 0.1, 0.4, 0.18, 0x17191b);
    }
    S.quad([L + 0.082, 1.15, 1.13], [L + 0.082, 1.15, -1.13], [L + 0.036, 2.33, -1.12], [L + 0.036, 2.33, 1.12], DARK, GLASS);
    S.quad([-L - 0.012, 1.5, -1], [-L - 0.012, 1.5, 1], [-L - 0.012, 2.4, 1], [-L - 0.012, 2.4, -1], DARK, GLASS);
    S.box(-1.5, 3.08, 0, 3.4, 0.24, 1.8, 0xe5e6e3, 0, 'b'); S.box(L + 0.05, 0.45, 0, 0.16, 0.24, 2.4, 0x3a4045); S.box(-L - 0.04, 0.45, 0, 0.1, 0.24, 2.4, 0x3a4045);
  });
  // Signs: route and street in front, the number at the door side, the driver side and behind.
  const sign = (a: number[], b: number[], c: number[], d: number[], u: number) => mark(0, () => { const v = S.v; S.quad(a, b, c, d, 0x101214, ROUTE); [[0, 0], [u, 0], [u, 1], [0, 1]].forEach(([p, q], i) => { uv[(v + i) * 2] = p; uv[(v + i) * 2 + 1] = q; }); });
  sign([L + 0.065, 2.4, 0.95], [L + 0.065, 2.4, -0.95], [L + 0.05, 2.67, -0.95], [L + 0.05, 2.67, 0.95], 1);
  sign([3.0, 2.42, z(2.4) + 0.02], [3.7, 2.42, z(2.4) + 0.02], [3.7, 2.66, z(2.6) + 0.02], [3.0, 2.66, z(2.6) + 0.02], 0.24);
  sign([3.7, 2.42, -z(2.4) - 0.02], [3.0, 2.42, -z(2.4) - 0.02], [3.0, 2.66, -z(2.6) - 0.02], [3.7, 2.66, -z(2.6) - 0.02], 0.24);
  sign([-L - 0.016, 2.45, -0.35], [-L - 0.016, 2.45, 0.35], [-L - 0.016, 2.69, 0.35], [-L - 0.016, 2.69, -0.35], 0.24);
  for (const [x, k] of [[-3.1, -1], [3.35, 1]]) for (const s of [1, -1]) mark(k, () => S.wheel(x, 0.48, s * 1.1, 0.48, 0.3, 14, TYRE, 0xc2c7ca));
  return { S, wheel, uv };
}

/** Bicycle and rider. Legs are bent in the shader: `limb` is 1 for a thigh, 2 for a shin, with the side as its sign. */
function cycle(): Geo & { limb: number[] } {
  const S = new Shape(), wheel: number[] = [], limb: number[] = [], P = WHITE;
  const mark = (w: number, l: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) { wheel[i] = w; limb[i] = l; } };
  mark(0, 0, () => {
    S.tube([[-0.08, 0.31, 0], [0.37, 0.8, 0]], [0.022, 0.02], 5, P, PAINT); S.tube([[-0.2, 0.8, 0], [0.35, 0.86, 0]], [0.018, 0.018], 5, P, PAINT); S.tube([[-0.08, 0.3, 0], [-0.22, 0.92, 0]], [0.02, 0.016], 5, P, PAINT);
    S.tube([[-0.53, 0.34, 0], [-0.08, 0.31, 0]], [0.014, 0.014], 4, P, PAINT); S.tube([[-0.53, 0.34, 0], [-0.19, 0.8, 0]], [0.012, 0.012], 4, P, PAINT); S.tube([[0.53, 0.34, 0], [0.38, 0.98, 0]], [0.014, 0.018], 5, P, PAINT);
    S.tube([[0.34, 1.04, 0.24], [0.4, 1.02, 0], [0.34, 1.04, -0.24]], [0.013, 0.013, 0.013], 5, 0x22262a); S.box(-0.25, 0.95, 0, 0.26, 0.06, 0.13, 0x1a1c1e);
    S.box(0.47, 0.92, 0, 0.05, 0.07, 0.07, 0xfff5dc, HEAD); S.box(-0.4, 0.82, 0, 0.04, 0.07, 0.07, 0xc31818, TAIL);
    // Rider: back, arms, head and helmet.
    S.tube([[-0.26, 0.98, 0], [-0.2, 1.08, 0], [-0.06, 1.33, 0], [0.04, 1.47, 0]], [[0.13, 0.11], [0.15, 0.115], [0.18, 0.12], [0.12, 0.08]], 8, P, TOP);
    for (const s of [1, -1]) { S.tube([[0.02, 1.42, s * 0.18], [0.16, 1.22, s * 0.24], [0.33, 1.06, s * 0.22]], [0.05, 0.042, 0.03], 5, P, TOP); S.ball(0.35, 1.05, s * 0.22, 0.035, 0.03, 0.035, 5, P, SKIN); }
    S.tube([[0.03, 1.46, 0], [0.08, 1.55, 0]], [0.05, 0.047], 5, P, SKIN); S.ball(0.11, 1.63, 0, 0.1, 0.12, 0.085, 8, P, SKIN); S.ball(0.1, 1.68, 0, 0.135, 0.105, 0.1, 8, P, PAINT, 0, 1);
  });
  for (const s of [1, -1]) for (const k of [1, 2]) mark(0, k * s, () => { // along x from 0 to 1, bent into place later
    S.tube([[0, 0, 0], [1, 0, 0]], k === 1 ? [0.078, 0.055] : [0.055, 0.038], 6, P, k === 1 ? LOW : LOW, false);
    if (k === 2) S.box(1, -0.02, 0, 0.09, 0.1, 0.08, 0x2a2a2c);
  });
  for (const [x, k] of [[-0.53, -1], [0.53, 1]]) mark(k, 0, () => {
    const r = 0.34, n = 14;
    for (let i = 0; i < n; i++) { const p = (j: number, q: number, z: number) => [x + Math.cos((j / n) * 6.2832) * q, 0.34 + Math.sin((j / n) * 6.2832) * q, z]; S.quad(p(i, r, 0.02), p(i + 1, r, 0.02), p(i + 1, r - 0.045, 0.02), p(i, r - 0.045, 0.02), TYRE); S.quad(p(i + 1, r, -0.02), p(i, r, -0.02), p(i, r - 0.045, -0.02), p(i + 1, r - 0.045, -0.02), TYRE); S.quad(p(i, r, 0.02), p(i, r, -0.02), p(i + 1, r, -0.02), p(i + 1, r, 0.02), TYRE); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; S.beam([x, 0.34, 0], [x + Math.cos(a) * 0.3, 0.34 + Math.sin(a) * 0.3, 0], 0.012, 0xb9bdc0); }
  });
  return { S, wheel, limb };
}

const GLSL = /* glsl */ `
attribute vec4 pcol;
attribute float wh;
attribute vec4 at;   // x, y, z, yaw
attribute vec4 mo;   // pitch, roll, distance rolled, size
attribute vec4 kd;   // body, brake, blinker, row of the bus sign
attribute vec3 tint;
varying vec4 vCol;
varying vec3 vTint;
flat varying vec4 vKd;
vec3 cp, cn, raw;
void turnXY(vec2 o, float a) { float c = cos(a), s = sin(a); vec2 d = cp.xy - o; cp.xy = o + vec2(d.x * c - d.y * s, d.x * s + d.y * c); cn.xy = vec2(cn.x * c - cn.y * s, cn.x * s + cn.y * c); }
void stand() {
  raw = cp; // before it is turned into the world
  cp *= mo.w;
  float c = cos(mo.y), s = sin(mo.y);
  cp.yz = vec2(cp.y * c - cp.z * s, cp.y * s + cp.z * c); cn.yz = vec2(cn.y * c - cn.z * s, cn.y * s + cn.z * c);
  turnXY(vec2(0.0), mo.x);
  float a = at.w + 1.5707963; c = cos(a); s = sin(a);
  cp = vec3(cp.x * c + cp.z * s, cp.y, -cp.x * s + cp.z * c) + at.xyz; cn = vec3(cn.x * c + cn.z * s, cn.y, -cn.x * s + cn.z * c);
}
`;
const BODY: Record<string, string> = {
  car: `attribute vec3 p1, p2, n1, n2;
    void body() {
      int k = int(kd.x + 0.5), t = k == 3 ? 0 : k;
      cp = t == 0 ? position : t == 1 ? p1 : p2; cn = t == 0 ? normal : t == 1 ? n1 : n2;
      if (wh != 0.0) turnXY(vec2(sign(wh) * ((t == 0 ? 2.3 : t == 1 ? 2.325 : 2.5) - 0.85), 0.33), -mo.z / 0.33);
      if (int(pcol.a * 255.0 + 0.5) == ${SIGN} && k != 3) cp = vec3(0.0, 1.0, 0.0);
      stand();
    }`,
  bus: `attribute vec2 suv; varying vec2 vS;
    void body() { cp = position; cn = normal; vS = suv; if (wh != 0.0) turnXY(vec2(wh < 0.0 ? -3.1 : 3.35, 0.48), -mo.z / 0.48); stand(); }`,
  cycle: `attribute float limb;
    void body() {
      cp = position; cn = normal;
      if (wh != 0.0) turnXY(vec2(sign(wh) * 0.53, 0.34), -mo.z / 0.34);
      if (limb != 0.0) { // hip and pedal are given, the knee follows
        float sd = sign(limb), a = -mo.z / 0.95 + (sd > 0.0 ? 0.0 : 3.14159);
        vec2 H = vec2(-0.22, 0.98), F = vec2(-0.08 + cos(a) * 0.17, 0.33 + sin(a) * 0.17), d = F - H;
        float l = length(d), h = sqrt(max(0.0, 0.43 * 0.43 - l * l * 0.25));
        vec2 K = (H + F) * 0.5 + vec2(-d.y, d.x) / l * h, A = abs(limb) < 1.5 ? H : K, B = abs(limb) < 1.5 ? K : F, u = normalize(B - A), n = vec2(-u.y, u.x);
        cp = vec3(A + (B - A) * cp.x + n * cp.y, cp.z + sd * mix(0.09, 0.11, cp.x)); cn = vec3(u * cn.x + n * cn.y, cn.z);
      }
      stand();
    }`,
};

/** Where people sit in the three bodies. */
const CABINS: Cabin[] = [[4.6, 1.82, 1.43, 0.92, 0.75, 1.35, 1.95, 1.2], [4.65, 1.82, 1.72, 1.05, 0.1, 0.45, 1.85, 1.15], [5, 1.94, 2.05, 1.15, 0.03, 0.12, 1.35, 0.7]].map(([l, w, roof, belt, a, b, c, d]) => ({ x: [a - l / 2, b - l / 2, l / 2 - c, l / 2 - d], belt, roof, half: w / 2 }));

function material(name: 'car' | 'bus' | 'cycle', signs?: THREE.Texture) {
  const inside = name !== 'cycle';
  const m = lambert({
    name: `street-${name}`,
    vHead: `${GLSL}${BODY[name]}${inside ? CABIN_V : ''}`,
    vNormal: `body();${inside ? ' vIn = raw; vEye = homeward(cameraPosition, at, mo.x, mo.y, mo.w); vWho = who;' : ''}\nvec3 objectNormal = cn;`,
    vBegin: 'transformed = cp;\nvCol = pcol; vTint = tint; vKd = kd;',
    uniforms: signs ? { uSigns: { value: signs } } : {},
    fHead: `varying vec4 vCol;\nvarying vec3 vTint;\nflat varying vec4 vKd;\n${signs ? 'uniform sampler2D uSigns;\nvarying vec2 vS;' : ''}${name === 'cycle' ? 'uniform float uNone;' : ''}${inside ? cabin(CABINS) : ''}${name === 'bus' ? COACH : ''}`,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      vec3 c = pow(vCol.rgb, vec3(2.2));
      float blink = step(0.5, fract(uTime * 1.35));
      if (k == ${PAINT}) { c *= vTint; float f = 0.05 + 0.7 * pow(1.0 - max(dot(n, V), 0.0), 4.0); glow = skyAt(reflect(-V, n)) * f * 0.55; }
      else if (k == ${GLASS}) { float f = 0.05 + 0.6 * pow(1.0 - max(dot(n, V), 0.0), 4.0); glow = skyAt(reflect(-V, n)) * f; ${name === 'car' ? 'int b = int(vKd.x + 0.5); vec4 q = cabin(b == 3 ? 0 : b, distance(vWP, cameraPosition));' : name === 'bus' ? 'vec4 q = coach(distance(vWP, cameraPosition));' : 'vec4 q = vec4(0.0);'} c *= 1.0 - q.a; glow += q.rgb * q.a * (1.0 - f) * vec3(0.86, 0.9, 0.88); }
      else if (k == ${HEAD}) glow = vec3(1.0, 0.95, 0.84) * (0.06 + 3.0 * uNight);
      else if (k == ${TAIL}) glow = c * (0.05 + 1.5 * uNight + 2.4 * vKd.y);
      else if (k == 3) glow = c * 2.6 * step(vKd.z, -0.5) * blink;
      else if (k == 4) glow = c * 2.6 * step(0.5, vKd.z) * blink;
      else if (k == ${SIGN}) glow = c * (0.25 + 1.3 * uNight);
      ${signs ? `else if (k == ${ROUTE}) { vec3 t = texture2D(uSigns, vec2(vS.x, 1.0 - (vKd.w + 1.0 - vS.y) / ${ROUTES.length}.0)).rgb; c = t * 0.15 + 0.004; glow = t * 1.15; }` : ''}
      ${name === 'cycle' ? `else if (k == ${TOP}) c = tintOf(vKd.x); else if (k == ${LOW}) c = vec3(0.045, 0.055, 0.075); else if (k == ${SKIN}) c = tintOf(vKd.w);` : ''}
      diffuseColor.rgb = weathered(c, n, w, 0.95);`,
  });
  m.shadowSide = THREE.DoubleSide; // the roof throws the shadow: the underside is too close to the road
  return m;
}

/** Shadows need the same bending of the shape. */
function shade(name: 'car' | 'bus' | 'cycle') {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => `street-${name}-depth`;
  m.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\n${GLSL}${BODY[name]}`).replace('#include <begin_vertex>', 'body();\nvec3 transformed = cp;'); };
  return m;
}

const FIELDS: [string, number][] = [['at', 4], ['mo', 4], ['kd', 4], ['who', 4], ['tint', 3]];
class Batch {
  readonly mesh: THREE.Mesh;
  private a: Record<string, THREE.InstancedBufferAttribute> = {};
  private box = new THREE.Box3(); private at = new THREE.Vector3();
  n = 0;
  constructor(readonly max: number, g: THREE.InstancedBufferGeometry, mat: THREE.Material, depth: THREE.Material) {
    for (const [k, s] of FIELDS) { const b = (this.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s)); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    g.boundingSphere = new THREE.Sphere();
  }
  start() { this.n = 0; this.box.makeEmpty(); }
  put(c: Car, size: number, body: number, blink: number, row: number) {
    if (this.n >= this.max) return;
    const i = this.n++, A = this.a;
    A.at.setXYZW(i, c.x, c.y, c.z, c.yaw); A.mo.setXYZW(i, c.pitch, c.roll, c.spin, size); A.kd.setXYZW(i, body, c.brake, blink, row);
    attend(c); const [seed, also] = crew(c.id, c.kind === TAXI); A.who.setXYZW(i, seed, c.eyes.turn, c.eyes.fore, also);
    tint.setHex(c.tint, THREE.SRGBColorSpace); A.tint.setXYZ(i, tint.r, tint.g, tint.b);
    this.box.expandByPoint(this.at.set(c.x, c.y, c.z));
  }
  /** Of those put in, all throw a shadow and the first `seen` are drawn. */
  end(seen = this.n) {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = seen;
    this.mesh.visible = this.n > 0;
    if (seen < this.n) { const all = this.n; this.mesh.onBeforeShadow = () => { g.instanceCount = all; }; this.mesh.onAfterShadow = () => { g.instanceCount = seen; }; } else this.mesh.onBeforeShadow = this.mesh.onAfterShadow = () => {};
    if (this.n) { this.box.getBoundingSphere(g.boundingSphere!); g.boundingSphere!.radius += 7; } // so that nobody draws what is out of sight
    if (this.n) for (const [k, s] of FIELDS) { const b = this.a[k]; b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; }
  }
}
const tint = new THREE.Color();
/** Hands and head of the driver go with the bend the car is in. */
function attend(c: Car) {
  const e = c.eyes, now = U.uTime.value, dt = now - e.t;
  if (dt <= 0) return;
  if (dt < 0.4) { const w = Math.atan2(Math.sin(c.yaw - e.yaw), Math.cos(c.yaw - e.yaw)) / dt, k = 1 - Math.exp(-6 * dt); if (c.v > 0.6) e.turn += (Math.max(-1, Math.min(1, (6 * w) / Math.max(2, c.v))) - e.turn) * k; e.fore += (Math.max(-0.05, Math.min(0.09, -((c.v - e.v) / dt) * 0.014)) - e.fore) * k * 0.7; }
  e.t = now; e.yaw = c.yaw; e.v = c.v;
}

function geometry(g: Geo, more: Record<string, [ArrayLike<number>, number]> = {}) {
  const s = g.S.done(), I = new THREE.InstancedBufferGeometry();
  I.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); I.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 4, true)); I.setAttribute('pcol', new THREE.BufferAttribute(s.col, 4, true));
  I.setIndex(new THREE.BufferAttribute(s.idx, 1));
  I.setAttribute('wh', new THREE.BufferAttribute(new Float32Array(g.wheel), 1));
  for (const [k, [a, n]] of Object.entries(more)) I.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
  return I;
}
function cars(near: boolean) {
  const g = [0, 1, 2].map((t) => car(t, near)), I = geometry(g[0]);
  for (const t of [1, 2]) {
    const s = g[t].S.done();
    if (s.pos.length !== I.getAttribute('position').array.length) throw new Error('car bodies differ in structure');
    I.setAttribute(`p${t}`, new THREE.BufferAttribute(s.pos, 3)); I.setAttribute(`n${t}`, new THREE.BufferAttribute(s.nrm, 4, true));
  }
  return I;
}

const SKINS = [0xf3cfb3, 0xc78a5f, 0x9a6038, 0x4b2c1c], SHIRTS = [0x8a4a46, 0x4b5f7d, 0x5f7a64, 0x9a8a55, 0x6b6f76, 0xb7b1a4];
/** Palette of the riders: shirts first, then skins. */
export const RIDER = { shirts: SHIRTS.length, skins: SKINS.length };

/** Draws all vehicles: four meshes, plus one for the light they throw at night. */
export class Fleet {
  readonly root = new THREE.Group();
  private near: Batch; private far: Batch; private buses: Batch; private bikes: Batch;
  private glow: Glow;
  private close: Car[] = [];
  /** Drawn in the last frame, for tests. */
  drawn = { near: 0, far: 0, bus: 0, bike: 0 };

  constructor(private net: Net) {
    const map = paint(512, ROW * ROUTES.length, (c, w, h) => {
      c.fillStyle = '#08090a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffb22e'; c.textBaseline = 'middle';
      ROUTES.forEach(([n, name], i) => { c.font = `700 60px ${DISPLAY}`; c.textAlign = 'center'; c.fillText(String(n), w * 0.12, (i + 0.54) * ROW, w * 0.2); c.textAlign = 'left'; c.fillText(name, w * 0.28, (i + 0.54) * ROW, w * 0.68); });
    });
    map.colorSpace = THREE.SRGBColorSpace;
    const pals = [...SHIRTS, ...SKINS].map((h) => { const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; });
    const rider = material('cycle'), base = rider.onBeforeCompile;
    rider.onBeforeCompile = (s, r) => { base.call(rider, s, r); s.fragmentShader = s.fragmentShader.replace('uniform float uNone;', `const vec3 PAL[${pals.length}] = vec3[](${pals.join(', ')});\nvec3 tintOf(float i) { return PAL[int(i + 0.5)]; }`); };
    const paintJob = material('car'), dark = shade('car');
    this.near = new Batch(48, cars(true), paintJob, dark);
    this.near.mesh.castShadow = false; // the simple cars do that for them
    this.far = new Batch(220, cars(false), paintJob, dark);
    const b = bus(), y = cycle();
    this.buses = new Batch(8, geometry(b, { suv: [b.uv, 2] }), material('bus', map), shade('bus'));
    this.bikes = new Batch(16, geometry(y, { limb: [y.limb, 1] }), rider, shade('cycle'));
    this.glow = new Glow();
    this.root.add(this.near.mesh, this.far.mesh, this.buses.mesh, this.bikes.mesh, this.glow.mesh);
  }

  /** Send everyone to the graphics card. `fade` gives the size of a car from its distance to the middle of the scene. */
  draw(list: Car[], cam: THREE.PerspectiveCamera, fade: (c: Car) => number) {
    const { near, far, buses, bikes, glow, net: N } = this, night = U.uNight.value > 0.12, p = cam.position, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10];
    for (const b of [near, far, buses, bikes]) b.start();
    glow.n = 0;
    this.close.length = 0;
    let bus = 1e9, bike = 1e9;
    for (const c of list) {
      const dx = c.x - p.x, dy = c.y - p.y, dz = c.z - p.z, d2 = dx * dx + dy * dy + dz * dz;
      if (dx * fx + dy * fy + dz * fz < -16) continue; // behind the camera
      const size = fade(c);
      if (size < 0.02) continue;
      const cornering = c.crossing ? N.turn[c.past] : 0, soon = c.crossing ? 99 : c.path.len - c.s, side = c.aside && c.s < c.swing[1] ? -1 : cornering ? (cornering === LEFT ? -1 : 1) : c.blink && soon < 38 ? Math.sign(c.blink) : 0;
      if (c.kind === BUS) { buses.put(c, size, 0, side, Math.max(0, ROUTES.findIndex((r) => r[0] === c.route))); bus = Math.min(bus, d2); }
      else if (c.kind === CYCLE) { bikes.put(c, size, c.bodyTint, 0, c.skin); bike = Math.min(bike, d2); }
      else if (d2 < 46 * 46 && near.n < near.max) { near.put(c, size, c.kind === TAXI ? 3 : c.kind, side, 0); this.close.push(c); } else far.put(c, size, c.kind === TAXI ? 3 : c.kind, side, 0);
      if (night && d2 < 260 * 260) glow.put(c, size);
    }
    const seen = far.n;
    for (const c of this.close) far.put(c, fade(c), c.kind === TAXI ? 3 : c.kind, 0, 0);
    near.end(); far.end(seen); buses.end(); bikes.end(); glow.end();
    // Shadows cost as much as the things themselves: only for what is close, and not for everything at once.
    buses.mesh.castShadow = bus < 150 * 150;
    bikes.mesh.castShadow = bike < 60 * 60 && !(buses.mesh.castShadow && buses.n);
    this.drawn = { near: near.n, far: seen, bus: buses.n, bike: bikes.n };
  }

  dispose() { for (const m of this.root.children as THREE.Mesh[]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}

/** Light on the road in front of each car, and a halo around its lamps. */
class Glow {
  readonly mesh: THREE.Mesh;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(160 * 4), 4); private mo = new THREE.InstancedBufferAttribute(new Float32Array(160 * 4), 4);
  n = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), pos: number[] = [], kind: number[] = [], idx: number[] = [];
    // One quad on the road, two halos in front, two behind. The third number of a halo is its side.
    for (let q = 0; q < 5; q++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, q % 2 ? 1 : -1); kind.push(q === 0 ? 0 : q < 3 ? 1 : 2); } const b = q * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1)); g.setIndex(idx);
    for (const b of [this.at, this.mo]) b.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('at', this.at); g.setAttribute('mo', this.mo);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight },
      vertexShader: `attribute float kind; attribute vec4 at, mo; varying vec2 q; varying float vK, vA;
        void main() {
          q = position.xy; vK = kind; vA = 1.0;
          float a = at.w + 1.5707963, c = cos(a), s = sin(a); vec3 f = vec3(c, sin(mo.x), -s), r = vec3(s, 0.0, c), p;
          float len = mo.y, hw = mo.z;
          bool bike = mo.w > 0.5 && mo.w < 1.5, bus = mo.w > 1.5;
          if (kind < 0.5) { p = at.xyz + f * (len * 0.5 + 6.4 + position.x * 6.4) + r * position.y * (bike ? 0.8 : 2.6) + vec3(0.0, 0.05, 0.0); vA = bike ? 0.35 : 1.0; }
          else {
            float front = kind < 1.5 ? 1.0 : -1.0;
            vec3 o = at.xyz + f * front * (len * 0.5 + 0.06) * (bike ? 0.5 : 1.0) + r * position.z * (bike ? 0.0 : bus ? (kind < 1.5 ? 0.9 : 1.05) : hw - 0.28) + vec3(0.0, bike ? (kind < 1.5 ? 0.92 : 0.82) : bus && kind > 1.5 ? 0.98 : 0.66, 0.0), v = cameraPosition - o;
            float d = length(v), face = dot(v / d, f) * front;
            vA = smoothstep(0.05, 0.5, face) * (bike ? 0.4 : 1.0);
            vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), v)), T = cross(v / d, R);
            float w = (kind < 1.5 ? 0.36 : 0.24) * (bike ? 0.5 : 1.0) * (1.0 + d * 0.014);
            p = o + (R * position.x + T * position.y) * w + v / d * 0.15;
          }
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform float uNight; varying vec2 q; varying float vK, vA;
        void main() {
          vec3 c; float a;
          if (vK < 0.5) { float u = q.x * 0.5 + 0.5; a = smoothstep(0.0, 0.2, u) * pow(1.0 - u, 1.6) * smoothstep(1.0, 0.0, abs(q.y) / (0.4 + 0.6 * u)) * 0.17 * vA; c = vec3(1.0, 0.93, 0.78); }
          else { float d = length(q); a = pow(max(0.0, 1.0 - d), 2.4) * vA * (vK < 1.5 ? 0.8 : 0.55); c = vK < 1.5 ? vec3(1.0, 0.95, 0.84) : vec3(1.0, 0.10, 0.06); }
          gl_FragColor = vec4(c * a * smoothstep(0.1, 0.7, uNight), 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.mesh.visible = false;
  }
  put(c: Car, size: number) {
    if (this.n >= 160 || size < 0.6) return;
    const i = this.n++;
    this.at.setXYZW(i, c.x, c.y, c.z, c.yaw); this.mo.setXYZW(i, c.pitch, c.len, c.hw, c.kind === CYCLE ? 1 : c.kind === BUS ? 2 : 0);
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const b of [this.at, this.mo]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * 4); b.needsUpdate = true; }
  }
}
