import * as THREE from 'three';
import { audio } from '../../core/audio';
import { paint } from '../../game/art';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { Fleet, type Train } from './fleet';
import { BOGIE, closing, PITCH, type Pose } from './line';

/** Metres at which a train can still be heard, and the length of one rail. */
const HEAR = 170, RAIL = 11.9;

/** What trains do to the street under them: the rumble, wheels over rail joints, squealing curves, doors and chimes,
 *  and at night the headlight, a strip of light that sweeps along below, and now and then a blue spark. */
export class Presence {
  /** Light on the street below a passing train. Far away when there is none. */
  private room: Room = { x: 1e6, z: 1e6, a: 0, hx: 1, hz: 5.8, y0: 0, y1: 0, color: 0xffdfae, level: 0, keep: 1 };
  private arc: THREE.Sprite;
  private flash = 0; private nextArc = 3;
  private squeal = 0;
  /** Metres along each line of the spot closest to the player, searched afresh every second. */
  private ear: number[]; private look = 0;
  private open = new Map<number, number>();
  private lamp = false;
  private air = 0;

  constructor(private g: Game, private fleet: Fleet) {
    this.ear = fleet.lines.map(() => 0);
    g.rooms.add(this.room);
    const map = paint(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.16, '#e6f3ff'); r.addColorStop(0.42, '#6fb4ff66'); r.addColorStop(1, '#3f7dff00'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    this.arc = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    this.arc.visible = false;
    g.stage.scene.add(this.arc);
  }

  /** `open`: the player rides in the open air, where wheels and track are heard as from the street. 1 is all of the noise, less where something else is to be heard; 0 a closed car. */
  update(dt: number, on: { tr: Train; car: number } | null, open = 0) {
    const { g, fleet } = this, P = g.player, night = U.uNight.value; this.air = open;
    if ((this.look -= dt) <= 0) { this.look = 1; fleet.lines.forEach((l, i) => { this.ear[i] = l.nearest(P.x, P.z).s; }); }
    let sum = 0, fast = 0, best: Train | null = null, bd = 95, head: Train | null = null, hd = 170;
    this.squeal -= dt;
    for (const tr of fleet.list) {
      if (tr.near > HEAR + 20) continue;
      const l = tr.line, i = l.index, n = l.nearest(P.x, P.z, this.ear[i], 40), half = (tr.cars * PITCH) / 2;
      this.ear[i] = n.s;
      const y = l.at(n.s, A).y, gap = Math.max(0, tr.s - half - n.s, n.s - tr.s - half), d = Math.hypot(n.d, gap, y - P.y), near = Math.max(0, 1 - d / HEAR) ** 2, below = y > P.y + 2 && n.d < 14;
      const loud = near * Math.min(1, tr.v / 17) ** 0.8 * (below ? 1.35 : 1);
      sum += loud * loud; fast = Math.max(fast, tr.v * (loud > 0.02 ? 1 : 0));
      if (d < bd && tr !== on?.tr) { bd = d; best = tr; }
      l.at(Fleet.carAt(tr, 0) + 7.3, B);
      const h = Math.hypot(B.x - P.x, B.z - P.z);
      if (h < hd && tr.v > 0.3) { hd = h; head = tr; }
      if (dt > 0 && tr.rate > 0) this.clatter(tr, on, n.s, tr.v * dt, loud);
      if (this.squeal <= 0 && near > 0.1 && tr.v > 2.2) this.curve(tr, on?.tr === tr ? tr.s : Math.min(tr.s + half, Math.max(tr.s - half, n.s)), near);
      this.doors(tr, Math.max(0, 1 - d / 48) ** 1.4);
    }
    if (this.squeal <= 0) this.squeal = 0.3;
    if (this.open.size > 40) this.open.clear();
    if (on && open) { const k = Math.min(1, on.tr.v / 18); audio.loop('train', (0.03 + 0.15 * k) * open, 0.6 + on.tr.v / 24); audio.loop('wind', (0.02 + 0.09 * k * k) * open, 0.8 + 0.5 * k); audio.loop('hum', 0.012 * open, 1.6); } else if (on) { audio.loop('train', 0.05 + 0.13 * Math.min(1, on.tr.v / 18), 0.55 + on.tr.v / 24); audio.loop('motor', 0.05 * Math.min(1, on.tr.v / 7), 0.6 + on.tr.v / 8); } else audio.loop('train', Math.min(0.36, 0.34 * Math.sqrt(sum)), 0.5 + fast / 26);
    this.light(dt, on ? null : best, on ? null : head, night, bd);
  }

  /** Wheels over the joints: heard from the street as each bogie passes, and in the car as a steady double beat. */
  private clatter(tr: Train, on: { tr: Train; car: number } | null, ear: number, step: number, loud: number) {
    const beat = (level: number) => { const gap = 2 / Math.max(3, tr.v); for (const [k, at] of [[1, 0], [0.8, gap]]) { audio.hiss(230, 1.1, 0.34 * level * k, 0.07, at, 0.002); audio.hiss(1500, 1.6, 0.05 * level * k, 0.03, at, 0.001); } };
    if (on?.tr === tr) { const s = Fleet.carAt(tr, on.car); for (const b of [BOGIE, -BOGIE]) if (Math.floor((s + b) / RAIL) !== Math.floor((s + b - step) / RAIL)) beat(0.32 * Math.min(1, tr.v / 9) * (this.air || 1)); return; }
    if (on || loud < 0.12) return;
    for (let i = 0; i < tr.cars; i++) for (const b of [BOGIE, -BOGIE]) { const s = Fleet.carAt(tr, i) + b; if (s >= ear && s - step < ear) beat(loud * 0.75); }
  }

  /** Flanges sing in tight curves, brakes at the end of a stop. */
  private curve(tr: Train, s: number, near: number) {
    const l = tr.line, a = l.at(s - 9, A), ax = a.x, az = a.z, b = l.at(s, A), bx = b.x, bz = b.z, c = l.at(s + 9, A), bend = Math.abs(Math.atan2((c.x - bx) * (bz - az) - (c.z - bz) * (bx - ax), (bx - ax) * (c.x - bx) + (bz - az) * (c.z - bz))) / 9, n = l.next(tr.t), brake = n >= 0 && tr.halt < 0 && l.halts[n].s - tr.s < 14;
    if (bend > 1 / 190) for (let i = 0; i < 2; i++) audio.tone(2250 + Math.random() * 1100, 0.016 * near * Math.min(1.6, bend * 150), 0.32, 'sine', i * 0.13, 0.09, 2400 + Math.random() * 900);
    else if (brake) audio.hiss(2900 + Math.random() * 500, 9, 0.05 * near, 0.3, 0, 0.08);
  }

  /** Air for the doors, the closing chime, and the thump when they meet. */
  private doors(tr: Train, near: number) {
    const was = this.open.get(tr.key) ?? tr.open, left = tr.halt >= 0 ? closing(tr.line.halts[tr.halt], tr.t) : 99;
    let now = tr.open;
    if (was === 0 && now > 0) audio.hiss(1700, 0.7, 0.10 * near, 0.45, 0, 0.05);
    if (now === 1 && left < 2.3) { if (was <= 1) audio.play('chime', 0.6 * near); now = 2; } // 2: warned
    if (was > 0 && now === 0) { audio.hiss(1500, 0.7, 0.06 * near, 0.2); audio.play('bump', 0.12 * near); }
    if (was === 2 && now > 0 && now < 1) now = 2;
    this.open.set(tr.key, now);
  }

  private light(dt: number, best: Train | null, head: Train | null, night: number, d: number) {
    const { room: R } = this, dark = night > 0.25;
    R.x = 1e6; R.level = 0;
    if (dark && best) {
      const l = best.line, half = (best.cars * PITCH) / 2, e = this.ear[l.index], a = Math.max(best.s - half, e - 34), b = Math.min(best.s + half, e + 34);
      if (b - a > 1) {
        l.car((a + b) / 2, Q);
        R.x = Q.x; R.z = Q.z; R.a = Q.a; R.hx = (b - a) / 2; R.y1 = Q.y - 0.3; R.y0 = Q.y - 16;
        // Windows and gaps between cars go by.
        R.level = night * (0.40 + 0.14 * Math.sin(((best.s - e) * Math.PI * 2) / PITCH) * Math.min(1, best.v / 3));
        R.color = 0xffdfae;
      }
    }
    // Sparks where a shoe leaves the third rail. More of them in snow and rain.
    this.arc.visible = false;
    if (this.flash > 0) { this.flash -= dt; if (Math.sin(this.flash * 160) > -0.3) { this.arc.visible = true; if (R.level) { R.level = 1.1; R.color = 0x9fc8ff; } } } else if (dark && best && best.v > 4 && d < 90 && (this.nextArc -= dt) <= 0) {
      const wet = U.uWet.value > 0.3 || U.uSnow.value > 0.05, i = Math.floor(Math.random() * best.cars);
      this.nextArc = (wet ? 2 : 6) + Math.random() * (wet ? 4 : 14);
      best.line.car(Fleet.carAt(best, i) + (Math.random() < 0.5 ? BOGIE : -BOGIE), Q);
      const k = 1.32 * (best.line.index % 2 ? -1 : 1);
      this.arc.position.set(Q.x + Math.sin(Q.a) * k, Q.y + 0.12, Q.z + Math.cos(Q.a) * k);
      this.arc.scale.setScalar(1.5 + Math.random() * 1.4);
      this.flash = 0.09 + Math.random() * 0.16;
      audio.hiss(4300, 0.5, 0.07 * Math.max(0.1, 1 - d / 90), this.flash);
    }
    // The headlight, unless the player's own lamp is on.
    const p = U.uBeamP.value;
    if (this.lamp) { p.w = 0; this.lamp = false; }
    if (dark && head && p.w === 0) {
      head.line.car(Fleet.carAt(head, 0), Q);
      const c = Math.cos(Q.a), s = Math.sin(Q.a);
      p.set(Q.x + c * 7.6, Q.y + 1.5, Q.z - s * 7.6, 1.5); U.uBeamD.value.set(c * 0.985, -0.17, -s * 0.985, 0.84);
      this.lamp = true;
    }
  }
}

const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };
