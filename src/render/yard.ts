import * as THREE from 'three';
import { K, PART, type PlotGeo } from '../world/build/plot';
import { G, YEAR } from './leaves';
import { U, lambert } from './materials';
import { LEAF_GLSL, NOISE, NOISE_GLSL } from './noise';
import { KINDS } from './species';
import { PATCH, PATCH_AT, seasoned } from './patch';

/** Gardens and yards (see world/build/plot.ts): what is there on this day, and how it moves. `gone` hides a vertex. */
const LIVE = /* glsl */ `
int code = int(pcol.a * 255.0 + 0.5);
float high = ext.x * 2.55, seed = ext.y, sp = length(uWind);
bool gone = away(code, w_uGreen, w_uSnow, w_uDeep, w_uDay);
vGone = 0.0;
if (uPatch.z > 0.0 && code < ${K.PLANT}) { bool in_ = away(code, uIn[1].w, uIn[0].y, uIn[2].x, uIn[2].y); vGone = gone && !in_ ? 1.0 : in_ && !gone ? 2.0 : 0.0; gone = gone && in_; } // each pixel decides
vLeaf = vBit = vec4(0.0);
vec2 here = transformed.xz + modelMatrix[3].xz;
seasonNow(vec3(here.x, transformed.y - high, here.y));
float low = transformed.y - high;
if (code >= ${K.PLANT}) {
  int part = (code - ${K.PLANT}) % 4;
  float herb = float((code - ${K.PLANT}) / 4 + ${KINDS});
  vLeaf = wear(herb, seed, 0); vBit = wear(herb, seed, 1);
  float f = vLeaf.a;
  if (part == 1 || part == 2 && ext.w > 0.5) transformed.y -= high * (1.0 - f); // it grows out of the ground, and is gone in winter
  if (part == 1 && f < 0.03 || part == 2 && seed > vBit.a || part == 0 && f < 0.04 || part == 3 && herb != 20.0 && f > 0.94) gone = true;
  if (part == 2) { vec3 eye = normalize(cameraPosition - vec3(here.x, transformed.y, here.y) + vec3(0.0, 0.01, 0.0)); eye = normalize(eye + vec3(0.0, ext.w > 0.5 ? 0.9 : 0.25, 0.0)); vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), eye)), top = cross(eye, rt); vec2 q = (pcol.rg * 2.0 - 1.0) * ext.z * 0.255; transformed += rt * q.x + top * q.y; }
  float ph = uTime * (1.3 + seed) + here.x * 0.9 + here.y * 0.7;
  transformed.xz += (uWind * 0.010 + vec2(sin(ph), cos(ph * 0.83)) * (0.006 + sp * 0.005)) * ext.w * min(high, 1.6);
} else if (code == ${K.CLOTH} || code == ${K.LINEN}) { float s = ext.w; transformed.xz += normalize(uWind + 0.001) * s * 0.10 * min(1.0, sp * 0.2) + vec2(sin(uTime * 4.0 - s * 14.0 + here.x), cos(uTime * 3.3 - s * 11.0)) * s * (0.03 + 0.012 * sp); }
if (gone) transformed = uPatch.z > 0.0 && code >= ${K.PLANT} ? vec3(transformed.x, low - 0.5, transformed.z) : vec3(0.0, -99999.0, 0.0); // half a plant may be gone at the edge of a patch: it sinks into the ground`;
const HEAD = `attribute vec4 pcol, ext;\nuniform float uSnow, uDeep, uGreen;\n${YEAR}\nbool away(int code, float green, float snow, float deep, float day) { return (code == ${K.SUMMER} || code == ${K.LINEN}) && green < 0.4 || code == ${K.WINTER} && snow < 0.25 || code == ${K.SNOWMAN} && deep < 0.045 || code == ${K.PUMPKIN} && (day < 278.0 || day > 312.0); }\nflat varying float vCode, vSeed, vGone;\nflat varying vec4 vLeaf, vBit;\nvarying float vHigh, vDim;\nvarying vec3 vPaint;\nvarying vec2 vCorner;`;
const OUT = 'vCode = float(code); vSeed = seed; vHigh = high; vDim = ext.z; vPaint = pow(pcol.rgb, vec3(2.2)); vCorner = pcol.rg * 2.0 - 1.0;';
const IN = 'flat varying float vCode, vSeed, vGone;\nflat varying vec4 vLeaf, vBit;\nvarying float vHigh, vDim;\nvarying vec3 vPaint;\nvarying vec2 vCorner;';

/** Alpha counts samples here and must not reach the canvas. */
const SAMPLES = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, alphaToCoverage: true } as const;

export function yardMaterial() {
  return lambert({
    name: 'yard', uniforms: { ...G, ...NOISE }, vHead: HEAD, vBegin: `${LIVE}\n${OUT}`,
    normal: `if (vCode > ${K.PLANT - 0.5}) normal = normalize(mat3(viewMatrix) * (vWN + lean));`,
    fHead: `${IN}\nuniform sampler2D uFan;\nuniform float uFest, uGreen, uDay, uFall;\n${NOISE_GLSL}\n${LEAF_GLSL}`,
    color: `int code = int(vCode + 0.5);
      if (vGone > 0.5 && (vGone < 1.5) == (season_ <= 0.5)) discard;
      vec3 c = vPaint, lean = vec3(0.0);
      float hold = 0.9, a = 1.0, px = max(length(fwidth(vWP)) * 0.6, 1e-4), far = length(cameraPosition - vWP);
      float u = dot(w, normalize(vec2(-vWN.z, vWN.x) + 1e-5)), fine = 1.0 - smoothstep(0.008, 0.03, px), mid = 1.0 - smoothstep(0.03, 0.12, px), lights = 0.0;
      if (code >= ${K.PLANT}) {
        int part = (code - ${K.PLANT}) % 4, herb = (code - ${K.PLANT}) / 4;
        n = normalize(vWN);
        float f = vLeaf.a;
        if (part == 0) { // a mass of leaves, or of bare twigs
          bool clipped = herb == 0 || herb == 8, back = !gl_FrontFacing;
          float near = 1.0 - smoothstep(14.0, 40.0, far), k = vnoise3(vWP * vec3(4.2, 5.0, 4.2)) * 0.5 + 0.5 * vnoise3(vWP * 12.0), rim = abs(dot(n, V));
          vec3 tilt; vec4 l = leafage(vWP, cross(dFdx(vWP), dFdy(vWP)), clipped ? 0.42 : herb == 1 ? 1.15 : 0.80, tilt);
          if (l.g < 0.5 && far < 22.0 || rim + 0.35 * l.r < near * (clipped ? 0.13 : 0.62 * k + 0.16)) discard; // holes between the leaves, and a ragged outline
          vec4 q = foliage2(vWP * (clipped ? 2.4 : 1.5) * mix(1.0, 0.5, smoothstep(12.0, 60.0, far)), n, lean);
          float g = mix(smoothstep(0.30, 0.70, dot(q, vec4(0.20, 0.30, 0.35, 0.15))), l.r * 1.25 - 0.15, 0.60);
          lean = lean * (clipped ? 0.5 : 0.9) + tilt * 0.9;
          c = vLeaf.rgb;
          if (herb == 6) c = mix(c, vec3(0.52, 0.36, 0.07), step(0.5, fract(vSeed * 7.3)) * clamp((c.r - c.g) * 4.0, 0.0, 1.0)); // some shrubs turn red and some gold
          c *= (0.34 + 0.88 * g) * (0.42 + 0.68 * vDim) * (back ? 0.45 : 1.0);
          if (f < 0.98 && 0.55 * vnoise3(vWP * 5.0) + 0.45 * vnoise3(vWP * 13.0) > mix(0.22, 0.88, f)) discard; // leaves come and go in places
          lights = 1.0;
        } else if (part == 1) { c = vLeaf.rgb * (0.40 + 0.66 * vDim) * (0.82 + 0.36 * h11(vSeed * 91.0)); hold = 0.22; }
        else if (part == 2) {
          float r = length(vCorner), e = fwidth(r), puff = herb == 1 || herb == 2 ? 1.0 : 0.0, bits = vnoise(vCorner * 4.5 + vSeed * 60.0);
          a = 1.0 - smoothstep(1.0 - e, 1.0 + e, r + (0.55 * puff + 0.20) * bits); if (a < 0.05) discard;
          float kin = h21(floor(w * 0.8)); // neighbors are of one sort
          c = vBit.rgb;
          if (uGreen > 0.5 && uDay < 292.0) {
            if (herb == 4) c = kin < 0.4 ? c : kin < 0.7 ? vec3(0.42, 0.13, 0.33) : kin < 0.85 ? vec3(0.72, 0.70, 0.62) : vec3(0.62, 0.20, 0.05);
            else if (herb == 2) c = kin < 0.45 ? c : kin < 0.7 ? vec3(0.78, 0.36, 0.42) : kin < 0.85 ? vec3(0.80, 0.76, 0.68) : vec3(0.76, 0.48, 0.12);
            else if (herb == 1 && kin > 0.72) c = mix(c, vec3(0.26, 0.34, 0.62), 0.6);
            else if (herb == 7 && uDay > 145.0 && uDay < 262.0) c = kin < 0.4 ? c : kin < 0.65 ? vec3(0.70, 0.12, 0.10) : kin < 0.85 ? vec3(0.36, 0.16, 0.50) : vec3(0.78, 0.76, 0.72);
          }
          c *= mix(0.80 + 0.26 * (1.0 - r) + 0.10 * bits, 0.62 + 0.40 * bits + 0.22 * vCorner.y - 0.10 * r, puff); // round heads are lit from above
          if (herb == 4 || herb == 12) c = mix(vec3(0.10, 0.06, 0.03), c, smoothstep(0.28, 0.42, r));
          hold = 0.45;
        } else if (herb != 8) { // twigs, sharp close up and a haze from afar
          vec4 q = texture(uFan, vec2(vCorner.x * 0.5 + 0.5, vCorner.y * 0.5 + 0.5));
          a = mix(smoothstep(0.25, 0.60, q.r), min(1.0, q.r * 1.5), smoothstep(0.004, 0.012, px)) * (1.0 - smoothstep(0.5, 0.9, vLeaf.a));
          if (a < 0.06) discard;
          c = (herb == 6 && h11(vSeed * 13.0) < 0.22 ? vec3(0.300, 0.050, 0.040) : vec3(0.165, 0.115, 0.085)) * (0.65 + 0.55 * vDim); // some have red twigs
          c = mix(c, vec3(0.94, 0.97, 1.015), clamp(uSnow * 1.1 - 0.2, 0.0, 1.0) * q.a * 0.6 * (1.0 - gDry));
          hold = 0.0; lights = 1.0;
        } else { float g = mix(0.5, vnoise(w * 9.0) * 0.5 + 0.5 * h21(floor(w * 21.0)), mid); c = vLeaf.rgb * (0.42 + 0.72 * g) * (0.5 + 0.5 * vDim); hold = 1.0; }
      } else if (code == ${K.IRON} || code == ${K.RAILS}) { // bars with a leaf on top of each, or ending in a rail; a post every eight feet
        bool leaf = code == ${K.IRON}; float far = pow(3.0, clamp(ceil(log(px / 0.034) / 1.0986), 0.0, 2.0)); // with every step of the distance one bar in three stays, thicker, or they would run into a gray sheet
        float H = vDim * 2.55, v = vHigh, s = 0.115 * far, low = leaf ? 0.155 : 0.0, rail = max(band(v, 0.09, 0.125, px), max(band(v, H - low - 0.035, H - low, px), leaf ? 0.0 : band(v, H - 0.17, H - 0.14, px))), q = abs(fract(u / s) - 0.5) * s, t = clamp((H - v) / 0.10, 0.0, 1.0);
        float half_ = leaf && t < 1.0 ? 0.0085 + 0.011 * sin(3.1416 * min(1.0, t * 1.25)) - 0.0085 * (1.0 - smoothstep(0.0, 0.3, t)) : 0.0085; if (far > 1.0) half_ = max(half_, 0.45 * px); float bars = clamp((half_ - q) / px + 0.5, 0.0, 1.0), post = band(abs(fract(u / 2.44) - 0.5) * 2.44, -0.028, 0.028, px);
        a = max(max(rail, post), mix(bars, leaf ? 0.26 * smoothstep(0.0, 0.5, t) : 0.26, smoothstep(0.27, 0.40, px)));
        if (a < 0.04) discard;
        hold = 0.0; lights = step(H - 0.22, v);
      } else if (code == ${K.PIPE}) {
        float H = vDim * 2.55; a = max(max(band(vHigh, H - 0.055, H, px), band(vHigh, H * 0.5 - 0.02, H * 0.5 + 0.02, px)), band(abs(fract(u / 1.83) - 0.5) * 1.83, -0.028, 0.028, px));
        if (a < 0.04) discard;
        c *= 0.85 + 0.3 * smoothstep(H - 0.05, H, vHigh); hold = 0.0;
      } else if (code == ${K.GUARD}) { // a ribbed beam on posts
        float H = vDim * 2.55, v = (vHigh - H + 0.31) / 0.31, post = band(abs(fract(u / 1.905) - 0.5) * 1.905, -0.055, 0.055, px);
        a = max(band(vHigh, H - 0.31, H, px), post * step(vHigh, H - 0.05)); if (a < 0.04) discard;
        c *= v > 0.0 ? 0.72 + 0.34 * abs(sin(v * 6.2832)) : 0.55; hold = 0.0;
      } else if (code == ${K.HOOP}) {
        float r = length(vCorner), e = fwidth(r), g = atan(vCorner.y, vCorner.x) * 18.0 / 6.2832;
        a = max(clamp((r - 0.88) / e, 0.0, 1.0) * clamp((1.0 - r) / e, 0.0, 1.0), 0.5 * step(abs(fract(g) - 0.5) * r, 0.03 + e) * step(r, 0.9)); if (a < 0.05) discard;
        c = r > 0.86 ? vec3(0.03) : vec3(0.35); hold = 0.0;
      } else if (code == ${K.PICKET}) {
        float H = vDim * 2.55, s = 0.14, q = abs(fract(u / s) - 0.5) * s, tip = clamp((H - vHigh) / 0.07, 0.0, 1.0);
        a = max(max(band(vHigh, 0.16, 0.25, px), band(vHigh, H - 0.30, H - 0.21, px)) * 0.999, mix(clamp((0.044 * tip - q) / px + 0.5, 0.0, 1.0), 0.62, smoothstep(0.04, 0.09, px)));
        if (a < 0.04) discard;
        c *= 0.92 + 0.10 * h11(floor(u / s)); hold = 0.0;
      } else if (code == ${K.LINK}) {
        float H = vDim * 2.55; vec2 f = abs(fract(vec2(u + vHigh, u - vHigh) / 0.075) - 0.5);
        a = max(band(vHigh, H - 0.045, H, px), mix(clamp((max(f.x, f.y) - 0.5 + 0.028) * 0.075 / px + 0.5, 0.0, 1.0), 0.30, smoothstep(0.012, 0.03, px))); // from afar one sample in four: with less none would be left, and the rail would hang alone
        a = max(a, band(abs(fract(u / 2.6) - 0.5) * 2.6, -0.03, 0.03, px));
        if (a < 0.04) discard;
        hold = 0.0;
      } else if (code == ${K.SLATS}) { // chain link that nobody looks through
        float H = vDim * 2.55, b = u / 0.062, post = max(band(abs(fract(u / 2.6) - 0.5) * 2.6, -0.03, 0.03, px), band(vHigh, H - 0.045, H, px));
        a = max(post, mix(band(fract(b), 0.10, 0.90, px / 0.062), 0.88, smoothstep(0.012, 0.04, px)) * step(0.05, vHigh)); if (a < 0.04) discard;
        c = mix(c * (0.80 + 0.30 * mid * h11(floor(b) + vSeed * 40.0)) * (0.80 + 0.20 * smoothstep(0.0, 0.5, vHigh)), vec3(0.30, 0.31, 0.31), post); hold = 0.0;
      } else if (code == ${K.PLANKS}) {
        float H = vDim * 2.55, b = vHigh / 0.146, id = floor(b), post = band(abs(fract(u / 1.83) - 0.5) * 1.83, -0.045, 0.045, px);
        a = mix(band(fract(b), 0.05, 1.2, px / 0.146), 1.0, max(post, smoothstep(0.02, 0.05, px))); if (a < 0.04) discard;
        c *= 0.82 + mid * 0.24 * h21(vec2(id, floor(u / 1.83 + 0.5) + vSeed * 30.0)) + 0.12 * vnoise(vec2(u * 1.3, vHigh * 9.0)) * mid;
        c *= (1.0 - 0.20 * post) * (0.82 + 0.18 * smoothstep(0.0, 0.5, vHigh)); hold = 0.0;
      } else if (code == ${K.PLY}) { // painted sheets around a building site
        float b = u / 1.22, seam = band(fract(b), 0.012, 1.2, px / 1.22); c *= 0.88 + 0.16 * h11(floor(b) + vSeed * 50.0) + 0.08 * vnoise(vec2(u * 2.0, vHigh * 5.0)) * mid;
        c *= mix(0.55, 1.0, max(seam, 1.0 - mid)) * (0.84 + 0.16 * smoothstep(0.0, 0.4, vHigh)) * (1.0 - 0.25 * band(vHigh, vDim * 2.55 - 0.10, vDim * 2.55, px)); hold = 0.0;
      } else if (code == ${K.STONE}) {
        float r = floor(vHigh / 0.31), b = u / 0.72 + r * 0.5;
        if (n.y < 0.5) { c *= 0.90 + mid * 0.16 * (h21(vec2(floor(b), r)) - 0.4) + 0.14 * (vnoise(vec2(u, vHigh) * 1.7) - 0.5); c *= 1.0 - 0.30 * mid * max(1.0 - band(fract(vHigh / 0.31), 0.045, 1.2, px / 0.31), 1.0 - band(fract(b), 0.02, 1.2, px / 0.72)); }
      } else if (code == ${K.BOARDS}) {
        float b = u / 0.145, id = floor(b);
        c *= 0.84 + mid * 0.22 * h11(id + vSeed * 30.0) + 0.10 * vnoise(vec2(u * 7.0, vHigh * 1.1)) * mid;
        c *= 1.0 - 0.55 * mid * (1.0 - band(fract(b), 0.05, 1.2, px / 0.145));
        c *= 0.80 + 0.20 * smoothstep(0.0, 0.5, vHigh);
        hold = 0.0;
      } else if (code == ${K.SLAB} || code == ${K.BRICK}) {
        float t = vDim * 3.14159265; vec2 q = vec2(w.x * cos(t) - w.y * sin(t), w.x * sin(t) + w.y * cos(t));
        if (n.y > 0.5) {
          if (code == ${K.SLAB}) { c *= 0.94 + 0.10 * vnoise(q * 1.3) + 0.06 * fine * (h21(floor(q * 40.0)) - 0.5); c *= 1.0 - 0.22 * mid * (1.0 - band(fract(q.x / 1.22), 0.012, 1.2, px / 1.22)); }
          else { float r = floor(q.y / 0.105), b = q.x / 0.21 + r * 0.5; c *= 0.86 + mid * 0.30 * (h21(vec2(floor(b), r)) - 0.35); c = mix(c, vec3(0.30, 0.26, 0.21), mid * 0.5 * max(1.0 - band(fract(q.y / 0.105), 0.08, 1.2, px / 0.105), 1.0 - band(fract(b), 0.04, 1.2, px / 0.21))); }
          c *= 1.0 - uWet * 0.3;
          c = mix(c, vec3(0.94, 0.97, 1.015), max(0.80 * uFall * smoothstep(0.0, 0.3, uSnow), 0.55 * smoothstep(0.2, 0.7, uSnow) * smoothstep(0.52, 0.72, vnoise(q * vec2(1.1, 2.6) + vSeed * 40.0))));
        }
        hold = 0.0;
      } else if (code == ${K.GRAVEL}) { c *= 0.72 + 0.5 * mix(0.5, h21(floor(w * 26.0)), mid) + 0.12 * vnoise(w * 3.0); hold = 1.1;
      } else if (code == ${K.WALL}) {
        float r = floor(vHigh / 0.075), b = u / 0.215 + r * 0.5;
        if (n.y < 0.5) { c *= 0.88 + mid * 0.24 * (h21(vec2(floor(b), r)) - 0.4); c = mix(c, vec3(0.42, 0.39, 0.35), fine * 0.5 * max(1.0 - band(fract(vHigh / 0.075), 0.13, 1.2, px / 0.075), 1.0 - band(fract(b), 0.05, 1.2, px / 0.215))); }
      } else if (code == ${K.PUMPKIN}) { c *= 0.70 + 0.36 * abs(sin(atan(vWN.z, vWN.x) * 5.0)); glow += vec3(1.0, 0.45, 0.08) * uNight * 0.10; }
      else if (code == ${K.LAMP}) glow = c * (0.2 + 1.6 * uNight);
      else if (code == ${K.GLOSS}) glow = skyAt(reflect(-V, n)) * 0.35;
      if (lights > 0.0 && uFest > 0.0) { // lights for the dark weeks: a net of small bulbs, over the whole of a hedge or a fence, over all bushes that stand close together
        bool whole = code == ${K.IRON} || code == ${K.RAILS} || code == ${K.PLANT}; vec2 plot = whole ? vec2(floor(vSeed * 255.0 + 0.5), 5.0) : floor(w / 8.5);
        if (h21(plot + 11.0) < 0.42) {
          vec3 q = vWP / 0.13, i = floor(q), m = normalize(vWN); float r = h31(i), k = h21(plot + 31.0), size = max(0.021, px * 0.8);
          vec3 f = q - i - 0.5 - (vec3(r, h31(i + 7.0), h31(i + 13.0)) - 0.5) * 0.5, hue = k < 0.65 ? vec3(1.0, 0.72, 0.38) : fract(r * 37.0) < 0.25 ? vec3(1.0, 0.14, 0.08) : fract(r * 37.0) < 0.5 ? vec3(0.12, 0.85, 0.22) : fract(r * 37.0) < 0.75 ? vec3(0.18, 0.38, 1.0) : vec3(1.0, 0.65, 0.16);
          float dot_ = smoothstep(1.0, 0.4, length(f - m * dot(f, m)) * 0.13 / size) * step(0.3, r); // seen along the wall, so none is cut in half
          glow += hue * uFest * (0.15 + 0.85 * uNight) * mix(0.10, dot_ * 3.0 * 0.021 / size, 1.0 - smoothstep(0.03, 0.07, px)); if (code == ${K.IRON}) a = max(a, dot_ * step(0.4, r));
        }
      }
      diffuseColor = vec4(code == ${K.SNOWMAN} && c.b > 0.9 ? vec3(0.94, 0.97, 1.015) * (0.94 + 0.08 * vnoise3(vWP * 9.0)) : weathered(c, n, w, hold), a);`,
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vHigh - 1.0, 0.0)) * 0.8;',
  }, { side: THREE.DoubleSide, ...SAMPLES });
}

/** Shadows: none from see-through fences, a thin one from bare shrubs. */
export function yardDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.customProgramCacheKey = () => 'yard-depth';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind, uSnow: U.uSnow, uDeep: U.uDeep, uGreen: U.uGreen }, G, PATCH);
    const V = seasoned(s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform vec2 uWind;\n${HEAD}\nvarying vec3 vWP;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${LIVE}\n${OUT}\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;\nif (code == ${K.IRON} || code == ${K.RAILS} || code == ${K.PIPE} || code == ${K.GUARD} || code == ${K.LINK} || code == ${K.PICKET} || code == ${K.HOOP} || code >= ${K.PLANT} && (code - ${K.PLANT}) % 4 == 2) transformed = vec3(0.0, -99999.0, 0.0);`), () => false);
    s.vertexShader = V.code; for (const n of V.names) s.uniforms[`w_${n}`] = s.uniforms[n];
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${IN}\nuniform sampler2D uFan;\nvarying vec3 vWP;\n${PATCH_AT}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (vGone > 0.5 && (vGone < 1.5) == (inPatch(vWP) <= 0.15)) discard;\nif (vCode > ${K.PLANT - 0.5} && int(vCode + 0.5) % 4 == 3 && texture(uFan, vCorner * 0.5 + 0.5).r < 0.3) discard;`);
  };
  return m;
}

interface Piece { id: number; part: number; x: number; z: number; near: boolean }
/** Yards and gardens of the chunks around the player in one mesh and one draw call. Pieces of 64 m come and go with distance and season. */
export class Yards {
  readonly mesh: THREE.BatchedMesh;
  private lots = new Map<number, { geo: PlotGeo; x: number; z: number; up: Piece[] | null }>();
  private verts = 0; private index = 0;
  private at = new THREE.Vector3(1e9, 0, 0); private look = '';

  constructor(private size: number) {
    this.mesh = new THREE.BatchedMesh(1200, 160000, 320000, yardMaterial());
    const m = this.mesh; m.name = 'yards'; m.frustumCulled = false; m.sortObjects = false; m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; m.visible = false;
    m.customDepthMaterial = yardDepth();
    { // One triangle without size, so that its program can be made before the first yard comes: for a mesh without normals it would be another one.
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(12), 4, true)); g.setAttribute('ext', new THREE.BufferAttribute(new Uint8Array(12), 4, true)); g.setIndex([0, 1, 2]); m.setVisibleAt(m.addInstance(m.addGeometry(g)), false); // with an instance: pieces go by one number for both
    }
    // Shadows only from what is near and large.
    const all = m.onBeforeShadow.bind(m);
    m.onBeforeShadow = (...a: Parameters<typeof all>) => { for (const l of this.lots.values()) if (l.up) for (const p of l.up) if (!p.near) m.setVisibleAt(p.id, false); all(...a); };
    m.onAfterShadow = () => { for (const l of this.lots.values()) if (l.up) for (const p of l.up) if (!p.near) m.setVisibleAt(p.id, this.shown(p)); };
  }
  add(k: number, geo: PlotGeo, x: number, z: number) { this.lots.set(k, { geo, x, z, up: null }); this.at.x = 1e9; }
  remove(k: number) { const l = this.lots.get(k); if (l) { this.drop(l); this.lots.delete(k); } }
  private drop(l: { up: Piece[] | null }) { if (l.up) for (const p of l.up) this.mesh.deleteGeometry(p.id); l.up = null; }

  private ex = 0; private ez = 0; private reach = [0, 0, 0]; private leafy = true; private bare = false;
  private shown(p: Piece) { const d = Math.hypot(p.x - this.ex, p.z - this.ez); return d < (p.part >= PART.FINE ? this.reach[1] : this.reach[0]) && (p.part === PART.LEAFY || p.part === PART.BLOOM ? this.leafy : p.part !== PART.BARE || this.bare); }

  private send(l: { geo: PlotGeo; up: Piece[] | null }) {
    const { geo: G } = l, m = this.mesh, nv = G.pos.length / 3, room = m.unusedVertexCount >= nv && m.unusedIndexCount >= G.idx.length;
    if (!room) { m.optimize(); if (m.unusedVertexCount < nv || m.unusedIndexCount < G.idx.length) { const v = Math.ceil((this.verts + nv) * 1.25), i = Math.ceil((this.index + G.idx.length) * 1.25); m.setGeometrySize(Math.max(v, m.geometry.getAttribute('position')?.count ?? 0), Math.max(i, m.geometry.index?.count ?? 0)); } }
    l.up = [];
    for (let q = 0; q < G.parts.length; q += 6) {
      const [x, z, part, v0, i0, i1] = G.parts.subarray(q, q + 6), v1 = q + 6 < G.parts.length ? G.parts[q + 9] : nv, g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(G.pos.subarray(v0 * 3, v1 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(G.nrm.subarray(v0 * 4, v1 * 4), 4, true));
      g.setAttribute('pcol', new THREE.BufferAttribute(G.col.subarray(v0 * 4, v1 * 4), 4, true)); g.setAttribute('ext', new THREE.BufferAttribute(G.ext.subarray(v0 * 4, v1 * 4), 4, true));
      g.setIndex(new THREE.BufferAttribute(G.idx.subarray(i0, i1), 1)); g.computeBoundingSphere();
      const id = m.addGeometry(g); m.addInstance(id);
      l.up.push({ id, part, x, z, near: false });
    }
    this.verts = [...this.lots.values()].reduce((s, o) => s + (o.up ? o.geo.pos.length / 3 : 0), 0); this.index = [...this.lots.values()].reduce((s, o) => s + (o.up ? o.geo.idx.length : 0), 0);
  }

  /** Once a frame. Sends at most one chunk to the graphics card, and sorts again after some steps or on another day. */
  update(x: number, z: number, lite: boolean, day: number) {
    const far = lite ? 95 : 200, S = this.size / 2;
    let best: { geo: PlotGeo; up: Piece[] | null } | null = null, bd = far - 20;
    for (const l of this.lots.values()) {
      const d = Math.hypot(Math.max(0, Math.abs(l.x + S - x) - S), Math.max(0, Math.abs(l.z + S - z) - S));
      if (l.up && d > far + 70) { this.drop(l); this.at.x = 1e9; } else if (!l.up && d < bd) { bd = d; best = l; }
    }
    if (best) { this.send(best); this.at.x = 1e9; }
    const other = PATCH.uPatch.value.z > 0 ? PATCH.uPatch.value.w : 0, look = `${lite}${Math.round(day / 3)} ${other}`; // a patch of another season wants to see what belongs there
    if (Math.hypot(x - this.at.x, z - this.at.z) < 5 && look === this.look) return;
    this.look = look; this.at.set(x, 0, z); this.ex = x; this.ez = z; this.reach = lite ? [80, 48, 30] : [190, 76, 74]; this.leafy = other === 1 || day > 82 && day < 338; this.bare = other === 2 || day < 152 || day > 268;
    let any = false;
    for (const l of this.lots.values()) if (l.up) for (const p of l.up) { const s = this.shown(p); any ||= s; p.near = s && p.part < PART.FINE && Math.hypot(p.x - x, p.z - z) < this.reach[2]; this.mesh.setVisibleAt(p.id, s); }
    this.mesh.visible = any;
  }
}
