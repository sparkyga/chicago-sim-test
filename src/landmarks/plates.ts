import * as THREE from 'three';
import type { Act } from '../game/game';
import { QUESTS, type Quest } from '../game/quests';
import { el } from '../ui/dom';
import { rows } from '../ui/kit';
import { bench, benchAt, manner, sitting } from './benches';
import { basket } from './plates/basket';
import { bus } from './plates/bus';
import { geese } from './plates/geese';
import { hat } from './plates/hat';
import { leash } from './plates/leash';
import { NOOKS, type NookId } from './plates/list';
import { martha, pedestal } from './plates/martha';
import { moving } from './plates/moving';
import { own } from './plates/own';
import { plate, Reader, rubbing, Shine } from './plates/plate';
import { race } from './plates/race';
import { type City, type Play, Stage } from './plates/stage';
import { train } from './plates/train';
import { KEPT } from './street/closed';

/** Nine benches with a brass plate. One sits down, reads it, stays, and something comes by that was made for this bench. */
const PLAYS: Record<NookId, (s: Stage) => Play> = { geese, race, bus, train, moving, hat, leash, basket, martha };
/** Seconds to read the plate in, and until it begins. */
export const READ = 4.4, WAIT = 5.2;
/** The map has no bench there, or not close enough to the water. */
const MADE = new Set<NookId>(['hat', 'moving', 'martha']), { hypot, PI } = Math;

/** What plays right now, for the suites. */
export const playing: { now: { id: NookId; t: number; play: Play; stage: Stage; from: Act | null } | null } = { now: null };

export function plates(g: City) {
  const W = g.world, S = g.store, key = (id: string) => `bench:${id}`, has = (id: string) => !!S.data.counts[key(id)], found = () => NOOKS.filter((n) => has(n.id)).length;
  for (const n of NOOKS) { KEPT.push([n.x, n.z]); if (!MADE.has(n.id)) W.face(n.x, n.z, n.yaw); else bench(g, n.id, [[n.x, n.z, n.yaw]]); }
  const M = NOOKS.find((n) => n.id === 'martha')!, R = NOOKS.find((n) => n.id === 'moving')!, B = NOOKS.find((n) => n.id === 'bus')!, K = NOOKS.find((n) => n.id === 'basket')!;
  /** A turned box of `f` metres ahead of a bench and `w` to its right. */
  const ring = (n: { x: number; z: number; yaw: number }, f0: number, f1: number, w0: number, w1: number) => [[f0, w0], [f1, w0], [f1, w1], [f0, w1]].map(([f, w]): [number, number] => [n.x - Math.sin(n.yaw) * f + Math.cos(n.yaw) * w, n.z - Math.cos(n.yaw) * f - Math.sin(n.yaw) * w]);
  W.clearing(ring(M, -1.2, 4, -2.8, 1.6), { trees: true, furniture: true, cars: false });
  W.clearing(ring(M, 0, 26, -15, 7), { trees: true, furniture: false, cars: false }); // the sky they come across
  W.clearing(ring(R, -0.8, 6, -9, 9), { trees: true, furniture: true, cars: false }); // a trunk right in front of the river
  W.clearing(ring(K, 0.8, 5.4, 0.6, 5), { trees: true, furniture: false, cars: false }); // a crown in front of her window
  W.clearing(ring(B, 5.5, 11, -17, 13), { trees: false, furniture: false, cars: true }); // where a bus wants to stop

  // ---------------------------------------------------------------- plates --
  const shown = new Map<string, { x: number; y: number; z: number; far: number }>();
  const put = (id: string, x: number, z: number, lines: () => readonly string[], far: () => number) => g.sites.add({ id: `plate:${id}`, x, z, r: 60, soft: true, build() {
    const root = new THREE.Group(); let on = false;
    return { root, dispose: () => { shown.delete(id); }, update: () => {
      if (!on) { const b = benchAt(x, z); if (!b) return; on = true; const q = plate(lines()); q.rotation.y = b.yaw + PI / 2; const a = b.yaw + PI / 2; q.position.set(b.x + q.position.x * Math.cos(a), b.y + q.position.y, b.z - q.position.x * Math.sin(a)); root.add(q); shown.set(id, { x: q.position.x, y: b.y + 0.88, z: q.position.z, far: far() }); }
      const s = shown.get(id); if (s) s.far = far();
    } };
  } });
  // One that has shown what it has still catches the light, but from closer by.
  for (const n of NOOKS) put(n.id, n.x, n.z, () => n.text, () => (has(n.id) ? 14 : 36));
  pedestal(g, M);
  const shine = new Shine(g), reader = new Reader(), mine = own(g, { put, found, read: (l) => { reader.open(l); read = 0; }, taken: (x, z) => NOOKS.some((n) => hypot(n.x - x, n.z - z) < 1) });

  // --------------------------------------------------------------- journal --
  /** Nobody hears of it before the first one. */
  const quest: Quest = { id: 'benches', name: 'Nine benches', xp: 150, what: 'Some benches have a brass plate. Sit down and wait a little.', count: () => `${found()} of 9` };
  const list = () => { const i = QUESTS.indexOf(quest), on = found() > 0 || g.quests.has('benches'); if (on && i < 0) QUESTS.push(quest); else if (!on && i >= 0) QUESTS.splice(i, 1); };
  list();
  g.news.add({ id: 'benches', ad: 'BENCH, city, 281 to choose from. Nine are better.', head: 'LOCAL SITS DOWN. CITY PUTS UP PLATE.' });
  g.pages.add({ id: 'benches', title: 'Nine benches', into: 'finds', when: () => found() > 0, count: () => `${found()} of 9`, build: () => {
    const got = NOOKS.filter((n) => has(n.id)), left = NOOKS.filter((n) => !has(n.id)), own = mine.lines();
    const fig = (lines: readonly string[], seed: number, note: string) => { const c = rubbing(lines, seed); c.setAttribute('role', 'img'); c.setAttribute('aria-label', lines.join('. ')); return el('figure', '', c, el('figcaption', '', note)); };
    return el('div', '', el('div', 'rubbings', ...got.map((n) => fig(n.text, NOOKS.indexOf(n as (typeof NOOKS)[number]) + 1, `${n.name}. ${n.hood}`)), own ? fig(own, 12, 'Yours') : null),
      left.length ? rows(...left.map((n) => ({ name: '???', text: n.hood }))) : null, !left.length && !own ? el('p', 'fine', 'Any other bench would like a plate too. Sit down on one.') : null);
  } });
  const give = (id: NookId) => {
    if (has(id)) return;
    S.data.counts[key(id)] = 1; S.touch(); list(); owed.push(NOOKS.find((n) => n.id === id)!.name);
    if (found() === NOOKS.length) late = 5;
  };
  /** XP is counted when the interface is back. */
  const owed: string[] = [];
  /** After the ninth one waits a little before anybody makes a noise about it. */
  let late = -1;

  // ------------------------------------------------------------------ plays --
  let still = false, sat: Act | null = null, read = -1, id: NookId | null = null;
  const end = () => { const n = playing.now; if (!n) return; playing.now = null; manner.upright = 0; try { n.play.dispose?.(); } catch (e) { console.error(`bench ${n.id}`, e); } n.stage.dispose(); };
  g.each.push((dt) => {
    const P = g.player, q = sitting(g);
    shine.update(dt, shown.values());
    if (late > 0 && !g.act && (late -= dt) <= 0) g.quests.complete('benches');
    if (!q) { if (sat) { sat = null; reader.close(); read = -1; if (playing.now && playing.now.t < 0) end(); } } else if (sat !== g.act) {
      // Somebody has just sat down.
      const n = NOOKS.find((e) => hypot(e.x - q.x, e.z - q.z) < 0.7); sat = g.act; id = n?.id ?? null; read = -1;
      if (n) { reader.open(n.text); read = 0; g.act!.music = 'none'; }
      else { const l = mine.sat(q); if (l) { reader.open(l); read = 0; } }
      if (n && playing.now?.id !== n.id) {
        end();
        const stage = new Stage(g, q.x, q.z, q.yaw, `bench-${n.id}`);
        try { const play = PLAYS[n.id](stage); playing.now = { id: n.id, t: -WAIT, play, stage, from: sat }; if (stage.root.children.length) { const add = () => { if (playing.now?.stage === stage) g.stage.scene.add(stage.root); }; if (g.sites.warm) g.sites.warm(stage.root).then(add, add); else add(); } } catch (e) { console.error(`bench ${n.id}`, e); stage.dispose(); }
      }
    }
    if (q) { if (read >= 0 && (read += dt) > READ) reader.fade(); if (read > READ + 1) { reader.close(); read = -1; } if (!id) mine.step(dt); }
    // Nothing on the screen but what comes by.
    const calm = !!q && !!playing.now && playing.now.t > -0.6 && playing.now.t < playing.now.play.length - 0.5 && !g.asks; if (calm !== still) { still = calm; document.body.classList.toggle('benched', calm); }
    if (!calm) while (owed.length) g.progress.gain(10, owed.shift()!);
    const now = playing.now;
    if (!now || !(dt > 0)) return;
    if (hypot(P.x - now.stage.x, P.z - now.stage.z) > 170 || !g.settled) { end(); return; }
    const was = now.t; now.t += dt;
    if (now.t < 0) return;
    const sits = !!q && sat === g.act && id === now.id;
    try { now.play.step(now.t, dt, sits); } catch (e) { console.error(`bench ${now.id}`, e); end(); return; }
    if (sits && was < now.play.gift && now.t >= now.play.gift) give(now.id);
    if (now.t >= now.play.length) end();
  });
}
