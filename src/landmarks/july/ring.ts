import * as THREE from 'three';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { ID, MIDDLE, R } from './plan';

export type Side = 'summer' | 'winter';
/** What `g.patch` of the switches offers. Without it the whole city changes for a while, which is not half as good but keeps the evening. */
interface Patch { set(o: { x: number; z: number; r: number; to: Side }): void; clear(seconds?: number): void }
const patch = (g: Game) => (g as Game & { patch?: Patch }).patch ?? null;

/** Hour and sky of the other season. The evening begins while the sun still reaches the upper windows, is at ten past eight when the food comes, and ends with the lamps on. */
const SKY = { summer: { hour: 19.8, late: 20.62, weather: 'clear' }, winter: { hour: 16.55, late: 17.15, weather: 'cloudy' } } as const;

/** The circle in which it is the other season: small below the chair as long as somebody is around, and out to the ends of the block during the show. */
export class Ring {
  /** Metres. 0: there is none. */
  r = 0;
  to: Side = 'summer';
  private spell = false;
  readonly veil: Veil;
  constructor(private g: Game) { this.veil = new Veil(); }

  set(r: number, to: Side) { this.r = r; this.to = to; const p = patch(this.g); if (r > 0) p?.set({ x: MIDDLE.x, z: MIDDLE.z, r, to }); else p?.clear(0); }
  /** Ten past eight on an evening in July, and in the course of the next minutes the light goes. */
  evening(fade: number, late = false) { const { g, to } = this, s = SKY[to]; this.spell = true; g.spell.cast({ id: ID, hour: late ? s.late : s.hour, weather: s.weather, season: to, ...(patch(g) ? { land: false } : {}) }, { fade }); }
  /** The light of the real day comes back. */
  morning(fade: number) { if (this.spell) this.g.spell.end(ID, fade); this.spell = false; }
  /** At once, and nothing stays behind. */
  drop() { if (this.r) this.set(0, this.to); this.morning(0.5); this.veil.mesh.visible = false; }
  dispose() { this.drop(); this.veil.dispose(); }
}

const SIDES = 120;
/** Powder that runs along with the edge of the snow: a low curtain, thick where it touches the ground and torn above. */
export class Veil {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private u = { uTime: U.uTime, uNight: U.uNight, uR: { value: 1 }, uK: { value: 0 }, uH: { value: 1 } };
  constructor() {
    const g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], L = 3;
    for (let l = 0; l < L; l++) for (let i = 0; i <= SIDES; i++) for (const y of [0, 1]) { const a = (i / SIDES) * Math.PI * 2, n = pos.length / 3; pos.push(Math.cos(a), y, Math.sin(a) + l * 10); if (i && y) idx.push(n - 3, n - 1, n, n - 3, n, n - 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ name: 'july-veil', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `uniform float uR, uH, uTime; varying vec3 q; varying float layer; void main() {
        layer = floor((position.z + 2.0) / 10.0); vec2 c = vec2(position.x, position.z - layer * 10.0); float a = atan(c.y, c.x), r = uR + (layer - 1.0) * min(0.9, uR * 0.12) + 0.3 * sin(a * 7.0 + layer * 2.0) * min(1.0, uR * 0.2);
        q = vec3(a, position.y, r); gl_Position = projectionMatrix * modelViewMatrix * vec4(c.x * r, position.y * uH * (0.75 + 0.35 * sin(a * 11.0 + layer * 4.0 + uTime)) - 0.12, c.y * r, 1.0); }`,
      fragmentShader: `uniform float uK, uNight, uTime; varying vec3 q; varying float layer;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main() { vec2 p = vec2(q.x * q.z * 1.1 + layer * 17.0 + uTime * (1.6 + layer * 0.5), q.y * 2.4 - uTime * 0.9); float s = 0.62 * n(p) + 0.38 * n(p * 2.7 + 5.0), up = 1.0 - q.y;
          float a = uK * smoothstep(0.30 + 0.45 * q.y, 0.95, s + 0.35 * up) * up * (0.8 - 0.15 * layer); if (a < 0.004) discard;
          gl_FragColor = vec4(mix(vec3(0.93, 0.96, 1.0), vec3(0.30, 0.36, 0.48), uNight), a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m); this.mesh.name = 'july-veil'; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 14;
  }
  /** Radius, and how much of it there is, 0 to 1. */
  show(y: number, r: number, k: number) { this.mesh.visible = k > 0.01; this.mesh.position.set(MIDDLE.x, y, MIDDLE.z); this.u.uR.value = r; this.u.uK.value = k; this.u.uH.value = Math.min(2.5, 0.25 + (r - R.still) * 0.32); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
