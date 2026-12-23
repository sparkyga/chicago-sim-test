/** Shapes and postures. A vertex looks itself up in the table of its kind (see skin.ts), then bends at every joint between
 *  it and the body. The number of the joint it hangs on runs on from one joint to the next, so skins bend smoothly. */
const JOINTS = /* glsl */ `
uniform highp sampler2D uSkin;
attribute vec4 g0, g1, g2, g3, g4, g5, g6;
vec3 pv, nv, ov, cv; vec2 mv; float kv, jv; int row;
vec3 joint(int i) { return texelFetch(uSkin, ivec2(i, row + 4), 0).xyz; }
/** Turns about a joint: nose up, to the left, right side down. */
void up(vec3 o, float a) { float c = cos(a), s = sin(a); vec3 d = pv - o; pv = o + vec3(d.x * c - d.y * s, d.x * s + d.y * c, d.z); nv = vec3(nv.x * c - nv.y * s, nv.x * s + nv.y * c, nv.z); }
void left(vec3 o, float a) { float c = cos(a), s = sin(a); vec3 d = pv - o; pv = o + vec3(d.x * c + d.z * s, d.y, d.z * c - d.x * s); nv = vec3(nv.x * c + nv.z * s, nv.y, nv.z * c - nv.x * s); }
void bank(vec3 o, float a) { float c = cos(a), s = sin(a); vec3 d = pv - o; pv = o + vec3(d.x, d.y * c - d.z * s, d.z * c + d.y * s); nv = vec3(nv.x, nv.y * c - nv.z * s, nv.z * c + nv.y * s); }
float part(float from) { return clamp(jv - from, 0.0, 1.0); }
/** Read the vertex, somewhere between the two shapes of its kind. */
void read(float open, float fan) {
  int v = int(position.x + 0.5);
  row = int(g1.w + 0.5) * 5;
  vec4 a = texelFetch(uSkin, ivec2(v, row), 0), b = texelFetch(uSkin, ivec2(v, row + 1), 0), m = texelFetch(uSkin, ivec2(v, row + 2), 0), n = texelFetch(uSkin, ivec2(v, row + 3), 0);
  jv = a.w;
  float k = jv > 10.5 && jv < 11.5 ? fan : open;
  ov = a.xyz; pv = mix(a.xyz, b.xyz, k); nv = mix(m.xyz, n.xyz, k);
  vec3 c = floor(vec3(b.w / 65536.0, mod(b.w / 256.0, 256.0), mod(b.w, 256.0)));
  cv = pow(c / 255.0, vec3(2.2));
  kv = floor(m.w / 65536.0);
  float q = k > 0.5 ? m.w : n.w; // folded feathers lie the other way round
  mv = floor(vec2(mod(q / 256.0, 256.0), mod(q, 256.0))) / 255.0;
}
void place() {
  up(joint(0), g1.x); bank(joint(0), g1.y);
  float a = g0.w + 1.5707963, c = cos(a), s = sin(a);
  pv *= g1.z;
  pv = vec3(pv.x * c + pv.z * s, pv.y, pv.z * c - pv.x * s) + g0.xyz; nv = normalize(vec3(nv.x * c + nv.z * s, nv.y, nv.z * c - nv.x * s));
}
`;

/** Joints: 0 body, 1 and 2 neck, 3 head, 4 lower bill, 5 to 7 right wing, 8 to 10 left wing, 11 tail, 12 to 14 right leg, 15 to 17 left leg. */
export const FOWL = /* glsl */ `${JOINTS}
void pose() {
  read(g3.x, g5.w);
  bool leg = jv > 11.5;
  if (jv < 4.5) {
    if (jv > 3.5) up(joint(4), -g5.z);
    pv.x += g5.y * smoothstep(0.0, 2.0, jv);
    float w = part(2.0);
    left(joint(3), g2.w * 0.62 * w); up(joint(3), g2.z * w);
    w = part(1.0); left(joint(2), g2.w * 0.38 * w); up(joint(2), g2.y * w);
    up(joint(1), g2.x * part(0.0));
  } else if (jv < 10.5) {
    bool r = jv < 7.5; float d = r ? 1.0 : -1.0; int o = r ? 5 : 8;
    float w = part(r ? 6.0 : 9.0) * g3.x;
    left(joint(o + 1), -g3.w * d * w); bank(joint(o + 1), -g3.z * d * w);
    bank(joint(o), -g3.y * d * g3.x);
  } else if (!leg) { up(joint(11), g6.x); }
  else {
    bool r = jv < 14.5; int o = r ? 12 : 15; float h = r ? g4.x : g4.z, k = r ? g4.y : g4.w;
    up(joint(o + 2), -(h + k) * part(float(o + 1)) * (1.0 - 0.7 * g3.x)); // the foot stays level
    up(joint(o + 1), k * part(float(o))); up(joint(o), h);
    pv.y = mix(pv.y, joint(0).y * 0.8, g6.y * 0.9);
  }
  if (!leg) { up(joint(0), g5.x); bank(joint(0), g6.z); }
  place();
}
`;

/** Joints: 0 hips, 1 chest, 2 neck, 3 head, 4 and 5 ears, 6 to 8 right foreleg, 9 to 11 left, 12 to 14 right hind leg, 15 to 17 left, 18 to 20 tail. */
export const BEAST = /* glsl */ `${JOINTS}
void pose() {
  read(0.0, 0.0);
  bool hind = jv > 11.5 && jv < 17.5;
  float chest = jv < 5.5 ? part(0.0) : jv < 11.5 ? 1.0 : 0.0;
  if (jv < 5.5) {
    if (jv > 3.5) up(joint(jv < 4.5 ? 4 : 5), g2.w);
    float w = part(2.0); left(joint(3), g2.z * 0.6 * w); up(joint(3), g2.y * w);
    w = part(1.0); left(joint(2), g2.z * 0.4 * w); up(joint(2), g2.x * w);
  } else if (jv < 17.5) {
    int o = jv < 8.5 ? 6 : jv < 11.5 ? 9 : jv < 14.5 ? 12 : 15; float h = o == 6 ? g3.x : o == 9 ? g3.z : o == 12 ? g4.x : g4.z, k = o == 6 ? g3.y : o == 9 ? g3.w : o == 12 ? g4.y : g4.w;
    up(joint(o + 2), -0.6 * (h + k) * part(float(o + 1)));
    up(joint(o + 1), k * part(float(o))); up(joint(o), h);
  } else {
    up(joint(19), -g5.w * part(18.0)); left(joint(18), g6.x); up(joint(18), -g5.z);
  }
  up(joint(1), g5.y * chest);
  if (!hind) up(joint(0), g5.x);
  bank(joint(0), g6.z);
  place();
}
`;

/** Plumage and fur, by the number each part carries. `vOP` is the place on the resting body in metres, `vMk` runs along and across a part. */
export const COATS = /* glsl */ `
varying vec3 vCol, vOP; varying vec2 vMk; flat varying float vCoat, vWho;
float stripe(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
void coat(inout vec3 c, inout vec3 glow, int k, vec3 n, vec3 V) {
  float px = max(length(fwidth(vOP)) * 0.6, 1e-5), near = 1.0 - smoothstep(0.0008, 0.004, px), mid = 1.0 - smoothstep(0.003, 0.014, px);
  vec3 q = vOP + vWho * vec3(3.1, 1.3, 2.2);
  vec2 m = vMk, w = max(fwidth(vMk), 0.004);
  float graze = 1.0 - abs(dot(n, V));
  if (k == 2 || k == 16) { // an eye with a pupil and a spark
    float d = length(m - 0.5) * 2.0, e = max(w.x, w.y) * 2.0;
    c = mix(vec3(0.012), c, smoothstep(0.62 - e, 0.62 + e, d));
    glow += vec3(0.7) * smoothstep(0.95, 0.99, dot(reflect(-V, n), normalize(uSunDir + V * 0.7 + vec3(0.0, 0.5, 0.0))));
    if (k == 16) glow += vec3(3.0, 2.3, 0.8) * uNight * smoothstep(0.05, 0.6, dot(n, V)); // four-legged ones: it throws the light back
  } else if (k == 1) c *= 0.93 + 0.09 * vnoise3(q * 60.0) + near * 0.10 * (vnoise3(q * vec3(90.0, 240.0, 240.0)) - 0.5);
  else if (k == 3) { // the neck of a pigeon: green from here, purple from there
    float s = dot(n, V) + 0.35 * (vnoise3(q * 70.0) - 0.5);
    float a = smoothstep(0.05, 0.42, m.y) * (1.0 - smoothstep(0.80, 1.0, m.y));
    c = mix(c, mix(vec3(0.17, 0.05, 0.16), vec3(0.03, 0.17, 0.10), smoothstep(0.35, 0.75, s)), 0.8 * a);
    glow += skyAt(reflect(-V, n)) * vec3(0.10, 0.15, 0.13) * (0.4 + graze) * a;
  } else if (k == 4 || k == 5) { // pigeon wings: two dark bars, or checks
    float e = w.x * 0.8;
    vec3 dark = vec3(0.035, 0.036, 0.045);
    if (k == 4) c = mix(c, dark, max(stripe(m.x, 0.50, 0.60, e), stripe(m.x, 0.78, 0.90, e)) * (1.0 - smoothstep(0.42, 0.56, m.y)) * smoothstep(0.02, 0.12, m.y));
    else { vec2 g = vec2(m.x * 10.0, m.y * 21.0); g.x += 0.5 * step(1.0, mod(g.y, 2.0)); c = mix(c, dark, mid * step(0.42, h21(floor(g) + 3.0)) * step(0.25, fract(g.x)) * step(m.y, 0.55) + 0.55 * (1.0 - mid) * step(m.y, 0.55)); }
    c = mix(c, dark * 1.6, smoothstep(0.50, 0.66, m.y) * (0.75 + 0.25 * smoothstep(0.2, 0.9, m.x)));
    c *= 1.0 - near * 0.16 * step(0.86, fract(m.y * 17.0)) * smoothstep(0.4, 0.6, m.x);
  } else if (k == 6) { // gull: black tips with two white spots
    float tip = smoothstep(0.70, 0.74, m.y + 0.10 * (m.x - 0.5));
    c = mix(c, vec3(0.030), tip);
    c = mix(c, vec3(0.72), tip * mid * (smoothstep(0.055, 0.035, length((m - vec2(0.42, 0.86)) * vec2(0.45, 1.0))) + smoothstep(0.045, 0.025, length((m - vec2(0.5, 0.95)) * vec2(0.4, 1.0)))));
    c = mix(c, vec3(0.75), (1.0 - tip) * smoothstep(0.88, 0.94, m.x));
    c *= 1.0 - near * 0.10 * step(0.88, fract(m.y * 19.0)) * smoothstep(0.35, 0.55, m.x);
  } else if (k == 7) { // rows of feathers with pale edges, on the back more than below
    vec2 g = vec2(q.x * 30.0, (abs(q.z) + q.y) * 30.0); g.x += 0.5 * mod(floor(g.y), 2.0);
    float r = fract(g.y), a = abs(fract(g.x) - 0.5), on = mid * smoothstep(-0.45, 0.2, n.y);
    c *= 0.90 + 0.13 * vnoise3(q * 14.0);
    c = mix(c, c * 1.55 + 0.008, on * smoothstep(0.60, 0.85, r + a * 0.4) * 0.85);
    c *= 1.0 - 0.18 * on * smoothstep(0.0, 0.25, 0.25 - r);
  } else if (k == 8) { // Canada goose: black, with a white strap under the chin
    float s = length((vOP.xy - vec2(0.262, 0.796)) / vec2(0.027, 0.029)), e = (0.02 + px * 30.0);
    c = mix(c, vec3(0.78, 0.77, 0.73), 1.0 - smoothstep(1.0 - e, 1.0 + e, s));
    c *= 0.9 + 0.2 * vnoise3(q * 40.0);
    glow += skyAt(reflect(-V, n)) * 0.05 * graze;
  } else if (k == 9) { // drake: bottle green over a white collar and a chestnut breast
    float g = smoothstep(0.40 - w.y, 0.40 + w.y, m.y);
    c = mix(mix(vec3(0.145, 0.045, 0.022), vec3(0.75), smoothstep(0.32 - w.y, 0.32 + w.y, m.y)), mix(c, vec3(0.012, 0.10, 0.10), smoothstep(0.3, 0.9, graze)), g);
    glow += skyAt(reflect(-V, n)) * vec3(0.05, 0.20, 0.12) * (0.35 + 1.2 * graze * graze) * g;
  } else if (k == 10) { // duck wing: a blue patch between two white lines
    float b = stripe(m.y, 0.20, 0.46, 0.01) * smoothstep(0.60, 0.64, m.x);
    c *= 0.92 + 0.12 * vnoise(m * vec2(9.0, 40.0));
    c = mix(c, vec3(0.70), b * (1.0 - smoothstep(0.94, 0.97, m.x)));
    c = mix(c, vec3(0.03, 0.06, 0.28) + 0.08 * skyAt(reflect(-V, n)), b * stripe(m.x, 0.68, 0.88, w.x));
    c = mix(c, c * 0.6, smoothstep(0.55, 0.75, m.y));
  } else if (k == 11) { c = mix(c, c * 0.24, stripe(m.y, 0.74, 0.93, w.y)); c *= 0.95 + 0.08 * vnoise3(q * 80.0); } // dark band at the end of the tail
  else if (k == 12) c = mix(c, vec3(0.02), stripe(m.y, 0.60, 0.80, w.y)); // ring on the bill
  else if (k == 13) { // monarch: black veins that spread from the body, white dots along the edge
    vec2 r = vOP.xy - vec2(0.006, 0.012); float a = atan(r.y, r.x) * 3.4, l = length(r);
    float rim = max(smoothstep(0.84, 0.88, m.x), max(smoothstep(0.86, 0.90, m.y), 1.0 - smoothstep(0.02, 0.05, m.x))), vein = 1.0 - smoothstep(0.07, 0.13, abs(fract(a) - 0.5) * min(1.0, l * 40.0));
    c = mix(c, vec3(0.014), max(rim, vein * 0.95 * mid));
    c = mix(c, vec3(0.8), rim * mid * step(m.y, 0.88) * (1.0 - smoothstep(0.16, 0.26, length(vec2(fract(m.y * 17.0) - 0.5, (m.x - 0.935) * 7.0)))));
    glow += c * 0.12;
  } else if (k == 14 || k == 15) { // fur, and fur with frosted ends
    float h = vnoise3(q * vec3(90.0, 260.0, 260.0));
    c *= 0.90 + 0.13 * vnoise3(q * 34.0) + near * 0.24 * (h - 0.45);
    if (k == 15) c = mix(c, vec3(0.62, 0.60, 0.56), smoothstep(0.42, 0.95, graze + 0.25 * (h - 0.5)) * 0.75);
  }
  if (k != 13) c *= 0.76 + 0.24 * smoothstep(-0.8, 0.3, n.y); // the belly sits in its own shade
  glow += c * 0.045 * uNight; // so that they can be told from the lawn by night
}
`;

/** Shadow of a small body: darkest right under it, and stretched away from the sun. */
export const SHADE = [/* glsl */ `
attribute vec4 at, size; // place and yaw; half length, half width, height (negative in the shade), strength
attribute vec2 lie; // rise of the ground to the east and to the south
uniform vec3 uSunDir, uSunCol;
varying vec2 vP; flat varying vec2 vS, vK; varying float vD;
void main() {
  float sun = size.z > 0.0 ? clamp(dot(uSunCol, vec3(0.5)), 0.0, 1.0) : 0.0, tall = abs(size.z), a = at.w + 1.5707963, m = max(size.x, size.y) * 1.35;
  vec2 s = -uSunDir.xz / max(uSunDir.y, 0.32) * tall * step(0.01, sun), d = length(s) > 1e-4 ? normalize(s) : vec2(1.0, 0.0), e = vec2(-d.y, d.x);
  vec2 p = d * (position.x > 0.0 ? length(s) + m : -m) + e * position.z * m;
  vP = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)) / size.xy; vS = vec2(s.x * cos(a) - s.y * sin(a), s.x * sin(a) + s.y * cos(a)) / size.xy;
  vK = vec2(size.w, sun);
  vec4 q = viewMatrix * vec4(at.x + p.x, at.y + 0.007 + dot(p, lie), at.z + p.y, 1.0);
  vD = -q.z;
  gl_Position = projectionMatrix * q;
}`, /* glsl */ `
uniform vec2 uFog; varying vec2 vP; flat varying vec2 vS, vK; varying float vD;
void main() {
  float t = clamp(dot(vP, vS) / max(dot(vS, vS), 1e-6), 0.0, 1.0), r = length(vP - vS * t);
  float a = max(0.34 * smoothstep(1.25, 0.1, length(vP)), 0.46 * vK.y * smoothstep(1.12, 0.62 + 0.0 * t, r) * (1.0 - 0.35 * t)) * vK.x * exp(-max(vD - uFog.x, 0.0) * uFog.y);
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.03, 0.035, 0.05, a);
  #include <colorspace_fragment>
}`];
