import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M } from '../../game/art';
import { around, canopy, crook, repaint, ways } from './blueline';
import type { Gap } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { DRESS, type Dress } from './dress';
import { Boards, booth, fareGates, fareMachine, furnish, heatMesh, mapSpot, shelterAt, Warm, saltBox } from './furnish';
import { diversey } from './diversey';
import { CONCRETE, fit, Kit, Sheet, type Box } from './kit';
import { GALV, type LakeKit, type Own } from './lakeview';
import { EDGE, FLOOR, PITCH, type Line } from './line';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { reclass } from '../reclass';
import { dress } from './fronts';
import { LINES, TO, type Plan, type Plat } from './plans';
import { styleOf, type Style } from './style';
import { wellington } from './wellington';

/** Stations drawn after photos of the real ones, in place of the common parts below. */
export const OWN: Record<string, Own | undefined> = { diversey, wellington };

/** How far a hipped roof slopes in at its ends. */
const HIP = 1.9;
/** Places along a car, in metres from its middle: those that swing out the most in curves, and the doorways. */
const OUTLINE = [-7.3, -6.6, -2.4, -1.2, 0, 1.2, 2.4, 6.6, 7.3], DOORWAYS = [-4.3, -3.9, -3.55, -3.2, -2.8, 2.8, 3.2, 3.55, 3.9, 4.3];

/** One track as seen from a station: its place, height and distance along the route for every metre of the station's length. */
class Track {
  static readonly REACH = 125;
  private z = new Float32Array(Track.REACH * 2 + 1); private y = new Float32Array(Track.REACH * 2 + 1); private s = new Float32Array(Track.REACH * 2 + 1);
  /** 1 when trains run toward +x. */
  readonly dir: 1 | -1;
  constructor(private st: Station, readonly line: Line, private stop: number) {
    const n = line.nearest(st.plan.x, st.plan.z), p = { x: 0, y: 0, z: 0 }, at = (s: number) => { line.at(s, p); return [...st.local(p.x, p.z), p.y]; }, R = Track.REACH;
    this.dir = at(n.s + 5)[0] > at(n.s - 5)[0] ? 1 : -1;
    let [px, pz, py] = at(n.s - 140 * this.dir), ps = n.s - 140 * this.dir;
    for (let k = 1, i = -R; k <= 1120 && i <= R; k++) {
      const s = n.s + (k * 0.25 - 140) * this.dir, [x, z, y] = at(s);
      while (i <= R && x >= i) { const f = (i - px) / (x - px || 1), g = Math.min(1, Math.max(0, f)); this.z[i + R] = pz + (z - pz) * g; this.y[i + R] = py + (y - py) * g; this.s[i + R] = ps + (s - ps) * g; i++; }
      [px, pz, py, ps] = [x, z, y, s];
    }
  }
  private get(a: Float32Array, x: number) { const u = Math.min(Track.REACH * 2 - 1e-3, Math.max(0, x + Track.REACH)), i = u | 0; return a[i] + (a[i + 1] - a[i]) * (u - i); }
  /** Middle of the track. */
  mid(x: number) { return this.get(this.z, x); }
  rail(x: number) { return this.get(this.y, x); }
  along(x: number) { return this.get(this.s, x); }
  /** Platform edge on the side `k` (1 at higher z). In curves it keeps clear of the car ends and middles that swing out. */
  edge(x: number, k: number) { this.ready(); const t = this.mid(x + 0.5) - this.mid(x - 0.5); return this.mid(x) + k * Math.max(EDGE, this.get(k > 0 ? this.right : this.left, x)) * Math.hypot(1, t); }
  /** Is the edge set back here? */
  bent(x: number) { this.ready(); return Math.max(this.get(this.right, x), this.get(this.left, x)) > EDGE + 0.01; }
  private left = new Float32Array(Track.REACH * 2 + 1); private right = new Float32Array(Track.REACH * 2 + 1);
  /** The sweep takes a few milliseconds, so it waits until somebody comes near. */
  ready() { if (this.swept) return; this.swept = true; this.sweep(this.st, this.stop); }
  private swept = false;
  /** Work out how far cars reach to both sides when they roll through, and at the doors of a train standing at x = `stop`. */
  private sweep(st: Station, stop: number) {
    const R = Track.REACH, q = { x: 0, y: 0, z: 0, a: 0, p: 0 }, cars = /Brown/.test(this.line.route.line) ? 6 : 8, s0 = this.along(stop), doors = [new Map<number, number>(), new Map<number, number>()];
    const run = (s: number, door: boolean) => {
      this.line.car(s, q);
      const c = Math.cos(q.a), n = Math.sin(q.a);
      for (const u of door ? DOORWAYS : OUTLINE) for (const w of [1.4, -1.4]) {
        const [x, z] = st.local(q.x + u * c + w * n, q.z - u * n + w * c), i = Math.round(x) + R, o = z - this.mid(x), k = o > 0 ? 1 : 0, a = k ? this.right : this.left;
        if (i < 0 || i > 2 * R) continue;
        const d = Math.abs(o) / Math.hypot(1, this.mid(x + 0.5) - this.mid(x - 0.5));
        if (!door) a[i] = Math.max(a[i], d + 0.05); else doors[k].set(i, Math.min(doors[k].get(i) ?? 9, d + 0.17));
      }
    };
    for (let s = s0 - 84; s <= s0 + 84; s += 0.8) run(s, false);
    for (let i = 0; i < cars; i++) run(s0 + ((cars - 1) / 2 - i) * PITCH, true);
    for (const k of [0, 1]) for (const [i, d] of doors[k]) { const a = k ? this.right : this.left; for (const e of [i - 1, i, i + 1]) if (a[e] > d) a[e] = Math.max(d, a[e] - 0.03); } // the doors stay close, and no car that rolls through touches it
  }
}

export class Station {
  readonly tracks = new Map<number, Track>();
  readonly style: Style;
  private c: number; private s: number;
  /** `level` gives the height of the ground in world metres. */
  constructor(readonly plan: Plan, readonly lines: Line[], private level: (x: number, z: number) => number) {
    this.c = Math.cos(plan.a); this.s = Math.sin(plan.a); this.style = styleOf(plan.id);
    for (const p of plan.plats) for (const r of [p.lo, p.hi]) if (r !== undefined) this.tracks.set(r, new Track(this, lines[r], p.stop ?? (p.from + p.to) / 2));
  }

  private get own() { return OWN[this.plan.id]; }
  /** Builder for this station's shapes. */
  private kit(): Kit {
    const { plan } = this, o = this.own?.kit(plan); if (o) { o.steel = GALV; return o; }
    const B = new Kit(plan.x, plan.z, plan.a), d = this.dress, s = this.style; B.look = s; B.steel = s.beam; B.bars = s.iron; if (d) { B.steel = d.post; B.bars = d.rail; B.panels = !!d.panels; } return B;
  }

  local(x: number, z: number): [number, number] { const dx = x - this.plan.x, dz = z - this.plan.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  world(x: number, z: number): [number, number] { return [this.plan.x + x * this.c + z * this.s, this.plan.z - x * this.s + z * this.c]; }
  /** World yaw of a direction in the frame. */
  yaw(dx: number, dz: number) { return Math.atan2(-(dx * this.c + dz * this.s), -(-dx * this.s + dz * this.c)); }

  /** The platform a route stops at. */
  platOf(route: number) { return this.plan.plats.findIndex((p) => p.lo === route || p.hi === route); }
  /** Middle of a standing train, metres along its route. */
  stopOf(route: number) { const p = this.plan.plats[this.platOf(route)]; return this.tracks.get(route)!.along(p.stop ?? (p.from + p.to) / 2); }
  /** Which side of the train the platform is on: 1 right. */
  sideOf(route: number): 1 | -1 { return (this.plan.plats[this.platOf(route)].lo === route ? 1 : -1) * this.tracks.get(route)!.dir as 1 | -1; }

  /** Limits of a platform at x, just before (`k` = -1) or after it. */
  span(p: Plat, x: number, k = 1): [number, number] {
    const back = () => {
      const b = p.back!;
      if (k > 0) { let i = b.length - 2; while (i > 0 && b[i][0] > x + 1e-6) i--; return lerp(b[i], b[i + 1], x); }
      let j = 1; while (j < b.length - 1 && b[j][0] < x - 1e-6) j++;
      return lerp(b[j - 1], b[j], x);
    };
    return [p.lo !== undefined ? this.tracks.get(p.lo)!.edge(x, 1) : back(), p.hi !== undefined ? this.tracks.get(p.hi)!.edge(x, -1) : back()];
  }
  /** Floor of a platform: level with the doors along each edge. */
  height(p: Plat, x: number, z: number) {
    const a = p.lo !== undefined ? this.tracks.get(p.lo)! : null, b = p.hi !== undefined ? this.tracks.get(p.hi)! : null;
    if (!a || !b) return (a ?? b)!.rail(x) + FLOOR;
    const z0 = a.mid(x) + EDGE, z1 = b.mid(x) - EDGE, f = Math.min(1, Math.max(0, (z - z0) / (z1 - z0)));
    return (a.rail(x) * (1 - f) + b.rail(x) * f) + FLOOR;
  }
  /** The platform under a point of the frame, or null. */
  on(x: number, z: number): Plat | null { for (const p of this.plan.plats) if (x >= p.from && x <= p.to) { const [a, b] = this.span(p, x); if (z >= a && z <= b) return p; } return null; }

  /** Narrow part of a side platform inside a stretch: how far the back is from the edge at least. */
  private depth(p: Plat, x0: number, x1: number) { let w = 99; for (let x = x0; x <= x1; x += 0.5) { const [a, b] = this.span(p, x); w = Math.min(w, b - a); } return w; }

  // --------------------------------------------------------------- shell --
  /** Platforms, stairs, canopies and the station house: everything that is seen from a distance. What stops people and
   *  carries them is kept for `detail`. */
  shell(): Built { this.work(Infinity, true); const b = this.made!; this.made = this.job = null; return b; }

  /** What this station wears, if photos show it. */
  private get dress() { return DRESS[this.plan.id]; }

  private job: Generator<boolean, Built> | null = null;
  private made: Built | null = null;
  /** Get on with the shell for about `ms`, so that it is ready before anybody sees it. The station house has to wait for the `ground` around it. */
  work(ms: number, ground: boolean) {
    const t0 = performance.now();
    if (!this.job) { this.job = this.steps(); this.stuck = false; }
    while (!this.made && (ground || !this.stuck)) {
      const r = this.job.next();
      if (r.done) this.made = r.value; else this.stuck = r.value;
      if (performance.now() - t0 > ms) return;
    }
  }
  private stuck = false;
  /** Let go of a shell that was made ahead and never put up, with its sheet of signs: the player went another way. */
  forget() { this.job = this.made = null; }

  /** The shell, piece by piece. Gives true when the next piece needs the ground. */
  private *steps(): Generator<boolean, Built> {
    const { plan, own } = this, B = this.kit(), L = B as LakeKit, S = new Sheet(1024, own ? 1400 : 1024), G = plan.floor;
    for (const t of this.tracks.values()) { t.ready(); yield false; }
    this.cells(S);
    yield false;
    plan.stairs.forEach((st) => {
      const p = plan.plats[st.to], P = (h: number, x: number, z: number) => G + (this.height(p, x, z) - G) * h, top = st.up[st.up.length - 1];
      for (const f of st.up) B.flight(f[0], P(f[2], top[3], top[4]), f[1], f[3], f[5] === 1 ? this.height(p, f[3], f[4]) : P(f[5], top[3], top[4]), f[4], f[6], { cover: st.cover, moving: st.moving });
      for (const [x0, x1, z0, z1, h] of st.rest ?? []) {
        const y = P(h, top[3], top[4]);
        B.slab(x0, x1, z0, z1, z0, z1, () => y, 0.3, 0xa9a79f, M.CONCRETE);
        B.skirt(x0, y, z1, x1, y, z1, 0.3); B.skirt(x1, y, z0, x0, y, z0, 0.3); B.skirt(x1, y, z1, x1, y, z0, 0.3); B.skirt(x0, y, z0, x0, y, z1, 0.3);
        B.edge(x0, y, z1 - 0.03, x1, y, z1 - 0.03); B.edge(x1, y, z0 + 0.03, x0, y, z0 + 0.03); B.edge(x1 - 0.03, y, z1, x1 - 0.03, y, z0); B.edge(x0 + 0.03, y, z0, x0 + 0.03, y, z1);
        // Legs under the outer corners.
        if (y - G > 1) for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) { B.draw.box(x, (G + y) / 2 - 0.15, z, 0.14, y - G - 0.3, 0.14, B.steel, 0, 'tb'); B.post(x, z, 0.09, G, y - 0.3); }
      }
    });
    own?.stairs(L, this);
    yield false;
    for (const [i, p] of plan.plats.entries()) { this.platform(B, p); yield false; if (own) own.canopy(L, this, p); else if (plan.blue) canopy(B, this, p); else this.canopy(B, p); yield false; if (own) { own.names(L, S, this, p); this.boards(B, S, p, i); } else this.names(B, S, p, i); yield false; }
    if (plan.blue) ways(B, this);
    B.guard();
    this.towers(B, G);
    yield true;
    if (own) own.house(L, S, this, G); else this.house(B, S, G);
    if (plan.blue) around(B, S, this, G);
    yield false;
    this.hard = { solids: B.solids, floors: B.floors };
    // Light on the platforms at night.
    const zs = plan.plats.flatMap((p) => [-40, 0, 40].flatMap((x) => this.span(p, Math.max(p.from, Math.min(p.to, x))))), z0 = Math.min(...zs), z1 = Math.max(...zs), from = Math.min(...plan.plats.map((p) => p.from)), to = Math.max(...plan.plats.map((p) => p.to)), y = this.height(plan.plats[0], 0, 0), [rx, rz] = this.world((from + to) / 2, (z0 + z1) / 2);
    const h = plan.house.box, [hx, hz] = this.world((h[0] + h[1]) / 2, (h[2] + h[3]) / 2), pads: Room[] = [
      { x: rx, z: rz, a: plan.a, hx: (to - from) / 2 + 1, hz: (z1 - z0) / 2 + 0.5, y0: y - 1.6, y1: y + 4.4, color: 0xffe6bd, level: 0, keep: 1 },
      // Just inside the glass: panes on the very edge would flicker between lit and dark.
      { x: hx, z: hz, a: plan.a, hx: (h[1] - h[0]) / 2 - 0.06, hz: (h[3] - h[2]) / 2 - 0.06, y0: G - 0.3, y1: G + 3.7, color: 0xffeed2, level: 0.3, keep: plan.house.hall ? 0.9 : 0.55 },
    ];
    if (plan.blue) repaint(B, plan.blue);
    if (own) pads.splice(0, 2, ...own.rooms(this, G));
    const extra = B.meshes(S), root = B.group(...extra), lod = B.lod();
    return { root, rooms: pads, update: (_, d) => { lod?.(d); const n = U.uNight.value; pads.forEach((r, i) => { r.level = i ? 0.22 + 0.42 * n : 0.62 * n; }); for (const m of extra) m.visible = d < 260; } };
  }
  /** Places on the benches of each platform, as soon as they stand there. */
  readonly benches: [number, number, number, number][][] = [];
  private hard: Pick<Kit, 'solids' | 'floors'> | null = null;

  /** Floors, walls and everything small, for when the player is close. */
  detail(g: Game, clock: () => number): Built {
    if (!this.hard) this.shell();
    const { plan, own } = this, B = this.kit(), G = plan.floor, hard = this.hard!, H = plan.house, f = H.face, [x0, x1, z0, z1] = H.box, fx = f > 0 ? x1 : x0, bx = f > 0 ? x0 : x1, zc = (z0 + z1) / 2, color = this.lines[[...this.tracks.keys()][0]].route.color;
    const warm = plan.plats.map((p) => own?.warm(this, p) ?? new Warm(this, p)), boards = new Boards(this, this.lines), P = g.player;
    plan.plats.forEach((p, i) => { const n = B.seats.length; if (own) own.furnish(B as LakeKit, this, p); else furnish(B, this, p); this.benches[i] = B.seats.slice(n); });
    for (const w of warm) w.build(B);
    // Station house: gates, machines, and at Belmont a booth.
    for (const q of plan.gates ?? []) fareGates(B, q, G);
    const across = plan.gates?.length === 1 ? plan.gates[0].a[0] : null, m = plan.machines ?? (across !== null ? [[(fx + across) / 2, z0 + 0.42, 0, 1], [(fx + across) / 2, z1 - 0.42, 0, -1]] : [[bx + f * 0.42, zc - 1.2, f, 0], [bx + f * 0.42, zc + 1.2, f, 0]]);
    for (const [x, z, dx, dz] of m) fareMachine(B, x, z, dx, dz, G, new THREE.Color(color).getHex(), !!own);
    if (plan.booth) booth(B, plan.booth, G, new THREE.Color(color).getHex(), !!own);
    // Minutes to the next trains, hung by the stairs.
    this.counts = plan.plats.map(() => []);
    plan.plats.forEach((p, i) => this.gantry(B, p, i, 6.4, (x, y, z, w) => { this.counts[i].push([x, z]); for (const e of [1, -1]) boards.sheet.hang(boards.cells[i], x + e * 0.06, y, z, e, 0, w, w * 0.189); B.draw.box(x, y, z, 0.1, w * 0.189 + 0.066, w + 0.1, 0x14181a); }));
    boards.mesh = boards.sheet.mesh(1);
    const heat = heatMesh(warm, 0, 0, 0), left = warm.map(() => 0), lamp: Room[] = warm.map((w) => { const [a, b, c, d] = w.box, [x, z] = this.world((a + b) / 2, (c + d) / 2); return { x, z, a: plan.a, hx: (b - a) / 2 + 0.1, hz: (d - c) / 2 + 0.25, y0: w.y - 0.1, y1: w.y + 2.4, color: 0xffa55c, level: 0.4, keep: 0.92 }; });
    if (plan.blue) repaint(B, plan.blue);
    const extra = [...B.meshes(), boards.mesh, ...heat], root = B.group(...extra);
    root.children[0].castShadow = false;
    B.floors.tri.push(...hard.floors.tri); B.floors.flights.push(...hard.floors.flights);
    let side = 0;
    return {
      root, floors: B.floors,
      solids: { prisms: [...hard.solids.prisms, ...B.solids.prisms], segs: [...hard.solids.segs, ...B.solids.segs], posts: [...hard.solids.posts, ...B.solids.posts] },
      update: (dt) => {
        boards.update(dt, clock());
        const [lx, lz] = this.local(P.x, P.z), up = P.y;
        warm.forEach((w, i) => {
          if (left[i] > 0 && (left[i] -= dt) <= 0) { heat[i].visible = false; g.rooms.remove(lamp[i]); }
          const [x, y, z] = w.button, d = Math.hypot(lx - x, lz - z);
          if (left[i] <= 0 && d < 1.7 && Math.abs(up + 1.2 - y) < 1 && !g.act && g.garage.walking) g.prompts.offer({ label: 'Turn on the heat', dist: d, act: () => { left[i] = 60; heat[i].visible = true; g.rooms.add(lamp[i]); audio.play('click'); audio.hiss(900, 0.6, 0.03, 1.4, 0.1, 0.4); g.hud.say('Heat for one minute. Everyone stands closer than usual.'); } });
        });
        // A beep for whoever walks through a gate.
        let now = 0;
        for (const [i, q] of (plan.gates ?? []).entries()) { const along = q.a[1] === q.b[1], l = along ? lx : lz, d = along ? lz - q.a[1] : lx - q.a[0]; if (Math.abs(l - q.mid) < q.n * 0.63 && Math.abs(d) < 0.6 && Math.abs(up - G) < 1) now = (i + 1) * (d > 0 ? 1 : -1); }
        if (now && side === -now && g.garage.walking) { audio.tone(1568, 0.05, 0.09); audio.tone(2093, 0.05, 0.14, 'sine', 0.1); }
        side = now;
      },
      dispose: () => g.rooms.remove(...lamp),
    };
  }

  private platform(B: Kit, p: Plat) {
    const plank = this.plan.deck === 'plank', wear = this.dress, st = this.style, blue = this.plan.strip ?? wear?.edge ?? st.strip, face = wear?.side ?? 0xd6d2c6, [col, code] = this.own?.deck ?? [plank ? (wear ? 0xb39c7c : st.plank) : wear ? 0xc4bdac : CONCRETE, plank ? M.BOARDS : M.CONCRETE], TH = 0.4, h = (x: number, z: number) => this.height(p, x, z), holes = p.holes ?? [];
    const cuts = new Set<number>([p.from, p.to]);
    for (let x = Math.ceil(p.from / 2) * 2; x < p.to; x += 2) if (x % 6 === 0 || [p.lo, p.hi].some((r) => r !== undefined && this.tracks.get(r)!.bent(x))) cuts.add(x);
    for (const q of holes) { cuts.add(q[0]); cuts.add(q[1]); }
    for (const [x] of p.back ?? []) if (x > p.from && x < p.to) cuts.add(x);
    const X = [...cuts].sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 0.02);
    /** Covered stretches just after or before x. */
    const cover = (x: number, k: number): [number, number][] => {
      if ((k > 0 && x >= p.to - 1e-6) || (k < 0 && x <= p.from + 1e-6)) return [];
      let out: [number, number][] = [this.span(p, x, k)];
      for (const q of holes) if (k > 0 ? x >= q[0] - 1e-6 && x < q[1] - 1e-6 : x > q[0] + 1e-6 && x <= q[1] + 1e-6) out = out.flatMap(([a, b]) => [[a, q[2]], [q[3], b]] as [number, number][]);
      return out;
    };
    for (let i = 0; i + 1 < X.length; i++) {
      const xa = X[i], xb = X[i + 1], A = cover(xa, 1), E = cover(xb, -1);
      A.forEach(([a0, a1], j) => {
        const [b0, b1] = E[j], first = j === 0, last = j === A.length - 1, lo = first && p.lo !== undefined, hi = last && p.hi !== undefined, S = 0.6;
        // Blue strip along the tracks, then the floor.
        if (lo) B.slab(xa, xb, a0, a0 + S, b0, b0 + S, h, TH, blue, M.FABRIC, false);
        if (hi) B.slab(xa, xb, a1 - S, a1, b1 - S, b1, h, TH, blue, M.FABRIC, false);
        B.slab(xa, xb, a0 + (lo ? S : 0), a1 - (hi ? S : 0), b0 + (lo ? S : 0), b1 - (hi ? S : 0), h, TH, col, code, false);
        this.under(B, xa, xb, a0, a1, b0, b1, h, TH);
        B.skirt(xb, h(xb, b0), b0, xa, h(xa, a0), a0, TH, lo ? face : 0x8f8b80); B.skirt(xa, h(xa, a1), a1, xb, h(xb, b1), b1, TH, hi ? face : 0x8f8b80);
        // Panels close the space under the edge toward the tracks.
        if (this.style.apron) for (const [on, za, zb, e] of [[lo, a0, b0, 1], [hi, a1, b1, -1]] as const) if (on) { const q = (x: number, z: number, d: number) => [x, h(x, z) - d, z + e * 0.1]; const P = [q(xb, zb, 1.12), q(xa, za, 1.12), q(xa, za, TH), q(xb, zb, TH)], out = (v: number[][], c: number) => { if (e < 0) v = [v[1], v[0], v[3], v[2]]; B.draw.quad(v[0], v[1], v[2], v[3], c); }; B.fine(() => out(P, this.style.apron!)); B.fine(() => { for (let k = 0, m = Math.max(1, Math.round((xb - xa) / 4)); k < m; k++) { const x = xa + ((xb - xa) * k) / m, z = za + ((zb - za) * k) / m, y = h(x, z), f = z + e * 0.06; out([[x + 0.06, y - 1.12, f], [x - 0.06, y - 1.12, f], [x - 0.06, y - TH, f], [x + 0.06, y - TH, f]], ((this.style.apron! >> 1) & 0x7f7f7f) + ((this.style.apron! >> 2) & 0x3f3f3f)); } }); } // ribs, a little darker
        if (!lo) B.edge(xa, h(xa, a0), a0 + 0.05, xb, h(xb, b0), b0 + 0.05);
        if (!hi) B.edge(xa, h(xa, a1), a1 - 0.05, xb, h(xb, b1), b1 - 0.05);
      });
    }
    // Faces across the platform: its ends, stair openings, and wider parts.
    for (const x of X) {
      const L = cover(x, -1), R = cover(x, 1), minus = (P: [number, number][], Q: [number, number][]) => { let r = P; for (const [c, d] of Q) r = r.flatMap(([a, b]) => ([[a, Math.min(b, c)], [Math.max(a, d), b]] as [number, number][]).filter(([m, n]) => n - m > 0.05)); return r; };
      for (const [a, b] of minus(L, R)) { B.skirt(x, h(x, b), b, x, h(x, a), a, TH); this.end(B, p, x, a, b, -1); }
      for (const [a, b] of minus(R, L)) { B.skirt(x, h(x, a), a, x, h(x, b), b, TH); this.end(B, p, x, a, b, 1); }
    }
  }

  /** Railing across an end. By the track it stays open for a step's width, so nobody is locked in below. */
  private end(B: Kit, p: Plat, x: number, a: number, b: number, k: number) {
    const outer = x < p.from + 0.1 || x > p.to - 0.1, y = (z: number) => this.height(p, x, z), q = x + k * 0.05;
    if (outer) { if (p.lo !== undefined) a += 0.75; if (p.hi !== undefined) b -= 0.75; }
    B.edge(q, y(a), a, q, y(b), b);
  }

  private under(B: Kit, xa: number, xb: number, a0: number, a1: number, b0: number, b1: number, h: (x: number, z: number) => number, th: number) {
    const a = [xa, h(xa, a0), a0], b = [xb, h(xb, b0), b0], c = [xb, h(xb, b1), b1], d = [xa, h(xa, a1), a1], dn = (p: number[]) => [p[0], p[1] - th, p[2]];
    B.draw.quad(dn(a), dn(b), dn(c), dn(d), this.own?.deck[2] ?? 0x77746c, M.CONCRETE);
    B.floors.quad(B.world(a[0], a[1], a[2]), B.world(b[0], b[1], b[2]), B.world(c[0], c[1], c[2]), B.world(d[0], d[1], d[2]), th, 43);
    // Joists on a leg here and there carry the platform.
    const x = (xa + xb) / 2, z = (a0 + a1 + b0 + b1) / 4;
    if (xb - xa > 3 && Math.min(a1 - a0, b1 - b0) > 1.2) B.fine(() => B.draw.box(x, h(x, z) - th - 0.13, z, 0.22, 0.26, Math.min(a1 - a0, b1 - b0) - 0.1, this.own?.deck[3] ?? 0x6f675a, 0, 't'));
  }

  /** Lines along which the canopy stands: one behind a side platform, two in the middle of an island. */
  columns(p: Plat, x: number): number[] {
    const [a, b] = this.span(p, x);
    if (p.lo !== undefined && p.hi !== undefined) { const h = p.holes ?? [], m = (a + b) / 2, z0 = Math.min(m - 1.2, ...h.map((q) => q[2] - 0.32)), z1 = Math.max(m + 1.2, ...h.map((q) => q[3] + 0.32)); return [z0, z1]; }
    const r = p.roofs.find(([m, n]) => x >= m - 0.1 && x <= n + 0.1) ?? [x - 3, x + 3], w = this.depth(p, r[0], r[1]) - 0.28;
    return [p.lo !== undefined ? a + w : b - w];
  }

  /** Section of a canopy at x, by rising z. Its edges stay clear of the trains. */
  private section(p: Plat, x: number): number[][] {
    const { rise, hip } = this.style, [a, b] = this.span(p, x), y = this.height(p, x, (a + b) / 2), c = this.columns(p, x), lo = p.lo !== undefined, up = rise * (hip ? Math.min(1, ...p.roofs.filter(([m, n]) => x > m - 0.01 && x < n + 0.01).map(([m, n]) => Math.min(x - m, n - x) / HIP)) : 1); // a hipped roof comes down at its ends too
    if (lo && p.hi !== undefined) { const m = (a + b) / 2, w = (b - a) / 2 + 0.25; return rise ? (this.style.milk ? [-1, -0.5, 0.5, 1] : [-1, -0.62, 0, 0.62, 1]).map((t) => [x, y + 3.5 + up * (1 - t * t), m + t * w]) : [[x, y + 3.5, a - 0.25], [x, y + 3.14, (c[0] + c[1]) / 2], [x, y + 3.5, b + 0.25]]; }
    const f = lo ? a - 0.25 : b + 0.25, g = lo ? c[0] + 0.45 : c[0] - 0.45, L = (!rise ? [[0, 3.38], [1, 3.0]] : hip ? [[0, 3.38], [0.5, 3.38 + up], [1, 3.36]] : [[0, 3.38], [0.36, 3.38 + rise], [0.72, 3.3 + rise * 0.7], [1, 3.06]]).map(([t, h]) => [x, y + h, f + (g - f) * t]);
    return lo ? L : L.reverse();
  }
  /** Height of the roof over a point of a section. */
  private over(L: number[][], z: number) { let i = 0; while (i < L.length - 2 && z > L[i + 1][2]) i++; const [a, b] = [L[i], L[i + 1]]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (z - a[2]) / (b[2] - a[2] || 1))); }

  private canopy(B: Kit, p: Plat) {
    if (this.dress) return this.dressed(B, p, this.dress);
    const D = B.draw, { rise, arms, tube, hip } = this.style, beam = B.steel, island = p.lo !== undefined && p.hi !== undefined, free = (x: number, z: number) => !B.mouths.some((m) => x > m[0] - 0.3 && x < m[1] + 0.3 && z > m[2] - 0.2 && z < m[3] + 0.2);
    for (const [x0, x1] of p.roofs) {
      const n = Math.max(1, Math.round((x1 - x0) / 6)), step = (x1 - x0) / n, line = (x: number) => this.section(p, x), cuts = Array.from({ length: n + 1 }, (_, i) => x0 + step * i);
      if (hip) { cuts.splice(1, 0, x0 + HIP); cuts.splice(-1, 0, x1 - HIP); }
      for (let i = 0, last = cuts.length - 2; i <= last; i++) {
        const A = line(cuts[i]), E = line(cuts[i + 1]);
        for (let j = 0; j + 1 < A.length; j++) {
          B.sheet(A[j], E[j], E[j + 1], A[j + 1], [j === 0, i === last, j + 2 === A.length, i === 0]);
          if (rise && j) B.fine(() => D.quad([A[j][0], A[j][1] - 0.13, A[j][2] - 0.045], [E[j][0], E[j][1] - 0.13, E[j][2] - 0.045], [E[j][0], E[j][1] - 0.13, E[j][2] + 0.045], [A[j][0], A[j][1] - 0.13, A[j][2] + 0.045], beam, 0, true)); // purlin, seen from below
          const q = [A[j], E[j], E[j + 1], A[j + 1]].map((v) => B.world(v[0], v[1] + 0.06, v[2]));
          B.floors.quad(q[0], q[1], q[2], q[3], 0.12);
        }
      }
      for (let i = 0; i < n; i++) {
        const x = x0 + step * (i + 0.5), M2 = line(x), z = (M2[0][2] + M2[M2.length - 1][2]) / 2;
        B.fine(() => { for (const dz of island ? [-1.5, 1.5] : [0]) { const y = this.over(M2, z + dz) - (rise ? 0.23 : 0.13), c = z + dz; D.quad([x - 0.75, y, c - 0.08], [x + 0.75, y, c - 0.08], [x + 0.75, y, c + 0.08], [x - 0.75, y, c + 0.08], 0xf6efdd, M.LAMP); } }); // seen from below only
      }
      for (let i = 0; i <= n; i++) {
        let x = Math.min(x1 - 0.3, Math.max(x0 + 0.3, x0 + step * i));
        const L = line(x), c = this.columns(p, x);
        B.fine(() => { for (let j = 0; j + 1 < L.length; j++) { const [m, q] = L[j][1] < L[j + 1][1] ? [L[j], L[j + 1]] : [L[j + 1], L[j]], k = 1 + 0.015 / Math.abs(q[2] - m[2]), e = [m[1] - 0.13 + (q[1] - m[1]) * k, m[2] + (q[2] - m[2]) * k]; if (this.style.milk) D.quad([x, m[1] - 0.21, m[2]], [x, e[0] - 0.08, e[1]], [x, e[0] + 0.08, e[1]], [x, m[1] - 0.05, m[2]], beam, 0, true); else D.beam([x, m[1] - 0.13, m[2]], [x, ...e], 0.16, beam); } });
        for (const z of c) {
          const y0 = this.height(p, x, z), hc = rise ? this.over(L, z) - y0 - 0.12 : 3;
          if (!free(x, z)) { const alt = [1.2, -1.2, 2, -2].find((d) => free(x + d, z)); if (alt === undefined) continue; D.beam([x, y0 + hc - 0.02, z], [x + alt, y0 + hc - 0.02, z], 0.14, beam); x += alt; }
          const y = this.height(p, x, z);
          if (tube) D.cyl(x, z, y, y + hc, 0.15, 0.13, 9, beam, 0, false); else D.box(x, y + hc / 2, z, rise ? 0.15 : 0.17, hc, rise ? 0.15 : 0.05, beam, 0, 'tb');
          B.fine(() => { if (!tube && !rise) D.box(x, y + hc / 2, z, 0.05, hc, 0.17, beam, 0, 'tb'); if (!this.style.milk) D.box(x, y + 0.09, z, tube ? 0.4 : 0.3, 0.18, tube ? 0.4 : 0.3, beam > 0x800000 ? 0xa3a8a5 : 0x59635f, 0, 'b'); if (arms) for (const e of [1.15, -1.15]) if (z + e > L[0][2] + 0.1 && z + e < L[L.length - 1][2] - 0.1) { const h0 = y + hc - 0.95, h1 = this.over(L, z + e) - 0.14, l = Math.hypot(h1 - h0, e), u = (0.045 * -e) / l, v = (0.045 * (h1 - h0)) / l; D.quad([x, h0 + u, z + v], [x, h1 + u, z + e + v], [x, h1 - u, z + e - v], [x, h0 - u, z - v], beam, 0, true); } });
          B.post(x, z, 0.12, y, y + 3);
        }
      }
    }
  }

  /** Lift towers behind the platforms, from the street to over the roofs. */
  private towers(B: Kit, G: number) {
    for (const { box: [x0, x1, z0, z1], kind } of this.style.towers ?? []) {
      const p = this.plan.plats.find((q) => (q.lo !== undefined) === (z0 > 0))!, top = this.height(p, (x0 + x1) / 2, z0) + (kind === 'brick' ? 4.6 : 4.2), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, D = B.draw, brick = kind === 'brick';
      D.box(cx, (G + top) / 2 - 0.4, cz, w, top - G + 0.8, d, brick ? 0x98503f : 0xd9d2bf, brick ? M.BRICK : M.LOUVER, 'tb'); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G - 0.5, top + 0.3);
      if (brick) { D.box(cx, top - 0.3, cz, w + 0.06, 1, d + 0.06, 0x2c353b, M.GLASS, 'tb'); D.box(cx, top + 0.38, cz, w + 1.3, 0.34, d + 1.3, 0xf0f0ea); } else D.box(cx, top + 0.06, cz, w + 0.16, 0.18, d + 0.16, 0xb9b3a2);
    }
  }

  /** The roof of a dressed station. A long gable on rafters, or tin that slopes down on all sides, on posts with curved brackets. Posts stand where `columns` has them, so benches and people keep their places. */
  private dressed(B: Kit, p: Plat, d: Dress) {
    const D = B.draw, island = p.lo !== undefined && p.hi !== undefined, free = (x: number, z: number) => !B.mouths.some((m) => x > m[0] - 0.3 && x < m[1] + 0.3 && z > m[2] - 0.2 && z < m[3] + 0.2), hip = d.roof === 'hip', low = 3.04, rise = hip ? 0.72 : 0.78;
    for (const [x0, x1] of p.roofs) {
      const n = Math.max(1, Math.round((x1 - x0) / 6)), step = (x1 - x0) / n, run = hip ? 1.9 : 0;
      /** Eaves, ridge and eaves at x, with the height there. */
      const cut = (x: number) => { const [a, b] = this.span(p, x), y = this.height(p, x, (a + b) / 2), c = this.columns(p, x), lo = p.lo !== undefined ? a - 0.25 : c[0] - 0.6, hi = p.hi !== undefined ? b + 0.25 : c[0] + 0.6, r = run ? Math.min(1, Math.min(x - x0, x1 - x) / run) : 1; return { lo, hi, m: (lo + hi) / 2, y, r }; };
      const over = (x: number, z: number) => { const q = cut(x), s = 1 - Math.min(1, Math.abs(z - q.m) / ((q.hi - q.lo) / 2)); return q.y + low + rise * Math.min(q.r, s); };
      const X = [x0, ...(run ? [x0 + run, x1 - run] : []), x1, ...Array.from({ length: n - 1 }, (_, i) => x0 + step * (i + 1))].sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 0.05);
      for (let i = 0; i + 1 < X.length; i++) {
        const A = cut(X[i]), E = cut(X[i + 1]), P = (q: ReturnType<typeof cut>, x: number, z: number, up: number, t: number) => [x, q.y + low + rise * up + t, z];
        for (const s of [-1, 1]) {
          const eA = s < 0 ? A.lo : A.hi, eE = s < 0 ? E.lo : E.hi, a = (t: number) => P(A, X[i], eA, 0, t), e = (t: number) => P(E, X[i + 1], eE, 0, t), mA = (t: number) => P(A, X[i], A.m, A.r, t), mE = (t: number) => P(E, X[i + 1], E.m, E.r, t);
          // Two triangles each, split so that the ends of a hipped roof come out flat.
          const tri = (t: number, c: number, code: number, up: boolean) => { const T: number[][][] = A.r < E.r ? [[a(t), e(t), mE(t)], [a(t), mE(t), mA(t)]] : [[a(t), e(t), mA(t)], [e(t), mE(t), mA(t)]]; for (const [u, v, w] of T) if ((s > 0) === up) D.quad(u, u, v, w, c, code); else D.quad(u, u, w, v, c, code); };
          tri(-0.05, d.under, hip ? M.BOARDS : M.MILKY, false); B.fine(() => { tri(0.06, d.top, M.CORRUGATED, true); D.quad(...(s > 0 ? [a(-0.07), e(-0.07), e(0.08), a(0.08)] : [e(-0.07), a(-0.07), a(0.08), e(0.08)]) as [number[], number[], number[], number[]], hip ? 0xc9cdca : 0x9aa5a8); });
          const q = [a(0.06), e(0.06), mE(0.06), mA(0.06)].map((v) => B.world(v[0], v[1], v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.12);
          // Purlins under the milky sheets.
          if (!hip) B.fine(() => { for (const f of [0.12, 0.37, 0.62, 0.87]) { const g = (u: number[], v: number[]) => u.map((w, k) => w + (v[k] - w) * f); D.beam(g(a(-0.1), mA(-0.1)), g(e(-0.1), mE(-0.1)), 0.075, 0x9aa5a8); } });
        }
        if (i === 0 || i + 2 === X.length) B.fine(() => { const x = i ? X[i + 1] : X[i], q = i ? E : A; if (q.r) for (const e of [q.lo, q.hi]) D.beam([x, q.y + low, e], [x, q.y + low + rise * q.r, q.m], 0.13, hip ? 0xc9cdca : 0x9aa5a8); else D.beam([x, q.y + low, q.lo], [x, q.y + low, q.hi], 0.12, 0xc9cdca); });
      }
      for (let i = 0; i < n; i++) { const x = x0 + step * (i + 0.5), q = cut(x); B.fine(() => { for (const e of island ? [-1.5, 1.5] : [p.lo !== undefined ? -0.7 : 0.7]) D.box(x, over(x, q.m + e) - 0.2, q.m + e, 1.5, 0.06, 0.16, 0xf6efdd, M.LAMP, 't'); }); }
      // Frames: posts, a tie, rafters. The old kind has a bracket that curls out from each post.
      for (let i = 0; i <= n; i++) {
        let x = Math.min(x1 - 0.35, Math.max(x0 + 0.35, x0 + step * i)); const q = cut(x), c = this.columns(p, x), w = hip ? 0.13 : 0.22;
        if (!hip) B.fine(() => { for (const e of [q.lo + 0.1, q.hi - 0.1]) D.beam([x, over(x, e) - 0.16, e], [x, q.y + low + rise - 0.16, q.m], 0.15, d.post); if (island) D.box(x, q.y + low - 0.02, q.m, 0.16, 0.22, c[1] - c[0] + 0.5, d.post); });
        else B.fine(() => { for (const e of [q.lo + 0.1, q.hi - 0.1]) D.beam([x, over(x, e) - 0.11, e], [x, over(x, q.m) - 0.11, q.m], 0.09, d.post); });
        for (const z of c) {
          if (!free(x, z)) { const alt = [1.2, -1.2, 2, -2].find((e) => free(x + e, z)); if (alt === undefined) continue; D.beam([x, over(x, z) - 0.14, z], [x + alt, over(x + alt, z) - 0.14, z], 0.14, d.post); x += alt; }
          const y = this.height(p, x, z), top = over(x, z) - 0.06; D.box(x, (y + top) / 2, z, w, top - y, w, d.post, 0, 'tb'); B.post(x, z, 0.12, y, top);
          B.fine(() => {
            D.box(x, y + 0.05, z, w + 0.14, 0.1, w + 0.14, hip ? 0x3a302b : 0xcfc6ad, 0, 'b');
            if (hip) for (const s of [1, -1]) { const far = z + s * Math.min(0.95, (s > 0 ? q.hi : -q.lo) - s * z - 0.1), P = [[x, top - 0.95, z + s * 0.06], [x, top - 0.6, z + (far - z) * 0.18], [x, top - 0.28, z + (far - z) * 0.5], [x, over(x, far) - 0.14, far]]; for (let j = 0; j < 3; j++) D.beam(P[j], P[j + 1], 0.07, d.post); const u = x + s * 0.75; if (u > x0 + 0.2 && u < x1 - 0.2) D.beam([x, top - 0.95, z], [u, over(u, z) - 0.12, z], 0.06, d.post); }
            else for (const s of [1, -1]) D.beam([x, top - 0.75, z], [x, over(x, z + s * 0.75) - 0.14, z + s * 0.75], 0.11, d.post);
          });
        }
      }
    }
    if (d.beam) this.beam(B, p, d);
  }

  /** The grey beam that carries signs and lamps along the whole of a platform, on the canopy's columns and on posts of its own beyond them. */
  private beam(B: Kit, p: Plat, d: Dress) {
    const D = B.draw, grey = 0xa7b0b2, from = p.from + 2.5, to = p.to - 2.5, n = Math.round((to - from) / 6), step = (to - from) / n, under = (x: number) => p.roofs.some(([a, b]) => x > a + 0.2 && x < b - 0.2);
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      const xa = from + step * i, xb = xa + step, za = this.columns(p, xa)[k], zb = this.columns(p, xb)[k], ya = this.height(p, xa, za), yb = this.height(p, xb, zb), s = k ? 1 : -1, o = s * 0.055;
      // Two faces, a top and a bottom.
      const P = (x: number, y: number, z: number, h: number, e: number) => [x, y + h, z + e]; for (const e of [o, -o]) { const q = [P(xa, ya, za, 2.24, e), P(xb, yb, zb, 2.24, e), P(xb, yb, zb, 2.64, e), P(xa, ya, za, 2.64, e)]; B.fine(() => D.quad(q[0], q[1], q[2], q[3], grey, 0, true)); }
      for (const h of [2.24, 2.64]) D.quad(P(xa, ya, za, h, -0.07), P(xb, yb, zb, h, -0.07), P(xb, yb, zb, h, 0.07), P(xa, ya, za, h, 0.07), 0xbcc4c5, 0, true);
      const x = xa + step / 2, z = (za + zb) / 2, y = (ya + yb) / 2; B.fine(() => { D.beam([x, y + 2.6, z], [x, y + 2.92, z + s * 0.62], 0.05, 0xf2efe6); D.box(x, y + 2.96, z + s * 0.86, 0.3, 0.14, 0.52, 0xf2efe6); D.box(x, y + 2.87, z + s * 0.86, 0.22, 0.04, 0.4, 0xfff4dc, M.LAMP); });
      if (!under(xa) && !B.mouths.some((m) => xa > m[0] - 0.4 && xa < m[1] + 0.4 && za > m[2] - 0.4 && za < m[3] + 0.4)) { D.box(xa, ya + 1.32, za, 0.18, 2.64, 0.18, d.post, 0, 'b'); B.post(xa, za, 0.12, ya, ya + 2.7); }
    }
  }

  /** Name boards facing the trains, and boards over the platform that say which way is which. */
  private names(B: Kit, S: Sheet, p: Plat, i: number) {
    const { beam, iron, lamps } = this.style, post = lamps === 'mast' ? iron : beam, name = this.cells(S).name, D = B.draw, island = p.lo !== undefined && p.hi !== undefined;
    const under = (x: number) => p.roofs.some(([a, b]) => x > a + 1 && x < b - 1);
    const box = shelterAt(p), names = () => { for (let at = p.from + 9; at < p.to - 6; at += 15) {
      // Near the end of a canopy it hangs from that instead of standing beside the last column.
      const end = p.roofs.flatMap(([a, b]) => [[a, 1.5], [b, -1.5]]).find(([e]) => Math.abs(at - e) < 1.5), x = end ? end[0] + end[1] : at;
      if (Math.abs(x - box) < 3.4) continue;
      const c = this.columns(p, x), y = this.height(p, x, c[0]), roof = under(x), L = this.section(p, x), up = (z: number) => (this.style.rise ? this.over(L, z) - y - 0.1 : 3.05);
      if (B.mouths.some((m) => x > m[0] - 1.6 && x < m[1] + 1.6 && c.some((z) => z > m[2] - 0.4 && z < m[3] + 0.4))) continue;
      const put = (z: number, dz: number) => { S.hang(name, x, y + 2.44, z, 0, dz, 2.1, 0.44, !island); if (!roof || island) for (const e of [-0.85, 0.85]) D.beam([x + e, y, z - dz * 0.036], [x + e, y + (roof ? up(z) : 2.69), z - dz * 0.036], 0.06, roof ? beam : post); else D.beam([x, y + 2.64, z - dz * 0.036], [x, y + up(z) - 0.05, z - dz * 0.036], 0.06, beam); };
      if (island) { put(c[0] - 0.12, -1); put(c[1] + 0.12, 1); } else put(c[0] + (p.lo !== undefined ? -0.14 : 0.14), p.lo !== undefined ? -1 : 1);
    } };
    B.fine(names);
    const at = mapSpot(this, p), map = this.cells(S).map;
    if (at) { S.hang(map, at.x, at.y, at.z - at.s * 0.04, 0, -(at.s || 1), 1.08, 1.22); if (!at.s) S.hang(map, at.x, at.y, at.z + 0.04, 0, 1, 1.08, 1.22); }
    const [bx, by, bz] = new Warm(this, p).button;
    S.hang(this.cells(S).heat!, bx - 0.05, by + 0.28, bz, -1, 0, 0.42, 0.1);
    // Lamp posts where there is no canopy.
    let nth = 0;
    for (let at = p.from + 4; at < p.to - 2; at += 11) {
      const off = ((at - p.from + 13.5) % 15) - 7.5, x = Math.abs(off) < 1.6 ? at - off + (off < 0 ? -1.6 : 1.6) : at; // not right behind a name board
      if (under(x) || p.roofs.some(([a, b]) => x > a - 2 && x < b + 2) || Math.abs(x - box) < 2.6) continue;
      const [a, b] = this.span(p, x), z = island ? (a + b) / 2 : p.lo !== undefined ? Math.min(b - 0.3, a + 4) : Math.max(a + 0.3, b - 4), y = this.height(p, x, z);
      if (p.holes?.some((h) => x > h[0] - 0.5 && x < h[1] + 0.5 && z > h[2] - 0.4 && z < h[3] + 0.4) || B.mouths.some((m) => x > m[0] - 0.4 && x < m[1] + 0.4 && z > m[2] - 0.4 && z < m[3] + 0.4)) continue;
      if (this.plan.blue === 'damen') { crook(B, x, y, z, island ? [1, -1] : [p.lo !== undefined ? -1 : 1]); continue; }
      B.post(x, z, 0.08, y, y + 3.7);
      if (this.style.salt && nth++ % 2 === 0) saltBox(B, x + 0.72, y, z + (island ? 0 : p.lo !== undefined ? -0.06 : 0.06), p.lo !== undefined ? -1 : 1);
      if (lamps === 'mast') { D.cyl(x, z, y, y + 4.7, 0.08, 0.065, 6, iron, 0, false); for (const e of island ? [1, -1] : [p.lo !== undefined ? -1 : 1]) { D.beam([x, y + 4.5, z], [x, y + 4.62, z + e * 0.7], 0.06, iron); D.box(x, y + 4.66, z + e * 1.0, 0.34, 0.12, 0.74, 0x7d868a, 0, 'b'); D.box(x, y + 4.59, z + e * 1.0, 0.26, 0.03, 0.62, 0xf6efdd, M.LAMP, 't'); } D.box(x + 0.12, y + 3.7, z, 0.16, 0.2, 0.2, 0x2b3236); continue; }
      if (lamps === 'twin') { D.box(x, y + 2.05, z, 0.13, 4.1, 0.13, beam, 0, 'b'); D.box(x, y + 4.02, z, 0.09, 0.09, 1.1, beam); for (const e of [1, -1]) { D.box(x, y + 4.02, z + e * 0.86, 0.34, 0.2, 0.66, 0xb9bec0, 0, 'b'); D.box(x, y + 3.91, z + e * 0.86, 0.26, 0.03, 0.56, 0xffe2b4, M.LAMP, 't'); } continue; }
      D.cyl(x, z, y, y + 3.7, 0.07, 0.05, 6, iron, 0, false);
      for (const e of island ? [1, -1] : [p.lo !== undefined ? -1 : 1]) { D.beam([x, y + 3.6, z], [x, y + 3.75, z + e * 0.8], 0.05, iron); D.box(x, y + 3.74, z + e * 1.0, 0.24, 0.07, 0.6, 0xf6efdd, M.LAMP); }
    }
    this.boards(B, S, p, i);
  }

  /** Where the boards that count the minutes hang, for each platform. */
  counts: [number, number][][] = [];
  /** Hanging direction boards by the stairs. */
  private boards(B: Kit, S: Sheet, p: Plat, i: number) { const [plus, minus] = this.cells(S).way[i]; this.gantry(B, p, i, 2.6, (x, y, z, w) => { S.hang(minus, x + 0.04, y, z, 1, 0, w, w * 0.183); S.hang(plus, x - 0.04, y, z, -1, 0, w, w * 0.183); }); }

  /** Hang something `w` wide over the walkway `off` metres past the top of each stair, from the canopy or from a post of its own. */
  private gantry(B: Kit, p: Plat, i: number, off: number, put: (x: number, y: number, z: number, w: number) => void) {
    const seen: number[] = [], island = p.lo !== undefined && p.hi !== undefined, s = p.lo !== undefined ? 1 : -1, wide = (x: number) => { const [a, b] = this.span(p, x); return b - a; };
    for (const q of this.plan.stairs) if (q.to === i && q.up[q.up.length - 1][5] === 1) {
      const t = q.up[q.up.length - 1], d = Math.abs(t[3] - t[0]) > 0.1 ? Math.sign(t[3] - t[0]) : 1;
      let x = Math.max(p.from + 1, Math.min(p.to - 1, t[3] + d * off));
      const roof = p.roofs.some(([m, n]) => x > m && x < n);
      // Without a canopy it needs the railing behind it, past the landing of the stairs.
      if (!roof && !island) x += d * ([0, 0.7, 1.4].find((e) => wide(x + d * e) < 3.2) ?? 0);
      if (seen.some((v) => Math.abs(v - x) < 9)) continue;
      seen.push(x);
      const [a, b] = this.span(p, x), room = b - a - 0.3, lane = this.own?.lane, w = island ? 2.3 : Math.min(2.3, room - 0.4, lane ?? 9), inset = lane ? 0.2 + w / 2 : Math.min(1.75, room - w / 2), z = island ? (a + b) / 2 : s > 0 ? a + inset : b - inset, y = this.height(p, x, z), D = B.draw;
      put(x, y + 2.62, z, w);
      const BEAM = B.steel, { rise } = this.style, L = roof ? this.section(p, x) : null;
      for (const e of [0.2 - w / 2, w / 2 - 0.2]) D.beam([x, y + 2.8, z + e], [x, L && rise ? this.over(L, z + e) - 0.06 : y + (roof ? 3.2 : 2.85), z + e], 0.05, BEAM);
      if (roof) continue;
      const posts = island ? [z - w / 2 - 0.05, z + w / 2 + 0.05] : [s > 0 ? b - 0.18 : a + 0.18];
      D.beam([x, y + 2.88, posts[0]], [x, y + 2.88, island ? posts[1] : z - (s * w) / 2], 0.08, B.steel);
      for (const e of posts) { D.beam([x, y, e], [x, y + 2.92, e], 0.09, B.steel); B.post(x, e, 0.06, y, y + 2.8); }
    }
  }

  // --------------------------------------------------------------- signs --
  private art = new WeakMap<Sheet, ReturnType<Station['draw']>>();
  cells(S: Sheet) { let a = this.art.get(S); if (!a) this.art.set(S, (a = this.draw(S))); return a; }

  /** Colours of the lines that stop here, without repeats. */
  get colors() { const out: { name: string; color: string }[] = []; for (const r of [...this.tracks.keys()].sort()) if (!out.some((o) => o.name === LINES[r])) out.push({ name: LINES[r], color: this.lines[r].route.color }); return out; }

  private draw(S: Sheet) {
    const { plan } = this, cols = this.colors;
    const bars = (c: CanvasRenderingContext2D, y: number, w: number, h: number) => cols.forEach((o, i) => { c.fillStyle = o.color; c.fillRect((w * i) / cols.length, y, w / cols.length, h); });
    /** Ends of a board in the colours of the lines: one block, or stripes one above the other. */
    const at = this.style.at, ends = (c: CanvasRenderingContext2D, w: number, h: number, e: number) => { const list = cols.length > 1 ? ['#c60c30', '#522398', '#62361b'] : [cols[0].color]; for (const x of [0, w - e]) { c.fillStyle = '#f4f4f0'; c.fillRect(x, 0, e, h); list.forEach((q, i) => { c.fillStyle = q; c.fillRect(x, (h * i) / list.length + (i ? 2 : 0), e, h / list.length - (i < list.length - 1 ? 2 : 0)); }); } };
    const wear = this.dress, name = wear ? S.cell(470, 98, (c, w, h) => { c.fillStyle = '#3a3e43'; c.fillRect(0, 0, w, h); cols.forEach((o, i) => { const v = h / cols.length; for (const x of [0, w - 48]) { c.fillStyle = o.color; c.fillRect(x, v * i, 48, v); } }); c.fillStyle = '#e9e7e0'; for (const x of [48, w - 52]) c.fillRect(x, 0, 4, h); fit(c, plan.name, 60, h / 2 + 3, 250, 66, '#fff', 750, 'left'); wear.grid.forEach((t, i) => fit(c, t, w - 64, h * (0.31 + i * 0.4), 86, 31, '#fff', 700, 'right')); }) : S.cell(420, 88, (c, w, h) => {
      if (!at) { c.fillStyle = '#1b2023'; c.fillRect(0, 0, w, h); bars(c, h - 16, w, 16); fit(c, plan.name, w / 2, (h - 14) / 2 + 3, w - 30, 58, '#fff'); return; }
      c.fillStyle = '#565a5d'; c.fillRect(0, 0, w, h); ends(c, w, h, 50); fit(c, plan.name, 64, h / 2 + 3, w - 226, 62, '#fff', 750, 'left'); at.forEach((t, i) => fit(c, t, w - 62, h * (0.3 + i * 0.4), 92, 31, '#fff', 700, 'right'));
    });
    const front = wear ? S.cell(760, 112, (c, w, h) => { const m = h * 0.54; c.fillStyle = cols[0].color; c.fillRect(0, 0, w, m); c.fillStyle = '#f7f5ee'; c.fillRect(0, m, w, h - m); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(20, 11, 40, 38, 8); c.fill(); c.fillStyle = cols[0].color; c.fillRect(27, 18, 26, 14); for (const e of [-1, 1]) { c.beginPath(); c.arc(40 + e * 9, 41, 3.4, 0, 7); c.fill(); } fit(c, plan.name, 76, m / 2 + 3, w - 100, 52, '#fff', 750, 'left'); fit(c, `${cols.map((o) => o.name).join(' and ')} ${cols.length > 1 ? 'Lines' : 'Line'}`, 76, m + (h - m) / 2 + 2, w - 100, 36, '#26282b', 700, 'left'); }) : S.cell(760, 112, (c, w, h) => {
      if (!at) { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); bars(c, h - 22, w, 22); fit(c, plan.name, w / 2, (h - 22) / 2 + 4, w - 60, 82, '#17252f', 800); return; }
      if (plan.id === 'sheridan') { c.fillStyle = '#1d1b19'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); fit(c, 'SHERIDAN “L”', w / 2, h / 2 + 4, w - 90, 78, '#ffe9b8', 750); return; }
      if (plan.id === 'belmont') { const g = c.createLinearGradient(0, 0, w, h); ['#7c8589', '#a4acaf', '#8a9397', '#9ea6a9', '#788185'].forEach((q, i) => g.addColorStop(i / 4, q)); c.fillStyle = g; c.fillRect(0, 0, w, h); const t = 'Belmont   Red and Brown Lines', q = 0.503; c.scale(q, 1); fit(c, t, w / 2 / q + 4, h / 2 + 8, (w - 30) / q, 78, 'rgba(30,34,36,.6)', 700); fit(c, t, w / 2 / q, h / 2 + 4, (w - 30) / q, 78, '#ffffff', 700); return; }
      c.fillStyle = '#3d4245'; c.fillRect(0, 0, w, h); ends(c, w, h, 46); fit(c, plan.name, w / 2, h / 2 + 4, w - 160, 84, '#fff', 750);
    });
    const blade = S.cell(170, 170, (c, w, h) => { c.fillStyle = '#17252f'; c.fillRect(0, 0, w, h); bars(c, h - 34, w, 34); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w / 2 - 34, 14, 68, 56, 14); c.fill(); c.fillStyle = '#17252f'; c.fillRect(w / 2 - 25, 24, 50, 22); c.fillStyle = '#17252f'; for (const e of [-1, 1]) { c.beginPath(); c.arc(w / 2 + e * 18, 58, 5.5, 0, 7); c.fill(); } fit(c, plan.name, w / 2, 103, w - 16, 36, '#fff', 800); });
    /** Pill with a destination in the line's colour. */
    const pill = (c: CanvasRenderingContext2D, r: number, x: number, y: number, w: number, h: number, px: number) => { c.fillStyle = this.lines[r].route.color; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill(); fit(c, TO[r] === 'the Loop' ? 'Loop' : TO[r], x + w / 2, y + h / 2 + 2, w - 16, px, '#fff', 800); };
    const arrow = (c: CanvasRenderingContext2D, x: number, y: number, a: number, r = 20) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#fff'; c.lineWidth = r * 0.36; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(r * 0.3, -r * 0.7); c.lineTo(r, 0); c.lineTo(r * 0.3, r * 0.7); c.stroke(); c.restore(); };
    const board = (left: number | undefined, right: number | undefined) => S.cell(460, 84, (c, w, h) => {
      c.fillStyle = '#1b2023'; c.fillRect(0, 0, w, h);
      const both = left !== undefined && right !== undefined;
      if (left !== undefined) { arrow(c, 34, h / 2, Math.PI); pill(c, left, 66, 14, both ? 158 : w - 82, h - 28, 40); }
      if (right !== undefined) { arrow(c, w - 34, h / 2, 0); pill(c, right, both ? w - 224 : 16, 14, both ? 158 : w - 82, h - 28, 40); }
    });
    // Walking toward +x, the track on the low z side is on the left.
    const way = plan.plats.map((p) => [board(p.lo, p.hi), board(p.hi, p.lo)] as const);
    const foot = plan.plats.map((p) => S.cell(400, 96, (c, w, h) => { c.fillStyle = '#1b2023'; c.fillRect(0, 0, w, h); arrow(c, 40, h / 2, -Math.PI / 2, 24); const r = [p.lo, p.hi].filter((q) => q !== undefined) as number[]; r.forEach((q, i) => pill(c, q, 82 + (i * (w - 92)) / r.length, 15, (w - 92) / r.length - 8, h - 30, 44)); }));
    const note = (t: string, w = 300, h = 60) => S.cell(w, h, (c) => { c.fillStyle = '#f6c63c'; c.fillRect(0, 0, w, h); fit(c, t, w / 2, h / 2 + 2, w - 18, 34, '#1b2023', 750); });
    const map = S.cell(300, 340, (c, w, h) => this.map(c, w, h));
    return { name, front, blade, way, foot, map, escalator: plan.stairs.some((s) => s.moving) ? note('Escalator is a stair today') : null, heat: note('Press for heat', 200, 48) };
  }

  /** Line diagram with this station marked. */
  private map(c: CanvasRenderingContext2D, w: number, h: number) {
    c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#17252f'; c.fillRect(0, 0, w, 34); fit(c, 'Trains on this map', w / 2, 19, w - 20, 25, '#fff');
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const l of this.lines) for (const q of l.halts) { const p = l.at(q.s, { x: 0, y: 0, z: 0 }); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    const k = Math.min((w - 90) / (x1 - x0), (h - 84) / (z1 - z0)), X = (x: number) => 36 + (x - x0) * k, Z = (z: number) => 56 + (z - z0) * k, p = { x: 0, y: 0, z: 0 };
    c.save(); c.beginPath(); c.rect(4, 36, w - 8, h - 40); c.clip();
    for (const l of [this.lines[0], this.lines[2], this.lines[4]]) { c.strokeStyle = l.route.color; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); for (let s = 0; s < l.length; s += 40) { l.at(s, p); c.lineTo(X(p.x) + (l.index === 2 ? 5 : 0), Z(p.z)); } c.stroke(); }
    c.restore();
    for (const l of [this.lines[0], this.lines[2], this.lines[4]]) for (const q of l.halts) { l.at(q.s, p); const me = q.id === this.plan.id, x = X(p.x) + (l.index === 2 ? 5 : 0), y = Z(p.z); c.beginPath(); c.arc(x, y, me ? 9 : 5, 0, 7); c.fillStyle = me ? '#e4002b' : '#fff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#17252f'; c.stroke(); if (l.index === 2 && (q.name === 'Belmont' || q.name === 'Fullerton')) continue; c.save(); c.translate(x, y); if (q.id === 'paulina' || q.id === 'southport') { c.translate(0, -7); c.rotate(-0.75); } /* these lie side by side */ fit(c, q.name, me ? 14 : 10, 1, 90, me ? 20 : 15, '#17252f', me ? 800 : 650, 'left'); c.restore(); }
    c.strokeStyle = '#17252f'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
  }

  // --------------------------------------------------------------- house --
  /** Steps up to the street doors where the pavement lies lower than the floor inside. */
  private stoop(B: Kit, fx: number, f: number, zc: number, half: number, G: number) {
    const h = G - this.level(...this.world(fx + f * 1.6, zc)), n = h < 0.2 ? 0 : Math.ceil(h / 0.19) - 1;
    for (let k = 1; k <= n; k++) { const a = fx + f * (0.1 + 0.36 * (k - 1)), b = fx + f * (0.12 + 0.36 * k); B.floor(Math.min(a, b), zc - half, Math.max(a, b), zc + half, G - (h * k) / (n + 1), 0xb9b4a8, M.CONCRETE, 0.5); }
  }

  /** Dress of the brick houses of 1900 and 1907: pilasters with a foot and a head, a cornice on little blocks, round heads for the windows and oak round the doors. */
  private classic(B: Kit, [x0, x1, z0, z1]: Box, f: number, G: number, T: number, gaps: Gap[], doors: Gap[], trim: number) {
    const D = B.draw, fx = f > 0 ? x1 : x0, oak = 0xa9682f, face = fx + (f * T) / 2;
    const post = (x: number, z: number, along: boolean) => { const w = (a: number, b: number) => (along ? [a, b] : [b, a]) as [number, number]; for (const [y, t, u, v] of [[0.35, 0.7, 0.46, 0.2], [1.62, 1.86, 0.34, 0.12], [2.66, 0.24, 0.46, 0.2]]) { const [sx, sz] = w(v, u); D.box(x, G + y, z, sx, t, sz, trim, M.STONE); } };
    // Between the openings of the front, and along the other walls.
    const stops = [...gaps].sort((a, b) => a[0] - b[0]); post(face + f * 0.02, z0 + 0.16, true); post(face + f * 0.02, z1 - 0.16, true);
    for (let i = 0; i + 1 < stops.length; i++) { const a = stops[i][1], b = stops[i + 1][0]; if (b - a > 0.3) post(face + f * 0.02, z0 + (a + b) / 2, true); }
    for (const g of stops) {
      const door = doors.includes(g), a = z0 + g[0], b = z0 + g[1], m = (a + b) / 2;
      if (door) { for (const e of [a + 0.05, b - 0.05]) D.box(fx, G + 1.22, e, T + 0.1, 2.44, 0.1, oak, M.BOARDS, 'b'); D.box(fx, G + 2.1, m, T + 0.1, 0.12, b - a, oak, M.BOARDS); D.box(fx, G + 2.42, m, T + 0.1, 0.08, b - a, oak, M.BOARDS); continue; }
      // Round head: brick in the corners of the opening, and a band of terra cotta.
      const r = (b - a) / 2, y = G + g[3]! - r * 0.8, x = face + f * 0.015, n = 8; for (let k = 0; k < n; k++) { const p = (Math.PI * k) / n, q = (Math.PI * (k + 1)) / n, za = m + Math.cos(p) * r, zb = m + Math.cos(q) * r, ya = y + Math.sin(p) * r * 0.8, yb = y + Math.sin(q) * r * 0.8; D.quad([x, ya, za], [x, yb, zb], [x, G + g[3]! + 0.02, zb], [x, G + g[3]! + 0.02, za], trim, M.STONE, true); D.beam([x + f * 0.02, ya, za], [x + f * 0.02, yb, zb], 0.09, trim); }
      D.box(face + f * 0.05, G + g[2]! - 0.06, m, 0.16, 0.12, b - a + 0.2, trim, M.STONE);
    }
    for (const [z, s] of [[z0, -1], [z1, 1]]) for (const x of [x0 + 0.16, x1 - 0.16]) post(x, z + s * (T / 2 + 0.02), false);
  }

  private house(B: Kit, S: Sheet, G: number) {
    const { plan } = this, H = plan.house, [x0, x1, z0, z1] = H.box, D = B.draw, f = H.face, fx = f > 0 ? x1 : x0, bx = f > 0 ? x0 : x1, W = z1 - z0, zc = (z0 + z1) / 2, h = 3.45, T = 0.24, art = this.cells(S);
    const look = { brick: [0x86513f, M.BRICK, 0xb08a76], old: [0x97543f, M.BRICK, 0xe0d2b4], cream: [0xd8cbb0, M.STONE, 0xf0e7d2], glass: [0x8b9694, M.CONCRETE, 0x5d6b68], modern: [0x935a4e, M.BRICK, 0xe9eae6], white: [0xd6d9d5, M.TILE, 0xeceeea] }[H.look] as [number, number, number];
    const [wall, code, trim] = [this.dress?.wall ?? look[0], look[1], this.dress?.trim ?? look[2]], new_ = H.look === 'glass' || H.look === 'modern' || H.look === 'white', sill = new_ ? 0.35 : 0.95;
    // Floor and paving.
    for (const [a, b, c, d] of [H.box, ...plan.yard]) { B.floor(a - 0.02, c - 0.02, b + 0.02, d + 0.02, G, 0xb6b1a6, M.TILE, 0.55); }
    // Front: two doorways in the middle, windows beside them.
    const dw = Math.min(1.7, W / 4), gap = 0.36, doors: Gap[] = [[W / 2 - gap / 2 - dw, W / 2 - gap / 2, 0, 2.45], [W / 2 + gap / 2, W / 2 + gap / 2 + dw, 0, 2.45]], gaps: Gap[] = [...doors];
    const room = W / 2 - gap / 2 - dw - 0.45, n = Math.floor(room / 1.5);
    for (let i = 0; i < n; i++) { const w = (room - 0.35 * n) / n, a = 0.35 + i * (w + 0.35); gaps.push([a, a + w, sill, 2.75], [W - a - w, W - a, sill, 2.75]); }
    B.wall(fx, z0, fx, z1, G, G + h, T, wall, code, gaps);
    const glaze = (ax: number, az: number, ux: number, uz: number, list: Gap[], drop: Gap[] = []) => { for (const g of list) { if (drop.includes(g)) { B.pane(ax + ux * g[0], az + uz * g[0], ax + ux * g[1], az + uz * g[1], G + 2.12, G + g[3]!, false); D.beam([ax + ux * g[0], G + 2.1, az + uz * g[0]], [ax + ux * g[1], G + 2.1, az + uz * g[1]], 0.07, trim); continue; } B.pane(ax + ux * g[0], az + uz * g[0], ax + ux * g[1], az + uz * g[1], G + g[2]!, G + g[3]!); const m = (g[0] + g[1]) / 2; if (g[1] - g[0] > 1.3) D.beam([ax + ux * m, G + g[2]!, az + uz * m], [ax + ux * m, G + g[3]!, az + uz * m], 0.06, trim); } };
    glaze(fx, z0, 0, 1, gaps, doors);
    // White frames round the doors of the new stations, with the glass leaves standing open inside.
    if (H.look === 'modern' || H.look === 'white') B.fine(() => { const e = dw + gap / 2; D.box(fx, G + 1.24, zc, T + 0.08, 2.48, gap + 0.04, trim, 0, 'tb'); D.box(fx, G + 2.5, zc, T + 0.08, 0.13, e * 2 + 0.2, trim); for (const s of [1, -1]) { D.box(fx, G + 1.24, zc + s * (e + 0.03), T + 0.08, 2.48, 0.14, trim, 0, 'tb'); for (const z of [zc + s * (e - 0.1), zc + s * (gap / 2 + 0.05)]) { const a = fx - f * 0.16, b = fx - f * 0.98; B.pane(a, z, b, z, G + 0.25, G + 2.0, false); for (const y of [0.13, 1.02, 2.06]) D.beam([a, G + y, z], [b, G + y, z], y < 0.5 ? 0.13 : 0.06, trim); for (const x of [a, b]) D.beam([x, G + 0.05, z], [x, G + 2.1, z], 0.06, trim); } } });
    // Other walls, with openings where people walk through and windows where there is room.
    const side = (ax: number, az: number, bx2: number, bz: number, open: [number, number][], base: number) => {
      const L = Math.hypot(bx2 - ax, bz - az), g: Gap[] = open.map(([p, q]) => [Math.max(0.15, Math.min(p, q) - base), Math.min(L - 0.15, Math.max(p, q) - base), 0, 2.5]), win: Gap[] = [];
      const stops = [0, ...g.flatMap((q) => [q[0], q[1]]), L].sort((p, q) => p - q);
      for (let i = 0; i + 1 < stops.length; i += 2) { const a = stops[i] + 0.7, b = stops[i + 1] - 0.7, k = Math.floor((b - a + 0.6) / 2.6); for (let j = 0; j < k; j++) { const c = a + ((b - a) * (j + 0.5)) / k; win.push([c - 0.75, c + 0.75, Math.max(1.0, sill), 2.55]); } }
      B.wall(ax, az, bx2, bz, G, G + h, T, wall, code, [...g, ...win]);
      glaze(ax, az, (bx2 - ax) / L, (bz - az) / L, win);
    };
    side(bx, z0, bx, z1, H.back ?? [], z0);
    side(x0, z0, x1, z0, H.lo ?? [], x0); side(x0, z1, x1, z1, H.hi ?? [], x0);
    // Base course, cornice and roof.
    const o = 0.14;
    B.fine(() => { for (const [m, q, p, r] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [bx, bx, z0, z1]] as const) D.box((m + q) / 2, G + h - 0.12, (p + r) / 2, q - m + T + o, 0.26, r - p + T + o, trim, new_ ? 0 : M.STONE);
    D.box(fx, G + h - 0.12, zc, T + o, 0.26, W + T + o, trim, new_ ? 0 : M.STONE); });
    if (H.look === 'brick' || H.look === 'old') B.fine(() => this.classic(B, H.box, f, G, T, gaps, doors, trim));
    if (!H.hall) {
      const lip = this.style.at ? 0.06 : 0.9; // no eaves before a front of its own
      D.box((x0 + x1) / 2 + f * (lip - 0.2) / 2, G + h + 0.09, zc, x1 - x0 + lip + 0.2, 0.16, W + 0.5, 0x8d8a82, M.CONCRETE);
      const q = [[x0 - 0.2, z0 - 0.25], [x1 + 0.2, z0 - 0.25], [x1 + 0.2, z1 + 0.25], [x0 - 0.2, z1 + 0.25]].map(([a, b]) => B.world(a, G + h + 0.17, b));
      B.floors.quad(q[0], q[1], q[2], q[3], 0.2);
      const nx = Math.max(1, Math.round((x1 - x0) / 3.6)), nz = Math.max(1, Math.round(W / 3.6));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) D.box(x0 + ((x1 - x0) * (i + 0.5)) / nx, G + h - 0.03, z0 + (W * (j + 0.5)) / nz, 1.2, 0.05, 0.18, 0xfff4de, M.LIT, 't');
    }
    // White bars across the large panes of the new stations.
    if (H.look === 'modern' || H.look === 'white') B.fine(() => { for (const g of gaps.slice(2)) { const a = z0 + g[0], b = z0 + g[1]; const m = (a + b) / 2, bar = (y0: number, y1: number, za: number, zb: number) => D.quad([fx, y0, za], [fx, y0, zb], [fx, y1, zb], [fx, y1, za], trim, 0, true); for (const y of [0.95, 1.55, 2.15]) bar(G + y - 0.025, G + y + 0.025, a, b); bar(G + sill, G + 2.75, m - 0.025, m + 0.025); } });
    // Name over the doors, blade signs that can be read along the pavement, line maps inside. `out` is how far the front stands before the wall.
    let front: ReturnType<typeof dress> = { out: 0 }; B.fine(() => { front = dress(this, B, { G, fx, f, zc, W, h, half: dw + gap / 2, trim }); }); // in the shade of the tracks
    const { out, wide, tall = 0.147, y: ny = h - 0.52 } = front, nw = wide ?? Math.min(W - 0.4, 6.1), nh = nw * tall;
    D.box(fx + f * (T / 2 + 0.07 + out), G + ny, zc, 0.16, nh + 0.08, nw + 0.08, trim);
    S.hang(art.front, fx + f * (T / 2 + 0.165 + out), G + ny, zc, f, 0, nw, nh);
    this.stoop(B, fx, f, zc, dw + gap / 2 + 0.6, G);
    if (H.hall) for (let x = x0 + 3.2; x < x1 - 1.5; x += 5.4) for (const z of [zc - 3.4, zc + 3.4]) if (!plan.stairs.some((s) => s.up.some((q) => x > Math.min(q[0], q[3]) - 1.2 && x < Math.max(q[0], q[3]) + 1.2 && Math.abs(z - q[1]) < 1.8))) { D.box(x, G + 3.32, z, 1.7, 0.07, 0.2, 0xfff4de, M.LIT); for (const e of [-0.6, 0.6]) D.beam([x + e, G + 3.35, z], [x + e, G + 5.6, z], 0.025, B.bars); }
    for (const e of [1, -1]) { const z = zc + e * (W / 2 - 0.1), x = fx + f * 0.85; D.beam([fx, G + 3.1, z], [x + f * 0.5, G + 3.1, z], 0.06, B.steel); S.hang(art.blade, x, G + 2.64, z, 0, 1, 0.86, 0.86, true); }
    S.hang(art.map, bx + f * (T / 2 + 0.04), G + 1.55, zc + (H.back?.length ? (H.back.length > 1 ? 0 : W / 2 - 0.9) : W / 4), f, 0, 1.15, 1.3);
    // A board over the foot of every stair.
    for (const st of plan.stairs) {
      const a = st.up[0];
      if (a[2] !== 0 && !(H.hall && st.up.length > 1)) continue;
      const dx = Math.sign(Math.round((a[3] - a[0]) * 10)), dz = dx ? 0 : Math.sign(a[4] - a[1]), y = G + (a[2] ? a[2] * 6.5 : 0) + 2.56, x = a[0] + dx * 0.15, z = a[1] + dz * 0.15, w = a[6] / 2 + 0.16;
      if (H.hall && !st.moving && a[2] === 0) { S.hang(art.foot[0], x, y + 0.2, z + 0.72, -dx, -dz, 1.4, 0.34); if (art.foot[1]) S.hang(art.foot[1], x, y + 0.2, z - 0.72, -dx, -dz, 1.4, 0.34); } else S.hang(art.foot[st.to], x, y, z, -dx, -dz, 1.75, 0.42);
      if (a[2] === 0) for (const e of [1, -1]) { const p = [x + dz * w * e, z + dx * w * e]; D.beam([p[0], G, p[1]], [p[0], y + 0.3, p[1]], 0.08, B.steel); D.beam([x, y + 0.3, z], [p[0], y + 0.3, p[1]], 0.08, B.steel); B.post(p[0], p[1], 0.06, G, y); }
      if (st.moving && art.escalator) { S.hang(art.escalator, a[0] - dx * 0.5, G + 1.05, a[1] + 0.62, -dx, 0, 0.62, 0.13, true); D.beam([a[0] - dx * 0.5, G, a[1] + 0.62], [a[0] - dx * 0.5, G + 0.98, a[1] + 0.62], 0.05, B.bars); }
    }
  }
}

const lerp = (a: [number, number], b: [number, number], x: number) => (Math.abs(b[0] - a[0]) < 1e-6 ? b[1] : a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))));

/** Ring around everything a station owns, in world corners. */
/** The map leaves strips of grass and gravel in the sidewalk before some of the entrances. */
export function forecourt(w: World, st: Station) {
  if (!st.style.at) return;
  const [x0, x1] = st.plan.house.box, f = st.plan.house.face, a = f > 0 ? x1 - 2 : x0 + 2, all = [st.plan.house.box, ...st.plan.yard], z0 = Math.min(...all.map((b) => b[2])) - 3, z1 = Math.max(...all.map((b) => b[3])) + 3;
  const q = [[a, z0], [a + f * 10, z0], [a + f * 10, z1], [a, z1]].map(([x, z]) => st.world(x, z)), X = q.map((p) => p[0]), Z = q.map((p) => p[1]), box = [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)];
  const soft = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS, C.PATH, C.BALLAST]);
  w.onChunk.push((c, on) => { if (on) reclass(c, box, (k) => (soft.has(k) ? C.SIDEWALK : k), 9); });
}
export function ground(st: Station, b: Box): [number, number][] { return [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]].map(([x, z]) => st.world(x, z)); }

/** Clear mapped decks, trees and cars where the station stands, and street furniture where people walk. */
export function clearStation(g: Game, st: Station) {
  const { plan } = st, W = g.world, from = Math.min(...plan.plats.map((p) => p.from)), to = Math.max(...plan.plats.map((p) => p.to)), wide = plan.id === 'western' ? 32 : 18;
  W.clearing(ground(st, [from - 36, to + (plan.id === 'damen' ? 74 : 36), -wide, wide]), { trees: false, furniture: false, cars: false, decks: true });
  W.clearing(ground(st, [from - 2, to + 2, -13, 13.5]), { furniture: false, cars: false });
  const boxes: Box[] = [plan.house.box, ...plan.yard];
  for (const s of plan.stairs) for (const f of s.up) boxes.push([Math.min(f[0], f[3]) - 0.5, Math.max(f[0], f[3]) + 0.5, Math.min(f[1], f[4]) - 1.3, Math.max(f[1], f[4]) + 1.3]);
  if (plan.blue === 'western') boxes.push([63.3, 77, 2.4, 6.4], [74, 88, 4, 18.5]);
  if (plan.blue === 'damen') W.clearing(ground(st, [38, 41, -10.5, -7.5]), { trees: false, furniture: false, cars: false, buildings: true });
  for (const b of boxes) W.clearing(ground(st, [b[0] - 0.6, b[1] + 0.6, b[2] - 0.6, b[3] + 0.6]), { trees: true, furniture: plan.house.hall ? false : true, cars: true });
}

