import * as THREE from 'three';
import type { Hit, Station } from './atlas';
import { code, gridAt, numbers } from './grid';
import type { Game } from './game';
import { front } from '../landmarks/exteriors/fronts';
import type { Line as Track } from '../landmarks/trains/line';
import type { Net } from '../landmarks/street/net';
import { PLACES } from './places';
import { QUESTS } from './quests';
import { Course, Router, type Line, type Way } from './route';

/** Colours a saved pin can have. */
export const TINTS = ['#e4002b', '#0a6fb3', '#00693e', '#b85c00', '#6b3fa0'];
export interface Spot { x: number; z: number; label: string; place?: string }
export interface Saved extends Spot { id: string; color: string }
/** A train that comes: where it goes, the line's colour, and seconds until its doors open. */
export interface Due { to: string; line: string; color: string; wait: number }

const FT = 3.28084, MILE = 1609.34, MAX_SAVED = 40, MAX_LAST = 8;
/** Metres a second one really makes, by way of travel, stops and corners included. */
const PACE: Record<Way, number> = { foot: 4.2, bike: 8, car: 13, water: 12, hover: 18, air: 26 };
const ON: Record<Way, string> = { foot: 'on foot', bike: 'by bike', car: 'by car', water: 'by boat', hover: 'by hovercraft', air: 'by air' };

export const far = (m: number) => (m < 160 ? `${Math.round((m * FT) / 10) * 10} ft` : `${(m / MILE).toFixed(1)} mi`);
export const minutes = (s: number) => (s < 45 ? 'under a minute' : `${Math.max(1, Math.round(s / 60))} min`);
/** "6 blocks north, 3 west", counted in the address grid. */
export function blocks(ax: number, az: number, bx: number, bz: number): string {
  const a = numbers(ax, az), b = numbers(bx, bz), n = Math.round((b.n - a.n) / 100), w = Math.round((b.w - a.w) / 100), out: string[] = [], say = (v: number, d: string) => out.push(`${v}${out.length ? '' : v === 1 ? ' block' : ' blocks'} ${d}`);
  if (n) say(Math.abs(n), n > 0 ? 'north' : 'south');
  if (w) say(Math.abs(w), w > 0 ? 'west' : 'east');
  return out.join(', ');
}

/** Everything that helps to find the way: the route to the waypoint, saved pins, the last places, trains, and search. */
export class Finder {
  readonly router: Router;
  /** The way to the waypoint, once it is found. */
  course: Course | null = null;
  way: Way = 'foot';
  readonly trail = new Trail();
  private key = ''; private wish: Way = 'foot'; private since = 0; private lostT = 0; private rest = 0; private none = '';

  constructor(private g: Game) {
    this.router = new Router(g.world, g.atlas, () => (g as unknown as { street?: { net: Net | null } }).street?.net ?? null);
    g.stage.scene.add(this.trail.mesh);
    g.each.push((dt) => this.update(dt));
  }

  // ---------------------------------------------------------------- route --
  /** How the player gets about right now. */
  private mode(): Way {
    const G = this.g.garage, d = G.def;
    if (!d || G.walking) return 'foot';
    return d.kind === 'water' ? 'water' : d.kind === 'hover' ? 'hover' : d.kind === 'air' || d.kind === 'pack' ? 'air' : ['bike', 'scooter', 'goat'].includes(d.id) ? 'bike' : 'car';
  }

  private update(dt: number) {
    const { g, router: R } = this, P = g.player, w = front(g.waypoint), m = this.mode();
    if (!w || g.settings.route === 'off') { if (this.key) { this.key = ''; this.course = null; R.stop(); } this.trail.mesh.visible = false; return; }
    // Only once one has settled on a way of travelling: a hop off the bike is not a change of plans.
    if (m !== this.wish) { this.wish = m; this.since = 0; }
    this.since += dt;
    const way = this.since > 0.5 || !this.key ? m : this.way, key = `${w.x} ${w.z} ${way}`, train = !!g.act;
    if (g.settled && !train && key !== this.key) { if (!this.key.startsWith(`${w.x} ${w.z} `)) this.course = null; this.key = key; this.way = way; this.none = ''; this.seek(w.x, w.z); }
    R.work(g.input.active ? 2 : 6);
    const c = this.course;
    if ((this.rest -= dt) <= 0) {
      this.rest = 0.2;
      if (c) {
        c.follow(P.x, P.z);
        this.lostT = c.off > (this.way === 'water' || this.way === 'car' ? 70 : 40) && this.way !== 'air' ? this.lostT + 0.2 : 0;
        if (g.settled && !train && !R.busy && (this.lostT > 1 || this.way === 'air')) { this.lostT = 0; this.seek(w.x, w.z); }
      } else if (this.none && g.settled && !train && !R.busy) { const [x, z] = this.none.split(' ').map(Number); if (Math.hypot(P.x - x, P.z - z) > 250) { this.none = ''; this.seek(w.x, w.z); } }
    }
    this.trail.show(g.settings.route === 'ground' && c && !train && this.way !== 'air' ? c : null, P, g.world);
  }
  private seek(x: number, z: number) {
    const P = this.g.player, from: [number, number] = [P.x, P.z];
    this.router.ask(this.way, from, [x, z], (l) => { this.course = l ? new Course(l) : null; if (!l) this.none = `${from[0]} ${from[1]}`; });
  }

  /** What is left of the route, for the maps, or null while there is none. Kept until it changes. */
  line(): Line | null {
    const c = this.course;
    if (!c) return null;
    if (this.kept?.c !== c || Math.abs(this.kept.at - c.gone) > 4) this.kept = { c, at: c.gone, l: c.rest() };
    return this.kept.l;
  }
  private kept: { c: Course; at: number; l: Line } | null = null;
  /** Metres to go, and the point to turn to next. Straight ahead when there is no route. */
  ahead(x: number, z: number): { left: number; to: [number, number] } {
    const P = this.g.player, c = this.course, d = Math.hypot(x - P.x, z - P.z);
    if (!c || this.way === 'air' || d < 40 || c.off > 60) return { left: d, to: [x, z] };
    return { left: c.left, to: c.point(Math.min(c.total, c.gone + Math.max(14, Math.min(45, Math.hypot(P.vx, P.vz) * 2.4)))) };
  }
  /** Seconds for so many metres, the way one travels now. */
  eta(m: number) { return m / PACE[this.way]; }
  /** "6 blocks north, 3 west. 4 min by bike, 9 on foot." */
  tell(x: number, z: number): string {
    const P = this.g.player, d = Math.hypot(x - P.x, z - P.z), w = this.g.waypoint, mine = this.course && w && Math.hypot(w.x - x, w.z - z) < 2 && this.way !== 'air' ? this.course.left : 0;
    if (d < 25) return 'You are here';
    const m = mine || d * 1.25, now = this.mode(), dir = blocks(P.x, P.z, x, z), t = (k: Way, l = m) => minutes(l / PACE[k]), other: Way = now === 'foot' ? 'bike' : 'foot';
    return `${dir || far(d)}. ${now === 'air' ? `${t('air', d)} ${ON.air}` : now === 'water' || now === 'hover' ? `${t(now)} ${ON[now]}` : `${t(now)} ${ON[now]}, ${t(other)} ${ON[other]}`}`;
  }

  // ----------------------------------------------------- saved, last, parked --
  private get data() { return this.g.store.data; }
  saved(): Saved[] { return Object.entries(this.data.pins).map(([id, p]) => ({ id, ...p })); }
  savedAt(x: number, z: number) { return this.saved().find((p) => Math.hypot(p.x - x, p.z - z) < 3); }
  /** Keep a spot. Returns null when the list is full. */
  save(s: Spot, color = TINTS[Object.keys(this.data.pins).length % TINTS.length]): Saved | null {
    const D = this.data.pins, have = this.savedAt(s.x, s.z);
    if (have) return have;
    if (Object.keys(D).length >= MAX_SAVED) return null;
    let n = 1; while (D[`p${n}`]) n++;
    D[`p${n}`] = { x: s.x, z: s.z, label: s.label.slice(0, 40), color, ...(s.place ? { place: s.place } : {}) };
    this.g.store.touch();
    return { id: `p${n}`, ...D[`p${n}`] };
  }
  change(id: string, to: { label?: string; color?: string }) { const p = this.data.pins[id]; if (!p) return; if (to.label?.trim()) p.label = to.label.trim().slice(0, 40); if (to.color) p.color = to.color; this.g.store.touch(); }
  forget(id: string) { delete this.data.pins[id]; this.g.store.touch(); }

  /** Remember where one was taken by the map. */
  went(s: Spot) {
    const D = this.data.last, near = Object.keys(D).find((k) => Math.hypot(D[k].x - s.x, D[k].z - s.z) < 20);
    if (near) delete D[near];
    D[String(Date.now())] = { x: s.x, z: s.z, label: s.label, ...(s.place ? { place: s.place } : {}) };
    for (const k of Object.keys(D).sort((a, b) => +b - +a).slice(MAX_LAST)) delete D[k];
    this.g.store.touch();
  }
  last(): Spot[] { const D = this.data.last; return Object.keys(D).sort((a, b) => +b - +a).map((k) => D[k]); }

  /** The vehicle one got off, as long as it stands there. */
  parked(): Spot | null { const G = this.g.garage, v = G.current; return v && !G.riding ? { x: v.x, z: v.z, label: `Your ${v.def.name.replace(/^(?!L )./, (c) => c.toLowerCase())}` } : null; }

  // ---------------------------------------------------------------- trains --
  station(x: number, z: number): Station | null { let best: Station | null = null, bd = Infinity; for (const s of this.g.atlas.stations) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best; }
  private stops = new Map<Station, { l: Track; from: number }[]>();
  /** The next train of each line and direction at a station, the first one first. Empty where trains run under ground. */
  due(s: Station): Due[] {
    const T = (this.g as unknown as { trains?: { lines: Track[]; fleet: { clock: number }; HEADWAY: number } }).trains;
    if (!T) return [];
    let k = this.stops.get(s);
    if (!k) { const o = { x: 0, y: 0, z: 0 }; k = T.lines.flatMap((l) => l.halts.filter((h) => { if (h.name !== s.n) return false; l.at(h.s, o); return Math.hypot(o.x - s.x, o.z - s.z) < 320; }).map((h) => ({ l, from: h.from }))); this.stops.set(s, k); }
    return k.map(({ l, from }) => { const gone = (((T.fleet.clock - l.phase - from) % T.HEADWAY) + T.HEADWAY) % T.HEADWAY; return { to: l.route.to, line: l.route.line, color: l.route.color, wait: gone < 12 ? 0 : T.HEADWAY - gone }; }).sort((a, b) => a.wait - b.wait);
  }

  // ---------------------------------------------------------------- search --
  search(t: string): Hit[] {
    const g = this.g, seen = (x: number, z: number) => g.world.inPlay(x, z), more: Hit[] = [], park = this.parked();
    if (park) more.push({ label: park.label, sub: 'Parked', x: park.x, z: park.z });
    for (const p of this.saved()) more.push({ label: p.label, sub: 'Saved', x: p.x, z: p.z, id: p.place });
    for (const q of g.games.list) for (const s of q.spots?.length ? q.spots : q.x !== undefined ? [{ name: '', x: q.x, z: q.z! }] : []) more.push({ label: s.name ? `${q.name}, ${s.name}` : q.name, sub: 'Game', x: s.x, z: s.z });
    for (const q of QUESTS) if (q.x !== undefined && !q.secret) more.push({ label: q.name, sub: 'Quest', x: q.x, z: q.z! });
    for (const l of g.marks) for (const m of l.pins?.() ?? []) more.push({ label: m.name, sub: l.title, x: m.x, z: m.z });
    for (const l of g.locals.list) if (g.locals.heard(l)) more.push({ label: l.name, sub: l.job, x: l.x, z: l.z });
    return g.atlas.search(t, PLACES, seen, more);
  }

  /** Address of this page that opens at a spot. */
  link(x: number, z: number) { return `${location.origin}${location.pathname}#${code(x, z)}`; }
  grid(x: number, z: number) { return gridAt(x, z).text; }
}


const DOTS = 44, GAP = 3.6;
/** A quiet line of dots on the ground, along the next stretch of the route. */
export class Trail {
  readonly mesh: THREE.InstancedMesh;
  private at = NaN; private of: Course | null = null; private m = new THREE.Matrix4();
  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'varying vec2 q; varying float far; void main() { q = uv * 2.0 - 1.0; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); far = -p.z; gl_Position = projectionMatrix * p; }',
      // White with a dark rim, so that it shows on snow and sand as well as on asphalt.
      fragmentShader: `varying vec2 q; varying float far; void main() { float r = length(q), a = 1.0 - smoothstep(0.86, 1.0, r); vec3 c = mix(vec3(0.62, 0.87, 0.98), vec3(0.03, 0.08, 0.12), smoothstep(0.58, 0.7, r)); gl_FragColor = vec4(c, a * 0.85 * (1.0 - smoothstep(70.0, 150.0, far)));
        #include <colorspace_fragment>
      }`,
    }), DOTS);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.mesh.castShadow = this.mesh.receiveShadow = false;
  }
  show(c: Course | null, P: { y: number }, W: Game['world']) {
    this.mesh.visible = !!c;
    if (!c) { this.of = null; return; }
    // The dots stay where they are; only the ones behind go away and new ones come in front.
    const first = Math.ceil((c.gone + 2.5) / GAP);
    if (first === this.at && c === this.of) return;
    this.at = first; this.of = c;
    let y = P.y, n = 0;
    for (let i = 0; i < DOTS; i++) {
      const s = (first + i) * GAP;
      if (s > c.total - 1) break;
      const [x, z] = c.point(s);
      y = W.floor(x, z, y + 1.2).y;
      this.m.makeScale(0.42, 1, 0.42).setPosition(x, y + 0.05, z);
      this.mesh.setMatrixAt(n++, this.m);
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
