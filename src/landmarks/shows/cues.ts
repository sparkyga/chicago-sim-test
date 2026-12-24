import * as THREE from 'three';
import type { Act, Game } from '../../game/game';
import { sit, type P3, type Seat } from './kit';

/** Something that happens at a second of a show: a curtain, a sound, a line of talk. */
export type Cue = [second: number, run: () => void];

/** Runs each cue once, in order. `skip` runs what lies before `to` at once. */
export class Cues {
  /** Seconds since the beginning. */
  t = 0;
  /** True while `skip` catches up: whatever makes a sound or speaks stays quiet then. */
  skipping = false;
  private list: Cue[];
  private i = 0;

  /** In any order; those of the same second keep theirs. */
  constructor(list: Cue[]) { this.list = [...list].sort((a, b) => a[0] - b[0]); }

  /** Every frame. */
  run(dt: number) { this.t += dt; while (this.i < this.list.length && this.list[this.i][0] <= this.t) this.next(); }

  /** Go on from this second, never back. */
  skip(to: number) {
    if (to <= this.t) return;
    this.skipping = true;
    while (this.i < this.list.length && this.list[this.i][0] < to) this.next();
    this.skipping = false;
    this.t = Math.max(this.t, to);
  }

  rewind() { this.t = 0; this.i = 0; }

  /** It counts as done before it runs, and one that breaks does not take the rest of the show with it. */
  private next() { const [s, f] = this.list[this.i++]; try { f(); } catch (e) { console.error(`cue at ${s} s`, e); } }
}

/** A seat, and what is shown to whoever sits there. */
export type Showing = Omit<Seat, 'done' | 'view'> & {
  /** As in a `Seat`, with the seconds of the show. */
  view?: (dt: number, cam: THREE.PerspectiveCamera, t: number) => boolean;
  cues?: Cue[];
  /** Seconds. After that the player stands up by themselves, unless `stay`. */
  length: number;
  /** Stay seated when it is over, until the player gets up. */
  stay?: boolean;
  /** Always runs once, however it ends. `full`: it was seen to the end. */
  done?: (full: boolean) => void;
};

/** Sit down (`sit` of shows/kit.ts) and be shown something. It goes on only while the player sits there with no menu open. All times that `update`, `view`
 *  and `pose` get are those of the show. In first person the camera is at the sitter's eyes; `view` may add a `lean`, or place the camera itself.
 *  The act that comes back also has the `cues`, to skip in them. */
export function show(g: Game, s: Showing): Act & { cues: Cues } {
  const cues = new Cues(s.cues ?? []), P = g.player;
  let full = false, own = false;
  const act = sit(g, {
    ...s,
    update: (dt) => {
      cues.run(dt);
      const up = s.update?.(dt, cues.t);
      full ||= cues.t >= s.length;
      return up || (full && !s.stay);
    },
    pose: s.pose && (() => s.pose!(cues.t)),
    view: (dt, cam) => {
      own = !!s.view?.(dt, cam, cues.t);
      if (own || !g.first) return own;
      g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch);
      return g.under(dt, cam.position);
    },
    done: () => s.done?.(full),
  }) as Act & { cues: Cues };
  // In first person one sees one's own knees, and a camera somewhere else sees who sits there. One that the show has put where the head is sees neither.
  const pose = act.pose!, eye = g.stage.camera.position;
  act.pose = (dt) => { pose(dt); if (own && Math.hypot(eye.x - P.x, eye.y - P.eyeY, eye.z - P.z) < 0.5) g.avatar.root.visible = false; };
  act.music = 'none';
  act.cues = cues;
  return act;
}

const ahead = new THREE.Vector3();
/** Lean the lens in until a picture `w` by `h` metres at `to` fills the view on this screen, as the Music Box does. `k` 0 to 1. Call it from `view`,
 *  every frame, whether that places the camera or not. Puts the lens back when the act ends. It lets go while the player looks elsewhere, and does
 *  nothing for the usual camera behind the player, whose head would be in the picture. */
export function lean(g: Game, cam: THREE.PerspectiveCamera, to: P3, w: number, h: number, k: number) {
  const x = to[0] - cam.position.x, y = to[1] - cam.position.y, z = to[2] - cam.position.z, d = Math.hypot(x, y, z);
  if (d < 0.1 || !(k > 0)) return;
  ahead.set(0, 0, -1).applyQuaternion(cam.quaternion);
  // Past the edge of the picture there is half a radian to turn away in.
  const off = Math.acos(Math.min(1, (ahead.x * x + ahead.y * y + ahead.z * z) / d)) - Math.atan(Math.hypot(w, h) / 2 / d), f = Math.min(1, Math.max(0, (0.6 - off) / 0.45));
  g.closer.fov = (2 * Math.atan(Math.max((h / 2) * 1.16, ((w / 2) * 1.1) / cam.aspect) / d) * 180) / Math.PI;
  g.closer.k = Math.min(1, k) * f * f * (3 - 2 * f);
}
