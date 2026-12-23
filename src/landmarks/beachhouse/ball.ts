import * as THREE from 'three';
import { audio } from '../../core/audio';
import { PROP } from '../../game/art';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';

const R = 0.12, TAU = 6.283185;

/** White, blue and yellow panels, a little larger than life so it can be found again. */
function skin() {
  const S = new Shape(), N = 12, K = 8, p = (i: number, j: number) => { const a = (i / N) * TAU, b = (j / K) * Math.PI - Math.PI / 2; return [Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R, Math.sin(a) * Math.cos(b) * R]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) S.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), [0xf7f5ee, 0xf2c83a, 0xf7f5ee, 0x3f8fd0][Math.floor(i / 1.5) % 4]);
  const g = geometry(S.done()), P = g.getAttribute('position').array, q = new Int8Array((P.length / 3) * 4);
  for (let i = 0; i < P.length / 3; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = (P[i * 3 + k] / R) * 127;
  g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true));
  return g;
}

/** A volleyball that rolls, bounces off nets and walls, and is kicked by walking into it. Comes home when it is lost. */
export class Ball {
  readonly mesh = new THREE.Mesh(skin(), PROP);
  private v = new THREE.Vector3();
  private asleep = true;
  private lost = 0;
  private cool = 0;
  private spin = new THREE.Quaternion(); private axis = new THREE.Vector3();

  constructor(private g: Game, private home: [number, number]) { this.mesh.name = 'volleyball'; this.mesh.castShadow = true; this.rest(); }

  private rest() { const [x, z] = this.home; this.mesh.position.set(x, this.g.world.surface(x, z).y + R, z); this.v.set(0, 0, 0); this.asleep = true; this.lost = 0; }

  update(dt: number) {
    const { g, v } = this, p = this.mesh.position, W = g.world, P = g.player;
    if (dt <= 0 || !W.isReady(p.x, p.z, 2)) return;
    this.cool -= dt;
    // Somebody runs into it.
    const dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz), reach = g.garage.walking ? 0.34 + R + 0.05 : 0.9 + R;
    if (d < reach && this.cool <= 0 && p.y + R > P.y - 0.1 && p.y - R < P.y + 1.95 && !g.act) {
      const s = Math.hypot(P.vx, P.vz), nx = d > 0.01 ? dx / d : 0, nz = d > 0.01 ? dz / d : 1, high = p.y - P.y > 0.8, k = 1.6 + s * 1.05;
      if (s > 0.4 || !this.asleep) {
        v.set(nx * k * 0.75 + P.vx * 0.45, high ? 4.6 : 1.5 + s * 0.5, nz * k * 0.75 + P.vz * 0.45);
        this.cool = 0.22; this.asleep = false;
        audio.hiss(260, 0.9, 0.22, 0.07); audio.tone(170, 0.10, 0.09, 'sine', 0, 0.003, 120);
      }
    }
    if (this.asleep) return;
    const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n;
    let rolling = false;
    for (let i = 0; i < n; i++) {
      v.y -= 9 * h;
      const drag = Math.exp(-0.28 * h);
      v.x *= drag; v.z *= drag;
      p.x += v.x * h; p.y += v.y * h; p.z += v.z * h;
      const q = W.collision.resolve(p.x, p.z, p.y - R, p.y + R, R, 0);
      if (q.hx || q.hz) { const l = Math.hypot(q.hx, q.hz) || 1, ax = q.hx / l, az = q.hz / l, s = v.x * ax + v.z * az; p.x = q.x; p.z = q.z; if (s < 0) { v.x -= 1.45 * s * ax; v.z -= 1.45 * s * az; if (s < -1.2) audio.hiss(320, 0.8, 0.10 * audio.near(p.x, p.z, 25), 0.06); } }
      const s = W.surface(p.x, p.z), y = (s.water ? s.y + 0.04 : W.floor(p.x, p.z, p.y + 0.2).y) + R;
      if (p.y < y) {
        p.y = y;
        if (v.y < -1.1) { if (v.y < -2.5) audio.hiss(240, 0.8, 0.08 * audio.near(p.x, p.z, 25), 0.06); v.y *= -0.5; v.x *= 0.82; v.z *= 0.82; } else { v.y = 0; rolling = true; const l = Math.hypot(v.x, v.z), k = Math.max(0, l - (s.water ? 1.2 : 1.9) * h) / (l || 1); v.x *= k; v.z *= k; }
        if (s.water) this.lost += h;
      }
    }
    const sp = Math.hypot(v.x, v.z);
    if (sp > 0.02) { this.axis.set(v.z / sp, 0, -v.x / sp); this.spin.setFromAxisAngle(this.axis, (sp * dt) / R); this.mesh.quaternion.premultiply(this.spin); }
    if (rolling && sp < 0.05) { this.asleep = true; }
    const far = Math.hypot(p.x - this.home[0], p.z - this.home[1]);
    if (far > 60 && d > 25) this.lost += dt;
    if (this.lost > 5 || !W.inPlay(p.x, p.z)) { g.fx.burst(p.x, p.y, p.z, 6, 0.8, { color: 0xffffff, size: 0.2, life: 0.4, up: 0.8, fall: 0 }); this.rest(); }
  }
}
