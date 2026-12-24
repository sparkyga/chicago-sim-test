/** Shader code shared by every material: hashes, sky colour, weather on
 *  surfaces, street-lamp light and fog. */
export const LIB = /* glsl */ `
uniform float uTime, uNight, uWet, uSnow, uIce, uLitP;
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
/** Share of the sky in a pane that mirrors along R at height y: low down it shows the houses across the street, not the bright horizon. */
float open_(vec3 R, float y) { return mix(0.3, 1.0, smoothstep(0.0, 0.25, R.y + (y - 13.0) * 0.035)); }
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
    c = mix(c, vec3(0.94, 0.97, 1.015), up * smoothstep(1.02 - uSnow * hold, 1.22 - uSnow * hold, k + 0.18));
  }
  return c;
}
/** Share of haze in front of what is this many metres away. */
float hazeTo(float r) { return 1.0 - exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2)); }
vec3 fogged(vec3 c, vec3 wp) {
  vec3 d = wp - cameraPosition;
  float r = length(d);
  float f = 1.0 - (1.0 - hazeTo(r)) * (1.0 - smoothstep(9000.0, 16000.0, r)); // nothing is left where the world ends
  d /= max(r, 0.001);
  d.y = max(d.y, 0.0) * 0.6;
  return mix(c, linearToOutputTexel(vec4(skyAt(normalize(d + vec3(0.0, 1e-4, 0.0))), 1.0)).rgb, f);
}
`;

/** Shadow of a hand over the city: a palm with its fingers, and the arm behind it. */
export const UNDER = /* glsl */ `
uniform vec4 uOver; uniform vec2 uOverD;
float overhead(vec3 p) {
  float h = max(uOver.y - p.y, 0.0); vec2 q = p.xz - uOver.xz + uSunDir.xz * min(h / max(uSunDir.y, 0.28), 900.0); q = vec2(dot(q, uOverD), dot(q, vec2(-uOverD.y, uOverD.x)));
  float palm = length(q / vec2(250.0, 125.0)), arm = abs(q.y) / 105.0 + smoothstep(-60.0, 120.0, q.x) * 9.0 + smoothstep(-500.0, -1100.0, q.x) * 2.0;
  return uOver.w * step(0.0, h - 1.0) * (1.0 - smoothstep(0.55, 1.15, min(palm, arm)));
}
uniform vec2 uFlock;
/** Shadows of thousands of birds that run westward over everything: thick and thin like a cloud, and in it the single ones. */
float flocked(vec3 p) {
  vec2 q = p.xz + uSunDir.xz * p.y + vec2(uFlock.y, 0.0);
  float cloud = vnoise(q * vec2(0.03, 0.05)), thick = smoothstep(0.12, 0.75, cloud), near = 1.0 - smoothstep(28.0, 75.0, distance(p, cameraPosition));
  // Single birds: small specks that change shape as wings beat.
  vec2 c = q * vec2(1.05, 1.2), i = floor(c), f = fract(c) - 0.5; float h = h21(i), g = h21(i + 71.3), r = 0.30 + 0.10 * sin(uTime * 30.0 * (0.8 + 0.4 * g) + h * 40.0);
  f -= (vec2(h, g) - 0.5) * 0.45; float speck = step(0.30, fract(h * 7.31 + g)) * (1.0 - smoothstep(0.5, 1.0, length(f * vec2(2.4, 1.0)) / r));
  return min(0.9, uFlock.x * (0.40 + 0.38 * thick + 0.55 * near * speck * (0.4 + 0.6 * thick)));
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

/** Procedural walls: windows, doors, shopfronts and trim drawn from the wall
 *  coordinates. Sets col, glow and shine. */
export const FACADE = /* glsl */ `
vec3 pick(float s, vec3 a, vec3 b, vec3 c, vec3 d) { return s < 0.25 ? a : s < 0.5 ? b : s < 0.75 ? c : d; }
void facade(inout vec3 col, inout vec3 glow, vec3 N, vec3 V, vec4 inf, vec4 F, vec3 wp, float pu, float pv) {
  float st = inf.x, lv = max(1.0, inf.z), sd = inf.w;
  int fl = int(inf.y + 0.5), kind = fl & 3;
  bool shop = (fl & 8) != 0 && kind == 2 && (fl & 16) != 0, ground = (fl & 16) != 0, ent = (fl & 4) != 0;
  float px = max(pu, pv), r1 = h11(sd + 0.5), r2 = h11(sd * 3.7 + 9.0);
  if ((fl & 64) != 0) { col *= 0.94 + 0.10 * vnoise(F.xy * 0.7 + sd); return; }
  if ((fl & 128) != 0) {
    if (N.y < 0.97) { // shingles
      float k = 1.0 - smoothstep(0.08, 0.3, px);
      float row = floor(F.y / 0.3);
      col *= 1.0 + k * (h21(vec2(row, floor(F.x / 0.4 + row * 0.5))) - 0.5) * 0.16 - k * 0.12 * band(fract(F.y / 0.3), 0.0, 0.14, pv / 0.3);
    } else {
      float k = 1.0 - smoothstep(0.1, 0.5, px);
      col *= 0.93 + 0.14 * vnoise(wp.xz * 0.23) + k * 0.05 * (vnoise(wp.xz * 6.0) - 0.5);
      col *= 1.0 - 0.10 * k * band(fract(wp.x / 1.8), 0.0, 0.03, pu / 1.8 + 0.01);
    }
    return;
  }
  float u = F.x, v = F.y, L = F.z, H = F.w;
  vec3 wall = col;
  // Masonry: tint per course so walls do not look like plastic.
  float near = 1.0 - smoothstep(0.05, 0.22, px);
  bool brick = st > 1.5 && st < 6.5 || st > 6.5 && st < 11.5 || st > 12.5 && st < 13.5;
  if (st > 0.5 && st < 1.5) wall *= 1.0 - 0.13 * near * smoothstep(0.75, 1.0, fract(v / 0.19));
  else if (brick) {
    float row = floor(v / 0.16);
    wall *= 1.0 + near * 0.13 * (h21(vec2(row, floor(u / 0.44 + row * 0.5) + sd)) - 0.5) - near * 0.06 * band(fract(v / 0.16), 0.0, 0.16, pv / 0.16);
  }
  wall *= 0.95 + 0.10 * vnoise(vec2(u, v) * 0.16 + sd);
  vec3 trim = vec3(0.70, 0.66, 0.57), frameC = vec3(0.80, 0.79, 0.75);
  float b0 = 0.0, sp = 2.7, ww = 1.15, s0 = 0.85, s1 = 0.55, skip = 0.0, top = 0.8, mull = 0.0;
  bool stone = false, tower = false;
  if (st < 0.5) { sp = 99.0; }
  else if (st < 1.5) { b0 = 0.8; ww = 1.0; top = 0.4; frameC = vec3(0.88, 0.87, 0.83); }
  else if (st < 2.5) { b0 = 1.1; stone = true; }
  else if (st < 3.5) { b0 = 1.3; sp = 2.4; ww = 1.2; stone = true; trim = vec3(0.62, 0.60, 0.53); }
  else if (st < 4.5) { b0 = 1.1; sp = 2.8; ww = 1.5; stone = true; mull = 1.0; }
  else if (st < 5.5) { stone = true; sp = 2.5; }
  else if (st < 6.5) { b0 = 0.2; sp = 3.1; ww = 2.0; s0 = 0.4; s1 = 0.45; frameC = vec3(0.10, 0.10, 0.11); mull = 1.0; }
  else if (st < 7.5) { sp = 4.0; ww = 3.0; s0 = 1.0; s1 = 0.5; mull = 3.0; frameC = vec3(0.16, 0.19, 0.18); }
  else if (st < 8.5) { sp = 9.0; ww = 4.0; s0 = 2.2; skip = 0.5; }
  else if (st < 9.5) { b0 = 1.0; sp = 3.4; ww = 2.3; stone = true; mull = 2.0; }
  else if (st < 10.5) { sp = 2.6; ww = 1.25; stone = true; tower = true; }
  else if (st < 11.5) { sp = 3.4; ww = 2.7; s0 = 0.6; s1 = 0.35; mull = 1.0; tower = true; frameC = vec3(0.24, 0.24, 0.25); }
  else if (st < 12.5) { sp = 1.55; ww = 1.43; s0 = 0.08; s1 = 0.75; tower = true; frameC = vec3(0.35, 0.42, 0.46); }
  else if (st < 13.5) { b0 = 1.6; sp = 3.6; ww = 1.3; top = 1.4; }
  else { sp = 99.0; }
  if (!tower) {
    if (kind == 1) { sp *= 1.75; ww *= 0.8; skip = max(skip, 0.42); }
    else if (kind == 3) { sp *= 1.15; ww = min(ww, 1.1); skip = max(skip, 0.12); }
  }
  bool bay = (fl & 32) != 0, blank = kind == 0 || L < (bay ? 0.8 : 1.7) || sp > 50.0;
  float fh = max(2.2, (H - b0 - top) / lv);
  if (st > 12.5 && st < 13.5) fh = max(4.0, H - b0 - top);
  float n = max(1.0, floor((L - 0.5) / sp)), cw = L / n;
  ww = min(bay ? 1.25 : ww, cw - (bay ? 0.24 : 0.35) * step(sp, 50.0));
  float iu = floor(u / cw), fu = u - (iu + 0.5) * cw, iv = floor((v - b0) / fh), fv = v - b0 - iv * fh;
  float lo = min(s0, fh * 0.32), hi = fh - min(s1, fh * 0.2), a = ww * 0.5;
  float on = blank || iv < 0.0 || iv >= lv ? 0.0 : step(skip, h21(vec2(iu * 3.1 + sd, floor(L * 7.0))));
  vec2 id = vec2(iu + sd * 1.7, iv * 1.3 + floor(L * 3.0));
  // The front door takes the place of one ground-floor window.
  float du = 0.0;
  bool door = ent && kind == 2 && !shop && ground && L > 2.6 && st > 0.5 && st < 13.5;
  if (door) { float at = clamp(L * (0.2 + 0.15 * mod(sd, 5.0)), 1.1, L - 1.1); du = u - at; if (iv < 0.5 && abs((iu + 0.5) * cw - at) < a + 0.95) on = 0.0; } // the whole window, not a slice of it
  if (shop && v < 4.1) on = 0.0;
  // Base and cornice.
  if (stone && b0 > 0.0 && ground) wall = mix(wall, trim * 0.92, band(v, -9.0, b0 * 0.75, pv));
  if (stone && kind == 2) wall = mix(wall, trim, band(v, H - 0.62, H + 0.05, pv) * 0.9 + 0.5 * band(v, H - 0.95, H - 0.85, pv));
  vec3 c = wall;
  // Window surround, frame and glass.
  float e = max(pu, 0.001), g = max(pv, 0.001), arch = 0.0;
  if (st > 12.5 && st < 13.5) arch = a - sqrt(max(a * a - fu * fu, 0.0));
  float box = band(fu, -a, a, e) * band(fv, lo, hi - arch, g) * on;
  if (stone) c = mix(c, trim, on * max(band(fu, -a - 0.18, a + 0.18, e) * band(fv, hi, hi + 0.26, g), band(fu, -a - 0.14, a + 0.14, e) * band(fv, lo - 0.18, lo, g)));
  c = mix(c, frameC, on * band(fu, -a - 0.07, a + 0.07, e) * band(fv, lo - 0.06, hi - arch + 0.06, g));
  float fres = 0.10 + 0.75 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 refl = skyAt(reflect(-V, N)), dark = vec3(0.045, 0.06, 0.075);
  float rnd = h21(id), blind = step(0.45, h21(id + 7.0)) * step(st, 11.5);
  vec3 glass = mix(dark, vec3(0.36, 0.33, 0.28), blind * band(fv, mix(lo, hi, 0.35 + 0.6 * rnd), hi, g) * 0.8);
  glass = mix(glass, refl, fres * (st > 11.5 && st < 12.5 ? 1.0 : 0.8) + (st > 11.5 && st < 12.5 ? 0.18 : 0.0));
  glass *= 1.0 - 0.45 * band(fv, hi - arch - 0.16, hi, g) - 0.2 * band(fu, -a, -a + 0.08, e);
  float bars = 0.0;
  if (mull < 0.5 && st < 11.5) bars = band(fv, (lo + hi) * 0.5 - 0.035, (lo + hi) * 0.5 + 0.035, g);
  else if (mull > 0.5) {
    float m = mull < 1.5 ? 2.0 : mull < 2.5 ? 3.0 : 4.0, q = fract((fu + a) / ww * m);
    bars = band(q, -0.5, 0.035 * m / ww, e * m / ww) + band(q, 1.0 - 0.035 * m / ww, 1.5, e * m / ww);
    if (mull > 1.5) bars += band(fract((fv - lo) / (hi - lo) * 3.0), 0.0, 0.07, g * 3.0 / (hi - lo));
  }
  glass = mix(glass, frameC, clamp(bars, 0.0, 1.0));
  c = mix(c, glass, box);
  float lit = step(1.0 - uLitP, h21(id + 3.3)) * uNight;
  vec3 warm = pick(h21(id + 5.1), vec3(1.0, 0.70, 0.36), vec3(1.0, 0.80, 0.52), vec3(0.95, 0.86, 0.72), vec3(0.62, 0.74, 1.0) * 0.8);
  vec3 lamp = warm * lit * (0.55 + 0.45 * h21(id + 1.7)) * (0.75 + 0.5 * (fv - lo) / fh);
  glow += lamp * box * (1.0 - clamp(bars, 0.0, 1.0));
  // Too small to draw: fall back to the average so far walls do not shimmer.
  float cov = blank ? 0.0 : (1.0 - skip) * ww * (hi - lo) / (cw * fh) * step(b0, v) * step(v, b0 + lv * fh);
  float far = smoothstep(0.35, 1.1, px);
  c = mix(c, mix(wall, mix(dark * 2.0, refl, fres * 0.8), cov), far);
  // At night some windows stay lit: single ones first, small groups far away. Fewer and brighter than close up, as city lights look.
  vec2 many = floor(vec2(iu, iv) / exp2(ceil(log2(max(px * 0.42, 1.0))))) + vec2(sd * 1.7, floor(L * 3.0));
  glow = mix(glow, pick(h21(many + 5.1), vec3(1.0, 0.70, 0.36), vec3(1.0, 0.80, 0.52), vec3(0.95, 0.86, 0.72), vec3(0.62, 0.74, 1.0) * 0.8) * cov * uNight * mix(uLitP * 0.5, 2.0 * step(1.0 - uLitP * 0.42, h21(many + 3.3)), 0.8), far);
  // Styles with their own patterns.
  if (st > 11.5 && st < 12.5) c = mix(c, vec3(0.30, 0.37, 0.42), (1.0 - far) * 0.5 * band(fv, hi, fh + 0.1, g));
  if (st > 10.5 && st < 11.5 && kind != 0) c = mix(c, col * 1.08, (1.0 - far) * band(fv, fh - 0.28, fh + 1.0, g));
  if (st > 13.5 && st < 14.5) { // parking deck: open bands
    float o = band(mod(v, 3.1), 1.15, 2.75, pv) * step(v, H - 0.6) * (1.0 - band(abs(fract(u / 8.0) - 0.5) * 8.0, 3.7, 9.0, pu));
    c = mix(col, vec3(0.05, 0.05, 0.055), o * 0.9);
    glow += vec3(0.75, 0.8, 0.85) * o * uNight * 0.18;
  }
  if (st < 0.5 && (kind == 3 || kind == 2) && L > 3.2) { // garage door
    float d = band(u, 0.45, L - 0.45, pu) * band(v, -1.0, 2.25, pv);
    vec3 dc = pick(r1, vec3(0.78), vec3(0.62, 0.60, 0.55), vec3(0.45, 0.33, 0.26), vec3(0.70, 0.72, 0.70));
    c = mix(c, dc * (1.0 - 0.18 * near * band(fract(v / 0.55), 0.0, 0.09, pv / 0.55)), d);
  }
  if (shop && v < 4.1) { // shopfront
    float m = max(1.0, floor(L / 6.5)), sw = L / m, iS = floor(u / sw), us = u - iS * sw;
    vec2 q = vec2(iS + sd, floor(L));
    vec3 sign = pick(h21(q), vec3(0.42, 0.08, 0.07), vec3(0.05, 0.19, 0.30), vec3(0.06, 0.24, 0.16), vec3(0.62, 0.44, 0.10)) * (0.7 + 0.6 * h21(q + 2.0));
    vec3 pier = mix(wall, trim, 0.25);
    float inb = band(us, 0.3, sw - 0.3, pu);
    float mu = band(fract((us - 0.3) / 1.7), 0.0, 0.045, pu / 1.7) * step(us, sw - 0.6);
    float gl = inb * band(v, 0.5, 3.0, pv) * (1.0 - mu);
    // Shelves of goods behind the glass.
    vec2 gd = vec2(floor(us / 0.34), floor(v / 0.62));
    float item = h21(gd + q), sh = band(fract(us / 0.34), 0.12, 0.88, pu / 0.34) * band(fract(v / 0.62), 0.06, 0.25 + 0.6 * item, pv / 0.62) * step(0.3, item) * step(v, 2.3) * near;
    vec3 inside = mix(vec3(0.06, 0.058, 0.055), vec3(0.17, 0.145, 0.11), smoothstep(0.4, 3.0, v));
    inside = mix(inside, pick(h21(gd * 1.7 + q), vec3(0.36, 0.12, 0.08), vec3(0.10, 0.22, 0.28), vec3(0.42, 0.34, 0.16), vec3(0.30, 0.30, 0.28)) * 0.7, sh);
    c = mix(pier, vec3(0.10, 0.10, 0.10), inb * band(v, 0.0, 3.05, pv));
    c = mix(c, mix(inside, refl, fres * 0.85), gl);
    if (sw > 3.4) { // the door, at the right end; buildProps in world/build/props.ts knows where
      float dx = us - sw + 1.1;
      c = mix(c, mix(pier, sign, 0.6) * 0.5, band(dx, -0.6, 0.6, pu) * band(v, 0.0, 3.05, pv));
      c = mix(c, mix(vec3(0.085, 0.08, 0.072), refl, fres * 0.8), band(dx, -0.45, 0.45, pu) * (band(v, 0.3, 2.14, pv) + band(v, 2.3, 2.94, pv)));
      c = mix(c, vec3(0.62, 0.60, 0.54), band(dx, -0.4, -0.35, pu) * band(v, 0.85, 1.4, pv));
      gl *= 1.0 - band(dx, -0.6, 0.6, pu) * 0.6;
    }
    float sg = inb * band(v, 3.15, 3.85, pv);
    c = mix(c, sign, sg);
    c = mix(c, vec3(0.86, 0.83, 0.75), sg * band(v, 3.36, 3.64, pv) * band(us, sw * 0.5 - 1.5, sw * 0.5 + 1.5, pu) * step(0.42, fract(us * 2.6 + h21(q) * 3.0)) * 0.9);
    float open = step(h21(q + 4.0), 0.72);
    glow += uNight * open * (gl * vec3(1.0, 0.78, 0.48) * (0.20 + 0.30 * smoothstep(0.3, 3.0, v) + inside * 1.5) + sg * sign * 1.3);
    if (h21(q + 6.0) < 0.45) { // awning
      vec3 aw = mod(floor(us / 0.45), 2.0) < 1.0 ? sign * 1.25 : vec3(0.80, 0.77, 0.70);
      c = mix(c, aw * mix(0.7, 1.1, (v - 2.45) / 0.7), inb * band(v, 2.45, 3.15, pv));
    }
  }
  if (door) {
    vec3 dc = pick(r2, vec3(0.05, 0.12, 0.09), vec3(0.28, 0.06, 0.05), vec3(0.06, 0.09, 0.16), vec3(0.24, 0.13, 0.07));
    float dy = v - b0;
    c = mix(c, trim, band(du, -0.78, 0.78, pu) * band(dy, -0.1, 2.75, pv));
    c = mix(c, dc, band(du, -0.52, 0.52, pu) * band(dy, 0.0, 2.1, pv));
    c = mix(c, mix(dark, refl, fres), band(du, -0.3, 0.3, pu) * band(dy, 1.0, 1.85, pv) + band(du, -0.52, 0.52, pu) * band(dy, 2.2, 2.6, pv));
    glow += uNight * LAMP * 0.5 * exp(-(du * du * 1.4 + (dy - 2.5) * (dy - 2.5) * 0.9));
  }
  // Contact shade at the foot of the wall and under the cornice.
  if (ground) c *= mix(0.70, 1.0, smoothstep(-0.2, 1.7, v));
  if (stone) c *= 1.0 - 0.22 * band(v, H - 1.25, H - 0.62, max(pv, 0.25));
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
  else if (k == 45) { vec2 f = fract(w / 0.07) - 0.5; c *= 0.9 + 0.1 * n2 + (1.0 - smoothstep(0.01, 0.03, px)) * 0.3 * (0.4 - smoothstep(0.02, 0.09, dot(f, f))); } // ribbed plate at a crosswalk
  else if (k == 46 || k == 47) { // bricks in herringbone, 12 by 24 cm: cells of four kinds, two lie across and two along
    vec2 q = w / 0.12, i = floor(q), f = fract(q); float m = mod(i.x - i.y, 4.0), u, v; vec2 id = i;
    if (m < 0.5) { u = f.x; v = f.y; } else if (m < 1.5) { u = 1.0 + f.x; v = f.y; id.x -= 1.0; } else if (m < 2.5) { u = 1.0 + f.y; v = f.x; id.y -= 1.0; } else { u = f.y; v = f.x; }
    float near = 1.0 - smoothstep(0.03, 0.11, px), r = h21(id);
    c *= 0.90 + 0.10 * n1 + 0.08 * n2 + near * (k == 46 ? 0.42 : 0.24) * (r - 0.5);
    if (k == 46) c = mix(c, c * vec3(0.72, 0.70, 0.86), near * step(0.82, r));
    c *= 1.0 - 0.38 * near * (1.0 - smoothstep(0.05, 0.05 + 0.04 + px * 4.0, min(min(u, 2.0 - u), min(v, 1.0 - v))));
    hold = 0.86;
  }
  else if (k == 48) { // brick pavers, with a pale band every few metres
    float r = floor(w.y / 0.115), u = w.x / 0.23 + r * 0.5, t = h21(vec2(floor(u), r));
    c *= 0.93 + 0.08 * n1 + 0.06 * n2; c = mix(c, c * mix(vec3(0.74, 0.76, 0.80), vec3(1.16, 1.04, 0.98), t), 0.25 + 0.75 * fine);
    c *= 1.0 - 0.20 * fine * max(1.0 - band(fract(w.y / 0.115), 0.07, 1.2, px / 0.115), 1.0 - band(fract(u), 0.035, 1.2, px / 0.23));
    vec2 b = abs(fract((w + 1.3) / 5.6) - 0.5) * 5.6; c = mix(c, vec3(0.60, 0.44, 0.31), 0.75 * (1.0 - smoothstep(0.25, 0.9, px)) * (1.0 - clamp((min(b.x, b.y) - 0.12) / px + 0.5, 0.0, 1.0)));
    hold = 0.86;
  }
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
  } else if (k == 22 || k == 42) { // boards, 42 for those that lie across
    if (k == 42) q = q.yx;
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
  else if (k == 27 || k == 41 || k == 46) { // chain link, square mesh, welded wire
    bool link = k == 27;
    vec2 f = abs(fract(k == 27 ? vec2(q.x + q.y, q.x - q.y) / 0.075 : q / (k == 41 ? 0.055 : 0.075)) - 0.5);
    // Close up the wires, a little thicker with every metre so that they stay whole. Before they are as fine as the pixels, which would make
    // plaid, the fence turns into an even veil, one pixel in four; the change goes by blocks of pixels, not by chance, which would sparkle.
    vec2 P = floor(gl_FragCoord.xy), B = mod(floor(P * 0.5), 2.0);
    if (smoothstep(0.013, 0.027, px) > (B.x * 2.0 + abs(B.x - B.y)) * 0.25 + 0.125 ? mod(P.x, 2.0) + mod(P.y, 2.0) > 0.5 : max(f.x, f.y) < 0.5 - (k == 41 ? 0.055 + px * 2.5 : 0.035 + px * 5.0)) discard;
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
  } else if (k == 44) { // old paint on steel: dull, streaked by rain, rusty in places
    vec3 R = reflect(-V, n);
    c *= 0.90 + 0.13 * n1 + mid * 0.14 * (vnoise(vec2(q.x * 7.0, q.y * 0.9)) - 0.5) + near * 0.06 * (h21(floor(q * 70.0)) - 0.5);
    c = mix(c, vec3(0.16, 0.07, 0.035), mid * 0.5 * smoothstep(0.66, 0.86, vnoise(q * vec2(3.4, 2.2) + 11.0)) * smoothstep(0.45, 0.8, vnoise(q * 0.6 + 5.0)));
    glow = skyAt(R) * max(R.y, 0.0) * (0.02 + 0.22 * pow(1.0 - abs(dot(n, V)), 4.0));
  } else if (k == 38) { // rock-faced blocks in courses: light on the upper half of each stone, a shadow under its belly
    float h = 0.32, r = floor(q.y / h), w = 0.62 + 0.34 * h11(r * 3.1 + 1.0), u = q.x / w + h11(r + 5.0) * 7.0, v = fract(q.y / h), b = h21(vec2(floor(u), r)), e = vnoise(q * vec2(5.0, 9.0) + b * 40.0);
    c *= 0.93 + 0.08 * n1 + mid * (0.20 * (b - 0.5) + 0.22 * (e - 0.5) + 0.16 * smoothstep(0.35, 0.8, v + 0.25 * (e - 0.5)) - 0.12);
    c *= 1.0 - 0.34 * mid * max(1.0 - band(v, 0.09, 1.2, px / h), 0.7 * (1.0 - band(fract(u), 0.035, 1.2, px / w)));
  } else if (k == 40) { glow = c * vec3(0.94, 0.98, 1.0) * 0.42 * (1.0 - uNight); // milky sheet with the day behind it
  } else if (k == 39) { // sheet metal with rows of square holes
    vec2 g = fract(q / vec2(0.1, 0.125)); c *= 0.84 + mid * (0.16 - 0.56 * band(g.x, 0.24, 0.76, px / 0.1) * band(g.y, 0.22, 0.78, px / 0.125));
  }
}
`;
