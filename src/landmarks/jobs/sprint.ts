import * as THREE from 'three';
import { audio } from '../../core/audio';
import { DISPLAY, paint, panel } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { best, clock, crossed, finish, Line, round, runs, wrap, type Status } from './run';
import { chalkboard, gate, ICONS } from './signs';

/** Along the Lakefront Trail from Oak Street Beach past the Chess Pavilion to the beach house: 1,127 m. */
export const ROUTE = new Line([[2188, 1883.3], [2163.62, 1773.44], [2103.92, 1560.17], [2100.81, 1541.99], [2069.44, 1392.22], [2052.76, 1299.91], [2047.67, 1260.45], [2041.44, 1190.54], [2039.55, 1139.46], [2039.26, 1117.16], [2040.1, 1100.37], [2041.41, 1085.1], [2045.45, 1067.76], [2048.83, 1059.88], [2060.13, 1038.54], [2070, 1016], [2078.5, 1000], [2082.2, 988], [2083.7, 977], [2082.6, 966], [2082.4, 952], [2080.6, 940], [2078.49, 926.12], [2081.32, 921.56], [2094.66, 907.14], [2106.35, 891.06], [2119.25, 866.12], [2129.92, 834.63], [2133.55, 815.61], [2135.59, 797.62]]);
/** Seconds that count as fast. The first bike does it in about 93 with Shift held all the way, and in 143 without. */
export const LIMIT = 120;
const ID = 'sprint', NAME = 'Lakefront sprint', HALF = 1.75, MILE = 1609.34;
const START = ROUTE.at(0), END = ROUTE.at(ROUTE.length), GO = ROUTE.dir(0.5), IN = ROUTE.dir(ROUTE.length - 0.5);

export function sprint(g: Game) {
  const W = g.world, R = runs(g);
  let board: ReturnType<typeof chalkboard> | null = null;
  // Two mapped trees that stand on the edge of the pavement.
  for (const [x, z] of [[2047.5, 1275.5], [2077.5, 990.5]]) W.clearing([[x - 0.7, z - 0.7], [x + 0.7, z - 0.7], [x + 0.7, z + 0.7], [x - 0.7, z + 0.7]], { furniture: false, cars: false });

  g.sites.add({ id: 'job-sprint-start', x: START[0], z: START[1], r: 160, build() {
    const y = W.surface(START[0], START[1]).y, B = new Builder(START[0], y, START[1]), h = (u: number, v: number) => W.surface(START[0] + u, START[1] + v).y - y;
    const flags = gate(B, h, 0, 0, GO, HALF, 0xe4002b), [bu, bv] = [3.6, 3.4];
    board = chalkboard(B, bu, bv, h(bu, bv), 0.35, { title: ['LAKEFRONT', 'SPRINT'], lines: ['To the beach house', `Under ${round(LIMIT)}`], icon: ICONS.bike }, () => { const b = best(g, ID); return b ? `Best ${clock(b)}` : null; });
    const bx = START[0] + bu, bz = START[1] + bv, sway = waving(g, flags);
    return B.built({ extra: [board.group, ...flags], update(dt, dist) {
      if (dist > 70) return;
      sway(dt);
      const P = g.player, d = Math.hypot(P.x - bx, P.z - bz);
      if (d < 2.6 && g.garage.walking && !g.act && !R.current) g.prompts.offer({ label: 'Get on a bike', dist: d + 0.3, act: () => {
        // Put them on the path just short of the line, facing the right way.
        [P.x, P.z] = [START[0] - GO[0] * 5, START[1] - GO[1] * 5]; P.y = W.floor(P.x, P.z, P.y + 2).y; P.yaw = Math.atan2(-GO[0], -GO[1]); P.pitch = -0.05;
        if (g.garage.current?.def.id === 'bike') g.garage.retire(true);
        if (g.garage.summon('bike')) { if (g.garage.current) g.garage.current.yaw = P.yaw; g.hud.say(`Cross the line to start. ${g.hud.how('Shift', 'Run')} pedals harder.`, 5); }
      } });
    }, dispose() { board = null; } });
  } });

  g.sites.add({ id: 'job-sprint-end', x: END[0], z: END[1], r: 160, build() {
    const y = W.surface(END[0], END[1]).y, B = new Builder(END[0], y, END[1]), flags = gate(B, (u, v) => W.surface(END[0] + u, END[1] + v).y - y, 0, 0, IN, HALF, 0x1f6aa5), sway = waving(g, flags);
    return B.built({ extra: flags, update(dt, dist) { if (dist < 70) sway(dt); } });
  } });

  // At the fork by the Chess Pavilion the run keeps to the water.
  const F = { x: 2072.6, z: 1007.4, a: -1.75 };
  g.sites.add({ id: 'job-sprint-fork', x: F.x, z: F.z, r: 110, build() {
    const y = W.surface(F.x, F.z).y, B = new Builder(F.x, y, F.z, F.a), art = paint(512, 150, (c, w, h) => {
      c.fillStyle = '#e9dcbd'; c.fillRect(0, 0, w, h); c.fillStyle = '#23466b'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 92px ${DISPLAY}`; c.fillText('BEACH HOUSE', 24, h * 0.54, 372);
      c.beginPath(); c.moveTo(414, h * 0.36); c.lineTo(450, h * 0.36); c.lineTo(450, h * 0.2); c.lineTo(494, h * 0.5); c.lineTo(450, h * 0.8); c.lineTo(450, h * 0.64); c.lineTo(414, h * 0.64); c.fill();
    });
    B.draw.box(-0.03, 0.6, 0, 0.07, 1.25, 0.07, 0x8a6642); B.draw.box(0, 1.08, 0, 0.03, 0.24, 0.8, 0x9c7a52); B.post(0, 0, 0.1, -0.2, 1.3);
    const p = panel(art, 0.78, 0.225); p.position.set(0.018, 1.08, 0);
    return B.built({ extra: [p] });
  } });

  let was: [number, number] = [0, 0];
  g.each.push(() => {
    const P = g.player, now: [number, number] = [P.x, P.z], from = was;
    was = now;
    if (!g.settled || !g.input.active || Math.abs(now[0] - START[0]) + Math.abs(now[1] - START[1]) > 60) return;
    const s = Math.hypot(now[0] - from[0], now[1] - from[1]);
    if (s < 5 && g.garage.riding && g.garage.def!.id === 'bike' && crossed(from, now, START[0], START[1], GO, HALF + 1.5) === 1) begin();
  });

  function begin() {
    if (R.current?.id === ID) R.stop();
    let t = 0, off = 0, lost = 0, prev: [number, number] = [g.player.x, g.player.z];
    const first = !g.quests.has(ID);
    if (!R.start({ id: ID, name: NAME, music: 'race', tick(dt): Status | null {
      const P = g.player, now: [number, number] = [P.x, P.z], on = g.garage.riding && g.garage.def!.id === 'bike', q = ROUTE.near(P.x, P.z), togo = ROUTE.length - q.s;
      t += dt;
      if (q.s > ROUTE.length - 40 && crossed(prev, now, END[0], END[1], IN, HALF + 3.5) === 1) {
        const ok = t <= LIMIT;
        finish(g, ID, NAME, t, ok, ok ? '' : `Under ${round(LIMIT)} counts.`);
        board?.redraw();
        return null;
      }
      prev = now;
      off = on ? 0 : off + dt; lost = q.d > 45 ? lost + dt : 0;
      if (off > 8 || lost > 8) { g.hud.say(`${NAME} stopped`, 2.4); return null; }
      const [ax, az] = ROUTE.at(Math.min(ROUTE.length, q.s + 30));
      return {
        time: t, limit: LIMIT, p: q.s / ROUTE.length, left: `${(togo / MILE).toFixed(togo < 160 ? 2 : 1)} mi to go`,
        turn: wrap(P.yaw - Math.atan2(P.x - ax, P.z - az)),
        hint: !on ? 'Back on the bike' : lost > 1 ? 'Back to the trail' : first && t < 7 ? 'North along the lake to the beach house' : undefined, hot: !on || lost > 1,
      };
    } }, true)) return;
    audio.play('beep');
  }
}

/** Flags swing a little with the wind. */
function waving(g: Game, all: THREE.Object3D[]) {
  const flags = all.filter((f) => f.userData.flag);
  let t = Math.random() * 9;
  return (dt: number) => { t += dt; const [wx, wz] = g.stage.conditions.wind, a = Math.atan2(-wz, wx), v = Math.min(1, Math.hypot(wx, wz) / 8); flags.forEach((f, i) => { f.rotation.y = a + Math.sin(t * (1.5 + v * 3) + i * 2) * (0.12 + 0.2 * v); }); };
}
export { waving };
