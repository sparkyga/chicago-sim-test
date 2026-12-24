import { EVERY, GLOVE, type Spot, type Way } from '../baseball/catch';
import { STEP, step, type Ball, type Surroundings } from '../baseball/flight';

/** Work done in slices while somebody plays. A whole flight through the ballpark and the street would hold up the picture, on a phone for a tenth of a second. */
export type Sliced<T> = Generator<void, T, void>;
/** All of it at once, for whoever has the time. */
export function through<T>(work: Sliced<T>): T { for (;;) { const r = work.next(); if (r.done) return r.value; } }

/** What `follow` in ../baseball/catch.ts does, to the last digit. It pauses after a second of flight, or when `tired` says so. */
export function* following(b: Ball, s: Surroundings, ground: (x: number, z: number) => number, seconds: number, stop: (q: Ball) => boolean, tired: () => boolean): Sliced<Way> {
  const q = { ...b }, t0 = b.t, most = Math.ceil(seconds / EVERY) + 2, w: Way = { pts: new Float32Array(most * 4), n: 0, down: null, hands: [], end: { x: b.x, y: b.y, z: b.z, t: 0, up: 0, hops: 0 } };
  const spot = (): Spot => ({ x: q.x, y: q.y, z: q.z, t: q.t - t0, up: q.y - ground(q.x, q.z), hops: q.hits - b.hits });
  const put = () => { w.pts.set([q.x, q.y, q.z, q.y - ground(q.x, q.z)], w.n++ * 4); };
  put();
  const per = Math.round(EVERY / STEP);
  let above = q.y - ground(q.x, q.z), since = 0;
  for (let i = 1; i <= seconds / STEP && q.state !== 'rest' && !stop(q); i++) {
    const vy = q.vy;
    step(q, s);
    if (!w.down && q.hits > b.hits) w.down = spot();
    if (i % 4 === 0 || q.vy < 0) { const up = q.y - ground(q.x, q.z); if (vy < 0 && above > GLOVE && up <= GLOVE) w.hands.push(spot()); above = up; }
    if (i % per === 0) put();
    if (++since >= 240 || (i % 4 === 0 && tired())) { since = 0; yield; }
  }
  w.end = spot();
  return w;
}
