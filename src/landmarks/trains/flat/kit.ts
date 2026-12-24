import * as THREE from 'three';
import type { V3 } from '../../../anim/rig';
import type { Pose } from '../../../anim/solve';
import { talk, type Voice } from '../../../core/murmur';
import type { Game } from '../../../game/game';
import { DOOR } from '../car';
import type { Scene } from './month';

export const { sin, cos, PI, max, min, hypot, atan2, abs, exp } = Math;
export const clamp = (v: number, a = 0, b = 1) => max(a, min(b, v)), ease = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Up at `a`, down again at `b`, `k` seconds each. */
export const span = (t: number, a: number, b: number, k = 0.5) => ease((t - a) / k) * ease((b - t) / k);
/** Repeatable random numbers. */
export const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** In front of a gate, where nothing may stand. */
export const lane = (x: number) => abs(abs(x) - DOOR) < 0.64;

const said = new Set<string>();
/** Somebody who says each of their lines once for a run of the train, also when it has been out of sight meanwhile. */
export const speaker = (g: Game, who: string, v: Voice) => (s: Scene, id: string, line: string) => { const k = `${who}:${s.tr.key}:${id}`; if (said.has(k)) return false; if (said.size > 400) said.clear(); said.add(k); talk(g, who, line, v, [s.q.x, s.q.z]); return true; };
/** Has it happened on this run already? The first time it says no. */
export const once = (s: Scene, id: string) => { const k = `${s.tr.key}:${id}`; if (said.has(k)) return true; said.add(k); return false; };

/** Lead a hand of a pose somewhere else, `k` of the way, around the body and not through it. */
export function lead(P: Pose, i: 0 | 1, to: V3, k: number, o: { palm?: V3; tips?: V3; bar?: V3; grip?: number } = {}) {
  if (k <= 0.001) return; const h = P.hands[i], e = ease(k), out = (i ? -1 : 1) * 0.1 * sin(e * PI);
  P.hands[i] = [mix(h[0], to[0], e) + 0.08 * sin(e * PI), mix(h[1], to[1], e), mix(h[2], to[2], e) + out];
  if (e > 0.4) { (P.bar ??= [null, null])[i] = o.bar ?? null; (P.palm ??= [null, null])[i] = o.palm ?? null; (P.tips ??= [null, null])[i] = o.tips ?? null; }
  (P.hold ??= [1, 1])[i] = abs(e - 0.4) * (e > 0.4 ? 1.66 : 2.5); if (o.grip !== undefined) (P.grip ??= [0.3, 0.3])[i] = mix((P.grip)[i], o.grip, e);
}
/** A thin line between two points of the same frame: a mesh of a unit cylinder along y. */
const A = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function stretch(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, w: number) { A.subVectors(b, a); const l = A.length() || 1e-4; m.position.copy(a); m.scale.set(w, l, w); m.quaternion.setFromUnitVectors(UP, A.multiplyScalar(1 / l)); }
/** From the world into the frame of the car. */
const I = new THREE.Matrix4();
export const inside = (s: Scene, v: THREE.Vector3) => v.applyMatrix4(I.copy(s.m).invert());
