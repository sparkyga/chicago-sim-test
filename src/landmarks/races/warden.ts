import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Race, Scene } from '../../game/race';
import { People, WEAR } from '../../render/people';

/** On the end of a dock, a few metres from the buoy everybody cuts. */
const POST: [number, number] = [840.6, -2742.4];
const SAYS = ['“No wake!”', '“I said: no wake!”', '“That was a wake!”', '“You again!”', '“There is a sign!”', '“I know your boat!”', '“Slower! It is a harbor!”'];

/** The harbormaster. The sign says no wake, and somebody has to say it as well. It changes nothing. */
export function warden(g: Game, _r: Race): Scene {
  const W = g.world, crew = new People(1, 170, 40), f = () => W.floor(POST[0], POST[1], W.surface(POST[0], POST[1]).y + 1.6), runs = g.races.runs(_r.course.id);
  const who = crew.add({ x: POST[0], y: f().y, z: POST[1], yaw: Math.PI / 2, mode: 'stand', folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x5d6f80, low: 0x3a4048, accent: 0xe08a1e, wear: WEAR.vest | WEAR.cap } });
  let said = 0;
  return { root: crew.root, update(_dt, r) {
    const { x, z } = r.spot, d = Math.hypot(x - who.x, z - who.z), at = f();
    who.hidden = at.kind === 'water'; who.y = at.y;
    if (r.state === 'lights') said = 0;
    if (d < 90) who.yaw = Math.atan2(who.x - x, who.z - z);
    who.mode = r.state !== 'run' || d > 85 ? 'stand' : said && r.t - said > 2.4 ? 'point' : 'shout';
    if (!said && !who.hidden && d < 42 && r.state === 'run') { said = r.t; r.say(SAYS[(runs + r.misses) % SAYS.length], 2.2); for (const [at, f, to] of [[0, 2300, 2500], [0.2, 2500, 2200]] as const) audio.tone(f, 0.06, 0.16, 'square', at, 0.02, to); }
    crew.update(g.stage.camera.position);
  }, dispose() { crew.dispose(); } };
}
