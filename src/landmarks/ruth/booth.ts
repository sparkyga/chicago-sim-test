import * as THREE from 'three';
import { DISPLAY, M, PANE, solid } from '../../game/art';
import type { Builder } from '../../game/builder';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Prints, words, type P3 } from '../shows/kit';
import { COLS, DEAD, lit, ROWS } from './bulbs';
import { CASE, frame, HATCH, LAMPS, lampAt } from './plan';
import type { Board } from './rules';

const RED = 0xc2382b, DEEP = 0x8f2620, CREAM = 0xf3e8cd, BRASS = 0xc9a45a, WOOD = 0xb98a58, STRAW = 0xd9bd6a, NIGHT = 0x2a2422;
/** As the visitor sees it: to the right, up, and out of the booth toward them. */
const p = (u: number, y: number, x: number): P3 => [x, y, -u];
const { w: W, front: F, back: K, floor: Y0, top: Y1 } = CASE;
/** The head board, the strip of bulbs under it. */
const HEAD = { w: 0.98, y0: 1.95, y1: 2.55, x: 0.34 }, STRIP = { w: 0.9, y0: 1.80, y1: 1.93, x: 0.425 };
export const NEST: P3 = p(0.70, Y0 + 0.02, 0.12);

export class Booth {
  readonly root: THREE.Group; readonly B: Builder;
  /** Bulbs around the board, every other one: they take turns. */ private bulbs: [THREE.Mesh, THREE.Mesh];
  private lamps: THREE.CanvasTexture; private strip: THREE.CanvasTexture; private numbers: THREE.CanvasTexture; private note: THREE.CanvasTexture;
  readonly ring: THREE.Mesh; readonly blind: THREE.Mesh; readonly egg: THREE.Mesh; readonly grain: THREE.Mesh;
  readonly heat: THREE.Mesh;
  /** Lamps on the painted boards: bright by day, nearly off when she is not at work. */ readonly shine = { value: 1.1 };
  private shown = ''; private said = '?'; private read = '';

  constructor(readonly y: number, last: string) {
    const B = (this.B = frame(y)), S = B.draw, T = B.thin, art = new Prints(1024, 768), quad = (a: P3, b: P3, c: P3, d: P3, h: number, m = 0, S1 = S) => S1.quad(a, b, c, d, h, m), box = (u: number, yy: number, x: number, su: number, sy: number, sx: number, h: number, m = 0, skip = '') => S.box(x, yy, -u, sx, sy, su, h, m, skip);
    // The chest it stands on, down into the ground, with a skirting board and a shelf in front.
    const mid = (F + K) / 2; box(0, (Y0 - 0.09) / 2 - 0.2, mid, 2 * W, Y0 - 0.09 + 0.4, F - K, RED, M.SHOW); box(0, 0.05, mid, 2 * W + 0.06, 0.5, F - K + 0.06, DEEP, M.SHOW); box(0, Y0 - 0.045, mid + 0.02, 2 * W + 0.08, 0.09, F - K + 0.12, CREAM, M.SHOW);
    // Four posts, a ceiling, walls of planks, and the hatch at the back.
    for (const u of [-W + 0.035, W - 0.035]) for (const x of [F - 0.035, K + 0.035]) box(u, (Y0 + Y1) / 2, x, 0.07, Y1 - Y0, 0.07, CREAM, M.SHOW, 'tb');
    box(0, Y1 + 0.025, -0.01, 2 * W + 0.1, 0.05, F - K + 0.1, DEEP, M.SHOW); quad(p(-W, Y1 - 0.002, K), p(W, Y1 - 0.002, K), p(W, Y1 - 0.002, F), p(-W, Y1 - 0.002, F), WOOD, M.BOARDS);
    for (const s of [-1, 1]) { const u = s * (W - 0.02); T.quad(p(u, Y0, F - 0.04), p(u, Y0, K + 0.04), p(u, Y1, K + 0.04), p(u, Y1, F - 0.04), WOOD, M.PLANKS, true); }
    const back = (u0: number, u1: number, y0: number, y1: number) => { quad(p(u0, y0, K + 0.05), p(u1, y0, K + 0.05), p(u1, y1, K + 0.05), p(u0, y1, K + 0.05), WOOD, M.BOARDS); quad(p(u1, y0, K + 0.01), p(u0, y0, K + 0.01), p(u0, y1, K + 0.01), p(u1, y1, K + 0.01), RED, M.BOARDS); }, h0 = HATCH.u - HATCH.w, h1 = HATCH.u + HATCH.w;
    back(-W, h0, Y0, Y1); back(h1, W, Y0, Y1); back(h0, h1, Y0, HATCH.y0); back(h0, h1, HATCH.y1, Y1);
    T.quad(p(h0, HATCH.y0, K + 0.03), p(h1, HATCH.y0, K + 0.03), p(h1, HATCH.y1, K + 0.03), p(h0, HATCH.y1, K + 0.03), 0x6d6a62, M.MESH, true);
    for (const [a, b] of [[p(h0, HATCH.y0, K + 0.06), p(h1, HATCH.y0, K + 0.06)], [p(h0, HATCH.y1, K + 0.06), p(h1, HATCH.y1, K + 0.06)], [p(h0, HATCH.y0, K + 0.06), p(h0, HATCH.y1, K + 0.06)], [p(h1, HATCH.y0, K + 0.06), p(h1, HATCH.y1, K + 0.06)]]) S.beam(a, b, 0.035, CREAM, M.SHOW);
    // Straw on the floor, a cup for the grain with a spout over it, and a nest in the corner.
    quad(p(-W, Y0 + 0.004, F), p(W, Y0 + 0.004, F), p(W, Y0 + 0.004, K), p(-W, Y0 + 0.004, K), STRAW, M.FABRIC);
    S.tube([p(0.52, Y1, 0.02), p(0.52, Y1 - 0.09, 0.02), p(0.50, Y1 - 0.15, 0.06)], [0.018, 0.018, 0.022], 7, BRASS, M.GLOSS, false);
    for (let i = 0; i < 13; i++) { const a = i * 0.483, b = a + 0.9, r = 0.105 + 0.012 * Math.sin(i * 3.7), y1 = Y0 + 0.02 + 0.018 * (i % 3); S.beam(p(0.70 + Math.cos(a) * r, y1, 0.12 + Math.sin(a) * r), p(0.70 + Math.cos(b) * r, y1 + 0.012, 0.12 + Math.sin(b) * r), 0.022, i % 2 ? 0xc7a552 : 0xe0c67c); }
    // Brass between the lamps and around the glass.
    const g0 = lampAt(6), g1 = lampAt(2), d = LAMPS.step / 2, x = F - 0.012, mull = g1[0] + d + 0.02;
    for (let i = 0; i <= 3; i++) { const v = g0[1] - d + i * LAMPS.step, u = g0[0] - d + i * LAMPS.step; S.beam(p(g0[0] - d, v, x), p(g1[0] + d, v, x), 0.016, BRASS, M.GLOSS); S.beam(p(u, g0[1] - d, x), p(u, g1[1] + d, x), 0.016, BRASS, M.GLOSS); }
    S.beam(p(mull, Y0, x), p(mull, Y1, x), 0.03, BRASS, M.GLOSS); for (const v of [Y0 + 0.012, Y1 - 0.012]) S.beam(p(-W + 0.06, v, x), p(W - 0.06, v, x), 0.03, BRASS, M.GLOSS);
    // The head board stands on the roof, slightly proud of it, with a back of planks and a hen of wood on top.
    box(0, (Y1 + HEAD.y1) / 2 + 0.02, HEAD.x - 0.04, 2 * HEAD.w, HEAD.y1 - Y1 - 0.04, 0.06, DEEP, M.SHOW); for (const u of [-0.7, 0.7]) S.beam(p(u, Y1 + 0.05, K + 0.1), p(u, 2.35, HEAD.x - 0.08), 0.05, CREAM, M.SHOW);
    box(0, (STRIP.y0 + STRIP.y1) / 2, HEAD.x + 0.03, 2 * STRIP.w + 0.05, STRIP.y1 - STRIP.y0 + 0.03, 0.1, NIGHT, M.SHOW);
    const hen: [number, number][] = [[-0.30, 0.42], [-0.24, 0.40], [-0.17, 0.27], [-0.02, 0.23], [0.10, 0.28], [0.15, 0.40], [0.18, 0.47], [0.23, 0.49], [0.27, 0.46], [0.32, 0.425], [0.27, 0.415], [0.27, 0.36], [0.24, 0.22], [0.16, 0.09], [0.05, 0.04], [0.04, 0], [-0.04, 0], [-0.05, 0.04], [-0.17, 0.10], [-0.25, 0.22]];
    const poly = (o: [number, number][], x1: number, c: number, flip: boolean) => { for (const t of THREE.ShapeUtils.triangulateShape(o.map(([a, b]) => new THREE.Vector2(a, b)), [])) { const [a, b, e] = t.map((i) => p(o[i][0], HEAD.y1 + o[i][1] * 1.05, x1)); const ccw = (o[t[1]][0] - o[t[0]][0]) * (o[t[2]][1] - o[t[0]][1]) - (o[t[1]][1] - o[t[0]][1]) * (o[t[2]][0] - o[t[0]][0]) > 0; if (ccw !== flip) S.quad(a, b, e, e, c, M.SHOW); else S.quad(a, e, b, b, c, M.SHOW); } };
    poly(hen, HEAD.x - 0.01, 0xf7f2e6, false); poly(hen, HEAD.x - 0.05, 0xf7f2e6, true); hen.forEach((a, i) => { const b = hen[(i + 1) % hen.length]; T.quad(p(a[0], HEAD.y1 + a[1] * 1.05, HEAD.x - 0.01), p(a[0], HEAD.y1 + a[1] * 1.05, HEAD.x - 0.05), p(b[0], HEAD.y1 + b[1] * 1.05, HEAD.x - 0.05), p(b[0], HEAD.y1 + b[1] * 1.05, HEAD.x - 0.01), DEEP, M.SHOW, true); });
    for (const [o, c] of [[[[0.17, 0.47], [0.185, 0.52], [0.205, 0.49], [0.22, 0.535], [0.24, 0.495], [0.26, 0.515], [0.265, 0.465]], RED], [[[0.25, 0.41], [0.275, 0.41], [0.268, 0.36], [0.255, 0.36]], RED], [[[0.27, 0.46], [0.325, 0.428], [0.27, 0.418]], 0xe3a83a], [[[-0.30, 0.42], [-0.24, 0.40], [-0.19, 0.31], [-0.25, 0.30]], NIGHT]] as [[number, number][], number][]) { poly(o, HEAD.x - 0.004, c, false); poly(o, HEAD.x - 0.056, c, true); }
    S.ball(HEAD.x - 0.004, HEAD.y1 + 0.473 * 1.05, -0.235, 0.006, 0.009, 0.009, 6, 0x14100e); S.ball(HEAD.x - 0.056, HEAD.y1 + 0.473 * 1.05, -0.235, 0.006, 0.009, 0.009, 6, 0x14100e);
    // Five tin pipes on the left side, the organ behind them.
    for (let i = 0; i < 5; i++) { const x1 = 0.24 - i * 0.12, h = 0.66 - i * 0.075; S.cyl(x1, W + 0.055, Y0 + 0.02, Y0 + 0.02 + h, 0.034, 0.034, 9, BRASS, M.GLOSS); S.box(x1, Y0 + 0.14, W + 0.09, 0.034, 0.02, 0.006, NIGHT); } S.box(0, Y0 - 0.1, W + 0.05, 0.62, 0.24, 0.12, DEEP, M.SHOW);

    // What is painted on it.
    const face = art.paint(620, 380, (c, w, h) => {
      c.fillStyle = '#f5ebd2'; c.fillRect(-3, -3, w + 6, h + 6); c.strokeStyle = '#c2382b'; c.lineWidth = 16; c.strokeRect(12, 12, w - 24, h - 24); c.lineWidth = 3; c.strokeRect(30, 30, w - 60, h - 60);
      c.save(); c.globalAlpha = 0.3; words(c, 'RUTH', w * 0.262, h * 0.335 + 5, w * 0.38, h * 0.36, '#6b2a18', 900); c.restore(); words(c, 'RUTH', w * 0.255, h * 0.335, w * 0.38, h * 0.36, '#c2382b', 900); words(c, 'VISITORS', w * 0.25, h * 0.64, w * 0.34, h * 0.17, '#2d5a70', 800);
      words(c, 'Draws are not counted. She was asked.', w / 2, h * 0.845, w * 0.8, h * 0.072, '#6b5a44', 700, "'Overpass', Arial, sans-serif");
    }), quadOn = (a: ReturnType<Prints['paint']>, u0: number, v0: number, u1: number, v1: number, x1: number) => art.quad(a, p(u0, v0, x1), p(u1, v0, x1), p(u1, v1, x1), p(u0, v1, x1));
    quadOn(face, -HEAD.w + 0.02, HEAD.y0, HEAD.w - 0.02, HEAD.y1 - 0.01, HEAD.x);
    const chest = art.paint(620, 300, (c, w, h) => {
      c.fillStyle = '#c2382b'; c.fillRect(-3, -3, w + 6, h + 6); c.fillStyle = '#f3e8cd'; for (let i = 0; i < 13; i += 2) { c.beginPath(); const a = (i / 13) * Math.PI, b = ((i + 1) / 13) * Math.PI, r = w; c.moveTo(w / 2, h * 1.02); c.lineTo(w / 2 - Math.cos(a) * r, h * 1.02 - Math.sin(a) * r); c.lineTo(w / 2 - Math.cos(b) * r, h * 1.02 - Math.sin(b) * r); c.fill(); }
      c.fillStyle = '#8f2620'; c.beginPath(); c.roundRect(w * 0.1, h * 0.2, w * 0.8, h * 0.6, 20); c.fill(); c.strokeStyle = '#e9c777'; c.lineWidth = 5; c.stroke();
      words(c, 'TIC-TAC-TOE', w / 2, h * 0.41, w * 0.68, h * 0.27, '#f8e9c0', 900); words(c, 'She goes first. She always goes first.', w / 2, h * 0.65, w * 0.7, h * 0.10, '#f3d9a6', 700, "'Overpass', Arial, sans-serif");
    }); quadOn(chest, -W + 0.05, 0.32, W - 0.05, Y0 - 0.11, F + 0.006);
    const rose = art.paint(120, 170, (c, w, h) => { c.fillStyle = '#b98a58'; c.fillRect(-3, -3, w + 6, h + 6); c.fillStyle = '#2f5fa8'; c.beginPath(); c.moveTo(w * 0.35, h * 0.4); c.lineTo(w * 0.22, h * 0.97); c.lineTo(w * 0.42, h * 0.86); c.lineTo(w * 0.5, h * 0.5); c.lineTo(w * 0.58, h * 0.86); c.lineTo(w * 0.78, h * 0.97); c.lineTo(w * 0.65, h * 0.4); c.fill(); for (let i = 0; i < 16; i++) { const a = i * 0.3927; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * 0.27, h * 0.34 + Math.sin(a) * w * 0.27, w * 0.11, 0, 7); c.fill(); } c.fillStyle = '#f7f1dd'; c.beginPath(); c.arc(w / 2, h * 0.34, w * 0.25, 0, 7); c.fill(); words(c, '1ST', w / 2, h * 0.345, w * 0.4, h * 0.17, '#2f5fa8', 900); });
    quadOn(rose, 0.755, Y0 + 0.34, 0.875, Y0 + 0.51, K + 0.056);

    // Bulbs round the head board.
    const round: P3[] = [], n = 13; for (let i = 0; i < n; i++) round.push(p(-HEAD.w + 0.06 + (i * (2 * HEAD.w - 0.12)) / (n - 1), HEAD.y1 + 0.005, HEAD.x + 0.02)); for (let i = 1; i < 5; i++) round.push(p(HEAD.w + 0.005, HEAD.y1 - i * 0.125, HEAD.x + 0.02)); for (let i = 4; i > 0; i--) round.push(p(-HEAD.w - 0.005, HEAD.y1 - i * 0.125, HEAD.x + 0.02));
    const on = [new Shape(), new Shape()]; round.forEach((q, i) => { S.ball(q[0], q[1], q[2], 0.024, 0.024, 0.024, 6, 0xb9a67a, M.GLOSS); on[i % 2].ball(q[0], q[1], q[2], 0.03, 0.03, 0.03, 6, 0xffdf9a, M.LIT); });
    const shine = (q: Shape) => { const m = solid(q); m.castShadow = false; return m; }; this.bulbs = [shine(on[0]), shine(on[1])];

    const canvas = (w: number, h: number) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return new THREE.CanvasTexture(e); }, plate = (t: THREE.Texture, u0: number, v0: number, u1: number, v1: number, x1: number, m: THREE.Material) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([p(u0, v0, x1), p(u1, v0, x1), p(u1, v1, x1), p(u0, v1, x1)].flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); t.colorSpace = THREE.SRGBColorSpace; if (m !== PANE) m.userData.own = true; return new THREE.Mesh(g, m); };
    this.lamps = canvas(384, 384); this.strip = canvas(COLS * 8, ROWS * 8 + 8); this.numbers = canvas(512, 220); this.note = canvas(384, 384);
    const L = plate(this.lamps, g0[0] - d, g0[1] - d, g1[0] + d, g1[1] + d, F - 0.02, new THREE.MeshBasicMaterial({ map: this.lamps, transparent: true, depthWrite: false })); L.renderOrder = 2;
    const U = plate(this.strip, -STRIP.w, STRIP.y0, STRIP.w, STRIP.y1, STRIP.x, new THREE.MeshBasicMaterial({ map: this.strip })), N = plate(this.numbers, -0.005, HEAD.y0 + 0.155, HEAD.w - 0.13, HEAD.y1 - 0.075, HEAD.x + 0.006, decalMaterial(this.numbers, 1));
    this.blind = plate(this.note, -W + 0.06, Y0 + 0.02, mull - 0.02, Y1 - 0.02, F + 0.006, decalMaterial(this.note, 0.35));
    const glass = plate(this.lamps, -W + 0.07, Y0 + 0.01, W - 0.07, Y1 - 0.01, F - 0.004, PANE); glass.renderOrder = 4;
    const R = new Shape(), rs = LAMPS.size / 2 + 0.012; for (const [a, b] of [[[-rs, -rs], [rs, -rs]], [[rs, -rs], [rs, rs]], [[rs, rs], [-rs, rs]], [[-rs, rs], [-rs, -rs]]]) R.beam(p(a[0], a[1], 0), p(b[0], b[1], 0), 0.017, 0xffd76a, M.LIT); this.ring = solid(R); this.ring.castShadow = false; this.ring.visible = false;
    const E = new Shape(); E.ball(0, 0.026, 0, 0.026, 0.026, 0.021, 12, 0xf6e8d2, M.GLOSS); this.egg = solid(E); this.egg.position.set(...(NEST as [number, number, number])); this.egg.rotation.y = 0.5; this.egg.visible = false;
    const Q = new Shape(); Q.ball(0, 0, 0, 0.009, 0.012, 0.009, 6, 0xf0c33c); this.grain = solid(Q); this.grain.castShadow = false; this.grain.visible = false;
    const H = new Shape(); H.cyl(-0.12, -0.12, Y1 - 0.10, Y1 - 0.02, 0.085, 0.03, 12, 0x8f2620, M.GLOSS, false); S.cyl(-0.12, -0.12, Y1 - 0.10, Y1 - 0.02, 0.09, 0.035, 12, 0x3c3a38, M.GLOSS, false); H.ball(-0.12, Y1 - 0.085, -0.12, 0.045, 0.04, 0.045, 9, 0xff7a3c, M.LIT); this.heat = solid(H); this.heat.castShadow = false;

    // Nobody walks through it.
    B.block([[K, -W], [F + 0.05, -W], [F + 0.05, W + 0.1], [K, W + 0.1]], -0.6, 2.5);
    const shone = <T extends THREE.Mesh>(m: T) => { const q = m.material as THREE.Material, f = q.onBeforeCompile.bind(q); q.onBeforeCompile = (e, r) => { f(e, r); e.uniforms.uLit = this.shine; }; return m; }; shone(N); const print = shone(art.mesh(1)); // it stands with its face to the north, and lamps shine on what it says print.castShadow = false;
    this.root = B.group(print, ...this.bulbs, U, N, L, this.blind, glass, this.ring, this.egg, this.grain, this.heat);
    this.board('.........', null, false); this.say(last); this.count(0, 0);
  }

  /** The nine lamps. `line` are three of them, dark for a moment while they blink. */
  board(b: Board, line: readonly number[] | null, dim: boolean) {
    const k = `${b}${line ?? ''}${dim}`; if (k === this.shown) return; this.shown = k;
    const c = (this.lamps.image as HTMLCanvasElement).getContext('2d')!, S = 128; c.clearRect(0, 0, 384, 384);
    for (let i = 0; i < 9; i++) {
      const x = (i % 3) * S, y = Math.floor(i / 3) * S, v = b[i], off = dim && !!line?.includes(i), m = (S - (S * LAMPS.size) / LAMPS.step) / 2, on = v !== '.' && !off;
      const g = c.createRadialGradient(x + S / 2, y + S / 2, 4, x + S / 2, y + S / 2, S * 0.62), t = v === 'X' ? ['#fff0c0', '#ff8a3a', '#b8301c'] : ['#e9fff6', '#55c6b8', '#176a78']; if (on) { g.addColorStop(0, t[0]); g.addColorStop(0.45, t[1]); g.addColorStop(1, t[2]); } else { g.addColorStop(0, 'rgba(52,46,54,0.30)'); g.addColorStop(1, 'rgba(38,32,40,0.58)'); }
      c.fillStyle = g; c.beginPath(); c.roundRect(x + m, y + m, S - 2 * m, S - 2 * m, 14); c.fill();
      if (!on) { c.strokeStyle = 'rgba(255,250,235,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + m + 12, y + m + 8); c.lineTo(x + S - m - 34, y + m + 8); c.stroke(); }
      if (v === '.') continue;
      c.lineCap = 'round'; for (const [w, h] of [[24, off ? 'rgba(80,60,50,0.55)' : v === 'X' ? '#7c1710' : '#0c4450'], [13, off ? 'rgba(160,140,120,0.7)' : '#fffdf2']] as const) { c.lineWidth = w; c.strokeStyle = h; c.beginPath(); const e = 36; if (v === 'X') { c.moveTo(x + e, y + e); c.lineTo(x + S - e, y + S - e); c.moveTo(x + S - e, y + e); c.lineTo(x + e, y + S - e); } else c.arc(x + S / 2, y + S / 2, 29, 0, 7); c.stroke(); }
    }
    this.lamps.needsUpdate = true;
  }

  /** Bulbs say something, or nothing. */
  say(text: string) {
    if (text === this.said) return; this.said = text;
    const c = (this.strip.image as HTMLCanvasElement).getContext('2d')!, on = lit(text); c.fillStyle = '#1b1614'; c.fillRect(0, 0, COLS * 8, ROWS * 8 + 8);
    for (let i = 0; i < on.length; i++) { const x = (i % COLS) * 8 + 4, y = Math.floor(i / COLS) * 8 + 8; if (on[i] && !DEAD[i]) { c.fillStyle = 'rgba(255,170,60,0.35)'; c.beginPath(); c.arc(x, y, 4.4, 0, 7); c.fill(); c.fillStyle = '#ffe9a8'; } else c.fillStyle = on[i] ? '#4a3a2e' : '#352b27'; c.beginPath(); c.arc(x, y, on[i] && !DEAD[i] ? 3.1 : 2.4, 0, 7); c.fill(); }
    this.strip.needsUpdate = true;
  }

  /** Both numbers. A fraction is a wheel on its way to the next one. */
  count(hers: number, theirs: number) {
    const k = `${hers.toFixed(2)} ${theirs.toFixed(2)}`; if (k === this.read) return; this.read = k;
    const c = (this.numbers.image as HTMLCanvasElement).getContext('2d')!; c.clearRect(0, 0, 512, 220); c.fillStyle = '#f5ebd2'; c.fillRect(0, 0, 512, 220);
    const row = (v: number, y: number, h: number, min: number, x0: number) => {
      const n = Math.max(min, String(Math.floor(v + 1e-6)).length), w = h * 0.66; let x = x0;
      for (let i = n - 1; i >= 0; i--) {
        const u = 10 ** i, q = Math.floor(v / u + 1e-6), f = v - Math.floor(v + 1e-6), turns = i === 0 || Math.floor(v + 1e-6) % u === u - 1, r = f > 0.004 && turns ? f : 0, d = q % 10;
        c.save(); c.beginPath(); c.roundRect(x, y, w, h, 6); c.clip(); c.fillStyle = '#221c1a'; c.fillRect(x, y, w, h);
        for (const [e, o] of [[d, 0], [(d + 1) % 10, 1]]) { c.fillStyle = '#fbf3dc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.92}px ${DISPLAY}`; c.fillText(String(e), x + w / 2, y + h * (0.54 + o - r)); }
        const s = c.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(0,0,0,0.6)'); s.addColorStop(0.25, 'rgba(0,0,0,0)'); s.addColorStop(0.75, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = s; c.fillRect(x, y, w, h); c.restore();
        x += w + 5; if (i && i % 3 === 0) { c.fillStyle = '#6b2a18'; c.font = `900 ${h}px ${DISPLAY}`; c.textAlign = 'center'; c.fillText(',', x + 6, y + h * 0.62); x += 20; }
      }
    };
    row(hers, 4, 116, 5, 6); row(theirs, 136, 80, 1, 6); this.numbers.needsUpdate = true;
  }

  /** What hangs in the glass when she is not at work. */
  hang(text: [string, string]) {
    const c = (this.note.image as HTMLCanvasElement).getContext('2d')!, w = 384, h = 384; c.fillStyle = '#ece0c2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,90,50,0.10)'; for (let i = 0; i < 24; i++) c.fillRect(0, i * 16, w, 7); c.strokeStyle = '#8f2620'; c.lineWidth = 8; c.strokeRect(20, 20, w - 40, h - 40);
    words(c, text[0].split('|')[0], w / 2, h * 0.26, w * 0.80, h * 0.24, '#8f2620', 900); words(c, text[0].split('|')[1], w / 2, h * 0.49, w * 0.80, h * 0.24, '#8f2620', 900); text[1].split('|').forEach((s, i, l) => words(c, s, w / 2, h * (0.73 + (i - (l.length - 1) / 2) * 0.115), w * 0.80, h * 0.105, '#4a3a2c', 700, "'Overpass', Arial, sans-serif")); this.note.needsUpdate = true;
  }

  /** Which half of the bulbs is on: 0, 1, both (2) or none (-1). */
  blink(n: number) { this.bulbs[0].visible = n === 0 || n === 2; this.bulbs[1].visible = n === 1 || n === 2; }
  /** Put the brass frame around a lamp. */
  mark(i: number | null, k = 0) { this.ring.visible = i !== null; if (i === null) return; const [u, y] = lampAt(i); this.ring.position.set(F + 0.004, y, -u); const s = 1 + 0.03 * Math.sin(k * 6); this.ring.scale.set(1, s, s); }
  dispose() { for (const t of [this.lamps, this.strip, this.numbers, this.note]) t.dispose(); }
}
