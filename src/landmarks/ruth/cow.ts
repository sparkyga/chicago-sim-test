import type { Quad, Stance } from '../../anim/quad';
import type { Skeleton } from '../../anim/skeleton';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { body } from '../zoo/kinds';
import type { Beast } from '../zoo/rig';
import { stance } from '../zoo/stances';
import { VOICES } from '../zoo/voices';

/** From the first breath to the moo, and how long the hen looks: she turns with the breath and back when the moo is out. */
export const BREATH = 1.35, LOOK = 1.9, MOO = 1.9;
/** Seconds from one moo to the next. */
const PAUSE = [27, 37] as const;

/** The cow behind the booth. She grazes, and every half minute or so she draws a deep breath and says it. */
export class Cow {
  readonly rig: Quad; private readonly k: Skeleton; readonly size = 1;
  /** Seconds since she began to breathe in, or -1. */ t = -1;
  /** Until the next one. */ wait = 14;
  private all = Math.random() * 40; private mooed = false; private puff = 0; private turn = 0;
  asleep = false;
  constructor(private g: Game, readonly beast: Beast, readonly x: number, readonly z: number, readonly a: number, private ground: (x: number, z: number) => number, private rnd: () => number = Math.random) {
    const b = body('cow', 0); this.rig = b.move(this.size) as Quad; this.k = b.bones as Skeleton; beast.puppet = this.rig.P; beast.size = this.size; beast.x = x; beast.z = z; beast.a = a; beast.y = ground(x, z); [beast.x, , beast.z] = this.mid(b.mid);
    this.rig.want = this.now(); this.rig.place(...this.mid(b.mid), a, ground);
  }
  private mid(m: number): [number, number, number] { return [this.x + Math.cos(this.a) * m, this.beast.y, this.z - Math.sin(this.a) * m]; }
  /** Is this the time in which the hen has eyes for nothing else? */
  get calls() { return this.t >= 0.12 && this.t < LOOK; }
  /** Draw the breath now. */
  breathe() { this.t = 0; this.mooed = false; const L = this.near(); audio.hiss(260, 0.9, 0.34 * L, 1.35, 0, 1.15, 'bandpass', 980); audio.hiss(2100, 0.7, 0.05 * L, 1.2, 0.05, 1.0, 'bandpass', 3400); }
  /** Loud, as if she stood beside one: that is the hint. */
  private near() { return Math.min(1, audio.near(this.x, this.z, 46) * 1.5); }
  private now(): Partial<Stance> {
    if (this.asleep) return stance('grazer', 'sleep', this.k, this.all);
    const t = this.t; if (t < 0) return this.wait < 3.2 ? { neck: 0.12, head: 0.05 } : stance('grazer', 'graze', this.k, this.all);
    if (t < BREATH) { const k = t / BREATH; return { neck: 0.10 + 0.26 * k, head: 0.05 + 0.30 * k, bx: -0.05 * k, ears: 0.5 * k, jaw: 0.05, arch: -0.05 * k, wide: 0.12 * k }; }
    const e = Math.min(1, (t - BREATH) / 0.15) * Math.min(1, Math.max(0, (BREATH + MOO - t) / 0.35)); return { neck: 0.14 + 0.06 * e, head: 0.12 + 0.36 * e, jaw: 0.42 * e, bx: 0.05 * e, ears: -0.25 * e };
  }
  update(dt: number, few: boolean) {
    if (!(dt > 0)) return; this.all += dt; const { g } = this;
    if (!this.asleep) {
      if (this.t < 0) { if ((this.wait -= dt) <= 0) this.breathe(); } else {
        this.t += dt;
        if (!this.mooed && this.t >= BREATH) { this.mooed = true; VOICES.moo(Math.min(1, this.near() * 0.9)); }
        // What went in comes out again, and one sees it when it is cold.
        if (this.t > BREATH && this.t < BREATH + 1.2 && (this.puff -= dt) < 0) { this.puff = 0.07; const [x, y, z] = this.nose(), cold = g.stage.conditions.snowCover > 0.1 || [11, 0, 1, 2].includes(g.stage.conditions.time.getUTCMonth()) ? 1 : 0.25; g.fx.add(x, y, z, Math.cos(this.a) * 0.9 + (Math.random() - 0.5) * 0.3, 0.25, -Math.sin(this.a) * 0.9 + (Math.random() - 0.5) * 0.3, 1.1, 0.10, 0xf4f8fb, 0.34 * cold, 0.5, -0.05); }
        if (this.t > BREATH + MOO) { this.t = -1; this.wait = PAUSE[0] + this.rnd() * (PAUSE[1] - PAUSE[0]); }
      }
    }
    if (few && ++this.turn % 2 && this.t < 0) return;
    const R = this.rig; R.want = this.now(); R.rests = this.asleep; R.rate = this.t >= 0 ? 7 : 3; R.eye = this.t >= 0 ? 0 : null; R.eyeUp = 0; R.update(few && this.t < 0 ? dt * 2 : dt, ...this.mid(body('cow', 0).mid), this.a, this.ground);
  }
  /** Where her breath comes out. */
  nose(): [number, number, number] { const { k, rig: R, beast: b } = this, p = R.P.at(k.head, k.mouth[0], k.mouth[1], 0); return [p.x + b.x, p.y + b.y, p.z + b.z]; }
}
