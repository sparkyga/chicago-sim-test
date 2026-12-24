import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { SHADE, UNDER } from './glass';

/** What a leaf surface is. The outline of each is cut by the shader from two coordinates, so a frond needs few triangles. */
export const L = {
  /** Stem or trunk with rings; first coordinate counts the rings. */ BARK: 0,
  /** Feathered: leaflets counted along, -1 to 1 across. */ FEATHER: 1,
  /** Fan: segments counted round, 0 to 1 outwards. */ FAN: 2,
  /** Plain blade with a midrib. */ BLADE: 3,
  /** Violin-shaped leaf on a square, -1 to 1 both ways, stalk at -1. */ FIDDLE: 4,
  /** Orchid flower on a square; takes the plant's own colour. */ ORCHID: 5,
  /** Low cushion covered in small flowers; coordinates in metres. */ CUSHION: 6,
  /** Star of bracts on a square. */ STAR: 7,
  /** Petal of a cup-shaped flower, 0 to 1 up. */ PETAL: 8,
  /** Heart-shaped leaf on a square, stalk at -1. */ HEART: 9,
  /** Plain green or brown part. */ PLAIN: 10,
  /** Round flower head seen from above, many petals. */ HEAD: 11,
  /** Sheet of small flowers in the colour of its corners; coordinates in metres. */ CARPET: 12,
  /** Upright card with a tulip per unit along, 0 to 1 up. */ ROW: 13,
  /** Slats of a wooden basket; first coordinate counts them. */ SLAT: 14,
  /** Bush covered in small flowers of its own colour; coordinates in metres. */ BUSH: 15,
  /** Cushion of finely cut leaves, in its own colour. */ LACE: 16,
} as const;

const leaf = (light: { value: THREE.Vector4 } | null) => lambert({
  name: 'leaf', uniforms: { uUnder: light ?? { value: new THREE.Vector4() }, uIndoor: { value: light ? 1 : 0 } },
  vHead: `attribute vec4 pcol;\nattribute vec2 leaf;\nvarying vec4 vCol;\nvarying vec3 vL;\nuniform float uIndoor;`,
  vBegin: `vCol = pcol;
    #ifdef USE_INSTANCING
      float sd = fract(dot(instanceMatrix[3].xz, vec2(0.37, 0.71)));
    #else
      float sd = fract(dot(floor(position.xz * 0.5), vec2(0.37, 0.71)));
    #endif
    vL = vec3(leaf, sd);
    { float a = uTime * (0.7 + sd) + sd * 40.0, s = mix(0.012 + 0.006 * length(uWind), 0.006, uIndoor) * smoothstep(0.1, 1.6, position.y); transformed.xz += vec2(sin(a), cos(a * 0.83)) * s; }`,
  fHead: 'varying vec4 vCol;\nvarying vec3 vL;\nuniform vec4 uUnder;\nuniform float uIndoor;',
  color: `int k = int(vCol.a * 255.0 + 0.5);
    vec3 tint = diffuseColor.rgb, c = pow(vCol.rgb, vec3(2.2)), W = fwidth(vL);
    vec2 q = vL.xy;
    float px = max(max(W.x, W.y), 1e-4), y = abs(q.y), thin = 1.0 - smoothstep(0.25, 0.7, W.x);
    if (k == 0) { c *= 0.70 + 0.3 * vnoise(vec2(q.x * 0.7, q.y * 3.0)) + 0.16 * thin * step(0.72, fract(q.x)); }
    else if (k == 16) { float a = vnoise(q * vec2(33.0, 27.0)), b = vnoise(q * 71.0 + 3.0); c *= mix(0.88, 0.55 + 0.42 * smoothstep(0.25, 0.70, a) + 0.24 * b, 1.0 - smoothstep(0.015, 0.07, px)); }
    else if (k == 14) { c *= (0.8 + 0.4 * h21(vec2(floor(q.x), floor(q.y * 6.0)))) * (fract(q.x) > 0.62 ? mix(1.0, 0.22, thin) : 1.0) * mix(0.8, 1.0, thin); }
    else if (k == 1) { // leaflets swept towards the tip, shorter and thinner outwards
      float f = fract(q.x - y * 0.9), gap = mix(0.90, 0.30, y * y);
      if (y > 0.09 && f > gap && thin > 0.3 || y > mix(0.68, 1.1, thin)) discard;
      c *= (0.66 + 0.34 * y + 0.22 * vnoise(vec2(floor(q.x - y * 0.9) * 3.1, vL.z * 40.0))) * mix(0.84, 1.0, thin) * (1.0 - 0.22 * thin * smoothstep(0.55, 0.9, f / gap));
      if (y < 0.07) c = mix(c, vec3(0.20, 0.22, 0.07), 0.6);
    } else if (k == 2) {
      float f = fract(q.x), e = mix(1.0, 0.45, smoothstep(0.45, 1.0, q.y));
      if (q.y > 0.45 && abs(f - 0.5) * 2.0 > e && thin > 0.4) discard;
      c *= 0.72 + 0.32 * abs(f - 0.5) * 2.0 + 0.12 * q.y;
    } else if (k == 3) { c *= 0.80 + 0.22 * y - 0.12 * thin * step(0.86, fract(q.x + y * 0.8)); c = mix(c, c * 1.45 + 0.02, 1.0 - smoothstep(0.04, 0.08 + W.y, y)); }
    else if (k == 4) { float w = (0.36 + 0.60 * smoothstep(-0.9, 0.75, q.x)) * sqrt(max(0.0, 1.0 - q.x * q.x * q.x * q.x)) * (1.0 - 0.18 * exp(-12.25 * (q.x + 0.25) * (q.x + 0.25))); if (y > w) discard; c *= 0.82 + 0.2 * vnoise(q * 3.0 + vL.z * 30.0); c = mix(c, c * 1.5 + 0.03, 1.0 - smoothstep(0.03, 0.07 + W.y, min(y, abs(fract((q.x - y * 0.6) * 2.6) - 0.5) * 0.34 + 0.02))); }
    else if (k == 5) { // three narrow sepals behind two broad petals and a small dark lip
      float r = length(q), a = atan(q.x, q.y), s = 0.92 * pow(max(0.0, cos(1.5 * a) * cos(1.5 * a)), 0.55), p = 0.96 * pow(max(0.0, abs(sin(a))), 0.8) * step(-0.35, q.y + 0.25);
      if (r > max(s, p)) discard;
      c = tint * (0.72 + 0.34 * r) * (r < p ? 1.0 : 0.86);
      c = mix(c, vec3(0.62, 0.40, 0.10), 1.0 - smoothstep(0.10, 0.14, r));
      vec2 l = (q - vec2(0.0, -0.30)) * vec2(3.0, 2.6);
      c = mix(c, tint * tint * 0.45 + vec3(0.20, 0.0, 0.05), 1.0 - smoothstep(0.75, 0.95, length(l)));
    } else if (k == 12) { // a bed in flower: mounds of small blooms, so that the sheet does not read as flat
      vec2 m = q / 0.55, mi = floor(m);
      float d1 = 9.0, id = 0.0, on = 0.0, sh = 1.0, fine = 1.0 - smoothstep(0.35, 1.1, px / 0.10);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = mi + vec2(x, y); float d = length(g + 0.22 + 0.56 * vec2(h21(g), h21(g + 17.0)) - m); if (d < d1) { d1 = d; id = h21(g + 5.0); } }
      for (int l = 0; l < 2; l++) { vec2 g = (l == 0 ? q : mat2(0.80, 0.60, -0.60, 0.80) * q + 3.7) / 0.10, i = floor(g); float r = length(g - i - 0.28 - 0.44 * vec2(h21(i + float(l) * 7.0), h21(i + 9.0))), p = 0.31 + 0.13 * h21(i + 3.0), e = 1.0 - smoothstep(p, p + px * 9.0, r); if (e > on) { on = e; sh = 0.66 + 0.40 * h21(i + 5.0) + 0.45 * min(r * 1.6, 0.6); } }
      c = mix(vec3(0.055, 0.140, 0.038) * (0.7 + 0.5 * vnoise(q * 30.0)), c * 1.25 * mix(1.0, sh, fine), mix(0.80, on, fine)) * mix(1.12, 0.58, smoothstep(0.12, 0.74, d1)) * (0.88 + 0.24 * id);
    } else if (k == 13) { // tulips: a cup on a stem over two long leaves
      float i = floor(q.x), h = h21(vec2(i, vL.z * 57.0)), u = fract(q.x) - 0.5 + 0.12 * (h - 0.5), t = q.y / (0.82 + 0.18 * h), e = (t - 0.80) / 0.205, cw = 0.34 * sqrt(max(0.0, 1.0 - e * e)) * step(t, 0.96 + 0.04 * cos(u * 30.0));
      bool cup = abs(u) < cw, green = t < 0.7 && (abs(u) < 0.035 + 0.5 * px || abs(abs(u) - 0.30 * t) < 0.11 * (1.0 - smoothstep(0.1, 0.68, t)));
      if (!cup && !green) discard;
      c = cup ? tint * (0.62 + 0.55 * (t - 0.6) * 2.4) * (0.88 + 0.12 * step(0.0, sin(u * 42.0))) : c * (0.5 + 0.7 * t);
    } else if (k == 6 || k == 15) { // many flower heads over green
      float full = 0.80; if (k == 15) { full = 0.92; tint *= c; c = vec3(0.045, 0.125, 0.03); }
      vec2 g = q / 0.085, i = floor(g), f = fract(g) - 0.5, o = (vec2(h21(i), h21(i + 9.0)) - 0.5) * 0.35;
      float r = length(f - o), a = atan(f.y - o.y, f.x - o.x), h = h21(i + 3.0), pet = 0.42 + 0.08 * cos(a * 5.0 + h * 6.0), on = step(h, full) * (1.0 - smoothstep(pet, pet + px * 9.0, r));
      vec3 fl = tint * (0.74 + 0.4 * h21(i + 5.0)) * (0.7 + 0.8 * min(r * 2.4, 0.6));
      fl = mix(fl, vec3(0.75, 0.50, 0.10), (1.0 - smoothstep(0.05, 0.09, r)) * 0.8);
      c = mix(c * (0.7 + 0.5 * vnoise(q * 40.0)), fl, mix(on, full - 0.16, smoothstep(0.35, 1.1, px / 0.085)));
    } else if (k == 7) { float r = length(q), a = atan(q.y, q.x), s1 = 0.98 * pow(abs(cos(a * 3.0)), 0.75), s2 = 0.70 * pow(abs(sin(a * 3.0)), 0.75); if (r > max(s1, s2)) discard; c = tint * (0.66 + 0.4 * r) * (r < s2 ? 1.12 : 0.92); c = mix(c, vec3(0.62, 0.52, 0.08), 1.0 - smoothstep(0.09, 0.14, r)); }
    else if (k == 8) c = tint * (0.62 + 0.55 * q.y) * (0.9 + 0.1 * step(0.0, sin(q.x * 9.0)));
    else if (k == 9) { float w = 0.95 * sqrt(max(0.0, 1.0 - q.x * q.x)) * smoothstep(-1.3, -0.5, -q.x + 0.1) * (0.55 + 0.45 * smoothstep(1.0, -0.4, q.x)); if (y > w || (q.x < -0.72 && y < 0.10)) discard; c *= 0.78 + 0.25 * vnoise(q * 2.2 + vL.z * 30.0); c = mix(c, c * 1.55 + 0.03, 1.0 - smoothstep(0.025, 0.06 + W.y, min(y, abs(fract((q.x - y * 0.8) * 2.2) - 0.5) * 0.4 + 0.015))); }
    else if (k == 11) { tint *= c; float r = length(q), a = atan(q.y, q.x), s = 0.86 + 0.12 * cos(a * 13.0); if (r > s) discard; c = tint * (0.60 + 0.45 * r + 0.14 * cos(a * 13.0 + floor(r * 5.0) * 2.0) * thin); }
    // Light through the leaf when the sun is behind it.
    vec3 m = dot(n, V) < 0.0 ? -n : n;
    float back = max(-dot(m, uSunDir), 0.0);
    if (uIndoor > 0.5) { rm = uUnder; gDry = 1.0; glow += c * uSunCol * back * 0.22 * uUnder.a; } else { c = weathered(c, m, w, 0.8); glow += c * uSunCol * back * 0.25; }
    diffuseColor.rgb = c;`,
  glow: 'if (uIndoor < 0.5) totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0);',
}, { side: THREE.DoubleSide });

/** Plants under glass, in the shaded fern room, and in the open. */
export const LEAF = leaf(UNDER), LEAF_SHADE = leaf(SHADE), LEAF_OUT = leaf(null);
