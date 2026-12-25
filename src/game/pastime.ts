import { PLACES, type Place } from '../anim/fidgets';
import { C, isWater } from '../world/classes';
import { chicagoHour } from '../core/clock';
import type { Game } from './game';

/** What the player does who stands and has nothing to do: what fits the place, and nothing twice within two minutes. The engine in anim/mover.ts says when, here is only what. */
const AGAIN = 121, { hypot, sin, cos } = Math;
/** Different recordings and moves that look alike. */
const KIND: Record<string, string> = { 'idle:folded': 'folded', 'idle:hips': 'hips', 'idle:pockets': 'pockets', 'idle:deep': 'pockets', 'idle:chafe': 'idle:rub', 'idle:warm': 'idle:swing', 'here:track2': 'here:track' };

export class Pastime {
  /** Where somebody is, the nearest matter first. */
  readonly here: Place[] = [];
  /** What was done last, and when: seconds of the game. */
  readonly done = new Map<string, number>();
  private now = 0; private look = 0; private ran = -1e9;
  /** Set by those who know: is there a shop close by, and does one stand on a platform of the L? */
  shop: (x: number, z: number) => boolean = () => false; platform: (x: number, y: number, z: number) => boolean = () => false;

  constructor(private g: Game) {
    const M = g.avatar.mover;
    M['another'] = (from) => this.pick(from);
    // The engine remembers the last five kinds, and asks whether one of them is among those before arms are folded for longer. Here they are remembered by the clock.
    Object.assign(M, { lately: { includes: (k: string) => this.soon(k), shift: () => {}, push: (k: string) => { this.done.set(k, this.now); } } });
    g.each.push((dt) => {
      this.now += dt; if ((this.look -= dt) > 0) return; this.look = 0.5;
      const P = g.player; if (g.act || !g.garage.walking || P.swimming || hypot(P.vx, P.vz) > 0.2) return;
      this.where();
      if (M['work'] > 0.42 && this.now - this.ran > 45) { this.ran = this.now; M['next'] = Math.min(M['next'], 0.9); } // out of breath, one does not wait for it
    });
  }
  private soon(kind: string) { return this.now - (this.done.get(kind) ?? -1e9) < AGAIN; }

  /** Take in the place, twice a second while they stand there. */
  private where() {
    const { g, here } = this, P = g.player, W = g.world, c = g.stage.conditions, yaw = g.avatar.root.rotation.y - Math.PI / 2, fx = -sin(yaw), fz = -cos(yaw), h = chicagoHour(c.time), m = c.time.getUTCMonth(), out = W.ceiling(P.x, P.z, P.y + 1.8) > P.y + 25, F = g.avatar.mover.go.feel;
    here.length = 0;
    if (g.avatar.mover['work'] > 0.35) here.push('run');
    if (this.platform(P.x, P.y, P.z)) here.push('platform');
    else {
      const f = W.floor(P.x + fx * 1.6, P.z + fz * 1.6, P.y + 0.5), at = (d: number) => W.surface(P.x + fx * d, P.z + fz * d);
      if (P.y - f.y > 5) here.push('high');
      let wet = 0; for (const d of [7, 14, 26, 45]) if (isWater(at(d).cls)) wet++; if (wet > 1) here.push('water');
      if (!wet && this.shop(P.x, P.z)) { const x = P.x + fx * 1.5, z = P.z + fz * 1.5, r = W.collision.resolve(x, z, P.y, P.y + 1.7, 0.3, 0.35); if (hypot(r.x - x, r.z - z) > 0.05) here.push('shop'); }
    }
    if (!out) return;
    if (c.rain > 0.2) here.push('rain'); else if (F.cold > 0.5) here.push('cold'); else if (m > 4 && m < 9 && c.cloud < 0.6 && h > 11 && h < 18) here.push('hot');
    if (hypot(c.wind[0], c.wind[1]) > 8) here.push('wind');
    if ((h > 21.5 || h < 4.5) && c.cloud < 0.5) here.push('night');
    const cls = W.floor(P.x, P.z, P.y + 0.5).cls; if (here.includes('rain') || F.soft > 0.3) return;
    if (cls === C.LAWN || cls === C.GRASS || cls === C.MEADOW) here.push('green'); else if (!here.length) here.push('street');
  }

  /** One of what this place has, twice out of three, else one of what everybody does anywhere, as `from` says. Nothing at all rather than the same again. */
  private pick(from: string[]): string {
    const hips = this.g.avatar.mover['stance'] === 'idle_hips', free = (l: readonly string[]) => l.filter((n) => !this.soon(KIND[n] ?? n) && !(hips && n === 'scratch') /* from the hip to the head that recording throws the arm round the far side */), one = (l: string[]) => l[Math.floor(l.length * Math.random())];
    const own = this.here.map((p) => free(PLACES[p])).filter((l) => l.length), first = this.here[0] === 'run';
    const n = own.length && (first || Math.random() < 0.67) ? one(own[first ? 0 : Math.floor(own.length * Math.random())]) : one(free(from)) ?? one(own.flat());
    if (!n) return '';
    this.done.set(KIND[n] ?? n, this.now); return n;
  }
}
