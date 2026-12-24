import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { News } from '../../game/flight';
import { AFLOAT, near, Sortie } from './sortie';

export const TEACHER = 'Lucille', SOLO = 'solo';

interface Step {
  /** With keys, with fingers, with a controller; each with what to press. */
  how: () => [string, string[]]; tap: string; pad: [string, string[]];
  say: () => string;
  /** 0 to 1. */
  part: (dt: number) => number;
}

/** The first flight: five things, one after the other, each only as long as it takes. They are shown like the steps of the tutorial. */
export function lesson(g: Game) {
  near(g, AFLOAT.x, AFLOAT.z, () => {
    let i = -1, t = 0, turned = 0, low = 0, done = 0, hold = 0, part = 0;
    const seen = new Set<News['what']>();
    const S = new Sortie(g, 'First flight', AFLOAT, { update, news: (n) => { seen.add(n.what); }, skip: () => { if (i >= 0 && !done) next(); } }), v = S.v, f = v.flight!;
    const STEPS: Step[] = [
      { how: () => ['Hold it until the plane flies', ['W']], tap: 'Left thumb up until it flies', pad: ['Push it up until the plane flies', ['Left stick']], say: () => 'Point it at the lake and give it everything. It knows when to let go of the water.', part: () => (v.grounded ? Math.min(0.6, f.v / 40) : 0.6 + v.y / 22) },
      { how: () => (S.mouse ? ['Look to one side: it flies where you look', ['Mouse']] : ['Fly half a circle', ['A', 'D']]), tap: 'Thumb to one side: half a circle', pad: ['Fly half a circle', ['Left stick']], say: () => (S.mouse ? 'It goes where the ring is. So put the ring where you want to go, not on the building next to it.' : 'Now a turn. It leans by itself, and it levels out by itself when you let go.'), part: (dt) => { turned += Math.abs(f.turn) * dt; return turned / 2.4; } },
      { how: () => [S.mouse ? 'Climb to 250 ft, or look up' : 'Climb to 250 ft', ['Space']], tap: 'Thumb up climbs. Go to 250 ft', pad: ['Climb to 250 ft', ['Left stick up']], say: () => 'Up now. Climbing costs speed and coming down gives it back. That is the whole secret.', part: () => (v.y - low) / Math.max(20, 76 - low) },
      { how: () => ['Tap it once', ['Q']], tap: 'Tap Trick once', pad: ['Tap it once', ['A']], say: () => 'One roll. Everybody asks, so we may as well get it over with.', part: () => (seen.has('roll') || seen.has('loop') || seen.has('half') ? 1 : f.trick ? 0.5 : 0) },
      { how: () => ['Hold it, down to the water', ['C']], tap: 'Thumb down, down to the water', pad: ['Hold it down, to the water', ['Left stick down']], say: () => 'And down again. Keep holding, it flares by itself. The lake is large, you will not miss.', part: () => (v.grounded ? (Math.abs(f.v) < 4 ? 1 : 0.7 + 0.28 * (1 - Math.min(1, Math.abs(f.v) / 30))) : Math.min(0.7, (1 - f.over / Math.max(20, low)) * 0.7)) },
    ];
    function next() {
      if (i >= 0) audio.play('found', 0.7);
      if (++i < STEPS.length) { t = hold = part = 0; low = f.over; if (i === 3) seen.clear(); g.hud.line(TEACHER, STEPS[i].say(), 5); return; }
      done = 0.01; g.hud.setTask(null);
      g.hud.line(TEACHER, seen.has('splash') ? 'Wet, but down. That counts.' : 'Down, and in one piece. Both of you.');
      g.quests.complete(SOLO);
    }
    function update(dt: number) {
      t += dt;
      if (i < 0) { if (t > 0.6) next(); return; }
      if (done) { if ((done += dt) > 3.4) S.home(); return; }
      const s = STEPS[i], [text, keys] = s.how();
      part = Math.max(part, Math.min(1, s.part(dt)));
      g.hud.setTask({ text: g.hud.how(text, s.tap), keys, pad: s.pad, i, n: STEPS.length, p: part });
      if (part >= 1 && t > 0.8 && (hold += dt) > 0.3) next();
    }
  });
}
