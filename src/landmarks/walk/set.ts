/** What he needs that Southport did not have: a sign to sit on, a blue square, a bar with a dead letter, daisies on a window, and two doors in the lobby of the Music Box. */
import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { Shape } from '../../world/build/shape';
import { BACK, builder } from '../musicbox/plan';
import { Face, type P3, Prints, words } from '../shows/kit';
import { AT, Base, wall } from './route';

export const SET = { /** Is his daisy still on the window? */ daisy: true, /** 0 to 1: something orange behind the porthole. */ bar: 0, /** Her plate is empty, and there is a note. */ out: false };

/** Letters of glass tube. Points go right and up, a letter is 0.8 wide and 1.4 high. */
const TUBES: Record<'B' | 'A' | 'R', [number, number][][]> = {
  B: [[[0, 0], [0, 1.4], [0.45, 1.4], [0.66, 1.3], [0.72, 1.08], [0.64, 0.86], [0.45, 0.76], [0, 0.76]], [[0.45, 0.76], [0.7, 0.64], [0.79, 0.38], [0.7, 0.12], [0.45, 0], [0, 0]]],
  A: [[[0, 0], [0.4, 1.4], [0.8, 0]], [[0.16, 0.5], [0.64, 0.5]]],
  R: [[[0, 0], [0, 1.4], [0.45, 1.4], [0.68, 1.29], [0.75, 1.04], [0.68, 0.8], [0.45, 0.7], [0, 0.7]], [[0.4, 0.7], [0.78, 0]]],
};

/** `F` runs south along the front, the way one reads it, from S = `S0`. */
const front = (S: Shape, S0: number, y: number, out = 0) => new Face(S, wall(S0) - out, y, -S0, 0, 1);
/** The street part. */
export function streetSet(g: Game, base: Base): Built {
  const D = new Shape(), art = new Prints(512, 512), root = new THREE.Group(); D.at(0, 0, 0);
  // NO PARKING, on the pier between two shops. Its upper edge is the seat.
  {
    const y = base.at(AT.sign), F = front(D, AT.sign + 0.36, y); F.bar(0, 0.12, 0.72, 0.94, 0, 0.05, 0x8d9496);
    art.on(F, art.paint(180, 205, (c, w, h) => { c.fillStyle = '#f4f3ee'; c.fillRect(-4, -4, w + 8, h + 8); c.strokeStyle = '#b3262c'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); words(c, 'NO', w / 2, h * 0.24, w * 0.4, h * 0.24, '#b3262c', 900); words(c, 'PARKING', w / 2, h * 0.47, w * 0.78, h * 0.2, '#b3262c', 900); words(c, 'ANY TIME', w / 2, h * 0.67, w * 0.6, h * 0.12, '#b3262c', 800); words(c, 'SITTING IS FINE', w / 2, h * 0.84, w * 0.72, h * 0.08, '#6d6a66', 700); }), 0.015, 0.135, 0.705, 0.925, 0.053);
  }
  // The blue square, painted on the lot. Somebody sits in it, white, drawn by the tale.
  {
    const [X, Z] = AT.blue, n = 6, H = 1.45, P = (i: number, j: number, k: number): P3 => { const x = X + 0.75 - H + (2 * H * i) / n, z = Z - H + (2 * H * j) / n; return [x, g.world.surface(x, z).y + k, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D.quad(P(i, j + 1, 0.022), P(i + 1, j + 1, 0.022), P(i + 1, j, 0.022), P(i, j, 0.022), i === 0 || j === 0 || i === n - 1 || j === n - 1 ? 0x2a62a8 : 0x1f56a0);
  }
  // BAR. The A has been dead for years.
  {
    const y = base.at(AT.R), wide = AT.ledge[1] - AT.ledge[0], F = front(D, AT.ledge[1], y); F.bar(0, AT.high - 0.1, wide, AT.high, 0, 0.24, 0x8c8578, M.STONE); F.bar(0.06, AT.high - 0.17, wide - 0.06, AT.high - 0.1, 0, 0.17, 0x7a7368, M.STONE); for (const u of [0.35, wide - 0.35]) F.bar(u - 0.06, AT.high - 0.42, u + 0.06, AT.high - 0.17, 0, 0.13, 0x4d4b47);
    F.bar(-0.02, AT.high + 0.02, wide + 0.02, AT.high + 1.86, 0, 0.03, 0x23201f); // a black board behind the tubes
    for (const l of ['B', 'A', 'R'] as const) { const u0 = AT.ledge[1] - AT[l] - 0.4, on = l !== 'A'; for (const line of TUBES[l]) { const p = line.map(([u, v]) => F.p(u0 + u, AT.high + 0.14 + v, 0.065)); D.tube(p, p.map(() => (on ? 0.04 : 0.032)), 6, on ? 0xff3b2a : 0x56575b, on ? M.SIGN : M.GLOSS); } }
    // The door: down one step, dark green, a round window. What is behind it is `SET.bar`.
    const E = front(D, AT.door + 0.52, y - 0.12); E.bar(0, 0, 1.04, 2.24, 0, 0.05, 0x1d1b1a); E.bar(0.07, 0.04, 0.97, 2.17, 0.05, 0.075, 0x1f4a38); E.bar(0.15, 0.14, 0.89, 0.86, 0.075, 0.09, 0x255641); E.bar(0.86, 1.0, 0.91, 1.22, 0.075, 0.14, 0xc9a04a, M.METAL); E.ring(0.52, 1.55, 0.225, 0.285, 0.075, 0.1, 0xc9a04a, M.METAL, 0, 1, 20);
    art.on(E, art.paint(200, 52, (c, w, h) => { c.fillStyle = '#1f4a38'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'HANDS WELCOME', w / 2, h / 2, w * 0.86, h * 0.5, '#e6d9b4', 800); }), 0.2, 1.98, 0.84, 2.12, 0.079);
  }
  // Daisies on the window of the flower shop, all but his.
  const his = new Shape(), y = base.at(AT.daisy);
  const flower = (S: Shape, at: number, lean: number, high: number) => {
    const F = front(S, at, y, 0.05), c = (r: number, a: number, d: number, sq = 1) => F.p(-lean + Math.cos(a) * r, high + Math.sin(a) * r * sq, d), ring = (r: number, d: number, h: number, m: number, n = 12) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; S.quad(c(0, 0, d), c(r, a, d), c(r, b, d), c(r, b, d), h, m, true); } };
    S.tube([F.p(0, 0.6, 0), F.p(-lean * 0.4, 0.6 + (high - 0.6) * 0.6, 0), F.p(-lean, high, 0)], [0.017, 0.016, 0.013], 4, 0x2f6b34); const leaf = (e: number, v: number) => S.quad(F.p(-lean * 0.3, v, 0.004), F.p(e * 0.09, v + 0.05, 0.004), F.p(e * 0.15, v + 0.13, 0.004), F.p(e * 0.05, v + 0.09, 0.004), 0x3a7d3e, 0, true); leaf(1, 0.66); leaf(-1, 0.72);
    ring(0.132, 0.004, 0x2f5a34, 0, 14); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; S.quad(c(0.02, a, 0.01), c(0.1, a - 0.27, 0.01), c(0.122, a, 0.01), c(0.1, a + 0.27, 0.01), 0xffffff, M.SIGN, true); } ring(0.042, 0.016, 0xf09a1a, M.SIGN, 10); // on a green ground, or white is lost before the light of the shop
  };
  for (let i = -5; i <= 4; i++) if (i) flower(D, AT.daisy + i * 0.37, 0.03 * ((i * 7) % 3), 0.98 + 0.06 * ((i * 5 + 10) % 4)); flower(his, AT.daisy, 0.02, 1.02);
  const daisy = solid(his, true), glow = new THREE.Mesh(new THREE.CircleGeometry(0.23, 24).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0c0a09, toneMapped: false })); glow.material.userData.own = true; { const F = front(D, AT.door + 0.52, base.at(AT.R) - 0.12), p = F.p(0.52, 1.55, 0.082); glow.position.set(p[0], p[1], p[2]); }
  root.add(solid(D), art.mesh(0.12), daisy, glow);
  const cold = new THREE.Color(0x0c0a09), hot = new THREE.Color(0xff7a1e); let t = 0;
  return { root, update: (dt) => { t += dt; daisy.visible = SET.daisy; glow.material.color.copy(cold).lerp(hot, SET.bar * (0.72 + 0.16 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 5.1))); } };
}

/** The two doors at the top of the lobby. */
export function doorSet(): Built {
  const B: Builder = builder(), S = B.draw, F = new Face(S, 0, BACK, AT.panel, 1, 0), art = new Prints(420, 330);
  for (const [x, blue] of [[AT.him, 0x1f56a0], [AT.her, 0x1f56a0]] as const) {
    F.bar(x - 0.45, 0, x + 0.45, 2.22, 0, 0.06, 0xd6a441, M.GLOSS); F.bar(x - 0.4, 0.02, x + 0.4, 2.16, 0.06, 0.075, 0x4a2a1a); // frame, leaf
    F.bar(x - 0.37, 0.1, x + 0.37, 1.98, 0.075, 0.088, 0xd6a441, M.GLOSS); F.bar(x - 0.35, 0.12, x + 0.35, 1.96, 0.088, 0.094, blue); // a plate of enamel, as large as life
{ const u = x < 15.4 ? x - 0.415 : x + 0.415; F.bar(u - 0.018, 1.0, u + 0.018, 1.2, 0.06, 0.13, 0xd6a441, M.GLOSS); } // handles, on the outer sides
  }
  const root = B.group();
  const N = new Face(S, 0, BACK, AT.panel, 1, 0); art.on(N, art.paint(400, 300, (c, w, h) => { c.fillStyle = '#fbf4e0'; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#23395d'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, y, k] of [['Ladies:', 0.24, 0.19], ['she is out.', 0.47, 0.19], ['Same door.', 0.7, 0.19]] as const) { c.font = `italic 600 ${h * k}px Georgia, serif`; c.fillText(t, w / 2, h * y); } c.font = `italic 600 ${h * 0.1}px Georgia, serif`; c.fillText('Dot', w * 0.8, h * 0.89); }), AT.her - 0.27, 1.1, AT.her + 0.27, 1.505, 0.1);
  const paper = art.mesh(0.3); root.add(paper);
  return { root, update: () => { paper.visible = SET.out; } };
}

/** The tee: the two of them, as in every lamp since. */
export function shirt(c: CanvasRenderingContext2D, w: number, h: number) {
  const k = w * 0.4, man = (X: number, s: 1 | -1, skirt: boolean) => {
    const L = (ax: number, ay: number, bx: number, by: number, r: number) => { c.lineWidth = r * 2 * k; c.beginPath(); c.moveTo(X + ax * k * s, h * 0.52 - ay * k); c.lineTo(X + bx * k * s, h * 0.52 - by * k); c.stroke(); };
    c.beginPath(); c.arc(X + 0.015 * k * s, h * 0.52 - 0.36 * k, 0.085 * k, 0, 7); c.fill(); L(0, 0.175, -0.01, -0.03, 0.075); L(-0.02, 0.2, -0.17, 0.06, 0.034); L(0, -0.05, 0.095, -0.21, 0.046); L(0.095, -0.21, 0.13, -0.4, 0.038); L(0.13, -0.41, 0.2, -0.4, 0.03); L(-0.01, -0.05, -0.07, -0.22, 0.046); L(-0.07, -0.22, -0.2, -0.38, 0.038); L(-0.2, -0.39, -0.15, -0.42, 0.03);
    if (skirt) { c.lineWidth = 0.05 * k; c.beginPath(); c.moveTo(X - 0.05 * k, h * 0.52 - 0.1 * k); c.lineTo(X - 0.15 * k, h * 0.52 + 0.17 * k); c.lineTo(X + 0.16 * k, h * 0.52 + 0.17 * k); c.lineTo(X + 0.05 * k, h * 0.52 - 0.1 * k); c.closePath(); c.fill(); c.stroke(); }
  };
  c.strokeStyle = c.fillStyle = '#f2f6f8'; c.lineCap = c.lineJoin = 'round'; man(w * 0.38, 1, false); man(w * 0.63, 1, true); c.lineWidth = 0.062 * k; c.beginPath(); c.moveTo(w * 0.4, h * 0.52 - 0.17 * k); c.lineTo(w * 0.505, h * 0.52 - 0.02 * k); c.lineTo(w * 0.61, h * 0.52 - 0.17 * k); c.stroke();
}

