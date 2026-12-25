import * as THREE from 'three';
import { CAL, FAN, ROWS, SPREAD, calendar, twigs } from './species';

const picture = (d: Uint8Array, w: number, h: number) => { const t = new THREE.DataTexture(d as Uint8Array<ArrayBuffer>, w, h, THREE.RGBAFormat); t.needsUpdate = true; return t; };
/** What every tree near and far looks up: the year of each species, the day, the eye, and how wide a pixel is one metre away. */
export const G = { uYear: { value: null as THREE.DataTexture | null }, uDay: { value: 180 }, uEye: { value: new THREE.Vector3() }, uPx: { value: 0.0015 }, uFan: { value: null as THREE.DataTexture | null }, /** Strings of lights on some evergreens. */ uFest: { value: 0 }, /** The chest of the player in third person, and 1, or 0 when nothing has to give way to the view of them. */ uMe: { value: new THREE.Vector4() } };
/** Draw the pictures the first time they are wanted. */
export function pictures() {
  if (G.uYear.value) return;
  const y = (G.uYear.value = picture(calendar(), CAL, ROWS * 2)); y.minFilter = y.magFilter = THREE.NearestFilter;
  const f = (G.uFan.value = picture(twigs(), FAN, FAN)); f.minFilter = THREE.LinearMipmapLinearFilter; f.magFilter = THREE.LinearFilter; f.generateMipmaps = true; f.anisotropy = 4;
}
/** Leaves of a tree on this day: xyz colour, w how full. Row 1 has what clings to the twigs. */
export const YEAR = /* glsl */ `
uniform sampler2D uYear;
uniform float uDay;
vec4 wear(float kind, float seed, int row) {
  float d = mod(uDay + (seed - 0.5) * ${SPREAD.toFixed(1)} + 366.0, 366.0) * 0.5 - 0.5, i = floor(d);
  int y = int(kind + 0.5) * 2 + row;
  vec4 a = texelFetch(uYear, ivec2(int(mod(i + ${CAL}.0, ${CAL}.0)), y), 0), b = texelFetch(uYear, ivec2(int(mod(i + 1.0, ${CAL}.0)), y), 0), c = mix(a, b, d - i);
  c.rgb = pow(c.rgb, vec3(2.2));
  // No two maples turn alike: some go gold, some stay orange.
  if (kind > 0.5 && kind < 1.5) c.rgb = mix(c.rgb, vec3(0.70, 0.37, 0.05), smoothstep(0.25, 0.85, fract(seed * 5.31)) * clamp((c.r - c.g) * 3.0, 0.0, 1.0));
  return c;
}`;
