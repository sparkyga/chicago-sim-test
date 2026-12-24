import * as THREE from 'three';
import { groundMaterial, lambert } from '../../render/materials';
import { ART } from './paint';
import { HALL, R, Y } from './plan';

const VARY = { vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;', vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;', fHead: 'varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;\n' };

/** Cut stone on round walls: the joints follow the curve. The shared stone pattern only works on flat ones. */
export const ASHLAR = lambert({
  name: 'elks-ashlar', ...VARY,
  color: `vec3 c = pow(vCol.rgb, vec3(2.2));
    float px = max(length(fwidth(vOP)) * 0.6, 1e-4), near = 1.0 - smoothstep(0.02, 0.10, px), mid = 1.0 - smoothstep(0.08, 0.4, px);
    vec2 q = vec2(atan(vOP.z, vOP.x) * length(vOP.xz), vOP.y);
    float r = floor(q.y / 0.56), u = q.x / 1.28 + r * 0.5;
    c *= 0.93 + 0.10 * vnoise(q * 0.35 + 7.0) + mid * 0.11 * (h21(vec2(floor(u), r)) - 0.5) + near * 0.05 * vnoise(q * 14.0);
    c *= 1.0 - 0.27 * mid * max(1.0 - band(fract(q.y / 0.56), 0.03, 1.2, px / 0.56), 1.0 - band(fract(u), 0.013, 1.2, px / 1.28));
    diffuseColor.rgb = weathered(c, n, w, 0.9);
    // At night lamps on the ledge wash the wall behind the columns, and a few low ones the base.
    float up = vOP.y > 17.0 ? 0.85 * exp(-(vOP.y - 17.0) / 4.4) : 0.16 * exp(-(vOP.y - 8.6) / 3.0);
    glow = diffuseColor.rgb * vec3(1.0, 0.76, 0.48) * uNight * up * step(length(vOP.xz), 17.0) * (0.8 + 0.2 * cos(atan(vOP.z, vOP.x) * 24.0 + 3.14159));`,
});

/** The city's own grass, for lawns laid over bare ground. */
export const GRASS = groundMaterial();

const f = (v: number) => v.toFixed(5);
/** Light in the hall, the same for walls, floor and paintings: daylight through the skylight, the sun's own spot
 *  where it falls, and warm lamps hidden behind the two cornices. Points and normals are in the building's frame. */
const LIGHT = /* glsl */ `
uniform sampler2D uArt;
uniform vec4 uLamp;
const float OY = ${f(Y.eye)}, OR = ${f(R.eye)};
vec3 inHall(vec3 d) { return vec3(d.x * ${f(Math.cos(HALL.a))} - d.z * ${f(Math.sin(HALL.a))}, d.y, d.x * ${f(Math.sin(HALL.a))} + d.z * ${f(Math.cos(HALL.a))}); }
/** Share of the skylight a point can see past the cornices. */
float eyeShare(vec3 p) {
  float v = 1.0;
  if (p.y < 17.7) { float t = (17.8 - p.y) / (OY - p.y); v = clamp(0.5 + (9.6 - length(p.xz) * (1.0 - t)) / (2.0 * OR * t), 0.0, 1.0); }
  if (p.y < 27.7) { float t = (27.8 - p.y) / (OY - p.y); v = min(v, clamp(0.5 + (9.95 - length(p.xz) * (1.0 - t)) / (2.0 * OR * t), 0.0, 1.0)); }
  return v;
}
float sunSpot(vec3 p, vec3 s) {
  if (s.y < 0.06) return 0.0;
  float k = 1.0 - smoothstep(OR * 0.93, OR * 1.0, length((p + s * ((OY - p.y) / s.y)).xz));
  if (p.y < 17.7) k *= 1.0 - smoothstep(9.55, 9.65, length((p + s * ((17.8 - p.y) / s.y)).xz));
  if (p.y < 27.7) k *= 1.0 - smoothstep(9.9, 10.0, length((p + s * ((27.8 - p.y) / s.y)).xz));
  return k;
}
vec3 hallLight(vec3 p, vec3 m) {
  float r = length(p.xz), up = m.y, face = dot(m.xz, -p.xz) / max(r, 0.01);
  vec3 d = vec3(0.0, OY, 0.0) - p;
  float l = length(d);
  d /= l;
  vec3 sky = uSkyMid * 0.6 + uSkyTop * 0.5, sun = inHall(uSunDir);
  vec3 L = sky * (eyeShare(p) * max(dot(m, d), 0.0) * max(d.y, 0.12) * pow(30.0 / l, 0.8) * 0.60 + 0.035);
  L += uSunCol * (sunSpot(p, sun) * max(dot(m, sun), 0.0) * 0.50);
  // Lamps: a general glow below, and two rings of light that wash the walls above each cornice.
  float g = 0.30 + 0.07 * up + 0.05 * face;
  if (p.y > 17.6 && p.y < 27.7) g = 0.24 + 0.52 * exp(-(p.y - 17.6) / 5.2) * (0.30 + 0.70 * max(face, 0.0) + 0.35 * max(-up, 0.0));
  else if (p.y >= 27.7) g = 0.17 + 0.56 * exp(-(p.y - 27.7) / 7.5) * (0.35 + 0.65 * max(face, 0.0) + 0.45 * max(-up, 0.0));
  // Corners and the space behind the columns stay darker.
  float ao = 1.0, k = abs(fract((atan(p.z, p.x) - 0.2617994) / 0.5235988 + 0.5) - 0.5) * 0.5235988 * 11.4;
  if (p.y < 17.7) {
    ao *= 1.0 - 0.30 * exp(-(p.y - 8.7) * 2.4) * step(9.6, r) * (1.0 - step(0.5, up));
    ao *= 1.0 - 0.42 * exp(-(15.9 - min(p.y, 15.9)) * 1.3) * step(10.9, r);
    if (up > 0.5 && p.y < 9.2) ao *= 1.0 - 0.34 * smoothstep(9.0, 11.3, r);
  }
  if (r > 10.9 && (p.y < 15.9 || p.y > 18.5 && p.y < 26.2)) ao *= 1.0 - 0.36 * exp(-k * k * 2.6);
  return (L + uLamp.rgb * g) * ao;
}
/** Which painting a direction falls on, and where in it. */
vec3 painting(float t, float y) {
  float b = floor(t / 0.5235988 + 0.5), s = (t - b * 0.5235988) * 11.32 / 2.5 + 0.5, i = mod(b + 24.0, 12.0);
  vec2 q = vec2((mod(i, 6.0) + clamp(s, 0.004, 0.996)) / 6.0, 1.0 - (floor(i / 6.0) + 1.0 - clamp((y - 18.95) / 6.9, 0.004, 0.996)) * ${f(ART.cell / ART.size)});
  return mix(vec3(0.42, 0.34, 0.24), textureGrad(uArt, q, dFdx(vec2(s / 6.0, y / 14.5)), dFdy(vec2(s / 6.0, y / 14.5))).rgb, uLamp.w);
}
`;

const HALLFRAG = /* glsl */ `
vec3 veins(vec3 c, vec3 p, float s) { // soft clouds, and a few long thin veins across them
  float a = vnoise3(p * 0.7 * s), b = vnoise3(p * vec3(2.2, 1.3, 2.2) * s + a * 2.0), d = p.x * 0.55 + p.y * 1.15 + p.z * 0.75;
  float w1 = abs(sin(d * s * 0.9 + a * 4.2 + b * 1.1)), w2 = abs(sin(d * s * 2.3 - a * 5.0 + b * 1.6));
  c *= 0.80 + 0.22 * b + 0.16 * a;
  c = mix(c, c * 0.62, 0.42 * (1.0 - smoothstep(0.0, 0.16, w2)) * smoothstep(0.35, 0.75, a));
  return mix(c, c * 1.35 + 0.05, 0.40 * (1.0 - smoothstep(0.0, 0.05, w1)) * smoothstep(0.25, 0.6, b));
}
/** Points of a star: 1 inside, and in y which half of the point. */
vec2 points(vec2 p, float n, float a0, float r1, float r0, float px) {
  float w = 3.14159265 / n, a = atan(p.y, p.x) - a0, f = mod(a + w, 2.0 * w) - w, r = length(p);
  vec2 q = r * vec2(cos(f), abs(sin(f))), T = vec2(r1, 0.0), e = normalize(r0 * vec2(cos(w), sin(w)) - T);
  return vec2(1.0 - smoothstep(-px, px, dot(q - T, vec2(e.y, -e.x))), step(0.0, f));
}
/** Inlaid floor: a star in the middle, and round it stones between two sets of spirals. */
vec3 inlay(vec2 p, float px) {
  const vec3 CREAM = vec3(0.66, 0.57, 0.43), GREEN = vec3(0.055, 0.15, 0.11), ROSE = vec3(0.34, 0.12, 0.085), GOLD = vec3(0.60, 0.38, 0.11), DARK = vec3(0.035, 0.036, 0.04), PALE = vec3(0.80, 0.74, 0.62);
  float r = length(p), a = atan(p.y, p.x), e = max(px, 0.004);
  vec3 c = CREAM;
  if (r > 4.7 && r < 9.8) {
    float k = 3.8197, u = a * k + k * log(r), v = a * k - k * log(r), m = 5.402 / r, d = min(min(fract(u), 1.0 - fract(u)), min(fract(v), 1.0 - fract(v))) / m;
    float odd = mod(floor(u) + floor(v), 2.0), ring = mod(floor(u) - floor(v), 4.0);
    vec3 t = odd < 0.5 ? CREAM * (0.92 + 0.14 * h21(floor(vec2(u, mod(v, 24.0))))) : ring < 2.0 ? GREEN : ROSE;
    c = mix(t, GOLD, (1.0 - smoothstep(0.012, 0.012 + e, d)) * (1.0 - smoothstep(0.03, 0.12, px)));
    c = mix(c, mix(CREAM, (GREEN + ROSE) * 0.5, 0.5), smoothstep(0.25, 0.9, px));
  } else if (r <= 4.7) {
    c = mix(ROSE, DARK, smoothstep(4.28 - e, 4.28 + e, r));
    // Border of small triangles.
    float t = abs(fract(a * 48.0 / 6.2831853) - 0.5) * 2.0;
    c = mix(c, PALE, smoothstep(-0.06, 0.06, (r - 4.30) / 0.36 - t) * smoothstep(4.28 - e, 4.28 + e, r) * (1.0 - smoothstep(4.68 - e, 4.68 + e, r)));
    vec2 q = points(p, 12.0, 0.2617994, 3.2, 1.7, e);
    c = mix(c, q.y > 0.5 ? GOLD * 0.8 : GOLD * 0.42, q.x);
    q = points(p, 12.0, 0.0, 4.2, 1.5, e);
    c = mix(c, q.y > 0.5 ? PALE : GREEN, q.x);
    c = mix(c, DARK, 1.0 - smoothstep(1.32 - e, 1.32 + e, r));
    c = mix(c, GOLD, 1.0 - smoothstep(1.24 - e, 1.24 + e, r));
    c = mix(c, ROSE, 1.0 - smoothstep(1.16 - e, 1.16 + e, r));
    q = points(p, 5.0, 3.14159265, 1.08, 0.42, e);
    c = mix(c, q.y > 0.5 ? PALE : PALE * 0.66, q.x);
  } else {
    c = mix(GREEN, CREAM, smoothstep(10.12 - e, 10.12 + e, r));
    float j = abs(fract(a * 36.0 / 6.2831853) - 0.5) * r * 0.1745;
    c *= 1.0 - 0.25 * (1.0 - smoothstep(0.008, 0.008 + e, j)) * step(10.12, r) * (1.0 - smoothstep(0.03, 0.12, px));
  }
  for (int i = 0; i < 3; i++) { float q = i == 0 ? 4.72 : i == 1 ? 9.82 : 10.1; c = mix(c, GOLD, 1.0 - smoothstep(0.022, 0.022 + e, abs(r - q))); }
  return c;
}
/** What the polished floor mirrors: the ray is followed to the wall or the dome and coloured like what stands there. */
vec3 mirrored(vec3 p, vec3 d) {
  float a = dot(d.xz, d.xz), b = dot(p.xz, d.xz), t = (-b + sqrt(max(b * b - a * (dot(p.xz, p.xz) - 121.0), 0.0))) / max(a, 1e-5);
  vec3 q = p + d * t;
  if (q.y > 28.2) {
    vec3 o = p - vec3(0.0, 28.2, 0.0);
    float B = dot(o, d);
    q = p + d * (-B + sqrt(max(B * B - dot(o, o) + 118.8, 0.0)));
    float r = length(q.xz);
    if (r < OR) return (uSkyMid + uSkyTop) * 1.1 + uLamp.rgb * 0.05;
    float e = asin(clamp((q.y - 28.2) / 10.9, 0.0, 1.0));
    vec2 g = abs(fract(vec2(atan(q.z, q.x) * 3.8197, (e - 0.13) / 0.215)) - 0.5);
    return mix(vec3(0.07, 0.08, 0.04), vec3(0.62, 0.50, 0.33), step(0.30, max(g.x, g.y))) * (uLamp.rgb * (0.25 + 0.8 * exp(-(q.y - 27.7) / 6.0)) + uSkyMid * 0.1);
  }
  float th = atan(q.z, q.x), k = abs(fract((th - 0.2617994) / 0.5235988 + 0.5) - 0.5) * 5.76;
  vec3 c = vec3(0.60, 0.50, 0.35), L = uLamp.rgb * 0.3 + uSkyMid * 0.08;
  if (q.y < 15.9) { c = k < 0.42 ? vec3(0.02, 0.035, 0.03) : k > 1.35 ? vec3(0.16, 0.13, 0.10) : c; } else if (q.y < 18.6) c = vec3(0.62, 0.46, 0.22); else if (q.y < 26.2) { c = k < 0.4 ? vec3(0.30, 0.10, 0.07) : painting(th, q.y); L = uLamp.rgb * (0.2 + 0.5 * exp(-(q.y - 17.6) / 4.2)); } else c = vec3(0.62, 0.46, 0.22);
  return c * L;
}
`;

const uLamp = { value: new THREE.Vector4(1, 0.78, 0.54, 0) }, uArt = { value: null as THREE.Texture | null };
/** Lamp light in the hall (rgb) and, in w, 1 once the paintings are done. */
export const HALL_LIGHT = { lamp: uLamp, art: uArt, /** The hall is there to be seen. */ built: false };

/** What the last byte of the colour means inside the hall. */
export const H = { PLAIN: 0, MARBLE: 1, GOLD: 2, FLOOR: 3, BRONZE: 4, PAINTING: 5, WORDS: 6, MATTE: 7, POLISH: 8, NAMES: 9, GLOW: 12 } as const;

/** Everything built inside the hall, paintings and lettering included, in one material. */
export const INSIDE = lambert({
  name: 'elks-inside', ...VARY, uniforms: { uLamp, uArt },
  fHead: `${VARY.fHead}${LIGHT}${HALLFRAG}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    vec3 c = pow(vCol.rgb, vec3(2.2)), m = normalize(vON), v = inHall(V), L = hallLight(vOP, m);
    float px = max(length(fwidth(vOP)) * 0.6, 1e-4), nv = max(dot(m, v), 0.0), fr = pow(max(0.0, 1.0 - nv), 5.0);
    vec3 R = reflect(-v, m);
    if (k == 0) c *= 0.95 + 0.08 * vnoise3(vOP * 1.3);
    else if (k == 1) { c = veins(c, vOP, 1.0); glow = (uLamp.rgb * 0.16 * smoothstep(-0.3, 1.0, R.y) + uSkyMid * 0.28 * pow(max(R.y, 0.0), 3.0) * eyeShare(vOP)) * (0.08 + 0.75 * fr); }
    else if (k == 8) { c = veins(c, vOP + 11.0, 0.55) * 1.12; glow = uLamp.rgb * 0.10 * smoothstep(-0.2, 1.0, R.y) * (0.06 + 0.7 * fr); }
    else if (k == 2) { // gold leaf: mostly mirror
      float e = smoothstep(-0.35, 0.95, R.y), s = pow(max(R.y, 0.0), 6.0) * eyeShare(vOP);
      glow = c * (uLamp.rgb * (0.05 + 0.52 * e * e + 0.20 * fr) * (0.7 + 0.3 * vnoise3(vOP * 6.0)) + (uSkyMid + uSkyTop) * 0.65 * s);
      c *= 0.62;
    } else if (k == 3) {
      c = inlay(vOP.xz, px) * (0.90 + 0.18 * vnoise(vOP.xz * 3.1));
      vec3 e = mirrored(vOP, R);
      glow = e * (0.055 + 0.80 * fr);
    } else if (k == 4) { glow = c * (uLamp.rgb * 0.5 * smoothstep(-0.2, 1.0, R.y) + uSkyMid * 0.2 * max(R.y, 0.0)) + uLamp.rgb * 0.05 * fr; c *= 0.6; }
    else if (k == 5) c = painting(atan(vOP.z, vOP.x), vOP.y);
    else if (k == 6) { // gilded words on dark stone, one to each quarter
      float t = atan(vOP.z, vOP.x) / 1.5707963 + 0.5, u = fract(t), i = mod(floor(t) + 4.0, 4.0), s = (u - 0.5) * 15.4 / 4.64 + 0.5;
      float w1 = s > 0.0 && s < 1.0 ? textureGrad(uArt, vec2((i + s) / 4.0, (${f(ART.size - ART.words[0] - ART.words[1])} + ((vOP.y - 16.52) / 0.76) * ${f(ART.words[1])}) / ${f(ART.size)}), vec2(px * 0.054, 0.0), vec2(0.0, px * 0.054)).r * uLamp.w : 0.0;
      c = veins(c, vOP, 0.8);
      vec3 gd = vec3(0.72, 0.46, 0.13);
      glow = gd * w1 * (uLamp.rgb * 0.42 + uSkyMid * 0.1);
      c = mix(c, gd, w1);
    } else if (k == 9) { // names on the four panels
      float t = atan(vOP.z, vOP.x) / 0.5235988, b = floor(t + 0.5), i = b > 0.0 ? (b < 3.0 ? 0.0 : 1.0) : (b < -3.0 ? 2.0 : 3.0), s = (t - b) * 5.92 / 2.7 + 0.5, w1 = 0.0;
      if (s > 0.0 && s < 1.0) w1 = textureGrad(uArt, vec2((i + s) / 4.0, (${f(ART.size - ART.names[0] - ART.names[1])} + ((vOP.y - 11.0) / 0.42) * ${f(ART.names[1])}) / ${f(ART.size)}), vec2(px * 0.092, 0.0), vec2(0.0, px * 0.092)).r * uLamp.w * step(11.0, vOP.y) * step(vOP.y, 11.42);
      vec3 gd = vec3(0.72, 0.46, 0.13);
      c = mix(veins(c, vOP, 1.0), gd, w1);
      glow = gd * w1 * uLamp.rgb * 0.32;
    } else if (k == 12) glow = c * 1.5;
    // The hall brings its own light instead of the flat light of a room.
    rm = vec4(L, 0.0);
    gDry = 1.0;
    diffuseColor.rgb = c;`,
  // Undo the shading that rooms add by direction: the light above has its own.
  glow: 'totalEmissiveRadiance += diffuseColor.rgb * rm.rgb * (1.0 - (0.76 + 0.20 * n.y + 0.07 * n.x));',
});
