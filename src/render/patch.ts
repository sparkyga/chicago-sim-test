import * as THREE from 'three';

/** A round patch of another season (game/patch.ts), for every shader in the world. `lambert` sends its code through `seasoned`: there uSnow, uWet, uLeaf and
 *  whatever else follows the calendar turn from uniforms into values that `seasonNow` sets for the point that is being drawn. So nobody who reads them has to know. */
export const PATCH = {
  /** Middle, x and z, radius (0: there is none), and 1 for summer, 2 for winter. */
  uPatch: { value: new THREE.Vector4(0, 0, 0, 1) },
  /** Height of the ground in the middle, how wavy the edge is, and how wide the wet rim inside of it, all in metres. */
  uPatchE: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** The year inside: wet, snow, ice, leaf; fallen, bloom, falling, green; depth, day, festive lights, wreaths; color of the leaves; of the grass. */
  uIn: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) },
  /** Soft ground inside, by `soil_`. */
  uInPal: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) },
};
/** What a show does to lamps and windows (game/lamps.ts). */
export const LIGHTS = {
  /** 0 as long as nothing is touched: then nobody looks at the rest. */
  uTouched: { value: 0 },
  /** Share of white, light blue and red lamps, 8 m to a point, over the grid of `uAux`. */
  uPaint: { value: null as THREE.DataTexture | null },
  /** How much of it shows, within how many metres of one of how many points, how much darker all other lamps are; and those points. */
  uPaintE: { value: new THREE.Vector4(0, 1e6, 0, 0) },
  uPaintP: { value: Array.from({ length: 5 }, () => new THREE.Vector2()) },
  /** How much brighter painted lamps are: white, light blue, red; and how much wider their points are from afar. All 0 as always. */
  uPaintS: { value: new THREE.Vector4() },
  /** Seconds since the painted colors began to come, less than 0 when they are simply there; where a gust is on its way through the lamps, in metres along `uPaintU`, and how strong it is. */
  uPaintT: { value: new THREE.Vector3(-1, 0, 0) },
  uPaintU: { value: new THREE.Vector2(0, 1) },
  /** A ring that wakes the houses: middle, x and z, radius, and the share of windows lit behind it, more than 1 for all of them (0: none, all as always). */
  uWake: { value: new THREE.Vector4() },
  /** A place without lamps and windows: middle, radius, and how dark it is. */
  uDark: { value: new THREE.Vector4() },
};
export const LIGHTS_AT = /* glsl */ `
uniform float uTouched;
uniform sampler2D uPaint;
uniform vec4 uPaintE, uWake, uDark, uPaintS;
uniform vec2 uPaintP[5], uPaintU;
uniform vec3 uPaintT;
/** What a gust makes of the painted lamps here. */
float gust_ = 1.0;
vec3 painted(vec4 q, vec2 w) {
  if (uPaintT.z > 0.0) { float s = (dot(w, uPaintU) - uPaintT.y) / 650.0; gust_ = 1.0 + uPaintT.z * (exp(-s * s) - 0.5 * exp(-(s + 1.6) * (s + 1.6))); }
  if (uPaintT.x < 0.0) return q.rgb;
  float on = smoothstep(q.a * 10.2, q.a * 10.2 + 0.4, uPaintT.x); // until its time has come every lamp is white
  return vec3(q.r + (q.g + q.b) * (1.0 - on), q.gb * on);
}
/** Share of the lamps here that are white, light blue and red. */
vec3 paintAt(vec2 w) {
  if (uPaintE.x <= 0.0) return vec3(0.0);
  float near = uPaintE.z < 0.5 ? 1.0 : 0.0;
  for (int i = 0; i < 5; i++) if (float(i) < uPaintE.z) near = max(near, 1.0 - smoothstep(uPaintE.y - 30.0, uPaintE.y, distance(w, uPaintP[i])));
  vec2 g = (w - uGrid.xy) / (uGrid.z * uGrid.w);
  return near <= 0.0 || g.x < 0.0 || g.y < 0.0 || g.x > 1.0 || g.y > 1.0 ? vec3(0.0) : painted(texture(uPaint, g), w) * (uPaintE.x * near);
}
vec3 lampAt(vec3 old, vec3 k) { return old * (max(0.0, 1.0 - k.x - k.y - k.z) * (1.0 - uPaintE.w)) + gust_ * (vec3(1.0, 0.97, 0.92) * (k.x * (1.0 + uPaintS.x)) + vec3(0.30, 0.62, 1.0) * (1.15 * k.y * (1.0 + uPaintS.y)) + vec3(1.0, 0.045, 0.03) * (1.35 * k.z * (1.0 + uPaintS.z))); }
float darkAt(vec2 w) { return uDark.w * (1.0 - smoothstep(uDark.z * 0.7, uDark.z, distance(w, uDark.xy))); }
`;

/** Classes of soft ground in the order of `uInPal`: lawn and grass, meadow, woods, flowers, pitch. */
export const SOILS = [11, 13, 14, 15, 19];

/** How far the edge strays from a circle, 0 to 1. `strays` in game/patch.ts is the same. */
export const PATCH_AT = /* glsl */ `
uniform vec4 uPatch, uPatchE;
/** Metres from the edge, more than 0 inside. High up it comes later: a tree turns from the bottom, a roof after its walls. */
float inPatch(vec3 p) {
  float wob = 0.5 * sin(p.x * 0.93 + 1.7 * sin(p.z * 0.71)) + 0.35 * sin(p.z * 1.13 + 1.9 * sin(p.x * 0.83)) + 0.15 * sin(p.x * 3.1 + p.z * 2.3);
  return uPatch.z + uPatchE.y * wob - distance(p.xz, uPatch.xy) - 0.35 * clamp(p.y - uPatchE.x - 2.0, 0.0, 14.0);
}`;

/** What follows the calendar, its type, and what it is inside. */
const YEARLY: Record<string, [string, string]> = {
  uWet: ['float', 'uIn[0].x'], uSnow: ['float', 'uIn[0].y'], uIce: ['float', 'uIn[0].z'], uLeaf: ['float', 'uIn[0].w'],
  uFallen: ['float', 'uIn[1].x'], uBloom: ['float', 'uIn[1].y'], uFall: ['float', 'uIn[1].z'], uGreen: ['float', 'uIn[1].w'],
  uDeep: ['float', 'uIn[2].x'], uDay: ['float', 'uIn[2].y'], uFest: ['float', 'uIn[2].z'], uDeco: ['float', 'uIn[2].w'],
  uLeafTint: ['vec3', 'uIn[3].xyz'], uGrassTint: ['vec3', 'uIn[4].xyz'],
};

/** Rewrite a shader so that the year is a matter of the place. `own` are names a material has values of its own for; those stay as they are. Gives the names whose uniform is now called `w_…`. */
export function seasoned(code: string, own: (name: string) => boolean): { code: string; names: string[] } {
  const names: string[] = [];
  let s = code.replace(/uniform\s+(?:(?:highp|mediump|lowp)\s+)?(float|vec3)\s+([\w\s,[\]]+);/g, (all, type: string, list: string) => {
    const l = list.split(',').map((q) => q.trim()), mine = l.filter((n) => YEARLY[n] && !own(n));
    if (!mine.length) return all;
    const fresh = mine.filter((n) => !names.includes(n)), rest = l.filter((n) => !mine.includes(n)); names.push(...fresh);
    return `${rest.length ? `uniform ${type} ${rest.join(', ')};` : ''}${fresh.length ? ` uniform ${type} ${fresh.map((n) => `w_${n}`).join(', ')}; ${type} ${fresh.join(', ')};` : ''}`;
  });
  if (!names.length && !code.includes('const vec3 LAMP = ')) return { code, names };
  const land = /uPal\[(?!49\])/.test(s);
  if (land) s = s.replace(/uPal\[(?!49\])([^\]]+)\]/g, 'landAt($1)');
  // Lamps and windows, only in what is drawn: the color of the lamps, the share of windows with a light, and how much night there is.
  const lamps = s.includes('const vec3 LAMP = ');
  let touch = '';
  if (lamps) {
    const night = /uniform float ([\w, ]*\b)?uNight\b/.test(s) && !own('uNight'), panes = /uniform float ([\w, ]*\b)?uLitP\b/.test(s) && !own('uLitP');
    s = s.replace(/const vec3 LAMP = /, 'vec3 LAMP = ').replace(/uniform\s+float\s+([\w\s,]+);/g, (all, list: string) => {
      const l = list.split(',').map((q) => q.trim()), mine = l.filter((n) => n === 'uNight' && night || n === 'uLitP' && panes), rest = l.filter((n) => !mine.includes(n));
      if (!mine.length) return all;
      const fresh = mine.filter((n) => !names.includes(n)); names.push(...fresh);
      return `${rest.length ? `uniform float ${rest.join(', ')};` : ''}${fresh.length ? ` uniform float ${fresh.map((n) => `w_${n}`).join(', ')}; float ${fresh.join(', ')};` : ''}`;
    });
    touch = `
  if (uTouched > 0.0) {
    vec3 k = paintAt(p.xz); LAMP = lampAt(LAMP, k); blue_ = k.y * gust_ * (1.0 + 4.0 * uPaintS.y);
    ${panes ? 'if (uWake.w > 0.0 && distance(p.xz, uWake.xy) + 26.0 * h21(floor(p.xz / 13.0)) < uWake.z) uLitP = max(uLitP, uWake.w);' : ''}
    ${night ? 'uNight *= 1.0 - darkAt(p.xz);' : ''}
  }`;
  }
  const has = (n: string) => names.includes(n);
  const head = `${PATCH_AT}
uniform vec4 uIn[5];
uniform vec3 uInPal[5];
/** 0 outside of the patch, 1 inside, and metres from its edge. */
float season_ = 0.0, edge_ = -1.0;
${land ? `vec3 landAt(int k) {
  if (season_ <= 0.0 || k < 11 || k > 19 || k > 15 && k < 19) return uPal[k];
  return mix(uPal[k], uInPal[k == 19 ? 4 : max(k - 12, 0)], season_);
}` : ''}`;
  const now = `void seasonNow(vec3 p) {
  ${names.map((n) => `${n} = w_${n};`).join(' ')}${touch}
  season_ = 0.0;
  if (uPatch.z <= 0.0) return;
  edge_ = inPatch(p);
  if (edge_ <= 0.0) return;
  season_ = smoothstep(0.0, 0.3, edge_);
  ${names.filter((n) => YEARLY[n]).map((n) => (n === 'uDay' || n === 'uDeco' ? `if (season_ > 0.5) ${n} = ${YEARLY[n][1]};` : `${n} = mix(${n}, ${YEARLY[n][1]}, season_);`)).join('\n  ')}
  ${has('uWet') ? 'uWet = max(uWet, step(edge_, uPatchE.z) * season_ * (1.0 - edge_ / max(uPatchE.z, 0.001)));' : ''}
}`;
  if (land && s.indexOf('uniform vec3 uPal[49];') < 0) throw new Error('a shader reads the colors of the land without naming them');
  // The colors of the land may be asked for by functions, so their reader comes right after them; the rest has to wait until everything is declared.
  s = land ? s.replace('uniform vec3 uPal[49];', `uniform vec3 uPal[49];\n${head}`) : s.replace('void main() {', `${head}\nvoid main() {`);
  return { code: s.replace('void main() {', `${lamps ? LIGHTS_AT : ''}${now}\nvoid main() {`), names };
}

const soft = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 0 outside of the patch, 1 inside, on the ground: what the shaders show, for code. */
export function within(x: number, z: number): number {
  const { x: X, y: Z, z: r } = PATCH.uPatch.value;
  if (r <= 0) return 0;
  const d = r + PATCH.uPatchE.value.y * (0.5 * Math.sin(x * 0.93 + 1.7 * Math.sin(z * 0.71)) + 0.35 * Math.sin(z * 1.13 + 1.9 * Math.sin(x * 0.83)) + 0.15 * Math.sin(x * 3.1 + z * 2.3)) - Math.hypot(x - X, z - Z);
  return soft(0, 0.3, d);
}
