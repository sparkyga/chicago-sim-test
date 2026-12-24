import { audio } from '../../../core/audio';
import { chicagoHour } from '../../../core/clock';
import type { Game } from '../../../game/game';
import { U } from '../../../render/materials';
import type { Mode, People, Person } from '../../../render/people';
import { BLOCKS } from '../outfield';
import { HOME, OX, OZ, type P2, type Tier } from '../plan';
import { anySeat } from '../seats';
import { visitor } from './team';

/** At most this many people in the seats. */
export const MOST = 40;
/** Place on a bleacher bench: metres along the front of the block, row from the front. */
export function bench(b: (typeof BLOCKS)[number], e: number, row: number): { x: number; y: number; z: number; yaw: number } {
  let i = 0, d = e;
  for (; i < b.inner.length - 2; i++) { const l = Math.hypot(b.inner[i + 1][0] - b.inner[i][0], b.inner[i + 1][1] - b.inner[i][1]); if (d <= l) break; d -= l; }
  const [p, q, r, s] = [b.inner[i], b.inner[i + 1], b.outer[i], b.outer[i + 1]], k = Math.min(1, d / Math.hypot(q[0] - p[0], q[1] - p[1])), f = (row + 0.68) / b.rows;
  const a: P2 = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], c: P2 = [r[0] + (s[0] - r[0]) * k, r[1] + (s[1] - r[1]) * k], x = a[0] + (c[0] - a[0]) * f, z = a[1] + (c[1] - a[1]) * f;
  return { x, y: b.y0 + row * b.rise, z, yaw: Math.atan2(x - HOME.x, z - HOME.z) };
}
export const frontOf = (b: (typeof BLOCKS)[number]) => b.inner.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - b.inner[i - 1][0], p[1] - b.inner[i - 1][1]) : 0), 0);
/** Is there a bench at this place along the front, clear of the aisles and passages? */
export const free = (b: (typeof BLOCKS)[number], e: number, row: number) => e > 0.4 && e < frontOf(b) - 0.4 && b.aisles.every((a) => Math.abs(a - e) > 0.95) && (b.slots ?? []).every((s) => row < s.row - 1 || Math.abs(s.e - e) > 1.9);

interface Fan { p: Person; /** Seconds until this one reacts, and until it sits down again. */ wait: number; up: number; as: Mode; /** Where it sits, and how far in front of that it stands. */ x: number; y: number; z: number; step: number }
/** Sitting on a seat, not in it. */
const SEAT = 0.055;
const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Quiet people in the seats, fewer in bad weather and late at night. They get up for a home run. */
export class Crowd {
  readonly fans: Fan[] = [];
  private clock = 0;
  private organ = 25;
  /** What is played on the organ between pitches, one phrase at a time. */
  private tune = 0;
  /** How exciting it is right now, 0 to 1: the murmur of the seats goes along. And how many more there are than these, as a share of a full house. */
  heat = 0; house = 0;
  /** Everybody has gone home, whatever the hour: somebody wants to be alone here. */
  away = false;
  constructor(private g: Game, private people: People) {}

  /** How many there should be now. */
  get size() {
    if (this.away) return 0;
    const c = this.g.stage.conditions, h = chicagoHour(c.time), late = h >= 9 && h < 22 ? 1 : h >= 22 ? 0.45 : h < 1 ? 0.2 : h < 7 ? 0 : 0.3;
    return Math.round((this.g.settings.life === 0 ? 0 : this.g.settings.life === 2 ? MOST : 30) * late * (c.rain > 0.05 ? 0.3 : 1) * (c.snow > 0.05 ? 0.25 : 1) * (U.uSnow.value > 0.4 ? 0.7 : 1));
  }

  private seat(s: { x: number; y: number; z: number; yaw: number }, far: number, rnd: () => number, cold: boolean) {
    // As much of a step forward as the tread allows.
    const step = [far, far * 0.6, far * 0.3].find((k) => Math.abs(this.g.world.floor(s.x - Math.sin(s.yaw) * k, s.z - Math.cos(s.yaw) * k, s.y + 0.3).y - s.y) < 0.12) ?? 0;
    this.fans.push({ p: this.people.add({ x: s.x, y: s.y + SEAT, z: s.z, yaw: s.yaw, mode: 'sit', scale: 0.94 + rnd() * 0.1, phase: rnd(), folk: visitor(rnd, cold) }), wait: 0, up: 0, as: 'cheer', x: s.x, y: s.y, z: s.z, step });
  }
  /** Up on their feet, or down again. */
  private stand(f: Fan, up: boolean) { const p = f.p, k = up ? f.step : 0; p.mode = up ? f.as : 'sit'; p.x = f.x - Math.sin(p.yaw) * k; p.z = f.z - Math.cos(p.yaw) * k; p.y = f.y + (up ? 0 : SEAT); }

  /** Fill the seats while nobody is looking. The same people sit there all day. */
  arrive() {
    this.leave();
    const rnd = dice(Math.floor(this.g.stage.conditions.time.getTime() / 864e5) * 97 + 13), cold = U.uSnow.value > 0.05 || U.uLeaf.value < 0.25, taken: P2[] = [[this.g.player.x, this.g.player.z]];
    for (let i = 0, n = this.size; i < n; i++) {
      let s = { x: 0, y: 0, z: 0, yaw: 0 }, step = 0.2;
      for (let k = 0; k < 40; k++) {
        const w = rnd();
        if (w < 0.36) { const b = BLOCKS[Math.floor(rnd() * BLOCKS.length)], row = Math.floor(rnd() * b.rows * 0.8), e = rnd() * frontOf(b); if (!free(b, e, row)) continue; s = bench(b, e, row); step = 0.33; } else {
          const id: Tier['id'] = w < 0.54 ? 'A' : w < 0.72 ? 'B' : w < 0.88 ? 'C' : 'D', q = anySeat(rnd, [id]);
          if ((q.k < 5 || q.k > 47) && rnd() < 0.7) continue;
          s = q; step = 0.2;
        }
        // Some come in twos, nobody sits on somebody else.
        if (taken.every(([x, z]) => Math.hypot(x - s.x, z - s.z) > 0.46)) break;
      }
      taken.push([s.x, s.z]);
      this.seat(s, step, rnd, cold);
      if (rnd() < 0.45 && this.fans.length < n) { // someone next to them, along the row
        const c = Math.cos(s.yaw), d = Math.sin(s.yaw), o = rnd() < 0.5 ? 0.5 : -0.5, x = s.x + c * o, z = s.z - d * o;
        if (taken.every(([a, b]) => Math.hypot(a - x, b - z) > 0.46) && this.g.world.floor(x, z, s.y + 0.6).y < s.y + 0.55 && Math.abs(this.g.world.floor(x, z, s.y + 0.1).y - s.y) < 0.12) { taken.push([x, z]); i++; this.seat({ x, y: s.y, z, yaw: s.yaw }, step, rnd, cold); }
      }
    }
  }
  leave() { for (const f of this.fans) this.people.remove(f.p); this.fans.length = 0; audio.loop('crowd', 0); }

  /** How loud everybody is together, 0 to 1. */
  get loud() { return Math.min(1, this.fans.length / 14 + this.house); }
  /** Not quite. */
  groan(level: number) { audio.play('aww', level * (0.6 + 0.4 * this.house) * this.loud); }

  /** They get up, each when they notice. `share` of them take part. */
  react(as: Mode, seconds: number, share = 1) { for (const f of this.fans) if (Math.random() < share) { f.wait = Math.random() * 0.7; f.up = seconds * (0.7 + 0.6 * Math.random()); f.as = as; } }
  /** Somebody waves or cheers on purpose: now and then those nearby answer. */
  answer(id: string, x: number, z: number) {
    if (!['wave', 'cheer', 'clap', 'fly', 'dance'].includes(id) || Math.random() < 0.25) return;
    const as: Mode = id === 'wave' ? 'wave' : id === 'clap' ? 'clap' : 'cheer', near = this.fans.filter((f) => Math.hypot(f.p.x - x, f.p.z - z) < 75).sort((a, b) => Math.hypot(a.p.x - x, a.p.z - z) - Math.hypot(b.p.x - x, b.p.z - z)).slice(0, 7);
    for (const f of near) if (Math.random() < 0.7) { f.wait = 0.4 + Math.random() * 1.2; f.up = 2 + Math.random() * 1.6; f.as = as; }
    if (near.length && as === 'cheer') audio.play('cheer', 0.25 * Math.min(1, near.length / 5));
  }

  /** `playing` while there is a round: then the organ has more to do, but only while no ball is on its way. */
  update(dt: number, playing: boolean, ball: boolean) {
    if (dt <= 0) return;
    for (const f of this.fans) {
      if (f.wait > 0) { f.wait -= dt; continue; }
      if (f.up > 0) this.stand(f, (f.up -= dt) > 0);
    }
    // They leave at closing time, and in the rain, but only those far from the player.
    if ((this.clock -= dt) <= 0) {
      this.clock = 4;
      const n = this.size, P = this.g.player; // they go one by one, out of sight
      for (let i = this.fans.length - 1; i >= 0 && this.fans.length > n; i--) { const f = this.fans[i]; if (Math.hypot(f.p.x - P.x, f.p.z - P.z) > 45) { this.people.remove(f.p); this.fans.splice(i, 1); } }
      if (this.fans.length < n - 3 && !ball) this.arrive(); // the rain is over, or somebody has switched on the daylight
    }
    const n = this.fans.length, P = this.g.player;
    let d = 1e9;
    for (const f of this.fans) d = Math.min(d, Math.hypot(f.p.x - P.x, f.p.z - P.z));
    const full = 0.13 * this.house, rise = 1 + 1.9 * this.heat;
    audio.loop('crowd', (n ? 0.035 * Math.min(1, n / 24) * Math.max(0.35, 1 - d / 90) : 0) * rise + full * rise * 0.8, 0.9 + 0.22 * this.heat);
    if (n > 5 && P.x > OX - 50 && P.x < OX + 99 && P.z > OZ - 96 && P.z < OZ + 64) audio.own(); // a ballpark has its organ: no other music in here while there are people
    if ((this.organ -= dt) <= 0 && !ball) { this.organ = (playing ? 26 : 70) + Math.random() * 40; if (n > 5) this.play(playing ? 0.5 : 0.3); }
  }

  /** Short phrases of our own on a ballpark organ. */
  play(level: number) {
    const P = PHRASES[this.tune++ % PHRASES.length];
    let t = 0;
    for (const [f, l] of P) { if (f) { audio.tone(f, 0.05 * level, l * 0.92, 'square', t, 0.012); audio.tone(f * 2, 0.035 * level, l * 0.9, 'sine', t, 0.012); audio.tone(f / 2, 0.05 * level, l * 0.95, 'triangle', t, 0.015); } t += l; }
  }
}
const [C, D, E, F, G, A, B, H] = [262, 294, 330, 349, 392, 440, 494, 523];
const PHRASES: [number, number][][] = [
  [[G, 0.16], [C, 0.16], [E, 0.16], [G, 0.3], [E, 0.16], [A, 0.34], [G, 0.5]],
  [[C, 0.22], [E, 0.22], [D, 0.22], [F, 0.22], [E, 0.22], [G, 0.22], [H, 0.55]],
  [[E, 0.14], [0, 0.06], [E, 0.14], [G, 0.2], [A, 0.2], [B, 0.2], [H, 0.24], [G, 0.5]],
  [[H, 0.18], [B, 0.18], [A, 0.18], [G, 0.36], [A, 0.18], [B, 0.18], [G, 0.5]],
];
