import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Game } from './game';

const ease = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (a: number) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

type Way = 'land' | 'water' | 'air';
/** Metres past the line at which people begin to turn around, and where nobody goes on. On the lake it begins at the buoys. */
export const TURN = 55, END = 90;
/** How fast a heading comes round on land, in radians a second. Long vehicles have no room for it: they back out. */
const LAND = { foot: 2.6, narrow: 2.4, wide: 1.5 };
const STREAKS = 26;

/** One of these when somebody goes past the line, and one more when they are turned around. */
const LINES = {
  land: ['The map ends about here. The city goes on, the drawing does not.', 'Past the barrier. There is another block of this, then you turn around.', 'This part opens in phase two. Phase one is running late.', 'Road closed, map closed. A little farther, if you like.'],
  back: ['Detour: back the way you came.', 'End of the detour. It was a loop.', 'Nothing farther out has a permit yet.'],
  water: ['Past the buoys. The current runs home from here.', 'Beyond the buoys the lake belongs to Michigan. The current agrees.'],
  air: ['Headwind. The map ends ahead, and the wind knows it.', 'Strong wind off the edge of the map. It will bring you round.'],
};

/** The edge of the map, for everybody who moves: a street that leads nowhere, wind in the air, a current on the lake.
 *  Runs after the player or the vehicle has moved, and only ever takes back a part of that step. Nothing stops dead. */
export class Edge {
  /** Metres past the line, negative inside. */
  d = -1e3;
  /** How hard the wind blows, 0 to 1. */
  wind = 0;
  private x = 0; private z = 0;
  /** Where one came from: x, z and the heading of the vehicle, every two metres from just inside the line on. */
  private trail: [number, number, number][] = [];
  private said = 0;
  private turned = false;
  private n = Math.floor(Math.random() * 12);
  /** Seconds of trying in vain to get anywhere out there. */
  private lost = 0; private lx = 0; private lz = 0;
  /** A bus on its way out backwards: metres to go to the next point of the trail. */
  private backing = false; private beep = 0;
  private streaks: THREE.LineSegments | null = null;
  private drops = new Float32Array(0);

  constructor(private g: Game) {}

  private say(t: string[]) { this.g.hud.say(t[this.n++ % t.length], 4.5); }

  update(dt: number) {
    const { g } = this, P = g.player, W = g.world, G = g.garage, v = G.riding ? G.current! : null;
    if (!(dt > 0)) return;
    const px = this.x, pz = this.z, dx = P.x - px, dz = P.z - pz;
    this.x = P.x; this.z = P.z;
    if (Math.hypot(dx, dz) > 12) { this.trail.length = 0; this.said = this.lost = 0; this.turned = this.backing = false; this.d = W.past(P.x, P.z)[0]; return; } // put somewhere else
    const [d, nx, nz] = W.past(P.x, P.z), way: Way = v && G.flying ? 'air' : v ? (v.def.kind === 'water' || (v.def.kind === 'hover' && W.surface(P.x, P.z).water) ? 'water' : 'land') : P.swimming ? 'water' : 'land';
    this.d = d;
    if (d < -170) { this.said = 0; this.turned = false; }
    if (d < -8 && way !== 'air') { this.said = Math.max(0, this.said - dt); this.turned = false; }
    if (way === 'air' ? d < -150 : d < -4) { this.trail.length = 0; this.lost = 0; this.backing = false; this.blow(dt, 0, nx, nz); return; }

    if (way === 'land') this.land(dt, d, nx, nz, dx, dz); else if (way === 'water') this.water(dt, d, nx, nz, dx, dz); else this.air(dt, d, nx, nz, dx, dz);
    if (way !== 'air') this.blow(dt, 0, nx, nz);
    this.x = P.x; this.z = P.z;
  }

  /** Move the player and what they ride. */
  private to(x: number, z: number) {
    const { g } = this, v = g.garage.riding ? g.garage.current! : null;
    g.player.x = x; g.player.z = z;
    if (v) { v.x = x; v.z = z; }
  }
  /** Give back a part of the way that led outward. */
  private hold(nx: number, nz: number, dx: number, dz: number, f: number) {
    const out = dx * nx + dz * nz, P = this.g.player;
    if (out > 0 && f < 1) this.to(P.x - nx * out * (1 - f), P.z - nz * out * (1 - f));
  }
  /** Carry them inward, unless something is in the way. */
  private carry(nx: number, nz: number, m: number) {
    const { g } = this, W = g.world, P = g.player, v = g.garage.riding ? g.garage.current! : null, x = P.x - nx * m, z = P.z - nz * m;
    if (m <= 0) return;
    if (v && v.def.kind !== 'pack') {
      const ok = v.def.kind === 'water' || v.def.kind === 'hover' ? v.fits(x, z, v.yaw) !== null : v.def.off.every((o) => { const u = x - Math.sin(v.yaw) * o, w = z - Math.cos(v.yaw) * o, q = W.collision.resolve(u, w, v.y, v.y + v.def.h, v.def.r, 0.3); return !q.hx && !q.hz && W.surface(u, w).y < v.y + 0.4; });
      if (ok) this.to(x, z);
    } else { const q = W.collision.resolve(x, z, P.y, P.y + 1.8, 0.36, 0.3); if (!q.hx && !q.hz && (W.surface(x, z).water || W.surface(x, z).y < P.y + 0.3)) this.to(x, z); }
  }
  /** Bring the way one moves round toward a direction, by at most `most` radians. View and vehicle turn together. */
  private steer(dx: number, dz: number, tx: number, tz: number, most: number) {
    const { g } = this, v = g.garage.riding ? g.garage.current! : null, a = wrap(Math.atan2(-tx, -tz) - Math.atan2(-dx, -dz)), t = Math.max(-most, Math.min(most, a));
    g.player.yaw += t;
    if (v) v.yaw += t; else { const c = Math.cos(t), s = Math.sin(t), P = g.player, x = P.vx; P.vx = x * c + P.vz * s; P.vz = P.vz * c - x * s; }
    return Math.abs(a);
  }

  // --------------------------------------------------------------- on land --
  private land(dt: number, d: number, nx: number, nz: number, dx: number, dz: number) {
    const { g } = this, P = g.player, G = g.garage, v = G.riding && G.current!.def.kind !== 'pack' ? G.current! : null, T = this.trail, l = T[T.length - 1];
    if (this.backing && v) { this.back(dt); return; }
    if (d > 18 && !this.said) { this.said = 60; this.say(LINES.land); }
    if (!l || Math.hypot(P.x - l[0], P.z - l[1]) > 2) {
      // Someone who comes back along their own way takes it up again.
      const k = T.findIndex((q) => Math.hypot(q[0] - P.x, q[1] - P.z) < 1.6);
      if (k >= 0) T.length = k + 1; else if (P.grounded || v?.grounded) T.push([P.x, P.z, v ? v.yaw : P.yaw]);
      if (T.length > 400) T.splice(1, 1);
    }
    if (d < TURN) { this.lost = 0; this.lx = P.x; this.lz = P.z; if (d < TURN - 12) this.turned = false; return; }
    const out = dx * nx + dz * nz, sp = Math.hypot(dx, dz) / dt, long = v && v.def.off.length > 4;
    this.hold(nx, nz, dx, dz, 1 - ease(TURN + 5, END, d));
    if (sp > 0.3 && out / dt > -0.9 * sp) {
      if (!this.turned) { this.turned = true; this.say(LINES.back); }
      if (long) { this.backing = T.length > 3; v!.speed *= Math.exp(-4 * dt); } else {
        const h = T[Math.max(0, T.length - 6)], hx = h ? h[0] - P.x : -nx, hz = h ? h[1] - P.z : -nz, ok = hx * nx + hz * nz < -2;
        this.steer(dx, dz, ok ? hx : -nx, ok ? hz : -nz, (v ? (v.def.r < 0.5 ? LAND.narrow : LAND.wide) : LAND.foot) * ease(TURN - 6, TURN + 14, d) * dt);
        if (v) v.speed -= Math.sign(v.speed) * Math.max(0, Math.abs(v.speed) - 4.5) * (1 - Math.exp(-2.4 * dt));
      }
    }
    // Trying to get somewhere, and going nowhere: wedged in behind the houses.
    if (Math.hypot(P.x - this.lx, P.z - this.lz) > 6) { this.lx = P.x; this.lz = P.z; this.lost = 0; }
    if (Math.hypot(...g.input.move()) > 0.2 || P.autoRun) this.lost += dt;
    if (this.lost > 7) this.fetch();
  }

  /** Too long to turn in a street: out again backwards, along the way it came, with the beeping that goes with it. */
  private back(dt: number) {
    const { g } = this, P = g.player, v = g.garage.current!, T = this.trail;
    let go = 7 * dt, x = P.x, z = P.z;
    if ((this.beep -= dt) < 0) { this.beep = 0.9; audio.tone(1180, 0.16, 0.42, 'square'); }
    while (T.length && go > 0) {
      const [u, w, yaw] = T[T.length - 1], l = Math.hypot(u - x, w - z), t = l > go ? go / l : 1;
      x += (u - x) * t; z += (w - z) * t;
      const turn = wrap(yaw - v.yaw) * t;
      v.yaw += turn; P.yaw += turn;
      go -= l;
      if (t === 1) T.pop();
    }
    v.speed = -5; v.vx = v.vz = 0;
    this.to(x, z);
    if (!T.length || this.d < 4) { this.backing = false; v.speed = 0; }
  }

  /** Home by magic, when there is no other way: a moment of darkness, then the nearest open ground on this side. */
  private fetch() {
    const { g } = this, P = g.player, T = this.trail, h = T.find((q) => g.world.inPlay(q[0], q[1])) ?? g.world.clampToPlay(P.x, P.z);
    this.lost = 0; this.trail.length = 0;
    g.goTo(h[0], h[1], { yaw: P.yaw + Math.PI });
    g.hud.say('Somebody from the city walked you back', 4);
  }

  // ------------------------------------------------------------ on the lake --
  private water(dt: number, d: number, nx: number, nz: number, dx: number, dz: number) {
    if (d < 0) return;
    const { g } = this, G = g.garage, v = G.riding ? G.current! : null, sp = Math.hypot(dx, dz) / dt, out = (dx * nx + dz * nz) / dt;
    if (d > 6 && !this.said) { this.said = 60; this.say(LINES.water); }
    this.hold(nx, nz, dx, dz, 1 - ease(5, 62, d));
    this.carry(nx, nz, (1.1 * ease(0, 6, d) + 2.2 * ease(15, 55, d)) * dt);
    if (sp > 0.6 && out > -0.9 * sp) this.steer(dx, dz, -nx, -nz, (v ? 1.15 : 1.4) * ease(8, 50, d) * dt);
    if (v) v.speed -= v.speed * (1 - Math.exp(-0.5 * ease(15, 60, d) * dt));
  }

  // ------------------------------------------------------------- in the air --
  private air(dt: number, d: number, nx: number, nz: number, dx: number, dz: number) {
    const sp = Math.hypot(dx, dz) / dt, out = (dx * nx + dz * nz) / dt, push = ease(-150, 60, d);
    if (d > -110 && out > 4 && !this.said) { this.said = 60; this.say(LINES.air); }
    this.trail.length = 0;
    this.hold(nx, nz, dx, dz, 1 - push);
    this.carry(nx, nz, (6 * ease(-40, 60, d) ** 2 + 14 * ease(50, 95, d)) * dt);
    if (out > 1.5 && out > 0.05 * sp) {
      // Ease round toward the city by whichever side is nearer, until the nose points a little inward.
      const s = Math.sign(dx * -nz + dz * nx) || 1, tx = -nz * s * 0.82 - nx * 0.57, tz = nx * s * 0.82 - nz * 0.57;
      this.steer(dx, dz, tx, tz, (0.25 + 1.15 * push) * push * dt);
    }
    this.blow(dt, Math.max(push * (0.25 + 0.75 * Math.min(1, Math.max(0, out) / 12)), ease(-20, 50, d)), nx, nz);
  }

  /** What one sees and hears of the wind: streaks that come from outside. */
  private blow(dt: number, want: number, nx: number, nz: number) {
    this.wind += (want - this.wind) * (1 - Math.exp(-(want > this.wind ? 2.2 : 3.5) * dt));
    const w = this.wind, L = this.streaks, c = this.g.stage.camera.position;
    if (w < 0.04) { if (L) L.visible = false; return; }
    audio.loop('wind', 0.05 + 0.26 * w, 0.75 + 0.5 * w);
    const R = 15;
    if (!L) {
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STREAKS * 6), 3).setUsage(THREE.DynamicDrawUsage));
      this.drops = new Float32Array(STREAKS * 4).map(() => Math.random());
      this.streaks = new THREE.LineSegments(q, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      this.streaks.frustumCulled = false;
      this.g.stage.scene.add(this.streaks);
      return;
    }
    L.visible = true;
    (L.material as THREE.LineBasicMaterial).opacity = 0.42 * w;
    L.position.copy(c);
    const p = L.geometry.getAttribute('position') as THREE.BufferAttribute, D = this.drops, v = 18 + 22 * w;
    for (let i = 0; i < STREAKS; i++) {
      const o = i * 4;
      D[o] += (v * (0.8 + 0.4 * D[o + 3]) * dt) / (2 * R);
      if (D[o] > 1) { D[o] %= 1; D[o + 1] = Math.random(); D[o + 2] = Math.random(); }
      // From far out (0) to behind the player (1), spread sideways and up; each a little wavy.
      const a = R - D[o] * 2 * R, s = (D[o + 1] - 0.5) * 24, y = (D[o + 2] - 0.5) * 14 + 0.5 * Math.sin(D[o] * 9 + i), l = (1.1 + 1.6 * D[o + 3]) * (0.5 + w), x = nx * a - nz * s, z = nz * a + nx * s;
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + nx * l, y + 0.08, z + nz * l);
    }
    p.needsUpdate = true;
  }
}
