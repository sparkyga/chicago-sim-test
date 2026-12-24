import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import { U } from '../render/materials';
import { C } from '../world/classes';
import type { Game } from './game';

const GREEN = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH, C.POND]);
const RINGS = [14, 32, 62, 104, 158, 226], AROUND = 12;
/** Churches that strike the hour: place on the map and the pitch of the bell. */
const BELLS: [x: number, z: number, hz: number, reach?: number][] = [[763, 849, 220], [-1192, -1763, 247], [-1008, 1558, 196], [-1085, 1964, 262], [730, -3547, 185, 400]];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** What the city sounds like where the player stands: lake, rain, wind, traffic, birds, crickets, bells.
 *  Everything stays below footsteps and vehicles. */
export class Ambience {
  private look = 0;
  /** Smoothed surroundings: nearness of the open lake, share of streets, expressway and green, all 0 to 1. */
  private now = { lake: 0, street: 0, fast: 0, green: 0 };
  private to = { lake: 0, street: 0, fast: 0, green: 0 };
  private hour = 12; private month = 6; private struck = -1; private at = 0;
  /** The hour without any spell, for the bells. */
  private true = 12;
  private bird = 4; private gull = 8; private horn = 200;
  private flash = 0;
  /** Where the next gull calls from, if one is about. Set by the animals. */
  caller: () => { x: number; z: number } | null = () => null;
  /** One of the bells strikes the hour, and it can be heard here. */
  onBell: (x: number, z: number) => void = () => {};
  /** 1: nothing is heard but the lake. For a moment that needs it; whoever sets it puts it back to 0. */
  hush = 0;
  /** Levels of the running loops, for tests. */
  readonly level: Record<string, number> = {};

  constructor(private g: Game) {}

  private loop(name: Parameters<typeof audio.loop>[0], v: number, pitch = 1) { if (name !== 'surf') v *= 1 - this.hush; this.level[name] = v; audio.loop(name, v, pitch); }

  update(dt: number) {
    if (!(dt > 0) || !audio.on) return;
    const { g, now, to } = this, P = g.player, q = g.stage.conditions, W = g.world;
    if ((this.look -= dt) <= 0) { this.look = 0.6; this.sense(P.x, P.z); }
    const k = 1 - Math.exp(-1.6 * dt);
    for (const n of Object.keys(now) as (keyof typeof now)[]) now[n] += (to[n] - now[n]) * k;

    const up = Math.max(0, P.y - W.surface(P.x, P.z).y), low = 1 / (1 + up / 45), room = g.inside, wind = Math.hypot(...q.wind);
    // Walls take the high notes first.
    const out = room ? 0.18 + 0.5 * Math.min(1, room.keep) : 1, dull = room ? 0.25 : 1, sun = g.stage.air.sunElevation, day = sun > 1, snow = 1 - 0.55 * q.snowCover;
    const waves = q.waves === undefined ? Math.min(1, 0.25 + wind * 0.09) : Math.min(1, 0.25 + q.waves * 0.17);
    const awake = this.hour > 6 && this.hour < 21 ? 1 : this.hour > 5 && this.hour < 24 ? 0.62 : 0.34;

    this.loop('surf', 0.24 * now.lake ** 2 * waves * low * out, 0.85 + 0.3 * waves * dull);
    this.loop('city', (0.10 + 0.55 * now.street + 1.5 * now.fast) * awake * snow * (1 / (1 + up / 140)) * out * 0.25, dull);
    this.loop('breeze', Math.min(0.4, (0.01 + wind * 0.008 + Math.min(0.16, up / 1200)) * (0.55 + 0.45 * U.uLeaf.value)) * out, (0.8 + Math.min(0.9, wind / 16)) * dull);
    this.loop('rain', room && room.keep < 0.3 ? 0.05 * q.rain : (g.stage.air.sheltered ? 0.10 : 0.16) * Math.sqrt(q.rain) * low, room ? 0.3 : 1);
    // In a patch of another season one hears what belongs there.
    const other = g.patch.on && g.patch.at(P.x, P.z) > 0.5 ? g.patch.on : null, warm = other ? other === 'summer' : this.month >= 6 && this.month <= 9, bugs = warm && (other || !q.rain) ? Math.max(now.green, other ? 0.6 : 0) * low * out : 0;
    this.loop('crickets', bugs * (sun < -2 ? 1 : 0) * 0.02);
    this.loop('cicadas', bugs * (day && sun < 38 && (other || this.month >= 7) ? 1 : 0) * 0.022);

    this.thunder();
    if ((room && room.keep < 0.9) || this.hush > 0.5) return;
    // Birds: most at dawn, fewer in rain, a handful in winter.
    if ((this.bird -= dt * (0.15 + now.green * 1.5) * (sun > -5 && sun < 9 && this.hour < 12 ? 2.4 : 1)) < 0) {
      this.bird = rnd(3.5, 11);
      if (sun > -5 && up < 60 && q.rain < 0.3) this.sing(U.uLeaf.value > 0.4, rnd(0.35, 1) * low);
    }
    if ((this.gull -= dt * now.lake * (day ? 1 : 0.12)) < 0) { this.gull = rnd(6, 26); this.cry(rnd(0.4, 1) * low); }
    if ((this.horn -= dt) < 0) { this.horn = rnd(260, 620); if (!day) this.farHorn(); }
    this.strike();
  }

  /** What lies around, from the map of surfaces. */
  private sense(x: number, z: number) {
    const t = this.g.stage.conditions.time, { lake, street, fast, green } = this.around(x, z);
    this.to = { lake, street, fast, green };
    this.hour = chicagoHour(t); this.true = this.g.truth === this.g.stage.conditions ? this.hour : chicagoHour(this.g.truth.time);
    this.month = t.getUTCMonth() + 1;
  }

  /** Nearness of the open lake and of the river, share of streets, expressway, green and parks, all 0 to 1. The lawns of houses are green but no park. */
  around(x: number, z: number) {
    const W = this.g.world;
    let lake = 1e9, river = 1e9, street = 0, fast = 0, green = 0, lawn = 0, w = 0;
    if (W.classAt(x, z) === C.LAKE && W.open(x, z) > 0.35) lake = 0;
    RINGS.forEach((r, j) => {
      for (let i = 0; i < AROUND; i++) {
        const a = ((i + j * 0.37) / AROUND) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, c = W.classAt(px, pz), v = 1 / (1 + r / 60);
        if (c === C.LAKE && r < lake && W.open(px, pz) > 0.35) lake = r;
        if (c === C.RIVER && r < river) river = r;
        w += v;
        if (c === C.STREET || c === C.PAINT_WHITE || c === C.PAINT_YELLOW) street += v; else if (c === C.HIGHWAY) fast += v; else if (GREEN.has(c)) { green += v; if (c === C.LAWN) lawn += v; }
      }
    });
    return { lake: Math.max(0, 1 - lake / 250), river: Math.max(0, 1 - river / 160), street: Math.min(1, (street / w) * 2.6), fast: Math.min(1, (fast / w) * 3), green: Math.min(1, (green / w) * 1.5), park: Math.min(1, ((green - lawn) / w) * 1.8) };
  }

  /** A few notes from somewhere nearby. */
  private sing(leaves: boolean, L: number) {
    const v = 0.05 * L, a = audio;
    a.pan = rnd(-0.8, 0.8);
    const kind = Math.random();
    if (!leaves && kind < 0.4) { const f = rnd(520, 600); for (let i = 0, n = 2 + Math.floor(rnd(0, 3)); i < n; i++) { a.tone(f, v * 0.5, 0.2, 'sawtooth', i * 0.42, 0.02, f * 0.84); a.hiss(1300, 1.5, v * 0.8, 0.2, i * 0.42, 0.02); } } // crow
    else if (kind < 0.25) { a.tone(3750, v * 0.7, 0.34, 'sine', 0, 0.03, 3700); a.tone(3260, v * 0.7, 0.42, 'sine', 0.42, 0.03, 3230); } // chickadee
    else if (kind < 0.5) { for (let i = 0; i < 2; i++) a.tone(3500, v * 0.7, 0.4, 'sine', i * 0.55, 0.04, 1900); for (let i = 0; i < 5; i++) a.tone(2150, v * 0.6, 0.11, 'sine', 1.2 + i * 0.17, 0.015, 2750); } // cardinal
    else if (kind < 0.75) for (let i = 0, n = 4 + Math.floor(rnd(0, 4)); i < n; i++) { const f = rnd(2000, 3000); a.tone(f, v * 0.6, 0.15, 'sine', i * 0.25, 0.025, f * (Math.random() < 0.5 ? 1.28 : 0.78)); } // robin
    else for (let i = 0, t = 0, n = 4 + Math.floor(rnd(0, 6)); i < n; i++, t += rnd(0.2, 0.44)) a.tone(rnd(3300, 3700), v * 0.5, 0.05, 'triangle', t, 0.008, rnd(4000, 4600)); // sparrow
    a.pan = 0;
  }

  private cry(L: number) {
    const at = this.caller(), P = this.g.player, dx = at ? at.x - P.x : 0, dz = at ? at.z - P.z : 0, d = Math.hypot(dx, dz) || 1, f = rnd(980, 1180), v = 0.03 * L * (at ? 0.45 + 12 / (d + 12) : 1);
    audio.pan = at ? 0.8 * (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d : rnd(-0.8, 0.8);
    for (let i = 0, t = 0, n = 2 + Math.floor(rnd(0, 5)); i < n; i++) { const d = i ? 0.2 : 0.42; audio.tone(f * 1.04, v, d, 'triangle', t, 0.04, f * 0.7); audio.tone(f * 2.08, v * 0.35, d * 0.8, 'sine', t, 0.04, f * 1.42); t += d + 0.12; }
    audio.pan = 0;
  }

  /** A freight train, miles away, at night. */
  private farHorn() {
    audio.pan = rnd(-0.6, 0.6);
    for (const [t, d] of [[0, 1.6], [2.1, 1.6], [4.2, 0.6], [5.1, 2.4]]) for (const f of [277, 330, 415]) audio.tone(f, 0.012, d, 'triangle', t, 0.18);
    audio.pan = 0;
  }

  private thunder() {
    const f = this.g.stage.air.flash;
    if (f > this.flash + 0.2) { const far = rnd(0, 1); audio.hiss(150 - 70 * far, 0.5, 0.75 - 0.5 * far, 2.6 + 2.4 * far, 0.5 + far * 5, 0.05 + 0.5 * far, 'lowpass', 45); }
    this.flash = f;
  }

  /** Bells on the hour, by the world's clock, from eight in the morning to nine at night. */
  private strike() {
    const h = Math.floor(this.true), t = this.g.truth.time.getTime(), ran = t - this.at;
    this.at = t;
    if (h === this.struck) return;
    const turned = this.struck >= 0 && ran >= 0 && ran < 90000;
    this.struck = h;
    if (!turned || h < 8 || h > 21) return;
    for (const [x, z, f, reach] of BELLS) {
      const L = audio.near(x, z, reach ?? 720) * 0.16; if (L > 0.002) this.onBell(x, z);
      if (L > 0.002) for (let i = 0; i < ((h + 11) % 12) + 1; i++) for (const [p, v, d] of [[0.5, 0.5, 3.4], [1, 1, 2.6], [1.19, 0.55, 1.9], [1.5, 0.3, 1.5], [2, 0.5, 1.2], [2.75, 0.2, 0.6]]) audio.tone(f * 2 * p, L * v, d, 'sine', i * 2.4, 0.006);
    }
  }
}
