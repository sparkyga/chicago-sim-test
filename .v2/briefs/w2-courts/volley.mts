// Beach volleyball two against two: flight times, reach, odds, and how many teams one beats in a row.
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());
const G = 9.81, NET = 2.24, L = 8, W = 4, { min, max, abs, hypot, sqrt } = Math;
/** Flight time from height a over an apex to height b. */
const air = (a: number, top: number, b: number) => sqrt((2 * (top - a)) / G) + sqrt((2 * (top - b)) / G);
/** Fastest straight-down hit from (x, h) that clears the net and lands at distance d behind it: time of flight, for a launch speed v. */
const spike = (h: number, x: number, d: number, v: number) => { const D = x + d; let T = D / v; for (let k = 0; k < 60; k++) { const vy = (0.1 - h + (G * T * T) / 2) / T, t = x / (D / T), y = h + vy * t - (G * t * t) / 2; if (y > NET + 0.12) return T; T += 0.01; } return T; };
interface Man { x: number; z: number; v: number; react: number; dig: number; set: number; hit: number; aim: number; sd?: number }
interface Human { react: number; sd: number; aim: number }
const level = (l: number) => ({ v: 3.3 + 1.5 * l, react: 0.42 - 0.18 * l, dig: 0.55 + 0.33 * l, set: 0.72 + 0.24 * l, hit: 0.62 + 0.28 * l, aim: 0.15 + 0.7 * l });
/** Quality 0..1 of a human touch from the timing error. */
const touch = (sd: number, hard: number) => { const e = abs(gauss() * sd) * (1 + 0.6 * hard); return e > 0.2 ? 0 : 1 - (e / 0.2) ** 1.4; };
export function game(me: Human, mate: number, foe: number, to = 5) {
  const pts = [0, 0], len: number[] = [], why: Record<string, number> = {}; let time = 0, server = rnd() < 0.5 ? 0 : 1, touches = 0, balls = 0;
  const M = { ...level(mate), x: 0, z: 0 }, F = [0, 1].map(() => ({ ...level(foe), x: 0, z: 0 }));
  while (max(...pts) < to) {
    let side = 1 - server, n = 1, t = 2.5, won = -1, cross = 0;
    // The serve: where it lands and how long it takes.
    let target = { x: 5 + 2 * rnd(), z: (rnd() * 2 - 1) * 3 }, T = 1.35, power = 0.25;
    if (server === 0) { const q = touch(me.sd, 0); if (q === 0 || rnd() < 0.10 * (1 - q)) { won = 1; why['my serve'] = (why['my serve'] ?? 0) + 1; } T = 1.35 - 0.3 * q; } else if (rnd() < 0.09) { won = 0; why['their serve'] = (why['their serve'] ?? 0) + 1; }
    while (won < 0 && cross < 60) {
      cross++;
      // Defence: two people in their halves, 5.2 m back; whoever is nearer takes it.
      const mine = side === 0, left = target.z < 0, home = (l: boolean) => ({ x: 5.2, z: l ? -2 : 2 }), human = mine && (left ? hz < 0 : hz >= 0), h = home(left), d = max(0, hypot(target.x - h.x, target.z - h.z) - 0.9);
      const man = mine ? (human ? { v: 4.4, react: me.react } : M) : F[left ? 0 : 1], need = d / max(0.05, T - man.react * (0.8 + 0.4 * rnd()));
      t += T;
      let q = 0;
      if (need > man.v * 1.05) { won = 1 - side; why[mine ? 'their kill' : 'my kill'] = (why[mine ? 'their kill' : 'my kill'] ?? 0) + 1; break; }
      const hard = min(1, 0.55 * (need / man.v) + 0.75 * power);
      if (human) q = touch(me.sd, hard); else { const p = (mine ? M : F[0]).dig * (1 - 0.42 * hard); q = rnd() < p + 0.12 ? 0.35 + 0.65 * rnd() : 0; }
      touches++;
      if (q < 0.12) { won = 1 - side; why[mine ? 'our pass lost' : 'their pass lost'] = (why[mine ? 'our pass lost' : 'their pass lost'] ?? 0) + 1; break; }
      // Pass up to 4.2 m, set to 4, both high enough to run under.
      t += air(0.7, 4.3, 2.0); const setter = !human; let s = 0;
      if (mine && setter) s = touch(me.sd * 0.8, 0.3 * (1 - q)); else { const k = (mine ? M : F[1]).set * (0.75 + 0.25 * q); s = rnd() < k ? 0.45 + 0.55 * rnd() : 0.2; }
      touches++; t += air(2.05, 4.0, 2.45);
      // Attack.
      const mineHit = mine && human; let a = 0, deep = 0, wide = 0, v = 0;
      if (mineHit) { a = touch(me.sd, 0.35 * (1 - s)); touches++; if (a === 0 || rnd() < 0.16 * (1 - a) + 0.05) { won = 1; why['my hit out or net'] = (why['my hit out or net'] ?? 0) + 1; break; } v = 13 + 6 * a * (0.5 + 0.5 * s); const smart = rnd() < me.aim; wide = smart ? (rnd() < 0.5 ? 0.15 : 3.3) * (rnd() < 0.5 ? 1 : -1) : (rnd() * 2 - 1) * 2.6; deep = smart ? (rnd() < 0.3 ? 2.6 : 6.8) : 5 + 1.6 * gauss() * 0.6; } else {
        const A = mine ? M : F[0]; touches++; if (rnd() > A.hit + 0.1 * s + 0.02) { won = 1 - side; why[mine ? 'mate hit out' : 'their hit out'] = (why[mine ? 'mate hit out' : 'their hit out'] ?? 0) + 1; break; } a = 0.5 + 0.5 * rnd(); v = 11 + 7 * a * (mine ? mate : foe) + 2 * s; wide = rnd() < A.aim ? (rnd() < 0.5 ? 0.2 : 3.2) * (rnd() < 0.5 ? 1 : -1) : (rnd() * 2 - 1) * 2.4; deep = rnd() < A.aim ? (rnd() < 0.25 ? 3 : 6.8) : 5;
      }
      deep = min(7.7, max(1.8, deep)); balls++;
      T = spike(2.45, 0.9, deep, v); power = min(1, (v - 8) / 11); target = { x: deep, z: wide }; side = 1 - side;
    }
    if (won < 0) won = 0;
    pts[won]++; server = won; len.push(cross); time += t + 1.6;
  }
  return { win: pts[0] > pts[1], time, len, why, touches };
}
let hz = -1; // the human plays the left half
const ME: Record<string, Human> = { 'first time': { react: 0.45, sd: 0.11, aim: 0.1 }, newcomer: { react: 0.4, sd: 0.085, aim: 0.3 }, ordinary: { react: 0.34, sd: 0.06, aim: 0.55 }, good: { react: 0.3, sd: 0.045, aim: 0.75 }, 'very good': { react: 0.25, sd: 0.03, aim: 0.9 } };
const med = (a: number[], k = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)];
console.log('win % (crossings per point median, p90; minutes) by level of the other team 0..1, mate 0.5');
for (const [k, me] of Object.entries(ME)) { let row = k.padEnd(11); for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) { seed = 77; let w = 0; const len: number[] = [], tm: number[] = []; for (let i = 0; i < 400; i++) { const r = game(me, 0.5, f); if (r.win) w++; len.push(...r.len); tm.push(r.time / 60); } row += ` | ${String(Math.round(w / 4)).padStart(3)}% ${med(len)},${med(len, 0.9)} ${med(tm).toFixed(1)}m`; } console.log(row); }
// King of the beach: teams beaten in a row, each a step better.
console.log('teams beaten in a row, level 0.05 + 0.09 a win');
for (const [k, me] of Object.entries(ME)) { seed = 5; const runs: number[] = []; for (let i = 0; i < 500; i++) { let n = 0; while (n < 30 && game(me, 0.5, min(1.25, 0.05 + 0.09 * n)).win) n++; runs.push(n); } console.log(k.padEnd(11), 'median', med(runs), 'p75', med(runs, 0.75), 'p90', med(runs, 0.9), 'max', Math.max(...runs), '| >=2', runs.filter((r) => r >= 2).length / 5 + '%', '>=4', runs.filter((r) => r >= 4).length / 5 + '%', '>=7', runs.filter((r) => r >= 7).length / 5 + '%'); }
{ seed = 3; const why: Record<string, number> = {}; let n = 0; for (let i = 0; i < 400; i++) { const r = game(ME.ordinary, 0.5, 0.5); for (const [k, v] of Object.entries(r.why)) { why[k] = (why[k] ?? 0) + v; n += v; } } console.log('ordinary vs 0.5:', Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / n)}%`).join(', ')); }
console.log('air times: pass', air(0.7, 4.3, 2).toFixed(2), 'set', air(2.05, 4, 2.45).toFixed(2), 'spike to 6.8 m at 19 m/s', spike(2.45, 0.9, 6.8, 19).toFixed(2), 'at 13', spike(2.45, 0.9, 6.8, 13).toFixed(2), 'short 3 m', spike(2.45, 0.9, 3, 14).toFixed(2));
