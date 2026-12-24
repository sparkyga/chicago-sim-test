import * as THREE from 'three';
import { SURFACE } from '../../render/glsl';
import { groundMaterial, lambert } from '../../render/materials';
import { CUTS } from './frieze';
import { cells } from './paint';
import { HALL, IN } from './plan';

const VARY = { vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nvarying vec2 vTx;', vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;\nvTx = vec2(0.0);', fHead: 'varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\nvarying vec2 vTx;\n' };
/** From this code on red and green of a vertex say where on its picture it lies, and blue says which picture. */
const PICTURE = 40;
const picture = (n: number) => ({ vHead: `${VARY.vHead}\nuniform vec4 uCell[${n}];`, vBegin: `${VARY.vBegin}\nif (pcol.a * 255.0 > ${PICTURE - 0.5}) { vec4 q = uCell[int(pcol.b * 255.0 + 0.5)]; vTx = q.xy + pcol.rg * q.zw; }` });

/** What the last byte of the colour means on the outside. From 20 to 37 the codes of `M` in art.ts hold. */
export const O = { PLAIN: 0, /** Coursed limestone on walls round the middle, whose joints follow the curve, and on flat ones. */ ROUND: 1, FLAT: 2, GLASS: 3, BRONZE: 4, /** Lamp glass. */ LAMP: 5, /** Leaves of the small trees: green, then russet, then only a few. */ LEAF: 6, /** Carved, cast and lettered pictures. */ RELIEF: 40, CAST: 41, SIGN: 42 } as const;
const uRelief = { value: null as THREE.Texture | null }, uCarved = { value: 0 };
/** The sheet of reliefs, and 1 once it is there to be seen. */
export const CARVED = { art: uRelief, done: uCarved };

/** Everything stone and bronze on the outside in one material: limestone with dark runs under its ledges, glass, bronze, reliefs. */
export const OUTSIDE = lambert({
  name: 'elks-outside', ...VARY, ...picture(CUTS.length), uniforms: { uArt: uRelief, uCarved, uCell: { value: CUTS } },
  fHead: `${VARY.fHead}uniform sampler2D uArt;\nuniform float uCarved, uLeaf;\nuniform vec3 uLeafTint;\n${SURFACE}
    vec3 limestone(vec3 c, vec2 q, float px, bool cut) {
      float mid = 1.0 - smoothstep(0.05, 0.3, px), near = 1.0 - smoothstep(0.02, 0.10, px);
      c *= 0.90 + 0.12 * vnoise(q * vec2(0.5, 0.8) + 7.0) + 0.05 * vnoise(q * vec2(1.1, 6.0)) + near * 0.04 * vnoise(q * 14.0);
      if (!cut) return c;
      float r = floor(q.y / 0.52), l = 1.35 + 0.5 * h11(r + 2.0), u = q.x / l + r * 0.47, k = h21(vec2(floor(u), r)); vec2 e = vec2(fract(u) * l, fract(q.y / 0.52) * 0.52);
      c *= 1.0 + mid * 0.17 * (k - 0.5); c = mix(c, c * vec3(1.02, 0.985, 0.93), mid * step(0.7, h21(vec2(r, floor(u) + 4.0))));
      float j = max(1.0 - smoothstep(0.004, 0.004 + max(px, 0.006), min(e.x, l - e.x)), 1.0 - smoothstep(0.004, 0.004 + max(px, 0.006), min(e.y, 0.52 - e.y)));
      return c * (1.0 - 0.22 * mid * j * min(1.0, 0.02 / max(px, 0.006)));
    }
    /** Dark runs where rain comes down from a ledge at height h. */
    float runs(vec2 q, float h, float l) { return smoothstep(0.50, 0.85, vnoise(vec2(q.x * 2.7, q.y * 0.22 + h))) * exp(-(h - q.y) / l) * step(q.y, h); }
    const vec3 LAMPS[6] = vec3[6](vec3(16.95, 12.3, 2.95), vec3(16.95, 12.3, -2.95), vec3(8.55, 12.05, 27.6), vec3(8.55, 12.05, 33.9), vec3(8.55, 12.05, -27.6), vec3(8.55, 12.05, -33.9));`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    vec3 c = pow(vCol.rgb, vec3(2.2)), m = normalize(vON);
    float px = max(length(fwidth(vOP)) * 0.6, 1e-4), rad = length(vOP.xz), hold = 0.9;
    vec2 q = rad < 17.2 && abs(vOP.z) < 17.0 ? vec2(atan(vOP.z, vOP.x) * 16.0, vOP.y) : vec2(dot(vOP.xz, normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0))), vOP.y);
    if (k >= ${PICTURE}) c = mix(k == 40 ? vec3(0.42, 0.37, 0.28) : vec3(0.02, 0.022, 0.019), texture(uArt, vTx).rgb, uCarved);
    if (k <= 2 || k == 40) {
      if (k < 40) c = limestone(c, q, px, k > 0);
      if (abs(m.y) < 0.6) { float d = rad < 17.2 && abs(vOP.z) < 17.0 ? 0.55 * runs(q, 16.1, 0.5) + 0.45 * runs(q, 30.3, 1.1) + 0.35 * runs(q, 33.0, 1.6) : 0.55 * runs(q, 16.85, 1.3) + 0.4 * runs(q, 13.5, 1.0) + 0.3 * runs(q, 8.3, 0.8); c *= 1.0 - min(d, 0.6) * vec3(0.72, 0.75, 0.8); }
      else c *= mix(1.0, 0.80 + 0.25 * vnoise(vOP.xz * 1.3), step(0.6, m.y));
    } else if (k == 3) { float f = pow(1.0 - abs(dot(n, V)), 4.0); glow = mix(skyAt(reflect(-V, n)) * (0.13 + 0.70 * f), vec3(0.42, 0.29, 0.14), uNight); hold = 0.3; }
    else if (k == 4 || k == 41) { float f = pow(1.0 - max(dot(n, V), 0.0), 3.0), z = 1.0 - smoothstep(0.004, 0.03, px); // cast bronze is never quite smooth
      vec3 R = normalize(reflect(-V, n) + 0.34 * z * (vec3(vnoise3(vOP * vec3(24.0, 11.0, 24.0)), vnoise3(vOP * vec3(24.0, 11.0, 24.0) + 5.0), vnoise3(vOP * vec3(24.0, 11.0, 24.0) + 9.0)) - 0.5)); c *= 0.8 + 0.4 * vnoise3(vOP * vec3(9.0, 4.0, 9.0)) * z + 0.2 * (1.0 - z); glow = mix(vec3(dot(skyAt(vec3(R.x, max(R.y, 0.0), R.z)), vec3(0.3, 0.5, 0.2))), skyAt(vec3(R.x, max(R.y, 0.0), R.z)), 0.45) * (0.035 + 0.24 * f) * smoothstep(-0.5, 0.4, R.y) * (k == 41 ? 0.3 + 2.0 * c.g : 1.0) + uSunCol * 0.14 * pow(max(dot(R, uSunDir), 0.0), 14.0); }
    else if (k == 5) glow = c * (0.10 + 1.7 * uNight);
    else if (k == 6) { float a = h31(floor(vOP * 2.6)); if (a > 0.45 + 1.2 * uLeaf) discard; c = mix(vec3(0.33, 0.175, 0.085) * (0.7 + 0.6 * a), c * uLeafTint * (0.75 + 0.45 * a), smoothstep(0.25, 0.65, uLeaf + 0.3 * (a - 0.5))); }
    else if (k >= 20 && k < 40) surface(c, glow, k, vOP, m, n, V, px, hold);
    diffuseColor.rgb = weathered(c, n, w, k == 3 ? 0.3 : hold);
    if (uNight > 0.0 && k != 3 && k != 5) {
      // Lamps on the ledge wash the wall behind the columns; the lanterns at the door and the niches light the stone round them.
      vec3 L = vec3(0.0); if (rad < 14.9 && vOP.y > 16.8 && vOP.y < 26.7) L += 0.85 * exp(-(vOP.y - 17.0) / 4.4) * (0.8 + 0.2 * cos(atan(vOP.z, vOP.x) * 24.0 + 3.14159));
      for (int i = 0; i < 6; i++) { vec3 d = LAMPS[i] - vOP; float e = dot(d, d); if (e < 60.0) L += 1.5 * (0.25 + 0.75 * max(dot(m, d / sqrt(e)), 0.0)) / (1.0 + 0.55 * e); }
      glow += diffuseColor.rgb * vec3(1.0, 0.76, 0.48) * uNight * L;
    }`,
});

/** The city's own grass, for lawns laid over bare ground. */
export const GRASS = groundMaterial();

const f = (v: number) => v.toFixed(5);
/** What the last byte of the colour means inside the hall. */
export const H = {
  /** Plaster and paint. */ PLAIN: 0, /** Coursed white marble. */ WALL: 1, GOLD: 2, FLOOR: 3, BRONZE: 4, /** White marble without joints. */ WHITE: 5, BLACK: 6, /** Dark red, or rose, by its colour. */ ROSSO: 7, VERDE: 8, /** Grey-green in long waves. */ CIPOLLINO: 9, /** Broken white in a dark net. */ BRECCIA: 10,
  GLOW: 12, /** Glass round the sunburst. */ PALE: 13, CLOTH: 14,
  /** Lit picture. */ ART: 40, MOSAIC: 41, /** Window: daylight comes through the picture. */ GLASS: 42, SUN: 43, /** Coffers. */ DOME: 44,
} as const;

/** Light in the hall. Daylight comes from the glass in the dome and the twelve windows, lamplight from behind the ring over the columns, from
 *  spots over the statues and from the lanterns behind the arches. Points and directions are in the building's frame. */
const LIGHT = /* glsl */ `
uniform sampler2D uArt;
uniform vec4 uLamp;
vec3 inHall(vec3 d) { return vec3(d.x * ${f(Math.cos(HALL.a))} - d.z * ${f(Math.sin(HALL.a))}, d.y, d.x * ${f(Math.sin(HALL.a))} + d.z * ${f(Math.cos(HALL.a))}); }
/** Angle of the nearest arch. */
float archAt(float t) { float q = abs(t); return sign(t) * (q < 0.32725 ? 0.0 : q < 1.11265 ? 0.6544985 : q < 2.02895 ? 1.5707963 : q < 2.81435 ? 2.4870942 : 3.1415927); }
/** Metres along the wall to the axis of the nearest niche. */
float nicheAt(float t, float r) { float q = abs(t); return abs((q < 1.5707963 ? q : 3.1415927 - q) - 1.11265) * r; }
/** Light of the sky through milky glass: hardly blue any more. */
vec3 daylight() { vec3 d = uSkyMid * 0.72 + uSkyTop * 0.28; return mix(d, vec3(0.98, 1.0, 1.02) * dot(d, vec3(0.3, 0.5, 0.2)), 0.85); }
vec3 hallLight(vec3 p, vec3 m) {
  float r = length(p.xz), t = atan(p.z, p.x), face = dot(m.xz, -p.xz) / max(r, 0.01), up = m.y;
  vec3 day = daylight(), warm = uLamp.rgb, L;
  if (p.y > 23.2 && r < 10.9 || p.y > 25.0) { // ring, cove and dome
    float cove = smoothstep(9.75, 10.2, r) * step(p.y, 25.0), k = max(dot(m, normalize(vec3(0.0, 13.0, 0.0) - p)), 0.0);
    warm *= vec3(1.0, 1.16, 1.40); // up here the lamps look nearly white
    L = warm * mix(0.24 + 0.60 * k, 0.66 + 0.22 * max(-up, 0.0), cove) + day * (0.05 + 0.13 * k);
    L *= mix(1.0, 0.86, smoothstep(30.0, 35.0, p.y));
  } else if (p.y > 16.5 && r > 9.6) { // behind the columns: lamps above, windows beside
    float w = exp(-(24.0 - p.y) / 3.6), k = t / 0.2617994, b = abs(fract(k * 0.5 + 0.5) - 0.5) * 2.0;
    L = warm * (0.26 + 0.52 * w) * (0.56 + 0.40 * max(face, 0.0) + 0.24 * up) + day * (0.16 + 0.20 * smoothstep(0.7, 0.2, b)) * (0.8 + 0.3 * max(up, 0.0));
    float o = abs(fract(k) - 0.5) * 2.87; L *= 1.0 - 0.38 * smoothstep(10.55, 10.95, r) * exp(-o * o * 5.0); // in the shade of the column
  } else { // the floor, the lower wall
    float hi = smoothstep(11.0, 15.0, p.y); L = (day * mix(0.30, 0.37, hi) + warm * mix(0.27, 0.19, hi)) * (0.56 + 0.26 * max(face, 0.0) + 0.22 * up) * (1.0 - 0.45 * step(0.6, up) * step(p.y, 9.0));
    L *= 1.0 - 0.32 * exp(-max(11.98 - p.y, 0.0) * 4.5) * step(p.y, 11.99) * step(9.6, r) - 0.22 * exp(-max(15.95 - p.y, 0.0) * 6.0) * step(p.y, 15.96);
    L *= 1.0 - 0.22 * exp(-(p.y - 8.7) * 1.8) * (1.0 - step(0.6, up)) - 0.12 * smoothstep(5.0, 9.4, r) * step(0.6, up);
    float s = nicheAt(t, r);
    if (r > 8.6 && s < 1.5 && p.y > 9.2 && p.y < 12.6) { // a spot over each statue
      vec3 d = normalize(vec3(-p.x / r * 0.75, 1.0, -p.z / r * 0.75));
      L += warm * (0.10 + 0.66 * max(dot(m, d), 0.0) + 0.17 * max(face, 0.0)) * smoothstep(1.05, 0.40, s) * smoothstep(8.9, 9.5, r) * smoothstep(12.6, 11.9, p.y);
    }
  }
  if (p.y < 15.6 && r > 9.72) { // under the arches and behind them
    float a = archAt(t), k = smoothstep(9.72, 11.3, r);
    vec3 d = vec3(cos(a) * ${f(IN.spot)}, 12.35, sin(a) * ${f(IN.spot)}) - p; float q = dot(d, d);
    vec3 B = warm * vec3(1.0, 0.84, 0.62) * (0.07 + 0.95 * (0.32 + 0.68 * max(dot(m, d / sqrt(q)), 0.0)) / (1.0 + 0.42 * q)) + day * 0.03;
    if (abs(a) < 0.1) B += day * 0.75 * smoothstep(12.2, 15.4, r) * (0.5 + 0.5 * max(m.x, 0.0)); // the open door
    if (abs(abs(a) - 1.5707963) < 0.1) B += day * 0.42 * smoothstep(11.0, 14.0, r);
    L = mix(L, B, k);
  }
  return L;
}
/** What a polished column or gilt leaf mirrors: a dark floor and warm walls, and apart from those the twelve windows as bright strips at their height and the glass above. */
vec3 walls(vec3 R) { return uLamp.rgb * mix(vec3(0.09, 0.07, 0.055), vec3(0.62, 0.53, 0.38), smoothstep(-0.25, 0.7, R.y)); }
vec3 panes(vec3 R, vec3 p) {
  float a = atan(R.z, R.x), e = R.y - clamp((19.1 - p.y) / 13.5, -0.35, 0.6);
  return daylight() * (3.6 * pow(0.5 + 0.5 * cos(a * 12.0), 9.0) * smoothstep(0.30, 0.14, abs(e)) * mix(0.10, 1.0, smoothstep(-0.1, 0.8, dot(normalize(R.xz + 1e-4), p.xz) / max(length(p.xz), 0.1))) + 0.9 * smoothstep(0.86, 0.98, R.y));
}
vec3 surroundings(vec3 R, vec3 p) { return walls(R) + panes(R, p); }
`;

const MARBLE = /* glsl */ `
float gPx = 0.01;
/** Thin lines where noise crosses its middle; f is how fine the noise is. Lines thinner than a pixel fade instead of flickering. */
float crack(float v, float w, float f) { float q = max(w, gPx * f * 1.5); return (1.0 - smoothstep(0.0, q, abs(v - 0.5))) * w / q; }
vec3 white(vec3 c, vec3 p) { float a = vnoise3(p * vec3(1.1, 2.4, 1.1)), b = vnoise3(p * vec3(0.9, 7.5, 0.9) + a * 2.4); c *= 0.86 + 0.13 * a + 0.08 * b; return mix(c, c * vec3(0.72, 0.71, 0.68), 0.35 * crack(b, 0.05, 6.0) * smoothstep(0.35, 0.65, a)); }
/** Courses of white marble. Every block has its own streaks: mostly level, some aslant, some honey-coloured. */
vec3 coursed(vec3 c, vec2 q, float px) {
  float r = floor(q.y / 0.385), u = q.x / 1.27 + r * 0.5 + 0.22 * h11(r + 3.0), h = h21(vec2(floor(u), r)), e = h21(vec2(r, floor(u)) + 9.0), a = (e - 0.5) * 1.0, ca = cos(a), sa = sin(a);
  vec2 d = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);
  float s = vnoise(d * vec2(0.7, 5.5) + h * 40.0), v = vnoise(d * vec2(0.8, 9.0) + e * 31.0 + s * 2.2), near = 1.0 - smoothstep(0.006, 0.03, px);
  c *= mix(vec3(1.0), vec3(0.93, 0.87, 0.76), step(0.68, h)) * (0.89 + 0.16 * h21(vec2(floor(u) + 5.0, r)));
  c *= 0.86 + 0.20 * s + 0.06 * v;
  c = mix(c, c * vec3(0.62, 0.61, 0.58), 0.42 * crack(v, 0.07, 9.0) * smoothstep(0.25, 0.6, s));
  return c * (1.0 - 0.30 * mix(0.35, 1.0, near) * max(1.0 - band(fract(q.y / 0.385), 0.012, 1.2, max(px, 0.004) / 0.385), 1.0 - band(fract(u), 0.004, 1.2, max(px, 0.004) / 1.27)));
}
vec3 black(vec3 p) { float a = vnoise3(p * 1.4), b = vnoise3(p * vec3(3.6, 2.2, 3.6) + a * 4.2), d = vnoise3(p * vec3(8.0, 5.0, 8.0) + b * 5.0); return mix(vec3(0.007, 0.007, 0.008) + vec3(0.012, 0.006, 0.005) * a, vec3(0.52, 0.50, 0.47), min(crack(b, 0.020, 3.6) * smoothstep(0.30, 0.6, a) + 0.7 * crack(d, 0.020, 8.0) * smoothstep(0.66, 0.4, a), 1.0) * 0.9); }
vec3 rosso(vec3 c, vec3 p) { float a = vnoise3(p * 2.1), b = vnoise3(p * 5.2 + a * 3.4); c *= 0.62 + 0.52 * a + 0.26 * b; return mix(c, vec3(0.66, 0.56, 0.52), 0.85 * crack(b, 0.020, 5.2) * smoothstep(0.38, 0.65, a) + 0.45 * crack(vnoise3(p * vec3(9.0, 6.0, 9.0) + b * 4.0), 0.018, 9.0) * smoothstep(0.6, 0.4, a) + 0.35 * smoothstep(0.80, 0.86, vnoise3(p * 9.0 + 4.0)) * (1.0 - smoothstep(0.01, 0.05, gPx))); }
vec3 verde(vec3 p) { float a = vnoise3(p * 6.0), b = vnoise3(p * 12.0 + 5.0), n = 1.0 - smoothstep(0.008, 0.04, gPx); vec3 c = mix(vec3(0.014, 0.030, 0.026), vec3(0.062, 0.110, 0.088), smoothstep(0.3, 0.78, a)); c = mix(c, vec3(0.008), n * smoothstep(0.66, 0.72, b)); return mix(c, vec3(0.42, 0.47, 0.42), n * smoothstep(0.82, 0.87, vnoise3(p * 14.0 + 11.0))); }
vec3 cipollino(vec3 p) { p *= 1.5; float n = vnoise3(p * vec3(1.9, 0.55, 1.9)), h = (p.x * 0.8 + p.z * 0.6) * 11.0 + n * 15.0 + 2.6 * vnoise3(p * vec3(4.5, 1.3, 4.5)), s = sin(h), k = 1.0 - smoothstep(0.003, 0.02, gPx), g = h * 3.3 + 5.0 * vnoise3(p * vec3(8.0, 2.2, 8.0)); vec3 c = mix(vec3(0.25, 0.31, 0.275), vec3(0.56, 0.59, 0.53), 0.5 + 0.5 * s); c = mix(c, vec3(0.13, 0.175, 0.155), 0.7 * smoothstep(0.80, 1.0, -s) * n * 1.4); return c * (1.0 + k * (0.09 * sin(g) + 0.10 * (vnoise3(p * vec3(26.0, 7.0, 26.0)) - 0.5) - 0.28 * smoothstep(0.90, 1.0, sin(g * 0.61 + 1.0)))); } // up close: fine threads in the waves
vec3 breccia(vec3 p) { p *= 1.7; float a = vnoise3(p * vec3(2.6, 1.3, 2.6)), n = vnoise3(p * vec3(5.6, 2.6, 5.6) + a * 4.5), d = vnoise3(p * vec3(11.0, 5.0, 11.0) + n * 5.0); vec3 c = mix(vec3(0.70, 0.68, 0.64), vec3(0.56, 0.47, 0.37), smoothstep(0.58, 0.78, a)) * (0.80 + 0.30 * d); return mix(c, vec3(0.095, 0.07, 0.085), min(0.82 * smoothstep(0.075, 0.015, abs(n - 0.5)) + 0.55 * crack(d, 0.05, 11.0), 0.9)); }
/** Points of a star: 1 inside, and in y which half of the point. */
vec2 points(vec2 p, float n, float a0, float r1, float r0, float px) {
  float w = 3.14159265 / n, a = atan(p.y, p.x) - a0, f = mod(a + w, 2.0 * w) - w, r = length(p);
  vec2 q = r * vec2(cos(f), abs(sin(f))), T = vec2(r1, 0.0), e = normalize(r0 * vec2(cos(w), sin(w)) - T);
  return vec2(1.0 - smoothstep(-px, px, dot(q - T, vec2(e.y, -e.x))), step(0.0, f));
}
/** The floor: slabs of rosy marble, and every 1.6 m a disc or a square of a darker one, by turns. The star lies on the disc in the middle. */
vec3 paving(vec3 p, float px) {
  vec2 g = p.xz / 1.6, i = floor(g + 0.5), l = (g - i) * 1.6, s = floor(g);
  float e = max(px, 0.003), r = length(p.xz), cl = vnoise(p.xz * 1.3), h = h21(i + 13.7);
  vec3 c = mix(vec3(0.43, 0.325, 0.27), vec3(0.50, 0.42, 0.35), h21(s + 2.0)) * (0.82 + 0.22 * cl + 0.12 * vnoise(p.xz * vec2(7.0, 2.0) + 5.0));
  c *= 1.0 - 0.22 * (1.0 - smoothstep(0.004, 0.004 + e, 0.8 - max(abs(l.x), abs(l.y)))) * (1.0 - smoothstep(0.02, 0.08, px));
  float d = 9.0; vec3 m = vec3(0.0);
  if (length(i) * 1.6 < 8.4) { bool round = mod(i.x + i.y, 2.0) < 0.5; d = round ? length(l) - 0.485 : max(abs(l.x), abs(l.y)) - 0.475; if (length(i) < 0.5) h = 0.1; }
  else if (r > 11.4) { float a = archAt(atan(p.z, p.x)); vec2 q = p.xz - vec2(cos(a), sin(a)) * ${f(IN.spot)}; d = length(q) - 0.52; h = 0.7; }
  if (d < 0.1) {
    m = h < 0.34 ? verde(p * 1.1) * 1.25 : h < 0.52 ? black(p * 1.3) + vec3(0.010, 0.018, 0.014) : h < 0.66 ? rosso(vec3(0.115, 0.045, 0.036), p * 1.6) : h < 0.82 ? mix(vec3(0.13, 0.035, 0.035), vec3(0.62, 0.55, 0.52), 0.8 * smoothstep(0.48, 0.64, vnoise3(p * 11.0) * 0.6 + 0.4 * vnoise3(p * 23.0))) : cipollino(p * 1.4) * 0.42;
    c = mix(c * 1.05, m * 0.5, 1.0 - smoothstep(-e, e, d));
  }
  if (r < 0.6) { vec2 q = points(p.xz, 5.0, 3.14159265, 0.40, 0.155, e); c = mix(c, vec3(0.66, 0.44, 0.13) * (q.y > 0.5 ? 1.15 : 0.62), q.x); }
  return c;
}
/** What the polished floor mirrors: the ray is followed to the wall, to the windows above it or to the dome, and coloured like what is there. */
vec3 mirrored(vec3 p, vec3 d) {
  float a = max(dot(d.xz, d.xz), 1e-5), b = dot(p.xz, d.xz), pp = dot(p.xz, p.xz);
  #define HIT(R) (p + d * ((-b + sqrt(max(b * b - a * (pp - (R) * (R)), 0.0))) / a))
  vec3 q = HIT(${f(IN.wall)}), day = daylight(), warm = uLamp.rgb;
  float t = atan(q.z, q.x);
  if (q.y < 16.6) {
    float A = archAt(t), x = (t - A) * ${f(IN.wall)}, y = q.y;
    if (abs(x) < 1.43 && (y < 12.82 || length(vec2(x, y - 12.82)) < 1.43)) {
      vec3 e = HIT(${f(IN.spot)}); float u = (atan(e.z, e.x) - A) * ${f(IN.spot)}, v = e.y - 12.25;
      vec3 c = warm * vec3(0.17, 0.13, 0.085);
      if (abs(x) > 1.29 && y < 11.9) c = (day * 0.2 + warm * 0.2) * 0.55;
      else if (abs(abs(A) - 2.4870942) < 0.1 && abs(u) < 0.95 && e.y < 12.6) c = warm * vec3(0.62, 0.42, 0.14);
      else if (abs(A) < 0.1 && abs(u) < 1.2 && e.y < 12.8) c = day * 0.75;
      else if (abs(abs(A) - 1.5707963) < 0.1 && u > -0.2 && u < 0.7 && e.y < 12.4) c = day * 0.8;
      return c + warm * vec3(1.9, 1.35, 0.6) * exp(-(u * u * 9.0 + v * v * 6.0));
    }
    vec3 c = mix(vec3(0.60, 0.585, 0.54), vec3(0.46, 0.45, 0.40), step(0.7, h21(floor(vec2(t * 7.6, y / 0.385))))) * (day * 0.30 + warm * 0.27);
    if (y > 12.22 && y < 12.5) c *= vec3(0.16, 0.06, 0.055);
    float s = nicheAt(t, ${f(IN.wall)});
    if (y > 9.7 && y < 12.1) { if (s < 0.3) c = warm * vec3(0.55, 0.34, 0.08); else if (s < 0.58) c = warm * vec3(0.50, 0.42, 0.30); else if (s > 0.70 && s < 1.05) c *= 0.3; }
    return c;
  }
  q = HIT(${f(IN.up)});
  if (q.y < 21.2) {
    float k = atan(q.z, q.x) / 0.2617994, i = floor(k + 0.5), x = k - i;
    if (abs(abs(x) - 0.5) < 0.12) return vec3(0.03, 0.03, 0.032) * warm + day * 0.02;
    if (mod(abs(i), 2.0) < 0.5) return abs(x) < 0.27 ? day * 0.95 * (abs(x) < 0.03 ? 0.2 : 1.0) : (day * 0.3 + warm * 0.25) * 0.6;
    vec4 e = uCell[int(mod((i - 1.0) * 0.5 + 12.0, 12.0) + 0.5)];
    return textureLod(uArt, e.xy + vec2(clamp(x / 0.72 + 0.5, 0.02, 0.98), clamp((q.y - 16.8) / 4.2, 0.02, 0.98)) * e.zw, 3.0).rgb * warm * 0.55;
  }
  if (q.y < 23.7) return warm * vec3(0.62, 0.52, 0.33) * 0.8;
  vec3 o = p - vec3(0.0, ${f(IN.dy)}, 0.0); float B = dot(o, d);
  q = p + d * (-B + sqrt(max(B * B - dot(o, o) + 95.0, 0.0)));
  float r = length(q.xz);
  if (r < 4.7) return day * 1.15;
  vec2 g = abs(fract(vec2(atan(q.z, q.x) * 3.8197 + 0.5, asin(clamp((q.y - ${f(IN.dy)}) / 9.75, -1.0, 1.0)) * 4.4 + 0.3)) - 0.5);
  return mix(vec3(0.07, 0.06, 0.035), vec3(0.50, 0.42, 0.22), step(0.32, max(g.x, g.y))) * warm * 0.62;
}
`;

const uLamp = { value: new THREE.Vector4(1, 0.78, 0.54, 1) }, uArt = { value: null as THREE.Texture | null }, CELLS = cells(), uCell = { value: CELLS };
/** Lamp light in the hall, and the sheet of drawings. */
export const HALL_LIGHT = { lamp: uLamp, art: uArt, /** The hall is there to be seen. */ built: false };

/** Everything built inside the hall, pictures and lettering included, in one material. */
export const INSIDE = lambert({
  name: 'elks-inside', ...VARY, ...picture(CELLS.length), uniforms: { uLamp, uArt, uCell },
  fHead: `${VARY.fHead}uniform vec4 uCell[${CELLS.length}];\n${LIGHT}${MARBLE}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    vec3 c = pow(vCol.rgb, vec3(2.2)), m = normalize(vON), v = inHall(V), L = hallLight(vOP, m);
    float px = max(length(fwidth(vOP)) * 0.6, 1e-4), nv = max(dot(m, v), 0.0), fr = pow(max(0.0, 1.0 - nv), 5.0), rad = length(vOP.xz);
    vec3 R = reflect(-v, m);
    gPx = px;
    if (k >= ${PICTURE}) c = texture(uArt, vTx).rgb;
    if (k == 0) c *= 0.95 + 0.08 * vnoise3(vOP * 1.3);
    else if (k == 1) { vec2 t = normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0)); c = coursed(c, vec2(rad < 10.0 ? atan(vOP.z, vOP.x) * ${f(IN.wall)} : dot(vOP.xz, t) + 40.0, vOP.y - 9.42), px); glow = surroundings(R, vOP) * L * (0.02 + 0.35 * fr); }
    else if (k == 5) { c = white(c, vOP); glow = surroundings(R, vOP) * L * (0.02 + 0.35 * fr); }
    else if (k >= 6 && k <= 10) {
      c = k == 6 ? black(vOP) : k == 7 ? rosso(c, vOP) : k == 8 ? verde(vOP) : k == 9 ? cipollino(vOP) : breccia(vOP);
      glow = min(walls(R) * (0.010 + 0.50 * fr) + panes(R, vOP) * (0.075 + 0.80 * fr), vec3(0.85)) * (rad > 11.3 ? 0.35 : 0.9);
    } else if (k == 2) { // gold leaf: mostly mirror
      vec3 e = surroundings(normalize(R + 0.10 * (vec3(vnoise3(vOP * 9.0), vnoise3(vOP * 9.0 + 7.0), vnoise3(vOP * 9.0 + 13.0)) - 0.5)), vOP);
      glow = c * e * e * (0.5 + 3.4 * L) + c * pow(max(dot(R, normalize(vec3(-vOP.x * 0.09, 0.8, -vOP.z * 0.09))), 0.0), 10.0) * L * 1.5;
      c *= 0.30;
    } else if (k == 3) { c = paving(vOP, px); vec3 e = R + 0.012 * vec3(vnoise(vOP.xz * 2.3) - 0.5, 0.0, vnoise(vOP.xz * 2.3 + 9.0) - 0.5); e = mirrored(vOP, normalize(e)); float y = dot(e, vec3(0.333)); glow = e * (0.15 + 1.35 * smoothstep(0.0, 0.5, y)) * (0.035 + 0.78 * fr); c *= 1.0 - 0.6 * fr; } // dark things hardly show in it, lamps and windows do
    else if (k == 4) { glow = c * surroundings(R, vOP) * 0.9 + surroundings(R, vOP) * 0.10 * fr; c *= 0.7; }
    else if (k == 12) glow = c * 1.25;
    else if (k == 13) { float a = atan(vOP.z, vOP.x); glow = daylight() * vec3(1.30, 1.31, 1.30) * (0.86 + 0.10 * vnoise(vec2(a * 9.0, rad * 26.0)) + 0.10 * vnoise(vec2(a * 40.0, rad * 3.0))) + uLamp.rgb * 0.05; c *= 0.0; }
    else if (k == 41) { vec2 q = vec2(atan(vOP.z, vOP.x) * ${f(IN.wall)}, vOP.y) / 0.022; float s = 1.0 - smoothstep(0.004, 0.016, px); vec2 e = abs(fract(q) - 0.5); c *= 1.0 + s * (0.22 * (h21(floor(q)) - 0.5) - 0.35 * smoothstep(0.40, 0.5, max(e.x, e.y))); glow = c * surroundings(R, vOP) * (0.10 + 0.5 * fr); }
    else if (k == 42) { glow = c * (daylight() * 1.42 + uLamp.rgb * 0.035); c *= 0.10; }
    else if (k == 43) { glow = c * (daylight() * 1.34 + uLamp.rgb * 0.05); c *= 0.0; }
    else if (k == 44) { float s = smoothstep(0.35, 0.75, c.r) * step(c.b * 1.9, c.r); glow = c * surroundings(R, vOP) * 0.55 * s * L * 1.6; }
    // The hall brings its own light instead of the flat light of a room.
    rm = vec4(L, 0.0);
    gDry = 1.0;
    diffuseColor.rgb = c;`,
  // Undo the shading that rooms add by direction: the light above has its own.
  glow: 'totalEmissiveRadiance += diffuseColor.rgb * rm.rgb * (1.0 - (0.76 + 0.20 * n.y + 0.07 * n.x));',
});
