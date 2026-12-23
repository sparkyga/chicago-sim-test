import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';

/** Something small to do for a neighbor: go and see a place. */
export interface Favor {
  id: string; who: string;
  /** What they ask, and the answer that takes it on. */
  ask: string; yes: string;
  x: number; z: number; label: string;
  /** Why the XP, and what they say afterwards. */
  done: string; thanks: string;
}

const XP = 15, THERE = 24;
/** 0 not taken, 1 on the way, 2 been there, 3 told them. */
const key = (f: Favor) => `favor:${f.id}`;

export function favors(g: Game, ...all: Favor[]) {
  const C = () => g.store.data.counts, set = (f: Favor, n: number) => { C()[key(f)] = n; g.store.touch(); };
  g.each.push(() => {
    if (!g.settled || !g.input.active) return;
    for (const f of all) {
      if (C()[key(f)] !== 1 || Math.hypot(g.player.x - f.x, g.player.z - f.z) > THERE) continue;
      set(f, 2);
      g.progress.gain(XP, f.done);
    }
  });
  const point = (f: Favor) => { g.waypoint = { x: f.x, z: f.z, label: f.label }; };
  return {
    /** Their usual lines, with a word of thanks in between once it is done. */
    lines(f: Favor, l: Local['lines']): Local['lines'] {
      return l.map((s) => (q: Game) => { if (C()[key(f)] === 2) { set(f, 3); return f.thanks; } return typeof s === 'function' ? s(q) : s; });
    },
    /** After they have spoken: ask at the second talk, then now and again. */
    async offer(f: Favor) {
      const talks = C()[`met:${f.id}`] ?? 0, now = C()[key(f)] ?? 0;
      if (now === 1) { if (g.waypoint?.label !== f.label) { point(f); g.hud.say(`Marked again: ${f.label}`); } return; }
      if (now || talks % 3 !== 2) return;
      if (await g.ask(f.who, f.ask, [f.yes], 'Not today') !== 0) return;
      set(f, 1);
      point(f);
      g.hud.say(`Marked: ${f.label}`);
    },
  };
}
