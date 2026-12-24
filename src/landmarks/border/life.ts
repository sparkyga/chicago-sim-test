import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import type { Mode, Person } from '../../render/people';
import { WEAR } from '../../render/people';
import { C } from '../../world/classes';
import { OUT, point, type Opening } from './line';

/** Somebody of the crew. `night` is for those who stay after dark. */
export interface Hand { p: Person; night: boolean }

/** Whoever carries a sign that says WAVE BACK should mean it: the two nearest answer, one after the other, and go on with what they did. */
export class Waves {
  private list: { p: Person; mode: Mode; yaw: number; t: number }[] = [];
  constructor(private g: Game, private crew: Hand[]) {
    g.onEmote.push((id) => {
      const P = g.player, far = (p: Person) => Math.hypot(p.x - P.x, p.z - P.z);
      if (id === 'wave') this.crew.filter(({ p }) => !p.hidden && !['sit', 'crouch', 'wave'].includes(p.mode) && far(p) < 17).sort((a, b) => far(a.p) - far(b.p)).slice(0, 2).forEach(({ p }, i) => this.list.push({ p, mode: p.mode, yaw: p.yaw, t: -0.5 - i * 0.7 }));
    });
  }
  update(dt: number) {
    for (const w of this.list) {
      const before = w.t;
      w.t += dt;
      if (before < 0 && w.t >= 0) { w.p.mode = 'wave'; w.p.yaw = Math.atan2(w.p.x - this.g.player.x, w.p.z - this.g.player.z); }
      if (w.t > 2.4) { w.p.mode = w.mode; w.p.yaw = w.yaw; }
    }
    this.list = this.list.filter((w) => w.t <= 2.4);
  }
}

/** What one hears of the works on a working day: now and then a jackhammer, steel on steel, something that reverses. Most of the time nothing. */
export class Racket {
  private wait = 3;
  constructor(private g: Game, private openings: Opening[]) {}
  update(dt: number) {
    if (!(dt > 0) || !audio.on || (this.wait -= dt) > 0) return;
    const { g } = this, P = g.player, H = chicagoHour(g.stage.conditions.time), day = H > 7 && H < 18, range = 95, rnd = Math.random;
    this.wait = 1.5;
    if (g.inside) return;
    let best: Opening | null = null, bd = range;
    for (const o of this.openings) { if (!o.plan || o.way === 'alley') continue; const d = Math.hypot(o.x + o.side.nx * 9 - P.x, o.z + o.side.nz * 9 - P.z); if (d < bd) { bd = d; best = o; } }
    if (!best) return;
    const n = best.plan!.name, L = audio.near(best.x + best.side.nx * 9, best.z + best.side.nz * 9, range), clang = (at: number, l: number) => { audio.tone(1240 + rnd() * 500, 0.05 * l, 0.35, 'triangle', at); audio.tone(2900 + rnd() * 600, 0.02 * l, 0.22, 'sine', at); audio.hiss(2400, 1.2, 0.05 * l, 0.03, at); };
    this.wait = 4 + rnd() * 9;
    if (n === 'gate:Marine Dr') { for (let i = 0; i < 3; i++) audio.tone(2050 + i * 40, 0.022 * L, 0.5, 'sine', i * (0.35 + rnd() * 0.3)); return; } // the halyard against the mast
    if (n === 'gate:Clarendon Ave') { this.wait += 6; audio.tone(610, 0.045 * L, 0.2, 'sine', 0, 0.03, 980); audio.tone(980, 0.04 * L, 0.24, 'sine', 0.24, 0.02, 560); return; } // it squeaks
    if (!day || /party|market|chalk|film|velvet|tree|salt/.test(n)) return;
    const what = rnd();
    if (what < 0.42) { const m = 14 + Math.floor(rnd() * 16); for (let i = 0; i < m; i++) { const at = i * 0.062 + rnd() * 0.004; audio.tone(88, 0.06 * L, 0.045, 'square', at, 0.002, 58); audio.hiss(1500, 0.7, 0.07 * L, 0.035, at, 0.002); } } else if (what < 0.78) for (let i = 0; i < 2 + rnd() * 3; i++) clang(i * (0.42 + rnd() * 0.16), L); else for (let i = 0; i < 5; i++) audio.tone(1080, 0.022 * L, 0.3, 'square', i * 0.85, 0.01);
  }
}

/** Two of them will talk: one who holds a sign where the Gold Coast ends, and the driver of the 80. */
export function talk(g: Game, openings: Opening[]) {
  const W = g.world, vest = { skin: 0x9a6038, hair: 0x2a2220, top: 0x55606a, low: 0x33373b, accent: 0xe8641f, wear: WEAR.vest | WEAR.cap }, on = (name: string, k: 'w' | 'n' | 's') => openings.find((o) => o.name === name && (k === 'w' ? o.side.nx < -0.9 : k === 'n' ? o.side.nz < -0.9 : o.side.nz > 0.9));
  const a = on('Michigan Ave', 's'), b = on('Irving Park Rd', 'w');
  if (a) {
    // On the sidewalk beside the lanes, a little on this side of the fence.
    let s = a.s1 + 2.4;
    for (let k = 0; k < 24; k++) { const q = a.s1 + 1.2 + k * 0.3; if (W.classAt(...point(a.side, q, OUT - 3.4)) === C.SIDEWALK) { s = q + 1.6; break; } }
    const [x, z] = point(a.side, s, OUT - 3.4);
    g.locals.add({ id: 'edge-flagger', name: 'Roz', job: 'flagger', x, z, yaw: Math.atan2(a.side.nx, a.side.nz), mode: 'lean', folk: vest, lines: [
      'Go on through if you like. You will be back in a minute. Everybody is.', 'My sign says SLOW on both sides. Saves turning it.', 'That is downtown back there. Looking is free, on weekdays too.', () => (g.stage.conditions.snow > 0.2 ? 'Snow. It hides the work nicely.' : g.stage.conditions.rain > 0.2 ? 'Rain is good for the cones.' : 'Out on the lake they use buoys for this. Fancy.'),
    ] });
  }
  if (b) {
    const [x, z] = point(b.side, (b.s0 + b.s1) / 2 - 0.4, OUT - 1.9);
    g.locals.add({ id: 'edge-driver', name: 'Lou', job: 'bus driver', x, z, yaw: Math.atan2(b.side.nx, b.side.nz), mode: 'stand', folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x33475b, low: 0x26282b, accent: 0x2f64a6, wear: WEAR.cap }, lines: [
      'That is my bus. Route 80. It is on time, just not on the street.', 'I felt a bump, and then I felt a lot of them.', 'Two people are still waiting at the stop. I have not told them.', () => (chicagoHour(g.stage.conditions.time) > 18 ? 'The lights still work down there. It is rather cozy.' : 'They asked for my location. I said lower.'),
    ] });
  }
}
