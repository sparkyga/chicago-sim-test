import * as THREE from 'three';
import type { Game } from '../../game/game';
import { bareTreeGeometry } from '../../render/models';
import { U } from '../../render/materials';
import { WALKS } from './walks';

/** The weeks around the new year when the trees along the walks are lit. */
const DAY = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
export function festive(t: Date) { const p = Object.fromEntries(DAY.formatToParts(t).map((q) => [q.type, Number(q.value)])), m = p.month, d = p.day; return (m === 11 && d >= 21) || m === 12 || (m === 1 && d <= 5); }

const COLORS = [0xffcf8a, 0xffcf8a, 0x4f9bff, 0x4fdc74, 0xff5a48, 0xa877ff, 0xe6f0ff], BOX = [1195, 1520, -470, 140], REACH = 11;
/** Lights round the trunk, and the most a crown gets. */
const COIL = 40, CROWN = 190;
const WHITE = new THREE.Color(1, 1, 1);
const hash = (n: number) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };

/** Strings of lights on the branches of the city's own trees, one set per map chunk. */
export class Lights {
  private live = new Map<object, THREE.Points | null>();
  private mat: THREE.PointsMaterial | null = null;
  private spots: number[] = [];
  /** Trees lit right now. */
  trees = 0;
  constructor(private g: Game) {}

  /** Points on a tree of unit size: a string wound up the trunk, then points strewn along the branches. */
  private pattern() {
    const g = bareTreeGeometry(1), p = g.getAttribute('position').array, out: number[] = [], edges: [number, number, number][] = [];
    for (let i = 0; i < COIL; i++) { const y = 0.02 + (i / COIL) * 0.33, k = (y + 0.03) / 0.39, a = i * 0.5, r = 0.064 - 0.017 * k; out.push(0.02 * k + Math.cos(a) * r, y, 0.01 * k + Math.sin(a) * r); }
    // The long side of every triangle runs along its branch. Longer ones get more.
    let sum = 0;
    for (let t = 0; t + 8 < p.length; t += 9) {
      let l = 0, u = t, v = t;
      for (const [q, w] of [[t, t + 3], [t + 3, t + 6], [t + 6, t]]) { const d = Math.hypot(p[q] - p[w], p[q + 1] - p[w + 1], p[q + 2] - p[w + 2]); if (d > l) { l = d; u = q; v = w; } }
      if (Math.min(p[u + 1], p[v + 1]) > 0.3 && Math.hypot(p[u], p[u + 2]) + Math.hypot(p[v], p[v + 2]) > 0.16) edges.push([(sum += l), u, v]);
    }
    for (let i = 0; i < CROWN; i++) { const at = hash(i) * sum, [, u, v] = edges.find((e) => e[0] >= at) ?? edges[0], k = hash(i + 0.37); for (let j = 0; j < 3; j++) out.push(p[u + j] + (p[v + j] - p[u + j]) * k); }
    g.dispose();
    return out;
  }

  private build(c: { x0: number; z0: number; group: THREE.Object3D }) {
    const m = c.group.children.find((o) => o instanceof THREE.InstancedMesh && o.geometry.getAttribute('hub')) as THREE.InstancedMesh | undefined;
    if (!m) return null;
    if (!this.spots.length) this.spots = this.pattern();
    const T = m.instanceMatrix.array, S = this.spots, pos: number[] = [], col: number[] = [], k = new THREE.Color();
    for (let i = 0; i < T.length; i += 16) {
      const x = T[i + 12] + c.x0, z = T[i + 14] + c.z0;
      if (x < BOX[0] || x > BOX[1] || z < BOX[2] || z > BOX[3] || !close(x, z)) continue;
      this.trees++;
      k.setHex(COLORS[Math.floor(hash(x * 3.3 + z) * COLORS.length)]).lerp(WHITE, 0.1);
      // As many as the size of the tree asks for.
      const n = COIL + Math.min(CROWN, Math.max(30, Math.round(Math.hypot(T[i + 4], T[i + 5], T[i + 6]) * Math.hypot(T[i], T[i + 1], T[i + 2]) * 1.7)));
      for (let j = 0; j < n * 3; j += 3) {
        const [a, b, d] = [S[j], S[j + 1], S[j + 2]], v = 1.4 + 0.9 * hash(i + j);
        pos.push(T[i] * a + T[i + 4] * b + T[i + 8] * d + T[i + 12], T[i + 1] * a + T[i + 5] * b + T[i + 9] * d + T[i + 13], T[i + 2] * a + T[i + 6] * b + T[i + 10] * d + T[i + 14]); col.push(k.r * v, k.g * v, k.b * v);
      }
    }
    if (!pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const p = new THREE.Points(g, (this.mat ??= this.material()));
    p.position.set(c.x0, 0, c.z0); p.renderOrder = 7; p.name = 'zoo-lights';
    return p;
  }

  private material() {
    const e = document.createElement('canvas');
    e.width = e.height = 32;
    const c = e.getContext('2d')!, r = c.createRadialGradient(16, 16, 1, 16, 16, 16);
    r.addColorStop(0, '#fff'); r.addColorStop(0.28, 'rgba(255,255,255,0.75)'); r.addColorStop(0.5, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = r; c.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({ size: 0.38, map: new THREE.CanvasTexture(e), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    // Far trees keep their sparkle.
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = max(gl_PointSize, 1.8);\n#include <logdepthbuf_vertex>'); };
    return m;
  }

  /** Called now and then. Puts lights up where the map has loaded and takes them down when the season or the night ends. */
  update(near: boolean) {
    const { g, live } = this, on = near && U.uNight.value > 0.3 && festive(g.stage.conditions.time);
    if (!on && !live.size) return;
    const have = new Set<object>(on ? [...g.world.chunks.values()] : []);
    for (const [c, p] of live) if (!have.has(c)) { if (p) { g.stage.scene.remove(p); p.geometry.dispose(); } live.delete(c); }
    if (!live.size) this.trees = 0;
    if (!on) return;
    for (const c of g.world.chunks.values()) {
      if (live.has(c) || c.x0 > BOX[1] || c.x0 + 256 < BOX[0] || c.z0 > BOX[3] || c.z0 + 256 < BOX[2]) continue;
      const p = this.build(c);
      live.set(c, p);
      if (p) g.stage.scene.add(p);
      break; // one a time
    }
    if (this.mat) this.mat.opacity = Math.min(1, (U.uNight.value - 0.3) * 2.5);
  }
}

/** Beside one of the walks? */
function close(x: number, z: number) {
  for (const w of WALKS) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], ex = w[i][0] - ax, ez = w[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if ((x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 < REACH * REACH) return true; }
  return false;
}
