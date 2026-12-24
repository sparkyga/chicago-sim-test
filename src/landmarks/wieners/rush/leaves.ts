import * as THREE from 'three';
import { hat, SCALP, type Scalp } from '../../../anim/wardrobe';
import { DISPLAY } from '../../../game/art';
import type { Game } from '../../../game/game';
import { decalMaterial } from '../../../render/materials';
import type { Shape } from '../../../world/build/shape';
import { words } from '../../shows/kit';
import { HUT } from './place';

/** What a night shift leaves behind: a place in the lists, a quest, a line in the paper, a paper hat and the letters on the pole sign. */
export const MEDALS: [number, number, number] = [12, 24, 40];

/** A cap folded from one sheet of paper, as people behind a counter wear it: long and narrow, pointed in front and behind, open below. `on` is what it sits on. */
export function paperHat(S: Shape, on: Scalp) {
  const n = 16, at = 0.42, w = Math.sqrt(1 - at * at), y0 = on.y + on.up * at, L = on.ahead * w * 1.16, W = on.side * w * 1.08, H = 0.108, P = 0xfdfbf4, R = 0xc4261a, x0 = on.x;
  // From front to back: the rim follows the head, the ridge dips in the middle and stands up at both points.
  const rim = (t: number, s: number, up: number, out: number) => { const a = Math.PI * t, c = -Math.cos(a), f = Math.sin(a) ** 0.72; return [x0 + c * L * (out + up * 0.35), y0 + up + 0.012 * c * c, s * f * W * out * (1 - up * 1.2)]; };
  const ridge = (t: number) => { const c = -Math.cos(Math.PI * t); return [x0 + c * L * 1.13, y0 + H - 0.018 + 0.026 * c * c, 0]; };
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, side = (p: (t: number) => number[], q: (t: number) => number[], h: number) => { const v = [p(a), p(b), q(b), q(a)]; if (s < 0) v.reverse(); S.quad(v[0], v[1], v[2], v[3], h, 0, true); };
    const belly = (t: number) => { const u = rim(t, s, 0.05, 1), r = ridge(t); return [(u[0] + r[0]) / 2, u[1] + (r[1] - u[1]) * 0.42, u[2] * 0.74]; };
    side((t) => rim(t, s, 0, 1), (t) => rim(t, s, 0.05, 1), P); side((t) => rim(t, s, 0.05, 1), belly, P); side(belly, ridge, 0xf6f2e6);
    // The turned-up edge with a red line on it.
    side((t) => rim(t, s, -0.003, 1.035), (t) => rim(t, s, 0.042, 1.055), P); side((t) => rim(t, s, 0.012, 1.052), (t) => rim(t, s, 0.026, 1.064), R);
  }
}
export const lying: Scalp = { ...SCALP.short, x: 0, y: -SCALP.short.up * 0.42 };

export function leaves(g: Game) {
  const [x, , z] = HUT.world(1.25, 0, -8.9), [lx, , lz] = HUT.world(-1.2, 0, -8.75);
  hat({ id: 'paper', name: 'Paper hat', color: 0xfbf8ee, need: { best: 'rush', at: MEDALS[1], text: '24 hot dogs in one shift' } }, paperHat, { hair: 'over' });
  g.games.add({ id: 'rush', name: 'The two o’clock rush', say: (n) => `${n} hot dog${n === 1 ? '' : 's'} in one shift`, x, z, look: [lx, lz], medals: MEDALS, also: () => (g.store.data.best.rush ? `ketchup ${g.store.data.counts['rush:ketchup'] ?? 0}` : '') });
  g.quests.add({ id: 'rush', name: 'The two o’clock rush', what: 'After ten at night nobody is behind the window at The Wieners Circle, and there is a line. Serve 12 hot dogs in one shift.', xp: 150, x, z, look: [lx, lz], count: () => { const b = g.store.data.best.rush ?? 0; return b && b < MEDALS[0] ? `${b} of ${MEDALS[0]}` : ''; } });
  g.news.add({ id: 'rush', ad: 'NIGHT HELP wanted. Seven tubs. One bottle you do not touch.', head: (d) => `${d.best.rush ?? MEDALS[0]} DOGS IN ONE SHIFT. NOBODY SENT TO HOSPITAL.` });
}

/** The letter board of the pole sign on Clark Street, once somebody has worked a shift. */
export class Board {
  readonly mesh: THREE.Mesh; private map: THREE.CanvasTexture; private line = '';
  constructor() {
    const e = document.createElement('canvas'); e.width = 512; e.height = 270; this.map = new THREE.CanvasTexture(e); this.map.anisotropy = 8;
    const p: number[] = [], n: number[] = [], uv: number[] = [], idx: number[] = [];
    for (const [z, s] of [[-3.018, 1], [-3.682, -1]] as const) { const k = p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { p.push(s > 0 ? 2.18 + 1.94 * u : 4.12 - 1.94 * u, 3.955 + 1.02 * v, z); n.push(0, 0, s); uv.push(u, v); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx);
    const m = decalMaterial(this.map, 1); m.userData.own = true; this.mesh = new THREE.Mesh(q, m); this.mesh.visible = false; this.mesh.name = 'best shift';
  }
  write(dogs: number, ketchup: number) {
    const t = `${dogs}/${ketchup}`; this.mesh.visible = dogs > 0; if (t === this.line || !dogs) return; this.line = t;
    const c = (this.map.image as HTMLCanvasElement).getContext('2d')!, w = 512, h = 270; c.fillStyle = '#f6f1e0'; c.fillRect(0, 0, w, h);
    ['BEST SHIFT', `${dogs} DOG${dogs === 1 ? '' : 'S'}`, `KETCHUP ${ketchup}`].forEach((s, i) => { const y = h * (0.19 + i * 0.31); c.fillStyle = '#c9c2ac'; c.fillRect(0, y + h * 0.135, w, 3); words(c, s, w / 2, y, w * 0.92, h * 0.235, i === 1 ? '#c4261a' : '#241812', 800, DISPLAY); });
    this.map.needsUpdate = true;
  }
}
