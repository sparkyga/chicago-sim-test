import { FRAMES, METALS, TRIMS } from '../world/build/look';
import { ROWS } from './signs';

/** Shader code shared by every material: hashes, sky colour, weather on
 *  surfaces, street-lamp light and fog. */
export const LIB = /* glsl */ `
uniform float uTime, uNight, uWet, uSnow, uLitP;
uniform vec3 uSunDir, uSunCol, uSkyTop, uSkyMid, uSkyLow;
uniform vec2 uFog;
uniform sampler2D uAux;
uniform vec4 uGrid;
/** 1 inside a hand-built room: no rain, snow or street lamps there. */
float gDry = 0.0;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 e = vec2(0.0, 1.0);
  vec4 a = mix(vec4(h31(i), h31(i + e.xxy), h31(i + e.xyx), h31(i + e.xyy)), vec4(h31(i + e.yxx), h31(i + e.yxy), h31(i + e.yyx), h31(i + e.yyy)), f.x);
  vec2 b = mix(a.xy, a.zw, f.y);
  return mix(b.x, b.y, f.z);
}
vec3 skyAt(vec3 d) {
  float h = max(d.y, 0.0);
  vec3 c = mix(uSkyLow, uSkyMid, smoothstep(0.0, 0.2, h));
  c = mix(c, uSkyTop, smoothstep(0.12, 0.8, h));
  float s = max(dot(d, uSunDir), 0.0);
  return c + uSunCol * (0.05 * pow(s, 6.0) + 0.10 * pow(s, 48.0));
}
/** x: street-lamp light, y: distance from shore in metres (0..60), z: open water. */
vec3 auxAt(vec2 w) { return texture(uAux, (w - uGrid.xy) / (uGrid.z * uGrid.w)).rgb * vec3(1.0, 63.75, 1.0); }
float band(float x, float a, float b, float w) { return clamp((x - a) / w + 0.5, 0.0, 1.0) * clamp((b - x) / w + 0.5, 0.0, 1.0); }
const vec3 LAMP = vec3(1.0, 0.72, 0.42);
vec3 lampLight(vec3 albedo, vec2 w, float above) {
  return uNight > 0.0 ? albedo * LAMP * (auxAt(w).x * uNight * (1.0 - gDry) * 1.15 / (1.0 + above * above * 0.03)) : vec3(0.0);
}
/** Rain darkens, snow covers whatever faces up. */
vec3 weathered(vec3 c, vec3 n, vec2 w, float hold) {
  float up = smoothstep(0.45, 0.85, n.y);
  if (gDry > 0.2) return c;
  c *= 1.0 - uWet * (0.12 + 0.26 * up);
  if (uSnow > 0.0) {
    float k = vnoise(w * 0.22) * 0.55 + vnoise(w * 1.3) * 0.45;
    c = mix(c, vec3(0.80, 0.85, 0.92), up * smoothstep(1.02 - uSnow * hold, 1.22 - uSnow * hold, k + 0.18));
  }
  return c;
}
vec3 fogged(vec3 c, vec3 wp) {
  vec3 d = wp - cameraPosition;
  float r = length(d);
  float f = 1.0 - exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2));
  d /= max(r, 0.001);
  d.y = max(d.y, 0.0) * 0.6;
  return mix(c, linearToOutputTexel(vec4(skyAt(normalize(d + vec3(0.0, 1e-4, 0.0))), 1.0)).rgb, f);
}
`;

/** Needs the vWP varying, so only surface materials include it. */
export const BEAM = /* glsl */ `
uniform vec4 uBeamP, uBeamD;
uniform vec4 uRoomP[3], uRoomS[3], uRoomL[3];
uniform int uRooms;
/** Lamp light inside a hand-built room, and in w the share of outdoor light that reaches it. */
vec4 roomAt(vec3 p) {
  vec3 open = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    if (i >= uRooms) break;
    vec4 P = uRoomP[i], S = uRoomS[i];
    vec2 d = p.xz - P.xy;
    d = vec2(d.x * P.z - d.y * P.w, d.x * P.w + d.y * P.z);
    if (abs(d.x) < S.x && abs(d.y) < S.y && p.y > S.z && p.y < S.w) {
      vec4 L = uRoomL[i];
      if (L.w <= 1.0) return L;
      vec3 e = clamp(vec3(S.xy - abs(d), S.w - p.y) / (L.w - 1.0), 0.0, 1.0); // floodlights that fade out
      e *= e * (3.0 - 2.0 * e);
      open = max(open, L.rgb * (e.x * e.y * e.z));
    }
  }
  return vec4(open, 1.0);
}
/** Headlights or flashlight: one soft cone. uBeamP.w is brightness, uBeamD.w the cosine of the edge. */
vec3 beam(vec3 albedo, vec3 n) {
  if (uBeamP.w <= 0.0) return vec3(0.0);
  vec3 L = uBeamP.xyz - vWP;
  float d = length(L);
  L /= max(d, 0.01);
  float c = dot(-L, uBeamD.xyz);
  return albedo * vec3(1.0, 0.93, 0.80) * (uBeamP.w * smoothstep(uBeamD.w, mix(uBeamD.w, 1.0, 0.45), c) * (0.25 + 0.75 * max(dot(n, L), 0.0)) / (1.0 + d * d * 0.0045) * smoothstep(90.0, 50.0, d));
}
`;

const table = (name: string, c: number[]) => `const vec3 ${name}[${c.length}] = vec3[${c.length}](${c.map((h) => `vec3(${[16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2).map((v) => v.toFixed(4)).join(', ')})`).join(', ')});`;

/** Procedural walls: masonry, windows, doors, shopfronts and trim drawn from the wall coordinates. What a house gets is decided in
 *  world/build/look.ts and arrives in `inf` and `lk`. Sets col and glow. Windows lie behind the wall: the glass is shifted along the
 *  view, so that one sees the side of the opening, and the sun throws the shadow of its edge on it. */
export const FACADE = /* glsl */ `
uniform sampler2D uSigns;
uniform float uLeaf, uFest;
#ifdef LITE
#define FINE 0.22
#else
#define FINE 0.36
#endif
uniform vec3 uLeafTint;
${table('TRIM', TRIMS)}
${table('FRAME', FRAMES)}
${table('METAL', METALS)}
vec3 pick(float s, vec3 a, vec3 b, vec3 c, vec3 d) { return s < 0.25 ? a : s < 0.5 ? b : s < 0.75 ? c : d; }
vec3 warmth(float s) { return s < 0.42 ? vec3(1.0, 0.66, 0.32) : s < 0.74 ? vec3(1.0, 0.78, 0.48) : s < 0.93 ? vec3(0.98, 0.88, 0.72) : vec3(0.72, 0.82, 1.0); }
/** Letters of sign number k: 0 to 1 across and up. Cells are 512 by 64. */
float letters(float k, vec2 q) {
  vec2 g = vec2(mod(k, 4.0), floor(k / 4.0));
  vec2 t = (g + vec2(q.x, 1.0 - q.y)) / vec2(4.0, ${ROWS}.0);
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture(uSigns, t).r : 0.0;
}
/** The short word for trade k, for signs that hang out over the sidewalk. Cells are 256 by 64. */
float word(float k, vec2 q) {
  vec2 t = (vec2(mod(k, 8.0), 16.0 + floor(k / 8.0)) + vec2(q.x, 1.0 - q.y)) / vec2(8.0, ${ROWS}.0);
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture(uSigns, t).r : 0.0;
}
/** The number n with len digits. px: metres per pixel over the height of a digit. */
float digits(float n, float len, vec2 q, float px) {
  if (q.x <= 0.0 || q.x >= 1.0 || q.y <= 0.0 || q.y >= 1.0) return 0.0;
  float i = floor(q.x * len), d = mod(floor(n / exp2(3.321928 * (len - 1.0 - i)) + 0.001), 10.0);
  return textureLod(uSigns, vec2((5.0 + (d + fract(q.x * len)) * 0.1) / 8.0, (20.0 - q.y) / ${ROWS}.0), log2(max(px * 64.0, 1.0))).r;
}
/** Bricks of real size close up, blotches further away. rough: common brick, every one different. */
vec3 bricks(vec3 c, vec2 q, float px, float rough, float sd) {
  float near = 1.0 - smoothstep(0.012, 0.034, px), mid = 1.0 - smoothstep(0.10, 0.34, px);
  float r = floor(q.y / 0.075), u = q.x / 0.215 + r * 0.5, h = h21(vec2(floor(u), r + sd));
  float n = vnoise(q * vec2(0.55, 0.8) + sd);
  #ifdef LITE
  c *= 0.90 + 0.18 * n;
  #else
  c *= 0.90 + 0.18 * n + mid * (0.09 + 0.12 * rough) * (vnoise(q * vec2(4.6, 13.0) + sd) - 0.5) * (1.0 - near * 0.6);
  #endif
  c *= 1.0 + near * (0.24 + 0.34 * rough) * (h - 0.5);
  if (near > 0.0) c = mix(c, vec3(0.30, 0.27, 0.23), near * 0.5 * max(1.0 - band(fract(q.y / 0.075), 0.13, 1.2, px / 0.075), 1.0 - band(fract(u), 0.05, 1.2, px / 0.215)));
  return c;
}
/** Cut stone in courses. rough: quarry-faced, with a shadow under every block. */
vec3 ashlar(vec3 c, vec2 q, float px, float rough, float sd) {
  float mid = 1.0 - smoothstep(0.07, 0.30, px), r = floor(q.y / 0.38), u = q.x / 0.86 + r * 0.5 + 0.2 * h11(r + sd), f = fract(q.y / 0.38);
  c *= 0.90 + 0.14 * vnoise(q * 0.5 + sd) + mid * 0.13 * (h21(vec2(floor(u), r)) - 0.5);
  c *= 1.0 + rough * mid * (0.10 * (f - 0.5) + 0.16 * (vnoise(q * vec2(4.0, 6.0)) - 0.5));
  return c * (1.0 - (0.22 + 0.2 * rough) * mid * max(1.0 - band(f, 0.045, 1.2, px / 0.38), 1.0 - band(fract(u), 0.018, 1.2, px / 0.86)));
}
/** What a pane mirrors: the fronts across the street, and the sky only over their roofs. y: metres over the street. */
vec3 across(vec3 R, vec3 N, vec3 Tn, vec3 wp, float y) {
  float t = 24.0 / max(dot(R, N), 0.06), h = y + R.y * t;
  #ifdef LITE
  return mix(vec3(0.13, 0.10, 0.075) * (uSkyMid * 0.75 + uSunCol * 0.3 * max(uSunDir.y, 0.0)), skyAt(R), smoothstep(-0.5, 0.5, h - 10.0));
  #endif
  float a = dot(wp + R * t, Tn), k = floor(a / 7.4);
  vec2 q = abs(fract(vec2(a / 2.47, h / 3.3)) - 0.5);
  vec3 c = h < 0.3 ? vec3(0.085) : mix(vec3(0.15, 0.075, 0.05), vec3(0.22, 0.19, 0.15), h11(k * 1.7 + 1.0)) * (1.0 - 0.55 * step(q.x, 0.2) * step(q.y, 0.3));
  return mix(c * (uSkyMid * 0.75 + uSunCol * 0.3 * max(uSunDir.y, 0.0)), skyAt(R), smoothstep(-0.5, 0.5, h - 8.0 - 5.0 * h11(k + 3.7)));
}
/** Coloured glass in lead, px metres per pixel. */
vec3 stained(vec2 q, float px, float sd) {
  vec2 z = vec2(q.x + 0.5 * mod(floor(q.y / 0.25), 2.0) * 0.19, q.y) / vec2(0.19, 0.25), i = floor(z), f = fract(z);
  float r = h21(i + sd), near = 1.0 - smoothstep(0.03, 0.16, px);
  vec3 c = r < 0.30 ? vec3(0.03, 0.07, 0.26) : r < 0.50 ? vec3(0.30, 0.025, 0.03) : r < 0.68 ? vec3(0.34, 0.20, 0.03) : r < 0.82 ? vec3(0.03, 0.17, 0.09) : vec3(0.20, 0.22, 0.24);
  return mix(vec3(0.11, 0.09, 0.11), c * mix(1.0, band(f.x, 0.10, 1.2, px / 0.19) * band(f.y, 0.08, 1.2, px / 0.25), near), 0.35 + 0.65 * near);
}
/** What stands in a shop, seen through its window. p: metres along the pane and over the floor, eye: the slope of the view, so that p - eye * d is
 *  the spot seen d metres in. tr: number in TRADES. rgb and, in w, how much of it is a lamp. */
/** A picture somebody painted on a wall without windows, in flat colours and as big as the wall. p: metres from its lower left corner, z: its size, n: which one. */
vec3 mural(vec2 p, vec2 z, float n, float px) {
  float r = fract(n * 0.381), how = mod(n, 5.0), w = max(px, 0.012);
  vec3 K[5]; // five colours that go together
  if (r < 0.25) K = vec3[5](vec3(0.02, 0.06, 0.12), vec3(0.03, 0.20, 0.25), vec3(0.56, 0.15, 0.05), vec3(0.64, 0.38, 0.06), vec3(0.62, 0.56, 0.44));
  else if (r < 0.5) K = vec3[5](vec3(0.14, 0.03, 0.09), vec3(0.42, 0.07, 0.09), vec3(0.62, 0.26, 0.15), vec3(0.04, 0.20, 0.25), vec3(0.66, 0.53, 0.36));
  else if (r < 0.75) K = vec3[5](vec3(0.03, 0.09, 0.055), vec3(0.09, 0.25, 0.11), vec3(0.60, 0.36, 0.05), vec3(0.50, 0.09, 0.07), vec3(0.58, 0.60, 0.46));
  else K = vec3[5](vec3(0.03, 0.05, 0.15), vec3(0.14, 0.13, 0.38), vec3(0.56, 0.18, 0.30), vec3(0.09, 0.36, 0.40), vec3(0.66, 0.58, 0.27));
  vec3 c = K[0];
  if (how < 1.0) { // a quilt of quarter circles and triangles
    vec2 g = floor(p / 2.1), f = fract(p / 2.1); float h = h21(g + n), k = h21(g + n + 17.0), h2 = fract(h * 29.0); int j = int(k * 4.99), i = (j + 1 + int(h * 3.99)) % 5;
    if (h > 0.5) f.x = 1.0 - f.x; if (fract(h * 8.0) > 0.5) f.y = 1.0 - f.y;
    w /= 2.1; c = mix(K[i], K[j], 1.0 - smoothstep(-w, w, h2 < 0.62 ? length(f) - 0.94 : (f.x + f.y - 1.0) * 0.7)); if (h2 < 0.35) c = mix(c, K[(i + 2) % 5], 1.0 - smoothstep(-w, w, length(f) - 0.5));
  } else if (how < 2.0) { // hills in front of a big sun
    vec2 s = p - vec2(z.x * (0.25 + 0.5 * fract(r * 4.0)), z.y * 0.62); float R = min(z.y * 0.25, 3.0), d = length(s);
    c = mix(K[4], K[4] * 0.82, step(0.5, fract(atan(s.y, s.x) * 2.5465))); c = mix(c, K[2], 1.0 - smoothstep(R - w, R + w, d)); c = mix(c, K[4], band(d, R * 1.14, R * 1.24, w));
    for (int i = 0; i < 4; i++) { float f = float(i), y = z.y * (0.50 - 0.13 * f) + min(z.y * 0.09, 0.9) * sin(p.x * (0.46 - 0.05 * f) + n + f * 2.1); c = mix(c, i == 0 ? K[3] : i == 1 ? K[1] : i == 2 ? K[2] * 0.55 : K[0], 1.0 - smoothstep(y - w, y + w, p.y)); }
  } else if (how < 3.0) { // big flowers over leaves
    for (int i = 0; i < 2; i++) {
      float s = i == 0 ? 2.5 : 3.3; vec2 q = p / s + float(i) * 0.37 + r, g = floor(q), f = fract(q) - 0.5; float h = h21(g + n + float(i)), a = atan(f.y, f.x) + h * 6.0; f += (vec2(h, fract(h * 9.0)) - 0.5) * 0.18;
      float d = length(f) - 0.40 * (0.52 + 0.48 * abs(cos(a * (i == 0 ? 1.5 : 2.5 + floor(h * 2.99) * 0.5)))), e = w / s;
      c = mix(c, i == 0 ? K[1] : K[2 + int(fract(h * 17.0) * 2.99)], 1.0 - smoothstep(-e, e, d)); if (i > 0) c = mix(c, K[4], 1.0 - smoothstep(0.085 - e, 0.085 + e, length(f)));
    }
  } else if (how < 4.0) { // the skyline in the evening
    c = mix(K[4], K[2], floor(clamp(p.y / z.y * 1.35 - 0.15, 0.0, 0.99) * 5.0) / 5.0); vec2 s = p - vec2(z.x * 0.3, z.y * 0.66); c = mix(c, K[4] * 1.1, 1.0 - smoothstep(z.y * 0.13 - w, z.y * 0.13 + w, length(s)));
    for (int i = 0; i < 2; i++) { float f = float(i), g = floor(p.x / (1.9 - 0.6 * f) + f * 0.4), h = h11(g + n + f * 41.0), top = z.y * (i == 0 ? 0.38 + 0.44 * h * h : 0.18 + 0.32 * h); vec2 q = vec2(p.x / 0.42, p.y / 0.55); vec3 b = i == 0 ? K[1] : K[0]; b = mix(b, K[3], (1.0 - smoothstep(0.04, 0.2, px)) * step(0.62, h21(floor(q) + n)) * step(abs(fract(q.x) - 0.5), 0.27) * step(abs(fract(q.y) - 0.5), 0.3)); c = mix(c, b, 1.0 - smoothstep(top - w, top + w, p.y)); }
    c = mix(c, mix(K[1], K[3], step(0.5, fract(p.y / 0.5 + 0.12 * sin(p.x * 1.7)))), 1.0 - smoothstep(-w, w, p.y - z.y * 0.14));
  } else { // wide arcs from a corner, and others across them
    float d = length(p - vec2(r < 0.5 ? 0.0 : z.x, -0.6)) / 1.15, e = length(p - vec2(z.x * 0.6, z.y + 1.4)) / 0.95;
    c = mix(K[int(mod(floor(d), 5.0))], K[int(mod(floor(d) + 1.0, 5.0))], smoothstep(1.0 - w * 1.7, 1.0, fract(d))); if (e * 0.95 < z.y * 0.8) c = K[int(mod(floor(e) + 2.0, 5.0))];
  }
  return mix(c, (K[0] + K[1] + K[2] + K[3] + K[4]) * 0.2, 0.8 * smoothstep(0.5, 2.0, px));
}
#ifdef LITE
vec4 shopRoom(vec2 p, vec2 eye, int tr, float r, float px) { // for phones: tables under lamps, or shelves with goods
  vec2 b = p - eye * 4.4; bool cosy = tr >= 1 && tr <= 5 || tr == 27; float lamp = 0.0;
  vec3 c = pick(fract(r * 7.3), vec3(0.25, 0.21, 0.15), vec3(0.19, 0.20, 0.18), vec3(0.30, 0.27, 0.22), vec3(0.20, 0.105, 0.07));
  if (cosy) {
    vec2 q = p - eye * 1.7; float x = (fract(q.x / 1.15) - 0.5) * 1.15, bulb = step(length(vec2(x, (q.y - 2.12) * 1.3)), 0.115);
    c = b.y < 1.1 ? vec3(0.12, 0.07, 0.04) : c * 0.85; c = mix(c, vec3(0.22, 0.13, 0.07), step(abs(q.y - 0.75), 0.03) * step(abs(x), 0.36)); c = mix(c, vec3(0.42, 0.32, 0.18), bulb); lamp = bulb * 2.6;
  } else if (b.y > 0.18 && b.y < 2.3) { vec2 s = vec2(b.x / 0.6, (b.y - 0.18) / 0.36); vec3 a = pick(fract(r * 11.0), vec3(0.24, 0.12, 0.06), vec3(0.10, 0.14, 0.13), vec3(0.28, 0.22, 0.13), vec3(0.20, 0.19, 0.17)), e = pick(fract(r * 23.0), vec3(0.30, 0.27, 0.21), vec3(0.24, 0.08, 0.05), vec3(0.08, 0.12, 0.18), vec3(0.32, 0.24, 0.09)); c = mix(vec3(0.075, 0.055, 0.04), mix(a, e, step(0.62, h21(floor(s) + r * 97.0))) * (0.75 + 0.5 * h21(floor(s) + 3.0)), step(fract(s.y), 0.5 + 0.3 * h21(floor(s) + 5.0))); }
  if (b.y < 0.0) c = vec3(0.11, 0.09, 0.07); else if (b.y > 2.95) { c = vec3(0.26, 0.25, 0.23); lamp = cosy ? 0.0 : 0.3; }
  return vec4(c, lamp);
}
#else
vec4 shopRoom(vec2 p, vec2 eye, int tr, float r, float px) {
  vec2 b = p - eye * 4.4;
  vec3 wood = mix(vec3(0.13, 0.075, 0.04), vec3(0.20, 0.14, 0.085), fract(r * 5.7)), paint = pick(fract(r * 7.3), vec3(0.25, 0.21, 0.15), vec3(0.19, 0.20, 0.18), vec3(0.30, 0.27, 0.22), vec3(0.20, 0.105, 0.07)), c = paint;
  float near = 1.0 - smoothstep(0.035, 0.16, px), lamp = 0.0, sd = r * 97.0;
  int g = tr >= 1 && tr <= 5 || tr == 27 ? 1 : tr == 6 || tr == 8 || tr == 18 || tr == 20 || tr == 22 || tr == 24 || tr == 28 ? 2 : tr == 7 || tr == 11 || tr == 12 || tr == 17 || tr == 21 || tr == 25 || tr == 26 || tr == 29 ? 3 : 0;
  if (g == 0) { // shelves up the back wall and a row of them in the middle, goods in blocks of a kind
    for (int k = 0; k < 2; k++) {
      vec2 q = k == 0 ? b : p - eye * 1.9; float tall = k == 0 ? 2.3 : 1.25, w = tr == 13 ? 0.065 : 0.15;
      if (q.y < 0.18 || q.y > tall || k == 1 && fract(q.x / 3.3 + r) > 0.70) continue;
      vec2 s = vec2(q.x / w, (q.y - 0.18) / 0.36), i = floor(s) + vec2(sd, float(k) * 9.0), f = fract(s); vec2 lot = vec2(floor(i.x / (tr == 13 ? 1.0 : 4.0)), i.y);
      float half_ = tr == 16 && f.y > 0.48 ? 0.14 : tr == 15 ? 0.40 * sqrt(max(1.0 - pow((f.y - 0.48) / 0.40, 2.0), 0.0)) + 0.05 : tr == 10 ? 0.46 * sqrt(max(1.0 - pow(f.y / 0.42, 2.0), 0.0)) : 0.42, h = tr == 16 || tr == 15 ? 0.86 : 0.42 + 0.42 * h21(lot + 3.0);
      vec3 what = tr == 16 ? pick(h21(lot), vec3(0.20, 0.10, 0.02), vec3(0.03, 0.11, 0.04), vec3(0.30, 0.28, 0.22), vec3(0.12, 0.03, 0.02)) : tr == 15 ? (f.y < 0.30 ? vec3(0.04, 0.10, 0.03) : pick(h21(i), vec3(0.36, 0.06, 0.09), vec3(0.05, 0.15, 0.04), vec3(0.38, 0.26, 0.05), vec3(0.34, 0.30, 0.30))) : tr == 10 ? mix(vec3(0.20, 0.10, 0.035), vec3(0.34, 0.21, 0.09), h21(lot)) : pick(h21(lot), vec3(0.26, 0.07, 0.04), vec3(0.06, 0.12, 0.17), vec3(0.34, 0.26, 0.12), vec3(0.24, 0.24, 0.21));
      vec3 s1 = mix(wood * 0.45, what, step(abs(f.x - 0.5), half_) * step(f.y, h)); s1 = mix(s1, wood * 1.2, step(0.90, f.y));
      c = mix(mix(wood * 0.45, what, 0.45), s1, near);
    }
  } else if (g == 1) { // a bar or a dining room
    c = b.y < 1.1 ? wood * 0.8 : c * 0.85;
    if (tr == 1 && abs(b.y - 1.75) < 0.45) { vec2 s = vec2(b.x / 0.11, (b.y - 1.30) / 0.45), f = fract(s); c = mix(vec3(0.34, 0.20, 0.07), pick(h21(floor(s) + sd), vec3(0.22, 0.09, 0.015), vec3(0.05, 0.13, 0.05), vec3(0.42, 0.36, 0.24), vec3(0.16, 0.03, 0.02)), near * step(abs(f.x - 0.5), f.y > 0.55 ? 0.13 : 0.36) * step(f.y, 0.86)); lamp = 0.35; }
    else if (tr != 1) { vec2 s = vec2(fract(b.x / 1.7 + r) - 0.5, b.y - 1.75) * vec2(1.7, 1.0); if (abs(s.x) < 0.42 && abs(s.y) < 0.30) c = abs(s.x) > 0.38 || abs(s.y) > 0.26 ? wood * 0.5 : pick(h11(floor(b.x / 1.7 + r) + sd), vec3(0.30, 0.10, 0.06), vec3(0.08, 0.15, 0.18), vec3(0.36, 0.30, 0.18), vec3(0.10, 0.12, 0.07)); }
    vec2 q = p - eye * 1.7; float i = floor(q.x / 1.15), x = (fract(q.x / 1.15) - 0.5) * 1.15; // tables, somebody at some of them, a lamp over each
    if (h11(i + sd) < 0.45) { float who = min(min(length(vec2(abs(x) - 0.34, q.y - 1.29)) - 0.085, max(abs(abs(x) - 0.35) - 0.04, abs(q.y - 1.15) - 0.1)), length((vec2(abs(x) - 0.37, q.y - 0.84)) * vec2(1.0, 0.58)) - 0.185); c = mix(c, vec3(0.055, 0.05, 0.055), step(who, 0.0) * step(0.4, q.y) * near); }
    c = mix(c, wood * 1.5, max(step(abs(q.y - 0.75), 0.028) * step(abs(x), 0.36), step(abs(x), 0.03) * step(q.y, 0.75) * step(0.0, q.y)) * near);
    vec2 l = vec2(x, q.y - 2.12); float bulb = step(length(l * vec2(1.0, 1.3)), 0.115); c = mix(c, vec3(0.05), step(abs(x), 0.012) * step(2.2, q.y) * near); c = mix(c, vec3(0.42, 0.32, 0.18), bulb); lamp = max(lamp, bulb * 2.6 + 0.22 * exp(-dot(l, l) * 5.0));
  } else if (g == 2) { // clothes on a rail, frames, furniture
    vec2 q = p - eye * 1.5;
    if (tr == 20 || tr == 24) { float i = floor(q.x / 1.9), x = (fract(q.x / 1.9) - 0.5) * 1.9; vec3 cl = pick(h11(i + sd), vec3(0.10, 0.14, 0.16), vec3(0.27, 0.12, 0.06), vec3(0.24, 0.22, 0.17), vec3(0.09, 0.13, 0.07)); if (tr == 20) c = mix(c, cl, step(abs(x), 0.78) * step(q.y, abs(x) > 0.6 ? 0.62 : q.y > 0.42 ? 0.84 : 0.45) * step(0.1, q.y)); else { float d = min(abs(length(vec2(abs(x) - 0.45, q.y - 0.42)) - 0.33), 9.0); c = mix(c, vec3(0.03), step(d, 0.028)); c = mix(c, cl * 1.6, step(abs(q.y - 0.72 - 0.16 * x), 0.03) * step(abs(x), 0.42)); } }
    else if (tr == 18 || tr == 28) { vec2 s = vec2(b.x / 0.42, (b.y - 0.9) / 0.30), f = fract(s) - 0.5; if (s.y > 0.0 && s.y < 4.0) { c = vec3(0.34, 0.33, 0.30); c = mix(c, vec3(0.06), near * step(abs(f.y), 0.10) * step(abs(abs(f.x) - 0.18), 0.11)); lamp = 0.3; } }
    else { float i = floor(q.x / 0.10), up = 1.62 - 0.02 * h11(i + sd), dn = 0.62 + 0.45 * h11(floor(i / 5.0) + sd); vec3 cl = pick(h11(floor(i / 3.0) + sd * 1.3), vec3(0.09, 0.10, 0.13), vec3(0.30, 0.27, 0.23), vec3(0.24, 0.07, 0.06), vec3(0.10, 0.15, 0.12)) * (0.7 + 0.6 * h11(i)); float on = step(fract(q.x / 2.6 + r), 0.72); c = mix(c, mix(cl, cl * 0.4, near * step(fract(q.x / 0.10), 0.2)), on * step(dn, q.y) * step(q.y, up)); c = mix(c, vec3(0.05), on * step(abs(q.y - 1.68), 0.018)); }
    vec2 m = p - eye * 0.55; float i = floor(m.x / 1.9), x = (fract(m.x / 1.9) - 0.5) * 1.9; // a figure in the window
    if (tr == 8 && h11(i + sd * 2.1) < 0.7) { float body = min(length((vec2(x, m.y - 1.80)) * vec2(1.25, 1.0)) - 0.105, max(abs(x) - (m.y > 1.05 ? 0.15 + 0.09 * smoothstep(1.1, 1.55, m.y) : 0.17), max(m.y - 1.62, 0.55 - m.y))); c = mix(c, m.y > 1.64 ? vec3(0.42, 0.38, 0.33) : m.y > 1.0 ? pick(h11(i * 3.0 + sd), vec3(0.32, 0.06, 0.05), vec3(0.07, 0.10, 0.19), vec3(0.36, 0.30, 0.16), vec3(0.05)) : vec3(0.06, 0.06, 0.075), step(body, 0.0)); }
  } else { // a counter, chairs, pictures or mirrors; washing machines
    if (tr == 25) { vec2 s = vec2(b.x / 0.72, (b.y - 0.08) / 0.78), f = (fract(s) - 0.5) * vec2(0.72, 0.78); if (s.y > 0.0 && s.y < 2.0) { float d = length(f - vec2(0.0, 0.03)); c = d < 0.20 ? vec3(0.05, 0.065, 0.075) : d < 0.255 ? vec3(0.50) : abs(f.x) > 0.335 || abs(f.y) > 0.365 ? vec3(0.16) : vec3(0.36, 0.36, 0.34); } }
    else { vec2 s = vec2(fract(b.x / 1.35 + r) - 0.5, b.y - 1.65) * vec2(1.35, 1.0); if (abs(s.x) < 0.40 && abs(s.y) < 0.48) c = abs(s.x) > 0.36 || abs(s.y) > 0.44 ? wood : tr == 7 || tr == 17 || tr == 26 ? vec3(0.33, 0.36, 0.36) : pick(h11(floor(b.x / 1.35 + r) + sd), vec3(0.28, 0.13, 0.05), vec3(0.09, 0.17, 0.21), vec3(0.35, 0.31, 0.22), vec3(0.16, 0.07, 0.10)); }
    vec2 q = p - eye * 2.4; float x = (fract(q.x / 1.35 + 0.3) - 0.5) * 1.35;
    if (tr == 11 || tr == 12 || tr == 21) c = mix(c, q.y > 1.0 ? paint * 1.5 : wood * 1.3, step(q.y, 1.06) * step(0.0, q.y) * step(fract(q.x / 5.0 + r), 0.62));
    else if (tr != 25 && tr != 29) c = mix(c, vec3(0.05, 0.045, 0.045), max(step(abs(x), 0.27) * step(abs(q.y - 0.52), 0.07), step(abs(x + 0.22), 0.05) * step(abs(q.y - 0.85), 0.33)) + step(abs(x), 0.03) * step(q.y, 0.5) * step(0.0, q.y));
    if (tr == 21) { vec2 z = vec2(p.x / 0.30, (p.y - 1.05) / 0.36), f = fract(z); if (z.y > 0.0 && z.y < 3.0 && fract(p.x / 3.4 + r) < 0.5) c = mix(c, h21(floor(z) + sd) < 0.5 && f.y > 0.45 ? vec3(0.16, 0.24, 0.30) : vec3(0.46, 0.45, 0.42), step(0.10, f.x) * step(0.10, f.y)); } // sheets with flats to let
  }
  if (b.y < 0.0) { float d = p.y / max(eye.y, 0.001), x = p.x - eye.x * d; if (p.y - eye.y * 1.4 < 0.0 || g != 0) c = mix(wood * 0.7, vec3(0.17, 0.165, 0.15) * (g == 1 || tr == 25 ? 0.45 + 0.8 * mod(floor(x / 0.45) + floor(d / 0.45), 2.0) : 0.9), g == 2 ? 0.0 : near); }
  else if (b.y > 2.95) { float d = (2.95 - p.y) / min(eye.y, -0.001), x = p.x - eye.x * d; float tube = step(abs(fract(d / 1.5) - 0.5), 0.07) * step(abs(fract(x / 1.9 + r) - 0.5), 0.36); c = mix(vec3(0.24, 0.235, 0.22), vec3(0.62), tube * (g == 1 ? 0.0 : 1.0)); lamp = max(lamp, tube * (g == 1 ? 0.0 : 1.5)); }
  return vec4(c, lamp);
}
#endif
void facade(inout vec3 col, inout vec3 glow, vec3 N, vec3 V, vec4 inf, vec4 lk, vec4 F, vec3 wp, float pu, float pv) {
  float b0 = floor(inf.x / 16.0), st = inf.x - b0 * 16.0, lv = max(1.0, mod(inf.z, 64.0)), spare = floor(inf.z / 64.0) * 0.4, sd = inf.w;
  b0 *= 0.15;
  int fl = int(inf.y + 0.5), kind = fl & 3, L0 = int(lk.x + 0.5), L1 = int(lk.y + 0.5), mark = st < 0.5 ? 0 : int(lk.z + 0.5), win = L0 & 7, head = (L0 >> 3) & 7, orn = L0 >> 6;
  bool ground = (fl & 16) != 0, shopH = (fl & 8) != 0, shop = shopH && kind == 2 && ground, ent = (fl & 4) != 0, bay = (fl & 32) != 0;
  vec3 trim = TRIM[L1 & 7], frameC = FRAME[(L1 >> 3) & 7], metal = METAL[L1 >> 6], Tn = vec3(N.z, 0.0, -N.x);
  float px = max(pu, pv), u = F.x, v = F.y, L = F.z, H = F.w, e = max(pu, 0.001), g = max(pv, 0.001);
  bool masonry = st > 1.5 && st < 5.5 || st > 6.5 && st < 10.5 || st > 12.5 && st < 13.5 || st > 5.5 && st < 6.5 && head != 5;
  if ((fl & 64) != 0) { // trim, by what it is made of
    int k = int(inf.z + 0.5);
    if (k == 1) col = mix(col, vec3(0.62, 0.58, 0.49), step(0.5, fract(u / 0.5)) * (1.0 - smoothstep(0.2, 0.5, pu)));
    else if (k == 2) { float r = floor(v / 0.16), m = 1.0 - smoothstep(0.05, 0.16, px); col *= 0.92 + m * 0.26 * (h21(vec2(floor(u / 0.24 + r * 0.5), r)) - 0.5) - m * 0.22 * band(fract(v / 0.16), 0.0, 0.16, pv / 0.16) + 0.1 * vnoise(vec2(u, v) * 1.3 + sd); }
    else if (k == 3) col = st > 2.5 && st < 3.5 ? ashlar(col, vec2(u, v), px, 0.0, sd) : masonry ? bricks(col, vec2(u, v), px, 0.0, sd) : col;
    else if (k == 4) { // a board with one word
      vec2 q = vec2(u / L, v / H), o = H > L * 1.6 ? vec2(q.y, 1.0 - q.x) : q;
      float a = word(floor(lk.w * 0.5), vec2((o.x - 0.06) / 0.88, (o.y - 0.18) / 0.62)), rim = 1.0 - band(q.x, 0.04, 0.96, pu / L) * band(q.y, 0.06, 0.94, pv / H);
      col = mix(col, vec3(0.78, 0.72, 0.58), max(a, rim));
      glow += uNight * col * (0.35 + 0.9 * a);
    } else if (k == 5) { // a window with its frame
      vec2 q = vec2(u - L * 0.5, v);
      float a = band(abs(q.x), -1.0, L * 0.5 - 0.17, e) * band(q.y, 0.2, H - 0.22, g), bar = band(q.y, H * 0.5 - 0.03, H * 0.5 + 0.03, g), lit = step(1.0 - uLitP, h11(sd + u * 0.0 + 4.0)) * uNight;
      vec3 gl = mix(vec3(0.028, 0.035, 0.042), skyAt(reflect(-V, N)), 0.12 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 3.0));
      col = mix(mix(col, frameC, band(abs(q.x), -1.0, L * 0.5 - 0.11, e) * band(q.y, 0.14, H - 0.16, g)), gl, a * (1.0 - bar));
      glow += warmth(h11(sd + 9.0)) * lit * a * (1.0 - bar) * 0.75;
    } else if (k == 10) { // the flag of the city or of the country, hanging from a slanted pole: its stripes run downwards
      vec2 q = vec2(u / L, 1.0 - v / H); float w = pu / L;
      if (lk.w < 0.5) {
        col = mix(vec3(0.78), vec3(0.20, 0.46, 0.66), max(band(q.x, 0.155, 0.325, w), band(q.x, 0.675, 0.845, w)));
        vec2 z = vec2(q.x - 0.5, (fract(clamp(q.y, 0.08, 0.92) / 0.84 * 4.0 - 0.38) - 0.5) * 0.21 * H / L); float r = length(z), an = atan(z.x, z.y);
        col = mix(col, vec3(0.62, 0.015, 0.03), step(r, 0.055 + 0.055 * pow(abs(cos(an * 3.0)), 3.0)));
      } else {
        col = mix(vec3(0.76), vec3(0.42, 0.02, 0.035), step(0.5, 1.0 - fract(q.x * 6.5 + 0.0)));
        vec2 z = fract(vec2(q.x / 0.54 * 4.0, q.y / 0.4 * 5.0)) - 0.5; col = mix(col, mix(vec3(0.02, 0.035, 0.13), vec3(0.75), step(length(z), 0.24)), step(q.x, 0.54) * step(q.y, 0.4));
      }
      col *= 0.86 + 0.2 * sin(q.x * 9.0 + q.y * 3.0);
    } else if (k == 9) { // a notice before a church, a sign on a lawn
      float a = letters(lk.w, vec2((u / L - 0.5) / 0.9 + 0.5, (v / H - 0.5) * H / (L * 0.9 * 0.125) + 0.5)), rim = 1.0 - band(u, 0.05, L - 0.05, e) * band(v, 0.05, H - 0.05, g);
      col = mix(col, vec3(0.78, 0.74, 0.62), max(a, rim)); glow += uNight * col * (0.2 + 0.8 * a);
    } else if (k == 7 || k == 8) { // a house number on a plate, a year in stone
      float n = inf.w + 256.0 * floor(lk.w + 0.5), len = n > 999.5 ? 4.0 : n > 99.5 ? 3.0 : n > 9.5 ? 2.0 : 1.0, tall = k == 7 ? 0.8 : 0.66;
      float a = digits(n, len, vec2((u / L - 0.5) * L / (len * H * tall * 0.56) + 0.5, (v / H - 0.5) / tall + 0.5), pv / (H * tall));
      if (k == 7) { col = mix(col, vec3(0.72, 0.68, 0.56), a); glow += uNight * vec3(0.30, 0.22, 0.12) * (0.25 + a); }
      else col *= (1.0 - 0.62 * a) * (1.0 - 0.3 * (1.0 - band(u, 0.05, L - 0.05, e) * band(v, 0.05, H - 0.05, g)));
    } else if (k == 0) col *= 0.94 + 0.10 * vnoise(vec2(u, v) * 0.7 + sd);
    return;
  }
  if ((fl & 128) != 0) {
    if (N.y < 0.97) { // shingles
      float k = 1.0 - smoothstep(0.05, 0.2, px), row = floor(v / 0.2);
      col *= 0.92 + 0.14 * vnoise(vec2(u, v) * 0.4 + sd) + k * (h21(vec2(row, floor(u / 0.3 + row * 0.5))) - 0.5) * 0.22 - k * 0.15 * band(fract(v / 0.2), 0.0, 0.14, pv / 0.2);
    } else { // tar, gravel or a membrane: seams, patches, places where water stands
      float k = 1.0 - smoothstep(0.06, 0.4, px), old = st > 5.5 && st < 6.5 || st > 7.5 && st < 8.5 || st > 10.5 && st < 12.5 ? 0.4 : 1.0;
      vec2 q = wp.xz + sd * 3.7;
      float pool = vnoise(q * 0.19), patchy = vnoise(floor(q / vec2(2.7, 3.9)) * 7.3);
      col *= 0.86 + 0.26 * vnoise(q * 0.31) + old * 0.10 * step(0.74, patchy) - old * 0.16 * smoothstep(0.62, 0.78, pool);
      col *= 1.0 + k * old * 0.16 * (vnoise(q * 9.0) - 0.5) - 0.16 * k * band(fract(q.x / 0.95), 0.0, 0.04, pu / 0.95 + 0.008);
    }
    return;
  }
  // ---- the wall itself ----
  bool side = kind != 2, face = !side && st > 2.5 && st < 3.5;
  float rough = (mark & 32) != 0 ? 1.0 : 0.0;
  vec3 wall = col;
  if (st > 0.5 && st < 1.5) { // boards
    float m = 1.0 - smoothstep(0.03, 0.10, px);
    wall *= (0.95 + 0.08 * vnoise(vec2(u, v) * 0.4 + sd)) * (1.0 - 0.24 * m * band(fract(v / 0.13), 0.0, 0.17, pv / 0.13));
    if (kind == 2 && !bay && v > H - 0.2 && fract(sd * 0.53) < 0.6) { // scales in the gable, in a second colour, over a board
      vec2 z = vec2(u / 0.19 + 0.5 * mod(floor(v / 0.15), 2.0), v / 0.15), f = fract(z) - vec2(0.5, 0.0);
      float k = fract(sd * 0.17), edge = f.y - 0.42 + 0.42 * sqrt(max(1.0 - 4.0 * f.x * f.x, 0.0));
      vec3 two = k < 0.3 ? col * vec3(0.62, 0.66, 0.72) : k < 0.55 ? trim * 0.82 : k < 0.75 ? mix(col, vec3(0.16, 0.05, 0.035), 0.75) : mix(col, vec3(0.05, 0.10, 0.09), 0.7);
      wall = mix(wall, two * (0.94 + 0.1 * vnoise(vec2(u, v) * 0.9 + sd)) * (1.0 - 0.34 * (1.0 - smoothstep(0.03, 0.09, px)) * smoothstep(0.16, 0.0, edge)), band(v, H + 0.06, 99.0, g));
      wall = mix(wall, trim, band(v, H - 0.06, H + 0.13, g));
    }
    if (kind == 2) wall = mix(wall, trim, max(band(u, -1.0, 0.13, e), band(u, L - 0.13, L + 1.0, e)) * (bay ? 0.0 : 1.0));
  } else if (st < 0.5) { // garages: brick, boards or blocks
    float m = 1.0 - smoothstep(0.03, 0.10, px); vec3 board = fract(sd * 0.27) < 0.55 ? vec3(0.60, 0.58, 0.53) : fract(sd * 0.27) < 0.8 ? vec3(0.055, 0.06, 0.065) : col * 0.55;
    wall = win == 0 ? bricks(wall, vec2(u, v), px, 0.8, sd) : wall * (0.94 + 0.1 * vnoise(vec2(u, v) * 0.5 + sd)) * (1.0 - 0.2 * m * band(fract(v / (win == 1 ? 0.16 : 0.2)), 0.0, 0.14, pv / 0.18));
    wall = mix(wall, board, max(band(v, H - 0.19, H + 0.02, g), win == 1 ? max(band(u, -1.0, 0.10, e), band(u, L - 0.10, L + 1.0, e)) * step(v, H) : 0.0)); wall *= 1.0 - 0.3 * band(v, H - 0.27, H - 0.19, g); // boards along the edge of the roof and at the corners
  } else if (face) wall = ashlar(wall, vec2(u, v), px, rough * 0.6, sd);
  else if (masonry) wall = bricks(wall, vec2(u, v), px, side && st < 5.5 ? 1.0 : 0.15, sd);
  else {
    wall *= 0.94 + 0.10 * vnoise(vec2(u, v) * 0.3 + sd);
    if (st > 5.5 && st < 6.5) wall *= 1.0 - 0.18 * (1.0 - smoothstep(0.04, 0.2, px)) * max(band(fract(v / 0.75), 0.0, 0.03, pv / 0.75), band(fract(u / 1.5 + 0.5 * floor(v / 0.75)), 0.0, 0.014, pu / 1.5)); // panels
  }
  bool store = st > 7.5 && st < 8.5 && !shopH;
  if (st > 7.5 && st < 8.5) { float m = max(1.0, floor(store ? (L - 0.35) / 9.0 : L / 6.5)), q = fract(u / (L / m)) * L / m; wall *= 1.0 + 0.10 * (band(q, -1.0, 0.45, e) + band(q, L / m - 0.45, 99.0, e)) - 0.2 * band(q, 0.45, 0.55, e); wall = mix(wall, metal * 1.6, band(v, H - 1.15, H - 0.75, g));
    if (ground && !bay && !shopH) wall = mix(wall, ashlar(wall * 0.80, vec2(u, v) * vec2(1.6, 1.8), px, 0.6, sd), band(v, -9.0, 1.42, g)); } // rough blocks at the foot
  if (st > 5.5 && st < 6.5 && head == 5 && !side && !bay) { // new fronts of panels: long ones change their colour every few windows, some have a strip of cedar
    float m = max(1.0, floor((L - 0.35) / 3.3)), i = floor(u / (L / m)), r = fract(sd * 0.41);
    if (m > 5.5 && mod(floor(i / 3.0), 2.0) > 0.5) wall = mix(wall, bricks(r < 0.5 ? vec3(0.17, 0.075, 0.05) : vec3(0.33, 0.30, 0.25), vec2(u, v), px, 0.1, sd), 0.95);
    float x = ent ? u - lk.w / 255.0 * L : u - (floor(m * 0.5) + 0.5) * L / m, k = band(abs(x), -1.0, 1.45, e) * step(0.45, fract(sd * 0.23)) * band(v, 0.1, H - 0.05, g);
    vec3 wood = mix(vec3(0.30, 0.155, 0.07), vec3(0.20, 0.10, 0.05), h11(floor(v / 0.14) + sd)) * (1.0 - 0.35 * (1.0 - smoothstep(0.02, 0.08, px)) * band(fract(v / 0.14), 0.0, 0.1, pv / 0.14));
    wall = mix(wall, wood, k);
  }
  // Soot under the edges and streaks below sills.
  wall *= 1.0 - (side ? 0.14 : 0.07) * smoothstep(0.45, 0.9, vnoise(vec2(u * 1.3, v * 0.12) + sd));
  float topH = (st > 0.5 && st < 1.5 ? 0.4 : 0.8) + spare;
  int band_ = mark & 3;
  bool quoins = (mark & 8) != 0 && kind == 2 && !bay && L > 1.4;
  if (st > 1.5) {
    if (!side) {
      if (ground && !shop && b0 > 0.5 && (mark & 32) != 0) wall = mix(wall, ashlar(face ? col * 0.93 : trim * 0.92, vec2(u, v), px, 1.0, sd), band(v, -9.0, b0 - 0.05, g));
      if (ground && b0 > 0.5) wall = mix(wall, trim, band(v, b0 - 0.12, b0 + 0.06, g));
      if (band_ == 1) wall = mix(wall, trim, 0.95 * max(band(v, H - 0.72, H - 0.12, g), band(v, H - 1.0 - spare * 0.9, H - 0.88 - spare * 0.9, g)));
      if (quoins) { float r = floor(v / 0.42), w = 0.32 + 0.16 * mod(r, 2.0); wall = mix(wall, trim * (0.96 + 0.08 * h11(r)), max(band(u, -1.0, w, e), band(u, L - w, L + 1.0, e)) * band(fract(v / 0.42), 0.05, 1.2, g / 0.42)); }
      if (band_ == 3) { // bricks set out in steps under the edge
        float w = H - 0.35 - v; wall *= 1.0 - 0.45 * band(w, 0.0, 0.5, g) * step(0.5, fract(u / 0.3)) * (1.0 - smoothstep(0.08, 0.2, px)) - 0.14 * band(w, 0.0, 0.5, g); wall = mix(wall, trim, 0.7 * band(v, H - 0.14, H + 1.0, g));
      }
    } else if (st < 10.5 && band_ != 1) wall = mix(wall, (mark & 128) != 0 ? vec3(0.23, 0.085, 0.05) : trim * 0.9, band(v, H - 0.13, H + 1.0, g)); // clay tiles on top of the wall
  }
  if (band_ == 2 && !side) { // the painted frieze of a metal cornice, with brackets
    float q = fract(u / 0.62) - 0.5, w = (H - 0.12 - v) * 0.72 / (0.72 + 0.55 * spare);
    vec3 m = metal * (1.0 - 0.30 * band(w, 0.62, 0.72, g) + 0.35 * band(w, 0.56, 0.61, g));
    m *= 1.0 - (1.0 - smoothstep(0.10, 0.3, px)) * (0.42 * band(q, 0.10, 0.20, e / 0.62) * band(w, 0.0, 0.52, g) - 0.5 * band(q, -0.11, 0.10, e / 0.62) * band(w, 0.0, 0.50, g) * smoothstep(0.0, 0.5, 0.62 - w)) ;
    wall = mix(wall, m, band(w, -1.0, 0.72, g));
  }
  // ---- the grid of windows ----
  float sp = 2.45, ww = 1.0, s0 = 0.72, s1 = 0.42, skip = 0.0, dep = 0.13, m2 = 1.0;
  bool tower = false;
  if (st < 0.5 || st > 13.5) sp = 99.0;
  else if (st < 6.5 || st > 8.5 && st < 10.5) {
    if (win == 1) { ww = 1.9; sp = 3.0; m2 = 2.0; } else if (win == 2) { ww = 2.5; sp = 3.5; m2 = 3.0; s0 = 0.62; } else if (win == 3) { ww = 1.05; sp = 2.3; s0 = 0.8; } else if (win == 5) { ww = 2.5; sp = 3.3; s0 = 0.25; s1 = 0.35; }
    else if (win == 6) { ww = 2.0; sp = 3.2; s0 = 0.95; s1 = 0.4; m2 = 2.0; dep = 0.07; } else if (win == 7) { ww = 1.75; sp = 2.9; s0 = 0.08; m2 = 2.0; } else if (win == 4) { ww = 3.0; sp = 4.0; }
    if (st < 1.5) dep = 0.05;
    if (st > 8.5 && st < 9.5) { sp = 3.4; ww = 2.3; }
    if (st > 9.5) { sp = win == 1 ? 3.1 : 2.5; tower = true; }
  } else if (st < 7.5) { sp = 4.2; ww = 3.2; s0 = 0.95; s1 = 0.45; dep = 0.18; }
  else if (st < 8.5) { sp = 9.0; ww = 4.0; s0 = 2.2; skip = 0.55; if (store && !side) { ww = 5.8; s0 = 0.7; s1 = 0.3; skip = 0.25; } }
  else if (st < 11.5) { sp = 3.4; ww = 2.7; s0 = 0.6; s1 = 0.35; m2 = 2.0; tower = true; dep = 0.2; }
  else if (st < 12.5) { sp = 1.55; ww = 1.43; s0 = 0.08; s1 = 0.75; tower = true; dep = 0.02; }
  else { sp = 3.6; ww = 1.3; topH = 1.4; dep = 0.25; }
  if (!tower && side) {
    sp = max(sp, 2.6) * (kind == 1 ? 1.55 : 1.05); ww = st > 6.5 && st < 7.5 ? ww * 0.9 : kind == 3 && win == 7 ? 1.6 : min(ww, kind == 1 ? 0.9 : 1.1); skip = max(skip, kind == 1 ? 0.35 : 0.1);
    if (ww < 1.3) m2 = 1.0;
    if (st > 7.5 && st < 8.5) skip = 1.0;
    if (st > 1.5 && st < 5.5 && (mark & 128) != 0) head = 1; else if (st < 1.5) head = 6; else if (head == 4 || head == 7) head = 0;
  }
  bool hall = bay && ent, engines = st > 8.5 && st < 9.5 && win == 3 && ent && !side && !bay, blank = kind == 0 || L < 0.95 || sp > 50.0 || hall || st > 12.5 && H < 3.6, tall_ = st > 12.5 && st < 13.5;
  if (bay) { ww = L > 2.4 ? min(L - 0.6, 3.5) : min(1.25, L - 0.36); if (ww < 1.0) m2 = 1.0; else if (L > 2.4) { m2 = win == 2 || ww > 2.4 ? 3.0 : 2.0; if (win < 4) win = m2 > 2.5 ? 2 : 1; } }
  float base = shopH ? 4.2 : b0, lvw = shopH ? lv - 1.0 : store ? 1.0 : lv, fh = max(2.2, (H - base - topH) / max(1.0, lvw));
  if (tall_) fh = max(4.0, H - b0 - topH);
  float n = max(1.0, floor((L - 0.35) / sp)), cw = L / n;
  ww = min(ww, cw - (tower ? 0.12 : 0.36));
  float iu = floor(u / cw), fu = u - (iu + 0.5) * cw;
  if (n > 3.5 && kind == 2 && (st > 1.5 && st < 6.5 && win < 4 || st > 9.5 && st < 10.5) && mod(min(iu, n - 1.0 - iu), 2.0) > 0.5 && fract(sd * 0.31) < 0.62) { ww *= win == 1 || win == 2 ? 0.5 : 0.62; m2 = 1.0; if (win == 2) win = 0; } // kitchens and baths have narrow ones
  float iv = floor((v - base) / fh), fv = v - base - iv * fh;
  float lo = min(s0, fh * 0.32), hi = fh - min(s1, fh * 0.2), a = ww * 0.5;
  if (!tower && !tall_ && st < 6.5) hi = min(hi, lo + 2.25); else if (store) hi = min(hi, side ? lo + 1.4 : 3.2);
  float on = blank || iv < 0.0 || iv >= lvw ? 0.0 : step(skip, h21(vec2(iu * 3.1 + sd, floor(L * 7.0))));
  bool loggia = st > 10.5 && st < 11.5 && kind != 0 && fract(sd * 0.37) < 0.6 && mod(iu + floor(sd * 0.1), fract(sd * 0.73) < 0.5 ? 2.0 : 3.0) < 0.5 && L > 9.0 && iv > 0.5; // open balconies, one over the other
  bool lobby = st > 10.5 && st < 12.5 && ground && !shopH && !hall && kind == 2 && iv < 0.5 && fh > 2.6;
  if (lobby) { a = cw * 0.5 - 0.22; lo = 0.05; hi = fh - 0.45; dep = 0.7; on = 1.0; loggia = false; }
  if (loggia) { a = cw * 0.5 - 0.12; lo = 0.06; hi = fh - 0.30; dep = 1.15; }
  vec2 id = vec2(iu * 13.7 + sd * 1.7, iv * 31.3 + floor(L * 3.0) * 1.9);
  bool door = ent && kind == 2 && !shop && ground && L > 1.9 && st > 0.5 && st < 13.5 && !hall && !engines;
  float du = u - lk.w / 255.0 * L;
  bool dock = !(door && abs((iu + 0.5) * cw - (u - du)) < 3.2) && st > 6.5 && st < 7.5 && !shopH && !hall && kind != 0 && ground && iv < 0.5 && H > 4.6 && cw > 3.4 && h21(id + 40.0) < (side ? 0.5 : 0.24);
  if (dock || engines && v < 4.6) on = 0.0;
  bool big = st > 3.5 && st < 4.5 && L > 3.0 || st > 8.5 && st < 12.5;
  if (door && (iv + 1.0) * fh < (big ? 3.6 : 2.4) + fh) { float w = abs((iu + 0.5) * cw - (u - du)); if (w < a + (big ? 1.5 : 0.95)) on = 0.0; }
  if ((mark & 4) != 0 && !side && lvw > 1.5 && iv > 0.5 && iv < lvw) wall = mix(wall, trim, 0.92 * band(fv, lo - 0.30, lo - 0.10, g));
  if (st > 9.5 && st < 10.5) { // a tower of the twenties: a stone base, plain brick over it, ornament again on the last two floors
    float zb = lvw > 9.5 ? 3.0 : lvw > 5.5 ? 2.0 : 1.0, y1 = base + zb * fh, y2 = base + (lvw - 2.0) * fh;
    if (ground) { wall = mix(wall, ashlar(trim, vec2(u, v), px, 0.35, sd), band(v, -9.0, y1, g)); wall = mix(wall, trim * 1.06, band(v, y1 - 0.1, y1 + 0.42, g)); wall *= 1.0 - 0.3 * band(v, y1 - 0.24, y1 - 0.1, g); }
    if (lvw > 5.5) { wall = mix(wall, trim, max(band(v, y2 - 0.25, y2 + 0.1, g), 0.85 * step(y2, v) * band(abs(fu), a + 0.02, a + 0.42, e))); if (head == 0 && iv > lvw - 1.5) head = 2; }
  }
  if (orn > 0 && !side && !bay && st < 5.5) { // set in the brick: a stone lozenge or shield over every window of the top floor, sunk panels under the others
    if (orn != 2 && iv >= lvw && (band_ == 0 || spare > 0.3)) { vec2 z = vec2(fu, v - (band_ == 0 ? H - 0.55 - spare * 0.6 : band_ == 1 ? H - 0.80 - spare * 0.45 : H - 1.15 - spare * 0.2)); float o = (abs(z.x) * 1.15 + abs(z.y)) * (band_ == 1 ? 1.6 : 1.0); wall = mix(wall, trim, 1.0 - smoothstep(0.27 - g, 0.27 + g, o)); wall = mix(wall, trim, 0.9 * band(abs(z.y), -1.0, 0.045, g) * band(abs(fu), 0.42, max(a, 0.6), e)); }
    if (orn > 1 && iv > 0.5 && iv < lvw) wall *= 1.0 - 0.20 * band(abs(fu), a * 0.92 - 0.09, a * 0.92, e) * band(fv, lo - 0.62, lo - 0.22, g) - 0.20 * band(abs(fu), -1.0, a * 0.92, e) * max(band(fv, lo - 0.30, lo - 0.22, g), 0.45 * band(fv, lo - 0.62, lo - 0.22, g));
  }
  vec3 c = wall;
  // ---- one window ----
  float vn = max(dot(N, V), 0.14), sn = dot(uSunDir, N);
  vec2 eye = vec2(dot(V, Tn), V.y) / vn, sun = vec2(dot(uSunDir, Tn), uSunDir.y) / max(sn, 0.08);
  bool gothic = tall_ && fract(sd * 0.43) < 0.55;
  float rise = gothic ? 1.549 * a : head == 2 || tall_ ? a : head == 1 ? 0.16 : 0.0, far = smoothstep(FINE, FINE * 3.0, px), detail = on * (1.0 - far);
  #define CUT(x) (gothic ? rise - sqrt(max(2.89 * a * a - (abs(x) + 0.7 * a) * (abs(x) + 0.7 * a), 0.0)) : rise > a - 0.01 ? a - sqrt(max(a * a - (x) * (x), 0.0)) : rise * (x) * (x) / (a * a))
  float box = band(fu, -a, a, e) * band(fv, lo, hi - CUT(fu), g) * on;
  float fres = 0.09 + 0.72 * pow(1.0 - vn, 3.0);
  vec3 dark = vec3(0.022, 0.028, 0.034), refl = box > 0.0 || far > 0.0 || shop || ent || bay && ground || (mark & 16) != 0 ? across(reflect(-V, N), N, Tn, wp, ground ? v : v + 9.0) : dark;
  if (detail > 0.0 && abs(fu) < a + 0.5 && fv > lo - 0.7 && fv < hi + 0.7) {
    bool stone = st > 1.5 && st < 6.5 || st > 8.5 && st < 10.5 || st > 12.5;
    float over = fv - hi + CUT(clamp(fu, -a, a));
    if (stone && head != 5) {
      float s = max(band(fu, -a - 0.13, a + 0.13, e) * band(fv, lo - 0.15, lo, g), 0.0), hd = 0.0;
      if (head == 0) hd = band(fu, -a - 0.16, a + 0.16, e) * band(fv, hi, hi + 0.27, g);
      else if (head == 1 || head == 2 || head == 3) { // a ring of upright bricks, or of stone
        float w = head == 2 ? 0.24 : 0.25, r = band(over, 0.0, w, g) * band(fu, -a - (head == 2 ? 0.0 : 0.1), a + (head == 2 ? 0.0 : 0.1), e);
        if (head == 2 && !side) hd = r; else c = mix(c, c * 0.80 * (1.0 - 0.25 * (1.0 - smoothstep(0.012, 0.04, px)) * band(fract(fu / 0.09), 0.0, 0.18, e / 0.09)), r);
      } else if (head == 4) { // a hood with a keystone and ears
        hd = band(fu, -a - 0.2, a + 0.2, e) * band(fv, hi, hi + 0.26 + 0.10 * smoothstep(a, 0.0, abs(fu)), g); hd = max(hd, band(abs(fu), a, a + 0.2, e) * band(fv, hi - 0.24, hi, g)); hd = max(hd, band(abs(fu), -1.0, 0.13, e) * band(fv, hi - 0.02, hi + 0.46, g));
      } else if (head == 7) hd = band(fu, -a - 0.2, a + 0.2, e) * band(fv, lo, hi + 0.3, g);
      c = mix(c, trim * (1.0 - 0.2 * band(fv, hi, hi + 0.05, g)), max(s, hd) * detail);
      if (sn > 0.05) c *= 1.0 - 0.34 * detail * max(band(fv, lo - 0.24, lo - 0.15, g) * band(fu, -a - 0.13, a + 0.13, e), head == 4 || head == 0 ? 0.0 : 0.0); // the sill throws a shadow
    } else if (head == 6) c = mix(c, trim, detail * max(band(fu, -a - 0.12, a + 0.12, e) * band(fv, lo - 0.06, hi + 0.16, g), band(fu, -a - 0.18, a + 0.18, e) * max(band(fv, lo - 0.13, lo - 0.05, g), band(fv, hi + 0.16, hi + 0.23, g))));
    // Behind the opening.
    vec2 q = vec2(fu, fv) - eye * dep;
    float in_ = band(q.x, -a, a, e) * band(q.y, lo, hi - CUT(clamp(q.x, -a, a)), g);
    float deepq = clamp((abs(q.x) - a) / max(abs(eye.x) * dep, 0.01), 0.0, 1.0); // 0 at the pane, 1 at the face of the wall
    vec3 reveal = (st < 1.5 || head == 7 ? trim : mix(wall, trim, q.y < lo ? 0.9 : 0.12)) * (q.y > hi - 0.05 - CUT(clamp(q.x, -a, a)) ? 0.34 : q.y < lo ? 0.95 : mix(0.38, 0.74, deepq) * (dot(uSunDir, Tn) * q.x < 0.0 && sn > 0.0 ? 1.3 : 0.9));
    // Panes.
    float w1 = 2.0 * a / m2, pane = clamp(floor((q.x + a) / w1), 0.0, m2 - 1.0), x = q.x + a - (pane + 0.5) * w1, half_ = w1 * 0.5, fr = 0.055;
    if (win == 2 && m2 > 2.5) { float w = a * 0.27 * 2.0; bool mid_ = abs(q.x) < a - w; half_ = mid_ ? a - w : w * 0.5; x = mid_ ? q.x : abs(q.x) - (a - w * 0.5); pane = mid_ ? 1.0 : 0.0; }
    float y = (q.y - lo) / (hi - lo), top_ = hi - CUT(clamp(q.x, -a, a));
    float gl = band(x, -half_ + fr, half_ - fr, e) * band(q.y, lo + fr, top_ - fr, g);
    bool art = win == 2 && !tower && (mark & 128) != 0 && !side;
    if (store) gl *= band(fract((q.x + a) / 1.45), 0.035, 1.2, e / 1.45);
    else if (st > 6.5 && st < 7.5 || win == 4) { vec2 z = fract(vec2((q.x + a) / 0.5, (q.y - lo) / 0.55)); gl *= band(z.x, 0.06, 1.2, e / 0.5) * band(z.y, 0.055, 1.2, g / 0.55); }
    else if (art) gl *= 1.0 - band(y, 0.735, 0.775, g / (hi - lo));
    else if (win == 5 || st > 11.5) { gl *= 1.0 - band(y, 0.24, 0.27, g / (hi - lo)) * step(st, 11.5); }
    else if (win != 6 && win != 7) { gl *= 1.0 - band(y, 0.485, 0.515, g / (hi - lo)); if (win == 3 && y > 0.5) { vec2 z = fract(vec2((x + half_) / half_ * 1.5, (y - 0.5) * 4.0)); gl *= band(z.x, 0.05, 1.05, e / half_ * 1.5) * band(z.y, 0.06, 1.05, g / (hi - lo) * 4.0); } }
    // What one sees in it: a dark room, curtains, a shade half down, now and then a plant or a cat.
    float rnd = h21(id), what = h21(id + 7.0);
    vec3 room = dark, cloth = pick(h21(id + 11.0), vec3(0.50, 0.46, 0.38), vec3(0.36, 0.34, 0.31), vec3(0.55, 0.53, 0.49), vec3(0.30, 0.20, 0.16));
    float cur = 0.0;
    if (st < 11.5 && !(st > 6.5 && st < 8.5)) {
      if (what < 0.30) cur = step(1.0 - (0.15 + 0.6 * rnd), y);
      else if (what < 0.55) cur = step(a * (0.45 + 0.3 * rnd), abs(q.x));
      else if (what < 0.63) cur = 1.0;
      if (what < 0.30 && rnd > 0.4) cloth *= 1.0 - 0.25 * band(fract(q.y / 0.06), 0.0, 0.3, g / 0.06) * (1.0 - smoothstep(0.02, 0.05, px)); else if (cur > 0.0) cloth *= 0.86 + 0.14 * sin(q.x * 34.0);
      if (what > 0.90) { vec2 z = vec2(q.x + a * (rnd - 0.5), q.y - lo - 0.25); float pot = step(length(z * vec2(1.0, 0.8)), 0.17 + 0.05 * sin(atan(z.y, z.x) * 7.0)); room = mix(room, vec3(0.05, 0.12, 0.035), pot); room = mix(room, vec3(0.20, 0.08, 0.05), step(abs(z.x), 0.09) * step(z.y, -0.1)); }
      #ifndef LITE
      else if (what > 0.885) { vec2 z = vec2(q.x - a * (rnd - 0.5), q.y - lo - 0.05); float cat = max(step(length((z - vec2(0.0, 0.12)) * vec2(1.0, 0.75)), 0.12), step(length(z - vec2(0.03, 0.3)), 0.075)); cat = max(cat, step(abs(abs(z.x - 0.03) - 0.045), 0.02 - 0.3 * max(z.y - 0.36, 0.0)) * band(z.y, 0.33, 0.41, 0.001)); room = mix(room, pick(rnd, vec3(0.32, 0.16, 0.06), vec3(0.03), vec3(0.40, 0.38, 0.35), vec3(0.16, 0.15, 0.14)), cat); }
      #endif
    }
    if (lobby) { cur = 0.0; vec2 k = q - eye * 2.2; room = mix(vec3(0.20, 0.155, 0.11), vec3(0.28, 0.25, 0.21), step(0.5, h11(sd))) * (0.55 + 0.2 * k.y); room = mix(room, vec3(0.07, 0.06, 0.05), step(k.y, 0.25)); room = mix(room, vec3(0.03, 0.09, 0.03), step(length((k - vec2(0.0, 1.2)) * vec2(1.0, 0.7)), 0.34) * step(0.55, rnd)); }
    float shade = sn > 0.05 ? 1.0 - 0.5 * (1.0 - band(q.x + sun.x * dep, -a, a, 0.02) * step(q.y + sun.y * dep, hi)) : 1.0;
    if (store && !side) { vec4 s4 = shopRoom(vec2(q.x + 40.0 + u - fu, fv), eye, fract(sd * 0.61) < 0.4 ? 9 : fract(sd * 0.61) < 0.6 ? 20 : fract(sd * 0.61) < 0.8 ? 14 : 8, h11(sd + 6.0), px); room = s4.rgb * 0.75; cur = 0.0; }
    vec3 inside = mix(room, cloth * 0.62, cur * 0.9);
    bool glassy = st > 11.5 && st < 12.5;
    vec3 pane_ = mix(inside * shade, refl, glassy ? fres + 0.16 : fres * 0.8);
    if (tall_) pane_ = mix(stained(q, px, sd) * 0.42, refl, fres * 0.55); // by day coloured glass is dark from outside
    if (art && y > 0.755) { vec2 z = floor(vec2((q.x + a) / 0.16, (y - 0.755) * 12.0)); pane_ = mix(pane_, pick(h21(z + sd), vec3(0.24, 0.20, 0.06), vec3(0.05, 0.14, 0.09), vec3(0.26, 0.22, 0.15), vec3(0.20, 0.05, 0.04)), 0.62 * (1.0 - smoothstep(0.05, 0.2, px))); }
    vec3 o = mix(reveal, mix(frameC * shade, pane_, gl), in_);
    c = mix(c, o, box * (1.0 - far));
    if (st < 5.5 && (mark & 128) != 0 && !bay && h21(id + 21.0) < (side ? 0.07 : 0.03)) { float ac = band(fu, -0.31, 0.31, e) * band(fv, lo + 0.02, lo + 0.42, g) * on; c = mix(c, vec3(0.42, 0.41, 0.37) * (1.0 - 0.4 * band(fract(fv / 0.06), 0.0, 0.4, g / 0.06) * (1.0 - smoothstep(0.02, 0.05, px))), ac); box *= 1.0 - ac; }
    if (loggia) { float bar = band(fv, 1.0, 1.08, g) + step(fv, 1.04) * mix(0.32, 1.0 - band(fract(fu / 0.12), 0.0, 0.76, e / 0.12), 1.0 - smoothstep(0.02, 0.06, px)); c = mix(c, frameC * 1.3 + 0.01, clamp(bar, 0.0, 1.0) * box * (1.0 - far)); box *= 1.0 - 0.5 * step(fv, 1.04); }
    if (uNight > 0.0) {
      float lit = lobby ? 1.0 : step(1.0 - uLitP, h21(id + 3.3)), tv = lobby ? 0.0 : step(0.94, h21(id + 13.0));
      vec3 lamp = lobby ? room * vec3(3.4, 3.0, 2.4) : warmth(h21(id + 5.1)) * (0.42 + 0.42 * h21(id + 1.7)) * (0.62 + 0.55 * y);
      lamp = mix(lamp, vec3(0.30, 0.42, 0.75) * (0.35 + 0.4 * h11(floor(uTime * 3.0) + rnd * 91.0)), tv);
      #ifndef LITE
      if (lit > 0.5 && tv < 0.5 && !lobby && !tall_ && !store && px < 0.06) { // a room one can look into: a picture or shelves on the back wall, floor and ceiling, a lamp that hangs from it
        vec2 b = q - eye * 3.1; float r = h21(id + 17.0), at = (h21(id + 19.0) - 0.5) * 1.5, soft = 1.0 - smoothstep(0.02, 0.06, px); vec3 w = vec3(1.0); vec2 z = vec2(b.x - at, b.y - 1.62);
        if (r < 0.52) { if (abs(z.x) < 0.46 && abs(z.y) < 0.36) w = abs(z.x) > 0.41 || abs(z.y) > 0.31 ? vec3(0.34, 0.28, 0.24) : mix(vec3(0.42, 0.62, 0.72), vec3(0.95, 0.72, 0.42), step(z.y, 0.10 * sin(z.x * 9.0 + r * 40.0))); }
        else if (r < 0.80) { vec2 s = vec2(b.x / 0.062, (b.y - 0.08) / 0.34); if (abs(z.x) < 0.75 && s.y > 0.0 && s.y < 6.0) w = fract(s.y) > 0.88 ? vec3(0.55, 0.45, 0.36) : fract(s.y) > 0.62 + 0.24 * h21(floor(s) + id) ? vec3(0.36, 0.31, 0.27) : mix(vec3(0.72, 0.30, 0.20), vec3(0.34, 0.50, 0.56), h21(floor(s) + id + 3.0)) * (0.6 + 0.6 * h21(floor(s) + id)); }
        if (b.y < 0.0) w = vec3(0.50, 0.40, 0.32); else if (b.y > fh - 0.28) w = vec3(0.86);
        lamp *= mix(vec3(1.0), w, soft);
        vec2 l = q - eye * 1.7 - vec2((h21(id + 23.0) - 0.5) * a, fh - 1.02); if (r > 0.30) { lamp = mix(lamp, vec3(0.10, 0.08, 0.07), step(abs(l.x), 0.012) * step(0.0, l.y) * soft); lamp = mix(lamp, vec3(1.35, 1.12, 0.74), step(length(l * vec2(1.0, l.y > 0.0 ? 1.5 : 2.6)), 0.21)); }
      }
      #endif
      if (store && !side) { lamp = room * vec3(3.0, 2.8, 2.4); lit = step(0.2, h11(sd + 8.0)); tv = 0.0; }
      if (tall_) { lamp = stained(q, px, sd) * 2.4; lit = step(0.45, h11(sd + 2.0)); cur = 0.0; }
      glow += lamp * lit * uNight * box * in_ * gl * (1.0 - far) * mix(1.0, 0.62, cur) * mix(vec3(1.0), cloth * 1.9, cur * 0.6);
    }
  }
  if (uSnow > 0.05 && st > 0.5 && st < 13.5) { // snow lies on sills, bands and the tops of doors
    float s = on * (1.0 - far) * band(abs(fu), -1.0, a + (st < 1.5 ? 0.17 : 0.13), e) * band(fv, lo - 0.01, lo + 0.035 + 0.05 * vnoise(vec2(u * 3.0, iv + sd)), g);
    if ((mark & 4) != 0 && !side && lvw > 1.5 && iv > 0.5 && iv < lvw) s = max(s, band(fv, lo - 0.11, lo - 0.065, g));
    c = mix(c, vec3(0.80, 0.85, 0.92), s * smoothstep(0.05, 0.5, uSnow));
  }
  // Too small to draw: fall back to the average so far walls do not shimmer.
  float cov = blank ? 0.0 : (1.0 - skip) * ww * (hi - lo) / (cw * fh) * step(base, v) * step(v, base + lvw * fh);
  c = mix(c, mix(wall, mix(dark * 2.5, refl, fres * 0.8), cov), far);
  if (uNight > 0.0 && far > 0.0) { // at night some windows stay lit: single ones first, small groups far away, fewer and brighter than close up
    vec2 many = floor(vec2(iu, iv) / exp2(ceil(log2(max(px * 0.42, 1.0))))) + vec2(sd * 1.7, floor(L * 3.0));
    glow = mix(glow, warmth(h21(many + 5.1)) * cov * uNight * mix(uLitP * 0.5, 2.0 * step(1.0 - uLitP * 0.42, h21(many + 3.3)), 0.8), far);
  }
  // A flat half under the ground floor.
  if ((mark & 16) != 0 && !side && ground && b0 > 1.0 && !shopH) {
    float w = min(a, 0.62), k = band(fu, -w, w, e) * band(v, 0.18, b0 - 0.32, g) * (1.0 - far) * (blank || door && abs(du) < 1.9 ? 0.0 : 1.0);
    c = mix(c, mix(frameC, mix(dark, refl, fres * 0.6), band(abs(fu), 0.04, w - 0.05, e) * band(v, 0.23, b0 - 0.37, g)), k);
    glow += k * uNight * step(0.68, h21(id + 31.0)) * vec3(0.9, 0.58, 0.28) * 0.6 * band(abs(fu), 0.04, w - 0.05, e);
  }
  if (dock) { // a door that rolls up, with a number and a lamp, for trucks
    float w = min(cw * 0.5 - 0.45, 1.75), y1 = side ? 0.0 : 0.02, y2 = min(3.6, fh - 0.3), k = band(fu, -w, w, e) * band(v, y1 - 1.0, y2, g), r = h21(id + 41.0);
    vec3 dc = r < 0.35 ? vec3(0.30, 0.30, 0.28) : r < 0.55 ? vec3(0.05, 0.11, 0.09) : r < 0.75 ? vec3(0.05, 0.08, 0.15) : r < 0.9 ? vec3(0.17, 0.07, 0.05) : vec3(0.36, 0.33, 0.24);
    c = mix(c, vec3(0.20, 0.19, 0.17), band(fu, -w - 0.16, w + 0.16, e) * band(v, -9.0, y2 + 0.16, g));
    c = mix(c, dc * (1.0 - 0.3 * band(fract(v / 0.2), 0.0, 0.2, g / 0.2) * (1.0 - smoothstep(0.04, 0.12, px))) * (1.0 - 0.45 * band(v, y2 - 0.14, y2 + 0.1, g)), k);
    c = mix(c, vec3(0.40, 0.30, 0.03), band(abs(fu), w - 0.02, w + 0.16, e) * band(v, 0.0, 1.0, g));
    float num = digits(1.0 + mod(iu, 9.0), 1.0, vec2((fu + 0.22) / 0.44, (v - y2 + 1.15) / 0.7), g / 0.7); c = mix(c, vec3(0.62, 0.60, 0.54), num * k * (1.0 - far));
    vec2 z = vec2(fu, v - y2 - 0.42); glow += uNight * LAMP * (0.55 * exp(-dot(z, z) * 1.1) + 1.2 * band(abs(z.x), -1.0, 0.12, e) * band(z.y, -0.06, 0.06, g));
  }
  if (st > 6.5 && st < 7.5) { // piers between the big windows, and the name of the factory in worn paint
    if (kind != 0 && n > 1.5) c *= 1.0 + 0.08 * band(abs(fu), cw * 0.5 - 0.42, 99.0, e) - 0.22 * band(abs(fu), cw * 0.5 - 0.5, cw * 0.5 - 0.42, e);
    if (ent && !side && !bay && L > 13.0 && !shopH) {
      float sw = min(L * 0.62, 13.0), y0 = lvw > 1.5 ? base + fh - 0.04 : H - 0.62, sh = lvw > 1.5 ? min(sw * 0.125, 1.15) : 0.86; vec2 q = vec2((u - L * 0.5) / sw + 0.5, (v - y0) / sh + 0.5);
      float worn = 0.55 + 0.4 * smoothstep(0.2, 0.6, vnoise(vec2(u, v) * 2.1 + sd)), in_ = band(q.x, -0.02, 1.02, e / sw) * band(q.y, 0.0, 1.0, g / sh);
      c = mix(c, vec3(0.50, 0.46, 0.38), 0.85 * in_ * worn); c = mix(c, vec3(0.05, 0.05, 0.055), 0.9 * worn * letters(80.0 + mod(sd, 8.0), vec2(q.x, (q.y - 0.5) * sh / (sw * 0.125) + 0.5)));
    }
  }
  if (head == 5 && st > 1.5 && st < 5.5 && !bay && kind != 0) { // flats of the fifties and sixties: coolers in sleeves under the windows, darker brick between them, a stair behind glass blocks
    if (!side && fract(sd * 0.77) < 0.5) c = mix(c, c * vec3(0.66, 0.62, 0.62), band(abs(fu), a + 0.02, 99.0, e) * band(fv, lo, hi, g) * on * band(u, 0.9, L - 0.9, e));
    float slv = band(abs(fu - a * 0.35), -1.0, 0.34, e) * band(fv, lo - 0.58, lo - 0.16, g) * on * (1.0 - far) * step(0.35, fract(sd * 0.19));
    c = mix(c, vec3(0.30, 0.29, 0.26) * (1.0 - 0.45 * band(fract(fv / 0.06), 0.0, 0.4, g / 0.06) * (1.0 - smoothstep(0.02, 0.05, px))), slv);
    if (door) {
      float up = band(abs(du), -1.0, 0.98, e) * band(v, b0 + 3.75, H - 0.95, g); vec2 z = fract(vec2(du, v) / 0.24);
      c = mix(c, mix(vec3(0.16, 0.21, 0.20), refl, 0.25) * (0.7 + 0.3 * h21(floor(vec2(du, v) / 0.24))) * (1.0 - 0.4 * (1.0 - smoothstep(0.03, 0.12, px)) * (1.0 - band(z.x, 0.1, 0.94, e / 0.24) * band(z.y, 0.1, 0.94, g / 0.24))), up);
      glow += uNight * up * vec3(0.55, 0.50, 0.34) * 0.55;
      float st_ = band(abs(du), 1.5, min(3.3, max(1.6, L * 0.5 - 0.2)), e) * band(v, -9.0, b0 + 3.7, g) * (1.0 - box * step(iv, 0.5)); c = mix(c, ashlar(vec3(0.34, 0.31, 0.25), vec2(u, v) * vec2(1.0, 1.9), px, 0.8, sd), st_);
    }
  }
  if (engines && v < 5.4) { // red doors for the engines, and the name over them
    float m = max(1.0, floor((L - 1.0) / 4.7)), w = L / m, x = u - (floor(u / w) + 0.5) * w, k = band(x, -1.75, 1.75, e) * band(v, -1.0, 3.9, g); vec2 z = vec2(fract((x + 1.75) / 0.875), v / 0.65);
    c = mix(c, trim, band(x, -2.0, 2.0, e) * band(v, -9.0, 4.2, g));
    c = mix(c, vec3(0.26, 0.022, 0.018) * (1.0 - 0.35 * max(band(z.x, 0.0, 0.05, e / 0.875), band(fract(z.y), 0.0, 0.07, g / 0.65))), k);
    c = mix(c, mix(dark, refl, fres), k * band(z.x, 0.12, 0.93, e / 0.875) * band(fract(z.y), 0.15, 0.92, g / 0.65) * band(z.y, 3.0, 5.0, g / 0.65));
    float sw = min(L * 0.7, 6.0), ink = letters(92.0, vec2((u - L * 0.5) / sw + 0.5, (v - 4.75) / (sw * 0.125) + 0.5)); c = mix(c, vec3(0.06, 0.05, 0.045), ink);
    glow += uNight * LAMP * 0.4 * exp(-0.5 * (x * x + (v - 4.3) * (v - 4.3)));
  }
  if (hall) { // the block around the entrance: a wall of glass under the name of the store, or three arches with the name of the school over them
    vec2 q = vec2(u - L * 0.5, v), z = q - eye * 0.35;
    if (st < 8.5) {
      float w = L * 0.5 - 0.55, h = 3.1, k = band(q.x, -w, w, e) * band(q.y, -1.0, h, g), mu = band(fract((z.x + w) / 1.15), 0.045, 1.2, e / 1.15) * band(z.x, 0.06 - w, w - 0.06, e) * (1.0 - band(z.y, 2.3, 2.4, g)) * band(z.y, 0.08, h - 0.05, g);
      vec2 bk = q - eye * 3.2, gd = floor(bk / vec2(0.52, 0.46));
      vec3 room = vec3(0.26, 0.25, 0.22) * (0.5 + 0.2 * clamp(bk.y, 0.0, 3.0)); room = mix(room, pick(h21(gd + sd), vec3(0.24, 0.07, 0.04), vec3(0.05, 0.12, 0.16), vec3(0.30, 0.22, 0.09), vec3(0.20, 0.20, 0.18)), 0.65 * step(bk.y, 1.9) * step(0.3, h21(gd * 1.3 + sd))); room = mix(room, vec3(0.06, 0.055, 0.05), step(bk.y, 0.3));
      vec3 in_ = abs(z.x) > w ? col * 0.4 : z.y > h ? col * 0.3 : mix(vec3(0.05), mix(room * 0.6, refl, fres * 0.8 + 0.03), mu);
      c = mix(col * (0.95 + 0.08 * vnoise(q + sd)), in_, k); glow += uNight * k * mu * room * vec3(2.4, 2.3, 2.0);
      float sw = min(L - 0.8, 9.0), y = 0.5 * (h + H - 0.3), sh = min(sw * 0.125, (H - 0.6 - h)), ink = letters(lk.w, vec2(q.x / sw + 0.5, (v - y) / sh + 0.5));
      vec3 ic = dot(col, vec3(0.3, 0.6, 0.1)) < 0.22 ? vec3(0.74, 0.70, 0.60) : pick(h11(sd * 0.7), vec3(0.05), vec3(0.30, 0.03, 0.025), vec3(0.02, 0.06, 0.17), vec3(0.02, 0.10, 0.05));
      c = mix(c, ic, ink); glow += uNight * ink * max(ic, vec3(0.25)) * 1.4;
    } else {
      float s = L * 0.285, i = clamp(floor(q.x / s + 0.5), -1.0, 1.0), dx = q.x - i * s, zx = z.x - i * s, arch = 2.5 + sqrt(max(0.5 - dx * dx, 0.0)), r = 0.707;
      c = ashlar(trim, vec2(u, v), px, 0.0, sd);
      c *= 1.0 - 0.25 * band(length(vec2(dx, max(v - 2.5, 0.0))), r + 0.2, r + 0.26, e) * step(0.0, v);
      float k = band(dx, -r, r, e) * band(q.y, -1.0, arch, g), leaf = abs(zx) - 0.34, pn = band(leaf, -0.24, 0.24, e) * band(z.y, 0.9, 2.05, g);
      vec3 in_ = abs(zx) > r ? trim * 0.45 : mix(vec3(0.06, 0.03, 0.018), mix(dark, refl, fres), max(pn, band(abs(zx), 0.03, r - 0.05, e) * band(z.y, 2.3, 9.0, g)));
      c = mix(c, in_, k); glow += uNight * k * step(abs(zx), r) * max(pn, step(2.3, z.y)) * vec3(0.95, 0.68, 0.36) * 0.7;
      float sw = min(L - 0.9, 5.4), ink = letters(lk.w, vec2(q.x / sw + 0.5, (v - 3.95) / (sw * 0.125) + 0.5)); c *= 1.0 - 0.75 * ink; c *= 1.0 - 0.2 * max(band(v, 3.5, 3.56, g), band(v, 4.34, 4.4, g));
      float up = band(abs(dx), -1.0, 0.62, e) * band(v, 4.9, H - 1.0, g) * step(6.4, H), y = fract((v - 4.9) / 3.6); // tall windows over the doors
      vec3 pane = mix(dark, refl, fres * 0.9); pane = mix(frameC, pane, band(abs(zx), 0.03, 0.56, e) * band(fract(y * 3.0), 0.05, 1.2, g / 1.2)); pane = mix(pane, trim * 0.8, step(0.80, y));
      c = mix(c, pane, up); glow += uNight * up * step(y, 0.80) * step(1.0 - uLitP, h11(sd + i * 3.0)) * vec3(0.95, 0.72, 0.42) * 0.55;
      glow += uNight * LAMP * 0.35 * exp(-dot(vec2(abs(q.x) - s * 0.5, v - 3.0), vec2(abs(q.x) - s * 0.5, v - 3.0)) * 1.4);
    }
  }
  // Styles with their own patterns.
  if (st > 11.5 && st < 12.5) c = mix(c, vec3(0.10, 0.14, 0.17), (1.0 - far) * 0.5 * band(fv, hi, fh + 0.1, g));
  if (st > 10.5 && st < 11.5 && kind != 0) c = mix(c, col * 1.10, (1.0 - far) * band(fv, fh - 0.28, fh + 1.0, g));
  if (st > 13.5 && st < 14.5) { // a parking deck: one looks in under lamps, over the rows of cars
    float y = mod(v, 3.1), w = max(6.0, L / max(1.0, floor(L / 8.0))), x = mod(u, w), top_ = step(H - 1.5, v), way = ent && !side && ground && floor(u / w) == floor(0.5 * L / w) && v < 3.1 ? 1.0 : 0.0;
    float o = band(y, way > 0.5 ? -1.0 : 1.12, 2.72, pv) * step(v, H - 0.7) * band(x, 0.32, w - 0.32, pu) * (kind == 0 ? 0.0 : 1.0);
    vec2 k = vec2(u, y) - eye * 4.5; vec2 id2 = vec2(floor(k.x / 2.7), floor(v / 3.1)) + sd;
    vec3 in_ = mix(vec3(0.030, 0.030, 0.032), vec3(0.085, 0.083, 0.078), smoothstep(0.0, 2.6, k.y));
    float cx = (fract(k.x / 2.7) - 0.5) * 2.7, roof_ = 1.42 - 0.35 * smoothstep(0.45, 0.8, abs(cx)); vec3 pc = pick(h21(id2 + 2.0), vec3(0.35), vec3(0.05), vec3(0.16, 0.03, 0.03), vec3(0.05, 0.09, 0.15));
    in_ = mix(in_, pc * (k.y > 0.92 ? 0.25 : 0.6), step(k.y, roof_) * step(0.25, k.y) * step(abs(cx), 0.86) * step(0.3, h21(id2)) * (1.0 - way));
    float lampy = band(k.y, 2.55, 2.68, max(pv, 0.02)) * step(abs(fract(k.x / 5.4) - 0.5), 0.13);
    c = col * (0.95 + 0.08 * vnoise(vec2(u, v) * 0.5 + sd)) * (1.0 - 0.12 * band(y, 1.0, 1.08, g) * step(v, H - 0.7));
    c = mix(c, mix(in_, vec3(0.7), lampy * 0.7), o);
    glow += o * uNight * (vec3(0.55, 0.56, 0.52) * (0.16 + 0.25 * smoothstep(0.0, 2.8, k.y)) + lampy * vec3(1.0, 0.98, 0.9));
    if (way > 0.5) { float s = band(y, 2.38, 2.66, g) * band(x, 0.5, w - 0.5, e); c = mix(c, vec3(0.42, 0.30, 0.02), s); c = mix(c, vec3(0.02), s * word(30.0, vec2((x - w * 0.5) / 1.5 + 0.5, (y - 2.38) / 0.28))); glow += uNight * s * c * 1.4; }
  }
  if (st < 0.5 && (kind == 3 || kind == 2) && L > 3.2) { // garage door: panels, a row of small panes, a number and a lamp beside it
    float m = L > 9.0 ? floor(L / 5.4) : 1.0, w = L / m, x = u - (floor(u / w) + 0.5) * w, hw = min(w * 0.5 - 0.35, L > 5.2 ? 2.45 : 1.4), k = band(x, -hw, hw, e) * band(v, -1.0, 2.15, g);
    float y = v / 0.54, pn = max(band(fract(y), 0.0, 0.07, g / 0.54), 0.6 * band(fract((x + hw) / 0.62), 0.0, 0.05, e / 0.62)) * (1.0 - smoothstep(0.03, 0.12, px));
    vec3 dc = pick(h11(sd + 0.5), vec3(0.58, 0.55, 0.47), vec3(0.36, 0.31, 0.24), vec3(0.13, 0.085, 0.06), vec3(0.62, 0.61, 0.57));
    dc *= 1.0 - 0.32 * pn;
    if (h11(sd * 1.3) > 0.6) dc = mix(dc, vec3(0.05, 0.06, 0.07), band(fract(y), 0.25, 0.8, g / 0.54) * band(fract((x + hw) / 0.62), 0.18, 0.88, e / 0.62) * band(y, 3.0, 4.0, g / 0.54));
    c = mix(c, vec3(0.42, 0.40, 0.36), band(x, -hw - 0.12, hw + 0.12, e) * band(v, -1.0, 2.29, g));
    c = mix(c, dc * (1.0 - 0.45 * band(v, 2.0, 2.16, g)), k);
    if (lk.z + lk.w > 0.5 && H > 2.7) { // the number of the house it belongs to
      float num = lk.z + 256.0 * lk.w, len = num > 999.5 ? 4.0 : num > 99.5 ? 3.0 : num > 9.5 ? 2.0 : 1.0; vec2 q = vec2(x, v - 2.485);
      c = mix(c, vec3(0.03), band(abs(q.x), -1.0, 0.25, e) * band(q.y, -0.10, 0.10, g)); c = mix(c, vec3(0.72, 0.70, 0.64), digits(num, len, vec2(q.x / (len * 0.078) + 0.5, q.y / 0.14 + 0.5), g / 0.14));
    }
    vec2 z = vec2(x - hw - 0.28, v - 1.95); c = mix(c, vec3(0.05), band(z.x, -0.07, 0.07, e) * band(z.y, -0.1, 0.1, g));
    glow += uNight * LAMP * step(0.45, h11(sd * 2.1)) * (0.5 * exp(-dot(z, z) * 1.6) + 1.2 * band(z.x, -0.07, 0.07, e) * band(z.y, -0.1, 0.1, g));
  }
  if (kind == 0 && ground && lk.w > 0.5 && lk.w < 253.5) { // a picture as big as the wall
    vec2 z = vec2(L - 1.0, min(H - 1.2, 10.5)); float k = band(u, 0.5, L - 0.5, e) * band(v, 0.4, 0.4 + z.y, g);
    if (k > 0.0) c = mix(c, mural(vec2(u - 0.5, v - 0.4), z, lk.w, px) * clamp(dot(wall, vec3(0.333)) / max(dot(col, vec3(0.333)), 0.01), 0.6, 1.2) * (0.92 + 0.12 * vnoise(vec2(u, v) * 0.6 + sd)), 0.95 * k);
  } else if (kind == 0 && ground && lk.w > 253.5) { // a plain side, with what collects on such walls
    if (lk.w > 254.5 && H > 6.0) { // the outline of a house that once stood against it, in old mortar
      float w0 = 2.9 + 1.0 * fract(sd * 0.13), x = abs(u - L * (0.3 + 0.4 * fract(sd * 0.29))), y1 = min(H - 3.4, 3.4 + 3.4 * fract(sd * 0.61)) + (fract(sd * 0.83) < 0.6 ? max(w0 - x, 0.0) * 0.72 : 0.0), k = band(x, -9.0, w0, e) * band(v, -9.0, y1, g);
      c = mix(c, vec3(0.27, 0.245, 0.21) * (0.80 + 0.36 * vnoise(vec2(u, v) * 0.8 + sd)), k * (0.35 + 0.35 * smoothstep(0.3, 0.6, vnoise(vec2(u * 0.9, v * 0.6) + sd * 1.3))));
      c *= 1.0 - 0.30 * k * (1.0 - band(x, -9.0, w0 - 0.13, e) * band(v, -9.0, y1 - 0.15, g));
    }
    vec2 z = vec2(u / 2.7, v / 1.25), f = fract(z); float r = h21(floor(z) + sd), near = 1.0 - far; // paint over what somebody has sprayed there
    c = mix(c, mix(c, r < 0.5 ? vec3(0.17, 0.10, 0.07) : r < 0.75 ? vec3(0.30, 0.27, 0.23) : vec3(0.15, 0.15, 0.14), 0.62), step(v, 2.5) * step(0.66, fract(r * 13.0)) * band(f.x, 0.10, 0.72 + 0.2 * fract(r * 7.0), e / 2.7) * band(f.y, 0.12, 0.86, g / 1.25));
    float w = L / max(1.0, floor(L / 4.3)), i = floor(u / w), x = u - (i + 0.5) * w; r = h21(vec2(i * 3.1, sd));
    c = mix(c, metal * 1.2 + 0.012, near * band(x, w * 0.5 - 0.56, w * 0.5 - 0.44, e) * band(v, 0.25, H - 0.3, g) * step(0.55, fract(r * 9.0))); // a pipe from the roof
    if (r < 0.34) { // a window of glass blocks, high enough that nobody looks in
      float y = v - 2.35, k = band(x, -0.62, 0.62, e) * band(y, 0.0, 0.62, g); vec2 b = fract(vec2(x + 0.62, y) / 0.207);
      c = mix(c, trim, near * band(x, -0.72, 0.72, e) * band(y, -0.14, 0.0, g)); c = mix(c, mix(vec3(0.15, 0.20, 0.19), skyAt(reflect(-V, N)), 0.22) * (0.7 + 0.5 * h21(floor(vec2(x + 0.62, y) / 0.207) + sd)) * mix(1.0, band(b.x, 0.1, 1.2, e / 0.207) * band(b.y, 0.1, 1.2, g / 0.207) * 0.5 + 0.5, 1.0 - smoothstep(0.03, 0.1, px)), k);
      glow += uNight * k * step(0.5, fract(r * 23.0)) * vec3(0.62, 0.52, 0.32) * 0.6;
    } else if (r < 0.52) { // a door of steel under a lamp
      float y = v - 2.7; vec3 dc = fract(r * 31.0) < 0.4 ? vec3(0.12, 0.05, 0.035) : fract(r * 31.0) < 0.7 ? vec3(0.16, 0.16, 0.15) : vec3(0.05, 0.08, 0.075);
      c = mix(c, dc * 0.55, band(x, -0.60, 0.60, e) * band(v, -9.0, 2.24, g)); c = mix(c, dc, band(x, -0.50, 0.50, e) * band(v, 0.05, 2.16, g)); c = mix(c, vec3(0.40), near * band(x, 0.33, 0.43, e) * band(v, 0.95, 1.07, g));
      c = mix(c, vec3(0.05), near * band(x, -0.16, 0.16, e) * band(y, -0.09, 0.11, g)); glow += uNight * LAMP * (0.65 * exp(-(x * x + min(y, 0.0) * min(y, 0.0) * 0.35 + max(y, 0.0) * 6.0)) + 1.2 * band(x, -0.14, 0.14, e) * band(y, -0.08, 0.02, g));
    } else if (r < 0.66) { // the outlet of a kitchen, with its trail
      float y = v - 2.9, k = band(x, -0.36, 0.36, e) * band(y, 0.0, 0.52, g); c *= 1.0 - 0.35 * band(x, -0.3, 0.3, 0.25) * smoothstep(1.6, 0.0, -y) * step(y, 0.0);
      c = mix(c, vec3(0.36, 0.36, 0.34) * (1.0 - 0.45 * band(fract(y / 0.104), 0.0, 0.4, g / 0.104)), k);
    } else if (r < 0.82) { // meters with their pipe
      float a3 = 3.0 + floor(fract(r * 41.0) * 3.0), q = x / 0.38 + a3 * 0.5, k = band(q, 0.0, a3, e / 0.38) * band(fract(q), 0.12, 0.88, e / 0.38) * band(v, 1.15, 1.62, g);
      c = mix(c, vec3(0.30, 0.31, 0.31), near * max(max(k, band(x, -0.19 * a3 + 0.08, 0.19 * a3 - 0.08, e) * band(v, 1.72, 1.80, g)), band(x, -0.04, 0.04, e) * band(v, 1.8, H - 0.4, g)));
      c = mix(c, vec3(0.62, 0.64, 0.62), near * k * step(length(vec2((fract(q) - 0.5) * 0.38, v - 1.45)), 0.085));
    }
  }
  if (st > 7.5 && st < 8.5 && side && kind != 0 && ground && !hall) { // the sides of a big store: pipes from the roof, doors of steel under a lamp
    float m = max(1.0, floor(store ? (L - 0.35) / 9.0 : L / 6.5)), w = L / m, i = floor(u / w), x = u - (i + 0.5) * w, r = h21(vec2(i * 1.7, sd)), y = v - 2.75;
    c = mix(c, metal * 1.3 + 0.01, band(abs(x), w * 0.5 - 0.62, w * 0.5 - 0.50, e) * band(v, 0.25, H - 0.75, g) * step(0.0, x));
    if (r < 0.45 && w > 4.0) {
      vec3 dc = r < 0.15 ? vec3(0.20, 0.20, 0.19) : r < 0.3 ? vec3(0.13, 0.055, 0.04) : wall * 0.7;
      c = mix(c, dc * 0.6, band(x, -0.62, 0.62, e) * band(v, -9.0, 2.26, g)); c = mix(c, dc * (1.0 - 0.2 * band(v, 1.9, 2.2, g)), band(x, -0.52, 0.52, e) * band(v, 0.06, 2.18, g)); c = mix(c, vec3(0.42), band(x, 0.34, 0.44, e) * band(v, 0.95, 1.08, g));
      c = mix(c, vec3(0.06), band(x, -0.18, 0.18, e) * band(y, -0.10, 0.12, g)); glow += uNight * LAMP * (0.7 * exp(-(x * x + min(y, 0.0) * min(y, 0.0) * 0.35 + max(y, 0.0) * 6.0)) + 1.2 * band(x, -0.16, 0.16, e) * band(y, -0.08, 0.02, g));
    }
  }
  if ((mark & 64) != 0 && side && ground && L > 8.0 && H > 6.5 && (lk.w < 0.5 || lk.w > 253.5)) { // an old advertisement, painted on the brick and mostly gone
    float w = min(L * 0.6, 11.0), h = w * 0.19; vec2 q = vec2((u - L * 0.5) / w + 0.5, (v - (H - 1.0 - h * 2.2)) / h);
    float fade = (0.35 + 0.65 * smoothstep(0.25, 0.7, vnoise(vec2(u, v) * 1.7 + sd))) * (1.0 - box) * band(q.x, -0.03, 1.03, e / w);
    float k = 60.0 + mod(sd, 4.0);
    c = mix(c, vec3(0.055, 0.06, 0.07), 0.55 * fade * band(q.y, -0.25, 2.1, g / h));
    c = mix(c, vec3(0.55, 0.50, 0.40), 0.75 * fade * max(letters(k, vec2(q.x, (q.y - 0.85) / 1.1)), letters(56.0 + mod(floor(sd / 4.0), 4.0), vec2(q.x * 1.25 - 0.125, (q.y + 0.05) / 0.75))));
  }
  if (shop && v < 4.2) { // shopfront: pillars, a low wall, tall panes, a row of small ones, the sign, a ledge. The door stands back.
    float m = max(1.0, floor(L / 6.5)), sw = L / m, iS = floor(u / sw), us = u - iS * sw, wide = sw - 0.6;
    vec2 q = vec2(iS + sd, floor(L));
    float r1 = h21(q), r2 = h21(q + 2.0), r3 = h21(q + 6.0), empty_ = step(0.94, h21(q + 9.0));
    vec3 paintC = r2 < 0.35 ? vec3(0.018, 0.02, 0.02) : r2 < 0.5 ? vec3(0.02, 0.05, 0.035) : r2 < 0.62 ? vec3(0.09, 0.02, 0.018) : r2 < 0.72 ? vec3(0.02, 0.035, 0.08) : r2 < 0.86 ? trim * 0.9 : vec3(0.10, 0.055, 0.03);
    vec3 sign = pick(r1, vec3(0.022, 0.024, 0.024), vec3(0.15, 0.025, 0.02), vec3(0.02, 0.065, 0.045), vec3(0.03, 0.05, 0.11)); if (r3 > 0.72) sign = vec3(0.52, 0.47, 0.36);
    float dm = r3 < 0.5 || L < 2.8 ? 0.5 : r3 < 0.75 ? 0.2 : 0.8, dx = us - 0.3 - wide * dm, deep = band(dx, -0.62, 0.62, e);
    // Panes and the room behind them: a floor, a back wall and what stands on the shelves, all further back than the glass.
    vec2 z = vec2(us, v) - eye * 0.10;
    float pw = wide / max(2.0, floor(wide / 1.7)), mu = band(fract((z.x - 0.3) / pw), 0.0, 0.05 / pw, e / pw);
    float ins = band(us, 0.3, sw - 0.3, e), low = 0.52, gl = band(z.x, 0.34, sw - 0.34, e) * band(z.y, low, 2.52, g) * (1.0 - mu), tr = band(z.x, 0.34, sw - 0.34, e) * band(z.y, 2.64, 3.05, g) * (1.0 - band(fract((z.x - 0.3) / pw * 3.0), 0.0, 0.1, e / pw * 3.0));
    float name = iS < 0.5 ? lk.w : mod(lk.w + iS * 7.0 + floor(r1 * 5.0) * 2.0, 56.0); int sells = int(floor(name * 0.5)) + 1;
    vec4 in4 = empty_ > 0.5 ? vec4(vec3(0.30, 0.27, 0.22) * (0.9 + 0.2 * vnoise(vec2(us * 3.0, v))), 0.0) : shopRoom(vec2(us, v - 0.05), eye, sells, r1 + 0.13 * r2, px); vec3 room = in4.rgb;
    vec3 pier = shopH && st > 2.5 && st < 3.5 ? wall : r2 > 0.72 && r2 < 0.86 ? trim * (0.92 + 0.1 * vnoise(vec2(u, v) * 2.0)) : wall;
    vec3 f = mix(paintC, paintC * 1.5 + 0.01, band(us, 0.38, sw - 0.38, e) * band(v, 0.1, low - 0.1, g));
    f = mix(f, mix(room * 0.55, refl, fres * 0.8 + 0.03), max(gl, tr));
    // The door: a recess one can look into, with the door at its back.
    vec2 r = vec2(dx, v) - eye * 0.75;
    vec3 rec = r.x < -0.62 || r.x > 0.62 ? mix(paintC * 0.6, room * 0.4, band(v, low, 2.5, g)) : r.y > 2.6 ? paintC * 0.3 : r.y < 0.0 ? vec3(0.14, 0.13, 0.12) : mix(paintC * 0.9, mix(room * 0.5, refl, fres * 0.5), band(r.x, -0.36, 0.36, e) * max(band(r.y, 0.28, 2.02, g), band(r.y, 2.16, 2.5, g)));
    float dk = deep * band(v, -1.0, 2.56, g); f = mix(f, rec, dk);
    c = mix(pier, f, ins * band(v, -9.0, 3.1, g));
    float sg = band(us, 0.22, sw - 0.22, e) * band(v, 3.16, 3.88, g), sw2 = min(wide * 0.92, 4.6);
    float ink = letters(name, vec2((us - sw * 0.5) / sw2 + 0.5, (v - 3.52) / (sw2 * 0.125) + 0.5)) * (1.0 - empty_);
    vec3 inkC = r3 > 0.72 ? vec3(0.03, 0.03, 0.035) : r2 < 0.5 ? vec3(0.72, 0.66, 0.52) : vec3(0.62, 0.42, 0.13);
    c = mix(c, mix(sign, inkC, ink) * (1.0 - 0.35 * band(v, 3.80, 3.9, g)), sg);
    c = mix(c, trim, band(v, 3.94, 4.14, g)); c *= 1.0 - 0.35 * band(v, 3.86, 3.94, g);
    float open = step(h21(q + 4.0), 0.74) * (1.0 - empty_);
    bool cosy = sells < 6 || sells == 27; vec3 lamp = cosy ? vec3(1.0, 0.68, 0.36) : mix(vec3(1.0, 0.82, 0.56), vec3(1.0, 0.95, 0.86), step(0.5, h21(q + 5.0)));
    float seen = gl * (1.0 - dk) + tr + 0.7 * dk * step(abs(r.x), 0.36) * band(r.y, 0.28, 2.5, g);
    glow += uNight * ins * seen * (lamp * room * (sells == 1 ? 1.1 : cosy ? 1.5 : 2.5) * mix(0.07, 1.0, open) + in4.w * lamp * 0.8 * open) + (1.0 - uNight) * ins * seen * in4.w * room * 0.25;
    glow += uNight * sg * open * (r3 > 0.72 ? sign * 0.8 * (1.0 - 0.96 * ink) : inkC * ink * 1.5 + sign * 0.5);
    if (h21(q + 11.0) < 0.55 && empty_ < 0.5) { // a tube of light in the window that says OPEN
      vec2 z = (vec2(us, v) - eye * 0.14 - vec2(0.3 + wide * (dm < 0.5 ? 0.78 : 0.22), 2.02)) / vec2(0.62, 0.27); float a1 = word(31.0, z / vec2(0.86, 0.72) + 0.5), ring = band(max(abs(z.x), abs(z.y)), 0.43, 0.50, e / 0.4) * ins * (1.0 - dk);
      glow += open * mix(0.35, 1.0, uNight) * (vec3(1.0, 0.10, 0.05) * a1 * ins * (1.0 - dk) * 1.5 + vec3(0.12, 0.32, 1.0) * ring);
    }
  }
  if (door) { // stone or wood around it, set back, with a pane over it. Big houses have two leaves and more stone.
    float w = big ? 1.0 : 0.56, th = big ? 2.9 : 2.62, dy = v - b0; vec2 q = vec2(du, dy) - eye * vec2(0.28);
    float r = h11(sd * 3.7 + 9.0), k = band(du, -w, w, e) * band(dy, 0.0, th, g);
    vec3 dc = r < 0.24 ? vec3(0.10, 0.045, 0.02) : r < 0.44 ? vec3(0.018, 0.02, 0.022) : r < 0.60 ? vec3(0.17, 0.02, 0.016) : r < 0.74 ? vec3(0.015, 0.05, 0.035) : r < 0.88 ? vec3(0.02, 0.04, 0.085) : vec3(0.20, 0.11, 0.05);
    vec3 sur = st < 1.5 ? trim : head == 5 ? metal : trim;
    float s = band(du, -w - 0.2, w + 0.2, e) * band(dy, -0.1, th + 0.2, g); if (head == 4 || head == 7 || st > 2.5 && st < 3.5) s = max(s, band(du, -w - 0.32, w + 0.32, e) * band(dy, th + 0.1, th + 0.38, g));
    if (big) { s = max(s, band(du, -w - 0.55, w + 0.55, e) * band(dy, -0.1, th + 0.8, g)); if (st > 11.5) { sur = metal * 0.7; dc = vec3(0.02); } }
    c = mix(c, sur * (1.0 - 0.25 * band(dy, th + 0.02, th + 0.1, g)) * (big ? 1.0 - 0.28 * max(band(abs(du), w + 0.24, w + 0.29, e), band(dy, th + 0.42, th + 0.48, g)) : 1.0), s);
    float side_ = clamp((abs(q.x) - w) / max(abs(eye.x) * 0.28, 0.01), 0.0, 1.0);
    vec3 b = abs(q.x) > w ? sur * mix(0.34, 0.72, side_) : q.y > th ? sur * 0.3 : q.y < 0.0 ? vec3(0.30, 0.28, 0.25) : frameC;
    float x = big ? abs(q.x) - 0.5 : q.x;
    b = mix(b, dc * (1.0 - 0.35 * band(abs(abs(x) - 0.24), 0.13, 0.15, 0.01) * band(q.y, 0.2, 0.95, g)), band(x, -0.47, 0.47, e) * band(q.y, 0.0, big ? 2.25 : 2.08, g));
    float pn = big ? max(band(x, -0.33, 0.33, e) * band(q.y, 0.42, 2.08, g), band(q.x, -0.95, 0.95, e) * band(q.y, 2.36, 2.8, g)) : max(band(x, -0.3, 0.3, e) * band(q.y, 1.08, 1.88, g), band(x, -0.47, 0.47, e) * band(q.y, 2.18, 2.54, g));
    b = mix(b, mix(dark, refl, fres), pn);
    b = mix(b, vec3(0.45, 0.32, 0.12), band(big ? -x : x, 0.36, 0.42, e) * band(q.y, 0.95, 1.12, g));
    c = mix(c, b, k * (1.0 - far));
    vec2 z = vec2(abs(du) - w - 0.36, dy - 2.05); float lantern = big ? band(z.x, -0.07, 0.07, e) * band(z.y, -0.16, 0.16, g) : 0.0;
    c = mix(c, vec3(0.03), lantern);
    glow += uNight * (LAMP * (big ? 0.55 * exp(-dot(z, z) * 2.2) + 1.3 * lantern : 0.34 * exp(-(du * du * 2.0 + (dy - 2.45) * (dy - 2.45) * 1.2))) + pn * k * vec3(0.95, 0.62, 0.3) * (big ? 0.8 : 0.55 * step(0.3, h11(sd * 5.1))));
  }
  if (tall_ && door) { // the front of a church: stone around the door, a round window or a tall one over it, a name in the stone
    float room = band_ == 0 ? H + 0.13 * L : H - 1.0, y0 = b0 + (gothic ? 4.75 : 3.7), R = min(min(L * 0.17, 2.2), (room - y0 - 1.0) * 0.5), w = min(1.75, L * 0.3), arch = b0 + 2.75 + (gothic ? 1.549 * w - w * 1.549 + sqrt(max(2.89 * w * w - (abs(du) + 0.7 * w) * (abs(du) + 0.7 * w), 0.0)) : sqrt(max(w * w - du * du, 0.0)));
    float st1 = band(abs(du), -1.0, w, e) * band(v, b0 - 0.1, min(arch, y0 + 1.0), g) * (1.0 - band(abs(du), -1.0, 1.02, e) * band(v, b0, b0 + 2.9, g));
    if (R > 0.75) {
      vec2 z = vec2(du, v - y0 - 1.0 - R); float d = length(z), an = atan(z.y, z.x);
      if (fract(sd * 0.71) < 0.6 || gothic) { // a rose
        float hub = band(d, -1.0, R * 0.26, g), leaf = band(d, R * 0.34, R * 0.84, g) * step(0.12, abs(sin(an * 4.0))), rim = band(d, -1.0, R + 0.2, g);
        vec3 gl2 = mix(stained(z * 0.8, px, sd) * 0.45, refl, fres * 0.5); c = mix(c, trim, rim); c = mix(c, gl2, max(hub, leaf)); glow += uNight * max(hub, leaf) * stained(z * 0.8, px, sd) * 2.4 * step(0.45, h11(sd + 2.0));
      } else { // three tall ones
        float hh = 2.0 * R, i3 = clamp(floor(z.x / 1.25 + 0.5), -1.0, 1.0), x3 = z.x - i3 * 1.25, top3 = hh * (i3 == 0.0 ? 0.5 : 0.36), k3 = band(x3, -0.42, 0.42, e) * band(z.y, -hh * 0.5, top3 + sqrt(max(0.18 - x3 * x3, 0.0)) - 0.42, g);
        c = mix(c, trim, band(x3, -0.58, 0.58, e) * band(z.y, -hh * 0.5 - 0.16, top3 + 0.16, g)); c = mix(c, mix(stained(z, px, sd) * 0.45, refl, fres * 0.5), k3); glow += uNight * k3 * stained(z, px, sd) * 2.4 * step(0.45, h11(sd + 2.0));
      }
    }
    c = mix(c, ashlar(trim, vec2(du, v), px, 0.3, sd) * (1.0 - 0.35 * band(abs(du), 1.02, 1.12, e)), st1);
  }
  #ifndef LITE
  float ivy = st > 1.5 && st < 5.5 && kind != 0 && fract(sd * 0.391) < (side ? 0.10 : 0.035) ? 1.0 : 0.0;
  if (ivy > 0.5) { // creeper that has climbed a wall, thick at the foot and in fingers above. In winter only the stems are left
    float reach = (0.35 + 0.65 * fract(sd * 0.77)) * H, m = smoothstep(0.38, 0.56, vnoise(vec2(u * 0.55, v * 0.16) + sd) + 0.30 * vnoise(vec2(u, v) * 1.7) - 0.42 * smoothstep(reach * 0.25, reach, v)) * (1.0 - box * 0.92) * (door ? smoothstep(0.7, 1.4, abs(du)) : 1.0);
    float l = vnoise(vec2(u, v) * 5.5 + sd), l2 = vnoise(vec2(u, v) * 17.0); vec3 leaf = mix(vec3(0.045, 0.105, 0.028), vec3(0.11, 0.19, 0.05), l) * uLeafTint * (0.65 + 0.6 * l2 * (1.0 - smoothstep(0.03, 0.12, px)));
    c = mix(c, mix(c * mix(1.0, 0.72, step(0.55, l2)), leaf, smoothstep(0.2, 0.7, uLeaf + (l - 0.5) * 0.6)), m * (1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.5, uLeaf))));
  }
  #endif
  if (uFest > 0.5 && uFest < 1.5 && door && !big && h11(sd * 2.3 + 6.0) < 0.42) { // before Halloween: a pumpkin or two beside the door, with a light in it at night
    for (int i = 0; i < 2; i++) {
      if (i == 1 && h11(sd * 1.1) < 0.5) break;
      float s = i == 0 ? 0.17 : 0.12; vec2 z = vec2(du - (h11(sd) < 0.5 ? 1.0 : -1.0) * (i == 0 ? 0.76 : -0.80), v - b0 - s * 0.92) / s; float d = length(z * vec2(0.88, 1.0)), k = band(d, -1.0, 1.0, g / s) * (1.0 - far);
      float cut = max(step(abs(abs(z.x) - 0.36) * 1.5 + max(0.12 - z.y, (z.y - 0.12) * 0.9), 0.24), step(abs(z.y + 0.36 - 0.30 * z.x * z.x), 0.10 + 0.05 * step(0.5, fract(z.x * 2.6))) * step(abs(z.x), 0.55));
      c = mix(c, mix(vec3(0.55, 0.17, 0.02) * (0.78 + 0.22 * cos(z.x * 11.0)) * (0.75 + 0.35 * z.y), vec3(0.06, 0.025, 0.01), cut), k); c = mix(c, vec3(0.06, 0.09, 0.02), band(abs(z.x), -1.0, 0.12, e / s) * band(z.y, 0.9, 1.2, g / s) * (1.0 - far));
      glow += k * cut * vec3(1.0, 0.55, 0.12) * uNight * 1.5; glow += (1.0 - k) * uNight * vec3(0.30, 0.13, 0.03) * exp(-d * d * 0.35) * 0.6;
    }
  }
  if (uFest > 1.5 && st > 0.5 && st < 6.5 && !side && !shop) { // around Christmas: wreaths on doors, and on some houses strings of lights
    if (door && !big && h11(sd * 1.9 + 4.0) < 0.5) { vec2 z = vec2(du, v - b0 - 1.52); float d = length(z), k = band(d, 0.10, 0.215, g) * (1.0 - far); c = mix(c, vec3(0.02, 0.075, 0.025) * (0.6 + 0.8 * vnoise(z * 40.0)), k); c = mix(c, vec3(0.30, 0.015, 0.015), band(abs(z.x), -1.0, 0.07, e) * band(z.y, -0.20, -0.09, g) * (1.0 - far)); }
    #ifndef LITE
    float r = h11(sd * 2.7 + 1.0);
    if (r < 0.30) {
      float along = 9.0, off = 9.0; // the nearest string: around windows, or under the edge of the roof
      if (r < 0.17 && on > 0.5 && iv < 1.5) { vec2 z = vec2(abs(fu) - a - 0.07, max(lo - fv, fv - hi - 0.09)); off = max(z.x, z.y); along = z.x > z.y ? fv : fu; }
      else if (r >= 0.10 && band_ != 0) { off = v - H + 0.16 + 0.05 * abs(sin(u * 2.2)); along = u; }
      float dots = 1.0 - smoothstep(0.02, 0.06, px), k = abs(off), cell = floor(along / 0.24), t_ = (fract(along / 0.24) - 0.5) * 0.24, d2 = t_ * t_ + off * off;
      vec3 hue = fract(sd * 0.37) < 0.6 ? vec3(1.0, 0.72, 0.36) : pick(h11(cell + sd), vec3(1.0, 0.10, 0.06), vec3(0.10, 0.85, 0.20), vec3(0.12, 0.35, 1.0), vec3(1.0, 0.62, 0.10));
      float tw = 0.75 + 0.25 * sin(uTime * 1.7 + cell * 2.4);
      glow += max(uNight, 0.12) * hue * tw * mix(0.30 * step(k, max(0.05, g)), 1.5 * exp(-d2 * 2600.0) + 0.20 * exp(-d2 * 160.0), dots) * step(k, 0.4);
    }
    #endif
  }
  // Contact shade at the foot of the wall and under the edge of the roof.
  if (ground) c *= mix(0.72, 1.0, smoothstep(-0.2, 1.5, v));
  if (!side && st > 1.5 && st < 10.5) c *= 1.0 - 0.18 * band(v, H - 1.35, H - 0.72, max(pv, 0.3));
  col = c;
}
`;

/** Land outside the map: a made-up street grid so the horizon is not blank. */
export const SPRAWL = /* glsl */ `
vec3 sprawl(vec2 w, float px) {
  vec2 b = w / vec2(101.0, 201.0), f = fract(b);
  float street = max(band(f.x, 0.0, 0.10, px / 101.0), band(f.y, 0.0, 0.05, px / 201.0));
  vec2 c = floor(w / vec2(9.0, 30.0));
  float r = h21(c), block = h21(floor(b));
  vec3 lot = r < 0.32 ? vec3(0.20, 0.30, 0.11) : r < 0.55 ? vec3(0.44, 0.41, 0.37) : r < 0.75 ? vec3(0.30, 0.19, 0.14) : r < 0.88 ? vec3(0.55, 0.53, 0.50) : vec3(0.16, 0.25, 0.10);
  vec3 avg = mix(vec3(0.30, 0.31, 0.22), vec3(0.24, 0.30, 0.15), step(0.8, block));
  lot = mix(lot, avg, max(smoothstep(4.0, 16.0, px), step(0.93, block)));
  return mix(lot, vec3(0.22, 0.22, 0.24), street * 0.7) * (0.9 + 0.2 * vnoise(w * 0.004));
}
`;

/** Ground patterns by class. */
export const GROUND = /* glsl */ `
void groundDetail(inout vec3 c, int k, vec2 w, float px, inout float hold) {
  float n1 = vnoise(w * 0.08), n2 = vnoise(w * 0.6), fine = 1.0 - smoothstep(0.02, 0.10, px), mid = 1.0 - smoothstep(0.1, 0.45, px);
  hold = 1.0;
  if (k == 1 || k == 2 || k == 4 || k == 5) {
    c *= 0.93 + 0.08 * n1 + 0.06 * n2 + fine * 0.10 * (h21(floor(w * 22.0)) - 0.5);
    float crack = abs(vnoise(w * 0.33 + 40.0) - 0.5);
    c *= 1.0 - 0.13 * mid * (1.0 - smoothstep(0.0, 0.012 + px * 0.2, crack));
    hold = k == 5 ? 0.92 : 0.72;
  } else if (k == 3) { c *= 0.9 + 0.14 * n2 + fine * 0.1 * (h21(floor(w * 16.0)) - 0.5); hold = 0.85; }
  else if (k == 6 || k == 7 || k == 25 || k == 33 || k == 43) {
    float s = k == 7 ? 1.0 : 1.55;
    vec2 q = w / s, f = abs(fract(q) - 0.5);
    float ln = max(f.x, f.y);
    c *= 0.96 + 0.06 * n2 + mid * 0.07 * (h21(floor(q)) - 0.5);
    c *= 1.0 - 0.16 * (1.0 - smoothstep(0.05, 0.25, px)) * smoothstep(0.5 - 0.016 / s - px / s, 0.5 - px * 0.3 / s, ln);
    hold = 0.86;
  } else if (k >= 11 && k <= 15 || k == 24) {
    float g = vnoise(w * 2.3), b = vnoise(w * vec2(13.0, 11.0));
    c *= 0.86 + 0.16 * n1 + 0.10 * n2 + 0.08 * mid * g + 0.16 * fine * b;
    c = mix(c, c * vec3(1.10, 0.98, 0.72), 0.35 * smoothstep(0.55, 0.85, n1));
    if (k == 15) c = mix(c, vec3(0.75, 0.32, 0.42), mid * step(0.72, h21(floor(w * 3.0))));
  } else if (k == 19) { c *= 0.94 + 0.05 * n2 + 0.08 * step(0.5, fract(w.x / 11.0)) + 0.10 * fine * vnoise(w * 12.0); }
  else if (k == 16 || k == 34) { c *= 0.93 + 0.08 * n1 + 0.05 * mid * sin(w.y * 3.0 + n2 * 9.0) + 0.08 * fine * h21(floor(w * 30.0)); }
  else if (k == 17) { vec2 q = floor(w / 1.3); c *= 0.78 + 0.34 * h21(q) + 0.1 * n2; }
  else if (k == 18 || k == 37) {
    float r = floor(w.y / 0.24);
    c *= 0.90 + mid * 0.16 * (h21(vec2(r, floor(w.x / 2.4 + r * 0.37))) - 0.5) + 0.08 * n2;
    c *= 1.0 - 0.28 * (1.0 - smoothstep(0.03, 0.12, px)) * band(fract(w.y / 0.24), 0.0, 0.1, px / 0.24);
  } else if (k == 23) { c *= 0.75 + 0.4 * mix(0.5, h21(floor(w * 9.0)), mid) + 0.1 * n2; }
  else if (k == 8 || k == 9 || k == 22) { c *= 0.92 + 0.10 * n2 + 0.10 * fine * (h21(floor(w * 20.0)) - 0.5); hold = 0.85; }
  else if (k == 10) { // a tread every 16 cm of height, across the slope whichever way it runs
    float e = fwidth(vWP.y) / 0.16;
    c *= 1.0 - 0.24 * (1.0 - smoothstep(0.98, 0.995, vWN.y)) * (1.0 - smoothstep(0.3, 0.9, e)) * band(fract(vWP.y / 0.16), 0.0, 0.25, e);
  }
  else if (k == 30 || k == 31 || k == 38) { c *= 0.92 + 0.10 * n2 - 0.12 * mid * step(0.8, vnoise(w * 5.0)); hold = 0.72; }
  else if (k == 21) { c *= 0.95 + 0.06 * n2; }
}
`;

/** Patterns for hand-built models, by the alpha code of the vertex colour. `p` and `m` are position and normal in the model's own frame. */
export const SURFACE = /* glsl */ `
void surface(inout vec3 c, inout vec3 glow, int k, vec3 p, vec3 m, vec3 n, vec3 V, float px, inout float hold) {
  bool flat_ = abs(m.y) > 0.7;
  vec2 t = normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0));
  vec2 q = flat_ ? p.xz : vec2(dot(p.xz, t), p.y);
  float near = 1.0 - smoothstep(0.02, 0.10, px), mid = 1.0 - smoothstep(0.08, 0.35, px), n1 = vnoise(q * 0.35 + 7.0), n2 = vnoise(q * 2.1);
  if (k == 20) { // brick
    near *= 1.0 - smoothstep(0.012, 0.032, px); // gone before the courses are as fine as the pixels, or they make rings
    float r = floor(q.y / 0.075), u = q.x / 0.215 + r * 0.5;
    c *= 0.93 + 0.12 * n1 + near * 0.22 * (h21(vec2(floor(u), r)) - 0.5);
    c = mix(c, vec3(0.42, 0.39, 0.35), near * 0.55 * max(1.0 - band(fract(q.y / 0.075), 0.13, 1.2, px / 0.075), 1.0 - band(fract(u), 0.05, 1.2, px / 0.215)));
  } else if (k == 21) { // cut stone
    float r = floor(q.y / 0.42), u = q.x / 0.9 + r * 0.5;
    c *= 0.92 + 0.10 * n1 + mid * 0.12 * (h21(vec2(floor(u), r)) - 0.5) + near * 0.05 * vnoise(q * 14.0);
    c *= 1.0 - 0.28 * mid * max(1.0 - band(fract(q.y / 0.42), 0.035, 1.2, px / 0.42), 1.0 - band(fract(u), 0.018, 1.2, px / 0.9));
  } else if (k == 22) { // boards
    float r = floor(q.y / 0.14), j = floor(q.x / 2.4 + r * 0.37);
    c *= 0.90 + 0.10 * n1 + mid * 0.20 * (h21(vec2(r, j)) - 0.5) + near * 0.08 * vnoise(vec2(q.x * 1.6, q.y * 40.0));
    c *= 1.0 - 0.4 * near * (1.0 - band(fract(q.y / 0.14), 0.05, 1.2, px / 0.14));
  } else if (k == 61) { // open wooden stairs: a tread every 19 cm, and one sees through between them from below
    float f = fract(p.y / 0.19); c *= (0.86 + 0.14 * n1) * mix(0.72, mix(0.42, 1.08, band(f, 0.36, 1.2, px / 0.19)), mid);
  } else if (k == 60) { // a front walk: slabs in the grass. It throws no shadow, see thinDepth
    c *= 0.92 + 0.10 * n1 + 0.05 * n2; vec2 f = fract(p.xz / 1.3); c *= 1.0 - 0.12 * mid * max(1.0 - band(f.x, 0.012, 1.2, px / 1.3), 1.0 - band(f.y, 0.012, 1.2, px / 1.3));
  } else if (k == 23) { // concrete
    c *= 0.90 + 0.10 * n1 + 0.06 * n2 + near * 0.06 * (h21(floor(q * 40.0)) - 0.5);
    vec2 f = fract(q / 2.4);
    c *= 1.0 - 0.16 * mid * max(1.0 - band(f.x, 0.008, 1.2, px / 2.4), 1.0 - band(f.y, 0.008, 1.2, px / 2.4));
  } else if (k == 24 || k == 31) { // glazed tile, checkered tile
    float s = k == 24 ? 0.15 : 0.3;
    vec2 f = fract(q / s), g = floor(q / s);
    if (k == 31) c = mix(c, vec3(0.045), step(0.5, fract((g.x + g.y) * 0.5)) * (1.0 - smoothstep(0.2, 0.7, px)));
    c *= 1.0 + near * 0.06 * (h21(g) - 0.5);
    c *= 1.0 - 0.22 * near * max(1.0 - band(f.x, 0.04, 1.2, px / s), 1.0 - band(f.y, 0.04, 1.2, px / s));
    glow += skyAt(reflect(-V, n)) * 0.10 * pow(1.0 - abs(dot(n, V)), 3.0) * (1.0 - gDry * 0.6);
  } else if (k == 25 || k == 34) { // ivy, foliage
    float a = vnoise3(p * 3.2), b = vnoise3(p * 11.0), l = k == 25 ? uLeaf : 1.0;
    vec3 g = c * mix(vec3(1.0), uLeafTint, k == 25 ? 1.0 : 0.0) * (0.42 + 0.75 * a + 0.45 * near * (b - 0.4));
    vec3 bare = vec3(0.24, 0.13, 0.09) * (0.8 + 0.3 * n2) * (1.0 - 0.45 * step(0.62, vnoise(q * vec2(5.0, 2.0))));
    c = mix(bare, g, smoothstep(0.25, 0.6, l + (a - 0.5) * 0.8));
  } else if (k == 26) { c *= 0.92 + 0.08 * n2 + near * 0.16 * (h21(floor(q * 90.0)) - 0.5); } // fabric
  else if (k == 27) { // chain link
    vec2 f = abs(fract(vec2(q.x + q.y, q.x - q.y) / 0.075) - 0.5);
    float wire = max(f.x, f.y), fine = 1.0 - smoothstep(0.012, 0.035, px);
    if (fine > 0.02 ? wire < 0.5 - 0.035 - px * 5.0 : h21(gl_FragCoord.xy + 0.5) > 0.22) discard;
  } else if (k == 40) { // thin upright bars
    // Further away fewer and thicker ones, or they would crumble to dots. At last only the rail is left.
    float gap = px < 0.02 ? 0.13 : 0.39;
    if (px > 0.075 || abs(fract(q.x / gap) - 0.5) < 0.5 - max(0.011, px * 0.9) / gap) discard;
  } else if (k == 29) { c *= 0.86 + 0.14 * n1 + 0.14 * (1.0 - smoothstep(0.026, 0.068, px)) * sin(q.x * 6.2832 / 0.16); } // corrugated sheet; like the bricks gone before it makes rings
  else if (k == 30) { c *= 1.0 - 0.45 * mid * mix(0.28, 1.0 - band(fract(q.y / 0.12), 0.28, 1.2, px / 0.12), 1.0 - smoothstep(0.02, 0.051, px)); } // louvers, an even tone from afar
  else if (k == 32) { // pool water
    vec2 w = p.xz;
    float a1 = sin(w.x * 2.1 + uTime * 1.3 + 2.0 * vnoise(w * 0.7)), a2 = sin(w.y * 2.9 - uTime * 1.7 + 2.0 * vnoise(w * 0.9 + 4.0));
    vec3 N = normalize(vec3(a1 * 0.05, 1.0, a2 * 0.05)), R = reflect(-V, N);
    float f = min(0.7, 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0));
    c *= (0.85 + 0.2 * vnoise(w * 1.3 + uTime * 0.2)) * (1.0 - f);
    glow += mix(skyAt(vec3(R.x, abs(R.y), R.z)), vec3(0.25, 0.23, 0.2), gDry) * f;
    hold = 0.0;
  } else if (k == 35) { // shingles
    float r = floor(p.y / 0.13);
    c *= 0.92 + mid * 0.24 * (h21(vec2(r, floor(q.x / 0.3 + r * 0.5))) - 0.5) - mid * 0.16 * (1.0 - band(fract(p.y / 0.13), 0.12, 1.2, px / 0.13));
  } else if (k == 36) { // rough rock
    float a = vnoise3(p * 0.9), b = vnoise3(p * 3.7);
    c *= 0.62 + 0.45 * a + 0.28 * b + near * 0.12 * (vnoise3(p * 17.0) - 0.5);
  } else if (k == 37) { // mown stripes
    c *= 0.93 + 0.13 * step(0.5, fract((p.x + p.z) / 11.0)) + 0.05 * n2 + 0.10 * near * vnoise(q * 12.0);
  }
}
`;
