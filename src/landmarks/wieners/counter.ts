import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Carry, Dish } from './food';

const WHO = 'Ro';
const HELLO = ['Next. That is you.', 'There is a line. You are the line. Go.', 'What do you want. Besides attention.', 'Speak up. The grill is louder than you.', 'Read the board or use your words. Either one.', 'You are blocking my view of nobody. Order.'];
const AGAIN = ['Oh good, you again.', 'You came back. On purpose.', 'My favorite customer. I say that to the pigeons too.'];
const NO = ['Ketchup. On a hot dog. In this city. Start over.', 'Still no. It is in a locked case for your own good. Start over.', 'I am not mad. I am telling everyone. Start over.', 'One word. It starts with every and ends with thing.'];
const TOP = ['What goes on it? Think before you talk.', 'And on it? Careful.', 'On it. Say it like you live here.'];

/** Takes an order. Rude, quick, and never about anything that matters. */
export class Counter {
  busy = false;
  private hi = 0; private no = 0; private top = 0;
  constructor(private g: Game, private carry: Carry) {}

  private hiss() { audio.hiss(3200, 0.7, 0.14, 0.7, 0, 0.04); audio.play('ching', 0.5); }
  private hand(d: Dish, line: string) { this.carry.give(d); this.hiss(); this.g.hud.line(WHO, line, 5.5); }

  async order() {
    const { g, carry } = this;
    if (this.busy) return;
    if (carry.dish) { g.hud.line(WHO, 'You have two hands and one job. Eat that first.'); return; }
    this.busy = true;
    let line = g.quests.has('hotdog') && this.hi % 3 === 0 ? AGAIN[Math.floor(this.hi / 3) % AGAIN.length] : HELLO[this.hi % HELLO.length];
    this.hi++;
    try {
      for (;;) {
        const what = await g.ask(WHO, line, ['Char dog', 'Cheese fries', 'Lemonade'], 'Still thinking');
        if (what === null) { if (g.settled && !g.act) g.hud.line(WHO, 'Take your time. I only work here.', 3.5); return; }
        if (what === 1) { this.hand('fries', 'Cheese fries. Finally, a vegetable. Next.'); return; }
        if (what === 2) { this.hand('lemonade', 'Lemonade. Living on the edge. Next.'); return; }
        const on = await g.ask(WHO, TOP[this.top++ % TOP.length], ['Ketchup', 'Everything', 'Just mustard', 'Nothing'], 'Still thinking');
        if (on === null) { if (g.settled && !g.act) g.hud.line(WHO, 'And there it goes. A quitter.', 3.5); return; }
        if (on === 1) {
          g.quests.complete('hotdog'); // first, so that the line stays below the messages about unlocks
          this.hand('everything', 'Mustard, relish, onion, tomato, pickle, sport peppers, celery salt. Somebody raised you right.');
          return;
        }
        if (on === 2) { this.hand('mustard', 'Mustard. Wild night for you. Next time say everything.'); return; }
        if (on === 3) { this.hand('plain', 'Plain. The pickle is taking it personally. Next time say everything.'); return; }
        audio.play('nope');
        line = NO[Math.min(this.no++, NO.length - 1)];
      }
    } finally { this.busy = false; }
  }
}
