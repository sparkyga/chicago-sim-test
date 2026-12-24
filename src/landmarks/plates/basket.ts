import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { manner } from '../benches';
import { dice, lay, span, write } from '../bottle/pencil';
import { lathe } from './lathe';
import { cos, ease, max, min, Once, PI, type Play, sin, type Stage } from './stage';

/** Division Street: SIT UP STRAIGHT. YOUR MOTHER. From a window on the second floor comes a broomstick, and on a string a basket. */
const UP = 5.15, WALL = 5.66, TIP = 0.95, EYES = 0.98;
/** The middle of her window on the second floor: metres to the right of the bench and above the ground. */
const SIDE = -0.85, SILL = 5.75;

const HATS = new Set(['none']);
/** What she has to say today. */
function word(s: Stage): { lines: string[]; cold: boolean } {
  const c = s.g.stage.conditions, m = Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Chicago' }).format(c.time)), cold = m < 4 || m > 10 || c.snowCover > 0.2, bare = HATS.has(String((s.g.store.data.look as unknown as Record<string, string>).hat ?? 'none'));
  return cold && bare ? { lines: ['WHERE IS', 'YOUR HAT'], cold: false } : m === 7 ? { lines: ['DRINK', 'SOMETHING'], cold: true } : { lines: ['YOU LOOK THIN'], cold: false };
}
/** A slip of paper on the screen, in pencil. */
class Slip {
  private box: HTMLDivElement | null = null;
  open(lines: readonly string[]) {
    this.close(); const e = document.createElement('canvas'); e.width = 720; e.height = lines.length > 1 ? 400 : 270; const c = e.getContext('2d');
    if (c) {
      c.fillStyle = '#f6f0dd'; c.fillRect(0, 0, e.width, e.height); c.strokeStyle = 'rgba(70,120,190,0.25)'; c.lineWidth = 2; for (let y = 62; y < e.height; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(e.width, y); c.stroke(); }
      const r = dice(11), size = min(104, ...lines.map((l) => (e.width - 110) / (span(l) / 100)));
      lay(c, 'pencil', (q) => { q.fillStyle = '#33343c'; lines.forEach((l, i) => write(q, l, (e.width - (span(l) / 100) * size) / 2, e.height / 2 + size * 0.5 + (i - (lines.length - 1) / 2) * size * 1.42, { size, width: size * 0.075, r, wild: 0.35, slant: 0.09 })); });
    }
    const b = (this.box = document.createElement('div')); b.className = 'motherslip'; b.setAttribute('role', 'note'); b.setAttribute('aria-label', lines.join(' ')); b.append(e); document.body.append(b);
  }
  fade() { this.box?.classList.add('gone'); }
  close() { this.box?.remove(); this.box = null; }
}

export function basket(s: Stage): Play {
  const say = word(s), once = new Once(), slip = new Slip(), P = s.g.player, I = s.g.input, [px, pz] = [P.x, P.z];
  /** Who sits left or right of the middle gets it before their own nose. */
  const w = Math.max(-0.6, Math.min(0.6, (px - s.x) * Math.cos(s.yaw) - (pz - s.z) * Math.sin(s.yaw))), a = s.yaw + PI / 2, at = (o: THREE.Object3D, f: number, h: number, q = w) => { const [x, z] = s.at(f, q); o.position.set(x, s.y + h, z); return o; };
  // Three broomsticks and a lot of tape. The bristles are still on the last one, out of the window.
  const R = new Shape(), L = WALL + 0.9; for (let i = 0; i < 3; i++) { const x0 = (L / 3) * i - (i ? 0.12 : 0), x1 = (L / 3) * (i + 1); R.tube([[x0, i * 0.016, 0], [x1, i * 0.016, 0]], [0.014, 0.014], 7, [0xb58a52, 0xa03c30, 0x4d6f8c][i]); } for (const i of [1, 2]) for (let k = 0; k < 3; k++) R.tube([[(L / 3) * i - 0.14 + k * 0.075, i * 0.016 - 0.008, 0], [(L / 3) * i - 0.09 + k * 0.075, i * 0.016 - 0.008, 0]], [0.028, 0.028], 8, 0xb9bdc0, M.GLOSS); R.tube([[-0.02, 0, 0], [0.01, 0, 0]], [0.02, 0.02], 7, 0xb9bdc0, M.GLOSS);
  const rod = new THREE.Group(); rod.add(solid(R)); s.root.add(rod);
  const T = new Shape(); T.cyl(0, 0, -1, 0, 0.0035, 0.0035, 4, 0xe9e2cc, 0, false); const string = solid(T); string.castShadow = false; s.root.add(string);
  const K = new Shape(); lathe(K, [[0.10, 0.0, 0xa87a42], [0.125, 0.02, 0xb98a50], [0.14, 0.05, 0xa0713a], [0.152, 0.08, 0xb98a50], [0.162, 0.11, 0xa0713a], [0.17, 0.14, 0xc49558], [0.162, 0.15, 0xc49558], [0.13, 0.06, 0x8b6234], [0.0, 0.03]], 16); K.tube(Array.from({ length: 9 }, (_, i) => { const q = (i / 8) * PI; return [0, 0.14 + sin(q) * 0.2, cos(q) * 0.165]; }), Array(9).fill(0.009), 6, 0xa0713a);
  for (let i = 0; i < 4; i++) { const q = (i / 4) * 2 * PI + PI / 4, u = [cos(q) * 0.171, sin(q) * 0.171], v = [cos(q + 0.5) * 0.176, sin(q + 0.5) * 0.176], n = [cos(q - 0.5) * 0.176, sin(q - 0.5) * 0.176]; K.tri([v[0], 0.152, v[1]], [n[0], 0.152, n[1]], [u[0] * 1.12, 0.055, u[1] * 1.12], i % 2 ? 0xd8453a : 0xf4efe4, M.FABRIC); K.tri([n[0], 0.152, n[1]], [v[0], 0.152, v[1]], [u[0] * 1.12, 0.055, u[1] * 1.12], 0xc93a30, M.FABRIC); }
  const box = new THREE.Group(); box.add(solid(K)); box.rotation.y = a; s.root.add(box);
  // Wax paper with a twist at both ends, or a glass.
  const N = new Shape(); if (say.cold) { lathe(N, [[0.030, 0, 0xf3dc6e, M.GLOSS], [0.034, 0.10, 0xf3dc6e, M.GLOSS], [0.0, 0.10, 0xf8ea9c, M.GLOSS]], 10); lathe(N, [[0.036, 0.0, 0xe2ecee, M.GLOSS], [0.038, 0.125, 0xe2ecee, M.GLOSS], [0.034, 0.125], [0.033, 0.105]], 10); N.tube([[0.01, 0.05, 0], [0.03, 0.18, 0.012]], [0.004, 0.004], 5, 0xd8453a); N.ball(0.03, 0.118, -0.018, 0.016, 0.016, 0.006, 7, 0xf5d227); } else { N.ball(0, 0.036, 0, 0.062, 0.038, 0.048, 10, 0xefe6cf, M.GLOSS); for (const d of [1, -1]) N.tube([[0, 0.036, d * 0.044], [0, 0.044, d * 0.062], [0, 0.058, d * 0.092]], [0.022, 0.010, 0.026], 7, 0xf4edda, M.GLOSS); N.box(0.0, 0.074, 0, 0.055, 0.002, 0.034, 0xe4d7b2); }
  const food = new THREE.Group(); food.add(solid(N)); s.root.add(food);
  let state: 'down' | 'wait' | 'taken' | 'spurned' = 'down', since = 0, h = UP - 0.35, swing = 0, sv = 0, knock = 0, steam = 0, bites = 0, nudge = 0; const act = s.g.act;
  const TAKE = key('KeyF', 'F', 'Take it');
  const offer = (on: boolean) => { const k = act?.keys; if (!k) return; const i = k.indexOf(TAKE); if (on && i < 0) k.unshift(TAKE); else if (!on && i >= 0) k.splice(i, 1); };
  let mine = false;
  const take = () => { state = 'taken'; since = 0; mine = true; offer(false); audio.hiss(3200, 0.7, 0.10, 0.18, 0, 0.02); audio.hiss(2600, 0.7, 0.08, 0.14, 0.2, 0.02); slip.open(say.lines); };
  if (act) { const go = act.update; act.update = (dt) => { if (state === 'wait' && I.hit('KeyF')) { I.eat('KeyF'); take(); } go(dt); }; }
  const DOWN = 3.4, P0 = { length: 60, gift: 1e9, step(t: number, dt: number, sits: boolean) {
    since += dt; manner.upright += ((sits ? 1 : 0) - manner.upright) * min(1, dt * 5);
    // ------------------------------------------------------- pole and string --
    const gone = state === 'taken' ? ease(since, 5.6, 8.2) : state === 'spurned' ? ease(since, 1.8, 4.2) : 0, out = ease(t, 0.2, 2.6) * (1 - (state === 'taken' ? ease(since, 8.6, 10.8) : state === 'spurned' ? ease(since, 4.6, 6.8) : 0)), tip = WALL + 0.5 - (WALL + 0.5 - TIP) * out;
    // Along the line from her window to the spot over the bench; the rest of it is still in the room.
    const q = (tip - TIP) / (WALL - TIP), end = at(rod, tip, UP + (SILL - UP) * q + 0.02 * sin(t * 2.2) * out, w + (SIDE - w) * q).position; { const [x, z] = s.at(WALL, SIDE); rod.quaternion.setFromUnitVectors(AHEAD, V.set(x, s.y + SILL, z).sub(H.set(...[...s.at(TIP, w), 0].map((v, i, l) => (i === 1 ? s.y + UP + 0.02 * sin(t * 2.2) * out : i === 2 ? l[1] : v)) as [number, number, number])).normalize()); } rod.visible = out > 0.005;
    const reach = ease(t, DOWN, DOWN + 5.6), goal = UP - 0.35 - (UP - 0.35 - EYES) * reach * (1 - gone);
    knock = state === 'wait' && since > 7 ? max(0, sin((since - 7) * 5.2)) * (1 - ease(since, 11.2, 11.8)) : 0; // on the head: twice, thrice
    h += (goal + 0.30 * (state === 'wait' ? ease(since, 6.2, 6.9) * (1 - ease(since, 11.6, 12.2)) : 0) - h) * min(1, dt * 7);
    sv += (-swing * 11 - sv * 0.9) * dt; swing += sv * dt; if (state === 'down' && reach < 1) sv += 0.12 * sin(t * 1.9) * dt;
    const near = state === 'wait' ? ease(since, 6.2, 6.9) * (1 - ease(since, 11.6, 12.2)) : 0, f = TIP - 0.14 - near * 0.42 + near * 0.2 * (1 - knock) + swing; // forward to the forehead
    const over = max(0, tip - TIP), bw = w + (SIDE - w) * max(0, q); at(box, f + over, h, bw); box.rotation.z = -swing * 1.4 + 0.2 * knock; box.visible = out > 0.005 && t > 0.4;
    const hang = h + 0.34; string.position.set(end.x, end.y - 0.01, end.z); { const [x, z] = s.at(f + over, bw), dx = x - string.position.x, dy = s.y + hang - string.position.y, dz = z - string.position.z, l = Math.hypot(dx, dy, dz); string.scale.set(1, l, 1); string.quaternion.setFromUnitVectors(DN, V.set(dx / l, dy / l, dz / l)); } string.visible = box.visible;
    if (knock > 0.98 && sits) { const n = Math.floor(((since - 7) * 5.2) / (2 * PI)); once.at(since, 100 + n - 200, () => { audio.tone(240, 0.12, 0.05, 'triangle', 0, 0.002, 180); audio.hiss(900, 1, 0.12, 0.04); nudge = 0.10; }); }
    { nudge *= 1 - min(1, dt * 5); if (sits) P.eyeY -= nudge * 0.18; }
    // The eye goes up the pole and comes down with the basket.
    if (sits) { if (t > 0.5 && t < 3.6) s.look(tip + 0.6, w + (SIDE - w) * q, UP + 0.2, dt, 1.4); else if (state === 'down') s.look(1.4, w, max(1.05, h + 0.12), dt, 1.6); else if (state === 'taken' && since > 5.8 && since < 7.6) s.look(2.2, w, h + 0.3, dt, 1); }
    // ------------------------------------------------------------------ food --
    if (!mine) { food.position.copy(box.position); food.position.y += say.cold ? 0.07 : 0.095; food.rotation.set(0, a, 0); food.visible = box.visible; } else {
      const k = ease(since, 0, 0.7), [x, z] = s.at(0.20, w + 0.02), to = V.set(x, s.y + 0.48 + 0.185, z); if (since < 0.7) food.position.lerp(to, k); else food.position.copy(to);
      // It does not get cold. Four bites, from the third second on.
      const n = min(4, Math.floor(max(0, since - 3.4) / 1.35)); if (n > bites && sits) { bites = n; if (say.cold) audio.hiss(700, 3, 0.09, 0.4, 0, 0.1, 'bandpass', 1100); else { audio.hiss(1500, 0.9, 0.08, 0.05); audio.hiss(900, 0.9, 0.06, 0.07, 0.16); } } const e = 1 - 0.25 * bites; food.children[0].scale.set(1, say.cold ? 1 : 0.45 + 0.55 * e, 0.4 + 0.6 * e); food.visible = sits && bites < 4;
    }
    if (!say.cold && food.visible && (steam -= dt) < 0) { steam = 0.16; const q = food.position; s.g.fx.add(q.x + (s.rnd() - 0.5) * 0.06, q.y + 0.09, q.z + (s.rnd() - 0.5) * 0.06, 0.01, 0.16, 0.01, 1.1, 0.03, 0xffffff, 0.22, 0.07, 0); }
    // ----------------------------------------------------------------- state --
    if (state === 'down' && reach >= 1) { state = 'wait'; since = 0; if (sits) offer(true); audio.hiss(1500, 1, 0.05, 0.08); }
    if (state === 'wait' && (!sits || since > 12.6)) { state = 'spurned'; since = 0; offer(false); }
    if (state === 'taken') { if (since > 5.2) slip.fade(); if (since > 6) slip.close(); if (!sits) slip.close(); }
    P0.gift = state === 'taken' ? t - since + 3 : state === 'spurned' && since < 0.1 && sits ? t : P0.gift > t ? 1e9 : P0.gift;
    once.at(t, 0.1, () => { const l = s.near(...s.at(WALL, w), 40); audio.play('creak', 0.4 * l); audio.hiss(500, 0.8, 0.14 * l, 0.25, 0.3, 0.05); s.hush(); }); once.at(t, DOWN, () => { for (let i = 0; i < 12; i++) audio.tone(1900 + (i % 2) * 200, 0.008, 0.03, 'triangle', i * 0.44); });
    if ((state === 'taken' && since > 11.2) || (state === 'spurned' && since > 7)) P0.length = t;
  }, dispose() { offer(false); slip.close(); manner.upright = 0; } };
  return P0;
}
const AHEAD = new THREE.Vector3(1, 0, 0), H = new THREE.Vector3(), DN = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3();
