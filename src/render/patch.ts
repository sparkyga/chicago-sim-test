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
  if (!names.length) return { code, names };
  const land = /uPal\[(?!49\])/.test(s);
  if (land) s = s.replace(/uPal\[(?!49\])([^\]]+)\]/g, 'landAt($1)');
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
  ${names.map((n) => `${n} = w_${n};`).join(' ')}
  season_ = 0.0;
  if (uPatch.z <= 0.0) return;
  edge_ = inPatch(p);
  if (edge_ <= 0.0) return;
  season_ = smoothstep(0.0, 0.3, edge_);
  ${names.map((n) => (n === 'uDay' || n === 'uDeco' ? `if (season_ > 0.5) ${n} = ${YEARLY[n][1]};` : `${n} = mix(${n}, ${YEARLY[n][1]}, season_);`)).join('\n  ')}
  ${has('uWet') ? 'uWet = max(uWet, step(edge_, uPatchE.z) * season_ * (1.0 - edge_ / max(uPatchE.z, 0.001)));' : ''}
}`;
  if (land && s.indexOf('uniform vec3 uPal[49];') < 0) throw new Error('a shader reads the colors of the land without naming them');
  // The colors of the land may be asked for by functions, so their reader comes right after them; the rest has to wait until everything is declared.
  s = land ? s.replace('uniform vec3 uPal[49];', `uniform vec3 uPal[49];\n${head}`) : s.replace('void main() {', `${head}\nvoid main() {`);
  return { code: s.replace('void main() {', `${now}\nvoid main() {`), names };
}

const soft = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 0 outside of the patch, 1 inside, on the ground: what the shaders show, for code. */
export function within(x: number, z: number): number {
  const { x: X, y: Z, z: r } = PATCH.uPatch.value;
  if (r <= 0) return 0;
  const d = r + PATCH.uPatchE.value.y * (0.5 * Math.sin(x * 0.93 + 1.7 * Math.sin(z * 0.71)) + 0.35 * Math.sin(z * 1.13 + 1.9 * Math.sin(x * 0.83)) + 0.15 * Math.sin(x * 3.1 + z * 2.3)) - Math.hypot(x - X, z - Z);
  return soft(0, 0.3, d);
}
