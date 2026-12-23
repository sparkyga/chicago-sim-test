import { DISPLAY, paint, panel } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { best, clock, finish, Line, runs, wrap, type Status } from './run';

/** Middle of the trail from the bridge over Western Avenue to the loop in Walsh Park: x, z and height of the surface. */
export const TRAIL = new Line([[-3108, 675, 10.9], [-3049, 676, 10.1], [-3012, 674, 9.4], [-2863, 670, 10.7], [-2786, 668, 10], [-2774, 667, 11], [-2664, 657, 10.1], [-2603, 651, 9.5], [-2487, 638, 10.5], [-2412, 634, 8.9], [-2346, 636, 7.8], [-2322, 638, 8.7], [-2304, 641, 9.5], [-2276, 650, 9.8], [-2259, 654, 9.1], [-2243, 655, 8.5], [-2171, 653, 9.7], [-1992, 648, 10], [-1801, 644, 8.4], [-1765, 643, 8.8], [-1687, 641, 8.4], [-1586, 639, 8.5], [-1523, 633, 7.9], [-1511, 629, 7.5], [-1504, 620, 7], [-1505, 606, 6.3], [-1512, 598, 5.8], [-1531, 591, 4.9]]);
const ID = 'trail606', NAME = 'End to end', MILE = 1609.34, L = TRAIL.length;
/** What counts as being at either end: the top of the ramp from Western Avenue, and the loop in the park. */
const WEST = 95, EAST = L - 30, LONG = EAST - WEST;
const HEADS = [
  { id: 'west', x: -3080.4, z: 673.5, a: 2.3, to: 'WALSH PARK', name: 'Walsh Park' },
  { id: 'east', x: -1534.4, z: 588.2, a: -1.2, to: 'WESTERN AVE', name: 'Western Avenue' },
];

/** Where the trail runs over a street, in metres from the west. */
const BRIDGES = [[0, 72], [220, 258], [264, 384], [404, 432], [610, 636], [814, 846], [916, 942], [1018, 1042], [1118, 1146], [1218, 1246], [1320, 1348], [1378, 1392], [1422, 1448], [1524, 1592]];
/** Trees a little further off whose crowns still reach past the middle of the path. */
const WIDE = [[-3077.5, 672.5], [-2783.5, 671.5], [-2772.5, 663.5], [-2730.5, 659.5], [-2473.5, 641.5], [-2463.5, 640.5], [-2294.5, 640.5], [-2160.5, 649.5], [-1925.5, 643.5], [-1750.5, 639.5]];

export function trail(g: Game) {
  const W = g.world, R = runs(g);
  // Some mapped trees stand on the pavement, some below a bridge with the trunk coming up through it, and some hang so far
  // over that a rider would go through leaves for half the way.
  for (let s = 0; s < L; s += 12) {
    const [x, z] = TRAIL.at(s), [X, Z] = TRAIL.at(Math.min(L, s + 12.5)), l = Math.hypot(X - x, Z - z) || 1, w = BRIDGES.some(([a, b]) => s + 12 > a && s < b) ? 3.6 : 3, u = (-(Z - z) / l) * w, v = ((X - x) / l) * w;
    W.clearing([[x + u, z + v], [X + u, Z + v], [X - u, Z - v], [x - u, z - v]], { furniture: false, cars: false });
  }
  for (const [x, z] of WIDE) W.clearing([[x - 0.7, z - 0.7], [x + 0.7, z - 0.7], [x + 0.7, z + 0.7], [x - 0.7, z + 0.7]], { furniture: false, cars: false });
  /** Asked for at the sign. Before the quest is done it starts by itself; after that only on request. */
  let wanted = false;

  for (const q of HEADS) g.sites.add({ id: `job-606-${q.id}`, x: q.x, z: q.z, r: 130, build() {
    const y = W.surface(q.x, q.z).y, B = new Builder(q.x, y, q.z, q.a), D = B.draw;
    for (const s of [1, -1]) { D.box(0, 0.86, s * 0.43, 0.06, 2.0, 0.06, 0x4a5358); D.box(0, 1.875, s * 0.43, 0.08, 0.03, 0.08, 0x2f3639); }
    D.box(0, 1.46, 0, 0.035, 0.62, 0.8, 0x2f5547); D.box(0, 1.79, 0, 0.05, 0.03, 0.84, 0x4a5358);
    B.block([[-0.06, -0.46], [0.06, -0.46], [0.06, 0.46], [-0.06, 0.46]], -0.3, 1.9);
    const art = paint(512, 396, (c, w, h) => {
      c.fillStyle = '#2f5547'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efdc'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.font = `800 60px ${DISPLAY}`; c.fillText('THE', 34, 62); c.font = `900 150px ${DISPLAY}`; c.fillText('606', 30, 152); const x0 = 30 + c.measureText('606').width + 26;
      c.font = `700 32px ${DISPLAY}`; ['Freight line', 'until 2001.', 'Park since 2015.'].forEach((t, i) => c.fillText(t, x0, 96 + i * 42, w - 24 - x0));
      c.strokeStyle = '#e8b04a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
      const X = (x: number) => 40 + ((x + 3108) / 1604) * 432, Z = (z: number) => 262 + (z - 640) * 0.42;
      TRAIL.p.forEach(([x, z], i) => { if (i) c.lineTo(X(x), Z(z)); else c.moveTo(X(x), Z(z)); }); c.stroke();
      const me = q.id === 'west' ? [X(-3100), Z(675)] : [X(-1531), Z(591)], other = q.id === 'west' ? [X(-1531), Z(591)] : [X(-3100), Z(675)];
      c.fillStyle = '#f4efdc'; c.beginPath(); c.arc(other[0], other[1], 13, 0, 7); c.fill(); c.fillStyle = '#e4002b'; c.strokeStyle = '#f4efdc'; c.lineWidth = 5; c.beginPath(); c.arc(me[0], me[1], 14, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#f4efdc'; c.font = `800 46px ${DISPLAY}`; c.textAlign = 'center'; c.fillText(`${q.to}  1 MILE`, w / 2, 346);
    });
    const faces = [1, -1].map((s) => { const p = panel(art, 0.78, 0.6); p.rotation.y = s > 0 ? 0 : Math.PI; p.position.set(s * 0.0205, 1.46, 0); return p; });
    return B.built({ extra: faces, update(_dt, dist) {
      if (dist > 3 || !g.garage.walking || g.act || R.current || wanted || !g.quests.has(ID)) return;
      g.prompts.offer({ label: `Time yourself to ${q.name}`, dist, act: () => { wanted = true; const b = best(g, ID); g.hud.say(`The clock starts ${q.id === 'west' ? 'at the top of the ramp' : 'where the trail leaves the loop'}.${b ? ` Best ${clock(b)}.` : ''}`, 6); } });
    } });
  } });

  /** Where the player is on the trail. Null when they are beside, above or below it. */
  const where = () => {
    const P = g.player;
    if (P.x < -3125 || P.x > -1490 || P.z < 570 || P.z > 700) return null;
    const n = TRAIL.near(P.x, P.z);
    return n.d < 7 && Math.abs(P.y - TRAIL.at(n.s)[2]) < 2.4 ? n.s : null;
  };
  let zone: 0 | 1 | -1 = 0, wait = 0;
  g.each.push((dt) => {
    if ((wait -= dt) > 0 || !g.input.active || !g.settled) return;
    wait = 0.12;
    if (R.current?.id === ID) { zone = 0; return; }
    const s = where();
    if (s === null) { if (zone && Math.hypot(g.player.x + 2300, g.player.z - 640) > 1100) { zone = 0; wanted = false; } if (g.player.z < 540 || g.player.z > 760) zone = 0; return; }
    if (s <= WEST) zone = 1; else if (s >= EAST) zone = -1;
    else if (zone && !g.garage.flying) { const dir = zone; zone = 0; if ((dir > 0 ? s - WEST : EAST - s) < 60 && (wanted || !g.quests.has(ID)) && !R.current) begin(dir); }
  });

  function begin(dir: 1 | -1) {
    const from = dir > 0 ? WEST : EAST, first = !g.quests.has(ID);
    /** Furthest point reached without a gap. */
    let far = from, t = 0, off = 0;
    wanted = false;
    R.start({ id: ID, name: NAME, tick(dt): Status | null {
      const P = g.player, s = g.garage.flying ? null : where(), done = (far - from) * dir, gap = s === null ? 0 : (s - far) * dir;
      if (s === null) off += dt; else { off = 0; if (gap <= 25) { if (gap > 0) far = s; t += dt; } }
      if ((far - from) * dir >= LONG - 0.5) { finish(g, ID, NAME, t, true); return null; }
      if (off > 150 || (off > 2 && TRAIL.near(P.x, P.z).d > 260)) { g.hud.say(`${NAME} stopped at ${(done / MILE).toFixed(1)} miles`, 4); return null; }
      const back = gap > 25, lost = off > 4 || back, [fx, fz] = TRAIL.at(far);
      return {
        left: `${(done / MILE).toFixed(1)} of ${(LONG / MILE).toFixed(1)} mi`, time: first ? undefined : t, p: done / LONG,
        turn: lost ? wrap(P.yaw - Math.atan2(P.x - fx, P.z - fz)) : undefined,
        hint: g.garage.flying ? 'Flying does not count' : back ? 'You skipped a piece. Pick it up where you left off.' : off > 4 ? 'Paused until you are back on the trail' : first && t < 7 ? `${dir > 0 ? 'Walsh Park' : 'Western Avenue'} is at the other end. No hurry.` : undefined,
      };
    } }, true);
  }
}
