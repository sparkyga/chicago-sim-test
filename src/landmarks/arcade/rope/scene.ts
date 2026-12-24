import * as THREE from 'three';
import { Builder } from '../../../game/builder';
import { DISPLAY, M, paint, solid } from '../../../game/art';
import type { Game } from '../../../game/game';
import type { Room } from '../../../render/rooms';
import { decalMaterial } from '../../../render/materials';
import { dice } from '../../shows/kit';
import { Shape } from '../../../world/build/shape';
import { C } from '../../../world/classes';
import { rub, stroke } from './chalk';

/** On the lawn between the basketball courts and the playground of Stanton Park. x runs north along the ropes, z east. */
export const PAD = { x: 400.0, z: 1583, a: Math.PI / 2, n: 4.3, e: 2.15 } as const;
/** Where one waits and rocks. */
export const WAIT: [number, number] = [-1.3, 1.5];
/** The two who turn stand this far from the middle. */
export const END = 2.28;
/** How high the paving is: on this one walks, jumps and draws, and the ropes slap it. */
export const TOP = 0.055;
const SIGN: [number, number] = [3.7, -1.35];

/** Paving, a street in chalk, and the street sign that counts along. */
export class Place {
  readonly B: Builder; private map: THREE.CanvasTexture; private text = ''; readonly room: Room;
  readonly extra: THREE.Object3D[];
  constructor(g: Game) {
    const y = g.world.surface(PAD.x, PAD.z).y + 0.02, B = (this.B = new Builder(PAD.x, y, PAD.z, PAD.a)), { n, e } = PAD;
    // Nine slabs of concrete, and one that has cracked.
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x0 = -n + (i * n) / 2, z0 = -e + j * e; B.draw.box(x0 + n / 4, -0.085, z0 + e / 2, n / 2 - 0.014, 0.2 + 0.02, e - 0.014, [0xb9b4a8, 0xbdb8ad, 0xb4afa3, 0xc0bbb0][(i * 3 + j) % 4], M.TILE); }
    B.draw.box(0, -0.085, 0, n * 2, 0.2, e * 2, 0x8f8a7e); B.floors.quad(B.world(-n, TOP, -e), B.world(n, TOP, -e), B.world(n, TOP, e), B.world(-n, TOP, e), 0.2, C.PAVED);
    const r = dice(11), W = 512, H = 1024, art = paint(W, H, (c) => {
      const Y = (v: number) => H - 40 - ((v - 1200) / 6400) * (H - 80), X = 62; stroke(c, [[X, H - 24], [X + 3, H * 0.6], [X - 2, H * 0.3], [X, 26]], 9, '#ffffff', r); stroke(c, [[X - 16, 46], [X, 22], [X + 16, 48]], 8, '#ffffff', r);
      for (const [v, s, k] of [[1200, 'DIVISION', '#ffd1de'], [1600, 'NORTH', '#bfe3ff'], [2000, 'ARMITAGE', '#ffe58a'], [2400, 'FULLERTON', '#ffd1de'], [2800, 'DIVERSEY', '#bfe3ff'], [3200, 'BELMONT', '#ffe58a'], [3600, 'ADDISON', '#ffd1de'], [4000, 'IRVING PARK', '#bfe3ff'], [4800, 'LAWRENCE', '#ffe58a'], [5600, 'BRYN MAWR', '#ffd1de'], [6400, 'DEVON', '#bfe3ff'], [7600, 'HOWARD', '#ffe58a']] as const) { stroke(c, [[X - 15, Y(v)], [X + 17, Y(v) + 2]], 7, k, r); c.save(); rub(c, s, X + 30 + s.length * 5.4, Y(v), 25, k, r, 0.02); c.restore(); }
      // Two feet, where to stand.
      for (const s of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,0.62)'; c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2 + s * 13, H / 2, 6.5, 16, 0, 0, 7); c.stroke(); }
      rub(c, 'N', W - 60, 64, 62, '#ffffff', r, 0.05); stroke(c, [[W - 60, 196], [W - 58, 112]], 9, '#ffffff', r); stroke(c, [[W - 78, 134], [W - 58, 106], [W - 40, 136]], 8, '#ffffff', r);
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(e * 2, n * 2), decalMaterial(art, 0)); floor.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))); floor.position.y = TOP - 0.004; floor.receiveShadow = true;
    // The sign, on a post of its own that somebody has borrowed.
    const [sx, sz] = SIGN, S = new Shape(); S.cyl(sx, sz, 0, 3.02, 0.03, 0.03, 8, 0x8d9296, M.METAL); S.cyl(sx, sz, 0, 0.12, 0.2, 0.24, 12, 0x6d6a63); B.post(sx, sz, 0.22, -0.1, 3);
    this.map = paint(512, 224, () => {}) as THREE.CanvasTexture; const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.7525), decalMaterial(this.map, 0.5)), back = new Shape(); back.box(0, 0, -0.014, 1.72, 0.7525, 0.012, 0x2b5c3d);
    const holder = new THREE.Group(); const card = solid(back); plate.position.z = 0.052; card.position.z = 0.052; holder.add(plate, card); holder.position.set(sx, 2.72, sz); holder.rotation.y = 0.9; this.holder = holder;
    for (const m of [floor, plate]) (m.material as THREE.Material).userData.own = true; // the pictures go when the place goes
    this.extra = [floor, holder, solid(S)];
    const [rx, , rz] = B.world(0, 0, 0); this.room = { x: rx, z: rz, a: PAD.a, hx: 6.2, hz: 5, y0: y - 0.6, y1: y + 5, color: 0xfff0d6, level: 0, keep: 1, soft: 3 };
    this.sign('N Halsted St', '1200 N');
  }
  readonly holder: THREE.Group;
  /** Two plates: the street one is at, and the number. `hot` for a street that comes in aslant. */
  sign(name: string, number: string, hot = false) {
    const t = `${name}|${number}|${hot}`; if (t === this.text) return; this.text = t;
    const e = this.map.image as HTMLCanvasElement, c = e.getContext('2d')!, w = e.width, h = e.height;
    const plate = (y: number, k: number, s: string, size: number, bg: string, fg: string) => { c.fillStyle = bg; c.fillRect(0, y, w, k); c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(8, y + 8, w - 16, k - 16); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px ${DISPLAY}`; c.fillText(s, w / 2, y + k / 2 + size * 0.04, w - 44); };
    c.clearRect(0, 0, w, h); plate(0, 84, name, 54, hot ? '#f2b21c' : '#0b6b3a', hot ? '#1c1a14' : '#ffffff'); plate(90, 134, number, 112, '#0b6b3a', '#ffffff'); this.map.needsUpdate = true;
  }
}
