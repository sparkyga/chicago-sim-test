import * as THREE from 'three';
import { M, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Solids } from '../../world/collision';
import { Shape } from '../../world/build/shape';
import { audio } from '../../core/audio';
import { words } from '../shows/kit';
import { DAIRY, DOOR, FLOOR } from './plan';

const DARK = 0x86301f, WHITE = 0xefe9dc;
/** A hand's breadth. */
const GAP = 0.15;

/** Boarded leaf with a white cross on both sides, w by h metres, its foot in the middle at the origin. */
function leaf(S: Shape, w: number, h: number) {
  S.box(0, h / 2, 0, w, h, 0.05, DARK, M.BOARDS);
  for (const s of [-1, 1]) { const z = s * 0.045, e = (a: number[], b: number[], k = 0.13) => S.beam([a[0], a[1], z], [b[0], b[1], z], k, WHITE), x = w / 2 - 0.065; e([-x, 0], [-x, h]); e([x, 0], [x, h]); for (const y of [0.065, h / 2, h - 0.065]) e([-w / 2, y], [w / 2, y]); e([-x, 0.1], [x, h / 2], 0.1); e([-x, h / 2], [x, 0.1], 0.1); }
}

/** The sliding door to the south, open all day; at night a hand's breadth. The way in from the west is shut then. */
export class Doors {
  readonly root = new THREE.Group();
  /** How far it is open, 0 to 1, and how far it is to be. */ k = 1; to = 1;
  private leaves: [THREE.Object3D, THREE.Object3D]; private west: THREE.Object3D; private glow: THREE.Mesh; private wall: Solids; private side: Solids; private stops: [boolean, boolean] = [false, false];

  constructor(private g: Game) {
    const S = new Shape(), W = new Shape(), one = (): THREE.Object3D => { const q = new THREE.Group(); q.add(this.board.clone()); return q; };
    leaf(S, DOOR.leaf, DOOR.h); this.board = solid(S); this.leaves = [one(), one()];
    const note = panel(paint(256, 190, (c, w, h) => { c.fillStyle = '#f2ead2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,90,50,0.12)'; for (let i = 0; i < 9; i++) c.fillRect(0, 26 + i * 19, w, 2); words(c, 'CLOSED AT NIGHT.', w / 2, h * 0.36, w * 0.86, h * 0.2, '#3a2c22', 800); words(c, 'NOTHING HAPPENS.', w / 2, h * 0.64, w * 0.86, h * 0.2, '#3a2c22', 800); c.fillStyle = '#9aa0a4'; for (const x of [0.06, 0.94]) { c.beginPath(); c.arc(w * x, h * 0.09, 4, 0, 7); c.fill(); } }), 0.42, 0.31);
    note.rotation.y = -Math.PI / 2; note.position.set(0, 1.92, 0.12); this.leaves[1].add(note);
    leaf(W, 1.3, 2.7); this.west = new THREE.Group(); for (const s of [-0.65, 0.65]) { const q = s < 0 ? solid(W) : (this.west.children[0].clone()); q.position.set(-10.9, 0, -5.1 + s); q.rotation.y = Math.PI / 2; this.west.add(q); }
    // Light that falls out through the gap.
    const pool = paint(64, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,208,140,0.85)'); q.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), G = new THREE.BufferGeometry(), out: number[] = [], uv: number[] = [], idx: number[] = [], n = 8;
    for (let i = 0; i <= n; i++) { const d = 0.25 + (i / n) * 5.2, [X, , Z] = DAIRY.world(0, 0, DOOR.z + d), y = Math.max(g.world.surface(X, Z).y, FLOOR - d * 0.35 > g.world.surface(X, Z).y ? FLOOR - d * 0.35 : -99) + 0.05 - FLOOR; for (const s of [-1, 1]) { out.push(s * (0.5 + (i / n) * 1.6), y, DOOR.z + d); uv.push((s + 1) / 2, 1 - i / n); } if (i) { const o = i * 2; idx.push(o - 2, o, o - 1, o - 1, o, o + 1); } }
    G.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); const m = new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.userData.own = true; this.glow = new THREE.Mesh(G, m); this.glow.visible = false;
    this.root.add(...this.leaves, this.west, this.glow); this.root.position.set(DAIRY.x, FLOOR, DAIRY.z); this.root.rotation.y = DAIRY.a; this.west.visible = false;
    const box = (x0: number, z0: number, x1: number, z1: number, h: number) => { const B = new Builder(DAIRY.x, FLOOR, DAIRY.z, DAIRY.a); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -0.4, h); return B.solids; };
    this.wall = box(-1.7, DOOR.z - 0.02, 1.7, DOOR.z + 0.14, DOOR.h); this.side = box(-11.0, -6.45, -10.8, -3.75, 2.7); this.place();
  }
  private board!: THREE.Mesh;

  /** Night or day, at once: where nobody looks, or when the clock jumps. */
  set(night: boolean) { this.to = this.k = night ? 0 : 1; this.west.visible = night; this.stop(1, night); this.place(); }
  /** At once, but only the one to the south. */ open() { this.to = this.k = 1; this.place(); }
  slide(open: boolean) { const to = open ? 1 : 0; if (to === this.to) return; this.to = to; const p = DAIRY.world(0, 0, DOOR.z), L = audio.near(p[0], p[2], 40); audio.hiss(260, 0.7, 0.22 * L, 1.0, 0, 0.2, 'bandpass', 380); for (let i = 0; i < 6; i++) audio.tone(88, 0.07 * L, 0.06, 'triangle', i * 0.15, 0.004, 66); }
  private stop(i: 0 | 1, on: boolean) { if (this.stops[i] === on) return; this.stops[i] = on; const C = this.g.world.collision, s = i ? this.side : this.wall; if (on) C.add(s); else C.remove(s); }
  update(dt: number, lit: number) {
    const d = this.to - this.k; if (d) { this.k += Math.sign(d) * Math.min(Math.abs(d), dt * 1.05); this.place(); }
    const m = this.glow.material as THREE.MeshBasicMaterial; m.opacity = lit * (0.95 - 0.45 * this.k); this.glow.visible = lit > 0.02;
  }
  private place() { const e = this.k * this.k * (3 - 2 * this.k), shut = DOOR.leaf / 2 + GAP / 2, x = shut + (DOOR.open - shut) * e; this.leaves[0].position.set(-x, 0, DOOR.z + 0.09); this.leaves[1].position.set(x, 0, DOOR.z + 0.09); this.glow.scale.x = 0.24 + 1.5 * e; this.stop(0, this.k < 0.62); }
  dispose() { this.stop(0, false); this.stop(1, false); }
}
