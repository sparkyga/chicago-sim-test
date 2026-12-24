import * as THREE from 'three';
import { audio } from '../core/audio';
import { U } from '../render/materials';
import { C } from '../world/classes';
import type { Game } from './game';

const ease = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (a: number) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

type Way = 'land' | 'water' | 'air';
/** Metres past the line at which people begin to turn around, and where nobody goes on. On the lake it begins at the buoys. */
export const TURN = 55, END = 90;
/** How fast a heading comes round on land, in radians a second. Long vehicles have no room for it: they back out. */
const LAND = { foot: 3.8, narrow: 2.4, wide: 1.5 };
const STREAKS = 46;

/** One of these when somebody goes past the line, and one more when they are turned around. */
const LINES = {
  land: ['The map ends about here. The city goes on, the drawing does not.', 'Past the barrier. There is another block of this, then you turn around.', 'This part opens in phase two. Phase one is running late.', 'Road closed, map closed. A little farther, if you like.'],
  back: ['Detour: back the way you came.', 'End of the detour. It was a loop.', 'Nothing farther out has a permit yet.'],
  water: ['Past the buoys. The current runs home from here.', 'Beyond the buoys the lake belongs to Michigan. The current agrees.'],
  air: ['Headwind. The map ends ahead, and the wind knows it.', 'Strong wind off the edge of the map. It will turn you around.'],
};

/** The edge of the map, for everybody who moves: a street that leads nowhere, wind in the air, a current on the lake.
 *  Runs after the player or the vehicle has moved, and only ever takes back a part of that step. Nothing stops dead. */
export class Edge {
  /** Metres past the line, negative inside. */
  d = -1e3;
  /** How hard the wind blows, 0 to 1. */
  wind = 0;
  private x = 0; private z = 0;
  /** The way out: x, z, the heading of the vehicle and metres past the line, every two metres from just inside it on. What lies behind is forgotten again on the way home. */
  private trail: [number, number, number, number][] = [];
  private said = 0;
  private turned = false;
  /** Which way round there was more room, 1 for left. After the turn one is led home along the trail until `free`, which any steering of one's own sets. */
  private side = 1; private free = false; private yaw = 0; private looked = 0;
  /** Has been told about R on this trip. */
  private told = false;
  private n = Math.floor(Math.random() * 12);
  /** Seconds of trying in vain to get anywhere out there. */
  private lost = 0; private lx = 0; private lz = 0; private bx = 0; private bz = 0;
  /** A bus on its way out backwards, the next beep, and seconds without getting anywhere. */
  private backing = false; private beep = 0; private jam = 0;
  private streaks: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
  private drops = new Float32Array(0);

  constructor(private g: Game) {}

  private say(t: string[]) { this.g.hud.say(t[this.n++ % t.length], 4.5); }

  update(dt: number) {
    const { g } = this, P = g.player, W = g.world, G = g.garage, v = G.riding ? G.current! : null;
    if (!(dt > 0)) return;
    const px = this.x, pz = this.z, dx = P.x - px, dz = P.z - pz;
    this.x = P.x; this.z = P.z;
    if (Math.hypot(dx, dz) > 12) { this.trail.length = 0; this.said = this.lost = 0; this.turned = this.backing = this.told = this.free = false; this.d = W.past(P.x, P.z)[0]; return; } // put somewhere else
    const [d, nx, nz] = W.past(P.x, P.z), way: Way = v && G.flying ? 'air' : v ? (v.def.kind === 'water' || ((v.def.kind === 'hover' || v.flight) && W.surface(P.x, P.z).water) ? 'water' : 'land') : P.swimming ? 'water' : 'land';
    this.d = d;
    if (d < -170) { this.said = 0; this.turned = this.told = false; }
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
  /** Bring the way one moves round toward a direction, by at most `most` radians, about face by way of `side`. View and vehicle turn together. */
  private steer(dx: number, dz: number, tx: number, tz: number, most: number, side = 0) {
    const { g } = this, v = g.garage.riding ? g.garage.current! : null, a = wrap(Math.atan2(-tx, -tz) - Math.atan2(-dx, -dz)), t = side && Math.abs(a) > 1.7 ? side * most : Math.max(-most, Math.min(most, a));
    if (!v?.flight) g.player.yaw += t; // the view of the seaplane follows by itself
    if (v) v.yaw += t; else { const c = Math.cos(t), s = Math.sin(t), P = g.player, x = P.vx; P.vx = x * c + P.vz * s; P.vz = P.vz * c - x * s; }
    return Math.abs(a);
  }

  // --------------------------------------------------------------- on land --
  private land(dt: number, d: number, nx: number, nz: number, dx: number, dz: number) {
    const { g } = this, P = g.player, G = g.garage, v = G.riding && G.current!.def.kind !== 'pack' ? G.current! : null, T = this.trail;
    if (this.backing && v) { this.back(dt); return; }
    if (d > 18 && !this.said) { this.said = 60; this.say(LINES.land); }
    // Someone who comes back along their own way takes it up again.
    const k = T.findIndex((q) => Math.hypot(q[0] - P.x, q[1] - P.z) < 2);
    if (k >= 0) T.length = k + 1; else {
      while (T.length > 1 && T[T.length - 1][3] > d + 2.5) T.pop();
      if ((P.grounded || v?.grounded) && !(T.length && T[T.length - 1][3] > d + 1)) T.push([P.x, P.z, v ? v.yaw : P.yaw, d]);
      if (T.length > 400) T.splice(1, 1);
    }
    // Trying to get somewhere, and going nowhere: wedged in behind the houses, or in a yard without a gate.
    if (Math.hypot(P.x - this.lx, P.z - this.lz) > 6) { this.lx = P.x; this.lz = P.z; this.lost = 0; }
    if (d > 9 && (Math.hypot(...g.input.move()) > 0.2 || P.autoRun)) this.lost += dt;
    const out = dx * nx + dz * nz, sp = Math.hypot(dx, dz) / dt, long = v && v.def.off.length > 4;
    if (this.turned) {
      this.looked = this.looked * Math.exp(-dt) + (v ? 0 : Math.abs(wrap(P.yaw - this.yaw)));
      if (d < 7 || this.looked > 0.5 || Math.abs(g.input.move()[1]) > 0.3) this.free = true;
    }
    if (d < TURN) {
      if (d < 7) this.turned = false;
      if (this.lost > 9 && this.turned && !this.free) { this.fetch(); return; } // on the way home, and wedged
      if (this.lost > 9 && !this.told) { this.told = true; g.hud.say(g.hud.how('R takes you back to this side of the road work', 'Menu, then Get unstuck, takes you back to this side')); }
      if (this.lost > 18) { this.fetch(); return; } // held up by something else, such as a car that waits for this one
      if (this.turned && !this.free && !long && sp > 0.3) this.homeward(dx, dz, nx, nz, (v ? 1.1 : 0.9) * dt);
      this.yaw = P.yaw;
      return;
    }
    this.hold(nx, nz, dx, dz, 1 - ease(TURN + 5, END, d));
    if (sp > 0.3) {
      if (!this.turned && out > 0) { this.turned = true; this.free = false; this.looked = 0; this.side = this.room(dx / (sp * dt), dz / (sp * dt)); this.say(LINES.back); }
      if (long) { if (out / dt > -0.9 * sp) { this.backing = T.length > 3; this.jam = 0; v!.speed *= Math.exp(-4 * dt); } } else {
        // A car brakes first and turns then, or it would swing across the sidewalk. Whoever strolls turns at a stroll.
        const rate = !v ? Math.max(1.2, Math.min(LAND.foot, sp / 2.3)) : v.def.r < 0.5 ? LAND.narrow : LAND.wide * Math.max(0.12, 1 - Math.max(0, Math.abs(v.speed) - 5.5) / 5);
        this.homeward(dx, dz, nx, nz, rate * (0.25 + 0.75 * ease(TURN - 6, TURN + 14, d)) * dt);
        if (v) v.speed -= Math.sign(v.speed) * Math.max(0, Math.abs(v.speed) - 4.5) * (1 - Math.exp(-(v.def.r < 0.5 ? 2.4 : 3.4) * dt));
      }
    }
    this.yaw = P.yaw;
    if (this.lost > 7) this.fetch();
  }

  /** Turn toward home by at most `most` radians: back along the trail, and in something wide a lane to the side of it, as traffic does. */
  private homeward(dx: number, dz: number, nx: number, nz: number, most: number) {
    const { g } = this, P = g.player, T = this.trail, v = g.garage.riding ? g.garage.current! : null, d = this.d;
    let k = T.length - 1;
    while (k > 0 && (T[k][3] > d - 3 || Math.hypot(T[k][0] - P.x, T[k][1] - P.z) < 9)) k--;
    let hx = -nx, hz = -nz;
    if (k >= 0 && T.length > 1) {
      const a = T[k], b = T[Math.min(T.length - 1, k + 1)], c = b === a ? T[k - 1] : a, l = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, w = v ? (v.def.r < 0.5 ? 2.2 : 6) * this.side : 0;
      const x = a[0] + ((b[1] - c[1]) / l) * w - P.x, z = a[1] - ((b[0] - c[0]) / l) * w - P.z;
      if (x * nx + z * nz < -1) { hx = x; hz = z; }
    }
    this.steer(dx, dz, hx, hz, most, this.side);
  }
  /** Is there more room to the left, 1, or to the right, -1, of someone who moves this way? */
  private room(fx: number, fz: number): number {
    const { g } = this, W = g.world, P = g.player, see = (s: number) => {
      let r = 1.5, road = 0;
      for (; r < 10; r += 1) { const x = P.x + fz * s * r + fx * 2, z = P.z - fx * s * r + fz * 2, q = W.surface(x, z); if (q.water || Math.abs(q.y - P.y) > 0.8 || W.collision.blocked(x, z, P.y + 0.4, P.y + 1.4)) break; if (q.cls === C.STREET || q.cls === C.HIGHWAY || q.cls === C.ALLEY || q.cls === C.PARKING) road++; }
      return Math.min(r, 7.5) + road * 0.5;
    }, l = see(1), r = see(-1);
    return r > l + 0.9 ? -1 : 1;
  }

  /** Too long to turn in a street: out again backwards, along the way it came, with the beeping that goes with it. */
  private back(dt: number) {
    const { g } = this, P = g.player, v = g.garage.current!, T = this.trail;
    let go = 7 * dt, x = P.x, z = P.z;
    if ((this.beep -= dt) < 0) { this.beep = 0.9; audio.tone(1180, 0.16, 0.42, 'square'); }
    // Somebody stands behind it, and has all day. So does the bus: somebody else sees to it.
    this.jam = Math.hypot(P.x - this.bx, P.z - this.bz) < 1.2 * dt ? this.jam + dt : Math.max(0, this.jam - 2 * dt);
    this.bx = P.x; this.bz = P.z;
    if (this.jam > 2.5) { this.backing = false; this.fetch(); return; }
    while (T.length && go > 0) {
      const [u, w, yaw] = T[T.length - 1], l = Math.hypot(u - x, w - z), t = l > go ? go / l : 1;
      x += (u - x) * t; z += (w - z) * t;
      const turn = wrap(yaw - v.yaw) * t;
      v.yaw += turn; P.yaw += turn;
      go -= l;
      if (t === 1) T.pop();
    }
    v.speed = -5; v.vx = v.vz = 0; v.led();
    this.to(x, z);
    if (!T.length || this.d < 4) { this.backing = false; v.speed = 0; }
  }

  /** Home by magic, when there is no other way: a moment of darkness, then the nearest open ground on this side, vehicle and all. */
  private fetch() {
    const { g } = this, P = g.player, T = this.trail, v = g.garage.riding && g.garage.current!.def.kind !== 'pack' ? g.garage.current! : null, h = T.find((q) => g.world.inPlay(q[0], q[1])) ?? g.world.clampToPlay(P.x, P.z), [, nx, nz] = g.world.past(P.x, P.z);
    this.lost = this.jam = 0; this.backing = false; this.trail.length = 0;
    g.goTo(h[0], h[1], { yaw: Math.atan2(nx, nz), ride: v?.def.id });
    g.hud.say(v ? `Somebody from the city brought you back, ${v.def.name.toLowerCase()} and all` : 'Somebody from the city walked you back', 4);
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
    const sp = Math.hypot(dx, dz) / dt, out = (dx * nx + dz * nz) / dt, push = ease(-150, 60, d), v = this.g.garage.current;
    if ((d > -110 || v?.edge) && out > 4 && !this.said) { this.said = 60; this.say(LINES.air); }
    this.trail.length = 0;
    this.hold(nx, nz, dx, dz, 1 - push);
    this.carry(nx, nz, (6 * ease(-40, 60, d) ** 2 + 14 * ease(50, 95, d)) * dt);
    if (out > 1.5 && out > 0.05 * sp && !v?.flight && !v?.edge) { // one that already turns by itself only gets the wind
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
    const R = 17;
    if (!L) {
      // Each streak is a ribbon of three cross-sections, solid in the middle and nothing at its ends.
      const q = new THREE.BufferGeometry(), idx: number[] = [], col = new Float32Array(STREAKS * 24).fill(1);
      for (let i = 0; i < STREAKS; i++) { const k = i * 6; idx.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 5, k + 2, k + 5, k + 4); for (const e of [0, 1, 4, 5]) col[(k + e) * 4 + 3] = 0; }
      q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STREAKS * 18), 3).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('color', new THREE.BufferAttribute(col, 4)); q.setIndex(idx);
      this.drops = new Float32Array(STREAKS * 4).map(() => Math.random());
      this.streaks = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      this.streaks.frustumCulled = false;
      this.g.stage.scene.add(this.streaks);
      return;
    }
    L.visible = true;
    L.material.opacity = Math.min(0.62, 0.06 + 0.95 * w) * (1 - 0.55 * U.uNight.value);
    L.position.copy(c);
    const p = L.geometry.getAttribute('position') as THREE.BufferAttribute, D = this.drops, v = 20 + 30 * w;
    for (let i = 0; i < STREAKS; i++) {
      const o = i * 4;
      D[o] += (v * (0.8 + 0.4 * D[o + 3]) * dt) / (2 * R);
      if (D[o] > 1) { D[o] %= 1; D[o + 1] = Math.random(); D[o + 2] = Math.random(); }
      // From far out (0) to behind the player (1), spread sideways and up, each a little wavy, and only the first few in a light wind.
      const on = i < STREAKS * (0.25 + 1.6 * w) ? 1 : 0, a = R - D[o] * 2 * R, y = (D[o + 2] - 0.5) * 17, s = (D[o + 1] - 0.5) * 30, l = (2 + 3.4 * D[o + 3]) * (0.55 + w);
      const near = Math.hypot(s, y) < 1.6 ? 0 : 1, wide = 0.011 * (0.7 + D[o + 3]) * Math.max(1, Math.hypot(a, s, y) * 0.22) * on * near;
      for (let e = 0; e < 3; e++) {
        const f = a + (e - 1) * l * 0.5, h = y + 0.3 * Math.sin((D[o] * 7 + i) + e * 0.5), x = nx * f - nz * s, z = nz * f + nx * s;
        // The width runs across the streak and across the line of sight.
        let ux = nz * h, uy = nx * z - nz * x, uz = -nx * h; const m = (wide * (e === 1 ? 1 : 0.4)) / (Math.hypot(ux, uy, uz) || 1); ux *= m; uy *= m; uz *= m;
        p.setXYZ(i * 6 + e * 2, x + ux, h + uy, z + uz); p.setXYZ(i * 6 + e * 2 + 1, x - ux, h - uy, z - uz);
      }
    }
    p.needsUpdate = true;
  }
}
