import * as THREE from 'three';
import { direction, moonAt, sunAt } from '../core/sun';
import { LIB } from './glsl';
import { U } from './materials';
import { G } from './leaves';
import { PATCH, PATCH_AT } from './patch';
import { dressLand } from './turf';
import { Clouds } from './clouds';
import { NOISE, NOISE_GLSL, noise } from './noise';

/** How many windows of homes are lit at every full hour, from midnight on. In between one after the other goes on or out. */
const LIT = [0.20, 0.12, 0.08, 0.06, 0.07, 0.13, 0.26, 0.35, 0.32, 0.30, 0.30, 0.30, 0.30, 0.30, 0.30, 0.33, 0.40, 0.48, 0.54, 0.56, 0.56, 0.52, 0.43, 0.30];
/** What the sky needs to know. Filled from live data or from settings. */
export interface Conditions {
  time: Date;
  /** 0 clear .. 1 overcast. */
  cloud: number;
  /** 0 none .. 1 heavy. */
  rain: number;
  snow: number;
  /** Lying snow, 0..1. */
  snowCover: number;
  /** How deep it lies in metres, where that is known. */
  snowDepth?: number;
  wet: number;
  /** Metres. */
  visibility: number;
  /** Where the wind blows to, metres per second, world x and z. */
  wind: [number, number];
  thunder: boolean;
  /** Wave height on the open lake in feet. Follows the wind when missing. */
  waves?: number;
  /** The day that snow-free land, leaves and flowers go by, if it is not that of `time`. */
  plants?: Date;
  /** On the way from one moment to another (game/spell.ts). The moon glides from where it was to where it will be: at half a year in four seconds it would flicker. */
  turning?: { from: Date; to: Date; k: number };
}

export const LAT = 41.93, LON = -87.65;
const c = (h: number) => new THREE.Color().setHex(h, THREE.SRGBColorSpace);
/** Colours by sun elevation in degrees: top, middle, horizon across from the sun, horizon under the sun, sunlight, clouds in the light, clouds in the shade. */
const KEYS: [number, ...THREE.Color[]][] = ([
  [-18, 0x0a1130, 0x131d42, 0x2a3050, 0x2a3050, 0x000000, 0x262c48, 0x171c36],
  [-10, 0x111c48, 0x232c60, 0x3a3a64, 0x644c70, 0x000000, 0x3c3b62, 0x222950],
  [-4, 0x2b4585, 0x6b6a9e, 0x94789c, 0xf28d60, 0x5a2a18, 0xe08c88, 0x595482],
  [0, 0x3f6db2, 0x93a2c6, 0xd6abb4, 0xffa75c, 0xff7c3a, 0xffae7e, 0x807298],
  [4, 0x4683c8, 0xa0bedb, 0xe4cabf, 0xffc87e, 0xffa052, 0xffd2a2, 0x9b91b0],
  [10, 0x4992d6, 0x9ecbe9, 0xecddc6, 0xffe2ac, 0xffc27c, 0xffebcd, 0xa8b1ce],
  [20, 0x4699da, 0x99ceee, 0xe2ebe6, 0xf6efd8, 0xffe4b8, 0xfffaf0, 0xb2c4df],
  [60, 0x3b93dc, 0x92cbf1, 0xdcedef, 0xe9f2ea, 0xfff4e2, 0xffffff, 0xb8cce5],
] as number[][]).map(([e, ...k]) => [e, ...k.map(c)]);
/** The lake in winter, in summer and under a lid; the same for its shallows, the river and the ponds. */
const WATERS = [0x4f7d94, 0x3292c4, 0x6d8791, 0x7a9a9c, 0x62c4c4, 0x8fa5a4, 0x667660, 0x66865f, 0x6f7c6c, 0x5d7a78, 0x4e8f84, 0x6b8583].map(c);
/** What stands on the banks: bare, in leaf, in snow. */
const BANKS = [0x4a4238, 0x4f7a3c, 0xb8c2cc].map(c);
/** Downtown, whose light hangs in the sky at night. */
const TOWN = [2300, 4300];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const amt_ = (q: Conditions) => Math.max(q.rain, q.snow);
/** The moon between two places in the sky. */
function glide(a: ReturnType<typeof moonAt>, b: ReturnType<typeof moonAt>, k: number): ReturnType<typeof moonAt> {
  const d = Math.atan2(Math.sin(b.azimuth - a.azimuth), Math.cos(b.azimuth - a.azimuth));
  return { azimuth: a.azimuth + d * k, elevation: a.elevation + (b.elevation - a.elevation) * k, lit: a.lit + (b.lit - a.lit) * k, waxing: k < 0.5 ? a.waxing : b.waxing };
}

/** Leaf cover and colours for a day of the year at Chicago's latitude. */
export function season(day: number) {
  const leaf = smooth(100, 138, day) * (1 - smooth(296, 330, day)), autumn = smooth(268, 304, day) * (1 - smooth(330, 345, day)), spring = (1 - smooth(120, 165, day)) * smooth(95, 110, day);
  const dry = 1 - smooth(85, 125, day) * (1 - smooth(300, 340, day));
  const fallen = Math.max(smooth(272, 312, day) * (1 - 0.8 * smooth(322, 350, day)), 0.2 * (1 - smooth(60, 100, day))), bloom = smooth(108, 124, day) * (1 - 0.75 * smooth(148, 175, day)) * (1 - smooth(250, 280, day));
  const ice = day > 200 ? smooth(349, 370, day) : 1 - smooth(48, 68, day); // from the middle of December until the first week of March
  return { leaf, fallen, bloom, ice, green: 1 - dry, tint: [1 + 2.1 * autumn + 0.25 * spring, 1 + 0.12 * autumn + 0.25 * spring, 1 - 0.45 * autumn], grass: [1 + 0.20 * dry, 1 - 0.21 * dry, 1 - 0.20 * dry] };
}

export class Atmosphere {
  readonly sky: THREE.Mesh;
  readonly drops: THREE.Mesh;
  readonly hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  /** Hide rain and snow when under a roof. */
  sheltered = false;
  /** Keep drops this many metres from the eye, for bridges and canopies. */
  cover = 0;
  flash = 0;
  /** Weaker for people who ask their device for less motion. */
  private bolt = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1;
  /** Fixed day of the year for plants, or null to follow the date. */
  day: number | null = null;
  /** The day of the year that plants go by. */
  yearday = 180;
  private skyU = {
    uLid: { value: 0 }, uHigh: { value: 0 }, uCloudCol: { value: new THREE.Color() }, uCloudDark: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3() }, uMoonLit: { value: 1 }, uMoonSide: { value: 1 },
    uStars: { value: 0 }, uDrift: { value: new THREE.Vector2() }, uDisc: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uTown: { value: new THREE.Vector4() }, uBolt: { value: new THREE.Vector4(1, 0, 0, 0) },
  };
  /** Where the drops hang: `seed` times the size of their box and what wind and time add, see the shader. One whose second seed is above 1 is not drawn. */
  falling!: { seed: THREE.InstancedBufferAttribute; u: { uKind: { value: number }; uAmt: { value: number }; uBlown: { value: THREE.Vector2 } } };
  private dropU = { uKind: { value: 0 }, uAmt: { value: 0 }, uCam: { value: new THREE.Vector3() }, uCover: { value: 0 }, uTint: { value: new THREE.Color() }, uBlown: { value: new THREE.Vector2() } };
  private blown = 0;
  private col = Array.from({ length: 7 }, () => new THREE.Color());
  readonly clouds = new Clouds();
  /** Fewer clouds, for phones. */
  lite = false;
  private wash = new THREE.Color();
  sunElevation = 45;
  private dressed = -9;
  private nextFlash = 8;

  constructor(private sun: THREE.Light) {
    noise();
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      name: 'sky', side: THREE.BackSide, depthWrite: false, // as far away as can be, and last of all that is not see-through: only what the city leaves open is worked out
      uniforms: { ...U, ...NOISE, ...this.skyU } as never,
      vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d;
        uniform float uLid, uHigh, uStars, uMoonLit, uMoonSide; uniform vec3 uCloudCol, uCloudDark, uMoonDir, uDisc, uSun; uniform vec2 uDrift; uniform vec4 uTown, uBolt;
        ${LIB}${NOISE_GLSL}
        vec4 soft4(vec2 w, float tile) { return textureLod(uNoise, w / tile, 0.0); } // no need for the smaller pictures of it up there
        void main() {
          vec3 v = normalize(d);
          float h = max(v.y, 0.0), up = smoothstep(-0.02, 0.10, v.y);
          vec3 c = skyAt(vec3(v.x, h, v.z));
          if (uStars > 0.01 && v.y > 0.0) { // over a big city only the brighter ones, and none low down
            vec3 q = floor(v * 150.0), f = fract(v * 150.0) - 0.5;
            float r = h21(q.xy + q.z * 31.7), b = h21(q.yz + 3.0);
            c += uStars * smoothstep(0.08, 0.55, v.y) * step(0.9966, r) * smoothstep(0.42, 0.0, length(f)) * (0.25 + 0.95 * b * b) * mix(vec3(0.80, 0.90, 1.0), vec3(1.0, 0.92, 0.80), fract(b * 7.0));
          }
          float m = dot(v, uMoonDir);
          if (uMoonDir.y > -0.04 && m > 0.5) {
            c += vec3(0.50, 0.60, 0.80) * uNight * uMoonLit * (0.10 * pow(max(m, 0.0), 40.0) + 0.16 * pow(max(m, 0.0), 700.0));
            if (m > 0.9996) {
              vec3 r = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
              float x = dot(v, r) / 0.0225, y = dot(v, cross(r, uMoonDir)) / 0.0225, e = sqrt(max(1.0 - y * y, 0.0));
              float disc = smoothstep(1.0, 0.92, length(vec2(x, y))), lit = smoothstep(-0.05, 0.05, x * uMoonSide - e * (1.0 - 2.0 * uMoonLit));
              c = mix(c, vec3(0.90, 0.90, 0.82) * (0.80 + 0.20 * smoothstep(0.35, 0.6, vnoise(vec2(x, y) * 2.2 + 4.0))), disc * (0.05 + 0.95 * lit) * (0.35 + 0.65 * uNight));
            }
          }
          float s = max(dot(v, uSun), 0.0), low = 1.0 - smoothstep(0.05, 0.5, uSun.y);
          if (s > 0.6) { c += uDisc * (0.10 * pow(s, 14.0) * low + 0.20 * pow(s, 220.0));
          c = mix(c, vec3(1.0, 0.98, 0.90) * uDisc * 1.2, smoothstep(mix(0.99990, 0.99972, low), mix(0.99993, 0.99977, low), s) * min(uDisc.r, 1.0) * up); }
          vec2 at = v.xz / (h + 0.10);
          if (uHigh > 0.0 && v.y > 0.06) { // ice clouds, combed by the wind
            vec2 p = vec2(at.x * 0.94 + at.y * 0.34, at.y * 0.94 - at.x * 0.34) + uDrift * 0.4; vec4 a = soft4(p, 29.0); p.y += 0.4 * a.r;
            #ifdef LITE
              vec4 e = soft4(p * vec2(0.30, 1.6), 8.0); float n = e.g * 0.5 + e.b * 0.5;
            #else
              float n = soft4(p * vec2(0.26, 1.0), 6.0).g * 0.5 + soft4(p * vec2(0.40, 2.7) + 3.0, 8.5).b * 0.5;
            #endif
            float k = smoothstep(0.55, 0.80, n + 0.45 * (a.g * 0.6 + a.r * 0.4 - 0.55));
            c = mix(c, uCloudCol, k * uHigh * smoothstep(0.06, 0.35, v.y) * (1.0 - 0.6 * smoothstep(0.5, 0.95, v.y)));
          }
          if (uLid > 0.0 && v.y > 0.0) { // a grey lid: broad billows in three soft tones, lighter toward the horizon
            vec2 p = v.xz / (h + 0.22) * 1.5 + uDrift; vec4 a = soft4(p, 19.0), b = soft4(p + 0.6 * a.gb, 7.3);
            float n = a.g * 0.5 + b.g * 0.35 + b.b * 0.15, k = n * 5.0, t = (floor(k) + smoothstep(0.15, 0.85, fract(k))) / 5.0;
            vec3 g = mix(uCloudDark, uCloudCol, smoothstep(0.28, 0.72, t));
            g += uTown.xyz * (0.35 + 0.65 * t);
            c = mix(c, g, uLid * smoothstep(0.62 - uLid * 0.75, 0.80 - uLid * 0.75, 1.0 - n) * smoothstep(0.0, 0.20, v.y));
          }
          if (uTown.x > 0.0) { float a = dot(v.xz, vec2(sin(uTown.w), -cos(uTown.w))) / max(length(v.xz), 0.01); c += uTown.xyz * pow(max(a, 0.0), 6.0) * exp(-h * 7.0) * 1.6; }
          // Rain and fog hide the sky as well, at least as much as a tower in the same direction, or it would stand there as a hole in the clouds.
          float bad = smoothstep(0.00013, 0.0004, uFog.y);
          if (bad > 0.0) c = mix(c, skyAt(normalize(vec3(v.x, h * 0.6 + 1e-4, v.z))), bad * hazeTo(500.0 / max(v.y, 0.01)));
          if (uBolt.w > 0.0 && v.y > 0.0) { // far out over the lake
            float l = max(length(v.xz), 0.01), x = (v.x * uBolt.y - v.z * uBolt.x) / l, f = step(0.0, dot(v.xz, uBolt.xy)), y = v.y * 60.0;
            float j = 0.030 * (vnoise(vec2(y * 0.5, uBolt.z)) - 0.5) + 0.012 * (vnoise(vec2(y * 2.3, uBolt.z + 7.0)) - 0.5), k = 0.05 * smoothstep(0.10, 0.02, v.y) * (vnoise(vec2(y * 0.9, uBolt.z + 19.0)) - 0.1);
            float e = min(abs(x - j), abs(x - j - k) + 0.0008);
            c += vec3(0.75, 0.80, 1.0) * uBolt.w * f * (smoothstep(0.24, 0.17, v.y) * (smoothstep(0.0022, 0.0009, e) * 1.6 + 0.20 * exp(-e * 60.0)) + 0.16 * exp(-abs(x) * 5.0 - h * 4.0));
          }
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
          gl_FragColor.rgb = aged(gl_FragColor.rgb, uAged);
        }`,
    }));
    this.sky.frustumCulled = false;
    this.sky.renderOrder = 900;

    // Rain streaks or snowflakes in a box that follows the camera.
    const n = 5000, g = new THREE.InstancedBufferGeometry(), seed = new Float32Array(n * 3);
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3)); this.falling = { seed: g.getAttribute('seed') as THREE.InstancedBufferAttribute, u: this.dropU };
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: U.uTime, uWind: U.uWind, uAux: U.uAux, uGrid: U.uGrid, uNight: U.uNight, ...PATCH, ...this.dropU } as never,
      vertexShader: `${PATCH_AT}
        attribute vec3 seed; uniform float uTime, uKind, uAmt, uCover; uniform vec2 uWind, uBlown; uniform vec3 uCam; uniform sampler2D uAux; uniform vec4 uGrid; uniform float uNight; varying vec2 q; varying float fade, lit, own;
        void main() {
          float leaf = step(1.5, uKind) * step(uKind, 2.5), fluff = step(2.5, uKind), snow = min(uKind, 1.0), sp = mix(15.0, 1.5, snow) * (0.8 + 0.4 * seed.x), size = mix(26.0, 18.0, snow);
          if (uKind > 1.5) sp = mix(1.1, 0.16, fluff) * (0.6 + 0.8 * seed.x); own = seed.y; // leaves off the trees, seeds of the cottonwoods in June
          vec3 vel = vec3(uWind.x * 0.8, -sp, uWind.y * 0.8);
          vec3 p = seed * size + vec3(uBlown.x, -sp * uTime, uBlown.y);
          if (snow > 0.5) p.xz += vec2(sin(uTime * 0.9 + seed.z * 40.0), cos(uTime * 0.7 + seed.x * 40.0)) * 0.35;
          p = mod(p - uCam, size) - size * 0.5 + uCam;
          if (uKind > 1.5) p += vec3(sin(uTime * 1.3 + seed.x * 60.0), 0.5 * sin(uTime * 1.9 + seed.y * 50.0), cos(uTime * 1.1 + seed.z * 70.0)) * mix(0.8, 0.5, fluff);
          bool away = seed.y > uAmt || uPatch.z > 0.0 && !(uKind > 0.5 && uKind < 1.5 && uPatch.w > 1.5) && inPatch(vec3(p.x, uPatchE.x, p.z)) > 0.0; // nothing falls in there, but snow does in January; for all four corners together, or a flake on the edge of a patch is torn into a long line
          vec3 view = normalize(cameraPosition - p), dir = snow > 0.5 ? vec3(0.0, 1.0, 0.0) : normalize(-vel), side = normalize(cross(dir, view));
          float len = mix(0.55, 0.055, snow), w = mix(0.006, 0.026, snow), dist = distance(cameraPosition, p);
          if (snow > 0.5) dir = cross(view, side);
          if (leaf > 0.5) { float a = uTime * (2.0 + 3.0 * seed.x) + seed.z * 60.0, b = uTime * 1.7 + seed.x * 40.0; side = vec3(cos(a), 0.35 * sin(b), sin(a)); dir = normalize(vec3(-sin(a) * cos(b), sin(b), cos(a) * cos(b))); w = 0.045; len = 0.12; }
          if (fluff > 0.5) { w *= 0.7; len *= 0.7; }
          p += side * position.x * w * (1.0 + dist * 0.05) + dir * position.y * len * (1.0 + snow * dist * 0.05);
          if (away) p = vec3(0.0, -1e5, 0.0);
          if (uKind > 1.5 && texture2D(uAux, (p.xz - uGrid.xy) / (uGrid.z * uGrid.w)).g > 0.12) p = vec3(0.0, -1e5, 0.0); // not out on the lake
          lit = uNight > 0.0 ? uNight * texture2D(uAux, (p.xz - uGrid.xy) / (uGrid.z * uGrid.w)).r * smoothstep(9.5, 2.0, p.y - cameraPosition.y + 1.7) : 0.0; // it glitters under the lamps
          q = position.xy; fade = smoothstep(size * 0.5, size * 0.3, dist) * smoothstep(uCover + 0.4, uCover + 1.4, dist);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform vec3 uTint; uniform float uKind; varying vec2 q; varying float fade, lit, own;
        void main() { if (uKind > 1.5 && uKind < 2.5) { if (abs(q.x) > 1.0 - pow(abs(q.y * 2.0 - 1.0), 1.6)) discard; vec3 k = own < 0.45 ? vec3(0.62, 0.36, 0.05) : own < 0.7 ? vec3(0.55, 0.18, 0.04) : own < 0.85 ? vec3(0.42, 0.08, 0.03) : vec3(0.28, 0.16, 0.07); gl_FragColor = vec4(k * uTint * 1.5, fade);
          #include <colorspace_fragment>
          return; }
          float a = uKind > 0.5 ? smoothstep(1.0, 0.3, length(vec2(q.x, q.y * 2.0 - 1.0))) * 0.9 : (1.0 - abs(q.x)) * 0.34; gl_FragColor = vec4(uTint * (1.0 - 0.35 * lit) + vec3(1.0, 0.74, 0.44) * lit * 0.75, min(1.0, a * fade * (1.0 + 0.7 * lit)));
          #include <colorspace_fragment>
        }`,
    }));
    this.drops.frustumCulled = false;
    this.drops.renderOrder = 20;
    this.drops.visible = false;
  }

  /** Sun, moon, stars and clouds. */
  private heavens(q: Conditions, el: number, night: number, s: [number, number, number], md: [number, number, number], m: { lit: number; waxing: boolean }, grey: THREE.Color, k: number, cam: THREE.Vector3, dt: number) {
    { const m = this.sky.material as THREE.ShaderMaterial; if (this.lite !== !!m.defines?.LITE) { m.defines = this.lite ? { LITE: 1 } : {}; m.needsUpdate = true; } }
    const S = this.skyU, C = this.clouds, K = C.u, [, , low, , sunC, litC, shadeC] = this.col, { cloud } = q, d = Math.floor((q.turning?.to ?? q.time).getTime() / 86400000);
    // Summer afternoons pile them up, winter keeps them flat. High streaks on two days of three, when there is a sky to see them in.
    const summer = smooth(135, 175, this.yearday) * (1 - smooth(245, 275, this.yearday)), late = smooth(28, 45, el) * 0.4 + smooth(0.1, -0.3, s[0]) * (smooth(4, 14, el) * 0.6 + 0.4 * (1 - smooth(45, 60, el)));
    const lid = smooth(0.62, 0.94, cloud), full = 1 - smooth(0.80, 0.97, cloud), wet = Math.max(q.rain, q.snow * 0.7);
    litC.lerp(grey.clone().multiplyScalar(1.12), k * 0.8); shadeC.lerp(grey.clone().multiplyScalar(0.72), k * 0.8);
    K.uFrom.value.set(s[0], Math.max(s[1], -0.12), s[2]).normalize(); if (el < -8) K.uFrom.value.set(...md).normalize();
    K.uLitC.value.copy(litC); K.uShadeC.value.copy(shadeC); K.uTownC.value.setRGB(0.030, 0.019, 0.016).multiplyScalar(night * (1 - 0.4 * lid));
    if (this.flash > 0) { K.uLitC.value.addScalar(this.flash * 0.4); K.uShadeC.value.addScalar(this.flash * 0.3); }
    K.uTall.value = 0.60 + 0.20 * summer + 0.75 * summer * Math.min(1, late) * smooth(0.10, 0.35, cloud); K.uVeil.value = smooth(9000, 3500, q.visibility);
    C.show(smooth(0.01, 0.10, cloud) * (0.12 + 1.15 * cloud) * full, 0.62 + 0.75 * cloud, this.lite);
    const go = dt * 3; K.uAt.value.x += q.wind[0] * go; K.uAt.value.y += q.wind[1] * go;

    S.uLid.value = lid; S.uHigh.value = (1 - smooth(0.45, 0.75, cloud)) * smooth(0.02, 0.10, cloud) * (((d * 7) % 10) < 7 ? 0.46 : 0.15) * (0.25 + 0.75 * smooth(-9, -2, el));
    const nov = smooth(300, 320, this.yearday) + (1 - smooth(20, 80, this.yearday)); // a winter lid hangs lower and is darker
    S.uCloudCol.value.copy(grey).multiplyScalar(1.10 - 0.08 * nov).lerp(litC, 1 - lid); S.uCloudDark.value.copy(grey).multiplyScalar(0.72 - 0.10 * nov - 0.10 * wet).lerp(shadeC, 0.12);
    S.uMoonDir.value.set(...md); S.uMoonLit.value = m.lit; S.uMoonSide.value = m.waxing ? 1 : -1;
    S.uStars.value = night * (1 - smooth(0.2, 0.9, cloud));
    S.uSun.value.set(...s); S.uDisc.value.copy(sunC).lerp(low, 0.1).multiplyScalar(smooth(-2.5, 1, el) * (1 - smooth(0.3, 0.85, cloud)));
    S.uTown.value.set(0.050, 0.030, 0.016, Math.atan2(TOWN[0] - cam.x, cam.z - TOWN[1])); { const g = night * (0.7 + 1.1 * lid); S.uTown.value.x *= g; S.uTown.value.y *= g; S.uTown.value.z *= g; }
    S.uDrift.value.x -= q.wind[0] * dt * 0.0022; S.uDrift.value.y -= q.wind[1] * dt * 0.0022;
    S.uBolt.value.w = Math.max(0, S.uBolt.value.w - dt * 3.2);
  }

  /** The colours of the water: slate in winter and under a lid, blue in summer, turquoise over the sand. */
  private waters(q: Conditions, el: number, cloud: number, day: number, night: number) {
    const d = this.yearday, warm = smooth(125, 175, d) * (1 - smooth(255, 305, d)), dull = smooth(0.4, 1, cloud) * 0.75, wind = Math.hypot(...q.wind), P = U.uPal.value, w = this.wash;
    const put = (v: THREE.Vector3, a: THREE.Color, b: THREE.Color, grey: THREE.Color) => { w.lerpColors(a, b, warm).lerp(grey, dull); v.set(w.r, w.g, w.b); };
    put(P[27], WATERS[0], WATERS[1], WATERS[2]); put(P[28], WATERS[6], WATERS[7], WATERS[8]); put(P[29], WATERS[9], WATERS[10], WATERS[11]);
    U.uShoal.value.lerpColors(WATERS[3], WATERS[4], warm).lerp(WATERS[5], dull);
    // Banks: leaves in summer, fall colours, bare twigs, snow between them.
    U.uBank.value.lerpColors(BANKS[0], BANKS[1], U.uLeaf.value); U.uBank.value.r *= U.uLeafTint.value.r; U.uBank.value.g *= U.uLeafTint.value.g; U.uBank.value.lerp(BANKS[2], 0.35 * q.snowCover * (1 - U.uLeaf.value)).multiplyScalar(0.06 + 0.94 * day);
    U.uRain.value = q.rain;
    // Mist on still mornings, most of all in spring and fall when the water is colder or warmer than the air.
    const hour = 1 - smooth(8, 22, Math.abs(el - 4)), am = this.skyU.uSun.value.x > 0 ? 1 : 0.15;
    U.uMist.value = hour * am * (1 - smooth(1.5, 5, wind)) * (1 - smooth(0.6, 1, cloud)) * (0.45 + 0.55 * (1 - warm)) * (q.rain + q.snow > 0.05 ? 0 : 1) * (1 - 0.5 * night);
  }

  /** Bring lights, sky, fog and surfaces in line with the conditions. */
  apply(q: Conditions, cam: THREE.Vector3, dt: number, still = false) {
    // Whole minutes: light that turns a little every second makes the edges of shadows twitch.
    const T = q.turning, at = T ? q.time : new Date(Math.floor(q.time.getTime() / 60000) * 60000), s = sunAt(at, LAT, LON), m = T ? glide(moonAt(T.from, LAT, LON), moonAt(T.to, LAT, LON), T.k) : moonAt(at, LAT, LON), el = (s.elevation * 180) / Math.PI;
    this.sunElevation = el;
    { const p = q.plants ?? q.time; this.yearday = this.day ?? (p.getTime() - Date.UTC(p.getUTCFullYear(), 0, 1)) / 86400000; }
    let i = 0;
    while (i < KEYS.length - 2 && el > KEYS[i + 1][0]) i++;
    const A = KEYS[i], B = KEYS[i + 1], t = Math.min(1, Math.max(0, (el - A[0]) / (B[0] - A[0])));
    for (let k = 0; k < 7; k++) this.col[k].lerpColors(A[k + 1] as THREE.Color, B[k + 1] as THREE.Color, t);
    const day = smooth(-7, 9, el), night = 1 - smooth(-5, 2.5, el), cloud = q.cloud;
    // Clouds pull the sky towards grey and take the sun away.
    const heavy = Math.max(q.rain, q.snow * 0.5) * 0.35, L = 0.05 + 0.62 * day, grey = new THREE.Color(L * 0.86, L * 0.92, L).multiplyScalar(1 - heavy), k = smooth(0.35, 1, cloud) * 0.93;
    if (night > 0) grey.lerp(new THREE.Color(0.075, 0.068, 0.085), night); // city glow on low cloud
    const [top, mid, low, warm, sunC] = this.col;
    top.lerp(grey.clone().multiplyScalar(0.72), k); mid.lerp(grey.clone().multiplyScalar(0.92), k); low.lerp(grey.clone().multiplyScalar(1.12), k); warm.lerp(grey.clone().multiplyScalar(1.16), k * 0.94);
    low.lerp(new THREE.Color(0.10, 0.075, 0.07), night * 0.35);
    // A hot day is not blue: pale and a little yellow far up the sky.
    const hot = smooth(150, 180, this.yearday) * (1 - smooth(240, 262, this.yearday)) * smooth(12000, 6500, q.visibility) * (1 - smooth(0.5, 0.9, cloud)) * (amt_(q) > 0.02 ? 0 : 1) * day;
    if (hot > 0) { const H = new THREE.Color(0.80, 0.80, 0.71).multiplyScalar(0.25 + 0.75 * day); low.lerp(H, 0.6 * hot); warm.lerp(H, 0.4 * hot); mid.lerp(H, 0.42 * hot); top.lerp(mid, 0.38 * hot); }
    if (this.flash > 0) for (const x of [top, mid, low, warm]) x.addScalar(this.flash * 0.5);
    // Dense fog has no blue in it and no horizon: one milky gray up to the roofs, warm from the lamps at night.
    const milk = smooth(1400, 420, q.visibility);
    if (milk > 0) { const M = grey.clone().multiplyScalar(1.06); M.r *= 1 + 0.07 * day; M.g *= 1 + 0.025 * day; for (const x of [top, mid, low, warm]) x.lerp(M, 0.92 * milk); }
    warm.lerp(low, night * 0.35 * smooth(-6, -12, el));
    { const [x, , z] = direction(s), l = Math.hypot(x, z) || 1; U.uDawn.value.set(x / l, z / l); U.uSkyWarm.value.copy(warm); }
    U.uSkyTop.value.copy(top); U.uSkyMid.value.copy(mid); U.uSkyLow.value.copy(low);

    const sunUp = smooth(-1.5, 7, el), moonUp = night * smooth(0.02, 0.25, m.elevation) * (0.25 + 0.75 * m.lit), pass = 1 - 0.93 * smooth(0.25, 1, cloud);
    const useMoon = el < -2, dir = direction(useMoon && m.elevation > 0.05 ? m : s);
    // Low sun: long shadows, but not endless ones, and enough light on the ground to glow.
    const low_ = 1 - smooth(6, 24, el), gold = low_ * smooth(-5, 3, el) * (1 - smooth(0.3, 0.9, cloud)), snowy = smooth(0.25, 0.8, q.snowCover);
    if (dir[1] < 0.26) dir[1] = 0.26;
    this.sun.position.set(...dir).normalize();
    if (useMoon) { this.sun.color.setRGB(0.62, 0.74, 1); this.sun.intensity = 0.42 * moonUp * pass * smooth(-2, -5, el); }
    else { this.sun.color.copy(sunC); this.sun.intensity = (2.75 + 0.75 * low_) * sunUp * pass; }
    U.uSunDir.value.copy(this.sun.position);
    U.uSunCol.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * 0.55);
    this.hemi.color.lerpColors(mid, top, 0.4).lerp(new THREE.Color(1, 1, 1).multiplyScalar(0.3 + 0.6 * day), 0.45 * day * (1 - 0.5 * gold)).lerp(warm, 0.16 * gold + 0.22 * smooth(-13, -5, el) * (1 - smooth(-1, 8, el)));
    this.hemi.color.lerp(new THREE.Color(0.072, 0.086, 0.135), night * 0.8); // brighter than a real night, so parks can be walked in
    // What the ground throws back: brick and pavement, greener in summer, bright over snow, warm in the evening.
    const green = smooth(105, 140, this.yearday) * (1 - smooth(285, 315, this.yearday));
    this.hemi.groundColor.setRGB(0.42 - 0.03 * green + 0.10 * gold, 0.37 + 0.03 * green, 0.31 - 0.03 * green).lerp(new THREE.Color(0.66, 0.72, 0.82), 0.75 * snowy).multiplyScalar(0.25 + 0.9 * day).lerp(new THREE.Color(0.09, 0.09, 0.13), night * 0.8);
    this.hemi.intensity = ((1.38 + 0.34 * gold) + 1.05 * cloud * day) * (0.35 + 0.65 * day) + night * 3.1 + 0.85 * smooth(-13, -5, el) * (1 - smooth(-1, 8, el)) + this.flash * 4;
    // The last touch: gold in the evening, a cool cast under a lid and on snow, a little blue at night.
    const lid = smooth(0.5, 1, cloud) * day, tone = U.uTone.value, dusk = smooth(-12, -4, el) * (1 - smooth(-4, 1, el)) * (1 - 0.7 * lid);
    tone.set(0.15, 0.05, -0.08).multiplyScalar(gold);
    tone.x += 0.05 * dusk - 0.045 * lid - 0.03 * night; tone.y += -0.02 * dusk - 0.005 * lid; tone.z += 0.08 * dusk + 0.035 * lid + 0.05 * night + 0.03 * snowy * day * (1 - gold);

    U.uNight.value = Math.max(night, smooth(0.6, 1, cloud) * smooth(16, 2, el) * 0.7);
    U.uDusk.value = Math.max(U.uNight.value, 0.7 * (1 - smooth(1, 10, el)));
    const hour = Number(HOUR.format(q.time));
    U.uHour.value = hour + new Date(q.time).getUTCMinutes() / 60;
    { const t = U.uHour.value, i = Math.floor(t) % 24; U.uLitP.value = LIT[i] + (LIT[(i + 1) % 24] - LIT[i]) * (t - Math.floor(t)); }
    U.uWet.value += (q.wet - U.uWet.value) * Math.min(1, dt * 0.5 + (dt === 0 && !still ? 1 : 0));
    U.uSnow.value = q.snowCover; U.uFall.value = Math.min(1, q.snow * 1.3);
    U.uDeep.value = Math.min(0.24, Math.max(0.03, q.snowDepth ?? q.snowCover * 0.11)) * smooth(0.28, 0.6, q.snowCover);
    U.uWind.value.set(...q.wind);
    U.uWaves.value = q.waves === undefined ? -1 : q.waves;
    U.uFog.value.set(Math.min(250, q.visibility * 0.05), 1.15 / Math.min(9500, Math.max(90, q.visibility * (0.62 - 0.27 * milk)))); // what is as far away as one can see has to be gone

    this.heavens(q, el, night, direction(s), direction(m), m, grey, k, cam, dt);

    const se = season(this.yearday);
    U.uLeaf.value = se.leaf;
    U.uLeafTint.value.setRGB(se.tint[0], se.tint[1], se.tint[2]);
    U.uFallen.value = se.fallen; U.uBloom.value = se.bloom;
    // On the houses: pumpkins are gone from the walls, they stand on the steps now (yards.ts). Wreaths and lights hang as long as those in the gardens.
    U.uDeco.value = this.yearday > 324 || this.yearday < 5.5 ? 1 : 0;
    // Strings of lights from the end of November until the first days of January, switched on at dusk.
    G.uFest.value = this.yearday > 324 || this.yearday < 5.5 ? 0.10 + 0.90 * smooth(0.15, 0.6, U.uNight.value) : 0;
    U.uGreen.value = se.green;
    U.uIce.value = se.ice;
    if (Math.abs(this.yearday - this.dressed) > 0.2) dressLand(U.uPal.value, (this.dressed = this.yearday));
    this.waters(q, el, cloud, day, night);
    U.uGrassTint.value.setRGB(se.grass[0], se.grass[1], se.grass[2]);

    const D = this.dropU, amt = Math.max(q.rain, q.snow), breeze = Math.hypot(...q.wind), falls = amt <= 0.02;
    // In dry weather the same quads are leaves on windy fall days, or the fluff of the cottonwoods in June: a few hundred at most.
    const leaves = falls ? smooth(278, 296, this.yearday) * (1 - smooth(322, 334, this.yearday)) * smooth(2.5, 9, breeze) * (1 - q.snowCover) : 0, fluff = falls ? smooth(148, 156, this.yearday) * (1 - smooth(168, 178, this.yearday)) * day * (1 - smooth(0.6, 0.9, cloud)) : 0;
    this.drops.visible = (amt > 0.02 || leaves > 0.02 || fluff > 0.02) && !this.sheltered && (!falls || !q.turning);
    D.uKind.value = falls ? (leaves > 0 ? 2 : 3) : q.snow > q.rain ? 1 : 0;
    (this.drops.geometry as THREE.InstancedBufferGeometry).instanceCount = falls ? Math.round((leaves > 0 ? 260 * leaves : 120 * fluff) * (this.lite ? 0.6 : 1)) : 5000;
    D.uAmt.value = falls ? 1 : 0.12 + 0.88 * amt;
    D.uCam.value.copy(cam);
    // Where the wind has carried them. Wind times time would send all of them flying whenever it turns.
    { const t = U.uTime.value, s = t - this.blown; this.blown = t; if (s > 0 && s < 1) { D.uBlown.value.x += q.wind[0] * 0.8 * s; D.uBlown.value.y += q.wind[1] * 0.8 * s; } }
    D.uCover.value = this.cover;
    D.uTint.value.copy(low).multiplyScalar(q.snow > q.rain ? 1.1 : 0.9).addScalar(q.snow > q.rain ? 0.45 - 0.11 * day : falls ? 0.06 * day : 0.10); // snow at night is lit by the lamps, or it would fall in gray specks

    this.flash = Math.max(0, this.flash - dt * 5);
    if (q.thunder) { this.nextFlash -= dt; if (this.nextFlash < 0) { this.flash = (0.7 + Math.random() * 0.5) * this.bolt; { const a = 0.2 + Math.random() * 1.6; this.skyU.uBolt.value.set(Math.sin(a), -Math.cos(a), Math.random() * 90, 1.3 * this.bolt); } this.nextFlash = Math.random() < 0.3 ? 0.25 : 6 + Math.random() * 14; } }
  }
}

const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });

export const CLEAR: Omit<Conditions, 'time'> = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false };
