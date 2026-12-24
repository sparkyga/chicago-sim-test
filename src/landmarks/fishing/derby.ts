import * as THREE from 'three';
import { DISPLAY, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { el, show, text } from '../../ui/dom';
import { Shape } from '../../world/build/shape';
import { iceAt } from '../ice';
import { draw } from './forms';
import type { Catch } from './odds';

/** Four minutes, five fish: the five longest count, in inches. Boards at five waters, one record for the whole city. */

export const SECONDS = 240, MEDALS: [number, number, number] = [40, 75, 105], TOP = 125;
/** Where one stands (x, z, which way one looks), and what the place is called. */
export const BOARDS: { id: string; name: string; stand: [number, number, number] }[] = [
  { id: 'harbor', name: 'Diversey Harbor', stand: [1283.5, -1052, -0.79] },
  { id: 'hook', name: 'The hook', stand: [2441, 578, -2.36] },
  { id: 'mile', name: 'Wild Mile', stand: [-151.9, 1484.5, -2.36] },
  { id: 'pond', name: 'South Pond', stand: [1555.4, 322.5, 1.57] },
  { id: 'wall', name: 'Lake wall', stand: [1578.5, -1096, -1.57] },
];
const { sin, cos, abs, hypot, floor, ceil, max, min, PI } = Math;
export const clock = (s: number) => { const t = ceil(max(0, s)); return `${floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

/** One round. Rules only. */
export class Derby {
  left = SECONDS;
  /** It runs from the first cast on. */
  on = false; over = false;
  /** The longest ones so far, longest first, and all that came up. */
  readonly five: Catch[] = []; all = 0;
  constructor(readonly name: string) {}
  get inches() { return Math.round(this.five.reduce((s, c) => s + c.len, 0)); }
  /** Write down a catch. Gives its rank from 1 to 5, or 0 when it does not count. */
  add(c: Catch) {
    if (!c.kind || c.kind.turtle) return 0;
    this.all++; this.five.push(c); this.five.sort((a, b) => b.len - a.len);
    if (this.five.length > 5) this.five.length = 5;
    return this.five.indexOf(c) + 1;
  }
}

/** The clock and the five places, at the top of the screen. */
export class Tally {
  readonly root = el('div', 'tally');
  private time = el('b'); private sum = el('span'); private list = el('ol'); private was = '';
  constructor(host: HTMLElement) { this.root.append(this.time, this.sum, this.list); show(this.root, false); host.append(this.root); }
  open() { this.was = '?'; show(this.root, true); }
  close() { show(this.root, false); }
  draw(d: Derby) {
    text(this.time, clock(d.left)); this.root.classList.toggle('hurry', d.on && d.left < 20);
    const k = d.five.map((c) => c.len.toFixed(1)).join();
    if (k === this.was) return;
    this.was = k; text(this.sum, `${d.inches} in`);
    this.list.replaceChildren(...Array.from({ length: 5 }, (_, i) => el('li', d.five[i] ? '' : 'free', d.five[i] ? d.five[i].len.toFixed(1) : '')));
  }
}

/** The five below each other, all to the same scale, beside a ruler. For the card at the end. */
export function lineup(d: Derby): HTMLCanvasElement {
  const W = 560, most = max(34, ...d.five.map((c) => c.len)), k = (W - 40) / most, high = d.five.map((c) => max(26, c.len * k * 0.27)), c = el('canvas', 'lineup'), sum = high.reduce((a, b) => a + b + 5, 0);
  c.width = W; c.height = Math.round(sum + 34);
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d')!;
  let y = 4;
  d.five.forEach((q, i) => { y += high[i] / 2; draw(x, q.kind!.id, 20, y, q.len * k); y += high[i] / 2 + 5; });
  // The ruler they all lie against.
  x.fillStyle = '#e9d9a6'; x.fillRect(20, y, W - 40, 22); x.fillStyle = '#17252f';
  for (let i = 0; i <= most; i++) x.fillRect(20 + i * k - 0.75, y, 1.5, i % 6 ? 5 : 11);
  x.font = `650 15px ${DISPLAY}`; x.textAlign = 'center'; for (let i = 6; i <= most - 1; i += 6) x.fillText(String(i), 20 + i * k, y + 20.5);
  return c;
}
/** What is said about it. */
export const verdict = (n: number, all: number) => (!all ? 'The fish send their regards.' : n < 40 ? 'Five short ones make a long one. Nearly.' : n < 75 ? 'That is a row worth telling somebody about.' : n < 105 ? 'Somebody has been practicing.' : 'We had to look for a longer ruler.');

/** A ruler to lay a fish on: x is up from the board, it runs along z, zero at -z. `inches` long. */
export function ruler(inches: number) {
  const S = new Shape(), l = inches * 0.0254;
  S.box(0, -0.012, 0, 0.17, 0.018, l + 0.03, 0xe9d9a6); S.box(0, 0.012, -l / 2 - 0.02, 0.17, 0.066, 0.014, 0xb98a50);
  for (let i = 0; i <= inches; i++) { const z = -l / 2 + i * 0.0254, w = i % 6 ? (i % 2 ? 0.018 : 0.03) : 0.06; S.box(0.083 - w / 2, -0.0025, z, w, 0.0015, 0.0025, 0x17252f, 0, 'bklr'); S.box(-0.083 + w / 2, -0.0025, z, w, 0.0015, 0.0025, 0x17252f, 0, 'bklr'); }
  return solid(S);
}

/** The boards. `enter` begins a round: at the edge beside the board, or, with null, at whichever hole in the ice one sits down next. */
export function boards(g: Game, enter: (b: (typeof BOARDS)[number], ice: boolean) => void) {
  g.games.add({ id: 'fishderby', name: 'Four-minute derby', say: (n) => `${n} ${n === 1 ? 'inch' : 'inches'}`, x: BOARDS[0].stand[0], z: BOARDS[0].stand[1], medals: MEDALS, top: TOP, spots: BOARDS.map((b) => ({ name: b.name, x: b.stand[0], z: b.stand[1], look: [b.stand[0] - sin(b.stand[2]) * 6, b.stand[1] - cos(b.stand[2]) * 6] as [number, number] })) });
  const live = new Map<string, [number, number]>();
  for (const b of BOARDS) {
    const [sx, sz, w] = b.stand;
    g.sites.add({ id: `derby:${b.id}`, x: sx, z: sz, r: 120, build: () => {
      const W = g.world, y0 = W.floor(sx, sz, W.surface(sx, sz).y + 1).y;
      // Beside whoever stands there, far enough not to be in the picture, or wherever there is ground.
      let at: [number, number, number] = [sx + sin(w) * 0.9, y0, sz + cos(w) * 0.9];
      for (const [u, v] of [[0.3, 2.5], [0.3, -2.5], [0.9, 2.3], [0.9, -2.3], [0.5, 1.7], [0.5, -1.7], [1.2, 1.3], [1.2, -1.3], [2.4, -0.6], [2.2, 0]]) {
        const x = sx + sin(w) * u + cos(w) * v, z = sz + cos(w) * u - sin(w) * v, f = W.floor(x, z, y0 + 0.5);
        if (f.kind !== 'water' && abs(f.y - y0) < 0.45 && !W.collision.blocked(x, z, f.y + 0.2, f.y + 1.9)) { at = [x, f.y, z]; break; }
      }
      const B = new Builder(at[0], at[1], at[2], w - PI / 2), D = B.draw, P = 0x5f4a30; // its front looks back at whoever comes to the water
      for (const z of [-0.44, 0.44]) { D.box(0, 0.72, z, 0.07, 1.64, 0.07, P); B.post(0, z, 0.06, 0, 1.5); }
      D.box(0, 1.2, 0, 0.045, 0.66, 1.02, 0x23463a); D.box(0, 1.56, 0, 0.16, 0.035, 1.14, P);
      { const l = 0.92; D.box(0.035, 0.82, 0, 0.012, 0.075, l, 0xe9d9a6); for (let i = 0; i <= 36; i++) D.box(0.0425, 0.82 + (i % 6 ? 0.026 : 0.016), -l / 2 + i * 0.0254, 0.002, i % 6 ? 0.018 : 0.036, 0.0025, 0x17252f); }
      const face = () => paint(512, 320, (c, W2, H) => {
        const best = g.games.best('fishderby');
        c.fillStyle = '#23463a'; c.fillRect(0, 0, W2, H); c.strokeStyle = '#efe7cf'; c.lineWidth = 5; c.strokeRect(12, 12, W2 - 24, H - 24);
        c.fillStyle = '#f7f1dc'; c.textAlign = 'center'; c.font = `800 104px ${DISPLAY}`; c.fillText('DERBY', W2 / 2, 116); c.font = `650 40px ${DISPLAY}`; c.fillText('Four minutes, five fish', W2 / 2, 176);
        draw(c, 'smallmouth', W2 / 2 - 76, 222, 152, { dark: '#efe7cf' }); c.font = `650 34px ${DISPLAY}`; c.fillText(best ? `Your best: ${best} in` : b.name, W2 / 2, 292);
      });
      const f = panel(face(), 0.94, 0.5875); f.position.set(0.026, 1.2, 0);
      let shown = g.games.best('fishderby');
      live.set(b.id, [at[0], at[2]]);
      return B.built({ extra: [f], update: () => {
        if (g.games.best('fishderby') !== shown) { shown = g.games.best('fishderby'); const m = f.material as THREE.Material & { uniforms?: { map?: { value: THREE.Texture } }; map?: THREE.Texture | null }; const t = face(); if (m.map) { m.map.dispose(); m.map = t; } else if (m.uniforms?.map) { m.uniforms.map.value.dispose(); m.uniforms.map.value = t; } }
        const P2 = g.player, d = min(hypot(P2.x - at[0], P2.z - at[2]), hypot(P2.x - sx, P2.z - sz) + 0.3);
        if (d > 2.4 || g.act || !g.garage.walking || P2.swimming || abs(P2.y - y0) > 0.7) return;
        g.prompts.offer({ label: 'Fish the derby', dist: d, act: () => {
          if (b.id !== 'harbor' || iceAt(1306, -1074) === null) { enter(b, false); return; }
          void g.ask('Derby', 'Four minutes, five fish. Where?', ['From the wall', 'On the ice']).then((i) => { if (i !== null && !g.act) enter(b, i === 1); });
        } });
      }, dispose: () => live.delete(b.id) });
    } });
  }
}
