// Made-up people who fish by the rules alone, without a map or a picture: three with different skill, and one who only hammers the button.
import { dice } from './boot.mjs';
import * as A from '../../src/landmarks/fishing/angler';
import * as K from '../../src/landmarks/fishing/kinds';
import * as O from '../../src/landmarks/fishing/odds';

export const DT = 1 / 60, DAY = { water: 'lake', month: 11.8, hour: 'day', gilded: false, rain: 0, snow: 0, cloud: 0.2, wind: 3, white: false };
export const mean = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** How well somebody knows what a follower likes, and how often they cast past a sign. */
export const KNOW = { 'only reels': [0, 0.3], newcomer: [0.35, 0.3], average: [0.7, 0.5], good: [0.95, 0.75] };
/** Works the lure in one of three ways. `react` seconds after the knock the button is down. */
export const worker = (rnd) => { const gauss = () => O.bell(rnd); let clock = 0, hold = true, react = 0.35 + 0.15 * gauss(); return (s, style, dt) => { clock -= dt; if (s.hit >= 0) hold = s.hit > react || hold; else if (style === 'steady' || s.t < s.at) hold = true; else if (clock <= 0) { hold = !hold; clock = style === 'stop' ? (hold ? 1 + 0.25 * gauss() : 0.7 + 0.2 * gauss()) : hold ? 0.2 + 0.05 * gauss() : 0.35 + 0.12 * gauss(); } return hold; }; };
export const HANDS = { masher: { see: 0.4, aim: 0.6, rhythm: [0.22, 0.05], react: [0.6, 0.3], away: 0.1 }, newcomer: { see: 0.5, aim: 0.35, rhythm: [0.8, 0.35], react: [0.7, 0.3], away: 0.15 }, average: { see: 0.35, aim: 0.22, rhythm: [0.85, 0.22], react: [0.5, 0.18], away: 0.07 }, good: { see: 0.25, aim: 0.12, rhythm: [0.8, 0.12], react: [0.38, 0.08], away: 0.02 } };
/** Watches the sounder: goes to the keenest fish that is near, taps in a rhythm, winds up when the jig is far below. */
export const jigger = (rnd, who) => { const B = HANDS[who], gauss = () => O.bell(rnd); let held = 0, down = 0, wait = 0, react = 0, target = null, look = 0, was = false; return (H, dt) => {
  if ((look -= dt) <= 0) { look = B.see; target = H.marks.slice().sort((a, b) => (b.m - Math.abs(b.d - H.y) * 0.25) - (a.m - Math.abs(a.d - H.y) * 0.25))[0] ?? null; }
  let press = false;
  if (H.bite) { react ||= Math.max(0.18, B.react[0] + B.react[1] * gauss()) + (rnd() < B.away ? 1.2 : 0); if (H.bite.t > react) { press = true; react = 0; } down = 0; } else {
    react = 0; wait -= dt; const goal = target ? target.d : 3.6, low = who === 'masher' || H.y > goal + B.aim * 0.5;
    if (H.y > goal + 1.2) down = 0.4; else if (down <= 0 && wait <= 0 && low) { press = true; wait = Math.max(0.2, B.rhythm[0] + B.rhythm[1] * gauss()); }
    if (down > 0) down -= dt;
  }
  if (was) press = false; // a finger has to come up first
  const hold = press || down > 0; if (down > 0 && held === 0) press = false; held = hold ? held + dt : 0; was = hold && press; return [hold, press, held]; }; };
export const FIGHT = { careless: { react: [0.8, 0.38], away: 0.1, early: 0.3, hi: 99, lo: 99, lag: 0.6, lapse: 0, nap: 0, lean: 0, leanLag: 9, jump: 0, sign: 0.12, seen: 0.03, idle: 3 }, average: { react: [0.62, 0.23], away: 0.13, early: 0.12, hi: 0.95, lo: 0.42, lag: 0.38, lapse: 0.17, nap: 0.9, lean: 0.55, leanLag: 0.8, jump: 0.6, sign: 0.45, seen: 0.1, idle: 2 }, good: { react: [0.42, 0.1], away: 0.05, early: 0.02, hi: 0.87, lo: 0.5, lag: 0.26, lapse: 0.05, nap: 0.7, lean: 0.9, leanLag: 0.45, jump: 0.94, sign: 0.75, seen: 0.25, idle: 1.5 } };
export const AS = { careless: ['newcomer', 'newcomer'], average: ['average', 'average'], good: ['good', 'good'] };
/** One player for so many seconds with bobber, lure or over a hole. `mash` hammers the button at that pace instead of playing. */
export function visit(who, way, env, seconds, seed, { brisk = false, mash = 0, rod = way === 'ice' ? 'ice' : 'spin' } = {}) {
  const rnd = dice(seed), B = FIGHT[who], r = K.rod(rod), past = { casts: 300, kinds: {} }, cast = { sign: 0 }, a = new A.Angler({ env: () => env, rod: () => r, past, rnd, reach: () => [2, 60], sign: () => cast.sign, seen: () => null, free: (d) => way !== 'ice' || d < 15, lure: () => way === 'lure', deep: way === 'ice' ? 4.6 : undefined, brisk: () => brisk });
  for (const q of K.KINDS) past.kinds[q.id] = 1;
  let hold = false, lean = 0, idle = 0, want = 0, react = 0, jab = 0, nap = 0, leap = 0, side = 0, seen = [], time = 0, work = null, style = 'steady', turn = 0;
  const got = [], out = { follows: 0, bites: 0, hooks: 0, xp: 0, last: 0, fight: 0, wait: 0 }, jig = jigger(rnd, AS[who][1]);
  while (time < seconds || (brisk && a.phase === 'fight')) {
    time += DT; if (a.phase !== 'fight') { seen = []; side = nap = leap = 0; if (a.phase !== 'round') lean = 0; }
    if (mash) hold = (time % mash) < mash / 2;
    else switch (a.phase) {
      case 'ready': cast.sign = 0; hold = (idle += DT) > B.idle; if (hold) want = 0.35 + 0.6 * rnd(); break;
      case 'load': idle = 0; if (a.power >= want || a.t > 1.4) { hold = false; cast.sign = rnd() < B.sign ? 1 : 0; work = worker(rnd); } break;
      case 'wait': if (a.biting) { react ||= Math.max(0.17, B.react[0] + B.react[1] * O.bell(rnd)) + (rnd() < B.away ? 0.9 : 0); hold = a.t - a.plan.at > react; } else { react = 0; hold = jab > 0; jab -= DT; } break;
      case 'swim': if (a.t < 2 * DT) style = a.swim.who && rnd() < KNOW[AS[who][0]][0] ? a.swim.who.taste : 'steady'; hold = work(a.swim, style, DT); break;
      case 'round': turn -= DT; if (turn <= 0) { lean = lean > 0 ? -1 : 1; turn = who === 'careless' ? 0.9 : who === 'average' ? 0.55 : 0.4; } hold = false; break;
      case 'jig': [hold] = jig(a.hole, DT); break;
      case 'fight': {
        out.fight += DT; react = 0; seen.push([a.tension, a.fish.dir, a.fish.move.name, a.limit]); const ago = (s) => seen[Math.max(0, seen.length - 1 - Math.round(s / DT))], n = ago(B.lag), m = ago(B.leanLag);
        if (B.hi > 9) hold = true; else if (nap <= 0) { leap = n[2] !== 'jump' ? 0 : leap || (rnd() < B.jump ? 1 : 2); if (leap === 1 || n[0] > n[3] - 1 + B.hi) hold = false; else if (n[0] < Math.min(B.lo, n[3] - 0.32)) hold = true; }
        if (nap > 0) nap -= DT; else if (rnd() < B.lapse * DT) nap = B.nap;
        if (B.lean && m[1] !== side) { side = m[1]; lean = rnd() < B.lean ? -side : 0; } if (B.lean && m[2] === 'sulk' && rnd() < B.lean * 0.1) lean = 1; break;
      }
      default: hold = a.phase === 'land' && a.t > (brisk ? 0.5 : 1.2) && Math.floor(a.t * 4) % 2 === 0;
    }
    a.step(DT, { hold, lean });
    for (const c of a.cues) { if (c === 'follow') out.follows++; if (c === 'bite' || c === 'knock') out.bites++; else if (c === 'hook') { out.hooks++; if (a.last) out.last++; } else if (c === 'nibble' && rnd() < B.early) jab = 0.1; else if (c === 'land') { got.push(a.got); out.xp += O.worth(a.got, false); } }
    a.cues.length = 0;
  }
  return { ...out, got, inches: got.filter((c) => c.kind).map((c) => c.len).sort((x, y) => y - x).slice(0, 5).reduce((q, v) => q + v, 0) };
}
export const WATERS = [['lake', 11.8, 'day'], ['harbor', 11.8, 'day'], ['harbor', 0.6, 'night'], ['lagoon', 3.6, 'dusk'], ['river', 6.6, 'day'], ['lake', 3.4, 'dawn'], ['harbor', 9.4, 'dusk'], ['pond', 6.6, 'day']], ICY = [['harbor', 11.8, 'day'], ['harbor', 0.5, 'day'], ['harbor', 1.2, 'night'], ['harbor', 11.7, 'dusk'], ['pond', 0.7, 'day']], at = ([water, month, hour], o = {}) => ({ ...DAY, water, month, hour, ...o });
/** XP an hour, over waters and seasons. */
export const hourly = (who, way, o) => { const l = way === 'ice' ? ICY : WATERS, n = 6; return mean(l.flatMap((e, i) => Array.from({ length: n }, (_, k) => visit(who, way, at(e, way === 'ice' ? { white: true } : {}), 1200, i * 97 + k * 13 + 5, o).xp * 3))); };
