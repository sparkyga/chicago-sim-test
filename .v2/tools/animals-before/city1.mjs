import { bird, critter, flight, BUILDS } from './v1.mjs';
import { sheet, steps } from '../../../tests/sim/strips.mjs';
const out = process.argv[2], act = (a, pace = 0, more = {}) => (t, b) => { b.act = a; b.pace = pace; Object.assign(b, more); }, mood = (a, pace = 0) => (t, c) => { c.mood = a; c.pace = pace; };
const say = (F) => { const s = steps(F), f = (v) => (v === null ? '-' : (v * 100).toFixed(1)); return `slide per stance ${f(s.slide)} cm (worst ${f(s.worst)}), on the ground ${s.share.map((v) => Math.round(v * 100)).join('/')} %`; };
const N2 = ['R', 'L'], still = { trail: false, bars: false };
const birds = { pigeon: [0.42, 0.75, 'walk', 0.32], gull: [0.62, 1.25, 'walk', 0.38], goose: [1.3, 1.9, 'walk', 0.42], mallard: [0.66, 1.1, 'walk', 0.35], sparrow: [0.2, 0.26, 'hop', 0.55], cardinal: [0.28, 0.36, 'hop', 0.6] };
for (const [k, [R, S, how, v]] of Object.entries(birds)) {
  const w = bird(k, 0, act('stand', v), 1.4), wet = k === 'goose' || k === 'mallard' || k === 'gull', high = k === 'goose' ? 0.72 : k === 'pigeon' ? 0.64 : 0.6;
  const poses = ['stand', 'peck', 'preen', 'sleep', 'alert', ...(k === 'goose' ? ['hiss'] : [])].map((a) => ({ ...bird(k, 0, act(a), 0.05)[0], say: a }));
  const rows = [{ title: `V1 ${k} ${how} ${v} m/s`, note: say(w), frames: w, n: 9, to: Math.round(60 * { pigeon: 0.42, gull: 0.57, goose: 1.2, mallard: 0.55, sparrow: 0.12, cardinal: 0.15 }[k]), loop: true, reach: R, high: R * high, names: N2, beat: 0.1 },
    { title: 'postures', frames: poses, n: poses.length, reach: R, high: R * high, dots: false, ...still }];
  if (wet) rows.push({ title: 'swim', frames: bird(k, 0, act('stand', 0.4, { afloat: true }), 0.6), n: 6, reach: R, high: R * high, dots: false, ...still });
  const beat = 1 / (BUILDS[k].beat * 1.08), air = { air: true, hang: true, high: S * 0.5, low: S * 0.35, ...still };
  rows.push({ title: 'one wing beat', frames: flight(k, 0, () => ({ effort: 0.8 }), beat, beat / 90), n: 9, reach: S, ...air }, { title: 'landing', frames: flight(k, 0, (t) => ({ effort: 0.6 + 0.4 * Math.min(1, t * 2), brake: Math.min(1, t * 2), v: 4 - 3 * Math.min(1, t * 1.3) }), 0.8), n: 9, reach: S, ...air });
  sheet(`${out}/v1-${k}.png`, rows);
}
const beasts = { squirrel: [0.62, [['walk', 0.8], ['run', 4.6]], ['stand', 'eat', 'sit', 'dig', 'freeze'], 1], rabbit: [0.72, [['walk', 0.7], ['run', 7]], ['stand', 'low', 'look'], 0], rat: [0.62, [['walk', 0.7], ['run', 3.4]], ['stand', 'low', 'look'], 0], coyote: [1.7, [['walk', 1.3], ['trot', 3.4], ['run', 7]], ['stand', 'look'], 0] };
for (const [k, [R, gaits, moods, tail]] of Object.entries(beasts)) {
  const rows = gaits.map(([g, v]) => { const F = critter(k, 0, mood('stand', v), 1, 1 / 120, tail), s = steps(F), l = s.lands.filter((e) => e[1] === s.lands[0]?.[1]).map((e) => e[0]), T = l.length > 1 ? l[1] - l[0] : 0.3; return { title: `V1 ${k} ${g} ${v} m/s`, note: say(F), frames: F, n: 9, to: Math.round(T * 120), loop: true, reach: R, high: R * 0.5, beat: 0.1 }; });
  const P = moods.map((m) => ({ ...critter(k, 0, mood(m), 0.05, 1 / 60, tail)[0], say: m }));
  rows.push({ title: 'postures', frames: P, n: Math.max(4, P.length), reach: R, high: R * 0.5, dots: false, ...still });
  sheet(`${out}/v1-${k}.png`, rows);
}
