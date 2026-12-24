import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { News } from '../../game/flight';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { near, Sortie } from './sortie';

export const LANDING = 'landing';
/** Between these two buoys it should come to a stop, on the way south past the jetty. */
export const MARK = { x: 1880, z: -640, half: 11 };
const FROM = { x: 1915, y: 46, z: -1330, yaw: Math.PI, v: 44 };
const GOLD = 0xffc83a;

/** Points for a landing: up to 60 for the place, up to 40 for how slowly and softly it came down. Holding it off until it is slow is the art. */
export function grade(along: number, across: number, sink: number, bumps: number, speed: number) {
  const far = Math.hypot(along, Math.max(0, Math.abs(across) - 3) * 1.2), place = 60 * Math.max(0, 1 - Math.max(0, far - 1.5) / 75) ** 1.35, soft = 40 * Math.max(0, 1 - Math.max(0, sink - 0.8) / 4) * Math.max(0.3, Math.min(1, 1 - (speed - 28.5) / 12)) * 0.72 ** bumps;
  return { place: Math.round(place), soft: Math.round(soft), all: Math.round(place) + Math.round(soft) };
}

/** The lane: a row of small floats on each side, closer together toward two tall yellow ones at the mark. */
function lane() {
  const S = new Shape();
  for (const s of [1, -1]) {
    for (const d of [30, 60, 90, 130, 180, 240]) { S.ball(d, 0.05, s * MARK.half, 0.5, 0.42, 0.5, 10, d % 60 ? 0xf6f3ea : 0xf0691e, M.GLOSS); }
    S.cyl(0, s * MARK.half, -0.5, 0.35, 1, 0.95, 14, 0x2b3236); S.tube([[0, 0.35, s * MARK.half], [0, 2.9, s * MARK.half], [0, 3.5, s * MARK.half]], [0.75, 0.55, 0.1], 14, GOLD, M.GLOSS); S.ball(0, 3.7, s * MARK.half, 0.16, 0.16, 0.16, 8, 0xffe08a, M.SIGN);
  }
  return solid(S);
}

export function landing(g: Game) {
  near(g, MARK.x, MARK.z - 200, () => {
    const root = new THREE.Group(), y = g.world.surface(MARK.x, MARK.z).y;
    root.add(lane()); root.position.set(MARK.x, y, MARK.z); root.rotation.y = Math.PI / 2; g.stage.scene.add(root); // +x of the lane is north, where one comes from
    let sink = 0, fast = 0, bumps = 0, touched = false, t = 0, end = 0;
    const listen = (n: News) => { if (end) return; if (n.what === 'skip' || n.what === 'down') { fast = Math.max(fast, S.v.flight!.v); sink = Math.max(sink, n.what === 'down' ? n.n : n.n * 3.5); if (n.what === 'skip') bumps++; else touched = true; } else if (n.what === 'splash' || n.what === 'thump' || n.what === 'wall') { sink = 9; bumps += 2; } };
    const begin = () => { sink = fast = bumps = t = end = 0; touched = false; S.over = false; S.put(FROM); S.note = 'Stop between the yellow buoys'; };
    const S: Sortie = new Sortie(g, 'Down on the mark', FROM, { again: begin, end: () => { root.removeFromParent(); (root.children[0] as THREE.Mesh).geometry.dispose(); const l = g.garage.pilot.onNews, k = l.indexOf(listen); if (k >= 0) l.splice(k, 1); }, update: (dt) => {
      const v = S.v, f = v.flight!; t += dt;
      if (end) { if ((end += dt) > 40) S.home(); return; }
      const d = v.z - MARK.z;
      if (!touched || !v.grounded) S.note = d < -5 ? `Mark in ${Math.round(-d * 3.281 / 10) * 10} ft` : 'Past the mark';
      if (v.grounded && f.wet && Math.abs(f.v) < 0.5 && touched) {
        end = 0.01; S.over = true;
        const r = grade(d, v.x - MARK.x, sink, bumps, fast), record = g.games.result(LANDING, r.all), feet = Math.round(Math.hypot(d, v.x - MARK.x) * 3.281);
        S.note = `${r.all} of 100: place ${r.place}, softness ${r.soft}`;
        audio.play(record ? 'level' : r.all > 60 ? 'found' : 'pop');
        g.hud.say(r.all >= 95 ? 'On the mark. The gulls hold up cards.' : `${feet} ft from the mark, ${bumps ? `${bumps} ${bumps > 1 ? 'bounces' : 'bounce'}` : 'no bounce'}. ${g.hud.how('R flies it again.', 'Again is on the button.')}`, 5);
      } else if (d > 420 || t > 120) { end = 0.01; S.over = true; S.note = 'Missed the lane'; g.hud.say(g.hud.how('That was the scenic way. R flies it again.', 'That was the scenic way. Again is on the button.'), 5); }
    } });
    S.note = 'Stop between the yellow buoys';
    g.garage.pilot.onNews.push(listen);
  });
}
