import * as THREE from 'three';
import { DISPLAY, paint } from '../../../game/art';
import type { Game } from '../../../game/game';
import { fromGrid } from '../../../game/grid';
import { decalMaterial } from '../../../render/materials';
import { C } from '../../../world/classes';
import { dice } from '../../shows/kit';
import { HOWARD } from './rules';

/** A line as a piece of chalk leaves it: grain, and never quite straight. */
export function stroke(c: CanvasRenderingContext2D, pts: [number, number][], w: number, color: string, r: () => number) {
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay), n = Math.ceil(l * 2.2); c.fillStyle = color; for (let k = 0; k < n; k++) { const s = k / n, q = (r() - 0.5) * w; if (r() < 0.12) continue; c.globalAlpha = 0.55 + 0.45 * r(); c.fillRect(ax + (bx - ax) * s + ((by - ay) / l) * q + r(), ay + (by - ay) * s - ((bx - ax) / l) * q + r(), 2 + r() * 2.4, 2 + r() * 2.4); } }
  c.globalAlpha = 1;
}
/** Letters rubbed on with chalk. */
export function rub(c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, r: () => number, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); c.font = `800 ${size}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.globalAlpha = 0.9; c.fillText(s, 0, 0);
  c.globalCompositeOperation = 'destination-out'; const w = c.measureText(s).width || size * s.length * 0.4; for (let i = 0; i < w * size * 0.028; i++) { c.globalAlpha = 0.3 + 0.4 * r(); c.fillRect((r() - 0.5) * w, (r() - 0.5) * size, 1 + 2 * r(), 1 + 1.4 * r()); } c.restore();
}

/** Where Halsted Street ends and Broadway goes on. Whoever got farther is told so there. */
export const LAST = 3750;
/** Where on the sidewalk of Halsted Street a number is. */
export function spot(g: Game, n: number): [number, number, number] | null {
  const [x, at] = fromGrid(Math.min(n, LAST), 'N', 800, 'W'), W = g.world;
  // The east side, or the west side, or a few steps on where another street comes in.
  for (const dz of [0, 5, -5, 10, -10, 15, -15]) for (const side of [1, -1]) {
    const z = at + dz; let a = NaN, b = NaN;
    for (let d = 5; Math.abs(d - 5) < 19; d += 0.4 * side) if (W.surface(x + d, z).cls === C.SIDEWALK) { if (Number.isNaN(a)) a = d; b = d; } else if (!Number.isNaN(a)) break;
    if (Math.abs(b - a) > 0.7) { const X = x + (a + b) / 2; return [X, W.surface(X, z).y, z]; }
  }
  return null;
}

/** A chalk arrow and YOU on Halsted Street, at the very number somebody has jumped to. It moves with the last try. */
export function chalk(g: Game) {
  let mesh: THREE.Mesh | null = null, map: THREE.CanvasTexture | null = null, shown = 0, wait = 0;
  const draw = (n: number) => {
    const e = map!.image as HTMLCanvasElement, c = e.getContext('2d')!, r = dice(n + 7); c.clearRect(0, 0, e.width, e.height);
    rub(c, 'YOU', 128, 66, 92, '#ffffff', r, -0.04); rub(c, n > LAST ? 'AND THEN SOME' : `${n} N`, 128, 246, n > LAST ? 36 : 62, '#ffd1de', r, 0.03); stroke(c, [[128, 212], [126, 122]], 13, '#ffe58a', r); stroke(c, [[98, 152], [126, 118], [156, 154]], 12, '#ffe58a', r); stroke(c, [[28, 286], [120, 281], [230, 288]], 8, '#bfe3ff', r); map!.needsUpdate = true;
  };
  g.each.push((dt) => {
    if ((wait -= dt) > 0) return; wait = 0.5;
    const n = g.store.data.counts['rope:last'] ?? 0, P = g.player; if (!n) return;
    const [x, z] = fromGrid(Math.min(n, LAST), 'N', 800, 'W'), d = Math.hypot(P.x - x, P.z - z);
    if (d > 120 || !g.world.isReady(x, z, 20)) { if (mesh) mesh.visible = false; shown = d > 120 ? 0 : shown; return; }
    if (shown !== n) {
      const at = spot(g, n); if (!at) return;
      if (!mesh) { map = paint(256, 300, () => {}) as THREE.CanvasTexture; const m = decalMaterial(map, 0); mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.76).rotateX(-Math.PI / 2), m); mesh.name = 'chalk'; mesh.receiveShadow = true; g.stage.scene.add(mesh); }
      draw(n); mesh.position.set(at[0], at[1] + 0.025, at[2]); shown = n;
    }
    mesh!.visible = true;
    const k = 'rope:found', c = g.store.data.counts;
    if (c[k] !== n && !g.act && Math.hypot(P.x - mesh!.position.x, P.z - mesh!.position.z) < 4) { const first = !c[k]; c[k] = n; g.store.touch(); g.hud.say(n >= HOWARD ? 'You jumped to Howard Street. The chalk ran out here.' : 'This is how far you jumped.'); if (first) g.progress.gain(25, 'You, in chalk'); }
  });
}
