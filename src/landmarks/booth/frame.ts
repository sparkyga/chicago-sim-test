import * as THREE from 'three';
import type { Look } from '../../core/save';
import { decalMaterial } from '../../render/materials';
import { dice, write, type C } from '../bottle/pencil';
import { Darkroom, PAPER, topOf } from './darkroom';
import { GH, group, GW } from './group';
import { FRAME } from './plan';
import { develop, H, him, W, you } from './studio';

/** The frame beside the slot: old strips, a yellow slip, and the regulars. It has always hung there, and people walk past it. */

/** Dots of the whole frame. */
const FW = 1240, FH = Math.round((FW * FRAME.h) / FRAME.w), DPM = FW / FRAME.w;
/** What hangs where, in metres from the middle of the frame: to the right as one looks at it, and up; then how wide and tall, and how it is tilted. */
export type Spot = readonly [u: number, v: number, w: number, h: number, a: number];
export const SLIP: Spot = [-0.03, 0.253, 0.218, 0.132, -0.022], LABEL: Spot = [-0.028, 0.158, 0.214, 0.026, 0.008], GROUP: Spot = [0, -0.17, 0.53, 0.358, 0.006];
const TALL = PAPER.h / PAPER.w * 0.05, STRIPS: Spot[] = [[-0.272, 0.24, 0.05, TALL, 0.03], [-0.202, 0.262, 0.05, TALL, -0.04], [0.206, 0.265, 0.05, TALL, -0.03], [0.272, 0.235, 0.05, TALL, 0.02]]; export const HIS: Spot = [0.133, 0.24, 0.05, TALL, 0.025];
/** People who sat here before, between then and now. */
const BEFORE: [Look, string[]][] = [
  [{ skin: 'light', hair: 'bun', hairColor: 'gray', top: 'navy', bottom: 'skirt', hat: 'none', glasses: 'round', walk: 'plain' }, ['still', 'still', 'still', 'still']],
  [{ skin: 'deep', hair: 'curly', hairColor: 'black', top: 'stripe', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' }, ['idea', 'cheer', 'cheeks', 'aside']],
  [{ skin: 'porcelain', hair: 'long', hairColor: 'red', top: 'black', bottom: 'jeans', hat: 'beanie', glasses: 'none', walk: 'plain' }, ['think', 'lens', 'still', 'cheer']],
  [{ skin: 'brown', hair: 'buzz', hairColor: 'black', top: 'hoodie', bottom: 'jeans', hat: 'cap', glasses: 'shades', walk: 'plain' }, ['salute', 'aside', 'idea', 'lens']],
];

/** The middle of the gap in the group. */
export const WHO: Spot = [GROUP[0] + (0.03 + (0.94 * 458) / GW - 0.5) * GROUP[2], GROUP[1] + GROUP[3] / 2 - (0.03 + (0.94 * 205) / GW) * GROUP[2], 0.17, 0.125, 0];

export class Frame {
  private readonly e = document.createElement('canvas');
  private readonly c: C | null;
  readonly map: THREE.CanvasTexture;
  readonly mesh: THREE.Mesh;
  /** Who stands in the gap of the group, for the suites. */
  who: Look | null = null;
  private born = false;

  constructor(private dark: Darkroom) {
    this.e.width = FW; this.e.height = FH; this.c = this.e.getContext('2d') as C | null;
    this.map = new THREE.CanvasTexture(this.e); this.map.anisotropy = 8;
    const m = decalMaterial(this.map, 0.4); m.userData.own = true; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(FRAME.w, FRAME.h).rotateY(Math.PI / 2), m);
    if (this.c) this.board(this.c);
  }
  private at(c: C, [u, v, w, h, a]: Spot, f: (w: number, h: number) => void, shade = true) { c.save(); c.translate(FW / 2 + u * DPM, FH / 2 - v * DPM); c.rotate(a); if (shade) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 9; c.shadowOffsetX = 3; c.shadowOffsetY = 5; c.fillStyle = '#777'; c.fillRect((-w * DPM) / 2, (-h * DPM) / 2, w * DPM, h * DPM); c.shadowColor = 'transparent'; } c.translate((-w * DPM) / 2, (-h * DPM) / 2); f(w * DPM, h * DPM); c.restore(); }

  /** Everything that needs no lens. */
  private board(c: C) {
    const r = dice(1936); c.fillStyle = '#31463d'; c.fillRect(0, 0, FW, FH); for (let i = 0; i < 5200; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,235,.05)' : 'rgba(0,0,0,.09)'; c.fillRect(r() * FW, r() * FH, 2, 2 + r() * 5); }
    for (const s of [...STRIPS, HIS]) this.at(c, s, (w, h) => { c.fillStyle = '#d8d2c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4742'; const k = w / PAPER.w; for (let i = 0; i < 4; i++) c.fillRect(15 * k, topOf(i) * k, W * k, H * k); });
    this.at(c, SLIP, (w, h) => {
      c.fillStyle = '#e6c552'; c.fillRect(0, 0, w, h); const q = dice(9); for (let i = 0; i < 700; i++) { c.fillStyle = q() > 0.5 ? 'rgba(255,245,190,.16)' : 'rgba(120,80,10,.1)'; c.fillRect(q() * w, q() * h, 3, 1.6); }
      c.strokeStyle = 'rgba(120,70,20,.4)'; c.lineWidth = 1.4; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(w * 0.05, h * (0.2 + i * 0.158)); c.lineTo(w * 0.95, h * (0.2 + i * 0.158)); c.stroke(); } c.beginPath(); c.moveTo(w * 0.52, 0); c.lineTo(w * 0.51, h); c.strokeStyle = 'rgba(90,55,10,.3)'; c.stroke();
      c.fillStyle = 'rgba(90,60,20,.16)'; c.beginPath(); c.ellipse(w * 0.86, h * 0.82, w * 0.09, w * 0.085, 0, 0, 7); c.fill();
      c.fillStyle = '#2a3358'; const p = { size: h * 0.108, width: h * 0.0135, r: dice(12), wild: 0.35, slant: -0.05 }, l = (s: string, i: number, x = 0.06) => write(c, s, w * x, h * (0.185 + i * 0.158), p); l('October 2, 1936.', 0); l('One dollar on the Cubs.', 1); l('Year: 2016.', 2); l('Gus', 4, 0.66);
      c.save(); c.translate(w * 0.25, h * 0.8); c.rotate(-0.12); c.strokeStyle = c.fillStyle = 'rgba(160,40,35,.75)'; c.lineWidth = 3; c.strokeRect(-w * 0.17, -h * 0.085, w * 0.34, h * 0.17); c.font = `700 ${h * 0.115}px Courier New, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TAKEN 100 TO 1', 0, 2, w * 0.31); c.restore();
    });
    this.at(c, LABEL, (w, h) => { c.fillStyle = '#f1ecdc'; c.fillRect(0, 0, w, h); c.fillStyle = '#26231f'; c.font = `600 ${h * 0.5}px Courier New, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Nobody ever found out how he knew.', w / 2, h * 0.53, w * 0.94); });
    this.at(c, GROUP, (w, h) => { this.mount(w, h); c.fillStyle = '#6a5c48'; c.fillRect(w * 0.03, w * 0.03, w * 0.94, (w * 0.94 * GH) / GW); });
    for (const [u, v] of [[-0.03, 0.312], [0, 0.0], ...[...STRIPS, HIS].map(([u, v]) => [u, v + 0.0765])]) this.pin(FW / 2 + u * DPM, FH / 2 - v * DPM);
  }
  private pin(x: number, y: number) { const c = this.c!; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(x + 3, y + 5, 8, 0, 7); c.fill(); c.fillStyle = '#b7332c'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 2.5, y - 3, 2.4, 0, 7); c.fill(); }
  private mount(w: number, h: number) { const c = this.c!; c.fillStyle = '#e2d8bd'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4032'; c.font = `600 ${h * 0.036}px Courier New, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE REGULARS. OCTOBER 1936.', w / 2, h * 0.957); }

  /** Pictures of the others. Once, when somebody comes near. */
  develop() {
    if (this.born || !this.c) return; this.born = true;
    STRIPS.forEach((s, n) => this.dark.add(this.strip(s, (i) => you(BEFORE[n][0], BEFORE[n][1][i], null, 90 + n * 13 + i * 5, 1), 0.25 + 0.2 * n)));
    this.own(null); this.regulars(null);
  }
  private *strip(s: Spot, plate: (i: number) => Generator<void, Float32Array> | null, warm: number): Generator<void> {
    const c = this.c!, e = document.createElement('canvas'); e.width = W; e.height = H; const q = e.getContext('2d')!;
    for (let i = 0; i < 4; i++) { const g = plate(i); if (g) yield* develop(q, yield* g, i + 3, 1, W, H, { warm, grain: 0.8 }); else { q.fillStyle = '#d9cfb4'; q.fillRect(0, 0, W, H); } this.stick(s, e, i, c); yield; }
    this.pin(FW / 2 + s[0] * DPM, FH / 2 - (s[1] + 0.0765) * DPM); this.map.needsUpdate = true;
  }
  private kept = new Map<Spot, HTMLCanvasElement>();
  /** One picture onto its strip; the others are laid down again, since the paper was wiped. */
  private stick(s: Spot, e: HTMLCanvasElement, i: number, c: C) {
    let all = this.kept.get(s); if (!all) { all = document.createElement('canvas'); all.width = PAPER.w / 2; all.height = PAPER.h / 2; this.kept.set(s, all); const q = all.getContext('2d')!; q.fillStyle = '#dcd3bb'; q.fillRect(0, 0, all.width, all.height); }
    all.getContext('2d')!.drawImage(e, 7.5, topOf(i) / 2, W / 2, H / 2); this.at(c, s, (w, h) => c.drawImage(all, 0, 0, w, h), false);
  }
  /** His own strip. The fourth picture came out white, until it did not. */
  own(it: { look: Look; card: string } | null) { if (this.c && this.born) this.dark.add(this.strip(HIS, (i) => (i < 3 ? him(['sit', 'tip', 'sly'][i], null, 60 + i * 4, 1) : it ? you(it.look, 'still', it.card, 71, 1) : null), 0.8), !!it); }
  /** The group, with the gap or with whoever stands in it. */
  regulars(look: Look | null) {
    this.who = look; if (!this.c || !this.born) return; const c = this.c, self = this;
    this.dark.add((function* () { const e = document.createElement('canvas'); e.width = GW; e.height = GH; yield* group(e.getContext('2d')!, look); if (self.who !== look) return; self.at(c, GROUP, (w, h) => { self.mount(w, h); c.drawImage(e, w * 0.03, w * 0.03, w * 0.94, (w * 0.94 * GH) / GW); }, false); self.pin(FW / 2, FH / 2); self.map.needsUpdate = true; })(), !!look);
  }
}
