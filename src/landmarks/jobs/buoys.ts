import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, PROP, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { Post } from '../../world/collision';
import { best, clock, crossed, finish, runs, wrap, type Status } from './run';
import { chalkboard, ICONS } from './signs';

type P2 = [number, number];
/** Off the mouth of Belmont Harbor: out through the yellow gate, along a row of four, round a wide turn, home along
 *  another four, and back through the gate. Red ones stay on the right, green ones on the left, and they take turns.
 *  The spacing suits the motorboat at full throttle, which needs 60 m to turn; Shift is for those who know the way. */
const GATE: P2 = [1388, -2437], HALF = 9, LATE = 5, MISSES = 2;
export const BUOYS: P2[] = [[1452, -2439], [1522, -2440], [1598, -2442], [1677, -2444], [1710, -2385], [1666, -2308], [1600, -2350], [1546, -2371], [1481, -2396], [1422, -2419]];
const ID = 'buoys', NAME = 'Harbor slalom', RED = 0xd62a1f, GREEN = 0x178a4a, YELLOW = 0xf2c230;
const unit = (a: P2, b: P2): P2 => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
const OUT = unit(GATE, BUOYS[0]), IN: P2 = [-OUT[0], -OUT[1]];
/** Way to go at each buoy, and the side to pass on: 1 leaves the buoy on the left, -1 on the right. */
const WAY = BUOYS.map((_, i) => unit(i ? BUOYS[i - 1] : GATE, BUOYS[i + 1] ?? GATE)), SIDE = BUOYS.map((_, i) => (i % 2 ? 1 : -1));
/** The small pier at the end of the harbor's south arm. */
const BOARD = { x: 1293.6, z: -2404.6, a: -1.5 };
/** Open water in the harbor mouth, bow toward the gate. */
const LAUNCH = { x: 1322, z: -2441, yaw: -1.63 };

function buoy(red: boolean) {
  const S = new Shape(), c = red ? RED : GREEN;
  S.cyl(0, 0, -0.7, 0.62, 0.46, 0.46, 14, c, M.GLOSS, false); S.cyl(0, 0, -0.02, 0.1, 0.62, 0.6, 14, 0x3a4045);
  // The usual shapes: a cone for red, a can for green.
  if (red) S.cyl(0, 0, 0.62, 1.42, 0.46, 0.13, 14, c, M.GLOSS); else { S.cyl(0, 0, 0.62, 1.3, 0.46, 0.46, 14, c, M.GLOSS); }
  S.tube([[0, red ? 0.72 : 0.78, 0], [0, red ? 0.92 : 0.98, 0]], red ? [0.43, 0.345] : [0.467, 0.467], 14, 0xf4f1e8, 0, false);
  S.ball(0, red ? 1.5 : 1.38, 0, 0.09, 0.09, 0.09, 8, red ? 0xff5340 : 0x4dff94, M.SIGN);
  return S;
}

/** Points sideways, toward +z, and is seen from both ends of x. */
function arrow(color: number) {
  const S = new Shape(), t = 0.07, o: P2[] = [[-1, 0.24], [0.1, 0.24], [0.1, 0.62], [1.05, 0], [0.1, -0.62], [0.1, -0.24], [-1, -0.24]], p = ([z, y]: P2, x: number) => [x, y, z];
  for (const s of [1, -1]) { const f = (a: P2, b: P2, c: P2, d: P2) => { const q = [a, b, c, d].map((v) => p(v, s * t)); if (s > 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], color, M.LIT); }; f(o[0], o[1], o[5], o[6]); f(o[2], o[3], o[3], o[4]); }
  for (let i = 0; i < o.length; i++) S.quad(p(o[i], t), p(o[(i + 1) % o.length], t), p(o[(i + 1) % o.length], -t), p(o[i], -t), 0xffffff, M.LIT, true);
  return solid(S);
}

export function buoys(g: Game) {
  const W = g.world, R = runs(g);
  let board: ReturnType<typeof chalkboard> | null = null, next = -1;

  g.sites.add({ id: 'job-buoys-board', x: BOARD.x, z: BOARD.z, r: 150, build() {
    const y = W.floor(BOARD.x, BOARD.z, 1e4).y, B = new Builder(BOARD.x, y, BOARD.z);
    board = chalkboard(B, 0, 0, 0, BOARD.a, { title: ['HARBOR', 'SLALOM'], lines: ['Red on your right', 'Green on your left'], icon: ICONS.boat }, () => { const b = best(g, ID); return b ? `Best ${clock(b)}` : null; });
    return B.built({ extra: [board.group], update(_dt, dist) {
      if (dist < 2.8 && g.garage.walking && !g.act && Math.abs(g.player.y - y) < 1.5 && !R.current) g.prompts.offer({ label: 'Take a boat out', dist, act: () => { if (g.garage.current?.def.kind === 'water') g.garage.retire(true); if (!g.garage.summon('boat')) return;
        const v = g.garage.current!, at = v.fits(LAUNCH.x, LAUNCH.z, LAUNCH.yaw), P = g.player;
        if (at !== null) { v.place(LAUNCH.x, at, LAUNCH.z, LAUNCH.yaw); [P.x, P.z] = [LAUNCH.x, LAUNCH.z]; P.yaw = LAUNCH.yaw; P.pitch = -0.1; g.rig.cut(); }
        warm();
      } });
    }, dispose() { board = null; } });
  } });

  g.sites.add({ id: 'job-buoys', x: 1500, z: -2350, r: 420, build() {
    const y = W.waterLevel(1500, -2350, 27), root = new THREE.Group(), posts: Post[] = [], RG = geometry(buoy(true).done()), GG = geometry(buoy(false).done());
    root.position.y = y;
    const reds = BUOYS.filter((_, i) => SIDE[i] < 0), greens = BUOYS.filter((_, i) => SIDE[i] > 0), sets = [reds, greens].map((l, k) => { const m = new THREE.InstancedMesh(k ? GG : RG, PROP, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); return { m, l }; });
    for (const [x, z] of BUOYS) posts.push({ x, z, r: 0.6, y0: y - 1, y1: y + 1.4 });
    // The gate: two yellow floats with chequered flags.
    const side: P2 = [-OUT[1], OUT[0]], flagArt = paint(96, 64, (c, w, h) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#f6f3ea' : '#1d2124'; c.fillRect((i * w) / 6, (j * h) / 4, w / 6 + 1, h / 4 + 1); } });
    const floats = [1, -1].map((s) => {
      const S = new Shape(); S.ball(0, 0.05, 0, 0.75, 0.62, 0.75, 16, YELLOW, M.GLOSS); S.tube([[0, 0.35, 0], [0, 0.48, 0]], [0.62, 0.55], 16, 0xf6f3ea, 0, false); S.tube([[0, 0.5, 0], [0, 3.1, 0]], [0.035, 0.028], 7, 0xdfe2e2, M.GLOSS); S.ball(0, 3.14, 0, 0.07, 0.07, 0.07, 8, 0xffe08a, M.SIGN);
      const o = new THREE.Group(), f = panel(flagArt, 1.05, 0.7, 0.1, true); f.position.set(0.55, 2.72, 0); f.rotation.y = Math.PI / 2; const arm = new THREE.Group(); arm.add(f);
      o.add(solid(S), arm); o.position.set(GATE[0] + side[0] * HALF * s, 0, GATE[1] + side[1] * HALF * s); root.add(o); posts.push({ x: o.position.x, z: o.position.z, r: 0.75, y0: y - 1, y1: y + 2 });
      return { o, arm };
    });
    const marks = [arrow(0xff6a55), arrow(0x35d47e), arrow(0xffd34d)]; for (const a of marks) { a.visible = false; a.castShadow = false; root.add(a); }

    let t = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    return { root, solids: { posts }, update(dt, dist) {
      if (!dt || dist > 520) return;
      t += dt;
      const wind = Math.hypot(...g.stage.conditions.wind), A = 0.05 + 0.13 * Math.min(1, wind / 9), wave = (x: number, z: number) => A * (Math.sin(t * 1.5 + x * 0.12) + 0.5 * Math.sin(t * 2.3 + z * 0.2));
      for (const { m, l } of sets) { l.forEach(([x, z], i) => { const h = wave(x, z); m.setMatrixAt(i, m4.compose(v.set(x, h, z), q.setFromEuler(e.set(Math.sin(t * 1.3 + x) * 0.5 * A, 0, Math.sin(t * 1.1 + z) * 0.5 * A)), one)); }); m.instanceMatrix.needsUpdate = true; }
      const [wx, wz] = g.stage.conditions.wind;
      floats.forEach(({ o, arm }, i) => { o.position.y = wave(o.position.x, o.position.z); o.rotation.set(Math.sin(t * 1.2 + i) * 0.4 * A, 0, Math.sin(t + i * 2) * 0.4 * A); arm.rotation.y = Math.atan2(-wz, wx) + Math.sin(t * 3 + i) * 0.12; });
      // One arrow over the next buoy, pointing to the side it has to be passed on.
      marks.forEach((a) => { a.visible = false; });
      if (next >= 0 && next < BUOYS.length) { const a = marks[SIDE[next] < 0 ? 0 : 1], [x, z] = BUOYS[next], w = WAY[next], s = SIDE[next], r: P2 = [-w[1], w[0]]; a.visible = true; a.position.set(x + r[0] * s * 1.7, 2.75 + Math.sin(t * 3.2) * 0.14, z + r[1] * s * 1.7); a.rotation.y = Math.atan2(-w[1], w[0]) + (s > 0 ? 0 : Math.PI); }
      else if (next === BUOYS.length || next === -2) { const a = marks[2]; a.visible = true; a.position.set(GATE[0], 3.6 + Math.sin(t * 3.2) * 0.16, GATE[1]); a.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); a.rotation.y = Math.atan2(-OUT[1], OUT[0]); }
    } };
  } });

  let was: P2 = [0, 0], rest = 0;
  g.each.push((dt) => {
    const P = g.player, now: P2 = [P.x, P.z], from = was;
    was = now; rest -= dt;
    if (rest > 0 || !g.settled || !g.input.active || Math.abs(now[0] - GATE[0]) + Math.abs(now[1] - GATE[1]) > 90 || Math.hypot(now[0] - from[0], now[1] - from[1]) > 6) return;
    const free = !R.current || (R.current.id === ID && next === -2);
    if (free && g.garage.riding && g.garage.def!.kind === 'water' && crossed(from, now, GATE[0], GATE[1], OUT, HALF) === 1) begin();
  });
  const afloat = () => g.garage.riding && g.garage.def!.kind === 'water';

  /** From the pier to the gate: only shows the way. */
  function warm() {
    R.start({ id: ID, name: NAME, over: () => { next = -1; }, tick(): Status | null {
      const P = g.player;
      if (!afloat() || Math.hypot(P.x - GATE[0], P.z - GATE[1]) > 320) return null;
      return { left: 'To the yellow gate', p: 0, turn: wrap(P.yaw - Math.atan2(P.x - GATE[0], P.z - GATE[1])), hint: 'Pass red with the buoy on your right, green on your left.' };
    } }, true);
    next = -2;
  }

  function begin() {
    let t = 0, miss = 0, off = 0, note = '', noteT = 0, prev: P2 = [g.player.x, g.player.z];
    const first = !g.quests.has(ID);
    if (R.current) R.stop();
    if (!R.start({ id: ID, name: NAME, music: 'race', over: () => { next = -1; }, tick(dt): Status | null {
      const P = g.player, now: P2 = [P.x, P.z], n = BUOYS.length, aim = next < n ? BUOYS[next] : GATE, d = Math.hypot(P.x - aim[0], P.z - aim[1]);
      t += dt; noteT -= dt;
      if (next < n) {
        const w = WAY[next], u0 = (prev[0] - aim[0]) * w[0] + (prev[1] - aim[1]) * w[1], u1 = (P.x - aim[0]) * w[0] + (P.z - aim[1]) * w[1], lat = -(P.x - aim[0]) * w[1] + (P.z - aim[1]) * w[0];
        if (u0 < 0 && u1 >= 0 && Math.abs(lat) < 45) {
          if (lat * SIDE[next] > 0) audio.tone(660 * 2 ** (next / 12), 0.1, 0.3, 'triangle'); else { miss++; t += LATE; note = `Wrong side, ${LATE} s added`; noteT = 2.2; audio.play('nope'); }
          next++;
        }
      } else if (crossed(prev, now, GATE[0], GATE[1], IN, HALF + 4)) { // from either side, for those who overshoot
        const ok = miss <= MISSES;
        finish(g, ID, NAME, t, ok, miss ? (ok ? `${miss} on the wrong side.` : `${miss} on the wrong side. Two at most.`) : 'Clean.');
        board?.redraw(); rest = 3;
        return null;
      }
      prev = now;
      off = afloat() ? 0 : off + dt;
      if (off > 5 || d > 330) { g.hud.say(`${NAME} stopped`, 2.4); return null; }
      const right = next < n && SIDE[next] < 0;
      return { time: t, p: next / (n + 1), left: next < n ? `${next + 1} of ${n}` : 'Back to the gate', turn: wrap(P.yaw - Math.atan2(P.x - aim[0], P.z - aim[1])), hint: !afloat() ? 'Back in the boat' : noteT > 0 ? note : first && next < 3 ? `${right ? 'Red: keep it on your right' : 'Green: keep it on your left'}` : undefined, hot: noteT > 0 || !afloat() };
    } }, true)) return;
    next = 0;
    audio.play('beep');
  }
}
