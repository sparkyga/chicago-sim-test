import { audio } from '../core/audio';
import type { Store } from '../core/save';
import type { Hud } from '../ui/hud';
import type { Atlas } from './atlas';
import { EMOTES } from './emotes';
import { SLOTS } from './looks';
import { PLACES } from './places';
import type { Progress } from './progress';

export interface Quest {
  id: string; name: string; what: string; xp: number;
  /** Where it begins, for the map. */
  x?: number; z?: number;
  /** What to look at on arrival. */
  look?: [number, number];
  /** Nobody is told about it: the journal shows ??? until it is done. Leave out x and z. */
  secret?: boolean;
  /** For a secret one: a short line in the journal below the ???, from the moment the player has come close to it. See `Quests.hint`. */
  hint?: string;
  /** What the journal says once it is done, where `what` would no longer be true. */
  done?: string;
  /** What the journal says at each stage, for a quest with more than one. The first one replaces `what` as soon as it has begun. */
  steps?: string[];
  /** Progress in words, such as "3 of 8". */
  count?: () => string;
}

/** All quests. Modules add theirs with `g.quests.add`. */
export const QUESTS: Quest[] = [
  { id: 'homerun', name: 'Out of the park', what: 'Step up to the plate at Wrigley Field and hit a home run. Into the bleachers will do.', xp: 400, x: -477, z: -3104, look: [-482.5, -3100.3] },
  { id: 'lride', name: 'Catch the L', what: 'Ride a train from one station to another.', xp: 200, x: -307, z: -3057 },
  { id: 'zoo', name: 'Roll call', what: 'Say hello to ten kinds of animals at Lincoln Park Zoo.', xp: 300, x: 1347, z: -200, look: [1354, -184] },
  { id: 'hotdog', name: 'Order like a local', what: 'Get a hot dog at The Wieners Circle. Mind the toppings.', xp: 150, x: 509, z: -1128 },
  { id: 'trail606', name: 'End to end', what: 'Walk or ride The 606 from Western Avenue to Walsh Park, or back. It counts by itself.', xp: 300, x: -3081.4, z: 669.4, look: [-3081, 671.9] },
  { id: 'movie', name: 'Night at the movies', what: 'Take a seat at the Music Box Theatre and stay until the curtain opens.', xp: 150, x: -1135, z: -3309 },
  { id: 'dibs', name: 'Dibs', what: 'A lawn chair blew away from a parking spot on Newport Avenue. Put it back.', xp: 150, x: -1044.5, z: -2705.9, look: [-1042.7, -2709.7] },
  { id: 'buoys', name: 'Harbor slalom', what: 'Take a boat round the ten buoys off Belmont Harbor: red on your right, green on your left. Two misses at most.', xp: 250, x: 1294, z: -2402, look: [1293.6, -2404.6] },
  { id: 'rings', name: 'Ring run', what: 'Fly the jetpack through eleven rings over South Pond in under 1:15.', xp: 250, x: 1475.5, z: 270.6, look: [1476.6, 272.2] },
  { id: 'sprint', name: 'Lakefront sprint', what: 'Bike the lakefront from Oak Street Beach to the North Avenue beach house in under two minutes.', xp: 250, x: 2190, z: 1888, look: [2191.6, 1886.7] },
  { id: 'talk', name: 'Small talk', what: 'Talk to ten locals. They have a small speech mark over their heads.', xp: 200 },
  { id: 'fish1', name: 'First catch', what: 'Stand still at the edge of the lake, a harbor, a pond or the river, and fish.', xp: 50, x: 1279.3, z: -1060, look: [1287.7, -1065.4] },
  { id: 'fish5', name: 'Five of a different kind', what: 'Catch five different kinds of fish. They bite in different water, seasons and hours.', xp: 200 },
  { id: 'hoods', name: 'Every neighborhood', what: 'Set foot in all of them.', xp: 500 },
  { id: 'places', name: 'Seen it all', what: 'Visit every place on the map.', xp: 1000 },
];

/** Side jobs. Each can be done once for XP. */
export class Quests {
  constructor(private store: Store, private progress: Progress, private hud: Hud, private atlas: Atlas) {}

  has(id: string) { return !!this.store.data.quests[id]; }

  /** Call when the module registers. */
  add(...q: Quest[]) { for (const e of q) { const i = QUESTS.findIndex((o) => o.id === e.id); if (i < 0) QUESTS.push(e); else QUESTS[i] = e; } }

  /** Stage of a quest with steps: 0 before it has begun, then 1, 2, and so on. It is kept in the save. */
  at(id: string) { return this.store.data.counts[`step:${id}`] ?? 0; }
  /** Go on to a stage. Never back. */
  step(id: string, n = this.at(id) + 1) { if (n <= this.at(id) || this.has(id)) return; this.store.data.counts[`step:${id}`] = n; this.store.touch(); }
  /** What the journal says about a quest right now. */
  text(q: Quest) { return this.has(q.id) ? q.done ?? q.what : q.secret ? '???' : q.steps?.[this.at(q.id) - 1] ?? q.what; }

  /** Somebody came close to a secret without finding it: from now on the journal shows its `hint`. */
  hint(id: string) { const c = this.store.data.counts, k = `hint:${id}`; if (c[k] || this.has(id)) return; c[k] = 1; this.store.touch(); }
  /** Does the journal show the hint of this one? */
  hinted(q: Quest) { return !!q.hint && !!this.store.data.counts[`hint:${q.id}`]; }
  /** The line below the ??? of a secret one: its hint, and once it has begun what comes next. Nothing before the player has come close. */
  clue(q: Quest) { return q.steps?.[this.at(q.id) - 1] ?? (this.hinted(q) ? q.hint! : ''); }
  /** Has the player begun with it? Either it has reached a stage, or there is something to count already. */
  begun(q: Quest) { return !this.has(q.id) && (this.at(q.id) > 0 || /^[1-9]/.test(this.count(q.id))); }

  /** Progress text for the journal, if there is any. */
  count(id: string): string {
    const d = this.store.data;
    if (id === 'hoods') return `${this.atlas.hoods.filter((h) => d.hoods.includes(h.name)).length} of ${this.atlas.hoods.length}`;
    if (id === 'places') return `${PLACES.filter((p) => d.places.includes(p.id)).length} of ${PLACES.length}`;
    if (id === 'talk') return `${Math.min(10, Object.keys(d.counts).filter((k) => k.startsWith('met:')).length)} of 10`;
    if (id === 'zoo') return `${Math.min(10, d.counts.animals ?? 0)} of 10`;
    if (id === 'fish5') return `${Math.min(5, Object.keys(d.fish.kinds).length)} of 5`;
    return QUESTS.find((q) => q.id === id)?.count?.() ?? '';
  }

  complete(id: string) {
    if (this.has(id)) return;
    const q = QUESTS.find((e) => e.id === id)!;
    this.store.data.quests[id] = Date.now();
    this.store.touch();
    this.hud.announce(q.name, q.secret ? 'Secret quest done' : 'Quest done', `+${q.xp} XP`);
    audio.play('fanfare');
    this.progress.gain(q.xp);
    // Whatever it unlocks, in every slot of the Look tab and on the wheel.
    const got = SLOTS.flatMap(([, , items]) => items).filter((i) => i.need?.quest === id), moves = EMOTES.filter((e) => e.need?.quest === id), names = (l: { name: string }[]) => l.map((i) => i.name).join(', ');
    if (got.length) this.hud.say(`New in Look: ${names(got)}.${this.hud.how(' Press L.', '')}`, 7);
    if (moves.length) this.hud.say(`New gesture: ${names(moves)}.${this.hud.how(' Hold T.', '')}`, 7);
  }

  /** Quests that follow from the visited lists. */
  check() {
    const d = this.store.data;
    if (!this.has('hoods') && this.atlas.hoods.every((h) => d.hoods.includes(h.name))) this.complete('hoods');
    if (!this.has('places') && PLACES.every((p) => d.places.includes(p.id))) this.complete('places');
  }
}
