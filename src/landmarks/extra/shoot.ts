import './extra.css';
import { audio } from '../../core/audio';
import { talk, type Voice } from '../../core/murmur';
import type { Act, Game } from '../../game/game';
import { frame } from '../baseball/frame';
import { key } from '../../core/input';
import { E } from '../shows/kit';
import type { AfricaReel } from './africa';
import type { HouseReel } from './house';
import { FPS, type Keys, STEP } from './plan';
import type { Reel } from './reel';
import { crank, real } from './score';
import { Studio } from './studio';
import { ORDER, type Print, Recorder, REELS, type Take, VERSION } from './takes';

export const CLEO: Voice = { hz: 205, quick: 1.15, rough: 0.35 }, LEM: Voice = { hz: 112, quick: 0.8 };
type Line = string | ((r: Reel) => string);
interface Scene { slate: string; does: string; tells: () => [string, string, string]; keys: [string, string, string][]; /** What Cleo shouts, by what happens in the scene. */ calls: Record<string, Line>; after: (r: Reel) => string }
const hits = (r: Reel) => r.log.filter((e) => e[1] === 'hit').length;
const SCENES: Record<string, Scene> = {
  plank: {
    slate: 'Scene one', does: 'Stand on the mark.', tells: () => ['C ducks. Space jumps.', 'Tap Duck. Tap Jump.', 'B ducks. A jumps.'], keys: [['KeyC', 'C', 'Duck'], ['Space', 'Space', 'Jump']],
    calls: { lunch: 'Lunch!', not: 'Not yet!', morning: 'Here comes the law. Mind your knees.', lunch2: 'Now it is lunch!' },
    after: (r) => (hits(r) === 0 ? 'You ducked. Somebody has to be hit, you know.' : hits(r) === 4 ? 'All four. I have worked with professionals who miss one.' : 'Good. Are you hurt? No? Good.'),
  },
  house: {
    slate: 'Scene two', does: 'Stand on the cross.', tells: () => ['A and D walk.', 'The stick walks.', 'The stick walks.'], keys: [['KeyA', 'A', 'Left'], ['KeyD', 'D', 'Right']],
    calls: { cross: 'Stand on the cross.', other: 'The other cross.', crack: 'That noise is normal.', still: 'Whatever you do, do not look up.', behind: (r) => ((r as HouseReel).fits ? 'Nobody move. That was the only house.' : 'That is lunch back there. Carry on.'), pull: 'Up with it! We can use that again.' },
    after: (r) => ((r as HouseReel).fits ? 'The window was the idea. The flowers were free.' : 'The window was over there. This is also good.'),
  },
  africa: {
    slate: 'Scene three', does: 'Africa. Creep up on the lion.', tells: () => ['D creeps. Let go while it looks.', 'Creep right. Let go while it looks.', 'Creep right. Let go while it looks.'], keys: [['KeyA', 'A', 'Back'], ['KeyD', 'D', 'Creep']],
    calls: { creep: 'It is on loan from the zoo. Creep up on it. Show us fear.', look: (r) => ((r as AfricaReel).log.filter((e) => e[1] === 'look').length < 3 ? 'Freeze!' : ''), scare: (r) => ((r as AfricaReel).scares === 1 ? 'Wonderful! Again, from the palm.' : 'Lovely. Once more.'), met: 'Nobody move. It is coming over.', chin: 'Hold that. Hold that.', fear: 'Fear! More fear!', snore: 'It is due back by five.' },
    after: (r) => ((r as AfricaReel).scares ? 'The lion was wonderful. You jump well.' : 'The lion was wonderful.'),
  },
};

/** An afternoon in front of the camera. The player looks through it, everything runs at the speed of the crank, and nothing is kept but the keys. */
export class Shoot {
  /** Seconds in this part, and which part: the slate, the scene, or a moment after it. */
  t = 0; at: 'slate' | 'roll' | 'after' | 'end' = 'slate'; n = 0; reel: Reel | null = null; readonly takes: Take[] = [];
  private rec = new Recorder(); private studio: Studio; private left = 0; private pictures = 0; private drawn = -1; private heard = 0; private over = false; private bye = false;
  private act: Act;
  readonly look;
  constructor(private g: Game, private at0: readonly [number, number], private snow: number, private done: (p: Print | null) => void) {
    this.look = { ...g.store.data.look }; this.studio = new Studio(this.look); void this.studio.ready(g.stage.renderer);
    const P = g.player, from = [P.x, P.y, P.z];
    this.act = g.act = {
      title: 'Extra wanted', game: 'extra', music: 'none', keys: this.keys(),
      update: (dt) => { P.x = from[0]; P.y = from[1]; P.z = from[2]; P.vx = P.vy = P.vz = 0; P.grounded = true; if (g.input.hit('KeyE')) { g.input.eat('KeyE'); this.stop(); g.hud.say('Cleo has already asked somebody else to fall down.'); return; } this.run(dt); },
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(from[0], from[1], from[2]); g.avatar.update(dt, 'stand', 0); },
      cancel: () => this.end(null),
    };
    frame(true); document.body.classList.add('filming'); g.stage.instead = (r, aspect) => { this.picture(r); this.studio.project(r, aspect); };
    this.slate();
  }
  private get scene() { return SCENES[ORDER[this.n]]; }
  private keys() { return [...this.scene.keys.map(([code, name, label]) => key(code, name, label)), E('Leave')]; }
  private slate() { const s = this.scene; this.at = 'slate'; this.t = 0; this.act.keys = this.keys(); this.act.note = s.slate; this.studio.title([s.slate], 54, [s.does, this.g.hud.how(...s.tells())]); if (this.n) this.say('Cleo', 'Next one. Places!'); }
  private say(who: 'Cleo' | 'Lem', line: string) { talk(this.g, who, line, who === 'Cleo' ? CLEO : LEM); }

  /** The keys as an actor understands them. */
  private asked(): Keys { const { input } = this.g, m = input.move(); return { left: m[0] < -0.35 || input.held('ArrowLeft') || input.held('KeyA'), right: m[0] > 0.35 || input.held('ArrowRight') || input.held('KeyD'), duck: input.held('KeyC') || input.held('ArrowDown'), jump: input.held('Space') || input.held('ArrowUp') }; }

  private run(dt: number) {
    if (dt <= 0) return; this.t += dt; audio.own(); const f = Math.floor(this.pictures); this.pictures += dt * FPS; if (Math.floor(this.pictures) !== f && this.at !== 'end') crank(Math.floor(this.pictures), 0.8);
    if (this.at === 'slate') { if (this.t > 3.1) { this.at = 'roll'; this.t = 0; this.reel = REELS[ORDER[this.n]](); this.rec = new Recorder(); this.left = 0; this.heard = 0; this.studio.cast.clear(); this.studio.cast.set.hole(null); } }
    else if (this.at === 'roll') {
      const R = this.reel!, k = this.asked(); this.left = Math.min(this.left + dt, 0.25); const was = R.t;
      while (this.left >= STEP && !R.over) { this.left -= STEP; this.rec.add(k); R.step(k); }
      if (R.t > was) R.pose(this.studio.cast, R.t - was);
      for (; this.heard < R.log.length; this.heard++) { const [, what, n] = R.log[this.heard], c = this.scene.calls[what]; real(what, n); const l = typeof c === 'function' ? c(R) : c; if (l) this.say('Cleo', l); }
      if (R.over) { this.takes.push({ id: R.id, keys: this.rec.keys }); this.at = 'after'; this.t = 0; this.say('Cleo', this.scene.after(R)); }
    } else if (this.at === 'after') { if (this.t > 3.4) { if (this.n + 1 < ORDER.length) { this.n++; this.slate(); } else { this.at = 'end'; this.t = 0; this.act.note = 'It is in the can'; this.act.keys = [E('Leave')]; this.studio.title(['Cut!'], 72); this.say('Cleo', 'That was terrible. Print it.'); } } }
    else if (this.t > 3.2 && !this.bye) { this.bye = true; this.say('Lem', 'Opens tonight.'); } else if (this.t > 6) this.stop(true);
  }

  /** One picture for the screen, twelve or sixteen times a second and not more: a crank has its own opinion about that. */
  private picture(r: import('three').WebGLRenderer) {
    const f = Math.floor(this.pictures); if (f === this.drawn) return; this.drawn = f; const S = this.studio, P = S.print, R = this.reel; P.frame = f; P.snow = this.snow; P.ix = P.iy = 0.5; P.iris = 1.2; P.flash = 0;
    const card = this.at === 'slate' || this.at === 'end' || !R; P.card = card ? 1 : 0; if (this.at === 'roll') { P.iris = 1.2 * Math.min(1, R!.t / 0.45); if (R!.t < 0.09) P.flash = 0.35; } else if (this.at === 'after') P.iris = 1.2 * Math.max(0, 1 - Math.max(0, this.t - 2.2) / 0.8);
    if (R && !card) { S.aim(R.lens(), R); S.settle(R); } S.take(r);
  }
  private stop(full = false) { const p: Print | null = full ? { v: VERSION, look: this.look, snow: this.snow, takes: this.takes } : null; if (this.g.act === this.act) this.g.act = null; this.end(p); }
  private end(p: Print | null) { if (this.over) return; this.over = true; frame(false); document.body.classList.remove('filming'); this.g.stage.instead = null; this.studio.dispose(); void this.at0; this.done(p); }
}
