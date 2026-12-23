import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { free } from '../../game/sites';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { el } from '../../ui/dom';
import { Glints } from './glints';
import './hunt.css';

/** Where the three old keys lie. The order they are found in does not matter. */
export const KEY_SPOTS = ['beach', 'hamlin', 'walsh'] as const;
export type KeySpot = (typeof KEY_SPOTS)[number];
const TAG: Record<KeySpot, string> = { beach: 'red X, North Avenue Beach', hamlin: 'tennis courts, Hamlin Park', walsh: 'playground, Walsh Park' };
/** What the tag on the newest key says: where to go next. */
export const clue = (keys: string[]) => { const k = KEY_SPOTS.find((q) => !keys.includes(q)); return `The tag says: ${k ? TAG[k] : 'ballpark, Sheffield side'}.`; };

const GOLD = 0xe9b43c, XP = 50;

/** Like the prop material, but snow does not settle on it: things somebody has swept clean. */
const swept = lambert({
  name: 'swept',
  vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;',
  vBegin: 'vCol = pcol;',
  fHead: 'varying vec4 vCol;',
  color: 'diffuseColor.rgb = pow(vCol.rgb, vec3(2.2)) * (1.0 - 0.22 * uWet) * (0.93 + 0.12 * vnoise(vWP.xz * 7.0 + vWP.y * 5.0));',
  glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.8;',
});
export function sweptMesh(S: Shape) { const m = new THREE.Mesh(geometry(S.done()), swept); m.castShadow = m.receiveShadow = true; return m; }
export const SWEPT = swept;

/** An old key about 20 cm long: bow toward -x, bit hanging down at +x. */
export function keyShape(S = new Shape(), color = GOLD) {
  const ring = (cy: number, cz: number, r: number, w: number) => S.tube(Array.from({ length: 13 }, (_, i) => [-0.075 + cy + Math.cos(i * 0.5236) * r, Math.sin(i * 0.5236) * r * 1.0 + cz, 0]), Array(13).fill(w), 6, color, M.GLOSS, false);
  ring(0, 0.021, 0.022, 0.0068); ring(0, -0.021, 0.022, 0.0068); ring(-0.025, 0, 0.022, 0.0068);
  S.tube([[-0.05, 0, 0], [0.1, 0, 0]], [0.0085, 0.0075], 8, color, M.GLOSS);
  for (const x of [-0.046, -0.034, 0.05]) S.tube([[x - 0.004, 0, 0], [x + 0.004, 0, 0]], [0.0135, 0.0135], 8, color, M.GLOSS);
  S.box(0.078, -0.026, 0, 0.011, 0.045, 0.0075, color, M.GLOSS); S.box(0.093, -0.022, 0, 0.011, 0.037, 0.0075, color, M.GLOSS); S.box(0.0855, -0.043, 0, 0.026, 0.01, 0.0075, color, M.GLOSS);
  return S;
}

let glints: Glints | null = null;
/** Little sparkles, shared by the hunt and the ring run. */
export function sparks(g: Game): Glints {
  if (glints) return glints;
  const q = (glints = new Glints());
  g.stage.scene.add(q.points);
  g.each.push((dt) => q.update(dt, g.stage.renderer.domElement.height));
  return q;
}

export const found = (g: Game, id: KeySpot) => g.store.data.door || g.store.data.keys.includes(id);
export const keysHeld = (g: Game) => g.store.data.keys.length;

/** A save file can hold anything. Keep each known key once, and nothing else. */
export function tidy(g: Game) {
  const d = g.store.data, good = d.door ? [...KEY_SPOTS] : [...new Set(d.keys.filter((k): k is KeySpot => (KEY_SPOTS as readonly unknown[]).includes(k)))];
  if (good.length === d.keys.length && good.every((k, i) => k === d.keys[i])) return;
  d.keys = good;
  g.store.touch();
}

/** Faint gold sparkle and a quiet chime for anyone within about 25 m. */
export class Lure {
  private a = 0.4;
  private b = 1;
  constructor(private g: Game, private x: number, private y: number, private z: number, private spread = 0.5) {}
  /** Move it, for things that are not where they were. */
  at(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; }
  update(dt: number, d: number) {
    if (d > 26 || !dt) return;
    const { g, spread: s } = this, r = () => Math.random() - 0.5;
    if ((this.a -= dt) < 0) { this.a = 0.34 + Math.random() * 0.5; sparks(g).add(this.x + r() * 2 * s, this.y + 0.12 + Math.random() * s, this.z + r() * 2 * s, 0.34 + Math.random() * 0.26, 0.8 + Math.random() * 0.7, 0xff9d0a, Math.min(1, (27 - d) / 8)); }
    if (!g.input.active || (this.b -= dt) > 0) return;
    this.b = 2.6 + Math.random() * 1.6;
    const v = 0.011 + 0.03 * (1 - d / 26);
    [2093, 2637, 3136].forEach((f, i) => audio.tone(f * (Math.random() < 0.3 ? 0.75 : 1), v * (1 - i * 0.2), 1.1, 'sine', i * 0.13, 0.01));
  }
}

/** The key on its way from the hiding place to its slot beside the XP bar. */
class Prize {
  readonly root = new THREE.Group();
  private t = 0;
  private at: THREE.Vector3;
  private aim = new THREE.Vector3();
  done = false;

  constructor(private g: Game, private from: THREE.Vector3, private n: number, private then: () => void) {
    this.at = from.clone();
    this.root.add(solid(keyShape()));
    this.root.position.copy(from);
    this.root.scale.setScalar(1.5);
    g.stage.scene.add(this.root);
    slot(n)?.classList.add('late');
  }

  update(dt: number) {
    const { g, root: R } = this, cam = g.stage.camera;
    // Nothing follows a teleport or a dash away.
    if (!g.settled || Math.hypot(this.from.x - g.player.x, this.from.z - g.player.z) > 14) { this.end(false); return; }
    this.t += dt;
    const up = Math.min(1, this.t / 1.0), e = 1 - (1 - up) ** 3, k = Math.min(1, Math.max(0, (this.t - 0.85) / 0.75)), s = k * k * (3 - 2 * k);
    this.at.set(this.from.x, this.from.y + 0.95 * e, this.from.z);
    this.aim.set(-0.12, -0.06, -0.95).applyQuaternion(cam.quaternion).add(cam.position);
    R.position.lerpVectors(this.at, this.aim, s);
    R.rotation.set(0.25, this.t * 4.2, 0.55);
    R.scale.setScalar(1.5 - 0.45 * s);
    if (Math.random() < dt * 16) sparks(g).add(R.position.x + (Math.random() - 0.5) * 0.3, R.position.y + (Math.random() - 0.5) * 0.3, R.position.z + (Math.random() - 0.5) * 0.3, 0.14, 0.6);
    if (this.t > 1.95) this.end(true);
  }

  end(fly: boolean) {
    if (this.done) return;
    this.done = true;
    const p = this.root.position.clone().project(this.g.stage.camera);
    this.g.stage.scene.remove(this.root);
    free(this.root);
    const s = slot(this.n), land = () => { s?.classList.remove('late'); s?.classList.add('new'); setTimeout(() => s?.classList.remove('new'), 900); this.then(); };
    const r = s?.getBoundingClientRect();
    if (!fly || !s || !r?.width || document.body.classList.contains('bare')) { land(); return; }
    const x = (p.x * 0.5 + 0.5) * innerWidth, y = (0.5 - p.y * 0.5) * innerHeight, e = el('i', 'keyfly');
    e.innerHTML = s.innerHTML;
    document.body.append(e);
    const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    const a = e.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(4.4) rotate(-24deg)`, opacity: 1 },
      { transform: `translate(${x + (tx - x) * 0.35}px, ${y + (ty - y) * 0.15 - 30}px) translate(-50%, -50%) scale(3.2) rotate(10deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(1) rotate(0deg)`, opacity: 1 },
    ], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' });
    let once = false;
    const over = () => { if (once) return; once = true; e.remove(); land(); };
    a.onfinish = a.oncancel = over;
    setTimeout(over, 1100);
  }
}
const slot = (i: number) => document.querySelectorAll('.slots .slot')[i] as HTMLElement | undefined;

const prizes: Prize[] = [];
let running = false;
/** Moves keys that are in the air. Registered with the first one. */
function run(g: Game) {
  if (running) return;
  running = true;
  g.each.push((dt) => { for (let i = prizes.length - 1; i >= 0; i--) { prizes[i].update(dt); if (prizes[i].done) prizes.splice(i, 1); } });
}

/** Give the player a key. It counts at once; what they see of it catches up. */
export function take(g: Game, id: KeySpot, x: number, y: number, z: number) {
  const d = g.store.data;
  if (found(g, id)) return;
  d.keys.push(id);
  g.store.touch();
  run(g);
  const n = d.keys.length;
  prizes.push(new Prize(g, new THREE.Vector3(x, y, z), n - 1, () => {
    audio.play('key');
    g.hud.say(`${n === 1 ? 'An old key' : n === 2 ? 'Another old key' : 'The last old key'}. ${n} of 3. ${clue(d.keys)}`, 9);
  }));
  g.progress.gain(XP, 'Old key');
}
