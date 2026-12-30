/** Who sits behind the windows of a car. There is nobody and nothing in the mesh: for every pixel of glass the shader follows the look through it, in the frame of the car (+x ahead, +y up, +z right),
 *  and works out whether it meets a seat, the dashboard, a head, a shoulder or an arm that turns the wheel. That costs no triangles and no draw calls, and only the pixels of windows close by. */

/** Where the cabin of a body is: foot of the rear window, rear and front edge of the roof, foot of the windshield; belt line, roof, half the width. */
export interface Cabin { x: readonly [number, number, number, number]; belt: number; roof: number; half: number }
/** How far away people can be made out, and from where on a window is only dark. */
export const SEEN = [30, 46] as const;

const f = (n: number) => n.toFixed(4), rgb = (h: number) => `vec3(${[16, 8, 0].map((s) => f(Math.pow(((h >> s) & 255) / 255, 2.2))).join(', ')})`;
const SKIN = [0xf3cfb3, 0xe0ac86, 0xc78a5f, 0x9a6038, 0x6b4028, 0x4b2c1c], HAIR = [0x1d1713, 0x3a2719, 0x6b4a2c, 0xa8885a, 0x8d8d8d, 0x24201e], SHIRT = [0x8a4a46, 0x3f5677, 0x5f7a64, 0xc9b57a, 0x6b6f76, 0xe4dfd2, 0x2e3440, 0xb4623a];

/** For the vertex shader. `cabinAt(p)` is called with the place on the car before it is turned into the world; `eye` is where the camera is in its frame. */
export const CABIN_V = /* glsl */ `
attribute vec4 who;  // seed, or -1 for nobody; how far the wheel is turned to the left; leaning forward; 1 front seat taken, 2 right rear, 4 left rear
varying vec3 vIn; flat varying vec3 vEye; flat varying vec4 vWho;
/** From the world into the frame of a thing at p.xyz with heading p.w, pitch, roll and size. */
vec3 homeward(vec3 q, vec4 p, float pitch, float roll, float size) {
  q -= p.xyz; float a = p.w + 1.5707963, c = cos(a), s = sin(a); q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c);
  c = cos(pitch); s = sin(pitch); q.xy = vec2(q.x * c + q.y * s, q.y * c - q.x * s); c = cos(roll); s = sin(roll); q.yz = vec2(q.y * c + q.z * s, q.z * c - q.y * s);
  return q / max(size, 0.01);
}
`;

/** For the fragment shader, after skyAt and uNight are known. `cabin(body, dist)` gives what one sees through the glass; its fourth number is how much of it, from 0 far away to 1 close by. */
export const cabin = (all: readonly Cabin[]) => /* glsl */ `
varying vec3 vIn; flat varying vec3 vEye; flat varying vec4 vWho;
const vec4 CAB_X[${all.length}] = vec4[](${all.map((c) => `vec4(${c.x.map(f).join(', ')})`).join(', ')});
const vec3 CAB_Y[${all.length}] = vec3[](${all.map((c) => `vec3(${f(c.belt)}, ${f(c.roof)}, ${f(c.half)})`).join(', ')});
const vec3 C_SKIN[6] = vec3[](${SKIN.map(rgb).join(', ')}); const vec3 C_HAIR[6] = vec3[](${HAIR.map(rgb).join(', ')}); const vec3 C_SHIRT[8] = vec3[](${SHIRT.map(rgb).join(', ')});
vec3 rO, rD, hN, hC; float hT; // the look, and the nearest thing it meets: normal, colour, distance
void ball(vec3 c, vec3 r, vec3 col) {
  vec3 q = (rO - c) / r, e = rD / r; float a = dot(e, e), b = dot(q, e), k = b * b - a * (dot(q, q) - 1.0);
  if (k < 0.0) return; float t = (-b - sqrt(k)) / a; if (t > 0.0 && t < hT) { hT = t; hN = normalize((q + e * t) / r); hC = col; }
}
void limb(vec3 a, vec3 b, float r, vec3 col) {
  vec3 ba = b - a, oa = rO - a; float bb = dot(ba, ba), bd = dot(ba, rD), bo = dot(ba, oa), od = dot(rD, oa), A = bb - bd * bd, B = bb * od - bo * bd, k = B * B - A * (bb * dot(oa, oa) - bo * bo - r * r * bb);
  if (k < 0.0) return; float t = (-B - sqrt(k)) / A, y = clamp(bo + t * bd, 0.0, bb); vec3 c = a + ba * y / bb, oc = rO - c; B = dot(rD, oc); k = B * B - dot(oc, oc) + r * r;
  if (k < 0.0) return; t = -B - sqrt(k); if (t > 0.0 && t < hT) { hT = t; hN = (oc + rD * t) / r; hC = col; }
}
void slab(vec3 c, vec3 b, vec3 col) {
  vec3 m = 1.0 / rD, p = m * (rO - c), k = abs(m) * b, u = -p - k, v = k - p; float a = max(max(u.x, u.y), u.z), z = min(min(v.x, v.y), v.z);
  if (a > z || a < 0.0 || a > hT) return; hT = a; hN = -sign(rD) * step(u.yzx, u.xyz) * step(u.zxy, u.xyz); hC = col;
}
/** Somebody whose hips are at h. s says who; the head is turned to the left by a; w is the steering wheel's turn for whoever drives, 9 for a passenger. */
void sitter(vec3 h, float s, float a, float w, float fore) {
  { vec3 q = rO - h - vec3(0.12, 0.42, 0.0); float b = dot(q, rD); if (b * b - dot(q, q) + 0.45 < 0.0) return; } // not even near
  vec3 skin = C_SKIN[int(fract(s * 5.31) * 5.99)], hair = C_HAIR[int(fract(s * 11.7) * 5.99)], shirt = C_SHIRT[int(fract(s * 3.77) * 7.99)]; float tall = 0.05 * fract(s * 23.0) - 0.03, more = fract(s * 41.0);
  vec3 up = h + vec3(fore * 0.5, tall, 0.0);
  ball(up + vec3(-0.03, 0.22, 0.0), vec3(0.135, 0.36, 0.18), shirt); for (float z = -1.0; z < 2.0; z += 2.0) limb(h + vec3(-0.06, -0.02, 0.09 * z), h + vec3(0.42, 0.05, 0.13 * z), 0.075, vec3(0.03, 0.04, 0.065) + 0.05 * fract(s * 71.0)); ball(up + vec3(-0.015 + fore * 0.3, 0.48, 0.0), vec3(0.1, 0.085, 0.215), shirt); limb(up + vec3(0.0, 0.5, 0.0), up + vec3(0.03 + fore * 0.4, 0.63, 0.0), 0.052, skin);
  // The head: hair all round, open where the face is.
  vec3 c = up + vec3(0.045 + fore * 0.5, 0.735, 0.0); float t1 = hT; ball(c, vec3(0.1, 0.125, 0.082), skin);
  if (hT < t1) { vec3 p = rO + rD * hT - c; vec2 look = vec2(cos(a), -sin(a)); float ahead = dot(p.xz, look), aside = abs(dot(p.xz, vec2(-look.y, look.x))); if (ahead > 0.05 && abs(p.y - 0.008) < (more > 0.82 ? 0.02 : 0.013) && (more > 0.82 ? aside < 0.07 : abs(aside - 0.034) < 0.011)) hC = vec3(0.012); } // eyes, or dark glasses
  { vec2 look = vec2(cos(a), -sin(a)); float t0 = hT; vec3 n0 = hN, c0 = hC, m = more < 0.4 ? vec3(0.115, 0.165, 0.105) : vec3(0.112, 0.124, 0.094), q = c + vec3(-0.02, more < 0.4 ? -0.02 : 0.022, 0.0); ball(q, m, hair); if (hT < t0) { vec3 p = rO + rD * hT - c; if (dot(p.xz, look) > (p.y > 0.06 ? 0.075 : 0.028) && p.y < 0.085) { hT = t0; hN = n0; hC = c0; } } }
  vec3 sh = up + vec3(0.0, 0.49, 0.0);
  if (w > 8.0) { for (float z = -1.0; z < 2.0; z += 2.0) limb(sh + vec3(0.0, 0.0, 0.2 * z), h + vec3(0.08, 0.2, 0.25 * z), 0.047, shirt); return; }
  vec3 wc = h + vec3(0.48, 0.27, 0.0), u = vec3(0.41, 0.91, 0.0);
  for (float z = -1.0; z < 2.0; z += 2.0) {
    float g = (z > 0.0 ? 0.35 : 2.79) + mod(w + 0.7 + 0.35 * z, 1.4) - 0.7 - 0.35 * z; // hands go with the wheel, and take hold anew
    vec3 hand = wc + u * 0.17 * sin(g) + vec3(0.0, 0.0, 0.17 * cos(g)), S = sh + vec3(0.0, 0.0, 0.2 * z), e = mix(S, hand, 0.48) + vec3(-0.03, -0.1, 0.075 * z);
    limb(S, e, 0.047, shirt); limb(e, hand, 0.035, more > 0.5 ? skin : shirt); ball(hand, vec3(0.045), skin);
  }
  // The rim.
  vec3 m = vec3(-0.91, 0.41, 0.0); float t = dot(wc - rO, m) / dot(rD, m); if (t > 0.0 && t < hT) { vec3 p = rO + rD * t - wc; float r = length(p); if (abs(r - 0.175) < 0.013 || (r < 0.17 && abs(p.z * cos(w) + dot(p, u) * sin(w)) < 0.012)) { hT = t; hN = m; hC = vec3(0.012); } }
}
vec4 cabin(int b, float dist) {
  float near = 1.0 - smoothstep(${f(SEEN[0])}, ${f(SEEN[1])}, dist); if (near <= 0.0) return vec4(0.0);
  vec4 X = CAB_X[b]; vec3 Y = CAB_Y[b]; float hy = min(Y.y - 0.94, Y.x - 0.1), hx = X.z - 0.5, z = 0.42 * Y.z, w = Y.z - 0.1, seed = vWho.x;
  rO = vIn; rD = normalize(vIn - vEye); hT = 1e4; hN = vec3(0.0); hC = vec3(0.0);
  vec3 seat = seed < 0.0 || fract(seed * 17.0) > 0.45 ? vec3(0.035, 0.037, 0.04) : vec3(0.21, 0.17, 0.12);
  for (float q = -1.0; q < 2.0; q += 2.0) { slab(vec3(hx - 0.2, hy + 0.27, q * z), vec3(0.055, 0.36, 0.22), seat); slab(vec3(hx - 0.21, hy + 0.71, q * z), vec3(0.04, 0.08, 0.115), seat); }
  if (hx - X.x > 1.1) slab(vec3(X.x + 0.42, hy + 0.2, 0.0), vec3(0.09, 0.36, w - 0.12), seat);
  slab(vec3(X.w - 0.26, Y.x - 0.2, 0.0), vec3(0.34, 0.2, w), vec3(0.018, 0.019, 0.021));
  if (seed >= 0.0) {
    int also = int(vWho.w + 0.5); float look = clamp(vWho.y * 0.55, -0.8, 0.8);
    sitter(vec3(hx, hy, -z), seed, look + 0.18 * sin(uTime * 0.5 + seed * 40.0) * sin(uTime * 0.23 + seed * 9.0), vWho.y * 2.2, vWho.z);
    if ((also & 1) != 0) sitter(vec3(hx - 0.03, hy, z), fract(seed * 3.3 + 0.17), 0.75 * sin(uTime * 0.31 + seed * 20.0), 9.0, vWho.z);
    if ((also & 2) != 0) sitter(vec3(X.x + 0.68, hy, z), fract(seed * 7.1 + 0.4), -0.9 * smoothstep(0.0, 0.4, sin(uTime * 0.2 + seed * 11.0)), 9.0, vWho.z);
    if ((also & 4) != 0) sitter(vec3(X.x + 0.68, hy, -z), fract(seed * 9.7 + 0.8), 0.9 * smoothstep(0.0, 0.4, sin(uTime * 0.17 + seed * 5.0)), 9.0, vWho.z);
  }
  float light = mix(1.0, 0.05, uNight); vec3 c;
  // Nothing in the way: the lining of the cabin, or out again through the window on the other side.
  vec3 hi = vec3(X.w, Y.y - 0.05, w), lo = vec3(X.x, 0.32, -w), t3 = (mix(lo, hi, step(0.0, rD)) - rO) / rD; float t = min(min(t3.x, t3.y), t3.z);
  if (hT < t + 0.25) c = hC * (0.42 + 0.34 * max(hN.y, 0.0) + 0.24 * max(dot(hN, -rD), 0.0)) * light;
  else {
    vec3 p = rO + rD * t; bool side = t3.z <= t3.x && t3.z <= t3.y;
    if (t3.y < t3.x && t3.y < t3.z) c = (rD.y > 0.0 ? vec3(0.34, 0.33, 0.31) : vec3(0.03)) * 0.6 * light;
    else if (p.y < Y.x || (side && (abs(p.x - (X.y + X.z) * 0.5 - 0.05) < 0.06 || p.x < X.x + (X.y - X.x) * (p.y - Y.x) / (Y.y - Y.x) + 0.08 || p.x > X.w + (X.z - X.w) * (p.y - Y.x) / (Y.y - Y.x) - 0.06))) c = seat * 0.8 * light + vec3(0.012) * light;
    else { vec3 v = normalize(vWP - cameraPosition); c = mix(vec3(0.115, 0.12, 0.11) * mix(1.0, 0.12, uNight), skyAt(v) * 0.8, smoothstep(-0.02, 0.16, v.y)) * 0.62; } // the street behind it, roughly
  }
  c += vec3(0.05, 0.065, 0.075) * uNight * step(0.0, seed) * step(hT, 50.0) * smoothstep(0.75, 0.1, distance(rO + rD * hT, vec3(X.w - 0.5, Y.x, -z))); // by the light of the dials
  return vec4(c, near);
}
`;

/** The same for a bus: the driver behind the wheel, rows of seats, and some of them taken. */
export const COACH = /* glsl */ `
vec4 coach(float dist) {
  float near = 1.0 - smoothstep(${f(SEEN[0] + 6)}, ${f(SEEN[1] + 6)}, dist), seed = vWho.x, light = mix(0.9, 1.75, uNight), on = smoothstep(0.05, 0.4, uNight);
  // The lamps along the ceiling are on in the dark, and light up every window as far as one sees it: from afar only the light, darker below, with the posts between.
  vec3 lamps = vec3(0.98, 1.0, 0.95) * mix(0.24, 0.78, smoothstep(1.35, 2.35, vIn.y)) * (abs(vIn.z) > 1.0 && fract((vIn.x + 5.6) / 1.6) > 0.925 ? 0.35 : 1.0) * (0.88 + 0.12 * sin(vIn.x * 2.7 + seed * 40.0)) * on; if (near <= 0.0) return vec4(lamps, on);
  rO = vIn; rD = normalize(vIn - vEye); hT = 1e4; hN = vec3(0.0); hC = vec3(0.0); vec3 blue = vec3(0.03, 0.095, 0.29);
  slab(vec3(4.75, 1.62, -0.62), vec3(0.05, 0.36, 0.23), vec3(0.03)); slab(vec3(5.75, 1.15, -0.62), vec3(0.2, 0.3, 0.56), vec3(0.02)); sitter(vec3(4.99, 1.3, -0.62), seed, clamp(vWho.y * 0.5, -0.8, 0.8), vWho.y * 2.2, vWho.z);
  // Seats in pairs on both sides. Where the look crosses the row of heads they are met one after another.
  for (float s = -1.0; s < 2.0; s += 2.0) for (float i = 0.0; i < 7.0; i += 1.0) {
    vec3 h = vec3(1.9 - i * 1.02, i > 3.5 ? 1.35 : 1.02, s * 0.76); if (i > 1.5 && i < 2.5 && s > 0.0) continue; // the door
    slab(h + vec3(-0.27, 0.24, 0.0), vec3(0.035, 0.34, 0.42), blue); float q = fract(sin(seed * 91.7 + i * 7.13 + s * 3.1) * 437.5); if (q < 0.3) sitter(h + vec3(0.0, 0.0, q < 0.15 ? 0.21 : -0.21), q * 3.3, (q < 0.15 ? 0.9 : -0.6) * sin(uTime * 0.2 + q * 60.0), 9.0, 0.0);
  }
  vec3 hi = vec3(5.95, 2.86, 1.19), lo = vec3(-5.95, 0.5, -1.19), t3 = (mix(lo, hi, step(0.0, rD)) - rO) / rD, c; float t = min(min(t3.x, t3.y), t3.z);
  if (hT < t) c = hC * (0.5 + 0.4 * max(hN.y, 0.0) + 0.2 * max(dot(hN, -rD), 0.0)) * light;
  else { vec3 p = rO + rD * t; if (t3.y < t3.x && t3.y < t3.z) c = (rD.y > 0.0 ? mix(vec3(0.55, 0.54, 0.5), vec3(1.0, 1.02, 0.98), on * step(0.45, abs(p.z)) * step(abs(p.z), 0.72)) : vec3(0.06)) * light; else if (p.y < 1.25 || p.y > 2.35 || (t3.z < t3.x && fract((p.x + 5.6) / 1.6) > 0.925)) c = vec3(0.3) * light; else { vec3 v = normalize(vWP - cameraPosition); c = mix(vec3(0.115, 0.12, 0.11) * mix(1.0, 0.12, uNight), skyAt(v) * 0.8, smoothstep(-0.02, 0.16, v.y)) * 0.62 + vec3(0.09, 0.1, 0.1) * on; } }
  return vec4(mix(lamps, c, near), max(near, on));
}
`;

/** Who sits in a car, from its number: a seed, and which other seats are taken. A taxi has its guests in the back. */
export function crew(id: number, taxi: boolean): [number, number] {
  const r = (k: number) => { const x = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  return [0.001 + 0.998 * r(1), taxi ? (r(2) < 0.6 ? 2 : 0) + (r(3) < 0.25 ? 4 : 0) : (r(2) < 0.34 ? 1 : 0) + (r(3) < 0.12 ? 2 : 0) + (r(4) < 0.12 ? 4 : 0)];
}
