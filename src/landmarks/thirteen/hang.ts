import * as THREE from 'three';
import type { Game } from '../../game/game';
import { Fx } from '../../render/fx';
import { U } from '../../render/materials';
import { glass } from './sound';

const { sin, cos, min, max, hypot, floor, random } = Math;
/** Half as wide as a person with their arms, and how tall. */
const WIDE = 0.34, TALL = 1.8;
/** What hangs in the air when neither snow nor rain does: bits of frost, leaves, the fluff of the cottonwoods, fireflies in the middle of a blink. `n` of them in a box of SIZE metres. */
export type Bits = 'frost' | 'leaf' | 'fluff' | 'fly';
const SIZE = 18, KINDS: Record<Bits, { n: number; id: number; dust: number }> = { frost: { n: 2000, id: 0, dust: 0xdfeaff }, leaf: { n: 1050, id: 1, dust: 0xc98a3c }, fluff: { n: 1300, id: 2, dust: 0xffffff }, fly: { n: 1500, id: 3, dust: 0xe6ff9a } };
/** By the day of the year, with nothing falling. */
export const season = (day: number, green: number): Bits => (day > 268 && day < 330 ? 'leaf' : day > 142 && day < 182 ? 'fluff' : day >= 182 && day < 245 ? 'fly' : green > 0.9 && day > 100 && day < 300 ? 'fluff' : 'frost');

/** Everything in the air stands still, and rings when somebody walks into it. */
export class Hang {
  private mesh: THREE.Mesh | null = null; private u = { uCam: { value: new THREE.Vector3() }, uKind: { value: 0 }, uK: { value: 0 }, uGone: { value: 0 }, uNight: U.uNight, uSkyLow: U.uSkyLow };
  private seed: Float32Array | null = null; private attr: THREE.InstancedBufferAttribute | null = null;
  /** Drops of the weather that have been taken out, and what their seed was. */
  private out = new Map<number, number>();
  private x = 0; private y = 0; private z = 0; private fresh = true; private wait = 0;
  on = false; kind: Bits = 'frost';
  /** How many have rung, and the last note, for tests. */
  rung = 0; note = -1;

  /** Dust falls while everything else stands, so it has a clock of its own. */
  private fx: Fx | null = null; private rest = 0;

  constructor(private g: Game) {}

  begin() {
    if (this.on) return;
    this.on = true; this.fresh = true; this.rung = 0;
    const q = this.g.stage.conditions, amt = max(q.rain, q.snow), drops = this.falling();
    if (amt > 0.02 && drops) { this.bare(); return; }
    this.kind = season(this.g.stage.air.yearday ?? 180, U.uLeaf.value); this.u.uKind.value = KINDS[this.kind].id; this.u.uK.value = 0; this.u.uGone.value = 0;
    const n = KINDS[this.kind].n; this.seed = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) this.seed[i] = random();
    const G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); G.setIndex([0, 1, 2, 0, 2, 3]);
    G.setAttribute('seed', (this.attr = new THREE.InstancedBufferAttribute(this.seed, 3))); G.instanceCount = n;
    this.bare(); this.mesh = new THREE.Mesh(G, MAT(this.u)); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; this.mesh.name = 'hanging'; this.g.stage.scene.add(this.mesh);
  }
  /** Time goes on. */
  end() {
    if (!this.on) return;
    this.on = false; const f = this.falling();
    if (f && this.out.size) { const a = f.seed.array as Float32Array; for (const [i, v] of this.out) a[i * 3 + 1] = v; f.seed.needsUpdate = true; }
    this.out.clear();
  }
  private falling() { return this.g.stage.air.falling ?? null; }
  private bare() { if (!this.mesh) return; this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh = null; this.seed = null; this.attr = null; }

  update(dt: number) {
    if (this.fx) { this.fx.update(dt, this.g.stage.renderer.domElement.height); if (!this.on && (this.rest += dt) > 2) this.swept(); }
    if (this.mesh) {
      this.u.uCam.value.copy(this.g.stage.camera.position);
      if (this.on) this.u.uK.value = min(1, this.u.uK.value + dt / 0.9); else { this.u.uGone.value += dt; if ((this.u.uK.value -= dt / 2.2) <= 0) this.bare(); }
    }
    if (!this.on) return;
    const P = this.g.player, v = this.g.garage.riding && !this.g.garage.walking;
    this.wait -= dt;
    if (this.fresh || hypot(P.x - this.x, P.y - this.y, P.z - this.z) > 6) { const quiet = this.touch(P.x, P.y, P.z, P.x, P.y, P.z, 1.0); void quiet; this.fresh = false; }
    else if (hypot(P.x - this.x, P.y - this.y, P.z - this.z) < 0.1) return; // a tenth of a metre at a time
    else {
      let n = 0;
      for (const [small, x, y, z] of this.touch(this.x, this.y, this.z, P.x, P.y, P.z, v ? 1.3 : this.mesh && this.kind === 'leaf' ? 0.5 : WIDE)) {
        this.dust(x, y, z); this.rung++;
        if (n++ > 1 || this.wait > 0) continue;
        const dx = x - P.x, dz = z - P.z; this.wait = 0.055; this.note = glass(small, (dx * cos(P.yaw) - dz * sin(P.yaw)) * 1.6) ?? -1;
      }
    }
    this.x = P.x; this.y = P.y; this.z = P.z;
  }

  /** Whatever a body on its way from a to b walks into. It is gone afterwards. */
  private touch(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
    const got: [small: number, x: number, y: number, z: number][] = [], own = this.seed, f = own ? null : this.falling(), S = own ?? (f?.seed.array as Float32Array | undefined);
    if (!S) return got;
    const snow = own ? 1 : f!.u.uKind.value, amt = own ? 2 : f!.u.uAmt.value, t = own ? 0 : U.uTime.value, size = own || snow > 0.5 ? SIZE : 26, wx = f?.u.uBlown.value.x ?? 0, wz = f?.u.uBlown.value.y ?? 0;
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, reach = r + Math.sqrt(L) + 0.01, low = min(ay, by) + (own || snow > 0.5 ? 0.05 : -0.45), high = max(ay, by) + TALL, wrap = (v: number) => v - size * floor(v / size + 0.5);
    for (let i = 0; i < S.length; i += 3) {
      const sx = S[i], sy = S[i + 1], sz = S[i + 2]; if (sy > amt || sy < 0) continue;
      const x = wrap(sx * size + wx + (own || snow < 0.5 ? 0 : sin(t * 0.9 + sz * 40) * 0.35) - ax); if (x > reach || x < -reach) continue;
      const z = wrap(sz * size + wz + (own || snow < 0.5 ? 0 : cos(t * 0.7 + sx * 40) * 0.35) - az); if (z > reach || z < -reach) continue;
      const y = ay + wrap(sy * size - (own ? 0 : (snow > 0.5 ? 1.5 : 15) * (0.8 + 0.4 * sx) * t) - ay); if (y < low || y > high) continue;
      const k = L > 1e-9 ? max(0, min(1, (x * dx + z * dz) / L)) : 0; if ((x - k * dx) ** 2 + (z - k * dz) ** 2 > r * r) continue;
      // The heavier, the faster it fell, and the lower it rings.
      got.push([own ? (i * 0.0618) % 1 : 1 - sx, ax + x, y, az + z]);
      if (!own) this.out.set(i / 3, sy); S[i + 1] = own ? -1 : 9;
    }
    if (got.length) { if (own) this.attr!.needsUpdate = true; else f!.seed.needsUpdate = true; }
    return got;
  }

  private dust(x: number, y: number, z: number) {
    if (!this.fx) { this.fx = new Fx(); this.g.stage.scene.add(this.fx.points); }
    this.rest = 0; const c = this.mesh ? KINDS[this.kind].dust : 0xf4f8ff, n = this.kind === 'leaf' && this.mesh ? 7 : 5;
    for (let i = 0; i < n; i++) this.fx.add(x + (random() - 0.5) * 0.04, y + (random() - 0.5) * 0.04, z + (random() - 0.5) * 0.04, (random() - 0.5) * 0.35, 0.15 * random(), (random() - 0.5) * 0.35, 0.7 + random() * 0.6, 0.016 + random() * 0.014, c, 0.85, 0, 0.9);
  }
  private swept() { const p = this.fx?.points; if (!p) return; p.removeFromParent(); p.geometry.dispose(); (p.material as THREE.Material).dispose(); this.fx = null; }
  dispose() { this.end(); this.bare(); this.swept(); }
}

const MAT = (u: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
  vertexShader: `attribute vec3 seed; uniform float uKind, uK, uGone; uniform vec3 uCam; varying vec2 q; varying float fade, tw, own; varying vec3 dye;
    vec3 turn(vec3 v, vec3 a, float r) { return v * cos(r) + cross(a, v) * sin(r) + a * dot(a, v) * (1.0 - cos(r)); }
    void main() {
      vec3 p = seed * 18.0; p.y -= uGone * uGone * (0.35 + seed.x * 0.4);
      p = mod(p - uCam, 18.0) - 9.0 + uCam;
      vec3 v = normalize(cameraPosition - p), s = normalize(cross(vec3(0.0, 1.0, 0.0), v)), t = cross(v, s); float d = distance(cameraPosition, p), h = fract(seed.x * 71.3 + seed.z * 13.7);
      own = h; dye = vec3(1.0); tw = 1.0; float w = 0.01;
      if (uKind < 0.5) { w = 0.010 + 0.012 * h; float a = dot(v, normalize(seed.zxy - 0.5)) * 9.0 + h * 6.0; tw = 0.22 + 1.5 * pow(abs(sin(a)), 18.0); w *= 0.8 + 0.8 * min(tw, 1.6); }
      else if (uKind < 1.5) { vec3 ax = normalize(seed.zxy - vec3(0.5, 0.1, 0.5)); s = turn(vec3(1.0, 0.0, 0.0), ax, h * 6.28); t = turn(vec3(0.0, 0.0, 0.62), ax, h * 6.28); w = 0.045 + 0.03 * fract(h * 7.0); dye = mix(vec3(0.62, 0.30, 0.07), vec3(0.80, 0.58, 0.14), fract(h * 11.0)); dye = mix(dye, vec3(0.50, 0.13, 0.06), step(0.8, h)); tw = 0.75 + 0.35 * abs(dot(cross(s, t) / 0.62, v)); }
      else if (uKind < 2.5) { w = 0.020 + 0.016 * h; }
      else { float f = step(0.86, h); w = mix(0.007, 0.075, f); own = f; dye = mix(vec3(0.8, 0.85, 0.9), vec3(0.80, 1.0, 0.32), f); tw = mix(0.35, 0.25 + 0.75 * fract(h * 37.0), f); }
      if (seed.y < 0.0) p = vec3(0.0, -1e5, 0.0);
      p += s * position.x * w * (1.0 + (uKind == 1.0 ? 0.0 : d * 0.05)) + t * position.y * w * (1.0 + (uKind == 1.0 ? 0.0 : d * 0.05));
      q = position.xy; fade = uK * smoothstep(9.0, 6.0, d) * smoothstep(0.25, 0.9, d);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `uniform float uKind, uNight; uniform vec3 uSkyLow; varying vec2 q; varying float fade, tw, own; varying vec3 dye;
    void main() {
      float r = length(q), a; vec3 c = dye, L = mix(vec3(1.0), uSkyLow * 1.1 + 0.34, uNight);
      if (uKind < 0.5) { a = max(smoothstep(1.0, 0.0, r) * 0.5, smoothstep(0.16, 0.0, min(abs(q.x), abs(q.y))) * smoothstep(1.0, 0.1, r)) * min(1.0, tw); c = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.86, 0.62), own * uNight) * (0.55 + 0.6 * tw); }
      else if (uKind < 1.5) { float e = abs(q.y) - (1.0 - q.x * q.x) * (0.78 + 0.10 * sin(q.x * 9.0)); a = smoothstep(0.06, -0.02, e); if (a < 0.02) discard; c *= L * tw * (1.0 - 0.35 * smoothstep(0.08, 0.02, abs(q.y))); }
      else if (uKind < 2.5) { float n = 0.5 + 0.5 * sin(atan(q.y, q.x) * 9.0 + own * 40.0); a = smoothstep(1.0, 0.1, r) * (0.42 + 0.22 * n) + smoothstep(0.55, 0.0, r) * 0.4; c = L * 1.15; }
      else { a = own > 0.5 ? (smoothstep(0.22, 0.0, r) + 0.22 * pow(max(0.0, 1.0 - r), 2.0)) * tw * mix(0.25, 1.0, uNight) : smoothstep(1.0, 0.0, r) * tw; c = own > 0.5 ? mix(c, vec3(1.0), smoothstep(0.2, 0.0, r) * 0.6) : c * L; }
      gl_FragColor = vec4(c, a * fade);
      #include <colorspace_fragment>
    }`,
});
