import * as THREE from 'three';
import { paint, panel, solid } from '../../game/art';
import { gridAt } from '../../game/grid';
import type { Game } from '../../game/game';
import { decalMaterial } from '../../render/materials';
import { P as PROP } from '../../world/build/props';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { at, FAST, RAMP, THROUGH, type Net } from './net';

const FONT = "'Overpass', 'Arial Narrow', sans-serif", GREEN = '#0b6a45', CREAM = '#f7f6ee';
/** The picture with all names: rows of ROW pixels. */
const WIDE = 512, ROW = 42, ROWS = 24, HIGH = 0.21, REACH = 85, MOST = 40;

/** The green signs with the names of the streets, at the corners around the player: on top of stop signs and on the masts of traffic
 *  lights. Each street gets its name and its place on the address grid, as on the real ones. All are one draw call and one picture. */
export class NameSigns {
  readonly mesh: THREE.Mesh;
  private rows = new Map<string, { row: number; w: number; used: number }>();
  private ctx!: CanvasRenderingContext2D; private tex: THREE.CanvasTexture;
  private at: [number, number] = [1e9, 1e9]; private chunks = 0; private turn = 0;

  constructor(private g: Game) {
    this.tex = paint(WIDE, ROW * ROWS, (c, w, h) => { this.ctx = c; c.fillStyle = GREEN; c.fillRect(0, 0, w, h); });
    const G = new THREE.BufferGeometry(), idx: number[] = [];
    for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]] as const) G.setAttribute(k, new THREE.BufferAttribute(new Float32Array(MOST * 2 * 4 * n), n).setUsage(THREE.DynamicDrawUsage));
    for (let i = 0; i < MOST * 2; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    G.setIndex(idx); G.setDrawRange(0, 0);
    this.mesh = new THREE.Mesh(G, decalMaterial(this.tex, 0.12));
    this.mesh.frustumCulled = false;
  }

  /** Row of a name in the picture, painted if it is not there yet. */
  private row(name: string, place: string) {
    const k = `${name}|${place}`;
    let r = this.rows.get(k);
    if (!r) {
      let row = this.rows.size;
      if (row >= ROWS) { const [old, o] = [...this.rows].sort((a, b) => a[1].used - b[1].used)[0]; row = o.row; this.rows.delete(old); }
      const c = this.ctx, y = row * ROW;
      c.font = `700 30px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left';
      const a = Math.min(WIDE - 110, c.measureText(name).width);
      c.font = `600 17px ${FONT}`;
      const b = c.measureText(place).width, w = Math.ceil(a + b + 34);
      c.fillStyle = GREEN; c.fillRect(0, y, WIDE, ROW);
      c.strokeStyle = CREAM; c.lineWidth = 2; c.strokeRect(2.5, y + 2.5, w - 5, ROW - 5);
      c.fillStyle = CREAM; c.fillText(place, a + 22, y + 15);
      c.font = `700 30px ${FONT}`; c.fillText(name, 12, y + ROW / 2 + 2, WIDE - 110);
      this.tex.needsUpdate = true;
      this.rows.set(k, (r = { row, w, used: 0 }));
    }
    r.used = ++this.turn;
    return r;
  }

  update() {
    const { g } = this, P = g.player, W = g.world;
    if (Math.hypot(P.x - this.at[0], P.z - this.at[1]) < 14 && this.chunks === W.stats.built) return;
    this.at = [P.x, P.z]; this.chunks = W.stats.built;
    const poles: { x: number; z: number; y: number; hx: number; hz: number; mast: boolean; d: number }[] = [], k = 256 / 65535;
    for (const c of W.chunks.values()) {
      const a = c.raw;
      if (!a.px || P.x < c.x0 - REACH || P.x > c.x0 + 256 + REACH || P.z < c.z0 - REACH || P.z > c.z0 + 256 + REACH) continue;
      for (let i = 0; i < a.px.length; i++) {
        const mast = a.pt[i] === PROP.SIGNAL;
        if (!mast && a.pt[i] !== PROP.STOP) continue;
        const x = c.x0 + a.px[i] * k, z = c.z0 + a.py[i] * k, d = Math.hypot(x - P.x, z - P.z);
        if (d > REACH) continue;
        const h = (a.pa[i] / 256) * Math.PI * 2 - (mast ? 0.75 * Math.PI : Math.PI); // the way those drive who look at it
        poles.push({ x, z, y: W.surface(x, z).y + 0.12, hx: Math.cos(h), hz: -Math.sin(h), mast, d });
      }
    }
    poles.sort((a, b) => a.d - b.d);
    const G = this.mesh.geometry, pos = G.attributes.position.array as Float32Array, nrm = G.attributes.normal.array as Float32Array, uv = G.attributes.uv.array as Float32Array, seen: { x: number; z: number; t: string }[] = [];
    let n = 0;
    const plate = (x: number, y: number, z: number, ux: number, uz: number, text: { row: number; w: number }) => { // u runs along the plate, both sides show the same
      const l = (text.w / ROW) * HIGH * 0.5;
      for (const s of [1, -1]) {
        const o = n++ * 4, nx = -uz * s, nz = ux * s, v0 = 1 - (text.row + 1) / ROWS, v1 = 1 - text.row / ROWS;
        [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([p, q], i) => { // seen from in front, p goes to the right
          const j = (o + i) * 3, rx = nz * p * l, rz = -nx * p * l;
          pos[j] = x + rx + nx * 0.012; pos[j + 1] = y + q * HIGH; pos[j + 2] = z + rz + nz * 0.012;
          nrm[j] = nx; nrm[j + 1] = 0; nrm[j + 2] = nz;
          uv[(o + i) * 2] = p < 0 ? 0 : text.w / WIDE; uv[(o + i) * 2 + 1] = q ? v1 : v0;
        });
      }
    };
    for (const p of poles) {
      if (n + 4 > MOST * 2) break;
      const near = this.g.atlas.roads(p.x, p.z, 27), own = near.find((r) => Math.abs(r.dx * p.hx + r.dz * p.hz) > 0.8), cross = near.find((r) => r.s !== own?.s && Math.abs(r.dx * p.hx + r.dz * p.hz) < 0.7);
      if (!own || !cross) continue;
      const t = `${Math.min(own.s, cross.s)}/${Math.max(own.s, cross.s)}`;
      if (seen.filter((o) => o.t === t && Math.hypot(o.x - p.x, o.z - p.z) < 60).length > 1 || seen.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 9)) continue; // two corners of a crossing are enough
      seen.push({ x: p.x, z: p.z, t });
      const rx = -p.hz, rz = p.hx, name = (s: number) => { const q = gridAt(p.x, p.z), ten = (v: number) => Math.round(v / 10) * 10; return this.row(this.g.atlas.label(s, p.x, p.z).name.toUpperCase(), this.g.atlas.ew[s] ? `${ten(q.ns)} ${q.side}` : `${ten(q.ew)} ${q.dir}`); };
      // Across the way of the drivers stands the name of the street they come to, along it their own.
      const a = name(cross.s), b = name(own.s), y = p.y + (p.mast ? 3.15 : 2.72), o = p.mast ? 0.16 : 0;
      plate(p.x + rx * (o && o + (a.w / ROW) * HIGH * 0.5), y, p.z + rz * (o && o + (a.w / ROW) * HIGH * 0.5), rx, rz, a);
      plate(p.x + p.hx * (o && o + (b.w / ROW) * HIGH * 0.5), y + (o ? 0 : 0.225), p.z + p.hz * (o && o + (b.w / ROW) * HIGH * 0.5), p.hx, p.hz, b);
    }
    for (const a of ['position', 'normal', 'uv']) G.attributes[a].needsUpdate = true;
    G.setDrawRange(0, n * 6);
    this.mesh.visible = n > 0;
  }
}

/** Exits of the Kennedy Expressway and of DuSable Lake Shore Drive: where the ramp leaves, a second point on it, the number of the exit,
 *  and what the sign says. From the map. */
const EXITS: [number, number, number, number, string, string[]][] = [
  [-851, 2193, -883, 1876, '49A', ['Division St']], [-1014, 1337, -1170, 1101, '48B', ['North Ave', 'Ashland Ave']], [-1515, 433, -1604, 264, '48A', ['Armitage Ave']],
  [-2116, -114, -2178, -181, '47B', ['Damen Ave']], [-2394, -325, -2549, -475, '47A', ['Fullerton Ave', 'Western Ave']],
  [-3081, -808, -2979, -709, '47A', ['Fullerton Ave']], [-1952, 50, -1816, 193, '48A', ['Armitage Ave', 'Ashland Ave']], [-1386, 768, -1366, 840, '48B', ['North Ave']], [-929, 1596, -963, 1794, '49A', ['Division St']],
  [1865, 545, 1868, 619, '', ['LaSalle Dr', 'North Ave']], [2014, 1116, 2031, 898, '', ['LaSalle Dr', 'North Ave']], [1603, -513, 1609, -650, '', ['Fullerton Pkwy']], [1505, -859, 1500, -709, '', ['Fullerton Pkwy']],
  [1098, -2119, 1022, -2235, '', ['Belmont Ave']], [865, -2448, 896, -2320, '', ['Belmont Ave']], [643, -3039, 606, -3159, '', ['Recreation Dr']], [450, -3665, 471, -3745, '', ['Irving Park Rd']], [2086, 1676, 2082, 1733, '', ['Michigan Ave']],
];

const board = (exit: string, names: string[], ahead: string) => {
  const rows = names.length, W = 512, H = 74 + rows * 78 + (ahead ? 50 : 0);
  return { w: 5.4, h: (5.4 * H) / W, tex: paint(W, H, (c, w, h) => {
    const top = exit ? 50 : 4;
    c.clearRect(0, 0, w, h);
    const plate = (x: number, y: number, b: number, t: number) => { c.fillStyle = GREEN; c.beginPath(); c.roundRect(x, y, b, t, 12); c.fill(); c.strokeStyle = CREAM; c.lineWidth = 4; c.beginPath(); c.roundRect(x + 5, y + 5, b - 10, t - 10, 9); c.stroke(); };
    if (exit) { plate(w - 170, 0, 170, 56); c.fillStyle = CREAM; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 31px ${FONT}`; c.fillText(`EXIT ${exit}`, w - 85, 31, 146); }
    plate(0, top, w, h - top);
    c.fillStyle = CREAM; c.textBaseline = 'middle'; c.textAlign = ahead ? 'center' : 'left'; c.font = `700 62px ${FONT}`;
    names.forEach((n, i) => c.fillText(n, ahead ? w / 2 : 30, top + 50 + i * 74, ahead ? w - 60 : w - 150));
    if (ahead) { c.font = `700 40px ${FONT}`; c.fillText(ahead, w / 2, h - 36, w - 60); } else { // arrow up to the right
      const x = w - 74, y = (top + h) / 2;
      c.strokeStyle = CREAM; c.lineWidth = 15; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(x - 30, y + 32); c.lineTo(x + 22, y - 20); c.stroke(); c.beginPath(); c.moveTo(x - 16, y - 27); c.lineTo(x + 29, y - 27); c.lineTo(x + 29, y + 18); c.stroke();
    }
  }) };
};

/** Signs over the lanes of the fast roads: one where the ramp leaves and one a quarter of a mile before. */
export function gantries(g: Game, net: Net) {
  const near: number[] = [], p: [number, number] = [0, 0];
  EXITS.forEach(([x, z, qx, qz, exit, names], n) => {
    // The lanes that lead there: the fast road that ends in the junction where this ramp begins.
    let way = -1, best = 45, s0 = 0;
    const ways = net.near(x, z, 60, near).flatMap((l) => [l * 2, l * 2 + 1]).filter((w) => net.first(w) >= 0);
    for (const w of ways) {
      if (net.kind[w >> 1] !== FAST || !ways.some((r) => net.kind[r >> 1] === RAMP && net.joint(r ^ 1) === net.joint(w))) continue;
      const P = net.path(net.first(w)), e = P.n - 1, d = Math.hypot(P.x[e] - x, P.z[e] - z), dx = P.x[e] - P.x[e - 1], dz = P.z[e] - P.z[e - 1];
      if (d < best && (dx * (qx - x) + dz * (qz - z)) / Math.hypot(dx, dz) / Math.hypot(qx - x, qz - z) > 0.7) { best = d; way = w; s0 = P.len; }
    }
    if (way < 0) return;
    for (const [k, back, ahead] of [[0, 26, ''], [1, 400, '1/4 MILE']] as [number, number, string][]) {
      let s = s0 - back, w = way;
      for (let hop = 0; s < 30 && hop < 4; hop++) { // it stands on a piece of the road before this one
        const J = net.joint(w ^ 1), from = [...Array(net.links * 2).keys()].find((v) => (v >> 1) !== (w >> 1) && net.kind[v >> 1] === FAST && net.first(v) >= 0 && net.joint(v) === J && J !== 65535);
        if (from === undefined) break;
        w = from; s += net.path(net.first(w)).len;
      }
      if (s < 30) continue;
      let lane = net.first(w);
      for (let t = lane; t < net.first(w) + net.count(w); t++) if (net.sort[t] === THROUGH && net.offset(t, s) > net.offset(lane, s)) lane = t;
      const P = net.path(lane);
      s = Math.min(s, P.len - 8);
      at(P, s, p);
      g.sites.add({ id: `gantry${n}-${k}`, x: p[0], z: p[1], r: 620, build: () => {
        const D = new Shape(), root = new THREE.Group(), W = g.world, B = board(exit, names, ahead), rust = 0x6d4335, a: [number, number] = [0, 0], b: [number, number] = [0, 0];
        for (let q = s; q > s - 80; q -= 12) { // not under a bridge
          at(P, q - 1, a); at(P, q + 1, b);
          const hx = (b[0] - a[0]) / 2, hz = (b[1] - a[1]) / 2, rx = -hz, rz = hx, X = (a[0] + b[0]) / 2, Z = (a[1] + b[1]) / 2, y = road(W, net, w, P.r[0] + q, X, Z), over = [-3, 0, 4, 7].some((o) => { const c = W.ceiling(X + rx * o, Z + rz * o, y + 2); return c < y + 10.5; });
          if (over) continue;
          const out = 6.4, px = X + rx * out, pz = Z + rz * out, g0 = Math.min(W.surface(px, pz).y, y), ang = Math.atan2(hz, -hx); // local +x looks at those who come
          D.at(X, y, Z, ang);
          const left = (o: number) => -o * (Math.sign(Math.cos(ang) * rz + Math.sin(ang) * rx) || 1), zp = left(-out), low = 5.7, mid = low + B.h / 2;
          D.cyl(0, zp, g0 - y - 1, mid + 0.75, 0.24, 0.2, 10, rust);
          for (const h of [-0.55, 0.55]) D.beam([0, mid + h, zp], [0, mid + h, left(3)], 0.15, rust);
          for (let i = 0; i < 7; i++) { const u = zp + ((left(3) - zp) * i) / 7, v = zp + ((left(3) - zp) * (i + 1)) / 7; D.beam([0, mid + (i % 2 ? 0.55 : -0.55), u], [0, mid + (i % 2 ? -0.55 : 0.55), v], 0.08, rust); }
          D.box(0.16, mid - (exit ? 0.27 : 0), 0, 0.06, B.h - (exit ? 0.62 : 0.1), 5.3, 0x8b8f8e);
          const face = panel(B.tex, B.w, B.h, 0.22);
          face.position.set(X + Math.cos(ang) * 0.22, y + mid, Z - Math.sin(ang) * 0.22); face.rotation.y = ang;
          root.add(solid(D), face);
          return { root, solids: { posts: [{ x: px, z: pz, r: 0.3, y0: g0 - 1, y1: y + mid }] } };
        }
        return { root };
      } });
    }
  });
}
/** Height of a lane: of the bridge it runs on, or the ground. */
const road = (W: World, net: Net, way: number, r: number, x: number, z: number) => net.deck(way, r) ?? W.surface(x, z).y;
