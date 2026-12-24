import * as THREE from 'three';
import { propMaterial } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import { ART, ROOM, WAVE } from './artgolf';
import { BLACK } from './gallery';
import { hypot, min, shy, type V3 } from './kit';
import type { P2 } from './putt';

/** Paint for the third floor of the Flat Iron: one material for all of it, with colours that wake up under black light, neon that is
 *  switched, plates that swing, a floor that rolls. */

/** What a vertex colour's alpha code means in here, besides the usual ones of art.ts. */
export const P = {
  /** Glows under black light: strongly, and a little. */ GLOW: 200, FAINT: 201,
  /** Neon of the two gates: left and right half of the first, then of the second. */ TUBE: 210,
  /** Always lit. */ ON: 214, /** Tubes of black light, and the lenses of the lamps. */ BLACK: 215, LENS: 216,
  /** The plates of the mobile that hang into the lane, the wave, everything that turns, waves of plywood. */ PLATE: 230, WAVE: 232, TURN: 233, STAGE: 234,
  /** Brick that slides past the elevator. */ SHAFT: 240,
} as const;
export const DIALS = { uBlack: BLACK, uTubes: { value: new THREE.Vector4(1, 0, 1, 0) }, uPlates: { value: new THREE.Vector2() }, uWave: { value: 0 }, uLift: { value: 0 } };
/** Middle of what turns under the ceiling, and where the lane with the wave begins, both counted from the middle of the room. */
const AXIS: P2 = [ART[6].x - ROOM.x + 4.65, ART[6].z - ROOM.z], SHORE = ART[7].x - ROOM.x;
const f3 = (v: number) => v.toFixed(3);
/** The shared paint of hand-built things, dry, with the codes above. */
export const ARTY = propMaterial();
{
  const was = ARTY.onBeforeCompile, put = (code: string, a: string, b: string) => { if (!code.includes(a)) console.error(`Flat Iron: the shared shader has no "${a}" any more`); return code.replace(a, b); };
  ARTY.customProgramCacheKey = () => 'flatiron';
  ARTY.onBeforeCompile = (s, r) => {
    was.call(ARTY, s, r); Object.assign(s.uniforms, DIALS);
    s.vertexShader = put(s.vertexShader, 'varying vec3 vON;', `varying vec3 vON;
      uniform vec2 uPlates; uniform float uWave;
      float wave(float X) { float x = X - ${f3(SHORE)}; return x < ${f3(WAVE.x0)} || x > ${f3(WAVE.x1)} ? 0.0 : ${f3(WAVE.high)} * sin((x - ${f3(WAVE.speed)} * uWave) / ${f3(WAVE.long)} * 6.2831853) * smoothstep(${f3(WAVE.x0)}, ${f3(WAVE.x0 + 1)}, x) * (1.0 - smoothstep(${f3(WAVE.x1 - 1)}, ${f3(WAVE.x1)}, x)); }`);
    s.vertexShader = put(s.vertexShader, 'vCol = pcol;', `vCol = pcol;
      { float q = floor(pcol.a * 255.0 + 0.5);
        if (q == 230.0) transformed.z += uPlates.x; else if (q == 231.0) transformed.z += uPlates.y; else if (q == 232.0) transformed.y += wave(position.x);
        else if (q == 233.0) { float a = uTime * 0.11, c = cos(a), e = sin(a); vec2 d = position.xz - vec2(${f3(AXIS[0])}, ${f3(AXIS[1])}); transformed.xz = vec2(${f3(AXIS[0])}, ${f3(AXIS[1])}) + vec2(d.x * c + d.y * e, d.y * c - d.x * e); }
        else if (q == 234.0 || q == 235.0) transformed.x += 0.13 * sin(uTime * 0.9 + (q - 234.0) * 2.2); }`);
    s.vertexShader = put(s.vertexShader, '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      if (abs(pcol.a * 255.0 - 232.0) < 0.5) objectNormal = normalize(vec3((wave(position.x - 0.03) - wave(position.x + 0.03)) / 0.06, 1.0, 0.0));`);
    let F = put(s.fragmentShader, 'varying vec3 vON;', 'varying vec3 vON;\nuniform float uBlack, uWave, uLift; uniform vec4 uTubes;');
    F = put(F, 'else if (k >= 20) surface(', `else if (k == 240) { vec3 q = vOP; q.y += uLift; surface(c, glow, 20, q, normalize(vON), n, V, max(length(fwidth(vOP)) * 0.6, 1e-4), hold); if (abs(fract(q.y / 3.6) - 0.5) < 0.03) c = vec3(0.62, 0.58, 0.5); }
      else if (k >= 200) {
        if (k == 200) glow = c * uBlack * 1.1; else if (k == 201) glow = c * uBlack * 0.42;
        else if (k <= 213) { float o = uTubes[k - 210]; glow = c * o * (1.15 + 0.6 * uBlack); c *= 0.28 + 0.72 * o; }
        else if (k == 214) glow = c * 1.15; else if (k == 215) { glow = c * uBlack * 1.7; c = mix(vec3(0.6), c, uBlack); } else if (k == 216) glow = vec3(1.0, 0.94, 0.84) * 1.4 * (1.0 - uBlack);
        else if (k == 232) { float x = vOP.x - ${f3(SHORE)}, e = sin((x - ${f3(WAVE.speed)} * uWave) / ${f3(WAVE.long)} * 6.2831853) * smoothstep(${f3(WAVE.x0)}, ${f3(WAVE.x0 + 1)}, x) * (1.0 - smoothstep(${f3(WAVE.x1 - 1)}, ${f3(WAVE.x1)}, x)), z = vnoise(vec2(vOP.z * 5.0, x * 2.0)) * 0.16;
          c = mix(vec3(0.030, 0.150, 0.330), vec3(0.110, 0.400, 0.560), 0.5 + 0.5 * e); float foam = smoothstep(0.86 + z, 0.94 + z, e); c = mix(c, vec3(0.80, 0.90, 0.92), foam); glow = mix(vec3(0.0, 0.30, 0.55) * (0.35 + 0.35 * e), vec3(0.55, 0.95, 1.0), foam) * uBlack; }
        else glow = c * uBlack * 0.75;
      } else if (k >= 20) surface(`);
    F = put(F, 'gDry = 1.0 - rm.a;', 'gDry = 1.0;');
    s.fragmentShader = put(F, 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, max(vWP.y - 9.0, 0.0)) * 0.8;', '');
  };
  shy(ARTY, false);
}
export const rgb = (c: number, k: number): [number, number, number] => [16, 8, 0].map((b) => min(255, Math.round(((c >> b) & 255) * k))) as [number, number, number];
/** A flat sheet with light painted on it: a corner, two edges whose cross product looks at the reader, pieces, colour, and the brightness at every point. */
export function sheet(S: Shape, o: V3, a: V3, b: V3, nu: number, nv: number, color: number, light: (x: number, y: number, z: number) => number, code = 0) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = hypot(...n) || 1, k = S.v;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const e = i / nu, f = j / nv, x = o[0] + a[0] * e + b[0] * f, y = o[1] + a[1] * e + b[1] * f, z = o[2] + a[2] * e + b[2] * f; S.pos.push(x, y, z); S.nrm.push((n[0] / l) * 127, (n[1] / l) * 127, (n[2] / l) * 127, 0); S.col.push(...rgb(color, light(x, y, z)), code); S.v++; }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = k + i * (nv + 1) + j, r = q + nv + 1; S.idx.push(q, r, r + 1, q, r + 1, q + 1); }
}
/** A flat outline of [x, z] at height y, seen from above. */
export function patch(S: Shape, p: P2[], y: number, color: number, code = 0) { for (let i = 1; i + 1 < p.length; i += 2) { const d = p[min(i + 2, p.length - 1)]; S.quad([p[0][0], y, p[0][1]], [d[0], y, d[1]], [p[i + 1][0], y, p[i + 1][1]], [p[i][0], y, p[i][1]], color, code); } }

