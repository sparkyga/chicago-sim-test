import { U } from '../render/materials';
import type { Game } from './game';

interface Step { text: string; /** The same for fingers. */ tap: string; keys: string[]; /** The same for a controller, with its buttons. */ pad: [string, string[]]; /** 0..1 */ done: (dt: number) => number; /** Is the vehicle there that the step before has fetched? */ has?: () => boolean }

/** Seven short things to try. Each one ends when it has been done. */
export class Tutorial {
  running = false;
  private i = 0;
  private hold = 0;
  /** How far each step has come, and the metres covered for those that count them. Whoever takes the bike before being told has done that step already. */
  private p: number[] = [];
  private a: number[] = [];
  private steps: Step[];

  constructor(private g: Game) {
    const P = g.player, G = g.garage, go = (j: number, need: number, ok: () => boolean) => (dt: number) => { if (ok()) this.a[j] += Math.hypot(P.vx, P.vz) * dt; return this.a[j] / need; };
    this.steps = [
      { text: 'Look around', tap: 'Drag on the right side to look around', keys: ['Mouse'], pad: ['Look around', ['Right stick']], done: () => Math.min(1, g.looked / 2.2) },
      { text: 'Walk a little. Shift runs, Space jumps.', tap: 'Walk with your left thumb', keys: ['W', 'A', 'S', 'D'], pad: ['Walk a little. Press the stick to run, A jumps.', ['Left stick']], done: go(1, 14, () => !g.act) }, // or ride, for those who found the bike first
      { text: 'Get your bike', tap: 'Tap Rides and pick the bike', keys: ['1'], pad: ['Open the garage and get your bike', ['Up']], done: () => (G.def?.id === 'bike' ? 1 : 0) },
      { text: 'Ride it. E gets you off, H rings the bell.', tap: 'Ride it. The left thumb steers.', keys: ['W'], pad: ['Ride it. X gets you off, LB rings the bell.', ['Left stick']], has: () => G.def?.id === 'bike', done: go(3, 45, () => G.def?.id === 'bike') },
      { text: 'Put on the jetpack', tap: 'Tap Rides again and put on the jetpack', keys: ['2'], pad: ['Open the garage again and put on the jetpack', ['Up']], done: () => (G.def?.id === 'jetpack' ? 1 : 0) },
      { text: 'Hold Space to rise and C to come down', tap: 'Hold Up to rise and Down to come down', keys: ['Space', 'C'], pad: ['Hold A to rise and B to come down', ['A', 'B']], has: () => G.def?.kind === 'pack', done: () => (G.def?.kind === 'pack' && !G.current!.grounded ? Math.min(1, (P.y - g.world.surface(P.x, P.z).y) / 25) : 0) },
      { text: 'Open the map. Click any spot to drop a pin, then teleport to it.', tap: 'Open the map. Tap any spot to drop a pin, then teleport to it.', keys: ['M'], pad: ['Open the map. A drops a pin in the middle, then teleport to it.', ['Back']], done: () => (g.mapOpened ? 1 : 0) },
    ];
  }

  /** The first steps, when nothing else should ask for attention. */
  get early() { return this.running && this.i < 2; }

  begin() { this.running = true; this.i = 0; this.hold = 0; this.a = this.steps.map(() => 0); this.p = this.steps.map(() => 0); this.g.looked = 0; this.g.mapOpened = false; }

  /** End it, with the small reward only if it was finished. */
  stop(finished: boolean) {
    if (!this.running) return;
    this.running = false;
    this.g.hud.setTask(null);
    const d = this.g.store.data, first = !d.tutorial;
    d.tutorial = true;
    this.g.store.touch();
    if (finished && first) this.g.progress.gain(50, 'Basics done'); else this.g.progress.check();
    this.g.hud.say(finished ? 'That is all of it. On the map, green marks are quests and flags are races. XP unlocks vehicles.' : this.g.hud.how('Skipped. All keys are listed under Esc.', 'Skipped. Menu has the controls.'), 6);
    // Many come in the evening, and the beach is dark then.
    if (first && U.uNight.value > 0.6) this.g.hud.say(this.g.hud.how('It is night in Chicago. N brings daylight.', 'It is night in Chicago. Tap the clock for daylight.'), 6);
  }

  update(dt: number) {
    if (!this.running) return;
    // A game, a seat or a flight has the player: the next step waits for the end of it and is not in the way.
    if (this.g.act) { this.g.hud.setTask(null); return; }
    if (this.g.input.hit('Backspace')) { this.stop(false); return; }
    for (let j = this.i; j < this.steps.length; j++) this.p[j] = Math.max(this.p[j], Math.min(1, this.steps[j].done(dt)));
    const s = this.steps[this.i], p = this.p[this.i];
    // Pressed twice, got off, or jumped to another place: the bike or the jetpack is gone. Say how to get it back, then go on where it was left.
    const show = p < 1 && s.has && !s.has() ? this.steps[this.i - 1] : s;
    this.g.hud.setTask({ text: this.g.hud.how(show.text, show.tap), keys: show.keys, pad: show.pad, i: this.i, n: this.steps.length, p });
    if (p >= 1 && (this.hold += dt) > 0.45) {
      this.hold = 0;
      while (this.p[this.i] >= 1) this.i++;
      if (this.i >= this.steps.length) this.stop(true);
    }
  }
}
