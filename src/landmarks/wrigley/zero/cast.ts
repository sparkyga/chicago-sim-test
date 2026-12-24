import * as THREE from 'three';
import { DISPLAY, M, paint, solid } from '../../../game/art';
import { decalMaterial } from '../../../render/materials';
import type { Look } from '../../../core/save';
import { Shape } from '../../../world/build/shape';
import { ease } from '../../shows/kit';
import { blend, Hand, handmade, type Held, PINCH, REACH, REST, TIP } from '../../table/hand';
import { boardAt } from '../outfield';
import { BOARD, MAST } from '../plan';
import { type Grip, H, type Hand as Move, hands, hoist, roof, W } from './story';

/** What stands out of the board: hands six times as large as life, so that one can read them from center field, an umbrella, and the flag. */
const PX = W / (BOARD.half * 2 - 0.1), PY = H / (BOARD.y1 - BOARD.y0 - 0.1), SIZE = 6.4;
const FLAT: Held = [[0.02, 0.05, 0.04, 0.04], [0.04, 0.06, 0.05, 0], [0.05, 0.06, 0.05, -0.04], [0.06, 0.08, 0.05, -0.08], [-0.05, 0.05, 0.05, 0.05]];
const HELD: Record<Grip, Held> = { flat: blend(REACH, FLAT, 0.6), hold: blend(REST, PINCH, 0.35), point: TIP, open: FLAT };
const PLAIN: Look = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' };
/** Sleeves of the three who work up there. */
const SLEEVES = [0xb8443a, 0x3f6fae, 0xd9a441];

const ARM = new THREE.Matrix4().makeScale(0.42, 1, 1);
const CLOTH = { w: 5.6, h: 3.5 };
const a = new THREE.Matrix4(), b = new THREE.Matrix4(), v = new THREE.Vector3();
export class Cast {
  readonly root = new THREE.Group();
  private hands: { h: Hand; box: THREE.Group; held: Held }[] = [];
  private brolly: THREE.Mesh; private flag: THREE.Mesh; private making: Generator<void, THREE.BufferGeometry> | null = null;

  /** Heights of the cloth's corners when it hangs still. */
  private rest: number[];
  constructor() {
    const [x, z] = boardAt(0, 0.07); this.root.position.set(x, (BOARD.y0 + BOARD.y1) / 2, z); this.root.rotation.y = Math.atan2(BOARD.nx, BOARD.nz); this.root.name = 'zero';
    this.brolly = umbrella(); this.brolly.visible = false; this.root.add(this.brolly);
    this.flag = white(); this.flag.visible = false; { const p = this.flag.geometry.getAttribute('position'); this.rest = Array.from({ length: p.count }, (_, i) => p.getY(i)); }
  }
  get mast() { return this.flag; }
  /** Make the hands, a little in every frame. True when they are there. */
  ready(ms = 3): boolean {
    if (this.hands.length) return true;
    const t0 = performance.now(); this.making ??= handmade(true); let r = this.making.next(); while (!r.done && performance.now() - t0 < ms) r = this.making.next();
    if (!r.done) return false;
    for (let i = 0; i < 6; i++) { const h = new Hand(r.value, { ...PLAIN, skin: ['tan', 'light', 'brown'][i >> 1] }, SLEEVES[i >> 1]), box = new THREE.Group(); h.lamp.value = 0.55; box.add(h.big); box.visible = false; box.matrixAutoUpdate = false; this.root.add(box); this.hands.push({ h, box, held: REST }); }
    return true;
  }

  /** Everything where it belongs at second `t`. */
  pose(t: number) {
    const l = t < 0 ? [] : hands(t), left = l.filter((q) => q.left), right = l.filter((q) => !q.left);
    this.hands.forEach((q, i) => { const m = (i % 2 ? left : right)[i >> 1]; q.box.visible = !!m; if (m) this.put(q, m, t); });
    const r = t < 0 ? 0 : roof(t), m = l.find((q) => q.roof); this.brolly.visible = r > 0.02 && !!m;
    if (m && this.brolly.visible) { const s = ease(r, 0.45, 1); this.brolly.position.set((m.x - W / 2) / PX, (H / 2 - m.y) / PY - 3.4 * (1 - ease(r, 0, 0.8)), 0.34); this.brolly.rotation.set(0.10, 0, 0.42 - m.a); this.brolly.scale.set(0.18 + 0.82 * s, 1, 0.18 + 0.82 * s); }
    const k = t < 0 ? 0 : hoist(t); this.flag.visible = k > 0;
    if (k > 0) { this.flag.position.y = MAST.y0 + 3.2 + (MAST.y1 - 2.6 - MAST.y0 - 3.2) * k; const p = this.flag.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / CLOTH.w, f = u * 7 - t * 4.2; p.setZ(i, 0.42 * u * Math.sin(f)); p.setY(i, this.rest[i] - 0.55 * u * u + 0.10 * u * Math.sin(f * 0.7 + 1)); } p.needsUpdate = true; }
  }
  private put(q: { h: Hand; box: THREE.Group; held: Held }, m: Move, t: number) {
    // Fingers up, the back of the hand to the audience; behind the wrist the arm goes back into the dark.
    const x = (m.x - W / 2) / PX, y = (H / 2 - m.y) / PY, o = ease(m.out, 0, 1), s = m.left ? -1 : 1, tip = 0.22;
    a.makeBasis(v.set(0, 1, 0).clone(), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)); // x of the hand up, its back out, its z to the right
    b.makeRotationZ(-m.a); const M4 = q.box.matrix; M4.makeTranslation(x, y - 1.1 * (1 - o) - 0.42, 0.30 - 0.75 * (1 - o)); M4.multiply(b); b.makeRotationX(-tip - 0.5 * (1 - o)); M4.multiply(b); b.makeScale(s, 1, 1); M4.multiply(b); M4.multiply(a); b.makeScale(SIZE, SIZE, SIZE); M4.multiply(b);
    const k = 1 - Math.exp(-0.25), to = HELD[m.grip]; q.held = blend(q.held, to, k); const live = 0.05 * Math.sin(t * 3.1 + m.x);
    b.makeRotationZ(0.82 + 0.5 * (1 - o)).multiply(ARM); /* short, or it would come out under the board */ q.h.bend(q.held.map(([p, r, w, e]) => [p + live, r + live, w, e] as Held[number]), b, 2);
    q.box.matrixWorldNeedsUpdate = true;
  }
  dispose() { for (const q of this.hands) q.h.dispose(); this.hands.length = 0; for (const o of [this.brolly, this.flag]) o.traverse((e) => { const g = (e as THREE.Mesh).geometry; if (g) g.dispose(); }); }
}

/** Red and white, with ribs and a wooden pole. The origin is where it is held. */
function umbrella(): THREE.Mesh {
  const S = new Shape(), n = 8, R = 1.62, top = 3.05;
  S.tube([[0, -0.5, 0], [0, top, 0]], [0.045, 0.04], 8, 0xb98548, M.SHOW); S.ball(0, -0.55, 0, 0.09, 0.12, 0.09, 8, 0x8a5a30);
  const rib = (i: number, k: number): number[] => { const w = (i / n) * Math.PI * 2, r = R * Math.sin(k * 1.35) / Math.sin(1.35); return [Math.cos(w) * r, top - 0.95 * (1 - Math.cos(k * 1.35)) / (1 - Math.cos(1.35)), Math.sin(w) * r]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = rib(i, j / 5), q = rib(i + 1, j / 5), r = rib(i + 1, (j + 1) / 5), s = rib(i, (j + 1) / 5), e = i % 2 ? 0xf4efe2 : 0xd23b32; S.quad(p, q, r, s, e, M.SHOW, true); }
  for (let i = 0; i < n; i++) S.beam([0, top - 0.75, 0], rib(i, 0.62), 0.022, 0xc9c4b6);
  S.ball(0, top + 0.05, 0, 0.05, 0.10, 0.05, 6, 0x8a5a30);
  const m = solid(S); m.castShadow = m.receiveShadow = false; return m;
}
/** The white flag with a blue W: larger than the one of a real day, and it always blows so that one can read it from the chair. */
function white(): THREE.Mesh {
  const t = paint(256, 160, (c, w, h) => { c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4590'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${h * 1.02}px ${DISPLAY}`; c.fillText('W', w / 2, h * 0.55, w); }), m = decalMaterial(t, 0.55, true); m.userData.own = true;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(CLOTH.w, CLOTH.h, 14, 4).translate(CLOTH.w / 2, -CLOTH.h / 2, 0), m); f.position.set(MAST.x + BOARD.nx * 0.12, MAST.y1, MAST.z + BOARD.nz * 0.12); f.rotation.y = Math.atan2(BOARD.nx, BOARD.nz) + 0.35; f.frustumCulled = false; f.castShadow = false; return f;
}
