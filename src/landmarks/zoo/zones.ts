import type { Built } from '../../game/sites';
import type { Game } from '../../game/game';
import { body, far, kindOf, type KindId } from './kinds';
import { Kit, trunks } from './kit';
import { farm } from './farm';
import { lions } from './lions';
import { africa, forest } from './north';
import { seapool } from './seapool';
import { apes, children, hoofed, water } from './south';
import { Animal, Yard, type Env, type Habits, type P2 } from './life';
import { PENS, type PenId } from './pens';
import { DARK, FINE, GONE, Herd, PLAIN } from './rig';

/** A place where visitors meet some kinds of animals. */
export interface Meeting {
  kinds: KindId[]; animals: Animal[];
  /** Fences and windows people look through. */ lines: P2[][];
  /** The enclosure. */ yard: Yard;
  /** Where the keeper lets someone out who got in, and which way they look then. */ out: [number, number, number];
  /** People may walk in. */ open?: boolean;
  /** Everything behind the fence, if that is more than the animals use. */ grounds?: Float32Array;
}

/** One part of the zoo: what stands still, and a herd that does not. */
export class Zone {
  readonly kit: Kit;
  readonly meetings: Meeting[] = [];
  readonly animals: { kind: KindId; a: Animal }[] = [];
  readonly each: ((dt: number, dist: number) => void)[] = [];
  /** Runs when the place is taken down. */
  readonly off: (() => void)[] = [];
  /** Say hello to the nearest animal of a kind, for places that ask in their own way. Set by the zoo. */
  greet: ((m: Meeting, kind: KindId) => void) | null = null;
  /** Winter, as far as the animals are concerned. */
  cold = false;
  private plan: { kind: KindId; look: number; size: number; yard: Yard; at: P2; turn?: number; meet: Meeting; habits?: Habits }[] = [];
  herd: Herd | null = null;

  constructor(readonly g: Game, readonly x: number, readonly z: number) { this.kit = new Kit(g, x, z); }

  /** An enclosure from the map. */
  yard(id: PenId, o: { ring?: P2[]; ground?: (x: number, z: number) => number } = {}) {
    const ring = o.ring ?? (PENS[id].ring as P2[]), W = this.g.world, y = new Yard(ring, o.ground ?? ((x, z) => W.surface(x, z).y));
    y.avoid.push(...trunks(this.g, ring));
    return y;
  }

  /** Animals in a yard, and the people who come to see them. Numbers are how many of each kind. */
  meet(yard: Yard, herd: Partial<Record<KindId, number>>, lines: P2[][], out: [number, number, number], o: { open?: boolean; spots?: P2[] } = {}): Meeting {
    // Spots are taken in order; the rest find their own.
    const m: Meeting = { kinds: Object.keys(herd) as KindId[], animals: [], lines, yard, out, open: o.open };
    const taken: [number, number, number][] = [];
    let s = 0;
    for (const kind of m.kinds) {
      const k = kindOf(kind);
      for (let i = 0; i < herd[kind]!; i++) {
        const size = k.size?.[i % k.size.length] ?? 1, r = k.r * size;
        let at: P2 | null = o.spots?.[s++] ?? null;
        for (let t = 0; !at && t < 30; t++) { const q = yard.spot(r); if (q && !taken.some(([x, z, R]) => Math.hypot(x - q[0], z - q[1]) < R + r + 0.4)) at = q; }
        if (!at) continue;
        taken.push([...at, r]);
        this.plan.push({ kind, look: i, size, yard, at, meet: m });
      }
    }
    this.meetings.push(m);
    return m;
  }

  /** One more animal with habits of its own, such as one that never leaves its rock. */
  extra(m: Meeting, kind: KindId, look: number, at: P2, turn: number, habits: Partial<Habits>, size = 1, yard = m.yard) { this.plan.push({ kind, look, size, yard, at, turn, meet: m, habits: { ...kindOf(kind), ...habits } }); if (!m.kinds.includes(kind)) m.kinds.push(kind); }

  private look = 0;
  /** Spend triangles where they can be seen: all sides close by, large animals from farther off than small ones, and shadows only near. */
  private detail(e: Env) {
    this.kit.thin(e.x, e.z);
    this.herd?.detail((i, was) => { const { a } = this.animals[i]; if (a.away) return GONE; const d = Math.hypot(a.x - e.x, a.z - e.z) - a.body.half * a.size; return (d < 10 + 6 * a.body.half * a.size + (was & FINE ? 3 : 0) ? FINE : PLAIN) | (d < 36 ? DARK : 0); });
  }

  /** Bring everything to life. */
  done(reach: number, env: Env): Built {
    const P = this.plan, y = this.kit.y(this.x, this.z);
    if (P.length) {
      this.herd = new Herd(P.map((p) => body(p.kind, p.look).model), [this.x, y, this.z], reach, P.map((p) => far(p.kind, p.look)));
      P.forEach((p, i) => { const a = new Animal(p.kind, p.habits ?? kindOf(p.kind), body(p.kind, p.look), this.herd!.beasts[i], p.yard, p.at, p.turn, p.size); this.animals.push({ kind: p.kind, a }); p.meet.animals.push(a); });
    }
    return {
      root: this.kit.group(26, ...(this.herd ? [this.herd.mesh] : [])), solids: this.kit.B.solids, floors: this.kit.B.floors,
      update: (dt, dist) => {
        for (const f of this.each) f(dt, dist);
        if ((this.look -= dt) <= 0) { this.look = 0.25; this.detail(env); }
        if (!this.herd) return;
        if (dt > 0) for (const { a } of this.animals) a.update(dt, env);
        this.herd.sync();
      },
      dispose: () => { for (const f of this.off) f(); this.herd?.dispose(); },
      zone: this,
    } as Built & { zone: Zone };
  }
}

export interface Plan { id: string; x: number; z: number; r: number; reach: number; make: (z: Zone) => void }

export const ZONES: Plan[] = [
  { id: 'africa', x: 1328, z: -408, r: 120, reach: 85, make: africa },
  { id: 'forest', x: 1316, z: -256, r: 105, reach: 55, make: forest },
  { id: 'lions', x: 1382, z: -172, r: 125, reach: 60, make: lions },
  { id: 'seals', x: 1294, z: -166, r: 110, reach: 30, make: seapool },
  { id: 'children', x: 1230, z: -115, r: 105, reach: 85, make: children },
  { id: 'water', x: 1347, z: -42, r: 110, reach: 90, make: water },
  { id: 'apes', x: 1466, z: -12, r: 105, reach: 60, make: apes },
  { id: 'hoofed', x: 1448, z: 92, r: 125, reach: 95, make: hoofed },
  { id: 'farm', x: 1362, z: 308, r: 120, reach: 80, make: farm },
];
