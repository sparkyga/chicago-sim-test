import type { Settings } from '../core/settings';
import type { Atlas } from '../game/atlas';
import type { Finder, Rolling } from '../game/finder';
import { PLACES } from '../game/places';
import type { Quest } from '../game/quests';
import { C } from '../world/classes';
import type { World } from '../world/world';
import { el } from './dom';

export const INK = '#17252f', PAPER = '#f7f5ee', RED = '#e4002b', BLUE = '#0a6fb3', DISPLAY = "'Big Shoulders Variable', Impact, sans-serif", BODY = "Overpass, system-ui, sans-serif";

/** Flat map colours by ground class. */
const COLOR = (() => {
  const c = new Array<number>(256).fill(0xeee8da), set = (h: number, ...k: number[]) => { for (const i of k) c[i] = h; };
  set(0xffffff, C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN);
  set(0xf6dfa4, C.HIGHWAY);
  set(0xf8f5ec, C.ALLEY, C.SERVICE, C.PARKING);
  set(0xd2e2b8, C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS, C.PITCH);
  set(0xbdd6a4, C.WOODS);
  set(0xf5e6b8, C.SAND);
  set(0xe9d3a4, C.PATH, C.TRAIL, C.BOARDWALK);
  set(0xc9d8c0, C.COURT, C.TRACK, C.PLAYGROUND, C.INFIELD);
  set(0xa9d6ec, C.LAKE, C.RIVER, C.POND, C.POOL);
  set(0xcfc6b6, C.BALLAST, C.TIES, C.PLATFORM);
  set(0xdacfbd, C.BUILDING);
  set(0xd5cec0, C.PIER, C.ROCK, C.DECK);
  return c;
})();
/** Class 0, nothing mapped, stays see-through. */
const RGBA = new Uint32Array(COLOR.map((h, i) => !i ? 0 : ((255 << 24) | ((h & 255) << 16) | (h & 0xff00) | (h >> 16)) >>> 0));
const TILE = 256;
/** Tiles that are kept, a quarter of a megabyte each, or as many as the last picture had. */
const KEPT = 40;

/** A raster of ground classes as pictures: one coarse sheet, and sharp tiles made when needed. */
class Sheet {
  private mid: HTMLCanvasElement | null = null;
  private tiles = new Map<number, HTMLCanvasElement>();
  constructor(private cls: Uint8Array, private w: number, private h: number, private x: number, private z: number, private res: number) {}

  private sheet() {
    if (this.mid) return this.mid;
    const { w, h, cls: o } = this, W = w >> 1, H = h >> 1, e = document.createElement('canvas');
    e.width = W; e.height = H;
    const c = e.getContext('2d')!, im = c.createImageData(W, H), d = im.data, R = COLOR.map((v) => v >> 16), G = COLOR.map((v) => (v >> 8) & 255), B = COLOR.map((v) => v & 255);
    for (let y = 0, q = 0; y < H; y++) for (let x = 0, p = y * 2 * w; x < W; x++, p += 2, q += 4) {
      const a = o[p], b = o[p + 1], f = o[p + w], g = o[p + w + 1];
      if (!a || !b || !f || !g) continue;
      d[q] = (R[a] + R[b] + R[f] + R[g]) >> 2; d[q + 1] = (G[a] + G[b] + G[f] + G[g]) >> 2; d[q + 2] = (B[a] + B[b] + B[f] + B[g]) >> 2; d[q + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    return (this.mid = e);
  }

  private tile(i: number, j: number) {
    const k = j * 64 + i, t = this.tiles.get(k);
    if (t) { this.tiles.delete(k); this.tiles.set(k, t); return t; } // to the end of the list: the ones not looked at for longest go first
    const { w, cls: o } = this, e = document.createElement('canvas');
    e.width = e.height = TILE;
    const c = e.getContext('2d')!, im = c.createImageData(TILE, TILE), d = new Uint32Array(im.data.buffer);
    for (let y = 0, n = Math.min(TILE, w - i * TILE); y < TILE; y++) for (let x = 0, p = (j * TILE + y) * w + i * TILE; x < n; x++) d[y * TILE + x] = RGBA[o[p + x]];
    c.putImageData(im, 0, 0);
    this.tiles.set(k, e);
    return e;
  }

  /** X and Z turn metres into pixels, s is pixels per metre. `turned`: the canvas is, so tiles have to overlap or their edges would show. */
  draw(c: CanvasRenderingContext2D, W: number, H: number, X: (x: number) => number, Z: (z: number) => number, cx: number, cz: number, s: number, turned = false) {
    const { w, h, x: x0, z: z0, res } = this;
    if (s * res < 0.84 || turned) c.drawImage(this.sheet(), X(x0), Z(z0), w * res * s, h * res * s);
    if (s * res < 0.84) return;
    const m = TILE * res, i0 = Math.max(0, Math.floor((cx - W / 2 / s - x0) / m)), i1 = Math.min(Math.ceil(w / TILE) - 1, Math.floor((cx + W / 2 / s - x0) / m)), j0 = Math.max(0, Math.floor((cz - H / 2 / s - z0) / m)), j1 = Math.min(Math.ceil(h / TILE) - 1, Math.floor((cz + H / 2 / s - z0) / m));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ax = Math.round(X(x0 + i * m)), az = Math.round(Z(z0 + j * m)), bx = Math.round(X(x0 + (i + 1) * m)), bz = Math.round(Z(z0 + (j + 1) * m));
      c.drawImage(this.tile(i, j), ax, az, bx - ax + (turned ? 1 : 0), bz - az + (turned ? 1 : 0));
    }
    const most = Math.max(KEPT, (i1 - i0 + 1) * (j1 - j0 + 1));
    for (const [k, e] of this.tiles) { if (this.tiles.size <= most) break; e.width = 0; this.tiles.delete(k); }
  }
}

/** The ground map: the mapped area, and around it the rest of the city as soon as that has loaded. */
export class MapBase {
  private far: HTMLCanvasElement | null = null;
  private around: Sheet[] = [];
  private map: Sheet;
  constructor(readonly world: World) {
    const { x0, z0, overview: { w, h, res } } = world.man;
    this.map = new Sheet(world.overview, w, h, x0, z0, res);
    world.beyond.onReady.push(() => { this.around = world.beyond.sheets.map((q) => new Sheet(q.cls, q.w, q.h, q.x, q.z, q.res)); });
  }

  /** Lake and land outside the mapped area, until more is known. */
  private beyond() {
    if (this.far) return this.far;
    const { cls, n } = this.world.outer, e = document.createElement('canvas');
    e.width = e.height = n;
    const c = e.getContext('2d')!, im = c.createImageData(n, n), d = new Uint32Array(im.data.buffer), land = 0xffcbdce4;
    for (let i = 0; i < n * n; i++) d[i] = cls[i] === C.LAKE ? RGBA[C.LAKE] : land;
    c.putImageData(im, 0, 0);
    return (this.far = e);
  }

  /** Draw the map centred on (cx, cz) with s pixels per metre, `k` pixels to a point of the screen. What lies past the road works is faded. `turned`: the canvas is, so
   *  tiles have to overlap or their edges would show. */
  draw(c: CanvasRenderingContext2D, W: number, H: number, cx: number, cz: number, s: number, k = 1, turned = false) {
    this.ground(c, W, H, cx, cz, s, turned);
    const p = this.world.play, X = (x: number) => (x - cx) * s + W / 2, Z = (z: number) => (z - cz) * s + H / 2, ring = () => { for (let i = 0; i < p.length; i += 2) c.lineTo(X(p[i]), Z(p[i + 1])); c.closePath(); };
    c.save();
    c.beginPath(); c.rect(-9, -9, W + 18, H + 18); c.moveTo(X(p[0]), Z(p[1])); ring(); c.fillStyle = '#e9e5dab4'; c.fill('evenodd');
    // The line looks like what stands there: orange and white, quietly.
    c.lineJoin = 'round'; c.beginPath(); ring(); c.strokeStyle = '#fffc'; c.lineWidth = 3.6 * k; c.stroke(); c.setLineDash([5 * k, 4 * k]); c.strokeStyle = '#d9762b'; c.lineWidth = 2 * k; c.stroke();
    c.restore();
  }
  private ground(c: CanvasRenderingContext2D, W: number, H: number, cx: number, cz: number, s: number, turned: boolean) {
    const X = (x: number) => (x - cx) * s + W / 2, Z = (z: number) => (z - cz) * s + H / 2;
    c.fillStyle = '#e4dccb';
    c.fillRect(0, 0, W, H);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const O = this.world.outer;
    if (!this.around.length) c.drawImage(this.beyond(), X(-O.half), Z(-O.half), O.n * O.res * s, O.n * O.res * s);
    for (const l of [...this.around, this.map]) l.draw(c, W, H, X, Z, cx, cz, s, turned);
  }
}

export interface Pin { x: number; z: number; label: string; place?: string }
/** Something a module puts on both maps, see `g.marks`. */
export interface Mark {
  x: number; z: number; name: string;
  /** Small line under the name on the card, such as "Boats, three laps", and a sentence or two below it. */
  sub?: string; what?: string;
  icon?: 'flag' | 'dot';
  /** Colour of a dot. */
  color?: string;
  /** Shown as a small disc: 0 or none, 1 bronze, 2 silver, 3 gold, 4 the maker's. */
  medal?: 0 | 1 | 2 | 3 | 4;
  /** One more button on the card. The menu has closed when it runs. */
  act?: [string, () => void];
  /** What to look at after a teleport to it. */
  look?: [number, number];
}
/** A line on both maps, such as the course of a race that is on. */
export interface Trace {
  p: readonly (readonly [number, number])[]; color: string; closed?: boolean;
  /** Gates and the like: x, z, colour. The first one is the next one, and bigger. */
  dots?: readonly (readonly [number, number, string])[];
}
/** What one module draws. Both are asked while a map redraws, up to 20 times a second: hand out lists that are kept. */
export interface Layer {
  id: string;
  /** Its name in the list of what the map shows. */
  title: string;
  pins?: () => readonly Mark[];
  line?: () => Trace | null;
}
/** What the maps need to know about the game. */
export interface MapModel {
  at(): { x: number; z: number; yaw: number };
  vehicle(): { x: number; z: number; name: string } | null;
  waypoint(): Pin | null;
  mark(p: Pin | null): void;
  visited(id: string): boolean;
  hoodVisited(name: string): boolean;
  quests(): Quest[];
  /** What modules have put on the maps. */
  marks(): readonly Layer[];
  /** Routes, saved pins, last places, trains and search. */
  finder: Finder;
  settings: Settings;
  /** Size of the small map, 1 is as drawn. */
  size(): number;
  /** A setting has been changed on the map. */
  keep(): void;
  /** A reason teleporting is not possible, or null. */
  stuck(): string | null;
  go(p: Pin): void;
  /** Back to the street. */
  close(): void;
}

/** What both maps can leave out. The layers of modules come after these. */
export const PARTS: [string, string][] = [['places', 'Places'], ['quests', 'Quests'], ['pins', 'Saved pins'], ['trains', 'L lines'], ['route', 'Route'], ['grid', 'Address grid']];
export const parts = (m: Pick<MapModel, 'marks'>): [string, string][] => [...PARTS, ...m.marks().filter((l, i, a) => a.findIndex((q) => q.id === l.id) === i && !PARTS.some(([id]) => id === l.id)).map((l): [string, string] => [l.id, l.title])];
export const shown = (s: Settings, id: string) => !s.mapHide || !s.mapHide.split(',').includes(id);
/** Put a part on the maps or take it off. */
export function reveal(s: Settings, id: string, on: boolean) { const l = s.mapHide.split(',').filter((q) => q && q !== id); if (!on) l.push(id); s.mapHide = l.join(); }

export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, line: string, w: number) {
  c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.52 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath();
  c.fillStyle = fill; c.strokeStyle = line; c.lineWidth = w;
  c.lineJoin = 'round';
  c.stroke(); c.fill();
}
export function arrow(c: CanvasRenderingContext2D, x: number, y: number, yaw: number, r: number) {
  c.save();
  c.translate(x, y); c.rotate(-yaw);
  c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, r * 0.8); c.lineTo(0, r * 0.4); c.lineTo(-r * 0.72, r * 0.8); c.closePath();
  c.lineJoin = 'round'; c.lineWidth = r * 0.5; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = INK; c.fill();
  c.restore();
}
export function pin(c: CanvasRenderingContext2D, x: number, y: number, r: number, color = RED) {
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - r, y - r * 1.2, x - r, y - r * 1.9); c.arc(x, y - r * 1.9, r, Math.PI, 0); c.quadraticCurveTo(x + r, y - r * 1.2, x, y); c.closePath();
  c.lineWidth = r * 0.35; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = color; c.fill();
  c.beginPath(); c.arc(x, y - r * 1.9, r * 0.36, 0, 7); c.fillStyle = '#fff'; c.fill();
}

/** A small chequered flag on its pole. (x, y) is the foot, r its height. */
function flag(c: CanvasRenderingContext2D, x: number, y: number, r: number, medal = 0) {
  const u = r * 0.27, top = y - r;
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.42; c.strokeRect(x, top, u * 3, u * 2); c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(x, top, u * 3, u * 2);
  c.fillStyle = INK; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) c.fillRect(x + i * u, top + j * u, u, u);
  c.strokeStyle = INK; c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.stroke();
  c.lineCap = 'butt';
  if (medal) { c.beginPath(); c.arc(x + u * 2.6, y - r * 0.12, r * 0.24, 0, 7); c.fillStyle = ['', '#b8794a', '#a9b5bd', '#e0a92f', INK][medal]; c.strokeStyle = '#fff'; c.lineWidth = r * 0.12; c.stroke(); c.fill(); }
}
export function mark(c: CanvasRenderingContext2D, m: Mark, x: number, y: number, r: number, medals = true) {
  if (m.icon === 'flag') { flag(c, x, y + r * 0.4, r * 1.7, medals ? m.medal : 0); return; }
  c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.fillStyle = m.color ?? INK; c.strokeStyle = '#fff'; c.lineWidth = r * 0.36; c.stroke(); c.fill();
}
export function trace(c: CanvasRenderingContext2D, t: Trace, X: (x: number) => number, Z: (z: number) => number, w: number) {
  c.beginPath(); for (const [x, z] of t.p) c.lineTo(X(x), Z(z)); if (t.closed) c.closePath();
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#ffffffd0'; c.lineWidth = w * 2; c.stroke(); c.strokeStyle = t.color; c.lineWidth = w; c.stroke(); c.lineCap = 'butt';
  const d = t.dots ?? []; // the next gate last, or a later one could lie over it
  for (let i = d.length - 1; i >= 0; i--) { c.beginPath(); c.arc(X(d[i][0]), Z(d[i][1]), w * (i ? 1.5 : 2.5), 0, 7); c.fillStyle = d[i][2]; c.strokeStyle = '#fff'; c.lineWidth = w * 0.8; c.stroke(); c.fill(); }
}

/** The way to the waypoint: a broad light line with a blue one on it, from where the player is. */
export function route(c: CanvasRenderingContext2D, m: MapModel, X: (x: number) => number, Z: (z: number) => number, w: number) {
  const l = m.finder.line(), p = m.at();
  if (!l) return;
  c.beginPath(); c.moveTo(X(p.x), Z(p.z)); for (const [x, z] of l) c.lineTo(X(x), Z(z));
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#ffffffe6'; c.lineWidth = w * 1.9; c.stroke(); c.strokeStyle = BLUE; c.lineWidth = w; c.stroke(); c.lineCap = 'butt';
}
/** Trains on their way, as short bars along the track. */
export function cars(c: CanvasRenderingContext2D, l: readonly Rolling[], X: (x: number) => number, Z: (z: number) => number, w: number) {
  c.lineJoin = c.lineCap = 'round';
  for (const t of l) { c.beginPath(); for (const [x, z] of t.p) c.lineTo(X(x), Z(z)); c.strokeStyle = '#fff'; c.lineWidth = w * 1.8; c.stroke(); c.strokeStyle = t.color; c.lineWidth = w; c.stroke(); }
  c.lineCap = 'butt';
}

const COMPASS: [string, number, number][] = [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]];

/** The small map in the corner: square or round, north up or turning along with the player. */
export class MiniMap {
  readonly el = el('div', 'mini');
  private cv = document.createElement('canvas');
  private c = this.cv.getContext('2d')!;
  private wait = 0; private last = ''; private age = 0; private zoom = 0;
  /** `free`: not part of the screen, so it has to know its size itself. */
  constructor(private base: MapBase, private atlas: Atlas, private m: MapModel, private free = false) { this.cv.setAttribute('aria-hidden', 'true'); this.el.append(this.cv); }
  /** Softer at night. */
  dim(on: boolean) { this.el.classList.toggle('dim', on); }

  update(dt: number, speed: number) {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.05;
    const { m } = this, o = m.settings, p = m.at(), at = m.waypoint(), want = (speed > 22 ? 0.2 : speed > 9 ? 0.3 : 0.42) * o.mapZoom;
    this.zoom = !this.zoom || Math.abs(want - this.zoom) < 0.004 ? want : this.zoom + (want - this.zoom) * 0.2;
    // Redraw when something moved, and once a second for everything else.
    const rails = shown(o, 'trains') ? m.finder.trains().filter((t) => Math.hypot(t.p[1][0] - p.x, t.p[1][1] - p.z) < 500) : [], key = `${p.x.toFixed(1)} ${p.z.toFixed(1)} ${p.yaw.toFixed(2)} ${this.zoom.toFixed(3)} ${at?.x} ${rails.map((t) => t.p[1][0].toFixed(0) + t.p[1][1].toFixed(0)).join()} ${o.mapSize}${o.mapTurn}${o.mapRound}${o.mapHide}`;
    if (key === this.last && (this.age += 0.05) < 1) return;
    this.last = key; this.age = 0;
    this.draw(rails);
  }

  /** Also used for the picture of it in the settings. */
  draw(rails: readonly Rolling[] = []) {
    const { m, c } = this, o = m.settings, p = m.at(), on = (id: string) => shown(o, id), big = m.size(), k = Math.min(2, devicePixelRatio || 1), S = Math.round(172 * big * k), s = (this.zoom || 0.42) * k, h = S / 2;
    this.el.classList.toggle('round', o.mapRound);
    if (this.free) this.el.style.setProperty('--k', String(big));
    if (this.cv.width !== S) this.cv.width = this.cv.height = S;
    const a = o.mapTurn ? p.yaw : 0, cos = Math.cos(a), sin = Math.sin(a), R = o.mapTurn ? Math.ceil(S * 1.415) : S, X = (x: number) => (x - p.x) * s + R / 2, Z = (z: number) => (z - p.z) * s + R / 2;
    // Ground and lines turn with the canvas. What stands on it stays upright.
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (a) { c.translate(h, h); c.rotate(a); c.translate(-R / 2, -R / 2); } else c.translate((S - R) / 2, (S - R) / 2);
    this.base.draw(c, R, R, p.x, p.z, s, k, !!a);
    if (on('trains')) { trains(c, this.atlas, X, Z, k * 2.2); cars(c, rails, X, Z, k * 3.4); }
    for (const l of m.marks()) if (on(l.id)) { const t = l.line?.(); if (t) trace(c, t, X, Z, 2 * k); }
    if (on('route')) route(c, m, X, Z, 3.2 * k);
    c.setTransform(1, 0, 0, 1, 0, 0);
    let x = 0, y = 0;
    const near = (wx: number, wz: number) => { const u = (wx - p.x) * s, v = (wz - p.z) * s; x = h + u * cos - v * sin; y = h + u * sin + v * cos; return Math.abs(x - h) < h + 8 * k && Math.abs(y - h) < h + 8 * k; };
    if (on('places')) for (const q of PLACES) if (near(q.x, q.z)) { const v = m.visited(q.id); star(c, x, y, 5.5 * k, v ? RED : PAPER, v ? PAPER : INK, 1.8 * k); }
    if (on('quests')) for (const q of m.quests()) if (q.x !== undefined && near(q.x, q.z!)) quest(c, x, y, 6 * k);
    for (const l of m.marks()) if (on(l.id)) for (const q of l.pins?.() ?? []) if (near(q.x, q.z)) mark(c, q, x, y, 6.5 * k, false);
    if (on('pins')) for (const q of m.finder.saved()) if (near(q.x, q.z)) pin(c, x, y, 4.6 * k, q.color);
    const v = m.vehicle(), w = m.waypoint();
    if (v && near(v.x, v.z)) { c.fillStyle = INK; c.strokeStyle = PAPER; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(x, y, 4 * k, 0, 7); c.stroke(); c.fill(); }
    /** How far out something at the edge may stand, in this direction. */
    const rim = (u: number, v: number, in_: number) => (h - in_) / (o.mapRound ? Math.hypot(u, v) : Math.max(Math.abs(u), Math.abs(v)));
    if (w) {
      near(w.x, w.z);
      const f = rim(x - h, y - h, 10 * k);
      if (f < 1) { c.beginPath(); c.arc(h + (x - h) * f, h + (y - h) * f, 6 * k, 0, 7); c.fillStyle = RED; c.strokeStyle = '#fff'; c.lineWidth = 2 * k; c.stroke(); c.fill(); } else pin(c, x, y, 6 * k);
    }
    arrow(c, h, h, o.mapTurn ? 0 : p.yaw, 8 * k);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const [t, dx, dz] of COMPASS) {
      if (t !== 'N' && !o.mapTurn) continue; // north is up, that is enough
      const u = dx * cos - dz * sin, v = dx * sin + dz * cos, f = rim(u, v, 10.5 * k);
      c.font = `800 ${(t === 'N' ? 13 : 11) * k}px ${DISPLAY}`;
      c.lineWidth = 3 * k; c.strokeStyle = PAPER; c.strokeText(t, h + u * f, h + v * f); c.fillStyle = INK; c.fillText(t, h + u * f, h + v * f);
    }
  }
}

export function trains(c: CanvasRenderingContext2D, atlas: Atlas, X: (x: number) => number, Z: (z: number) => number, w: number) {
  c.lineJoin = 'round'; c.lineWidth = w; c.globalAlpha = 0.8;
  for (const r of atlas.trains) {
    if (!/Kimball|Howard|O'Hare/.test(r.to)) continue;
    c.strokeStyle = r.color;
    c.beginPath();
    for (let i = 0; i < r.p.length; i += 15) c.lineTo(X(r.p[i] / 20), Z(r.p[i + 2] / 20));
    c.stroke();
  }
  c.globalAlpha = 1;
}
export function quest(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#00693e'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.34; c.stroke(); c.fill();
  c.fillStyle = '#fff'; c.font = `800 ${r * 1.65}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, y + r * 0.08);
}
export function halo(c: CanvasRenderingContext2D, t: string, x: number, y: number, align: CanvasTextAlign, color = INK, w = 3.5) {
  c.textAlign = align; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = '#ffffffd9'; c.strokeText(t, x, y); c.fillStyle = color; c.fillText(t, x, y);
}
