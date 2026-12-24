import { audio } from '../core/audio';
import type { Game } from '../game/game';
import { EMOTES, type Emote } from '../game/emotes';
import { rows } from '../ui/kit';
import { ORK } from './seventeen/gesture';
import { Buoy } from './seventeen/buoy';
import { ASIDE, Choir, RAIL } from './seventeen/choir';
import { OUT, Outing } from './seventeen/outing';
import { LAST, STRAYS } from './seventeen/plan';
import { SCENES } from './seventeen/scenes';
import { ork } from './seventeen/voice';
import { VOICES } from './zoo/voices';

const { hypot, PI } = Math, ALL = STRAYS.length, XP = 25;

/** Party of seventeen. A story they tell about the zoo has sea lions that walked out long ago and were found in a restaurant on Clark Street, all but one. How many
 *  and when is not certain, so nobody here says it as a fact. In the game they are out again: one in every neighborhood but its own, each with a single note. Whoever is greeted goes home, and at home they sing. */
export function seventeen(g: Game) {
  const c = () => g.store.data.counts, isHome = (n: number) => !!c()[`lion:${n}`], home = () => STRAYS.filter((s) => isHome(s.n)).map((s) => s.n), out = () => STRAYS.filter((s) => !isHome(s.n)).map((s) => s.hood);
  if (!EMOTES.some((e: Emote) => e.id === ORK.id)) EMOTES.push(ORK);
  const missing = () => { const o = out(); return o.length ? `Still out: ${o.join(', ')}.` : g.quests.has('seventeen') ? 'All home. The song still ends early.' : 'All home. They look as if they were waiting for something.'; };
  g.quests.add({
    id: 'seventeen', name: 'Party of seventeen', xp: 300, x: RAIL[0], z: RAIL[1], look: [1294, -167], count: () => `${home().length} of ${ALL}`,
    get what() { const n = home().length; return !n ? 'Seventeen sea lions got out of the zoo. One latch. There is one in every other neighborhood, and it can be heard before it is seen. Who has seen one calls the zoo: see Finds.' : n < ALL ? `Seventeen sea lions got out of the zoo. Say hello, and they go home. ${missing()}` : 'All seventeen are home, on the rocks of the seal pool. Go and listen.'; },
  }, { id: 'eighteen', name: 'The eighteenth', secret: true, xp: 200, x: LAST.at[0], z: LAST.at[1], hint: 'Somebody barks out on the lake at night.', what: 'Never heard from again, as the story goes. Heard from once.' });
  g.news.add({ id: 'seventeen', ad: 'LOST: 17. Reward: 17 barks. Ask at the seal pool, not about the latch.', head: 'SEA LIONS HOME. SONG ENDS EARLY.' }, { id: 'eighteen', ad: 'HEARD: one bark, far out, after dark. It was not ours. The zoo.', head: 'LATE REPLY FROM THE LAKE', when: (d) => !!d.quests.seventeen });
/** Somebody has called about it: from a neighborhood where the player has been, or Inez has passed it on. */
  const called = (n: number) => g.store.data.hoods.includes(STRAYS[n - 1].hood) || !!c()[`lioncall:${n}`];
  g.pages.add({ id: 'seventeen', title: 'Party of seventeen', into: 'finds', when: () => STRAYS.some((q) => isHome(q.n) || called(q.n)), count: () => `${home().length} of ${ALL}`, build: () => rows(...STRAYS.map((s) => ({ name: s.hood, text: isHome(s.n) ? SCENES[s.n].line : called(s.n) ? SCENES[s.n].call : 'Out. Nobody has called from there yet. Go and have a look.', done: isHome(s.n), side: isHome(s.n) ? 'Home' : 'Out' })), ...(g.quests.has('eighteen') ? [{ name: 'Lake Michigan', text: 'It has a buoy. Nobody asks it to come home.', done: true, side: 'Heard from' }] : [])) });

  const choir = new Choir(g, home, () => { g.quests.complete('seventeen'); buoy.changed(); }), buoy = new Buoy(g, () => g.quests.has('seventeen'), () => g.quests.complete('eighteen'));
  const met = (n: number) => { if (isHome(n)) return; c()[`lion:${n}`] = 1; g.store.touch(); const k = home().length; g.progress.gain(XP, k === ALL ? 'All seventeen are on their way home' : `${k} of ${ALL} on the way home`); choir.changed(); if (k === 1) after = 6.5; };
  /** Something to add once it is off. */
  let after = 0;
  for (const s of STRAYS) g.sites.add({ id: `seventeen-${s.n}`, x: s.at[0], z: s.at[1], r: s.n === 2 ? 58 : s.n === 15 || s.n === 9 ? 150 : 120, build: () => (isHome(s.n) ? {} : new Outing(g, s, SCENES[s.n], met).built()) });
  // Nothing of the map's stands where they stand: parked cars, bins, and one tree in front of the wind tunnel.
  const clear = (n: number, r: number, o: Parameters<typeof g.world.clearing>[1]) => { const [x, z] = STRAYS[n - 1].at; g.world.clearing([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], o); };
  for (const n of [1, 5, 8, 10, 11, 12, 17]) clear(n, n === 1 ? 3.6 : 2.2, { trees: false }); clear(13, 4.4, {}); clear(14, 5, { trees: false, furniture: false, cars: false, swept: true });
  // A save that is begun again brings them out again.
  let was = home().length;

  const inez = g.locals.list.find((l) => l.id === 'zoo-keeper');
  if (inez) {
    const { x, z, yaw, hours } = inez; let by = false;
    const news = () => { const n = home().length; return !n ? 'Seventeen. One latch. I do not want to talk about the latch.' : n < 9 ? `${n} back. They come in by themselves and act as if nothing had happened.` : n < ALL ? `${n} back. Listen to them go through it, with a rest for everybody who is out. It is almost something.` : g.quests.has('seventeen') ? 'They stop at the same place every time. I count one, two, three and there is nobody.' : 'All seventeen. They will not look at me. I think they want an audience.'; };
    inez.lines.unshift(news); inez.lines.splice(2, 0, news); // the first line is said only once
    inez.lines.splice(4, 0, () => (g.quests.has('seventeen') ? 'In the old story there was one more. It went on to the lake. People like to add that part.' : 'They tell a story here: sea lions that walked out, long ago, and sat down in a restaurant on Clark Street. I used to laugh.'));
    // She has the telephone. The nearest one that is still out, and that nobody knows of.
    const then = inez.then;
    inez.then = () => {
      then?.(g); const P = g.player, o = STRAYS.filter((s) => !isHome(s.n)), f = (l: typeof o) => l.sort((a, b) => hypot(a.at[0] - P.x, a.at[1] - P.z) - hypot(b.at[0] - P.x, b.at[1] - P.z))[0], q = f(o.filter((s) => !called(s.n))) ?? f(o); if (!q) return;
      void g.ask('Inez', 'Somebody called about one of them. Do you want to hear it?', ['Please'], 'Not now').then((a) => { if (a !== 0) return; c()[`lioncall:${q.n}`] = 1; g.store.touch(); g.hud.line('Inez', `${q.hood}. ${SCENES[q.n].call}`, 7); });
    };
    // For the concert she comes to the rail, whatever the hour.
    g.each.push(() => { const to = choir.ready || choir.show !== null; if (to === by) return; const P = g.player, near = Math.min(hypot(P.x - x, P.z - z), hypot(P.x - ASIDE[0], P.z - ASIDE[1])); if (choir.show !== null || near < 45) return; by = to; [inez.x, inez.z, inez.yaw] = to ? [ASIDE[0], ASIDE[1], PI] : [x, z, yaw]; inez.hours = to ? undefined : hours; });
  }
  const dot = g.locals.list.find((l) => l.id === 'dot'); dot?.lines.unshift(() => (isHome(2) ? 'Row five, seat eleven is free again. It smells of the sea in there, dear.' : 'Row five, seat eleven. He paid in herring.'));

  g.onEmote.push((id) => {
    const P = g.player; if (id === 'wave') { for (const o of OUT.values()) if (o.waved) { o.hello(); return; } if (buoy.waved) buoy.hello(); return; }
    if (id !== ORK.id) return; // the real ones answer
    ork([60, 64, 65, 67, 69, 72][Math.floor(Math.random() * 6)] - 5, 0.55, { long: 0.16 + Math.random() * 0.2, at: 0.62, size: 0.8, clean: 0.15 });
    const d = hypot(P.x - RAIL[0], P.z - RAIL[1]); if (d < 60 && !choir.answer()) reply = 1.6; for (const o of OUT.values()) if (o.near < 45 && o.phase === 'waits' && !o.asleep) { o.mind.reply = 1; replies.push([1.5, o]); }
  });
  let reply = 0; const replies: [number, Outing][] = [];
  g.each.push((dt) => {
    if (!(dt > 0)) return; const n = home().length; if (n < was) { for (const id of [...g.sites.live.keys()]) if (id.startsWith('seventeen') || id === 'eighteen') g.sites.drop(id); } was = n;
    if (after > 0 && (after -= dt) <= 0) g.hud.say('It knows the way. It just likes to be asked.', 4.5);
    if (reply > 0 && (reply -= dt) <= 0) VOICES.seal(audio.near(RAIL[0], RAIL[1], 70)); for (const q of replies) if ((q[0] -= dt) <= 0 && q[1].phase === 'waits') q[1].L.bark({ level: 0.9 }); if (replies.length) for (let i = replies.length - 1; i >= 0; i--) if (replies[i][0] <= 0) replies.splice(i, 1);
  });
}
