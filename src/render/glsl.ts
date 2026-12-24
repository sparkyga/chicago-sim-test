import { FRAMES, METALS, TRIMS } from '../world/build/look';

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
${table('TRIM', TRIMS)}
${table('FRAME', FRAMES)}
${table('METAL', METALS)}
vec3 pick(float s, vec3 a, vec3 b, vec3 c, vec3 d) { return s < 0.25 ? a : s < 0.5 ? b : s < 0.75 ? c : d; }
vec3 warmth(float s) { return s < 0.42 ? vec3(1.0, 0.66, 0.32) : s < 0.74 ? vec3(1.0, 0.78, 0.48) : s < 0.93 ? vec3(0.98, 0.88, 0.72) : vec3(0.72, 0.82, 1.0); }
/** Letters of sign number k: 0 to 1 across and up. Cells are 512 by 64. */
float letters(float k, vec2 q) {
  vec2 g = vec2(mod(k, 4.0), floor(k / 4.0));
  vec2 t = (g + vec2(q.x, 1.0 - q.y)) / vec2(4.0, 20.0);
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture(uSigns, t).r : 0.0;
}
/** The short word for trade k, for signs that hang out over the sidewalk. Cells are 256 by 64. */
float word(float k, vec2 q) {
  vec2 t = (vec2(mod(k, 8.0), 16.0 + floor(k / 8.0)) + vec2(q.x, 1.0 - q.y)) / vec2(8.0, 20.0);
  return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture(uSigns, t).r : 0.0;
}
/** Bricks of real size close up, blotches further away. rough: common brick, every one different. */
vec3 bricks(vec3 c, vec2 q, float px, float rough, float sd) {
  float near = 1.0 - smoothstep(0.012, 0.034, px), mid = 1.0 - smoothstep(0.10, 0.34, px);
  float r = floor(q.y / 0.075), u = q.x / 0.215 + r * 0.5, h = h21(vec2(floor(u), r + sd));
  float n = vnoise(q * vec2(0.55, 0.8) + sd);
  c *= 0.90 + 0.18 * n + mid * (0.09 + 0.12 * rough) * (vnoise(q * vec2(4.6, 13.0) + sd) - 0.5) * (1.0 - near * 0.6);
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
void facade(inout vec3 col, inout vec3 glow, vec3 N, vec3 V, vec4 inf, vec4 lk, vec4 F, vec3 wp, float pu, float pv) {
  float b0 = floor(inf.x / 16.0), st = inf.x - b0 * 16.0, lv = max(1.0, inf.z), sd = inf.w;
  b0 *= 0.15;
  int fl = int(inf.y + 0.5), kind = fl & 3, L0 = int(lk.x + 0.5), L1 = int(lk.y + 0.5), mark = int(lk.z + 0.5), win = L0 & 7, head = L0 >> 3;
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
      vec2 q = vec2(u / L, v / H);
      float a = word(floor(lk.w * 0.5), vec2((q.x - 0.06) / 0.88, (q.y - 0.18) / 0.62)), rim = 1.0 - band(q.x, 0.04, 0.96, pu / L) * band(q.y, 0.06, 0.94, pv / H);
      col = mix(col, vec3(0.78, 0.72, 0.58), max(a, rim));
      glow += uNight * col * (0.35 + 0.9 * a);
    } else if (k == 5) { // a window with its frame
      vec2 q = vec2(u - L * 0.5, v);
      float a = band(abs(q.x), -1.0, L * 0.5 - 0.17, e) * band(q.y, 0.2, H - 0.22, g), bar = band(q.y, H * 0.5 - 0.03, H * 0.5 + 0.03, g), lit = step(1.0 - uLitP, h11(sd + u * 0.0 + 4.0)) * uNight;
      vec3 gl = mix(vec3(0.028, 0.035, 0.042), skyAt(reflect(-V, N)), 0.12 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 3.0));
      col = mix(mix(col, frameC, band(abs(q.x), -1.0, L * 0.5 - 0.11, e) * band(q.y, 0.14, H - 0.16, g)), gl, a * (1.0 - bar));
      glow += warmth(h11(sd + 9.0)) * lit * a * (1.0 - bar) * 0.75;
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
    if (kind == 2) wall = mix(wall, trim, max(band(u, -1.0, 0.13, e), band(u, L - 0.13, L + 1.0, e)) * (bay ? 0.0 : 1.0));
  } else if (st < 0.5) { // garages: brick, boards or blocks
    float m = 1.0 - smoothstep(0.03, 0.10, px);
    wall = win == 0 ? bricks(wall, vec2(u, v), px, 0.8, sd) : wall * (0.94 + 0.1 * vnoise(vec2(u, v) * 0.5 + sd)) * (1.0 - 0.2 * m * band(fract(v / (win == 1 ? 0.16 : 0.2)), 0.0, 0.14, pv / 0.18));
  } else if (face) wall = ashlar(wall, vec2(u, v), px, rough * 0.6, sd);
  else if (masonry) wall = bricks(wall, vec2(u, v), px, side && st < 5.5 ? 1.0 : 0.15, sd);
  else {
    wall *= 0.94 + 0.10 * vnoise(vec2(u, v) * 0.3 + sd);
    if (st > 5.5 && st < 6.5) wall *= 1.0 - 0.18 * (1.0 - smoothstep(0.04, 0.2, px)) * max(band(fract(v / 0.75), 0.0, 0.03, pv / 0.75), band(fract(u / 1.5 + 0.5 * floor(v / 0.75)), 0.0, 0.014, pu / 1.5)); // panels
  }
  if (st > 7.5 && st < 8.5) { float m = max(1.0, floor(L / 6.5)), q = fract(u / (L / m)) * L / m; wall *= 1.0 + 0.10 * (band(q, -1.0, 0.45, e) + band(q, L / m - 0.45, 99.0, e)) - 0.2 * band(q, 0.45, 0.55, e); wall = mix(wall, metal * 1.6, band(v, H - 1.15, H - 0.75, g)); }
  // Soot under the edges and streaks below sills.
  wall *= 1.0 - (side ? 0.14 : 0.07) * smoothstep(0.45, 0.9, vnoise(vec2(u * 1.3, v * 0.12) + sd));
  float topH = st > 0.5 && st < 1.5 ? 0.4 : 0.8;
  int band_ = mark & 3;
  bool quoins = (mark & 8) != 0 && kind == 2 && !bay;
  if (st > 1.5) {
    if (!side) {
      if (ground && !shop && b0 > 0.5 && (mark & 32) != 0) wall = mix(wall, ashlar(face ? col * 0.93 : trim * 0.92, vec2(u, v), px, 1.0, sd), band(v, -9.0, b0 - 0.05, g));
      if (ground && b0 > 0.5) wall = mix(wall, trim, band(v, b0 - 0.12, b0 + 0.06, g));
      if (band_ == 1) wall = mix(wall, trim, 0.95 * max(band(v, H - 0.72, H - 0.12, g), band(v, H - 1.0, H - 0.88, g)));
      if (quoins) { float r = floor(v / 0.42), w = 0.32 + 0.16 * mod(r, 2.0); wall = mix(wall, trim * (0.96 + 0.08 * h11(r)), max(band(u, -1.0, w, e), band(u, L - w, L + 1.0, e)) * band(fract(v / 0.42), 0.05, 1.2, g / 0.42)); }
      if (band_ == 3) { // bricks set out in steps under the edge
        float w = H - 0.35 - v; wall *= 1.0 - 0.45 * band(w, 0.0, 0.5, g) * step(0.5, fract(u / 0.3)) * (1.0 - smoothstep(0.08, 0.2, px)) - 0.14 * band(w, 0.0, 0.5, g); wall = mix(wall, trim, 0.7 * band(v, H - 0.14, H + 1.0, g));
      }
    } else if (st < 10.5 && band_ != 1) wall = mix(wall, (mark & 128) != 0 ? vec3(0.23, 0.085, 0.05) : trim * 0.9, band(v, H - 0.13, H + 1.0, g)); // clay tiles on top of the wall
  }
  if (band_ == 2 && !side) { // the painted frieze of a metal cornice, with brackets
    float q = fract(u / 0.62) - 0.5, w = H - 0.12 - v;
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
  else if (st < 8.5) { sp = 9.0; ww = 4.0; s0 = 2.2; skip = 0.55; }
  else if (st < 11.5) { sp = 3.4; ww = 2.7; s0 = 0.6; s1 = 0.35; m2 = 2.0; tower = true; dep = 0.2; }
  else if (st < 12.5) { sp = 1.55; ww = 1.43; s0 = 0.08; s1 = 0.75; tower = true; dep = 0.02; }
  else { sp = 3.6; ww = 1.3; topH = 1.4; dep = 0.25; }
  if (!tower && side) {
    sp = max(sp, 2.6) * (kind == 1 ? 1.55 : 1.05); ww = st > 6.5 && st < 7.5 ? ww * 0.9 : kind == 3 && win == 7 ? 1.6 : min(ww, kind == 1 ? 0.9 : 1.1); skip = max(skip, kind == 1 ? 0.35 : 0.1);
    if (ww < 1.3) m2 = 1.0;
    if (st > 1.5 && st < 5.5 && (mark & 128) != 0) head = 1; else if (st < 1.5) head = 6; else if (head == 4 || head == 7) head = 0;
  }
  bool blank = kind == 0 || L < 0.95 || sp > 50.0, tall_ = st > 12.5 && st < 13.5;
  if (bay) { ww = min(1.25, L - 0.36); if (ww < 1.0) m2 = 1.0; }
  float base = shopH ? 4.2 : b0, lvw = shopH ? lv - 1.0 : lv, fh = max(2.2, (H - base - topH) / max(1.0, lvw));
  if (tall_) fh = max(4.0, H - b0 - topH);
  float n = max(1.0, floor((L - 0.35) / sp)), cw = L / n;
  ww = min(ww, cw - (tower ? 0.12 : 0.36));
  float iu = floor(u / cw), fu = u - (iu + 0.5) * cw, iv = floor((v - base) / fh), fv = v - base - iv * fh;
  float lo = min(s0, fh * 0.32), hi = fh - min(s1, fh * 0.2), a = ww * 0.5;
  if (!tower && !tall_ && st < 6.5) hi = min(hi, lo + 2.25);
  float on = blank || iv < 0.0 || iv >= lvw ? 0.0 : step(skip, h21(vec2(iu * 3.1 + sd, floor(L * 7.0))));
  bool loggia = st > 10.5 && st < 11.5 && kind != 0 && fract(sd * 0.37) < 0.6 && mod(iu + floor(sd * 0.1), fract(sd * 0.73) < 0.5 ? 2.0 : 3.0) < 0.5 && L > 9.0 && iv > 0.5; // open balconies, one over the other
  if (loggia) { a = cw * 0.5 - 0.12; lo = 0.06; hi = fh - 0.30; dep = 1.15; }
  vec2 id = vec2(iu * 13.7 + sd * 1.7, iv * 31.3 + floor(L * 3.0) * 1.9);
  bool door = ent && kind == 2 && !shop && ground && L > 1.9 && st > 0.5 && st < 13.5;
  float du = u - lk.w / 255.0 * L;
  if (door && iv < 0.5) { float w = abs((iu + 0.5) * cw - (u - du)); if (w < a + 0.95) { on = 0.0; } }
  if ((mark & 4) != 0 && !side && lvw > 1.5 && iv > 0.5 && iv < lvw) wall = mix(wall, trim, 0.92 * band(fv, lo - 0.30, lo - 0.10, g));
  vec3 c = wall;
  // ---- one window ----
  float vn = max(dot(N, V), 0.14), sn = dot(uSunDir, N);
  vec2 eye = vec2(dot(V, Tn), V.y) / vn, sun = vec2(dot(uSunDir, Tn), uSunDir.y) / max(sn, 0.08);
  float rise = head == 2 || tall_ ? a : head == 1 ? 0.16 : 0.0, far = smoothstep(0.35, 1.1, px), detail = on * (1.0 - far);
  #define CUT(x) (rise > a - 0.01 ? a - sqrt(max(a * a - (x) * (x), 0.0)) : rise * (x) * (x) / (a * a))
  float box = band(fu, -a, a, e) * band(fv, lo, hi - CUT(fu), g) * on;
  float fres = 0.09 + 0.72 * pow(1.0 - vn, 3.0);
  vec3 refl = skyAt(reflect(-V, N)), dark = vec3(0.022, 0.028, 0.034);
  if (detail > 0.0 && abs(fu) < a + 0.5) {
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
    vec3 reveal = (st < 1.5 ? trim : mix(wall, trim, q.y < lo ? 0.9 : 0.25)) * (q.y > hi - 0.05 ? 0.42 : q.y < lo ? 0.95 : 0.62);
    // Panes.
    float w1 = 2.0 * a / m2, pane = clamp(floor((q.x + a) / w1), 0.0, m2 - 1.0), x = q.x + a - (pane + 0.5) * w1, half_ = w1 * 0.5, fr = 0.055;
    if (win == 2 && m2 > 2.5) { float w = a * 0.27 * 2.0; bool mid_ = abs(q.x) < a - w; half_ = mid_ ? a - w : w * 0.5; x = mid_ ? q.x : abs(q.x) - (a - w * 0.5); pane = mid_ ? 1.0 : 0.0; }
    float y = (q.y - lo) / (hi - lo), top_ = hi - CUT(clamp(q.x, -a, a));
    float gl = band(x, -half_ + fr, half_ - fr, e) * band(q.y, lo + fr, top_ - fr, g);
    bool art = win == 2 && !tower && (mark & 128) != 0 && !side;
    if (st > 6.5 && st < 7.5 || win == 4) { vec2 z = fract(vec2((q.x + a) / 0.5, (q.y - lo) / 0.55)); gl *= band(z.x, 0.06, 1.2, e / 0.5) * band(z.y, 0.055, 1.2, g / 0.55); }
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
      else if (what > 0.885) { vec2 z = vec2(q.x - a * (rnd - 0.5), q.y - lo - 0.05); float cat = max(step(length((z - vec2(0.0, 0.12)) * vec2(1.0, 0.75)), 0.12), step(length(z - vec2(0.03, 0.3)), 0.075)); cat = max(cat, step(abs(abs(z.x - 0.03) - 0.045), 0.02 - 0.3 * max(z.y - 0.36, 0.0)) * band(z.y, 0.33, 0.41, 0.001)); room = mix(room, pick(rnd, vec3(0.32, 0.16, 0.06), vec3(0.03), vec3(0.40, 0.38, 0.35), vec3(0.16, 0.15, 0.14)), cat); }
    }
    float shade = sn > 0.05 ? 1.0 - 0.5 * (1.0 - band(q.x + sun.x * dep, -a, a, 0.02) * step(q.y + sun.y * dep, hi)) : 1.0;
    vec3 inside = mix(room, cloth * 0.62, cur * 0.9);
    bool glassy = st > 11.5 && st < 12.5;
    vec3 pane_ = mix(inside * shade, refl, glassy ? fres + 0.16 : fres * 0.8);
    if (art && y > 0.755) { vec2 z = floor(vec2((q.x + a) / 0.16, (y - 0.755) * 12.0)); pane_ = mix(pane_, pick(h21(z + sd), vec3(0.24, 0.20, 0.06), vec3(0.05, 0.14, 0.09), vec3(0.26, 0.22, 0.15), vec3(0.20, 0.05, 0.04)), 0.62 * (1.0 - smoothstep(0.05, 0.2, px))); }
    vec3 o = mix(reveal, mix(frameC * shade, pane_, gl), in_);
    c = mix(c, o, box * (1.0 - far));
    if (side && st < 5.5 && (mark & 128) != 0 && h21(id + 21.0) < 0.07) { float ac = band(fu, -0.31, 0.31, e) * band(fv, lo + 0.02, lo + 0.42, g) * on; c = mix(c, vec3(0.42, 0.41, 0.37) * (1.0 - 0.4 * band(fract(fv / 0.06), 0.0, 0.4, g / 0.06) * (1.0 - smoothstep(0.02, 0.05, px))), ac); box *= 1.0 - ac; }
    if (loggia) { float bar = band(fv, 1.0, 1.08, g) + step(fv, 1.04) * mix(0.32, 1.0 - band(fract(fu / 0.12), 0.0, 0.76, e / 0.12), 1.0 - smoothstep(0.02, 0.06, px)); c = mix(c, frameC * 1.3 + 0.01, clamp(bar, 0.0, 1.0) * box * (1.0 - far)); box *= 1.0 - 0.5 * step(fv, 1.04); }
    if (uNight > 0.0) {
      float lit = step(1.0 - uLitP, h21(id + 3.3)), tv = step(0.94, h21(id + 13.0));
      vec3 lamp = warmth(h21(id + 5.1)) * (0.42 + 0.42 * h21(id + 1.7)) * (0.62 + 0.55 * y);
      lamp = mix(lamp, vec3(0.30, 0.42, 0.75) * (0.35 + 0.4 * h11(floor(uTime * 3.0) + rnd * 91.0)), tv);
      glow += lamp * lit * uNight * box * in_ * gl * (1.0 - far) * mix(1.0, 0.62, cur) * mix(vec3(1.0), cloth * 1.9, cur * 0.6);
    }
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
  // Styles with their own patterns.
  if (st > 11.5 && st < 12.5) c = mix(c, vec3(0.10, 0.14, 0.17), (1.0 - far) * 0.5 * band(fv, hi, fh + 0.1, g));
  if (st > 10.5 && st < 11.5 && kind != 0) c = mix(c, col * 1.10, (1.0 - far) * band(fv, fh - 0.28, fh + 1.0, g));
  if (st > 13.5 && st < 14.5) { // parking deck: open bands
    float o = band(mod(v, 3.1), 1.15, 2.75, pv) * step(v, H - 0.6) * (1.0 - band(abs(fract(u / 8.0) - 0.5) * 8.0, 3.7, 9.0, pu));
    c = mix(col, vec3(0.05, 0.05, 0.055), o * 0.9);
    glow += vec3(0.75, 0.8, 0.85) * o * uNight * 0.18;
  }
  if (st < 0.5 && (kind == 3 || kind == 2) && L > 3.2) { // garage door: panels, a row of small panes, a number and a lamp beside it
    float m = L > 9.0 ? floor(L / 5.4) : 1.0, w = L / m, x = u - (floor(u / w) + 0.5) * w, hw = min(w * 0.5 - 0.35, L > 5.2 ? 2.45 : 1.4), k = band(x, -hw, hw, e) * band(v, -1.0, 2.15, g);
    float y = v / 0.54, pn = max(band(fract(y), 0.0, 0.07, g / 0.54), 0.6 * band(fract((x + hw) / 0.62), 0.0, 0.05, e / 0.62)) * (1.0 - smoothstep(0.03, 0.12, px));
    vec3 dc = pick(h11(sd + 0.5), vec3(0.58, 0.55, 0.47), vec3(0.36, 0.31, 0.24), vec3(0.13, 0.085, 0.06), vec3(0.62, 0.61, 0.57));
    dc *= 1.0 - 0.32 * pn;
    if (h11(sd * 1.3) > 0.6) dc = mix(dc, vec3(0.05, 0.06, 0.07), band(fract(y), 0.25, 0.8, g / 0.54) * band(fract((x + hw) / 0.62), 0.18, 0.88, e / 0.62) * band(y, 3.0, 4.0, g / 0.54));
    c = mix(c, vec3(0.42, 0.40, 0.36), band(x, -hw - 0.12, hw + 0.12, e) * band(v, -1.0, 2.29, g));
    c = mix(c, dc * (1.0 - 0.45 * band(v, 2.0, 2.16, g)), k);
    vec2 z = vec2(x - hw - 0.28, v - 1.95); c = mix(c, vec3(0.05), band(z.x, -0.07, 0.07, e) * band(z.y, -0.1, 0.1, g));
    glow += uNight * LAMP * step(0.45, h11(sd * 2.1)) * (0.5 * exp(-dot(z, z) * 1.6) + 1.2 * band(z.x, -0.07, 0.07, e) * band(z.y, -0.1, 0.1, g));
  }
  if ((mark & 64) != 0 && side && ground && L > 8.0 && H > 6.5) { // an old advertisement, painted on the brick and mostly gone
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
    float dm = r3 < 0.5 ? 0.5 : r3 < 0.75 ? 0.2 : 0.8, dx = us - 0.3 - wide * dm, deep = band(dx, -0.62, 0.62, e);
    // Panes and the room behind them: a floor, a back wall and what stands on the shelves, all further back than the glass.
    vec2 z = vec2(us, v) - eye * 0.10, bk = vec2(us, v) - eye * 1.5;
    float pw = wide / max(2.0, floor(wide / 1.7)), mu = band(fract((z.x - 0.3) / pw), 0.0, 0.05 / pw, e / pw);
    float ins = band(us, 0.3, sw - 0.3, e), low = 0.52, gl = band(z.x, 0.34, sw - 0.34, e) * band(z.y, low, 2.52, g) * (1.0 - mu), tr = band(z.x, 0.34, sw - 0.34, e) * band(z.y, 2.64, 3.05, g) * (1.0 - band(fract((z.x - 0.3) / pw * 3.0), 0.0, 0.1, e / pw * 3.0));
    vec3 wc = pick(h21(q + 3.0), vec3(0.20, 0.16, 0.11), vec3(0.13, 0.14, 0.13), vec3(0.24, 0.21, 0.17), vec3(0.15, 0.08, 0.055)), room = wc * (0.55 + 0.25 * bk.y / 3.0);
    vec2 gd = floor(bk / vec2(0.42, 0.52)), gf = fract(bk / vec2(0.42, 0.52));
    float item = h21(gd + q), near = 1.0 - smoothstep(0.03, 0.14, px), sh = band(gf.x, 0.5 - 0.42 * item, 0.5 + 0.42 * item, e / 0.42) * band(gf.y, 0.08, 0.2 + 0.7 * h21(gd + q + 5.0), g / 0.52) * step(0.35, item) * step(bk.y, 2.1) * step(0.35, h21(q + 8.0));
    room = mix(room, pick(h21(gd * 1.7 + q), vec3(0.24, 0.07, 0.04), vec3(0.05, 0.12, 0.16), vec3(0.30, 0.22, 0.09), vec3(0.20, 0.20, 0.18)), sh * (0.35 + 0.5 * near));
    room = mix(room, vec3(0.055, 0.04, 0.03), step(bk.y, 0.35)); room = mix(room, vec3(0.30, 0.27, 0.22), empty_ * 0.8);
    vec3 pier = shopH && st > 2.5 && st < 3.5 ? wall : r2 > 0.72 && r2 < 0.86 ? trim * (0.92 + 0.1 * vnoise(vec2(u, v) * 2.0)) : wall;
    vec3 f = mix(paintC, paintC * 1.5 + 0.01, band(us, 0.38, sw - 0.38, e) * band(v, 0.1, low - 0.1, g));
    f = mix(f, mix(room * 0.55, refl, fres * 0.8 + 0.03), max(gl, tr));
    // The door: a recess one can look into, with the door at its back.
    vec2 r = vec2(dx, v) - eye * 0.75;
    vec3 rec = r.x < -0.62 || r.x > 0.62 ? mix(paintC * 0.6, room * 0.4, band(v, low, 2.5, g)) : r.y > 2.6 ? paintC * 0.3 : r.y < 0.0 ? vec3(0.14, 0.13, 0.12) : mix(paintC * 0.9, mix(room * 0.5, refl, fres * 0.5), band(r.x, -0.36, 0.36, e) * max(band(r.y, 0.28, 2.02, g), band(r.y, 2.16, 2.5, g)));
    float dk = deep * band(v, -1.0, 2.56, g); f = mix(f, rec, dk);
    c = mix(pier, f, ins * band(v, -9.0, 3.1, g));
    float sg = band(us, 0.22, sw - 0.22, e) * band(v, 3.16, 3.88, g), sw2 = min(wide * 0.92, 4.6);
    float ink = letters(iS < 0.5 ? lk.w : mod(lk.w + iS * 7.0 + floor(r1 * 5.0) * 2.0, 56.0), vec2((us - sw * 0.5) / sw2 + 0.5, (v - 3.52) / (sw2 * 0.125) + 0.5)) * (1.0 - empty_);
    vec3 inkC = r3 > 0.72 ? vec3(0.03, 0.03, 0.035) : r2 < 0.5 ? vec3(0.72, 0.66, 0.52) : vec3(0.62, 0.42, 0.13);
    c = mix(c, mix(sign, inkC, ink) * (1.0 - 0.35 * band(v, 3.80, 3.9, g)), sg);
    c = mix(c, trim, band(v, 3.94, 4.14, g)); c *= 1.0 - 0.35 * band(v, 3.86, 3.94, g);
    float open = step(h21(q + 4.0), 0.74) * (1.0 - empty_);
    vec3 lamp = mix(vec3(1.0, 0.74, 0.42), vec3(1.0, 0.92, 0.80), step(0.6, h21(q + 5.0)));
    glow += uNight * ins * (gl * (1.0 - dk) + tr + 0.7 * dk * step(abs(r.x), 0.36) * band(r.y, 0.28, 2.5, g)) * lamp * (room * 2.2 + 0.05) * mix(0.10, 1.0, open);
    glow += uNight * sg * open * (r3 > 0.72 ? sign * 0.75 : inkC * ink * 1.5 + sign * 0.5);
  }
  if (door) { // stone or wood around it, set back, with a pane over it
    float w = 0.56, dy = v - b0; vec2 q = vec2(du, dy) - eye * vec2(0.28);
    float r = h11(sd * 3.7 + 9.0), k = band(du, -w, w, e) * band(dy, 0.0, 2.62, g), wide = st > 5.5 ? 1.0 : 0.0;
    vec3 dc = r < 0.24 ? vec3(0.10, 0.045, 0.02) : r < 0.44 ? vec3(0.018, 0.02, 0.022) : r < 0.60 ? vec3(0.17, 0.02, 0.016) : r < 0.74 ? vec3(0.015, 0.05, 0.035) : r < 0.88 ? vec3(0.02, 0.04, 0.085) : vec3(0.20, 0.11, 0.05);
    vec3 sur = st < 1.5 ? trim : head == 5 ? metal : trim;
    float s = band(du, -w - 0.2, w + 0.2, e) * band(dy, -0.1, 2.82, g); if (head == 4 || head == 7 || st > 2.5 && st < 3.5) s = max(s, band(du, -w - 0.32, w + 0.32, e) * band(dy, 2.72, 3.0, g));
    c = mix(c, sur * (1.0 - 0.25 * band(dy, 2.64, 2.72, g)), s);
    vec3 b = abs(q.x) > w ? sur * 0.6 : q.y > 2.62 ? sur * 0.35 : q.y < 0.0 ? vec3(0.30, 0.28, 0.25) : frameC;
    b = mix(b, dc * (1.0 - 0.35 * band(abs(abs(q.x) - 0.24), 0.13, 0.15, 0.01) * band(q.y, 0.2, 0.95, g)), band(q.x, -0.47, 0.47, e) * band(q.y, 0.0, 2.08, g));
    float pn = max(band(q.x, -0.3, 0.3, e) * band(q.y, 1.08, 1.88, g), band(q.x, -0.47, 0.47, e) * band(q.y, 2.18, 2.54, g));
    b = mix(b, mix(dark, refl, fres), pn);
    b = mix(b, vec3(0.45, 0.32, 0.12), band(q.x, 0.36, 0.42, e) * band(q.y, 0.95, 1.12, g));
    c = mix(c, b, k * (1.0 - far));
    glow += uNight * (LAMP * 0.34 * exp(-(du * du * 2.0 + (dy - 2.45) * (dy - 2.45) * 1.2)) + pn * k * vec3(0.95, 0.62, 0.3) * 0.55 * step(0.3, h11(sd * 5.1)));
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
