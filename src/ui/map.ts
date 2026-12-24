import type { Atlas, Hit } from '../game/atlas';
import { PLACES, type Place } from '../game/places';
import type { Quest } from '../game/quests';
import { C } from '../world/classes';
import type { World } from '../world/world';
import { button, el, noClick, show, text } from './dom';

const INK = '#17252f', PAPER = '#f7f5ee', RED = '#e4002b', DISPLAY = "'Big Shoulders Variable', Impact, sans-serif", BODY = "Overpass, system-ui, sans-serif";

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
    if (t) return t;
    const { w, cls: o } = this, e = document.createElement('canvas');
    e.width = e.height = TILE;
    const c = e.getContext('2d')!, im = c.createImageData(TILE, TILE), d = new Uint32Array(im.data.buffer);
    for (let y = 0, n = Math.min(TILE, w - i * TILE); y < TILE; y++) for (let x = 0, p = (j * TILE + y) * w + i * TILE; x < n; x++) d[y * TILE + x] = RGBA[o[p + x]];
    c.putImageData(im, 0, 0);
    this.tiles.set(k, e);
    return e;
  }

  /** X and Z turn metres into pixels, s is pixels per metre. */
  draw(c: CanvasRenderingContext2D, W: number, H: number, X: (x: number) => number, Z: (z: number) => number, cx: number, cz: number, s: number) {
    const { w, h, x: x0, z: z0, res } = this;
    if (s * res < 0.84) { c.drawImage(this.sheet(), X(x0), Z(z0), w * res * s, h * res * s); return; }
    const m = TILE * res, i0 = Math.max(0, Math.floor((cx - W / 2 / s - x0) / m)), i1 = Math.min(Math.ceil(w / TILE) - 1, Math.floor((cx + W / 2 / s - x0) / m)), j0 = Math.max(0, Math.floor((cz - H / 2 / s - z0) / m)), j1 = Math.min(Math.ceil(h / TILE) - 1, Math.floor((cz + H / 2 / s - z0) / m));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ax = Math.round(X(x0 + i * m)), az = Math.round(Z(z0 + j * m)), bx = Math.round(X(x0 + (i + 1) * m)), bz = Math.round(Z(z0 + (j + 1) * m));
      c.drawImage(this.tile(i, j), ax, az, bx - ax, bz - az);
    }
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

  /** Draw the map centred on (cx, cz) with s pixels per metre, `k` pixels to a point of the screen. What lies past the road works is faded. */
  draw(c: CanvasRenderingContext2D, W: number, H: number, cx: number, cz: number, s: number, k = 1) {
    this.ground(c, W, H, cx, cz, s);
    const p = this.world.play, X = (x: number) => (x - cx) * s + W / 2, Z = (z: number) => (z - cz) * s + H / 2, ring = () => { for (let i = 0; i < p.length; i += 2) c.lineTo(X(p[i]), Z(p[i + 1])); c.closePath(); };
    c.save();
    c.beginPath(); c.rect(-9, -9, W + 18, H + 18); c.moveTo(X(p[0]), Z(p[1])); ring(); c.fillStyle = '#e9e5dab4'; c.fill('evenodd');
    // The line looks like what stands there: orange and white, quietly.
    c.lineJoin = 'round'; c.beginPath(); ring(); c.strokeStyle = '#fffc'; c.lineWidth = 3.6 * k; c.stroke(); c.setLineDash([5 * k, 4 * k]); c.strokeStyle = '#d9762b'; c.lineWidth = 2 * k; c.stroke();
    c.restore();
  }
  private ground(c: CanvasRenderingContext2D, W: number, H: number, cx: number, cz: number, s: number) {
    const X = (x: number) => (x - cx) * s + W / 2, Z = (z: number) => (z - cz) * s + H / 2;
    c.fillStyle = '#e4dccb';
    c.fillRect(0, 0, W, H);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const O = this.world.outer;
    if (!this.around.length) c.drawImage(this.beyond(), X(-O.half), Z(-O.half), O.n * O.res * s, O.n * O.res * s);
    for (const l of [...this.around, this.map]) l.draw(c, W, H, X, Z, cx, cz, s);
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
  /** A reason teleporting is not possible, or null. */
  stuck(): string | null;
  go(p: Pin): void;
  /** Back to the street. */
  close(): void;
}

export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, line: string, w: number) {
  c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.52 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath();
  c.fillStyle = fill; c.strokeStyle = line; c.lineWidth = w;
  c.lineJoin = 'round';
  c.stroke(); c.fill();
}
function arrow(c: CanvasRenderingContext2D, x: number, y: number, yaw: number, r: number) {
  c.save();
  c.translate(x, y); c.rotate(-yaw);
  c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, r * 0.8); c.lineTo(0, r * 0.4); c.lineTo(-r * 0.72, r * 0.8); c.closePath();
  c.lineJoin = 'round'; c.lineWidth = r * 0.5; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = INK; c.fill();
  c.restore();
}
function pin(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - r, y - r * 1.2, x - r, y - r * 1.9); c.arc(x, y - r * 1.9, r, Math.PI, 0); c.quadraticCurveTo(x + r, y - r * 1.2, x, y); c.closePath();
  c.lineWidth = r * 0.35; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = RED; c.fill();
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
function mark(c: CanvasRenderingContext2D, m: Mark, x: number, y: number, r: number, medals = true) {
  if (m.icon === 'flag') { flag(c, x, y + r * 0.4, r * 1.7, medals ? m.medal : 0); return; }
  c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.fillStyle = m.color ?? INK; c.strokeStyle = '#fff'; c.lineWidth = r * 0.36; c.stroke(); c.fill();
}
function trace(c: CanvasRenderingContext2D, t: Trace, X: (x: number) => number, Z: (z: number) => number, w: number) {
  c.beginPath(); for (const [x, z] of t.p) c.lineTo(X(x), Z(z)); if (t.closed) c.closePath();
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#ffffffd0'; c.lineWidth = w * 2; c.stroke(); c.strokeStyle = t.color; c.lineWidth = w; c.stroke(); c.lineCap = 'butt';
  const d = t.dots ?? []; // the next gate last, or a later one could lie over it
  for (let i = d.length - 1; i >= 0; i--) { c.beginPath(); c.arc(X(d[i][0]), Z(d[i][1]), w * (i ? 1.5 : 2.5), 0, 7); c.fillStyle = d[i][2]; c.strokeStyle = '#fff'; c.lineWidth = w * 0.8; c.stroke(); c.fill(); }
}

/** Small square map in the corner. North is up. */
export class MiniMap {
  readonly el = el('div', 'mini');
  private cv = document.createElement('canvas');
  private c = this.cv.getContext('2d')!;
  private wait = 0; private last = ''; private age = 0;
  constructor(private base: MapBase, private atlas: Atlas, private m: MapModel) { this.cv.setAttribute('aria-hidden', 'true'); this.el.append(this.cv); }
  /** Softer at night. */
  dim(on: boolean) { this.el.classList.toggle('dim', on); }

  update(dt: number, speed: number) {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.05;
    // Redraw when something moved, and once a second for everything else.
    const p = this.m.at(), at = this.m.waypoint(), key = `${p.x.toFixed(1)} ${p.z.toFixed(1)} ${p.yaw.toFixed(2)} ${speed > 22 ? 2 : speed > 9 ? 1 : 0} ${at?.x}`;
    if (key === this.last && (this.age += 0.05) < 1) return;
    this.last = key; this.age = 0;
    const c = this.c, k = Math.min(2, devicePixelRatio || 1), S = Math.round(172 * k), s = (speed > 22 ? 0.2 : speed > 9 ? 0.3 : 0.42) * k;
    if (this.cv.width !== S) this.cv.width = this.cv.height = S;
    this.base.draw(c, S, S, p.x, p.z, s, k);
    const X = (x: number) => (x - p.x) * s + S / 2, Z = (z: number) => (z - p.z) * s + S / 2, near = (x: number, z: number) => Math.abs(X(x) - S / 2) < S / 2 + 8 && Math.abs(Z(z) - S / 2) < S / 2 + 8;
    this.lines(c, X, Z, k * 2.2);
    for (const q of PLACES) if (near(q.x, q.z)) { const v = this.m.visited(q.id); star(c, X(q.x), Z(q.z), 5.5 * k, v ? RED : PAPER, v ? PAPER : INK, 1.8 * k); }
    for (const q of this.m.quests()) if (q.x !== undefined && near(q.x, q.z!)) quest(c, X(q.x), Z(q.z!), 6 * k);
    for (const l of this.m.marks()) { const t = l.line?.(); if (t) trace(c, t, X, Z, 2 * k); for (const q of l.pins?.() ?? []) if (near(q.x, q.z)) mark(c, q, X(q.x), Z(q.z), 6.5 * k, false); }
    const v = this.m.vehicle();
    if (v && near(v.x, v.z)) { c.fillStyle = INK; c.strokeStyle = PAPER; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(X(v.x), Z(v.z), 4 * k, 0, 7); c.stroke(); c.fill(); }
    const w = this.m.waypoint();
    if (w) {
      let x = X(w.x) - S / 2, y = Z(w.z) - S / 2;
      const e = S / 2 - 10 * k, f = Math.max(Math.abs(x), Math.abs(y)) / e;
      if (f > 1) { x /= f; y /= f; c.beginPath(); c.arc(x + S / 2, y + S / 2, 6 * k, 0, 7); c.fillStyle = RED; c.strokeStyle = '#fff'; c.lineWidth = 2 * k; c.stroke(); c.fill(); } else pin(c, x + S / 2, y + S / 2, 6 * k);
    }
    arrow(c, S / 2, S / 2, p.yaw, 8 * k);
    c.font = `800 ${12 * k}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'top';
    c.lineWidth = 3 * k; c.strokeStyle = PAPER; c.strokeText('N', S / 2, 4 * k); c.fillStyle = INK; c.fillText('N', S / 2, 4 * k);
  }

  private lines(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, w: number) { trains(c, this.atlas, X, Z, w); }
}

function trains(c: CanvasRenderingContext2D, atlas: Atlas, X: (x: number) => number, Z: (z: number) => number, w: number) {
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
function quest(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#00693e'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.34; c.stroke(); c.fill();
  c.fillStyle = '#fff'; c.font = `800 ${r * 1.65}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, y + r * 0.08);
}

interface Spot { x: number; z: number; r: number; name: string; place?: Place; quest?: Quest; mark?: Mark; station?: string }

/** Full map: pan, zoom, search, drop a pin, teleport. */
export class MapView {
  readonly el = el('div', 'pane mapview');
  private cv = document.createElement('canvas');
  private c = this.cv.getContext('2d')!;
  private cx = 0; private cz = 0; private s = 0.2;
  private sel: (Pin & { quest?: Quest; mark?: Mark; note?: string }) | null = null;
  private hover: Spot | null = null;
  private spots: Spot[] = [];
  private card = el('div', 'spot');
  private title = el('h3'); private sub = el('p', 'sub'); private blurb = el('p');
  private goBtn: HTMLButtonElement; private wayBtn: HTMLButtonElement; private ownBtn: HTMLButtonElement;
  private find = el('input'); private list = el('ul', 'hits'); private hits: Hit[] = []; private hi = -1;
  private order: number[];
  private dirty = false;
  private fitted = false;

  constructor(private base: MapBase, private atlas: Atlas, private m: MapModel) {
    this.cv.tabIndex = 0;
    this.cv.setAttribute('aria-label', 'Map. Arrow keys move it, plus and minus zoom, Enter drops a pin in the middle.');
    this.goBtn = button('Teleport here', () => this.sel && this.m.go(this.sel), 'go small');
    this.wayBtn = button('Set waypoint', () => this.way(), 'plain');
    this.ownBtn = button('', () => { const a = this.sel?.mark?.act; if (a) { this.m.close(); a[1](); } }, 'plain');
    const x = button('×', () => { this.sel = null; this.refresh(); this.paint(); }, 'x');
    x.setAttribute('aria-label', 'Close');
    this.card.append(this.title, this.sub, this.blurb, el('div', 'row', this.goBtn, this.wayBtn, this.ownBtn), x);
    this.find.type = 'search'; this.find.placeholder = 'Search a place or an address'; this.find.spellcheck = false; this.find.autocomplete = 'off';
    this.find.setAttribute('aria-label', 'Search the map');
    this.list.hidden = true;
    const box = el('div', 'find', this.find, this.list), zoom = el('div', 'zoom', button('+', () => this.zoom(1.6), 'plain'), button('−', () => this.zoom(1 / 1.6), 'plain'), button('Me', () => this.center(), 'plain'));
    zoom.children[0].setAttribute('aria-label', 'Zoom in'); zoom.children[1].setAttribute('aria-label', 'Zoom out'); zoom.children[2].setAttribute('aria-label', 'Center on me');
    const key = el('div', 'legend', swatch('star on'), 'Visited', swatch('star'), 'Not yet', swatch('q'), 'Quest', swatch('l'), 'L station');
    const osm = el('a', 'osm', '© OpenStreetMap contributors');
    osm.href = 'https://www.openstreetmap.org/copyright'; osm.target = '_blank'; osm.rel = 'noopener noreferrer';
    this.el.append(this.cv, box, zoom, this.card, key, osm);
    this.card.hidden = true;
    this.order = atlas.lines.map((_, i) => i).sort((a, b) => atlas.length[atlas.lines[b][0]] - atlas.length[atlas.lines[a][0]]);
    this.events();
    new ResizeObserver(() => this.paint()).observe(this.el);
  }

  private get k() { return Math.min(2, devicePixelRatio || 1); }
  private W = 0; private H = 0;

  opened() {
    const p = this.m.at();
    if (!this.fitted) { this.fitted = true; this.s = 0.3; }
    this.sel = null; this.cx = p.x; this.cz = p.z; // where am I?
    this.refresh();
    this.paint();
  }

  /** Look at a point and select it. */
  select(p: Pin, scale = 0.7) { this.sel = { ...p, ...this.known(p) }; this.cx = p.x; this.cz = p.z; this.s = Math.max(this.s, scale); this.fitted = true; this.refresh(); this.paint(); }
  /** What stands at this very spot, so that its card says the same as after a click on it. */
  private known(p: Pin): { mark?: Mark; quest?: Quest } { const at = (q: { x?: number; z?: number }) => q.x === p.x && q.z === p.z, mark = this.m.marks().flatMap((l) => l.pins?.() ?? []).find((q) => at(q) && q.name === p.label), quest = this.m.quests().find((q) => at(q) && q.name === p.label); return mark ? { mark } : quest ? { quest } : {}; }
  center() { const p = this.m.at(); this.cx = p.x; this.cz = p.z; this.s = Math.max(this.s, 0.5); this.paint(); }
  private way() { if (!this.sel) return; const w = this.m.waypoint(), same = w && Math.hypot(w.x - this.sel.x, w.z - this.sel.z) < 2; this.m.mark(same ? null : this.sel); this.refresh(); this.paint(); }

  private refresh() {
    const s = this.sel, p = s?.place ? PLACES.find((q) => q.id === s.place) : undefined, w = this.m.waypoint(), no = this.m.stuck();
    show(this.card, !!s);
    if (!s) return;
    const at = this.atlas.describe(s.x, s.z), more = s.quest ? s.quest.what : s.mark ? s.mark.what : p?.b ?? s.note;
    text(this.title, s.label);
    text(this.sub, s.quest ? 'Quest' : s.mark?.sub ? s.mark.sub : p ? `${this.m.visited(p.id) ? 'Visited' : 'Not visited yet'}${this.atlas.hoodAt(s.x, s.z) ? `, ${this.atlas.hoodAt(s.x, s.z)!.name}` : ''}` : at === s.label ? '' : at);
    text(this.blurb, more ?? '');
    show(this.blurb, !!more);
    show(this.ownBtn, !!s.mark?.act); text(this.ownBtn, s.mark?.act?.[0] ?? '');
    this.goBtn.disabled = !!no;
    text(this.goBtn, no ?? 'Teleport here');
    text(this.wayBtn, w && Math.hypot(w.x - s.x, w.z - s.z) < 2 ? 'Clear waypoint' : 'Set waypoint');
  }

  private world(px: number, py: number): [number, number] { return [(px - this.W / 2) / this.s + this.cx, (py - this.H / 2) / this.s + this.cz]; }
  /** Scale at which all of it fits. */
  private min() { const [x0, x1, z0, z1] = this.base.world.span; return Math.min(this.W / (x1 - x0), this.H / (z1 - z0)) * 0.92; }
  /** Move and zoom with a controller: sticks from -1 to 1, `z` how much closer. */
  steer(x: number, y: number, z: number, dt: number) {
    if (!x && !y && !z) return;
    this.cx += (x * 620 * dt) / this.s; this.cz += (y * 620 * dt) / this.s;
    if (z) this.zoom(Math.exp(z * 1.7)); else this.paint();
  }

  private zoom(f: number, px = this.W / 2, py = this.H / 2) {
    const [x, z] = this.world(px, py), s = Math.min(3, Math.max(this.min(), this.s * f));
    this.cx = x - (px - this.W / 2) / s; this.cz = z - (py - this.H / 2) / s; this.s = s;
    this.paint();
  }

  /** The nearest thing at a point. `reach` is how far off a finger may be. */
  private pickAt(px: number, py: number, reach = 0): Spot | null {
    let best: Spot | null = null, bd = Infinity;
    for (const q of this.spots) { const d = Math.hypot((q.x - this.cx) * this.s + this.W / 2 - px, (q.z - this.cz) * this.s + this.H / 2 - py); if (d < Math.max(q.r, reach) && d < bd) { bd = d; best = q; } }
    return best;
  }

  /** Where the card covers the pin, as on a phone, the map moves up. */
  private uncover() {
    const s = this.sel;
    if (!s || this.card.hidden) return;
    const a = this.el.getBoundingClientRect(), b = this.card.getBoundingClientRect(), x = (s.x - this.cx) * this.s + this.W / 2 + a.left, y = (s.z - this.cz) * this.s + this.H / 2 + a.top;
    if (x > b.left - 14 && x < b.right + 14 && y > b.top - 6 && y < b.bottom + 40) this.cz += (y - b.top + 34) / this.s;
  }

  private drop(px: number, py: number, reach = 0) {
    const q = this.pickAt(px, py, reach);
    // A quest's marker is drawn above its spot.
    if (q) this.sel = { x: q.x, z: q.quest ? q.quest.z! : q.z, label: q.quest ? q.quest.name : q.name, place: q.place?.id, quest: q.quest, mark: q.mark }; else {
      // A pin beyond the edge falls on the nearest spot on this side, and the card says so.
      const W = this.base.world, [u, w] = this.world(px, py), [x, z] = W.clampToPlay(u, w), wet = W.classAt(x, z) === C.LAKE;
      const note = Math.hypot(u - x, w - z) < 15 ? undefined : wet ? 'That is past the buoys, where the map ends. This is as far as it goes.' : 'That is past the road works, where the map ends. This is the nearest spot on this side.';
      this.sel = { x, z, label: this.atlas.describe(x, z).split(',')[0] || (wet ? 'Lake Michigan' : 'Dropped pin'), note };
    }
    this.refresh();
    this.uncover();
    this.paint();
  }

  private events() {
    const cv = this.cv, down = new Map<number, [number, number]>();
    let from = [0, 0], drag = false, gap = 0, tapped = 0, last = [0, 0];
    noClick(cv); // or the card that opens under the finger would be pressed too
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; cv.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.offsetX, e.offsetY]); if (down.size === 1) { from = [e.offsetX, e.offsetY]; drag = false; } else drag = true; gap = 0; this.hidehits(); this.find.blur(); });
    cv.addEventListener('pointermove', (e) => {
      if (!e.buttons) down.delete(e.pointerId); // let go outside, or behind the browser's own menu
      const d = down.get(e.pointerId);
      if (!d) { const h = this.pickAt(e.offsetX, e.offsetY); if (h !== this.hover) { this.hover = h; cv.style.cursor = h ? 'pointer' : ''; this.paint(); } return; }
      const o = [...down.entries()].find(([k]) => k !== e.pointerId);
      // A thumb is never quite still: measure from where it came down.
      if (Math.hypot(e.offsetX - from[0], e.offsetY - from[1]) > (e.pointerType === 'touch' ? 11 : 5)) drag = true;
      if (o) { const g = Math.hypot(e.offsetX - o[1][0], e.offsetY - o[1][1]); if (gap) this.zoom(g / gap, (e.offsetX + o[1][0]) / 2, (e.offsetY + o[1][1]) / 2); gap = g; } else if (drag) { this.cx -= (e.offsetX - d[0]) / this.s; this.cz -= (e.offsetY - d[1]) / this.s; this.paint(); }
      down.set(e.pointerId, [e.offsetX, e.offsetY]);
    });
    const up = (e: PointerEvent) => { const was = down.delete(e.pointerId); if (!was || e.type !== 'pointerup' || drag || down.size) return;
      // A double tap or click zooms in, as in other maps.
      const twice = e.timeStamp - tapped < 300 && Math.hypot(e.offsetX - last[0], e.offsetY - last[1]) < 30;
      tapped = twice ? 0 : e.timeStamp; last = [e.offsetX, e.offsetY];
      if (twice) this.zoom(2, e.offsetX, e.offsetY); else this.drop(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 22 : 0); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * 0.006), e.offsetX, e.offsetY); }, { passive: false });
    cv.addEventListener('keydown', (e) => {
      const st = 70 / this.s, K: Record<string, () => void> = { ArrowLeft: () => { this.cx -= st; }, ArrowRight: () => { this.cx += st; }, ArrowUp: () => { this.cz -= st; }, ArrowDown: () => { this.cz += st; }, '+': () => this.zoom(1.4), '=': () => this.zoom(1.4), '-': () => this.zoom(1 / 1.4), Enter: () => this.drop(this.W / 2, this.H / 2) };
      if (K[e.key]) { K[e.key](); e.preventDefault(); this.paint(); }
    });
    this.find.addEventListener('input', () => { this.hits = this.atlas.search(this.find.value, PLACES, (x, z) => this.base.world.inPlay(x, z)); this.hi = this.hits.length ? 0 : -1; this.showhits(); });
    this.find.addEventListener('focus', () => { if (this.find.value) this.showhits(); });
    this.find.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (this.hits.length) { this.hi = (this.hi + (e.key === 'ArrowDown' ? 1 : -1) + this.hits.length) % this.hits.length; this.showhits(); } } else if (e.key === 'Enter' && this.hits[this.hi]) { e.preventDefault(); this.take(this.hits[this.hi]); } // or the same key press would also hit the teleport button
      else if (e.key === 'Escape' && !this.list.hidden) { e.stopPropagation(); this.hidehits(); }
    });
  }

  private hidehits() { this.list.hidden = true; }
  private showhits() {
    this.list.hidden = !this.find.value.trim();
    this.list.replaceChildren(...(this.hits.length ? this.hits.map((h, i) => { const b = button('', () => this.take(h), i === this.hi ? 'on' : ''); b.append(el('b', '', h.label), el('span', '', h.sub)); return el('li', '', b); }) : [el('li', 'none', this.outside(this.find.value))]));
  }
  /** Why a search found nothing. */
  private outside(t: string) { const h = this.atlas.search(t, PLACES, () => true)[0]; return h ? `${h.label} is past the road works, where the map ends` : 'Nothing by that name on the map'; }
  private take(h: Hit) { this.hidehits(); this.find.value = h.label; this.select({ x: h.x, z: h.z, label: h.label, place: h.id }, 0.9); this.goBtn.focus(); }

  /** Redraw at the next frame. */
  paint() { if (this.dirty) return; this.dirty = true; requestAnimationFrame(() => { this.dirty = false; this.draw(); }); }

  private draw() {
    const k = this.k, W = (this.W = this.el.clientWidth), H = (this.H = this.el.clientHeight);
    if (!W || !H) return;
    if (this.cv.width !== Math.round(W * k) || this.cv.height !== Math.round(H * k)) { this.cv.width = Math.round(W * k); this.cv.height = Math.round(H * k); this.s = Math.max(this.s, this.min()); }
    const c = this.c, s = this.s, X = (x: number) => (x - this.cx) * s + W / 2, Z = (z: number) => (z - this.cz) * s + H / 2;
    const [x0, x1, z0, z1] = this.base.world.span;
    this.cx = Math.max(x0 - 300, Math.min(x1 + 300, this.cx)); this.cz = Math.max(z0 - 300, Math.min(z1 + 300, this.cz));
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.base.draw(c, W * k, H * k, this.cx, this.cz, s * k, k);
    c.setTransform(k, 0, 0, k, 0, 0);
    const ring = (r: ArrayLike<number>) => { for (let i = 0; i < r.length; i += 2) if (i) c.lineTo(X(r[i]), Z(r[i + 1])); else c.moveTo(X(r[0]), Z(r[1])); c.closePath(); };

    // Neighborhoods: unvisited ones are washed out.
    for (const h of this.atlas.hoods) { if (this.m.hoodVisited(h.name)) continue; c.beginPath(); h.rings.forEach(ring); c.fillStyle = '#f7f5eea6'; c.fill(); }
    c.setLineDash([6, 5]); c.lineWidth = 1.2; c.strokeStyle = '#17252f55';
    for (const h of this.atlas.hoods) { c.beginPath(); h.rings.forEach(ring); c.stroke(); }
    c.setLineDash([]);
    trains(c, this.atlas, X, Z, Math.max(1.6, Math.min(4, s * 5)));

    const taken: [number, number, number, number][] = [], free = (x: number, y: number, w: number, h: number) => { if (taken.some((t) => x < t[2] && x + w > t[0] && y < t[3] && y + h > t[1])) return false; taken.push([x, y, x + w, y + h]); return true; };
    this.spots = [];
    const small = s < 0.24, R = small ? 6 : 8.5;
    for (const p of PLACES) { const x = X(p.x), y = Z(p.z); if (x > -20 && y > -20 && x < W + 20 && y < H + 20) { this.spots.push({ x: p.x, z: p.z, r: 13, name: p.n, place: p }); taken.push([x - R, y - R, x + R, y + R]); } }
    // Neighborhood names.
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (s < 1.1) for (const h of this.atlas.hoods) {
      const f = Math.round(Math.max(14, Math.min(30, 10 + s * 45))), x = X(h.x), y = Z(h.z);
      c.font = `750 ${f}px ${DISPLAY}`;
      const w = c.measureText(h.name).width;
      if (!free(x - w / 2, y - f / 2, w, f) && s < 0.18) continue;
      c.lineWidth = 4; c.strokeStyle = '#f7f5eee0'; c.lineJoin = 'round'; c.strokeText(h.name, x, y);
      c.fillStyle = this.m.hoodVisited(h.name) ? INK : '#17252f99'; c.fillText(h.name, x, y);
    }
    this.streets(c, X, Z, W, H, free);
    // Stations.
    c.font = `600 12px ${BODY}`;
    for (const q of this.atlas.stations) {
      const x = X(q.x), y = Z(q.z);
      if (x < -40 || y < -20 || x > W + 40 || y > H + 20) continue;
      c.fillStyle = q.color; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.rect(x - 4.5, y - 4.5, 9, 9); c.stroke(); c.fill();
      this.spots.push({ x: q.x, z: q.z, r: 11, name: `${q.n} L station` });
      if (s > 0.42) { const w = c.measureText(q.n).width; if (free(x + 8, y - 8, w, 16)) halo(c, q.n, x + 8, y + 1, 'left'); }
    }
    // Places.
    for (const p of PLACES) {
      const x = X(p.x), y = Z(p.z), v = this.m.visited(p.id);
      if (x < -120 || y < -20 || x > W + 20 || y > H + 20) continue;
      star(c, x, y, R, v ? RED : PAPER, v ? PAPER : INK, small ? 2 : 2.6);
      if (s > 0.55 || (p.big && s > 0.25)) { c.font = `${p.big ? 700 : 600} 13px ${BODY}`; const w = c.measureText(p.n).width; if (free(x + R + 3, y - 8, w, 16)) halo(c, p.n, x + R + 4, y + 1, 'left'); }
    }
    for (const q of this.m.quests()) if (q.x !== undefined) { const x = X(q.x), y = Z(q.z!); quest(c, x, y - 13, 9); this.spots.push({ x: q.x, z: q.z! - 13 / s, r: 12, name: `Quest: ${q.name}`, quest: q }); }
    for (const l of this.m.marks()) { const t = l.line?.(); if (t) trace(c, t, X, Z, 3); for (const q of l.pins?.() ?? []) { const x = X(q.x), y = Z(q.z); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue; mark(c, q, x, y, 10); this.spots.push({ x: q.x, z: q.z, r: 13, name: q.name, mark: q }); } }
    const v = this.m.vehicle(), at = this.m.at(), w = this.m.waypoint();
    if (v) { c.beginPath(); c.arc(X(v.x), Z(v.z), 6, 0, 7); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = INK; c.fill(); this.spots.push({ x: v.x, z: v.z, r: 11, name: `Your ${v.name.toLowerCase()}` }); }
    if (w) { c.setLineDash([3, 6]); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(at.x), Z(at.z)); c.lineTo(X(w.x), Z(w.z)); c.strokeStyle = RED; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    arrow(c, X(at.x), Z(at.z), at.yaw, 11);
    if (w) this.spots.push({ x: w.x, z: w.z, r: 13, name: w.label });
    if (w && !(this.sel && Math.hypot(w.x - this.sel.x, w.z - this.sel.z) < 2)) pin(c, X(w.x), Z(w.z), 7);
    if (this.sel) pin(c, X(this.sel.x), Z(this.sel.z), 10);
    const h = this.hover;
    if (h && this.spots.some((q) => q.name === h.name)) {
      c.font = `700 14px ${BODY}`;
      const tw = c.measureText(h.name).width + 18, x = Math.max(6, Math.min(W - tw - 6, X(h.x) - tw / 2)), y = Z(h.z) < 60 ? Z(h.z) + 18 : Z(h.z) - 44;
      c.fillStyle = INK; c.beginPath(); c.roundRect(x, y, tw, 26, 4); c.fill();
      c.fillStyle = PAPER; c.textAlign = 'left'; c.fillText(h.name, x + 9, y + 14.5);
    }
  }

  private streets(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, W: number, H: number, free: (x: number, y: number, w: number, h: number) => boolean) {
    const s = this.s, need = s < 0.2 ? 5200 : s < 0.32 ? 2600 : s < 0.6 ? 1100 : s < 1 ? 450 : 0, big = s > 1.1 ? 14 : 12;
    if (s < 0.14) return;
    c.font = `600 ${big}px ${BODY}`;
    const last = new Map<number, number>();
    for (const i of this.order) {
      const l = this.atlas.lines[i];
      if (this.atlas.length[l[0]] < need || (last.get(l[0]) ?? 0) > 5) continue;
      const n = this.atlas.names[l[0]], w = c.measureText(n).width + 8;
      let run = 340;
      for (let j = 1; j + 3 < l.length; j += 2) {
        let ax = X(l[j]), ay = Z(l[j + 1]), bx = X(l[j + 2]), by = Z(l[j + 3]);
        const L = Math.hypot(bx - ax, by - ay);
        if (L < w) { run += L; continue; }
        if (Math.max(ax, bx) < 0 || Math.max(ay, by) < 0 || Math.min(ax, bx) > W || Math.min(ay, by) > H) { run = 340; continue; }
        const ux = (bx - ax) / L, uy = (by - ay) / L;
        for (let d = Math.max(w / 2, 340 - run + w / 2); d + w / 2 <= L; d += 60) {
          const x = ax + ux * d, y = ay + uy * d, ew = Math.abs(ux) * w + 12, eh = Math.abs(uy) * w + 12;
          if (x < 20 || y < 20 || x > W - 20 || y > H - 20 || !this.base.world.inPlay(...this.world(x, y)) || !free(x - ew / 2, y - eh / 2, ew, eh)) continue;
          let a = Math.atan2(uy, ux);
          if (a > Math.PI / 2 + 0.01) a -= Math.PI; else if (a < -Math.PI / 2 + 0.01) a += Math.PI;
          c.save(); c.translate(x, y); c.rotate(a); halo(c, n, 0, 1, 'center', '#3c4a53', 3); c.restore();
          last.set(l[0], (last.get(l[0]) ?? 0) + 1);
          d += 420;
        }
        run = 0;
      }
    }
  }
}

function halo(c: CanvasRenderingContext2D, t: string, x: number, y: number, align: CanvasTextAlign, color = INK, w = 3.5) {
  c.textAlign = align; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = '#ffffffd9'; c.strokeText(t, x, y); c.fillStyle = color; c.fillText(t, x, y);
}
function swatch(cls: string) { return el('i', `sw ${cls}`); }
