import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { Rest } from '../../anim/rest';
import type { Pose } from '../../game/avatar';
import type { Game } from '../../game/game';
import { EYE } from '../../player/player';

const POSE: Pose = { hip: [-0.02, 0.53, 0], lean: -0.05, twist: 0, look: 0.04, hands: [[0.28, 0.585, 0.13], [0.28, 0.585, -0.13]], feet: [[0.42, 0.075, 0.11], [0.42, 0.075, -0.11]], toe: [0, 0], bend: [[-1, -0.3, 0.6], [-1, -0.3, -0.6]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.12, -0.12], [1, -0.12, 0.12]], seat: true };

/** Take a seat: the middle of the bench, the height of the floor, and the world yaw to look at. Looking round stays free.
 *  E, any step or a jump gets up again; a teleport ends it by itself. */
export function sit(g: Game, at: { x: number; y: number; z: number; yaw: number }, title = 'Bench') {
  const P = g.player, fx = -Math.sin(at.yaw), fz = -Math.cos(at.yaw), x0 = P.x, z0 = P.z;
  const life = new Rest();
  let t = 0, down = false;
  P.yaw = at.yaw; P.pitch = -0.02; P.autoRun = false;
  audio.play('mount', 0.6);
  const act = {
    title, keys: [key('KeyE', 'E', 'Stand up'), key('KeyV', 'V', 'View')],
    update: (dt: number) => {
      t = Math.min(1, t + dt * 1.8);
      const k = t * t * (3 - 2 * t), up = g.input.hit('KeyE');
      P.x = x0 + (at.x - x0) * k; P.z = z0 + (at.z - z0) * k; P.y = at.y;
      P.vx = P.vy = P.vz = 0;
      P.eyeY = at.y + EYE + (1.17 - EYE) * k;
      if (!up && !(t > 0.6 && (Math.hypot(...g.input.move()) > 0.3 || g.input.hit('Space')))) return;
      g.input.eat('KeyE'); g.input.eat('Space');
      // Back on both feet, a step in front of the bench.
      P.x = at.x + fx * 0.72; P.z = at.z + fz * 0.72; P.eyeY = at.y + 1.3;
      g.act = null;
    },
    pose: (dt: number) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, at.y, P.z); R.rotation.set(0, at.yaw + Math.PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: life.pose(dt, POSE, 'free', null, g.first) }); if (!down) { down = true; g.avatar.change(0.55); } }, // down at the speed of a person
  };
  g.act = act;
}
