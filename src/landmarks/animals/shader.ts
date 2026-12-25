/** Skins on bones. A vertex looks itself up in the table of its kind (see skin.ts): its place in rest, folded and with spread wings, and the two bones it hangs
 *  on. The bones were worked out by the processor (src/anim) and lie in a second table, a row for every animal, seen from the animal's own place. */
export const SKINNED = /* glsl */ `
uniform highp sampler2D uSkin, uBones; uniform float uTail;
attribute vec4 g0, g1, g2; // place and size; look, row of its bones, who, spread; tail fanned out, coat, height of its hips
vec3 pv, nv, ov, cv; vec2 mv; float kv, on;
void pose() {
  int v = int(position.x + 0.5), row = int(g1.x + 0.5) * 4, r = int(g1.y + 0.5);
  vec4 a = texelFetch(uSkin, ivec2(v, row), 0), b = texelFetch(uSkin, ivec2(v, row + 1), 0), m = texelFetch(uSkin, ivec2(v, row + 2), 0), n = texelFetch(uSkin, ivec2(v, row + 3), 0);
  float ja = floor(a.w / 65536.0), jb = floor(mod(a.w, 65536.0) / 1024.0), w = mod(a.w, 1024.0) / 1023.0, k = ja == uTail ? g2.x : g1.w;
  ov = a.xyz; vec3 p = mix(a.xyz, b.xyz, k), q = mix(m.xyz, n.xyz, k);
  vec3 c = floor(vec3(b.w / 65536.0, mod(b.w / 256.0, 256.0), mod(b.w, 256.0)));
  cv = pow(c / 255.0, vec3(2.2));
  kv = floor(m.w / 65536.0);
  float u = k > 0.5 ? m.w : n.w; // folded feathers lie the other way round
  mv = floor(vec2(mod(u / 256.0, 256.0), mod(u, 256.0))) / 255.0;
  int A = int(ja) * 3, B = int(jb) * 3;
  vec4 r0 = texelFetch(uBones, ivec2(A, r), 0), r1 = texelFetch(uBones, ivec2(A + 1, r), 0), r2 = texelFetch(uBones, ivec2(A + 2, r), 0);
  if (w > 0.0) { r0 = mix(r0, texelFetch(uBones, ivec2(B, r), 0), w); r1 = mix(r1, texelFetch(uBones, ivec2(B + 1, r), 0), w); r2 = mix(r2, texelFetch(uBones, ivec2(B + 2, r), 0), w); }
  vec4 h = vec4(p, 1.0);
  pv = vec3(dot(r0, h), dot(r1, h), dot(r2, h)) * g0.w + g0.xyz;
  nv = normalize(vec3(dot(r0.xyz, q), dot(r1.xyz, q), dot(r2.xyz, q)));
  on = 0.0;
  if (g2.y > 0.5) { // a coat lies on the back and over the shoulders, a finger thick, and leaves the hind legs free
    vec2 o = ov.xy / g2.z; on = max(ja, jb) < 2.5 || o.x > 0.12 ? 1.0 : 0.0;
    pv += nv * on * 0.022 * g2.z * g0.w * smoothstep(-0.56, -0.46, o.x) * smoothstep(0.46, 0.38, o.x) * smoothstep(0.62, 0.74, o.y);
  }
}
`;

/** Plumage and fur, by the number each part carries. `vOP` is the place on the resting body in metres, `vMk` runs along and across a part. */
export const COATS = /* glsl */ `
varying vec3 vCol, vOP; varying vec2 vMk; varying float vOn; flat varying float vCoat, vWho; flat varying vec2 vDress;
float stripe(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
/** What a dog wears in the cold: red plaid, quilted navy, olive, a knitted one with rings, a yellow one for the rain. */
void dress(inout vec3 c, vec3 n) {
  vec2 o = vOP.xy / vDress.y; float w = max(fwidth(o.x), fwidth(o.y)) + 0.004, hem = 0.70 + 0.10 * smoothstep(0.10, -0.45, o.x), belt = stripe(o.x, -0.12, -0.05, w) * step(o.y, hem);
  float in_ = smoothstep(0.5, 0.6, vOn) * stripe(o.x, -0.50, 0.40, w) * max(smoothstep(hem - w, hem + w, o.y), belt); if (in_ <= 0.0) return;
  int k = int(vDress.x + 0.5); vec3 q; float soft = 1.0 - smoothstep(0.02, 0.08, w);
  if (k == 1) { vec2 g = step(0.5, fract(vec2(o.x, o.y + abs(vOP.z) / vDress.y) * 7.0)); q = mix(vec3(0.30, 0.022, 0.018), vec3(0.03, 0.012, 0.014), 0.5 * (g.x + g.y) * mix(0.8, 1.0, soft)); }
  else if (k == 2) q = vec3(0.022, 0.042, 0.11) * (1.0 - 0.45 * soft * (1.0 - smoothstep(0.0, 0.14, abs(fract(o.x * 6.0) - 0.5))));
  else if (k == 3) q = vec3(0.085, 0.10, 0.045);
  else if (k == 4) q = mix(vec3(0.42, 0.38, 0.32), vec3(0.10, 0.16, 0.20), step(0.62, fract(o.x * 5.0 + 0.2)));
  else q = vec3(0.62, 0.43, 0.03);
  float edge = max(1.0 - smoothstep(0.012, 0.03, abs(o.y - hem) + step(0.5, belt)), max(1.0 - smoothstep(0.012, 0.03, abs(o.x + 0.50)), 1.0 - smoothstep(0.02, 0.05, abs(o.x - 0.40))));
  q *= mix(1.0, 0.55, edge) * (0.80 + 0.20 * smoothstep(-0.6, 0.4, n.y)); c = mix(c, q, in_);
}
void coat(inout vec3 c, inout vec3 glow, int k, vec3 n, vec3 V) {
  float px = max(length(fwidth(vOP)) * 0.6, 1e-5), near = 1.0 - smoothstep(0.0008, 0.004, px), mid = 1.0 - smoothstep(0.003, 0.014, px);
  vec3 q = vOP + vWho * vec3(3.1, 1.3, 2.2);
  vec2 m = vMk, w = max(fwidth(vMk), 0.004);
  float graze = 1.0 - abs(dot(n, V));
  if (k == 2 || k == 16) { // an eye with a pupil and a spark
    float d = length(m - 0.5) * 2.0, e = max(w.x, w.y) * 2.0, cat = step(c.r * 1.8, c.g);
    c = mix(vec3(0.012), c, smoothstep(0.62 - e, 0.62 + e, d));
    glow += vec3(0.7) * smoothstep(0.95, 0.99, dot(reflect(-V, n), normalize(uSunDir + V * 0.7 + vec3(0.0, 0.5, 0.0))));
    if (k == 16) glow += mix(vec3(3.0, 2.3, 0.8), vec3(0.7, 2.6, 0.9), cat) * uNight * smoothstep(0.05, 0.6, dot(n, V)); // four-legged ones: it throws the light back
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
  } else if (k == 8) { // Canada goose: a black neck that ends in a clean line over the pale breast, and a white strap under the chin
    float s = length((vOP.xy - vec2(0.262, 0.731)) / vec2(0.027, 0.029)), e = (0.02 + px * 30.0);
    c = mix(vec3(0.60, 0.53, 0.43), vec3(0.011, 0.010, 0.012), smoothstep(0.17 - w.y, 0.17 + w.y, m.y));
    c = mix(c, vec3(0.78, 0.77, 0.73), 1.0 - smoothstep(1.0 - e, 1.0 + e, s));
    c *= 0.9 + 0.2 * vnoise3(q * 40.0);
    glow += skyAt(reflect(-V, n)) * 0.05 * graze;
  } else if (k == 9) { // drake: bottle green over a white collar and a chestnut breast
    float g = smoothstep(0.40 - w.y, 0.40 + w.y, m.y);
    c = mix(mix(vec3(0.145, 0.045, 0.022), vec3(0.75), smoothstep(0.32 - w.y, 0.32 + w.y, m.y)), mix(vec3(0.002, 0.066, 0.034), vec3(0.012, 0.10, 0.10), smoothstep(0.3, 0.9, graze)), g);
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
  } else if (k == 14 || k == 15 || k == 17) { // fur, and fur with frosted ends
    float h = vnoise3(q * vec3(90.0, 260.0, 260.0));
    c *= 0.90 + 0.13 * vnoise3(q * 34.0) + near * 0.24 * (h - 0.45);
    if (k == 17) { // a tabby: rings round the legs and the tail, bent stripes down the flanks, a dark line along the back
      float up = step(0.12, q.y), f = vOP.x * 132.0 + vOP.y * 34.0 + 2.2 * vnoise3(q * 26.0), s = mix(sin(vOP.y * 210.0), sin(f), up), e = fwidth(f) + 0.12; if (vOP.x < -0.20) s = sin(vOP.x * 190.0);
      c = mix(c, c * vec3(0.46, 0.43, 0.41), smoothstep(0.25 - e, 0.25 + e, s) * smoothstep(-0.55, -0.1, n.y) * mid + 0.4 * (1.0 - mid) * step(-0.2, n.y));
    }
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
