import * as THREE from 'three';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { BROAD, BUILD, boughs, raise } from '../../render/species';
import type { Chunk } from '../../world/world';
import { WALKS } from './walks';

/** The weeks around the new year when the trees along the walks are lit. */
const DAY = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
export function festive(t: Date) { const p = Object.fromEntries(DAY.formatToParts(t).map((q) => [q.type, Number(q.value)])), m = p.month, d = p.day; return (m === 11 && d >= 21) || m === 12 || (m === 1 && d <= 5); }

const COLORS = [0xffcf8a, 0xffcf8a, 0x4f9bff, 0x4fdc74, 0xff5a48, 0xa877ff, 0xe6f0ff], REACH = 11;
interface Set_ { pos: number[]; col: number[] }
/** Which trees are lit: those in the box (from x, to x, from z, to z) that `at` picks, in one of these colors, with at most so many lights in the crown. */
export interface Strings { box: number[]; at: (x: number, z: number) => boolean; colors: number[]; crown: number; name: string; /** How far from the player, in metres; without it as far as the map is loaded. */ reach?: number; /** Of a bulb with its glow, in metres. */ size?: number;
  /** Small bulbs wound closely round the bark, this bright. Without it a few large ones in a loose coil. */ wound?: number }
/** How thick the trunk of a species is at a share of the height of the tree, in the measure of render/grove.ts: as in `broadleaf`. */
const bark = (kind: number, y: number) => { const f = BUILD[kind].fork; return y < 0.05 ? 1.5 - (0.46 * (y + 0.04)) / 0.09 : y < f ? 1.04 - (0.24 * (y - 0.05)) / (f - 0.05) : 0.78; };
const ZOO: Strings = { box: [1195, 1520, -470, 140], at: close, colors: COLORS, crown: 190, name: 'zoo-lights' };
/** Lights round the trunk. */
const COIL = 56;
const WHITE = new THREE.Color(1, 1, 1);
const hash = (n: number) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };

/** Strings of lights on the branches of the city's own trees: made for one map chunk after the other, drawn all together in one call. */
export class Lights {
  private live = new Map<object, Set_ | null>();
  private mesh: THREE.Points | null = null;
  private mat: THREE.PointsMaterial | null = null;
  /** Trees lit right now. */
  trees = 0;
  constructor(private g: Game, private how: Strings = ZOO) {}

  /** A string wound up the trunk, then lights along the limbs of the tree that really stands there. */
  private build(c: Chunk): Set_ | null {
    const { box: BOX, at: picked, colors, crown, wound } = this.how, T = c.trees, W = this.g.world, at = W.key(c.i, c.j), kinds = W.grove.kinds(at), tones = W.grove.tones(at)!, lifts = W.grove.lifts(at)!, pos: number[] = [], col: number[] = [], k = new THREE.Color();
    if (!kinds) return null;
    for (let i = 0; i < T.length; i += 16) {
      const x = T[i + 12] + c.x0, z = T[i + 14] + c.z0, r = Math.hypot(T[i], T[i + 2]), h = T[i + 5], kind = kinds[i / 16];
      if (x < BOX[0] || x > BOX[1] || z < BOX[2] || z > BOX[3] || h < 2.5 || kind >= BROAD || !picked(x, z)) continue;
      this.trees++;
      let dim = wound ?? 1;
      k.setHex(colors[Math.floor(hash(x * 3.3 + z) * colors.length)]).lerp(WHITE, 0.1);
      const put = (px: number, y: number, pz: number, j: number) => { const v = (1.4 + 0.9 * hash(i + j * 3)) * dim; pos.push(px, y, pz); col.push(k.r * v, k.g * v, k.b * v); }, trunk = Math.min(0.42, 0.1 + h * 0.018);
      if (wound) { // 15 cm from bulb to bulb and from turn to turn, up to where the limbs begin
        const top = Math.min(2.7, h * raise(BUILD[kind].fork, lifts[i / 16])); let a = 0;
        for (let j = 0, y = 0.2; y < top && j < 260; j++) { const d = trunk * bark(kind, y / h) + 0.012, da = 0.15 / d; put(T[i + 12] + Math.cos(a) * d, T[i + 13] + y, T[i + 14] + Math.sin(a) * d, j); a += da; y += (0.15 * da) / 6.2832; }
      } else for (let j = 0; j < COIL; j++) { const f = j / COIL, a = j * 0.72, d = trunk * (1.14 - 0.24 * f) + 0.03; put(T[i + 12] + Math.cos(a) * d, T[i + 13] + 0.25 + f * Math.max(1.6, h * 0.20), T[i + 14] + Math.sin(a) * d, j); }
      if (wound) dim = 3.4; // single ones among the twigs: more than 3 tells the shader to draw them larger, or nobody would see them from the street
      // As many as the size of the tree asks for.
      boughs(kind, tones[i / 16], Math.min(crown, Math.max(30, Math.round(h * r * 1.7))), lifts[i / 16]).forEach(([a, b, d], j) => { const o = wound ? trunk * 0.45 : 0; put(T[i] * a + T[i + 8] * d + T[i + 12] + Math.cos(j * 2.4) * o, h * b + T[i + 13] + o * 0.4, T[i + 2] * a + T[i + 10] * d + T[i + 14] + Math.sin(j * 2.4) * o, j + 7); }); // beside the limb: in the middle of it the wood would hide them
    }
    if (!pos.length) return null;
    for (let i = 0; i < pos.length; i += 3) { pos[i] += c.x0; pos[i + 2] += c.z0; }
    return { pos, col };
  }
  /** All that is live as one mesh, or none. */
  private join() {
    const { stage } = this.g, all = [...this.live.values()].filter((s) => !!s);
    if (this.mesh) { stage.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; }
    if (!all.length) return;
    const g = new THREE.BufferGeometry(), n = all.reduce((v, s) => v + s.pos.length, 0), pos = new Float32Array(n), col = new Float32Array(n);
    let o = 0; for (const s of all) { pos.set(s.pos, o); col.set(s.col, o); o += s.pos.length; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const p = (this.mesh = new THREE.Points(g, (this.mat ??= this.material())));
    p.renderOrder = 7; p.name = this.how.name; stage.scene.add(p);
  }

  private material() {
    const e = document.createElement('canvas');
    e.width = e.height = 32;
    const c = e.getContext('2d')!, r = c.createRadialGradient(16, 16, 1, 16, 16, 16);
    r.addColorStop(0, '#fff'); r.addColorStop(0.28, 'rgba(255,255,255,0.75)'); r.addColorStop(0.5, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = r; c.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({ size: this.how.size ?? 0.38, map: new THREE.CanvasTexture(e), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    // Far trees keep their sparkle.
    m.customProgramCacheKey = () => (this.how.wound ? 'lights-wound' : 'lights');
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', `${this.how.wound ? 'if (vColor.r > 3.0) { vColor *= 0.55; gl_PointSize *= 2.4; } else vColor *= min(1.0, gl_PointSize / 1.8);\n' : ''}gl_PointSize = max(gl_PointSize, 1.8);\n#include <logdepthbuf_vertex>`); };
    return m;
  }

  /** Called now and then. Puts lights up where the map has loaded and takes them down when the season or the night ends. */
  update(near: boolean) {
    const { g, live } = this, BOX = this.how.box, on = near && U.uNight.value > 0.3 && festive(g.stage.conditions.time);
    if (!on && !live.size) return;
    const s = 256, P = g.player, far = (c: Chunk) => Math.hypot(Math.max(c.x0 - P.x, 0, P.x - c.x0 - s), Math.max(c.z0 - P.z, 0, P.z - c.z0 - s)), reach = this.how.reach ?? 1e9;
    const have = new Set<object>(on ? [...g.world.chunks.values()].filter((c) => far(c) < reach + 60) : []);
    let changed = false;
    for (const [c, p] of live) if (!have.has(c)) { if (p) changed = true; live.delete(c); }
    if (!live.size) this.trees = 0;
    if (!on) { if (changed) this.join(); return; }
    const next = [...g.world.chunks.values()].filter((c) => !live.has(c) && far(c) < reach && !!g.world.grove.kinds(g.world.key(c.i, c.j)) && c.x0 <= BOX[1] && c.x0 + s >= BOX[0] && c.z0 <= BOX[3] && c.z0 + s >= BOX[2]).sort((a, b) => far(a) - far(b));
    for (const c of next.slice(0, 4)) {
      const p = this.build(c);
      live.set(c, p);
      if (p) { changed = true; break; } // one a time
    }
    if (changed) this.join();
    if (this.mat) this.mat.opacity = Math.min(1, (U.uNight.value - 0.3) * 2.5);
  }
}

/** Beside one of the walks? */
function close(x: number, z: number) {
  for (const w of WALKS) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], ex = w[i][0] - ax, ez = w[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if ((x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 < REACH * REACH) return true; }
  return false;
}
