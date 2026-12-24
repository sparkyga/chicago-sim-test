import * as THREE from 'three';
import { direction, moonAt, sunAt } from '../core/sun';
import { LIB } from './glsl';
import { U } from './materials';
import { G } from './leaves';
import { PATCH, PATCH_AT } from './patch';
import { dressLand } from './turf';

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
/** Sky colours by sun elevation in degrees: top, middle, horizon, sunlight. */
const KEYS: [number, THREE.Color, THREE.Color, THREE.Color, THREE.Color][] = [
  [-18, c(0x0a1130), c(0x131d42), c(0x2a3050), c(0x000000)],
  [-10, c(0x101a42), c(0x20295a), c(0x4a4468), c(0x000000)],
  [-4, c(0x223a72), c(0x5a5688), c(0xc07a70), c(0x5a2a18)],
  [0, c(0x3b63a2), c(0x9d8fa6), c(0xf3a26c), c(0xff8a48)],
  [6, c(0x4b8bca), c(0xa7c4d2), c(0xf5d9b0), c(0xffc487)],
  [18, c(0x4d9ad6), c(0x9ccde8), c(0xe6ece4), c(0xffe9c8)],
  [60, c(0x4a9bdc), c(0x9fd1ee), c(0xe4eeea), c(0xfff4e2)],
];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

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
  private skyU = { uCloudAmt: { value: 0 }, uCloudCol: { value: new THREE.Color() }, uCloudDark: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3() }, uMoonLit: { value: 1 }, uMoonSide: { value: 1 }, uStars: { value: 0 }, uDrift: { value: new THREE.Vector2() }, uDisc: { value: new THREE.Color() } };
  /** Where the drops hang: `seed` times the size of their box and what wind and time add, see the shader. One whose second seed is above 1 is not drawn. */
  falling!: { seed: THREE.InstancedBufferAttribute; u: { uKind: { value: number }; uAmt: { value: number }; uBlown: { value: THREE.Vector2 } } };
  private dropU = { uKind: { value: 0 }, uAmt: { value: 0 }, uCam: { value: new THREE.Vector3() }, uCover: { value: 0 }, uTint: { value: new THREE.Color() }, uBlown: { value: new THREE.Vector2() } };
  private blown = 0;
  private col = [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()];
  sunElevation = 45;
  private dressed = -9;
  private nextFlash = 8;

  constructor(private sun: THREE.Light) {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false,
      uniforms: { ...U, ...this.skyU } as never,
      vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d;
        uniform float uCloudAmt, uStars, uMoonLit, uMoonSide; uniform vec3 uCloudCol, uCloudDark, uMoonDir, uDisc; uniform vec2 uDrift;
        ${LIB}
        float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
        void main() {
          vec3 v = normalize(d);
          vec3 c = skyAt(vec3(v.x, max(v.y, 0.0), v.z));
          float up = smoothstep(-0.02, 0.10, v.y);
          if (uStars > 0.01 && v.y > 0.0) {
            vec3 q = floor(v * 210.0), f = fract(v * 210.0) - 0.5;
            float h = h21(q.xy + q.z * 31.7);
            c += uStars * up * step(0.9972, h) * smoothstep(0.4, 0.0, length(f)) * (0.35 + 0.65 * h21(q.yz)) * vec3(0.9, 0.95, 1.0);
          }
          float m = dot(v, uMoonDir);
          if (m > 0.9996 && uMoonDir.y > -0.02) {
            vec3 r = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
            float x = dot(v, r) / 0.0225, y = dot(v, cross(r, uMoonDir)) / 0.0225, e = sqrt(max(1.0 - y * y, 0.0));
            float disc = smoothstep(1.0, 0.92, length(vec2(x, y))), lit = smoothstep(-0.05, 0.05, x * uMoonSide - e * (1.0 - 2.0 * uMoonLit));
            c = mix(c, vec3(0.85, 0.86, 0.80) * (0.85 + 0.15 * vnoise(vec2(x, y) * 3.0)), disc * (0.05 + 0.95 * lit) * (0.35 + 0.65 * uNight));
          }
          float s = max(dot(v, uSunDir), 0.0);
          c += uDisc * smoothstep(0.99985, 0.99992, s);
          if (uCloudAmt > 0.01 && v.y > 0.0) {
            vec2 p = v.xz / (v.y + 0.13) * 1.5 + uDrift;
            float n = fbm(p), n2 = fbm(p + uSunDir.xz * 0.16 + 0.02), lo = mix(0.80, 0.16, uCloudAmt);
            float a = smoothstep(lo, lo + mix(0.17, 0.30, uCloudAmt), n);
            vec3 k = mix(uCloudCol, uCloudDark, clamp(0.35 + (n2 - n) * 3.2 + a * 0.22 * uCloudAmt, 0.0, 1.0));
            k += uSunCol * 0.10 * pow(s, 5.0) * (1.0 - a * 0.7);
            c = mix(c, mix(uSkyLow, k, smoothstep(0.0, 0.22, v.y)), a * smoothstep(0.0, 0.09, v.y) * 0.96);
          }
          // Rain and fog hide the sky as well, at least as much as a tower in the same direction, or it would stand there as a hole in the clouds.
          float bad = smoothstep(0.00013, 0.0004, uFog.y);
          if (bad > 0.0) c = mix(c, skyAt(normalize(vec3(v.x, max(v.y, 0.0) * 0.6 + 1e-4, v.z))), bad * hazeTo(500.0 / max(v.y, 0.01)));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;

    // Rain streaks or snowflakes in a box that follows the camera.
    const n = 5000, g = new THREE.InstancedBufferGeometry(), seed = new Float32Array(n * 3);
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3)); this.falling = { seed: g.getAttribute('seed') as THREE.InstancedBufferAttribute, u: this.dropU };
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: U.uTime, uWind: U.uWind, ...PATCH, ...this.dropU },
      vertexShader: `${PATCH_AT}
        attribute vec3 seed; uniform float uTime, uKind, uAmt, uCover; uniform vec2 uWind, uBlown; uniform vec3 uCam; varying vec2 q; varying float fade;
        void main() {
          float snow = uKind, sp = mix(15.0, 1.5, snow) * (0.8 + 0.4 * seed.x), size = mix(26.0, 18.0, snow);
          vec3 vel = vec3(uWind.x * 0.8, -sp, uWind.y * 0.8);
          vec3 p = seed * size + vec3(uBlown.x, -sp * uTime, uBlown.y);
          if (snow > 0.5) p.xz += vec2(sin(uTime * 0.9 + seed.z * 40.0), cos(uTime * 0.7 + seed.x * 40.0)) * 0.35;
          p = mod(p - uCam, size) - size * 0.5 + uCam;
          vec3 view = normalize(cameraPosition - p), dir = snow > 0.5 ? vec3(0.0, 1.0, 0.0) : normalize(-vel), side = normalize(cross(dir, view));
          float len = mix(0.55, 0.055, snow), w = mix(0.006, 0.026, snow), dist = distance(cameraPosition, p);
          if (snow > 0.5) dir = cross(view, side);
          p += side * position.x * w * (1.0 + dist * 0.05) + dir * position.y * len * (1.0 + snow * dist * 0.05);
          if (seed.y > uAmt || uPatch.z > 0.0 && inPatch(vec3(p.x, uPatchE.x, p.z)) > 0.0) p = vec3(0.0, -1e5, 0.0);
          q = position.xy; fade = smoothstep(size * 0.5, size * 0.3, dist) * smoothstep(uCover + 0.4, uCover + 1.4, dist);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform vec3 uTint; uniform float uKind; varying vec2 q; varying float fade;
        void main() { float a = uKind > 0.5 ? smoothstep(1.0, 0.3, length(vec2(q.x, q.y * 2.0 - 1.0))) * 0.9 : (1.0 - abs(q.x)) * 0.34; gl_FragColor = vec4(uTint, a * fade);
          #include <colorspace_fragment>
        }`,
    }));
    this.drops.frustumCulled = false;
    this.drops.renderOrder = 20;
    this.drops.visible = false;
  }

  /** Bring lights, sky, fog and surfaces in line with the conditions. */
  apply(q: Conditions, cam: THREE.Vector3, dt: number, still = false) {
    // Whole minutes: light that turns a little every second makes the edges of shadows twitch.
    const T = q.turning, at = T ? q.time : new Date(Math.floor(q.time.getTime() / 60000) * 60000), s = sunAt(at, LAT, LON), m = T ? glide(moonAt(T.from, LAT, LON), moonAt(T.to, LAT, LON), T.k) : moonAt(at, LAT, LON), el = (s.elevation * 180) / Math.PI;
    this.sunElevation = el;
    let i = 0;
    while (i < KEYS.length - 2 && el > KEYS[i + 1][0]) i++;
    const A = KEYS[i], B = KEYS[i + 1], t = Math.min(1, Math.max(0, (el - A[0]) / (B[0] - A[0])));
    for (let k = 0; k < 4; k++) this.col[k].lerpColors(A[k + 1] as THREE.Color, B[k + 1] as THREE.Color, t);
    const day = smooth(-7, 9, el), night = 1 - smooth(-5, 2.5, el), cloud = q.cloud;
    // Clouds pull the sky towards grey and take the sun away.
    const heavy = Math.max(q.rain, q.snow * 0.5) * 0.35, L = 0.05 + 0.62 * day, grey = new THREE.Color(L * 0.86, L * 0.92, L).multiplyScalar(1 - heavy), k = smooth(0.35, 1, cloud) * 0.93;
    if (night > 0) grey.lerp(new THREE.Color(0.075, 0.068, 0.085), night); // city glow on low cloud
    const [top, mid, low, sunC] = this.col;
    top.lerp(grey.clone().multiplyScalar(0.72), k); mid.lerp(grey.clone().multiplyScalar(0.92), k); low.lerp(grey.clone().multiplyScalar(1.12), k);
    low.lerp(new THREE.Color(0.10, 0.075, 0.07), night * 0.35);
    if (this.flash > 0) for (const x of [top, mid, low]) x.addScalar(this.flash * 0.5);
    U.uSkyTop.value.copy(top); U.uSkyMid.value.copy(mid); U.uSkyLow.value.copy(low);

    const sunUp = smooth(-1.5, 7, el), moonUp = night * smooth(0.02, 0.25, m.elevation) * (0.25 + 0.75 * m.lit), pass = 1 - 0.93 * smooth(0.25, 1, cloud);
    const useMoon = el < -2, dir = direction(useMoon && m.elevation > 0.05 ? m : s);
    if (dir[1] < 0.06) dir[1] = 0.06;
    this.sun.position.set(...dir).normalize();
    if (useMoon) { this.sun.color.setRGB(0.62, 0.74, 1); this.sun.intensity = 0.42 * moonUp * pass * (T ? smooth(-2, -5, el) : 1); }
    else { this.sun.color.copy(sunC); this.sun.intensity = 2.75 * sunUp * pass; }
    U.uSunDir.value.copy(this.sun.position);
    U.uSunCol.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * 0.55);
    this.hemi.color.lerpColors(mid, top, 0.4).lerp(new THREE.Color(1, 1, 1).multiplyScalar(0.3 + 0.6 * day), 0.45 * day);
    this.hemi.color.lerp(new THREE.Color(0.072, 0.086, 0.135), night * 0.8); // brighter than a real night, so parks can be walked in
    this.hemi.groundColor.setRGB(0.42, 0.37, 0.31).multiplyScalar(0.25 + 0.9 * day).lerp(new THREE.Color(0.09, 0.09, 0.13), night * 0.8);
    this.hemi.intensity = (1.38 + 1.05 * cloud * day) * (0.35 + 0.65 * day) + night * 3.1 + this.flash * 4;

    U.uNight.value = Math.max(night, smooth(0.6, 1, cloud) * smooth(16, 2, el) * 0.7);
    const hour = Number(HOUR.format(q.time));
    U.uLitP.value = hour >= 17 && hour < 22 ? 0.52 : hour === 22 ? 0.38 : hour === 23 ? 0.24 : hour < 5 ? 0.10 : hour < 8 ? 0.30 : 0.35;
    U.uWet.value += (q.wet - U.uWet.value) * Math.min(1, dt * 0.5 + (dt === 0 && !still ? 1 : 0));
    U.uSnow.value = q.snowCover; U.uFall.value = Math.min(1, q.snow * 1.3);
    U.uDeep.value = Math.min(0.24, Math.max(0.03, q.snowDepth ?? q.snowCover * 0.11)) * smooth(0.28, 0.6, q.snowCover);
    U.uWind.value.set(...q.wind);
    U.uWaves.value = q.waves === undefined ? -1 : q.waves;
    U.uFog.value.set(Math.min(250, q.visibility * 0.05), 1.15 / Math.min(9500, Math.max(180, q.visibility * 0.62)));

    const S = this.skyU;
    S.uCloudAmt.value = cloud;
    S.uCloudCol.value.copy(low).multiplyScalar(0.55).add(this.sun.color.clone().multiplyScalar(0.52 * sunUp * (1 - 0.6 * cloud))).add(new THREE.Color(0.10, 0.10, 0.11).multiplyScalar(day));
    S.uCloudDark.value.copy(mid).multiplyScalar(0.72).lerp(grey.clone().multiplyScalar(0.8), 0.6);
    S.uMoonDir.value.set(...direction(m)); S.uMoonLit.value = m.lit; S.uMoonSide.value = m.waxing ? 1 : -1;
    S.uStars.value = night * (1 - smooth(0.2, 0.9, cloud)) * 0.9;
    S.uDisc.value.copy(sunC).multiplyScalar(sunUp * (1 - smooth(0.2, 0.8, cloud)) * 2);
    S.uDrift.value.x += q.wind[0] * dt * 0.0016; S.uDrift.value.y += q.wind[1] * dt * 0.0016;

    const p = q.plants ?? q.time, y = p.getUTCFullYear(), se = season((this.yearday = this.day ?? (p.getTime() - Date.UTC(y, 0, 1)) / 86400000));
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
    U.uGrassTint.value.setRGB(se.grass[0], se.grass[1], se.grass[2]);

    const D = this.dropU, amt = Math.max(q.rain, q.snow);
    this.drops.visible = amt > 0.02 && !this.sheltered;
    D.uKind.value = q.snow > q.rain ? 1 : 0;
    D.uAmt.value = 0.12 + 0.88 * amt;
    D.uCam.value.copy(cam);
    // Where the wind has carried them. Wind times time would send all of them flying whenever it turns.
    { const t = U.uTime.value, s = t - this.blown; this.blown = t; if (s > 0 && s < 1) { D.uBlown.value.x += q.wind[0] * 0.8 * s; D.uBlown.value.y += q.wind[1] * 0.8 * s; } }
    D.uCover.value = this.cover;
    D.uTint.value.copy(low).multiplyScalar(q.snow > q.rain ? 1.1 : 0.9).addScalar(q.snow > q.rain ? 0.45 - 0.11 * day : 0.10); // snow at night is lit by the lamps, or it would fall in gray specks

    this.flash = Math.max(0, this.flash - dt * 5);
    if (q.thunder) { this.nextFlash -= dt; if (this.nextFlash < 0) { this.flash = (0.7 + Math.random() * 0.5) * this.bolt; this.nextFlash = Math.random() < 0.3 ? 0.25 : 6 + Math.random() * 14; } }
  }
}

const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });

export const CLEAR: Omit<Conditions, 'time'> = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false };
