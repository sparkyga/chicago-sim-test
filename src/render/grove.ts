import * as THREE from 'three';
import { BROAD, FAN, FORMS, KINDS, KNEE, SHAPES, SPREAD, STATE, T, VARIANTS, broadIndex, broadleaf, wears, variantOf } from './species';
import { G, YEAR, pictures } from './leaves';
import { U, lambert } from './materials';
import { NOISE, NOISE_GLSL, noise, LEAF_GLSL } from './noise';
import { PATCH, PATCH_AT } from './patch';

/** Texels in a row of the two tables. */
const W = 1024;
const BINS = 256;

const table = (d: Float32Array | Uint16Array, type: THREE.TextureDataType) => { const t = new THREE.DataTexture(d as Float32Array<ArrayBuffer>, W, d.length / 4 / W, THREE.RGBAFormat, type); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };

/** Reads one vertex of one tree. The trees of a band lie in a ring by direction, of which a part is drawn. */
const READ = /* glsl */ `
attribute float vi, ii;
uniform highp sampler2D uShape, uTrees;
uniform vec4 uRing; // where the band begins, trees in it, first one drawn, vertices per shape
uniform vec2 uNear; // between these distances the shape turns into the next, simpler one
uniform vec3 uEye;
uniform float uPx;
uniform vec4 uPast;
ivec2 cellAt(int i) { return ivec2(i & ${W - 1}, i >> 10); }
void grow(out vec3 p, out vec3 n, out vec4 more, out vec4 who, out float shade, out vec3 foot, out float dist, out vec3 way, out float thin) {
  int t = int(uRing.x + mod(uRing.z + ii, uRing.y) + 0.5) * 2;
  vec4 A = texelFetch(uTrees, cellAt(t), 0), B = texelFetch(uTrees, cellAt(t + 1), 0);
  if (uPast.w < 1.0 && distance(A.xz, uPast.xy) < uPast.z) B.xy *= uPast.w * (0.85 + 0.4 * fract(B.w * 7.3)); // the trees along a street were young once
  int kind = int(B.z) / ${FORMS}, form = int(B.z) - kind * ${FORMS}, o = (form < ${VARIANTS} ? kind * ${VARIANTS} + form : ${KINDS * VARIANTS} + form - ${VARIANTS}) * int(uRing.w + 0.5) * 4 + int(vi + 0.5) * 4;
  vec4 a = texelFetch(uShape, cellAt(o), 0), b = texelFetch(uShape, cellAt(o + 1), 0), c = texelFetch(uShape, cellAt(o + 2), 0);
  more = texelFetch(uShape, cellAt(o + 3), 0);
  foot = A.xyz;
  dist = distance(uEye, A.xyz + vec3(0.0, B.y * 0.5, 0.0));
  float m = smoothstep(uNear.x, uNear.y, dist), cs = cos(A.w), sn = sin(A.w), trunk = clamp(0.1 + B.y * 0.018, 0.1, 0.42) * step(0.01, B.x);
  p = mix(a.xyz, c.xyz, m);
  p.y += (B.z - floor(B.z)) * (1.0 - p.y) * min(1.0, p.y * ${(1 / KNEE).toFixed(3)}); // the crown is lifted, see raise() in species.ts
  p *= B.xyx;
  bool leaf = more.z > 0.5 && more.z < 1.5;
  way = vec3(a.w, c.w, more.x); way = vec3(way.x * cs + way.z * sn, way.y, way.z * cs - way.x * sn);
  float thick = leaf ? 0.0 : mix(a.w, c.w, m) * trunk;
  thin = 1.0;
  if (thick > 0.0) { float least = dist * uPx * 0.42; thin = min(1.0, thick / least); thick = max(thick, least); } // never thinner than a pixel, or it would flicker
  n = b.xyz; shade = b.w;
  p += n * thick * vec3(1.0, 0.45, 1.0);
  p = vec3(p.x * cs + p.z * sn, p.y, p.z * cs - p.x * sn); n = vec3(n.x * cs + n.z * sn, n.y, n.z * cs - n.x * sn);
  who = vec4(float(kind), B.w, B.xy);
  float w = length(uWind), s = more.w * (0.35 + 0.65 * smoothstep(0.0, 14.0, B.y)), ph = uTime * (1.1 + B.w) + A.x * 0.2 + A.z * 0.13;
  vec2 sway = uWind * 0.006 * B.y / 10.0 + vec2(sin(ph), cos(ph * 0.8)) * (0.004 + w * 0.0018) * B.y * 0.12;
  if (more.z > 0.5) sway += vec2(sin(ph * 2.3 + more.y * 9.0 + p.x), cos(ph * 2.7 + p.z)) * (0.006 + w * 0.004) * (1.0 - m);
  p.xz += sway * s;
  p += A.xyz;
}`;

const bark = [0x5b5248, 0x57514b, 0x54493d, 0x4d443c, 0x59483c, 0x6a6157, 0x6d675c, 0x6a5c40, 0x584a44, 0x5d5146, 0x55463b, 0x7a5a44].map((h) => { const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); });
/** How much sky one sees through the leaves of each kind, near and at a middle distance. */
const AIRY = [0.10, 0.02, 0.06, 0.30, 0.02, 0.22, 0.16, 0.05, 0.05, 0.05, 0, 0];
/** Holes in a crown that is not full, the same in the picture and in its shadow. */
const HOLES = 'if (vKind > 0.5 && vKind < 1.5) { float k = vFull; if (k < 0.985 && 0.34 * vnoise3(vWP * 1.9) + 0.36 * vnoise3(vWP * 5.3) + 0.30 * vnoise3(vWP * 12.0) > mix(0.24, 0.80, k)) discard; }';
const FANS = `vec4 fan = vec4(0.0); float leafy = 0.0;
  if (vKind > 1.5 && vKind < 2.5) {
    fan = texture(uFan, vP);
    vec2 cell = floor(vP * 15.0);
    leafy = max(fan.g * step(h21(cell + floor(vTone * 91.0)), vMuch * 1.15), fan.b * step(0.04, vMuch) * min(1.0, vMuch * 2.5));
  }`;

/** In a patch of another season (patch.ts) every pixel of a tree decides for itself which day it is, so both trees have to be there: the least and the most that its crown is full. */
const BOTH = 'if (uPatch.z > 0.0) { uDay = uIn[2].y; float f = wear(gw.x, gw.y, 0).a; least = min(least, f); most = max(most, f); }';
const TURNED = `vFull = aFull; vMuch = aMuch; vLeaf = aLeaf; vBit = aBit;
      if (season_ > 0.5) { vec4 l = wear(vSort, vTone, 0), b = wear(vSort, vTone, 1); vLeaf = l.rgb; vFull = l.a; vBit = b.rgb; vMuch = b.a; }`;

function material(uniforms: Record<string, { value: unknown }>) {
  const m = lambert({
    name: 'grove', uniforms: { ...G, ...NOISE, ...uniforms, uBark: { value: bark }, uFall: U.uFall },
    vHead: `${READ}\n${YEAR}\nvarying vec2 vP;\nflat varying float vKind, vTone, aFull, aMuch, vSort;\nflat varying vec3 aLeaf, aBit;\nvarying float vShade, vAway, vThin;\nvarying vec3 vOut;`,
    vNormal: 'vec3 gp, gn, gf; vec4 gm, gw; float gs, gd, gt; vec3 go; grow(gp, gn, gm, gw, gs, gf, gd, go, gt); vec3 objectNormal = gn;',
    vBegin: `transformed = gp; vP = gm.xy; vKind = gm.z; vTone = gw.y; vSort = gw.x; vShade = gs; vAway = gd; vOut = gm.z > 2.5 ? gp - gf : go; vThin = gt;
      uDay = w_uDay; // instead of seasonNow: a tree is not in or out as a whole
      { vec4 l = wear(gw.x, gw.y, 0), b = wear(gw.x, gw.y, 1); aLeaf = l.rgb; aFull = l.a; aBit = b.rgb; aMuch = b.a; }
      float least = aFull, most = aFull; ${BOTH}
      bool gone = gm.z > 0.5 && gm.z < 1.5 && most < 0.02;
      #ifdef HAZE
      gone = gone && gd < 55.0;
      #endif
      if (gone || gm.z > 1.5 && gm.z < 2.5 && least > 0.93) transformed = vec3(0.0, -99999.0, 0.0);`,
    fHead: `uniform sampler2D uFan;\nuniform vec3 uBark[${KINDS}];
const float AIRY[${KINDS}] = float[](${AIRY.map((v) => v.toFixed(2)).join()});\nuniform float uFest, uFall;\nuniform vec4 uMe;\n${YEAR}\nvarying vec2 vP;\nflat varying float vKind, vTone, aFull, aMuch, vSort;\nflat varying vec3 aLeaf, aBit;\nfloat vFull, vMuch;\nvec3 vLeaf, vBit;\nvarying float vShade, vAway, vThin;\nvarying vec3 vOut;\n${NOISE_GLSL}\n${LEAF_GLSL}`,
    color: `${TURNED}
      if (uPatch.z > 0.0) { // what the corners would have left out
        if (vKind > 1.5 && vKind < 2.5 && vFull > 0.93) discard;
        #ifdef HAZE
        if (vAway < 55.0)
        #endif
        if (vKind > 0.5 && vKind < 1.5 && vFull < 0.02) discard;
      }
      // What stands between the lens and the player thins out to a quarter of its pixels: half a metre round the line from one to the other.
      if (uMe.w > 0.0) {
        vec3 to = uMe.xyz - cameraPosition; float far = length(to), t = dot(vWP - cameraPosition, to) / far;
        if (t < far - 0.4 && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(0.0671, 0.00584)))) > mix(0.25, 1.01, smoothstep(0.45, 0.95, length(vWP - cameraPosition - to * (max(t, 0.0) / far))))) discard;
      }
      // A lens that is pushed into a crown looks out of a ragged hole in it, not at the inside of its leaves.
      if (vKind > 0.5) { float by = length(cameraPosition - vWP); if (by < 3.9 && by < 2.7 + 1.2 * vnoise3(vWP * 4.0)) discard; }
      vec3 c = uBark[int(vSort + 0.5)] * (1.05 + 0.5 * vTone);
      float hold = 0.8, a = 1.0;
      vec3 lean = vec3(0.0);
      ${FANS}
      if (vKind < 0.5 && vP.y > 4.0) { n = vec3(0.0, 1.0, 0.0); c = vec3(0.36, 0.25, 0.14) * (0.8 + 0.3 * vnoise(vWP.xz * 23.0)); } // the top of a stump
      else if (vKind < 0.5) { c *= (0.78 + 0.45 * vnoise(vec2(vP.x * 9.0, vWP.y * 1.3))) * (0.70 + 0.30 * smoothstep(0.0, 1.1, vP.y)); a = vThin; }
      else if (vKind > 1.5 && vKind < 2.5) {
        // Twigs: sharp close up, a haze once they are finer than the pixels.
        float px = fwidth(vP.y) * ${FAN}.0, cover = max(fan.r, leafy);
        a = mix(smoothstep(0.30, 0.62, cover), min(1.0, cover * mix(1.5, 2.3, smoothstep(2.4, 5.0, px))), smoothstep(0.7, 2.0, px)); // samples of one sheet do not add up to those of another, so far away each has to count for more
        if (a < 0.06) discard;
        c = mix(c, vec3(dot(c, vec3(0.35, 0.45, 0.20))), 0.55); // twigs are gray, or a low sun makes dry leaves of them
        if (vSort > 6.5 && vSort < 7.5) c = vec3(0.26, 0.185, 0.10); // yellow twigs
        c = mix(c * (0.75 + 0.5 * vShade), vBit * (0.7 + 0.5 * vShade), clamp(leafy * 1.6 - 0.2, 0.0, 1.0)) * mix(1.0, 0.56, smoothstep(30.0, 130.0, vAway)); // many twigs, much shade between them
        c = mix(c, vec3(0.94, 0.97, 1.015), clamp(uSnow * 1.1 - 0.15, 0.0, 1.0) * (0.24 + 0.60 * uFall) * mix(fan.a, 0.32, smoothstep(0.7, 2.0, px)) * smoothstep(0.25, 0.6, vnoise(w * 0.7) + 0.25) * (1.0 - gDry));
        hold = 0.0;
      #ifdef HAZE
      } else if (vKind < 1.5 && vFull < 0.02) {
        // The twigs of a bare crown far away.
        float q = foliage(vWP * 0.8);
        a = smoothstep(0.02, 0.62, abs(dot(normalize(vOut), V))) * smoothstep(0.32, 0.56, q) * mix(0.42, 0.80, smoothstep(90.0, 210.0, vAway)) * smoothstep(55.0, 110.0, vAway);
        if (a < 0.05) discard;
        c = vSort > 6.5 && vSort < 7.5 ? vec3(0.155, 0.135, 0.082) : mix(c, vec3(dot(c, vec3(0.35, 0.45, 0.20))), 0.55) * 0.80;
        c = mix(c, vBit, vMuch * 0.75) * (0.62 + 0.50 * vShade);
        c = mix(c, vec3(0.94, 0.97, 1.015), clamp(uSnow - 0.15, 0.0, 1.0) * (0.08 + 0.24 * uFall) * (1.0 - gDry));
        hold = 0.0;
      #endif
      } else {
        // Light falls on clusters of leaves, not on the flat faces of the shape. Farther away the clusters are larger.
        vec3 facet = normalize(cross(dFdx(vWP), dFdy(vWP))), at = vWP * mix(1.0, 0.34, smoothstep(30.0, 260.0, vAway)) * (vSort > 6.5 && vSort < 7.5 ? vec3(1.5, 0.28, 1.5) : vec3(1.0)); // willows hang in strands
        if (dot(facet, V) < 0.0) facet = -facet;
        vec4 q = foliage2(at, vWN, lean);
        float g = smoothstep(0.30, 0.70, dot(q, vec4(0.20, 0.35, 0.35, 0.10))), l = dot(q, vec4(0.0, 0.25, 0.45, 0.30));
        if (vKind < 1.5) { float air = AIRY[int(vSort + 0.5)] * smoothstep(200.0, 90.0, vAway) * mix(0.35, 1.0, smoothstep(5.0, 24.0, vAway)); if (l < 0.28 + 0.62 * air) discard; } // gaps between the twigs; close by, single leaves make them
        #ifdef RAG
        // Leaves break up the outline.
        if (vKind < 1.5) {
          float edge = abs(dot(normalize(vOut), V)), near = 1.0 - smoothstep(36.0, 70.0, vAway), fine = 1.0 - smoothstep(14.0, 38.0, vAway), k = vnoise3(vWP * 7.0) * 0.6 + 0.4 * vnoise3(vWP * 15.0);
          vec3 tilt; vec4 s = leafage(vWP, facet, vSort > 10.5 ? 1.0 : vSort > 6.5 && vSort < 7.5 ? 1.5 : 2.3, tilt); // single leaves, or tufts of needles
          if (s.g < 0.5 || edge + 0.30 * s.r * fine < (0.08 + 0.85 * k * k) * near + 0.30 * k * (1.0 - near) + 0.12 * fine || k > 0.70 + 0.012 * vAway && n.y < 0.3) discard;
          g = mix(mix(g, smoothstep(0.25, 0.75, k), 0.55 * near), s.r * 1.25 - 0.15, 0.62 * fine); lean = mix(lean, lean * 0.7 + tilt * 0.8, fine);
        }
        float fir = 1.0;
        if (vKind > 2.5) { // a spruce close by: every tier ends in the tips of its branches, and those are full of needles
          float near = 1.0 - smoothstep(26.0, 56.0, vAway), tier = floor((vKind - 3.0) * 50.0 + 0.5), way = atan(vOut.z, vOut.x) / 6.2832, u = way * 23.0 + tier * 0.37 + vTone * 9.0, f = abs(fract(u) - 0.5) * 2.0, id = h21(vec2(mod(floor(u), 23.0), tier)), in_ = vP.y;
          if (in_ < 1.5) {
            float cut = (0.03 + (0.12 + 0.16 * id) * pow(f, 1.4) + 0.05 * vnoise(vec2(way * 170.0, tier + in_ * 9.0))) * near;
            if (in_ < cut) discard;
            float comb = vnoise(vec2(way * 250.0 + in_ * 14.0 * sign(fract(u) - 0.5), in_ * 11.0 + tier * 3.0));
            fir = mix(1.0, (0.72 + 0.34 * (1.0 - f)) * (0.66 + 0.62 * comb), near); lean += near * vec3(comb - 0.5, 0.2 * (0.5 - f), id - 0.5) * 0.7;
          }
        }
        #endif
        #ifdef FRAY
        if (vKind < 1.5 && abs(dot(normalize(vOut), V)) < 1.7 * (l - 0.36) * (1.0 - 0.4 * smoothstep(60.0, 200.0, vAway))) discard;
        #endif
        lean *= vKind > 2.5 ? 0.3 : 1.25;
        #ifdef HALF
        ${HOLES}
        #endif
        n = normalize(mix(n, facet, vKind > 2.5 ? 0.25 : 0.12));
        vec3 lf = mix(vec3(dot(vLeaf, vec3(0.3, 0.6, 0.1))), vLeaf, 0.84);
        c = lf * mix(vec3(0.94, 0.96, 1.05), vec3(1.10, 1.05, 0.86), vTone) * (0.66 + 0.50 * g) * (1.0 + 0.07 * (h31(floor(facet * 5.0) + floor(vTone * 50.0)) - 0.5)) * (0.40 + 0.80 * vShade);
        // Sun through the leaves, seen from below.
        if (vKind < 1.5) glow += vLeaf * uSunCol * (0.16 * pow(max(dot(-V, uSunDir), 0.0), 3.0) + 0.05) * (0.4 + g) * vShade * (1.0 - uSnow * 0.5);
        if (vSort > 9.5) { // evergreens: needles, snow on the boughs, and on some of them lights
          if (vKind > 2.5) {
            float way = atan(vOut.z, vOut.x) / 6.2832;
            c *= 0.80 + 0.34 * vnoise(vec2(way * 60.0, vWP.y * 2.0));
            #ifdef RAG
            c *= fir;
            #endif
            n.y += 0.22 * step(0.0, n.y); // the boughs carry snow although they slope
            hold = vP.y > 1.5 ? 0.0 : 0.56 + 0.34 * smoothstep(0.75, 0.05, vP.y) * 0.8 - 0.35 * vnoise(vec2(way * 40.0, vWP.y * 1.5));
          } else { n.y += 0.35 * step(-0.15, n.y); hold = 0.95; } // the pads of a pine carry more than they show
          if (uFest > 0.0 && fract(vTone * 7.31) < 0.42 && vP.y < 1.5) {
            vec3 q = vWP * 2.6, i = floor(q), f = fract(q) - 0.5; float r = h31(i);
            float away = smoothstep(90.0, 25.0, vAway), dot_ = smoothstep(0.20, 0.05, length(f - (vec3(r, h31(i + 7.0), h31(i + 13.0)) - 0.5) * 0.5)) * step(0.45, r);
            vec3 col = fract(vTone * 17.7) < 0.6 ? vec3(1.0, 0.72, 0.38) : fract(r * 37.0) < 0.25 ? vec3(1.0, 0.16, 0.10) : fract(r * 37.0) < 0.5 ? vec3(0.15, 0.85, 0.25) : fract(r * 37.0) < 0.75 ? vec3(0.2, 0.4, 1.0) : vec3(1.0, 0.7, 0.2);
            glow += col * uFest * mix(0.05, dot_ * 2.6, away);
          }
        }
      }
      n = normalize(n);
      diffuseColor = vec4(weathered(c, n, w, hold), a);`,
    normal: 'normal = normalize(normal + mat3(viewMatrix) * lean);',
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 5.0) * 0.55;',
  }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); // alpha counts samples and stays out of the canvas
  return m;
}

function depth(uniforms: Record<string, { value: unknown }>) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => 'grove-depth';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind, uPast: U.uPast }, G, PATCH, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform vec2 uWind;\n${READ}\n${YEAR.replace('uniform float uDay;', 'uniform float uDay; uniform vec4 uPatch, uIn[5];').replace('float seed, int row)', 'float seed, int row, float uDay)')}\nvarying vec3 vWP;\nvarying vec2 vP;\nflat varying float vKind, vTone;\nflat varying vec4 vWas;`)
      .replace('#include <begin_vertex>', `vec3 gn, gf; vec4 gm, gw; float gs, gd, gt; vec3 transformed, go; grow(transformed, gn, gm, gw, gs, gf, gd, go, gt);
        vWP = transformed; vP = gm.xy; vKind = gm.z; vTone = gw.y; vWas = vec4(wear(gw.x, gw.y, 0, uDay).a, wear(gw.x, gw.y, 1, uDay).a, 0.0, 0.0); float least = vWas.x, most = vWas.x;
        if (uPatch.z > 0.0) { vWas.zw = vec2(wear(gw.x, gw.y, 0, uIn[2].y).a, wear(gw.x, gw.y, 1, uIn[2].y).a); least = min(least, vWas.z); most = max(most, vWas.z); }
        if (gm.z > 0.5 && gm.z < 1.5 && most < 0.02 || gm.z > 1.5 && gm.z < 2.5 && least > 0.93) transformed = vec3(0.0, -99999.0, 0.0);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uFan;\nvarying vec3 vWP;\nvarying vec2 vP;\nflat varying float vKind, vTone;\nflat varying vec4 vWas;\n${PATCH_AT}
      float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float vnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
        vec4 a = mix(vec4(h31(i), h31(i + e.xxy), h31(i + e.xyx), h31(i + e.xyy)), vec4(h31(i + e.yxx), h31(i + e.yxy), h31(i + e.yyx), h31(i + e.yyy)), f.x); vec2 b = mix(a.xy, a.zw, f.y); return mix(b.x, b.y, f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        bool in_ = uPatch.z > 0.0 && inPatch(vWP) > 0.15; float vFull = in_ ? vWas.z : vWas.x, vMuch = in_ ? vWas.w : vWas.y;
        if (uPatch.z > 0.0 && (vKind > 0.5 && vKind < 1.5 && vFull < 0.02 || vKind > 1.5 && vKind < 2.5 && vFull > 0.93)) discard;\n${FANS}\nif (vKind > 1.5 && vKind < 2.5 && max(fan.r, leafy) < 0.30) discard;\n#ifdef HALF\n${HOLES}\n#endif`);
  };
  return m;
}

interface Lot { m: Float32Array; kind: Uint8Array; tone: Float32Array; /** How far the crowns are lifted, and what has become of each tree: see species.ts. */ lift: Float32Array; state: Uint8Array | null; n: number; x: number; z: number }
type Cut = Omit<ReturnType<typeof broadIndex>, 'idx' | 'n'> & { all: number };
/** A ring of trees around the eye, sorted by direction. `start` has the first tree of every direction; `firs` counts the evergreens. */
interface Band { mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.Material>; mat: THREE.Material; ring: THREE.Vector4; near: THREE.Vector2; cut: Cut; level: number; start: Uint32Array; n: number; firs: number }
type Mode = 'leaf' | 'half' | 'bare';

/** What is drawn of the index of a band: in summer no thin limbs and no twigs, in winter no clumps where nothing needs them. */
const range = (b: Band, mode: Mode, shade: boolean): [number, number] => { const { all, wood, thin, finest } = b.cut; return mode === 'leaf' ? [0, b.level || shade ? thin : finest] : mode === 'bare' && !b.firs && (shade || !b.level) ? [wood, all - wood] : [0, all]; };

/** All trees of the detailed chunks: four bands of distance around the eye, and two lists of their own for the shadows, in simpler shapes. */
class Stand {
  readonly root = new THREE.Group();
  /** Bands that are seen, then the near and the far list of those that throw shadows. */
  seen: Band[] = []; shade: Band[] = [];
  /** For the weeks in which the crowns are bare: the far list again with nothing but limbs and twigs, and the evergreens of it. */
  private twigs: Band; private firs: Band;
  private data = new Float32Array(W * 4 * 4);
  private trees = { value: table(this.data, THREE.FloatType) };
  private cap = 256;
  /** Trees in the last picture. */
  drawn = 0;
  edges = [60, 130, 230, 1e6];
  /** How far shadows reach, and where the near list ends. */
  reach = 340; split = 58;

  constructor() {
    pictures(); noise();
    const shapes = [0, 1, 2, 3].map((level) => {
      const { idx, n, ...cut } = broadIndex(level), d = new Uint16Array(Math.ceil((n * 4 * SHAPES) / W) * W * 4);
      for (let i = 0; i < SHAPES; i++) { const old = i < KINDS * VARIANTS, k = old ? Math.floor(i / VARIANTS) : T.LOCUST, s = broadleaf(k, old ? i % VARIANTS : i - KINDS * VARIANTS + VARIANTS, level); if (s.n !== n) throw new Error(`tree ${k}: ${s.n} vertices, not ${n}`); const o = i * n * 16; for (let q = 0; q < s.v.length; q++) d[o + q] = THREE.DataUtils.toHalfFloat(s.v[q]); }
      return { value: table(d, THREE.HalfFloatType), n, idx, cut: { ...cut, all: idx.length } };
    }), blank = new THREE.MeshBasicMaterial();
    const make = (level: number, shade: boolean): Band => {
      const s = shapes[level], ring = new THREE.Vector4(0, 1, 0, s.n), near = new THREE.Vector2(1e6, 2e6), u = { uShape: { value: s.value }, uTrees: this.trees, uRing: { value: ring }, uNear: { value: near } }, g = new THREE.InstancedBufferGeometry(), mat = shade ? depth(u) : material(u);
      g.setAttribute('vi', new THREE.BufferAttribute(Float32Array.from({ length: s.n }, (_, i) => i), 1)); g.setAttribute('ii', this.numbers()); g.setIndex(s.idx); g.instanceCount = 0;
      const mesh = new THREE.Mesh(g, shade ? blank : mat); mesh.name = shade ? 'grove-shade' : 'grove'; mesh.frustumCulled = false; mesh.receiveShadow = !shade; mesh.castShadow = shade;
      if (shade) mesh.customDepthMaterial = mat;
      this.root.add(mesh);
      return { mesh, mat, ring, near, cut: s.cut, level, start: new Uint32Array(BINS + 1), n: 0, firs: 0 };
    };
    this.seen = [0, 1, 2, 3].map((l) => make(l, false)); this.shade = [1, 3].map((l) => make(l, true));
    this.twigs = make(2, true); this.firs = make(3, true);
    // These exist for the shadows only: outside of that pass they have no trees.
    [...this.shade, this.twigs, this.firs].forEach((B, i) => {
      const g = B.mesh.geometry;
      B.mesh.onBeforeShadow = (_r, _o, _c, cam) => { g.instanceCount = i && (cam as THREE.OrthographicCamera).right < this.split * 0.7 ? 0 : B.mesh.userData.count ?? 0; };
      B.mesh.onAfterShadow = () => { g.instanceCount = 0; };
    });
  }
  private numbers() { return new THREE.InstancedBufferAttribute(Float32Array.from({ length: this.cap }, (_, i) => i), 1); }

  sort(lots: Iterable<Lot>, eye: THREE.Vector3) {
    let all = 0;
    const L = [...lots]; for (const l of L) all += l.n;
    const rows = Math.ceil((all * 6) / W + 0.01);
    if (this.data.length < rows * W * 4) { this.trees.value.dispose(); this.data = new Float32Array(Math.ceil(rows * 1.3) * W * 4); this.trees.value = table(this.data, THREE.FloatType); }
    const E = this.edges.map((e) => e * e), S = [this.split ** 2, (this.reach + 40) ** 2], bands = [...this.seen, ...this.shade, this.firs], N = this.seen.length, where = new Int32Array(all), shade = new Int32Array(all), green = new Int32Array(all).fill(-1), count = new Uint32Array(bands.length * BINS);
    for (const B of bands) B.firs = 0;
    let i = 0;
    for (const l of L) for (let k = 0; k < l.n; k++, i++) {
      const o = k * 16, m = l.m;
      where[i] = shade[i] = -1;
      if (!(m[o + 5] > 0 && (m[o] || m[o + 2]))) continue; // taken out by somebody
      const x = m[o + 12] + l.x - eye.x, y = m[o + 13] + m[o + 5] * 0.5 - eye.y, z = m[o + 14] + l.z - eye.z, d = x * x + y * y + z * z, dir = Math.floor(((Math.atan2(z, x) / 6.283186) + 0.5) * BINS) & (BINS - 1), fir = l.kind[k] >= BROAD ? 1 : 0;
      let b = 0; while (b < N - 1 && d >= E[b]) b++;
      count[(where[i] = b * BINS + dir)]++; bands[b].firs += fir;
      if (d < S[1]) { b = d < S[0] ? N : N + 1; count[(shade[i] = b * BINS + dir)]++; bands[b].firs += fir; if (fir && b > N) count[(green[i] = (N + 2) * BINS + dir)]++; }
    }
    let at = 0, most = 0;
    const next = new Uint32Array(count.length);
    bands.forEach((B, b) => { B.ring.x = at; let n = 0; for (let q = 0; q < BINS; q++) { B.start[q] = n; next[b * BINS + q] = at + n; n += count[b * BINS + q]; } B.start[BINS] = B.n = n; at += n; B.ring.y = Math.max(1, n); most = Math.max(most, n); });
    i = 0;
    const D = this.data;
    for (const l of L) for (let k = 0; k < l.n; k++, i++) {
      if (where[i] < 0) continue;
      const o = k * 16, m = l.m, x = m[o + 12] + l.x, z = m[o + 14] + l.z, tone = l.tone[k], turn = Math.atan2(-m[o + 2], m[o]), r = Math.hypot(m[o], m[o + 2]), is = l.state?.[k] ?? 0, sort = l.kind[k] * FORMS + (is === STATE.YOUNG && l.kind[k] < BROAD ? VARIANTS : is === STATE.STUMP ? VARIANTS + 1 : variantOf(tone)) + 0.001 + l.lift[k]; // whole numbers are read from it, so none may come out a hair too small
      for (const s of [where[i], shade[i], green[i]]) { if (s < 0) continue; const q = next[s]++ * 8; D[q] = x; D[q + 1] = m[o + 13]; D[q + 2] = z; D[q + 3] = turn; D[q + 4] = r; D[q + 5] = m[o + 5]; D[q + 6] = sort; D[q + 7] = tone; }
    }
    { const F = this.shade[1], T_ = this.twigs; T_.ring.set(F.ring.x, F.ring.y, 0, T_.ring.w); T_.start = F.start; T_.n = F.n; T_.firs = F.firs; }
    this.trees.value.needsUpdate = true;
    if (most > this.cap) { this.cap = Math.ceil(most * 1.3); const a = this.numbers(); for (const B of [...bands, this.twigs]) renumber(B.mesh.geometry, a); }
  }

  /** Which part of each band is drawn: `az` is where the camera looks, `half` how far to each side it sees. `full` says how full the crowns are on the whole. */
  aim(az: number, half: number, mode: Mode, full: number, lite: boolean) {
    this.drawn = 0;
    /** The trees of a band within `h` to both sides: the first one, and how many. */
    const part = (B: Band, h: number): [number, number] => {
      if (h >= Math.PI * 0.98 || !B.n) return [0, B.n];
      const lo = Math.floor(((az - h) / 6.283186 + 0.5) * BINS), hi = Math.floor(((az + h) / 6.283186 + 0.5) * BINS) + 1, s = (q: number) => B.start[((q % BINS) + BINS) % BINS] + Math.floor(q / BINS) * B.n;
      return [((s(lo) % B.n) + B.n) % B.n, Math.min(B.n, s(hi) - s(lo))];
    };
    this.seen.forEach((B, b) => {
      const inner = b ? this.edges[b - 1] : 0, [first, n] = part(B, b ? half + Math.asin(Math.min(1, 17 / inner)) : 9), g = B.mesh.geometry;
      B.ring.z = first; g.instanceCount = n; g.setDrawRange(...range(B, mode, false)); B.mesh.visible = n > 0; this.drawn += n;
      // The last few metres belong to the next shape already: the trees are sorted again only after some steps.
      const e = this.edges[b]; if (b < 3) B.near.set(e * 0.68, e - 8.5);
      this.dress(B.mat, mode === 'leaf' ? THREE.FrontSide : THREE.DoubleSide, mode !== 'leaf', { HALF: mode === 'half', RAG: !b, FRAY: b === 1 && !lite, HAZE: b > 0 && mode !== 'leaf' });
    });
    const bare = mode === 'bare' || full < 0.3;
    [this.shade[0], bare ? this.twigs : this.shade[1], ...(bare ? [this.firs] : [])].forEach((B, b) => {
      const [first, n] = part(B, b ? half + 0.6 : 9), { all, wood } = B.cut;
      B.ring.z = first; B.mesh.userData.count = n; B.mesh.visible = n > 0; B.mesh.geometry.setDrawRange(...(b ? (B === this.twigs ? [wood, all - wood] : [0, all]) as [number, number] : range(B, mode, true)));
      B.mesh.material.side = mode === 'leaf' ? THREE.FrontSide : THREE.DoubleSide; // the shadow pass asks this one
      this.dress(B.mat, B.mesh.material.side, false, { HALF: mode === 'half' });
    });
    for (const B of bare ? [this.shade[1]] : [this.twigs, this.firs]) B.mesh.visible = false;
  }
  /** Give a material its switches. It is compiled again only when they change. */
  private dress(m: THREE.Material, side: THREE.Side, samples: boolean, want: Record<string, boolean>) {
    const on = Object.keys(want).filter((k) => want[k]).join();
    if (m.side === side && m.alphaToCoverage === samples && m.userData.on === on) return;
    m.side = side; m.alphaToCoverage = samples; m.userData.on = on; m.defines = Object.fromEntries(Object.keys(want).filter((k) => want[k]).map((k) => [k, 1])); m.needsUpdate = true;
  }
}

/** Give a set more room. The renderer remembers how many instances the first attribute had room for, and would never draw more. */
export function renumber(g: THREE.InstancedBufferGeometry, a: THREE.InstancedBufferAttribute) { g.setAttribute('ii', a); delete (g as { _maxInstanceCount?: number })._maxInstanceCount; }

/** The trees near the player, and what the camera and the season make of them. */
export class Grove {
  readonly stand = new Stand();
  readonly root = this.stand.root;
  private lots = new Map<number, Lot>();
  private at = new THREE.Vector3(1e9, 0, 0);
  private dirty = false;
  private day = -1;
  private mode: Mode = 'leaf'; private full = 1;
  private dir = new THREE.Vector3();
  /** Where the camera looks, and how far to each side it sees, on the ground. */
  az = 0; half = 9;
  constructor() { this.root.matrixAutoUpdate = false; }

  /** `m` has one matrix per tree, column-major, and may still change until the next frame. `kind` is the species of each, `tone` its own shade
   *  from 0 to 1, which also says how early it is in the year. */
  add(key: number, m: Float32Array, kind: Uint8Array, tone: Float32Array, x: number, z: number, lift = new Float32Array(kind.length), state: Uint8Array | null = null) { if (kind.length) { this.lots.set(key, { m, kind, tone, lift, state, n: kind.length, x, z }); this.dirty = true; } }
  remove(key: number) { if (this.lots.delete(key)) this.dirty = true; }
  /** The species of the trees of a chunk, in the order of its matrices. */
  kinds(key: number) { return this.lots.get(key)?.kind; }
  tones(key: number) { return this.lots.get(key)?.tone; }
  lifts(key: number) { return this.lots.get(key)?.lift; }

  /** The other day of the year if a patch of another season (patch.ts) reaches a tree, or 0. Only then the trees are drawn with everything they may need. */
  private patched() {
    const { x, y: z, z: r } = PATCH.uPatch.value;
    if (r <= 0) { this.open[2] = -1; return 0; }
    const o = this.open;
    if (o[2] < 0 || this.lots.size !== o[3] || Math.hypot(x - o[0], z - o[1]) > 1) {
      let best = 1e6;
      for (const l of this.lots.values()) if (Math.abs(l.x + 128 - x) < 400 && Math.abs(l.z + 128 - z) < 400) for (let k = 0; k < l.n; k++) { const m = l.m, q = k * 16; best = Math.min(best, Math.hypot(m[q + 12] + l.x - x, m[q + 14] + l.z - z) - Math.hypot(m[q], m[q + 2])); }
      this.open = [x, z, Math.max(0, best), this.lots.size];
    }
    return r + 2 > this.open[2] ? PATCH.uIn.value[2].y : 0;
  }
  /** Where that was asked last, metres from there to the nearest crown, and how many chunks there were. */
  private open = [0, 0, -1, 0]; private other = 0;

  /** Once a frame, with the camera as it will be used. `reach`: how far shadows are drawn. */
  update(cam: THREE.PerspectiveCamera, day: number, lite: boolean, reach: number, height: number) {
    const eye = G.uEye.value.copy(cam.position), S = this.stand, E = lite ? [26, 62, 130, 1e6] : [60, 130, 230, 1e6], far = lite ? 110 : reach;
    if (E[0] !== S.edges[0] || far !== S.reach) { S.edges = E; S.reach = far; S.split = lite ? 32 : 58; this.dirty = true; }
    if (this.dirty || eye.distanceTo(this.at) > 7) { this.dirty = false; this.at.copy(eye); S.sort(this.lots.values(), eye); }
    G.uPx.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, height);
    const other = this.patched();
    if (Math.abs(day - this.day) > 0.2 || other !== this.other) {
      this.day = G.uDay.value = day; this.other = other;
      let lo = 255, hi = 0, sum = 0;
      for (let k = 0; k < BROAD; k++) for (const o of other ? [day, other] : [day]) for (const d of [-SPREAD / 2 - 2, 0, SPREAD / 2 + 2]) { const f = wears(k, (o + d + 366) % 366)[3]; lo = Math.min(lo, f); hi = Math.max(hi, f); sum += f / 255; }
      this.mode = hi < 4 ? 'bare' : lo > 251 ? 'leaf' : 'half'; this.full = other && this.mode === 'half' ? 1 : sum / BROAD / 3; // where some are full, all may throw full shadows
    }
    // How far to each side the picture reaches, measured on the ground: more when the camera looks up or down.
    const d = this.dir; cam.getWorldDirection(d);
    const az = Math.atan2(d.z, d.x), up = (cam.fov * Math.PI) / 360, pitch = Math.asin(Math.min(1, Math.abs(d.y)));
    let half = 0;
    if (pitch + up > 1.2 || Math.abs(d.y) > 0.95) half = 9;
    else for (const [i, j] of [[1, 1], [1, 0], [1, -1], [-1, 1], [-1, 0], [-1, -1]]) { d.set(i, j, 0.5).unproject(cam).sub(cam.position); let a = Math.atan2(d.z, d.x) - az; a -= Math.round(a / 6.283186) * 6.283186; half = Math.max(half, Math.abs(a)); }
    this.az = az; this.half = half;
    S.aim(az, half, this.mode, this.full, lite);
  }
}
