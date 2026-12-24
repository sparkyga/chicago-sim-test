import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { News } from '../../game/flight';
import type { Game } from '../../game/game';
import { Beams } from '../../game/race/marks';
import { card, judge } from '../../ui/card';
import { Shape } from '../../world/build/shape';
import { Judges } from './judges';
import { near, Sortie } from './sortie';

export const LANDING = 'landing';
/** The star on the water where one should come to a stop, on the way south past the jetty. Half the width of the lane. */
export const MARK = { x: 1890, z: -640, half: 12 };
/** Metres before the star: the blue gate where one starts down, and the orange water where one should touch. Whoever starts at the gate comes down in the middle of the orange, and stops short of the star if they brake all the way. */
export const ENTRY = 362, ZONE: [number, number] = [105, 50];
const FROM = { x: 1922, y: 46, z: -1330, yaw: Math.PI, v: 44 }, FT = 3.281, BLUE = 0x2f8fd8, ORANGE = 0xf0691e, GOLD = 0xffc83a, WHITE = 0xf6f3ea, RED = 0xe4002b;

/** Points out of 100. 60 for where it stops, 25 for touching down in the orange, 15 for the middle of the lane. Every bounce costs 6, and so does every second of engine after that.
 *  `along` and `across` are metres from the star, `touch` metres before the star at the first touch, `off` metres beside the middle there. */
export function grade(along: number, across: number, touch: number, off: number, bumps: number, pushed = 0) {
  const far = Math.hypot(along, across), out = Math.max(0, touch - ZONE[0], ZONE[1] - touch);
  const stop = Math.round(60 * Math.max(0, 1 - Math.max(0, far - 1) / 45) ** 1.6), down = Math.round(25 * Math.max(0, 1 - out / 55)), line = Math.round(15 * Math.max(0, 1 - Math.max(0, Math.abs(off) - 2) / 12));
  const engine = Math.round(6 * Math.max(0, pushed - 0.45));
  return { stop, down, line, engine, all: Math.max(0, stop + down + line - 6 * bumps - engine) };
}

/** The lane on the water: a blue gate to start down at, orange floats where to touch, and at the end the star of the city flag. +x is where one comes from. */
function lane() {
  const S = new Shape(), h = MARK.half, up = 0.06, P = (a: number, r: number) => [Math.cos(a) * r, up, Math.sin(a) * r];
  const ring = (r0: number, r1: number, c: number) => { for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.28319, b = ((i + 1) / 48) * 6.28319; S.quad(P(a, r0), P(b, r0), P(b, r1), P(a, r1), c); } };
  ring(5.4, 8.2, WHITE); ring(8.2, 10.6, 0x8fcbe8); ring(10.6, 12, WHITE);
  // A red star on white: twelve corners, and four pieces of white between two of them, so that they meet the round without a gap.
  const at = (i: number, r = i % 2 ? 2.15 : 4.9) => P((i / 12) * 6.28319, r);
  for (let i = 0; i < 12; i++) {
    const a = at(i), b = at(i + 1), on = (k: number) => a.map((q, e) => q + ((b[e] - q) * k) / 4), rim = (k: number) => P(((i + k / 4) / 12) * 6.28319, 5.4);
    S.quad([0, up, 0], b, a, [0, up, 0], RED); for (let k = 0; k < 4; k++) S.quad(on(k), on(k + 1), rim(k + 1), rim(k), WHITE);
  }
  for (const s of [1, -1]) {
    for (let d = 20; d <= ENTRY - 20; d += 15) { const o = d <= ZONE[0] && d >= ZONE[1]; S.ball(d, 0.1, s * h, o ? 0.95 : 0.55, o ? 0.75 : 0.45, o ? 0.95 : 0.55, 10, o ? ORANGE : WHITE, M.GLOSS); }
    // Orange strips along the water where to touch.
    for (let d = ZONE[1]; d < ZONE[0]; d += 9) S.quad([d, up, s * h - 1.1], [d, up, s * h + 1.1], [d + 6, up, s * h + 1.1], [d + 6, up, s * h - 1.1], ORANGE);
    const pole = (d: number, tall: number, r: number, c: number) => { S.cyl(d, s * h, -0.5, 0.4, r * 1.5, r * 1.4, 14, 0x2b3236); const n = 5; for (let i = 0; i < n; i++) S.tube([[d, 0.4 + ((tall - 0.4) * i) / n, s * h], [d, 0.4 + ((tall - 0.4) * (i + 1)) / n, s * h]], [r * (1 - (0.75 * i) / n), r * (1 - (0.75 * (i + 1)) / n)], 12, i % 2 ? WHITE : c, M.SHOW, i === n - 1); S.ball(d, tall + 0.2, s * h, 0.24, 0.24, 0.24, 8, c, M.SIGN); };
    pole(ENTRY, 15, 1.3, BLUE); pole(ZONE[0], 4.4, 0.62, ORANGE); pole(ZONE[1], 4.4, 0.62, ORANGE); pole(0, 6.5, 0.85, GOLD);
  }
  return solid(S);
}

export function landing(g: Game) {
  near(g, MARK.x, MARK.z - 200, () => {
    const root = new THREE.Group(), y = g.world.surface(MARK.x, MARK.z).y, beams = new Beams(), judges = new Judges(), blue = new THREE.Color(BLUE), gold = new THREE.Color(GOLD), raft = { x: MARK.x - MARK.half - 6, z: MARK.z };
    root.add(lane()); root.position.set(MARK.x, y, MARK.z); root.rotation.y = Math.PI / 2; judges.root.position.set(raft.x, y, raft.z); g.stage.scene.add(root, beams.mesh, judges.root); // +x of the lane is north
    let bumps = 0, pushed = 0, touch: { d: number; off: number } | null = null, t = 0, end = 0, tell = '';
    const say = (s: string) => { if (s !== tell) { tell = s; S.board!.say(s); } };
    const news = (n: News) => {
      if (end) return;
      const d = MARK.z - S.v.z;
      if (n.what === 'skip' || n.what === 'down') { if (!touch) { touch = { d, off: S.v.x - MARK.x }; const k = grade(0, 0, d, touch.off, 0); S.board!.pop(d > ZONE[0] ? 'Down early' : d < ZONE[1] ? 'Down late' : 'Down in the orange', `+${k.down + k.line}`, k.down > 12); audio.play(k.down > 20 ? 'ching' : 'pop', 0.7); } if (n.what === 'skip') { bumps++; S.board!.pop('Bounce', '−6', false); } } else if (n.what === 'splash' || n.what === 'thump' || n.what === 'wall') { bumps += 2; S.board!.pop('Ouch', '−12', false); }
    };
    const begin = () => { bumps = pushed = t = end = 0; touch = null; tell = ''; S.over = false; judges.hide(); card(g).close(); g.stage.lens(); S.board!.clear(); S.put(FROM); };
    const S: Sortie = new Sortie(g, 'Down on the star', FROM, {
      game: LANDING, board: [], again: begin, news, end: () => { root.removeFromParent(); (root.children[0] as THREE.Mesh).geometry.dispose(); beams.mesh.removeFromParent(); beams.dispose(); judges.dispose(); g.stage.lens(); },
      // The judges, from close by, for as long as they hold up their cards. Beside the result, or above it on a phone held upright.
      view: (_dt, cam) => { const k = judges.since; if (k < 0.15 || k > 3.1) { if (k > 3.1 && k < 3.3) g.stage.lens(); return false; } { const q = Math.max(g.hud.touch ? 1.12 : 1, 1.12 / cam.aspect), wide = q > 1.2 ? -0.22 : g.hud.touch ? -1.15 : 0.55; cam.position.set(raft.x + 3.6 * q, y + 0.85 + 0.4 * q, raft.z + 1.3 * q - wide); cam.lookAt(raft.x + 0.2, y + 1.53 - 0.55 * q, raft.z - wide); } if (cam.fov !== 48) { cam.fov = 48; cam.updateProjectionMatrix(); } return true; },
      update: (dt) => {
        const v = S.v, f = v.flight!, d = MARK.z - v.z, c = (a: number, z: number, h: number, q: THREE.Color, k: number) => beams.add(MARK.x + a, y + h, z, 26, q, k); t += dt;
        judges.update(dt, y);
        beams.clear(); for (const s of [MARK.half, -MARK.half]) { if (d > ENTRY) c(s, MARK.z - ENTRY, 15, blue, 0.9); c(s, MARK.z, 6.5, gold, d > ENTRY ? 0.45 : 0.9); } beams.done();
        if (end) { if ((end += dt) > 0.7 && judges.since < 0 && end < 1.5 && score >= 0) judges.show(score); if (end > 45) S.home(); return; }
        S.board!.set(`${Math.round(Math.max(0, f.over) * FT / 10) * 10} ft up`, d > 0 ? `${(Math.round((d * FT) / 10) * 10).toLocaleString('en-US')} ft` : 'Past it', `${Math.round(Math.abs(f.v) * 2.237)} mph`, 1 - d / 690);
        say(touch ? S.how('S brakes. Stop on the star, without the engine.', 'Slower brakes. Stop on the star, without the engine.', 'LT brakes. Stop on the star, without the engine.') : d > ENTRY + 30 ? 'Down starts at the blue gate' : d > ZONE[0] ? S.how('Hold C and S. Touch down in the orange.', 'Thumb down and Slower. Touch down in the orange.', 'Stick down and LT. Touch down in the orange.') : d > 0 ? 'Down now' : 'Past the star');
        if (touch && v.grounded && f.lever > 14) pushed += dt;
        if (v.grounded && f.wet && Math.abs(f.v) < 0.5 && touch) {
          const r = grade(d, v.x - MARK.x, touch.d, touch.off, bumps, pushed), feet = Math.round(Math.hypot(d, v.x - MARK.x) * FT), q = judge(g, LANDING, r.all), less: [string, string][] = [];
          end = 0.01; S.over = true; score = r.all;
          if (bumps) less.push([bumps > 1 ? 'Bounces' : 'A bounce', `−${6 * bumps}`]); if (r.engine) less.push(['Engine on the water', `−${r.engine}`]);
          S.board!.away(true);
          card(g).show({ title: 'Down on the star', big: `${r.all}`, unit: 'of 100', ...q, facts: [[feet < 8 ? 'On the star' : `${feet} ft from the star`, `${r.stop} of 60`], [touch.d > ZONE[0] ? 'Down early' : touch.d < ZONE[1] ? 'Down late' : 'Down in the orange', `${r.down} of 25`], ['Middle of the lane', `${r.line} of 15`], ...less], ...(r.all >= 95 ? { who: 'The gulls', says: 'have nothing to add.' } : {}) }, 40);
          audio.play(q.record ? 'level' : r.all > 60 ? 'found' : 'pop');
        } else if (d < -330 || t > 120) { end = 0.01; S.over = true; score = -1; S.board!.set('', 'Missed', ''); say(`That was the scenic way. ${S.how('R flies it again.', 'Again flies it once more.', 'R3 flies it again.')}`); }
      },
    });
    let score = -1;
  });
}
