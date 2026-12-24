// Ways over the ground: on foot, by bike, by car and by boat, without walking through walls or water, found in small slices.
import { boot, suite } from './boot.mjs';
import { Course, Router, span } from '../../src/game/route';
import { C } from '../../src/world/classes';

const t = suite('route'), s = await boot({ radius: 160 }), G = s.game, W = s.world;
for (let i = 0; i < 300 && !G.street.net; i++) await new Promise((r) => setTimeout(r, 20));
const R = new Router(W, G.atlas, () => G.street.net), o = W.overview, { w, res } = W.man.overview, cls = (x, z) => o[Math.floor((z - W.man.z0) / res) * w + Math.floor((x - W.man.x0) / res)];
/** Share of a line that lies on each kind of ground. */
const over = (l, ...k) => { let n = 0, m = 0; const c = new Course(l); for (let d = 0; d < c.total; d += 3) { m++; if (k.includes(cls(...c.point(d)))) n++; } return n / m; };
const TRIPS = [['Wrigley to the Music Box', [-553, -3012], [-1118, -3309]], ['the Biograph to the zoo', [30, -700], [1347, -160]], ['North Avenue Beach to the Second City', [2067, 655], [1240, 931]], ['Wicker Park to the Salt Shed, over the river', [-2226, 1315], [-790, 1473]], ['Hamlin Park to Montrose, over the expressway', [-2446, -1856], [738, -3542]], ['Holstein Park to Oak Street Beach', [-2911, -158], [2230, 1880]]];
const WATER = [C.LAKE, C.RIVER, C.POND];
for (const way of ['foot', 'bike', 'car']) {
  const bad = [], say = [], t0 = performance.now();
  for (const [name, a, b] of TRIPS) {
    const l = R.now(way, a, b), air = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (!l) { bad.push(`${name}: none`); continue; }
    const k = span(l) / air, wall = over(l, C.BUILDING), wet = over(l, ...WATER), street = over(l, C.STREET, C.SIDEWALK, C.PATH, C.TRAIL, C.HIGHWAY, C.ALLEY, C.SERVICE, C.PLAZA, C.PARKING, C.BOARDWALK, C.PAVED);
    say.push(`${k.toFixed(2)}x/${l.length}`);
    if (k > 1.75 || wall > 0.02 || wet > 0.02 || street < 0.7) bad.push(`${name}: ${k.toFixed(2)} times the straight line, ${(wall * 100).toFixed(1)}% walls, ${(wet * 100).toFixed(1)}% water, ${(street * 100).toFixed(0)}% on ways`);
  }
  t.ok(!bad.length, `${way}: ${TRIPS.length} trips along streets and paths (${say.join(', ')}; ${((performance.now() - t0) / TRIPS.length).toFixed(0)} ms each)${bad.length ? `\n     ${bad.join('\n     ')}` : ''}`);
}
for (const [name, a, b] of [['out of Belmont Harbor to North Avenue Beach', [990, -2600], [2250, 600]], ['up the river, under its bridges', [-900, 1700], [-2560, -1500]], ['Diversey Harbor to the lake', [1354, -1056], [2400, -300]]]) {
  const l = R.now('water', a, b), dry = l ? 1 - over(l, ...WATER, 0) : 1;
  t.ok(l && dry < 0.12, `by boat ${name}: ${l ? `${Math.round(span(l))} m, ${(dry * 100).toFixed(0)}% under bridges` : 'no way'}`);
}
t.ok(R.now('water', [990, -2600], [-2560, -1500]) === null, 'no boat gets from the lake into the river');
t.ok(R.now('air', [0, 0], [500, 500]).length === 2, 'flyers go straight');

// In slices, with the maps made anew.
const Q = new Router(W, G.atlas, () => G.street.net); let got, n = 0; Q.ask('foot', TRIPS[5][1], TRIPS[5][2], (l) => { got = l; });
while (Q.busy && n < 5000) { Q.work(2); n++; }
t.ok(got && n < 900, `the longest one takes ${n} slices of 2 ms the first time (worst slice ${Q.worst.toFixed(1)} ms)`);
let m = 0; Q.ask('foot', TRIPS[0][1], TRIPS[0][2], (l) => { got = l; }); while (Q.busy) { Q.work(2); m++; }
t.ok(m < 60, `a short one after that ${m}`);
const c = new Course(got); c.follow(...c.point(200)); const mid = c.left; const e = c.point(300); c.follow(e[0] + 9, e[1]);
t.ok(Math.abs(mid - (c.total - 200)) < 3 && c.gone > 285 && c.off < 9.5 && c.rest().length <= c.line.length, `what is left counts down along the way (${Math.round(c.total)} m, ${Math.round(mid)}, ${Math.round(c.left)})`);
t.done();
