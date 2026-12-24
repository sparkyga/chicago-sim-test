import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { News } from '../../game/flight';
import { AFLOAT, near, Sortie } from './sortie';

export const TEACHER = 'Lucille', SOLO = 'solo';

/** The first flight: five things, one after the other, each only as long as it takes. */
export function lesson(g: Game) {
  near(g, AFLOAT.x, AFLOAT.z, () => {
    let i = -1, t = 0, turned = 0, was = 0, done = 0;
    const seen = new Set<News['what']>(), listen = (n: News) => { seen.add(n.what); }, how = (keys: string, touch: string, pad: string) => (g.hud.touch ? touch : g.input.padded ? pad : keys), mouse = () => !g.hud.touch && !g.input.padded && g.settings.flyByMouse;
    const S = new Sortie(g, 'First flight', AFLOAT, { update, end: () => { const l = g.garage.pilot.onNews, k = l.indexOf(listen); if (k >= 0) l.splice(k, 1); } }), v = S.v, f = v.flight!;
    g.garage.pilot.onNews.push(listen);
    const STEPS: { note: () => string; say: () => string; ok: (dt: number) => boolean }[] = [
      { note: () => how('Hold W until it flies', 'Push the thumb up until it flies', 'Push the stick up until it flies'), say: () => 'Point it at the lake and give it everything. It knows when to let go of the water.', ok: () => !v.grounded && v.y > 9 },
      { note: () => (mouse() ? 'Look to one side and hold it there' : how('Hold A or D: half a circle', 'Thumb to one side: half a circle', 'Stick to one side: half a circle')), say: () => (mouse() ? 'It goes where you look. So look where you want to go, not at the building next to it.' : 'Now a turn. It leans by itself, and it levels out by itself when you let go.'), ok: (dt) => { turned += Math.abs(f.turn) * dt; return turned > 2.4; } },
      { note: () => how('Space climbs. Get to 250 ft', 'Thumb up climbs. Get to 250 ft', 'Stick up climbs. Get to 250 ft'), say: () => 'Up now. Climbing costs speed and coming down gives it back. That is the whole secret.', ok: () => v.y > 74 },
      { note: () => how('Tap Q', 'Tap Trick', 'Tap A'), say: () => 'One roll. Everybody asks, so we may as well get it over with.', ok: () => seen.has('roll') || seen.has('loop') || seen.has('half') },
      { note: () => how('Hold C down to the water', 'Thumb down to the water', 'Stick down to the water'), say: () => 'And down again. Keep holding, it flares by itself. The lake is large, you will not miss.', ok: () => v.grounded && f.wet && Math.abs(f.v) < 4 },
    ];
    const go = (n: number) => { i = n; t = 0; was = f.over; const s = STEPS[i]; S.note = s.note(); g.hud.line(TEACHER, s.say()); if (n === 3) seen.clear(); };
    function update(dt: number) {
      t += dt;
      if (i < 0) { if (t > 0.6) go(0); return; }
      if (done) { if ((done += dt) > 3.4) S.home(); return; }
      S.note = STEPS[i].note();
      if (!STEPS[i].ok(dt) || t < 0.8) return;
      audio.play('found', 0.7);
      if (i + 1 < STEPS.length) { go(i + 1); return; }
      done = 0.01; S.note = 'Down and dry';
      g.hud.line(TEACHER, was >= 0 && seen.has('splash') ? 'Wet, but down. That counts.' : 'Down, and in one piece. Both of you.');
      g.quests.complete(SOLO);
    }
  });
}
