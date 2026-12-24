/** Throwing bags at a board. No graphics here, so it can be played by tests.
 *  Frame in metres: u toward the target board, 0 at its front edge; w to the right; y up from the grass.
 *
 *  A throw is made by the place where the bag comes down (`throwTo`): what the player sees as a ring. There are two of them. A slide comes in low, lands on the
 *  lower half of the board and slides into the hole, unless something lies in front. An airmail comes from high up and drops in. */

export const BOARD = { len: 1.2, half: 0.305, low: 0.09, high: 0.3, hole: 0.975, hr: 0.076 };
/** Front edge to front edge, 27 feet. */
export const APART = 8.23;
export const STEP = 1 / 240;
const BAG = 0.074;
const G = 9.81, TILT = Math.atan((BOARD.high - BOARD.low) / BOARD.len), CT = Math.cos(TILT), ST = Math.sin(TILT);
/** How much of the landing goes into friction; the friction of cloth on painted wood, which the weather changes, and on the ground around it; how fast a bag sinks into the hole,
 *  and how much speed keeps it from that. */
export const K = { land: 0.62, slide: 0.33, turf: 0.85, sink: 1.0, catch: 0.26 };
/** Sunk this deep, a bag no longer slides out over the rim. Before that it does if it is quick. */
const CAUGHT = 0.045;

export type Where = 'hand' | 'air' | 'board' | 'grass' | 'in' | 'still';
export interface Bag { u: number; w: number; y: number; vu: number; vw: number; vy: number; /** Turn about the upright axis. */ a: number; va: number; at: Where; mine: boolean; /** Sunk into the hole so far, metres. */ drop: number; /** Counts: lies on the board. */ on: boolean; dirty: boolean }
export type Heard = (what: 'wood' | 'grass' | 'hole' | 'push', force: number, b: Bag) => void;

export const bag = (mine: boolean): Bag => ({ u: 0, w: 0, y: 0, vu: 0, vw: 0, vy: 0, a: 0, va: 0, at: 'hand', mine, drop: 0, on: false, dirty: false });
/** Height of the board above the grass. */
export const deck = (u: number) => BOARD.low + ((BOARD.high - BOARD.low) * u) / BOARD.len;
const over = (b: Bag) => b.u > -0.01 && b.u < BOARD.len && Math.abs(b.w) < BOARD.half;

/** One step of STEP seconds for all bags. `wind` is along u and w in metres per second. */
export function step(bags: Bag[], wind: [number, number], heard?: Heard) {
  const dt = STEP;
  for (const b of bags) {
    if (b.at === 'hand' || b.at === 'in' || b.at === 'still') continue;
    if (b.at === 'air') {
      const ru = b.vu - wind[0], rw = b.vw - wind[1], k = 0.004 * Math.hypot(ru, rw, b.vy) * dt;
      b.vu -= ru * k; b.vw -= rw * k; b.vy -= (G + b.vy * k) * dt;
      const u0 = b.u;
      b.u += b.vu * dt; b.w += b.vw * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (over(b) && b.y <= deck(b.u) + b.drop) {
        if (u0 < 0 && b.y < deck(0) - 0.03) { b.u = -BAG; b.vu = b.vw = 0; b.at = 'grass'; heard?.('wood', 2, b); continue; } // into the front edge
        if (Math.hypot(b.u - BOARD.hole, b.w) < BOARD.hr * 0.9) { b.at = 'board'; b.drop = CAUGHT + 0.005; b.vu *= 0.2; b.vw *= 0.2; heard?.('wood', -b.vy, b); continue; }
        // The board leans back: the blow into it takes a share of the speed along it.
        const into = -(b.vy * CT - b.vu * ST), along = b.vu * CT + b.vy * ST, v = Math.hypot(along, b.vw), keep = v > 0.01 ? Math.max(0, v - K.land * into) / v : 0;
        b.vu = along * keep; b.vw *= keep; b.vy = 0; b.va *= 0.25; b.y = deck(b.u); b.at = 'board'; b.on = true;
        heard?.('wood', into, b);
        // Bags already lying there get a shove.
        for (const o of bags) if (o !== b && o.on && o.at !== 'in') { const d = Math.hypot(o.u - b.u, o.w - b.w); if (d < BAG * 1.7) { o.vu += b.vu * 0.45; o.vw += b.vw * 0.45; b.vu *= 0.6; b.vw *= 0.6; if (o.at === 'still') o.at = 'board'; heard?.('push', v, o); } }
      } else if (b.y <= 0.012) {
        heard?.('grass', -b.vy, b);
        b.y = 0.012; b.vy = 0; b.vu *= 0.3; b.vw *= 0.3; b.va *= 0.2; b.at = 'grass'; b.on = false; b.dirty = true;
      }
    } else if (b.at === 'grass') {
      const v = Math.hypot(b.vu, b.vw), cut = K.turf * G * dt;
      if (v <= cut) { b.vu = b.vw = b.va = 0; b.at = 'still'; } else { b.vu -= (b.vu / v) * cut; b.vw -= (b.vw / v) * cut; }
      b.u += b.vu * dt; b.w += b.vw * dt; b.a += b.va * dt;
      if (b.u > -BAG && b.u < BOARD.len + BAG && Math.abs(b.w) < BOARD.half + BAG && b.y < 0.05) { const f = b.u + BAG, s = BOARD.half + BAG - Math.abs(b.w); if (f < s) { b.u = -BAG; b.vu = Math.min(0, b.vu); } else { b.w = Math.sign(b.w) * (BOARD.half + BAG); b.vw = 0; } }
    } else { // sliding on the board
      const v = Math.hypot(b.vu, b.vw), cut = K.slide * G * CT * dt, up = G * ST * dt;
      if (v <= cut + 0.004) { b.vu = b.vw = 0; } else { b.vu -= (b.vu / v) * cut; b.vw -= (b.vw / v) * cut; if (b.vu > 0) b.vu = Math.max(-0.02, b.vu - up); }
      b.u += b.vu * CT * dt; b.w += b.vw * dt; b.a += b.va * dt; b.va *= 1 - 5 * dt;
      let d = Math.hypot(b.u - BOARD.hole, b.w);
      if (b.drop > CAUGHT && d >= BOARD.hr * 0.95) { // hanging in the hole, the rim holds it
        const eu = (b.u - BOARD.hole) / d, ew = b.w / d, out = b.vu * eu + b.vw * ew;
        d = BOARD.hr * 0.95; b.u = BOARD.hole + eu * d; b.w = ew * d;
        if (out > 0) { b.vu -= eu * out; b.vw -= ew * out; }
      }
      if (d < BOARD.hr * 0.97) {
        // Over the hole it sinks.
        b.drop += Math.max(0.3, K.sink - v * K.catch) * dt * (1 - 0.3 * (d / BOARD.hr));
        if (b.drop > CAUGHT) { b.vu += (BOARD.hole - b.u) * 14 * dt - b.vu * 9 * dt; b.vw += -b.w * 14 * dt - b.vw * 9 * dt; }
      } else if (b.drop > 0) b.drop = Math.max(0, b.drop - dt * 0.5);
      if (b.drop > 0.2) { b.at = 'in'; b.on = false; b.vu = b.vw = 0; heard?.('hole', v, b); continue; }
      if (!over(b)) { b.at = 'air'; b.on = false; b.vy = 0; b.y = deck(Math.max(0, Math.min(BOARD.len, b.u))); continue; }
      b.y = deck(b.u);
      if (!b.vu && !b.vw && b.drop < 0.005) { b.va = 0; b.at = 'still'; }
    }
  }
  // Bags on the board push each other, but may lie a little on top of one another.
  for (let i = 0; i < bags.length; i++) for (let j = i + 1; j < bags.length; j++) {
    const p = bags[i], q = bags[j];
    if (!p.on || !q.on || p.at === 'air' || q.at === 'air' || (p.at === 'still' && q.at === 'still')) continue;
    let nu = q.u - p.u, nw = q.w - p.w;
    const d = Math.hypot(nu, nw), min = BAG * 1.55;
    if (d >= min || d < 1e-6) continue;
    nu /= d; nw /= d;
    const rel = (p.vu - q.vu) * nu + (p.vw - q.vw) * nw;
    if (rel > 0) { const k = rel * 0.56; p.vu -= nu * k; p.vw -= nw * k; q.vu += nu * k; q.vw += nw * k; if (rel > 0.4) heard?.('push', rel, q); }
    const m = Math.min(min - d, 0.5 * STEP) / 2;
    p.u -= nu * m; p.w -= nw * m; q.u += nu * m; q.w += nw * m;
    if (p.at === 'still' && rel > 0.02) p.at = 'board';
    if (q.at === 'still' && rel > 0.02) q.at = 'board';
  }
}

export const moving = (b: Bag) => b.at === 'air' || b.at === 'board' || b.at === 'grass';
/** Points for bags as they lie: three in the hole, one on the board. */
export const points = (bags: Bag[], mine: boolean) => bags.reduce((n, b) => n + (b.mine !== mine ? 0 : b.at === 'in' ? 3 : b.on ? 1 : 0), 0);

/** Run until everything lies still. */
export function settle(bags: Bag[], wind: [number, number], limit = 8, heard?: Heard) { let k = 0; while (bags.some(moving) && k * STEP < limit) { step(bags, wind, heard); k++; } return k * STEP; }


// ------------------------------------------------------------ two throws --
export type Shot = 'slide' | 'air';
/** The angle at which a bag leaves the hand. */
export const LOFT: Record<Shot, number> = { slide: (32 * Math.PI) / 180, air: (56 * Math.PI) / 180 };
/** The ring that runs while the button is held: it comes in from the grass, runs up the board, turns half a metre behind it and comes back. Seconds, metres, metres per second. */
export const RING = { t0: 0.3, from: -1.2, to: 1.7, v: 3.0, rest: 0.15 };
/** Where the ring is after holding for t seconds. */
export function ringAt(t: number) { const way = (RING.to - RING.from) / RING.v, k = t - RING.t0; return k <= 0 ? RING.from : k < way ? RING.from + k * RING.v : k < way + RING.rest ? RING.to : Math.max(RING.from, RING.to - (k - way - RING.rest) * RING.v); }
/** Where a bag leaves the hand: beside the throwing board, on its right side for one of the two and on its left for the other. */
export const HAND = (mine: boolean): [number, number, number] => [-(APART + 0.2), mine ? 1.055 : -0.585, 0.93];

/** Throw so that the bag comes down at u, w on the board, or beside it. */
export function throwTo(b: Bag, from: [number, number, number], u: number, w: number, shot: Shot) {
  const loft = LOFT[shot], dx = u - from[0], R = Math.hypot(dx, w - from[1]), h = from[2] - deck(Math.max(0, Math.min(BOARD.len, u))), v = 1.012 * Math.sqrt((G * R * R) / (2 * Math.cos(loft) ** 2 * (R * Math.tan(loft) + h))), dir = Math.atan2(w - from[1], dx), f = v * Math.cos(loft);
  [b.u, b.w, b.y] = from;
  b.vu = f * Math.cos(dir); b.vw = f * Math.sin(dir); b.vy = v * Math.sin(loft); b.va = 5; b.at = 'air'; b.on = b.dirty = false; b.drop = 0;
}

/** Friction of the board in some weather: rain brakes a bag, snow lets it run. `rough` boards are the same in any weather. */
export const slippery = (wet: number, snow: number, rough = false) => (rough ? 0.45 : 0.33 + 0.12 * Math.min(1, wet) * (1 - snow) - 0.11 * Math.min(1, snow));

/** Rows of a board from the left to the right, each with the lowest and the highest place that is good. */
export type Rows = readonly (readonly [w: number, from: number, to: number])[];
/** Where a shot goes in on an empty board, right now. This is the gold on the board, and it does not lie: every place in it has been tried. A little at a time, for whoever has to draw a picture meanwhile. */
export function* seek(shot: Shot, wind: [number, number] = [0, 0], fine = 0.02): Generator<undefined, Rows> {
  const rows: [number, number, number][] = [], F = HAND(true), b = bag(true), one = [b], good = (u: number, w: number) => { throwTo(b, F, u, w, shot); settle(one, wind, 5); return (b.at as Where) === 'in'; };
  // Find one place that is good, then go outward from it.
  const near = shot === 'air' ? 0.99 : 0.7, off = (shot === 'air' ? -0.053 : -0.024) * wind[1];
  let u0 = -1, w0 = 0;
  find: for (let k = 0; k < 40; k++) for (const w of [off + 0.03, off, off + 0.06]) { const u = near + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.03; yield; if (good(u, w)) { u0 = u; w0 = w; break find; } }
  if (u0 < 0) return rows;
  for (const s of [1, -1]) {
    let u = u0;
    for (let k = s > 0 ? 0 : 1; k < 14; k++) {
      const w = w0 + s * k * 0.0125;
      let hit = good(u, w); yield;
      for (let e = 1; e < 9 && !hit; e++) for (const d of [1, -1]) if (!hit && good(u + d * e * 0.02, w)) { u += d * e * 0.02; hit = true; }
      yield;
      if (!hit) break;
      // The ends of the good stretch, halved in until they are a few millimetres sharp.
      const end = (d: number) => { let a = u, c = u + d * fine; while (Math.abs(c - u) < 0.5 && good(c, w)) { a = c; c += d * fine; } for (let i = 0; i < 2; i++) { const m = (a + c) / 2; if (good(m, w)) a = m; else c = m; } return a; };
      const lo = end(-1); yield; const hi = end(1); yield;
      u = (lo + hi) / 2;
      if (s > 0) rows.push([w, lo, hi]); else rows.unshift([w, lo, hi]);
    }
  }
  return rows;
}
export function gold(shot: Shot, wind: [number, number] = [0, 0], fine = 0.02): Rows { const s = seek(shot, wind, fine); for (;;) { const r = s.next(); if (r.done) return r.value; } }
/** Is a place in the gold? */
export function inGold(rows: Rows, u: number, w: number) { for (let i = 0; i + 1 < rows.length; i++) { const [a, l0, h0] = rows[i], [b, l1, h1] = rows[i + 1]; if (w < a || w > b) continue; const k = (w - a) / (b - a || 1); return u >= l0 + (l1 - l0) * k && u <= h0 + (h1 - h0) * k; } return false; }

/** Where to aim so that a bag comes down at u, w in spite of the wind. */
export function against(u: number, w: number, shot: Shot, from: [number, number, number], wind: [number, number]): [number, number] {
  let U = u, V = w;
  const b = bag(true), one = [b];
  for (let i = 0; i < 4; i++) { throwTo(b, from, U, V, shot); let k = 0; while (b.at === 'air' && !(b.vy < 0 && b.y < deck(Math.max(0, Math.min(BOARD.len, b.u))) + 0.012) && k++ < 1200) step(one, wind); U += u - b.u; V += w - b.w; }
  return [U, V];
}

// ------------------------------------------------------- the others, and a train --
/** The nine regulars, weakest first: milliseconds at the button, centimetres to the side, and how often they think first. */
export const LADDER: [ms: number, cm: number, wise: number][] = [[85, 8, 0], [70, 6.8, 0], [60, 6, 0.2], [52, 5.4, 0.4], [44, 4.6, 0.7], [38, 4, 0.9], [33, 3.5, 1], [28, 3, 1], [24, 2.6, 1]];
/** What a thinking player does: push one's own bag that hangs at the hole in, go over somebody else's, slide otherwise. `at` is the middle of the gold for both shots. */
export function plan(bags: Bag[], mine: boolean, wise: boolean, at: Record<Shot, number> = { slide: 0.7, air: 1.0 }): [Shot, number] {
  const near = bags.filter((q) => q.on && q.at !== 'in' && Math.abs(q.w) < 0.12), hang = near.find((q) => q.u > 0.76 && q.u < 0.97), block = near.find((q) => q.u > 0.45 && q.u < 0.9 && q.mine !== mine);
  return !wise ? ['slide', at.slide] : hang?.mine === mine ? ['slide', at.slide + 0.04] : block || hang ? ['air', at.air] : ['slide', at.slide];
}
/** Bags that hang at the hole. */
export const hangs = (b: Bag) => b.on && b.at !== 'in' && b.u > 0.84 && b.u < 0.97 && Math.abs(b.w) < 0.1;
/** Something heavy passes and the boards tremble: whatever hangs at the hole creeps into it. Call it before `step`. */
export function shake(bags: Bag[]) { for (const b of bags) if (hangs(b) && b.at !== 'air') { b.at = 'board'; b.vu += (BOARD.hole - b.u) * 0.5 + 0.018; b.vw -= b.w * 0.5; } }
