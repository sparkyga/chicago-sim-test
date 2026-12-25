import { audio } from '../core/audio';
import { part } from '../core/part';
import type { Game } from '../game/game';
import { WEAR } from '../render/people';
import { about, type PlantId } from './conservatory/labels';
import { BENCH, BENCH2, F, FERN, LABELS, POOL, SITE } from './conservatory/plan';
import { FOUNTAIN, PARTERRE } from './conservatory/parterre';
import { seasonOf } from './conservatory/season';
import { sit } from './halls/sit';
import { group, later } from './exteriors/kit';

// The houses, their plants and the garden come when somebody is near.
const HOUSE = part(() => import('./conservatory/house'), (m) => m), GARDEN = part(() => import('./conservatory/garden'), (m) => m), FRONT = part(() => import('./conservatory/forecourt'), (m) => m), { forecourt } = later(FRONT);

const C = Math.cos(SITE.a), S = Math.sin(SITE.a);
/** From the building's frame to the world and back: x east, z south. */
const at = (x: number, z: number): [number, number] => [SITE.x + x * C + z * S, SITE.z - x * S + z * C];
const local = (X: number, Z: number): [number, number] => { const dx = X - SITE.x, dz = Z - SITE.z; return [dx * C - dz * S, dx * S + dz * C]; };
const PLANTS = Object.keys(LABELS) as PlantId[];
/** World yaw of a direction given as an angle from the building's +x towards its +z. */
const yaw = (t: number) => { const x = Math.cos(t), z = Math.sin(t); return Math.atan2(-(x * C + z * S), -(-x * S + z * C)); };

export function conservatory(g: Game) {
  const P = g.player, season = () => seasonOf(g.stage.conditions.time);
  // The laser took glass for leaves, so the map has trees where the houses stand.
  g.world.clearing([at(-28, -13), at(-28, 13), at(-22, 14), at(-22, 27), at(-19, 34), at(-15, 58), at(15, 58), at(19, 34), at(22, 27), at(22, 14), at(28, 7), at(28, 0), at(33, 0), at(41, 17), at(64, 12), at(68, -20), at(56, -65), at(48, -103), at(10, -97), at(8, -82), at(-19, -82), at(-19, -52), at(-27, -44), at(-18.5, -36), at(-18.5, -13)]);
  for (const [bed] of PARTERRE) g.world.clearing(bed, { trees: false, furniture: false, cars: false, plants: true }); // planted by hand in garden.ts
  const [px, pz] = at(-2, -14);
  g.sites.add(
    { id: 'conservatory', x: SITE.x, z: SITE.z, r: 'chunk', files: [HOUSE], build: () => HOUSE.it!.house(g) }, { id: 'conservatory-plants', x: px, z: pz, r: 105, files: [HOUSE], build: () => HOUSE.it!.planting(g, season) },
    { id: 'conservatory-garden', x: FOUNTAIN.x, z: FOUNTAIN.z, r: 170, files: [HOUSE, GARDEN], build: () => GARDEN.it!.garden(g, () => g.stage.conditions.time, (X, Z) => { const [x, z] = local(X, Z); return z < -2 && !!HOUSE.it!.roomAt(x, z); }) },
  );

  { const [x, z] = at(0, 27); group(g, 'glassfront', x, z, 'chunk', forecourt); }
  // Nobody is put down where the doors swing: arrivals stand on the forecourt and see the whole front.
  g.world.enclose([at(-2.7, 23.3), at(2.7, 23.3), at(2.7, 26.6), at(-2.7, 26.6)], [...at(0.6, 29.2), yaw(-Math.PI / 2)]);

  const [gx, gz] = at(-2.9, 15.4);
  g.locals.add({
    id: 'conservatory-gardener', name: 'Odalys', job: 'gardener', x: gx, y: F, z: gz, yaw: yaw(Math.PI), does: 'leaves', scale: 0.97,
    folk: { skin: 0x9a6038, hair: 0x1f1a19, top: 0x6d7d5e, low: 0x55524a, accent: 0x8f7a55, wear: WEAR.apron | WEAR.longHair },
    lines: [
      'Come in, it’s warm. It’s warm in January too, that’s the whole idea.',
      'Five of the plants have a label. Read those and you know more than most visitors.',
      'The big fig by the door is from 1891. It has outlasted every gardener here. So far.',
      (q) => ({ spring: 'Tulips in the show house now. They peak for about nine days. I’ve counted.', summer: 'Petunias in the show house. The easy months. Everything grows, including the to-do list.', autumn: 'Mums in the show house. They need twelve hours of dark to flower, so don’t leave a light on.', winter: 'Poinsettias in the show house. People ask if they’re poisonous. Mostly they taste terrible.' })[seasonOf(q.stage.conditions.time)],
      'The fern room is a few steps down. Mind them, they never quite dry.',
      'The glass runs all the way around, and somebody has to wash it. I know who.',
    ],
  });

  /** A closed room of the house around the player, or null. */
  let here: string | null = null, wet = 0, drip = 0;
  g.each.push((dt) => {
    const X = P.x - SITE.x, Z = P.z - SITE.z;
    if (Math.hypot(X, Z) < 1100) { if (HOUSE.it) HOUSE.it.prepare(season()); else HOUSE.come().catch(() => {}); }
    if (Math.abs(X) > 80 || Math.abs(Z) > 80 || !g.input.active) { here = null; return; }
    const [x, z] = local(P.x, P.z);
    here = P.y > 4.8 && P.y < 22 ? HOUSE.it?.roomAt(x, z) ?? null : null;
    sounds(dt, x, z);
    if (g.act || !g.garage.walking) return;
    // The benches outside: whoever comes from the lawn looks at the house, whoever comes out of the door looks at the garden.
    if (!here && z > 29 && z < 34.5 && FRONT.it) for (const [bx, bz] of FRONT.it.BENCHES) { const d = Math.hypot(x - bx, z - bz); if (d < 1.4) { const [wx, wz] = at(bx, bz), out = z < bz ? -1 : 1; g.prompts.offer({ label: 'Sit down', dist: d + 0.2, act: () => sit(g, { x: wx, y: FRONT.it!.paving((u, v) => g.world.surface(...at(u, v)).y)(bx, bz), z: wz, yaw: yaw((out * Math.PI) / 2) }) }); } }
    if (!here) return;
    for (const id of PLANTS) { const l = LABELS[id], fx = Math.cos(l.t), fz = Math.sin(l.t), d = Math.hypot(x - l.x - fx * 0.5, z - l.z - fz * 0.5); if (d < 1.7 && Math.abs(P.y - l.y) < 0.9) g.prompts.offer({ label: 'Read the label', dist: d, act: () => read(g, id) }); }
    for (const b of [BENCH, BENCH2]) { const d = Math.hypot(x - b.x, z - b.z); if (d < 1.5) { const [bx, bz] = at(b.x, b.z); g.prompts.offer({ label: 'Sit down', dist: d + 0.2, act: () => sit(g, { x: bx, y: F, z: bz, yaw: yaw(b.t) }) }); } }
  });

  /** Rain on the glass, and water running in the fern room and by the pool. */
  function sounds(dt: number, x: number, z: number) {
    const rain = g.stage.conditions.rain;
    if (here && rain > 0.03 && (wet -= dt) <= 0) {
      wet = 0.035 + Math.random() * 0.05;
      const l = 0.35 + 0.65 * rain;
      audio.hiss(2600 + Math.random() * 3800, 5, 0.030 * l * (0.4 + Math.random()), 0.022);
      if (Math.random() < 0.4) audio.hiss(1500, 0.5, 0.022 * l, 0.35, 0, 0.12, 'highpass');
    }
    if ((drip -= dt) > 0) return;
    drip = 0.11 + Math.random() * 0.12;
    const s = FERN.pool, n = here === 'fern' ? Math.max(0, 1 - Math.hypot(x - s.x, z - s.z) / 17) : 0, m = here === 'palm' ? Math.max(0, 1 - Math.hypot(x - POOL.x, z - POOL.z) / 7) * 0.4 : 0, v = Math.max(n * n, m * m);
    if (v < 0.01) return;
    const f = 520 + Math.random() * 900;
    audio.tone(f, 0.022 * v, 0.05 + Math.random() * 0.05, 'sine', 0, 0.006, f * (1.2 + Math.random() * 0.5));
    if (Math.random() < 0.5) audio.hiss(900 + Math.random() * 700, 1.4, 0.030 * v, 0.18, 0, 0.05);
  }
}

/** One true line per labelled plant, with XP the first time. */
function read(g: Game, id: PlantId) {
  const n = g.store.data.counts, k = `plant:${id}`, [name, , line] = about(id, seasonOf(g.stage.conditions.time)), first = !n[k];
  audio.play('click');
  g.hud.line(name, line, 6);
  if (!first) return;
  n[k] = 1;
  g.store.touch();
  const left = PLANTS.filter((q) => !n[`plant:${q}`]).length;
  g.progress.gain(10, name);
  g.hud.say(left ? `${5 - left} of 5 labeled plants` : 'All five labels read. The plants knew all along.', left ? 3 : 6);
  if (!left) audio.play('found', 0.8);
}
