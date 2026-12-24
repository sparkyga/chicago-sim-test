import { M } from '../../../game/art';
import type { Builder } from '../../../game/builder';
import type { Shape } from '../../../world/build/shape';
import { plain } from '../look';
import { dice, Face, facing, type P3, type Prints, tone, words } from '../../shows/kit';
import type { Shades } from './light';
import { ball, CREAM, GREEN } from './outside';
import { bench, CREAMY, DADO, DARKGREEN, dial, lining, STEEL, TIMBER, WOOD } from './parts';
import { DOOR, IN, LOBBY, PASS, VIEW } from './plan';

type C2 = CanvasRenderingContext2D;
const { x0, x1, z0, z1, h: TOP } = LOBBY;
/** Things one can walk up to: the bell on the counter, the sheet on the wall, the machine. And the small clock. */
export const BELL: P3 = [13.12, 1.07, -28.05], SHEET: P3 = [16.03, 1.6, z1], MACHINE: P3 = [16.95, 1, z0 + 0.8], SMALL = { x: x0 + 0.07, y: 2.32, z: -26.35, r: 0.27 }, SEAT = { x: 14.75, z: -30.55, dx: 0, dz: 1 };
const COUNTER = { x0: 12.75, x1: 13.4, z0: -28.5 };

/** The room behind the door: a counter with nobody at it, a bench, a machine with drinks, and a window onto the first court. */
export function* lobby(B: Builder, S: Shape, T: Shape, G: Shape, art: Prints, dark: Shades): Generator<void> {
  const r = dice(17), bands: [number, number, number][] = [[1.02, WOOD, M.BOARDS], [99, CREAMY, 0]], flat = () => TOP;
  // Floor of checkered tiles up to the sill, a mat, and the ceiling.
  const nx = 6, nz = 4;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + ((x1 - x0) * i) / nx, b = x0 + ((x1 - x0) * (i + 1)) / nx, c = z0 + ((z1 - z0) * j) / nz, d = z0 + ((z1 - z0) * (j + 1)) / nz; S.quad([a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c], 0xddd3bc, M.CHECKER); facing(S, [a, TOP, c], [b, TOP, c], [b, TOP, d], [a, TOP, d], [0, -1, 0], 0xece5d3); }
  B.floors.quad(B.world(x0 - 0.1, 0, z0 - 0.1), B.world(x1 + 0.42, 0, z0 - 0.1), B.world(x1 + 0.42, 0, z1 + 0.3), B.world(x0 - 0.1, 0, z1 + 0.3), 0.2);
  S.box(17.85, 0.008, DOOR.z, 1.3, 0.016, 1.9, 0x2c3230, M.FABRIC, 'b'); S.box(17.85, 0.012, DOOR.z, 1.18, 0.016, 1.78, 0x4b5551, M.FABRIC, 'b');
  // Walls, seen from inside: west, north, toward the street, toward the courts.
  const w = new Face(S, x0, 0, z1, 0, -1), n = new Face(S, x0, 0, z0, 1, 0), e = new Face(S, x1, 0, z0, 0, 1), s = new Face(S, x1, 0, z1, -1, 0), D = z1 - z0, W = x1 - x0;
  lining(w, D, flat, [], bands, 1.3); lining(n, W, flat, [], bands, 1.3);
  const street = [{ u0: -30.55 - z0, u1: -29.35 - z0, v0: 0.62, v1: DOOR.h }, { u0: DOOR.z - DOOR.half - z0, u1: DOOR.z + DOOR.half - z0, v0: 0, v1: DOOR.h }, { u0: -26.5 - z0, u1: -25.98 - z0, v0: 0.62, v1: DOOR.h }], court = [{ u0: x1 - PASS.x1, u1: x1 - PASS.x0, v0: 0, v1: PASS.h }, { u0: x1 - VIEW.x1, u1: x1 - VIEW.x0, v0: VIEW.y0, v1: VIEW.y1 }];
  lining(e, D, flat, street, bands, 1.3); lining(s, W, flat, court, bands, 1.3);
  for (const [F, H, deep] of [[e, street, 0.14], [s, court, 0]] as const) for (const o of H) {
    const t = 0.085, q = (a: number, b: number, c: number, d: number) => F.bar(a, b, c, d, -deep, 0.035, TIMBER);
    q(o.u0 - t, Math.max(0, o.v0 - t), o.u0, o.v1 + t); q(o.u1, Math.max(0, o.v0 - t), o.u1 + t, o.v1 + t); q(o.u0, o.v1, o.u1, o.v1 + t); if (o.v0) q(o.u0, o.v0 - t, o.u1, o.v0);
  }
  for (const [F, L, H] of [[w, D, []], [n, W, []], [e, D, street], [s, W, court]] as const) { let at = 0; for (const o of [...H, { u0: L, u1: L, v0: 0, v1: 0 }]) { if (o.v0 < 1) { if (o.u0 - at > 0.1) { F.bar(at, 1.02, o.u0 - 0.085, 1.09, 0, 0.03, TIMBER); F.bar(at, 0, o.u0 - 0.085, 0.12, 0, 0.02, DARKGREEN); } at = o.u1 + 0.085; } } F.bar(0, TOP - 0.09, L, TOP, 0, 0.05, TIMBER); }
  // Panes: the windows to the street and the one to the courts. Each lies well inside one box of light, not on the border of two.
  for (const o of street) if (o.v0) new Face(G, x1 + 0.09, 0, z0, 0, 1).rect(o.u0, o.v0, o.u1, o.v1, 0, 0xffffff);
  new Face(G, x1, 0, (z1 + IN.z0) / 2 + 0.04, -1, 0).rect(court[1].u0, court[1].v0, court[1].u1, court[1].v1, 0, 0xffffff);
  yield;

  // Counter: green top, boards in front, and a gap at its end to walk round it.
  const { x0: a, x1: b, z0: c } = COUNTER, mid = (c + z1) / 2, len = z1 - c;
  S.box((a + b) / 2, 0.5, mid, b - a, 1.0, len, TIMBER, M.BOARDS, 'tb'); S.box((a + b) / 2 + 0.02, 0.05, mid, b - a, 0.1, len + 0.04, DARKGREEN, 0, 'b');
  S.box((a + b) / 2, 1.025, mid - 0.04, b - a + 0.14, 0.05, len + 0.08, DADO);
  for (let i = 0; i < 3; i++) S.box(b + 0.012, 0.52, c + 0.52 + i * 0.93, 0.024, 0.66, 0.72, tone(TIMBER, 0.9), 0, 'k');
  B.block([[a, c], [b, c], [b, z1], [a, z1]], -0.2, 1.05); dark.foot(a, c, b, z1, 0.35, 0.42);
  S.cyl(BELL[0], BELL[2], 1.05, 1.068, 0.06, 0.06, 12, 0x3a3f3d); S.ball(BELL[0], 1.07, BELL[2], 0.052, 0.046, 0.052, 12, 0xd9b24c, M.GLOSS, 0, 1); S.cyl(BELL[0], BELL[2], 1.11, 1.13, 0.008, 0.008, 6, 0xd9b24c);
  S.cyl(12.98, -26.2, 1.05, 1.16, 0.045, 0.05, 10, 0x8c3d33); for (let i = 0; i < 5; i++) S.beam([12.98 + 0.02 * Math.cos(i * 1.3), 1.08, -26.2 + 0.02 * Math.sin(i * 1.3)], [12.98 + 0.05 * Math.cos(i * 1.3), 1.24, -26.2 + 0.05 * Math.sin(i * 1.3)], 0.008, [0xe6b84a, 0x3f7a62, 0xe6b84a, 0xc9574a, 0x35506e][i]);
  art.quad(art.paint(150, 100, (q, W0, H0) => { q.fillStyle = CREAM; q.fillRect(-4, -4, W0 + 8, H0 + 8); q.strokeStyle = GREEN; q.lineWidth = 5; q.strokeRect(5, 5, W0 - 10, H0 - 10); words(q, 'RING ONCE', W0 / 2, 36, W0 * 0.8, 34, GREEN, 800); words(q, 'we heard you', W0 / 2, 70, W0 * 0.7, 22, GREEN, 600); }), [13.02, 1.056, -27.5], [13.02, 1.056, -27.86], [12.86, 1.2, -27.86], [12.86, 1.2, -27.5]);
  // Shelves behind it: cans of balls, folded towels, and rackets to borrow.
  for (const y of [1.18, 1.56]) { S.box(x0 + 0.15, y, -27.05, 0.3, 0.035, 2.4, WOOD); for (let i = 0; i < 11; i++) { const z = -28.1 + i * 0.105, k = [0xd9e04a, 0xd9e04a, 0xc9574a, 0x3f7a62][Math.floor(r() * 4)]; S.cyl(x0 + 0.13 + 0.05 * (i % 2), z, y + 0.018, y + 0.235, 0.038, 0.038, 7, k, M.GLOSS, false); S.cyl(x0 + 0.13 + 0.05 * (i % 2), z, y + 0.235, y + 0.25, 0.04, 0.04, 7, 0xe9e4d4); } for (let i = 0; i < 3; i++) S.box(x0 + 0.15, y + 0.05 + i * 0.055, -26.3, 0.24, 0.05, 0.34, [0xf1eee4, 0x9fc3c9, 0xf1eee4][i], M.FABRIC); }
  for (let i = 0; i < 4; i++) { S.at(x0 + 0.05, 1.98, -28.15 + i * 0.36, 0); plain(S, [0xc8432f, 0x3f6f8f, 0x2f7a5a, 0x6a5a9a][i], 9); S.at(0, 0, 0, 0); S.beam([x0, 2.36, -28.15 + i * 0.36], [x0 + 0.09, 2.36, -28.15 + i * 0.36], 0.02, 0x8b9195); }
  B.block([[x0, -28.3], [x0 + 0.28, -28.3], [x0 + 0.28, z1], [x0, z1]], 1.1, 2.0);
  const { y, z, r: R } = SMALL;
  art.on(w, art.paint(128, 128, dial), z1 - z - R, y - R, z1 - z + R, y + R, 0.05); w.ring(z1 - z, y, R - 0.01, R + 0.035, 0, 0.075, DARKGREEN, 0, 0, 1, 22);
  yield;

  // North side: a door for members, a bench, the machine, a plant that gets the light of the window.
  n.bar(0.42, 0, 1.36, 2.1, 0, 0.05, DADO); n.bar(0.34, 0, 0.42, 2.18, 0, 0.07, TIMBER); n.bar(1.36, 0, 1.44, 2.18, 0, 0.07, TIMBER); n.bar(0.42, 2.1, 1.36, 2.18, 0, 0.07, TIMBER); n.bar(1.22, 0.96, 1.28, 1.12, 0.05, 0.12, 0xd9b24c, M.GLOSS);
  art.on(n, art.paint(180, 52, (q, W0, H0) => { q.fillStyle = CREAM; q.fillRect(-4, -4, W0 + 8, H0 + 8); words(q, 'LOCKERS', W0 / 2, H0 / 2, W0 * 0.8, H0 * 0.8, GREEN, 800); }), 0.6, 1.62, 1.18, 1.79, 0.056);
  bench(B, S, SEAT, dark, true, DADO);
  // On the wall over it: what the place is proud of.
  [crossed, serve, lostfound].forEach((f, i) => { const u = SEAT.x - x0 - 1.02 + i * 0.72; n.bar(u - 0.03, 1.42, u + 0.63, 2.12, 0, 0.03, DARKGREEN); art.on(n, art.paint(180, 192, f), u, 1.45, u + 0.6, 2.09, 0.034); });
  machine(B, S, art, dark);
  plant(B, S, T, dark);
  // Umbrellas somebody will come back for.
  S.cyl(18.27, -26.72, 0, 0.5, 0.11, 0.13, 10, DARKGREEN, 0, false); for (const [q, k, t] of [[0, 0x35506e, 0.05], [2.2, 0x8c3d33, -0.04], [4.1, 0x2d3432, 0.06]]) { const X = 18.27 + Math.cos(q) * 0.05, Z = -26.72 + Math.sin(q) * 0.05; S.tube([[X, 0.05, Z], [X + t * 0.5, 0.55, Z - t], [X + t, 0.78, Z - t * 1.6]], [0.012, 0.034, 0.014], 6, k, M.FABRIC); S.beam([X + t, 0.78, Z - t * 1.6], [X + t, 0.9, Z - t * 1.6], 0.018, 0x5a3f28); }
  B.post(18.27, -26.72, 0.14, -0.2, 0.6); dark.foot(18.2, -26.78, 18.34, -26.66, 0.22, 0.4);

  // The sheet where one signs up, a plate over the way to the courts.
  const sheet = art.paint(420, 470, signup), u = x1 - SHEET[0];
  s.bar(u - 0.46, 1.1, u + 0.46, 2.12, 0, 0.03, TIMBER); art.on(s, sheet, u - 0.42, 1.14, u + 0.42, 2.08, 0.034);
  art.on(s, art.paint(240, 54, (q, W0, H0) => { q.fillStyle = GREEN; q.fillRect(-4, -4, W0 + 8, H0 + 8); words(q, 'COURTS 1 2 3', W0 / 2, H0 / 2, W0 * 0.86, H0 * 0.8, CREAM, 800); }), x1 - PASS.x1 + 0.3, 2.45, x1 - PASS.x0 - 0.3, 2.68, 0.02);
  // Two lamps like the ones in the hall.
  for (const X of [13.6, 16.6]) {
    const Z = -28.2, y = 2.36, m = 12, p = (i: number, q: number, h: number): P3 => [X + Math.cos((i / m) * 6.28319) * q, y + h, Z + Math.sin((i / m) * 6.28319) * q];
    S.beam([X, y + 0.2, Z], [X, TOP, Z], 0.025, STEEL); S.cyl(X, Z, y, y + 0.2, 0.3, 0.07, m, 0x2f5a49);
    for (let i = 0; i < m; i++) S.quad(p(i, 0.3, 0), p(i + 1, 0.3, 0), p(i + 1, 0, 0.09), p(i, 0, 0.09), 0xfff3d8, M.LIT);
  }
}

/** Who plays when: first names in several hands, and one name again and again. */
function signup(c: C2, w: number, h: number) {
  c.fillStyle = '#fbf8ee'; c.fillRect(-4, -4, w + 8, h + 8);
  words(c, 'TONIGHT', w / 2, 34, w * 0.6, 46, GREEN, 800);
  const X = [70, 187, 304, 416], rows = ['5', '6', '7', '8', '9', '10', '11'], who = [['Walt', 'Dev', 'Priya'], ['Walt', 'Dev', 'Tom'], ['Walt?', 'Dev', 'June'], ['', 'Dev', 'June'], ['Marisol', 'Dev', 'Walt!'], ['', 'Dev', ''], ['mop', 'Dev', '']];
  c.strokeStyle = '#8fa39a'; c.lineWidth = 2;
  for (let i = 0; i <= rows.length; i++) { c.beginPath(); c.moveTo(12, 100 + i * 50); c.lineTo(w - 6, 100 + i * 50); c.stroke(); }
  for (const x of X.slice(0, 3)) { c.beginPath(); c.moveTo(x - 2, 64); c.lineTo(x - 2, 450); c.stroke(); }
  ['1', '2', '3'].forEach((t, i) => words(c, t, (X[i] + X[i + 1]) / 2, 82, 60, 32, GREEN, 800));
  rows.forEach((t, i) => { words(c, t, 40, 126 + i * 50, 50, 30, GREEN, 700); who[i].forEach((n, k) => { if (!n) return; c.save(); c.translate((X[k] + X[k + 1]) / 2, 126 + i * 50); c.rotate(k === 1 ? -0.05 : 0.06 * Math.sin(i * 2.3 + k)); c.fillStyle = k === 1 ? '#1f4f8f' : ['#2d3432', '', '#8c3d33'][k]; c.font = `${k === 1 ? 'italic 700' : 'italic 500'} ${k === 1 ? 33 : 28}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 0); c.restore(); }); });
}

const card = (c: C2, w: number, h: number, low: string) => { c.fillStyle = '#fbf8ee'; c.fillRect(-4, -4, w + 8, h + 8); words(c, low, w / 2, h - 20, w * 0.86, 21, GREEN, 700); };
/** Two rackets over a ball. */
function crossed(c: C2, w: number, h: number) {
  card(c, w, h, 'DOUBLES 1974');
  for (const s of [-1, 1]) { c.save(); c.translate(w / 2, h * 0.44); c.rotate(s * 0.62); c.strokeStyle = s > 0 ? '#8c3d33' : '#35506e'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -30, 21, 28, 0, 0, 7); c.stroke(); c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 7, -54); c.lineTo(i * 7, -6); c.moveTo(-19, -30 + i * 9); c.lineTo(19, -30 + i * 9); c.stroke(); } c.lineWidth = 7; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, 46); c.stroke(); c.restore(); }
  ball(c, w / 2, h * 0.7, 13);
}
/** Somebody serving, cut out of dark paper. */
function serve(c: C2, w: number, h: number) {
  card(c, w, h, 'NOBODY SAW IT LAND'); c.fillStyle = '#b9c9bf'; c.fillRect(14, 14, w - 28, h - 58); c.strokeStyle = c.fillStyle = '#27493c'; c.lineCap = c.lineJoin = 'round';
  const line = (k: number, ...p: number[]) => { c.lineWidth = k; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  line(13, 82, 82, 78, 104); line(8, 78, 106, 70, 124, 62, 140); line(8, 79, 106, 92, 120, 90, 140); line(6, 84, 76, 96, 60, 104, 44); line(6, 80, 78, 68, 66, 60, 52); line(3, 104, 44, 112, 32); c.beginPath(); c.arc(84, 65, 8, 0, 7); c.fill(); c.lineWidth = 3; c.beginPath(); c.ellipse(119, 25, 7, 10, 0.6, 0, 7); c.stroke(); ball(c, 92, 24, 5);
  line(2, 20, 142, w - 20, 142);
}
function lostfound(c: C2, w: number, h: number) {
  card(c, w, h, 'ask at the counter'); c.fillStyle = GREEN; c.fillRect(0, 0, w, 40); words(c, 'LOST AND FOUND', w / 2, 21, w * 0.86, 27, CREAM, 800);
  ['11 left socks', '1 trumpet mute', 'the will to run'].forEach((t, i) => words(c, t, w / 2, 66 + i * 32, w * 0.84, 24, '#2d3432', 600));
}

/** A machine with cold drinks. No brand has paid for it. */
function machine(B: Builder, S: Shape, art: Prints, dark: Shades) {
  const [x, , z] = MACHINE, d = z - z0, body = 0x2f5f73;
  S.box(x, 0.97, z0 + d / 2 - 0.02, 1.0, 1.94, d - 0.04, body, 0, 'bl'); S.box(x, 0.05, z0 + d / 2 - 0.03, 0.96, 0.1, d - 0.06, 0x23282a, 0, 'b');
  const front = art.paint(300, 560, (c, w, h) => {
    c.fillStyle = '#2f5f73'; c.fillRect(-4, -4, w + 8, h + 8);
    c.fillStyle = CREAM; c.fillRect(16, 14, w - 32, 66); words(c, 'COLD DRINKS', w / 2, 48, w * 0.8, 50, '#2f5f73', 800);
    c.fillStyle = '#e4f0ee'; c.fillRect(16, 94, 200, 370);
    for (let i = 0; i < 5; i++) { c.fillStyle = '#9fb3b1'; c.fillRect(16, 162 + i * 74, 200, 6); for (let k = 0; k < 6; k++) { const q = ['#4aa5d8', '#e6b84a', '#c9574a', '#6fae6a', '#e9e4d4'][(i + (k >> 1)) % 5], X = 22 + k * 33; c.fillStyle = q; c.beginPath(); c.roundRect(X, 116 + i * 74, 24, 46, 6); c.fill(); c.fillRect(X + 8, 104 + i * 74, 8, 16); c.fillStyle = '#ffffff90'; c.fillRect(X + 3, 122 + i * 74, 4, 32); } }
    c.fillStyle = '#1c3f4c'; c.fillRect(228, 94, 56, 150); c.fillStyle = '#9fe0c0'; c.fillRect(234, 102, 44, 22); c.fillStyle = CREAM; for (let i = 0; i < 9; i++) c.fillRect(236 + (i % 3) * 15, 134 + Math.floor(i / 3) * 16, 11, 11);
    c.fillStyle = '#12161a'; c.fillRect(244, 206, 24, 5); c.fillRect(36, 486, 160, 50); c.fillStyle = '#d9e04a'; c.font = 'italic 600 19px Georgia, serif'; c.textAlign = 'center'; c.fillText('no change', 256, 290); c.fillText('ever', 256, 312);
  });
  art.quad(front, [x - 0.49, 0.1, z - 0.035], [x + 0.49, 0.1, z - 0.035], [x + 0.49, 1.92, z - 0.035], [x - 0.49, 1.92, z - 0.035]);
  S.box(x - 0.115, 1.6, z - 0.02, 0.66, 0.018, 0.02, 0xf4fbff, M.LIT);
  B.block([[x - 0.52, z0], [x + 0.52, z0], [x + 0.52, z], [x - 0.52, z]], -0.2, 1.96); dark.foot(x - 0.5, z0, x + 0.5, z, 0.3, 0.42);
}

/** A rubber plant that has seen a lot of matches. */
function plant(B: Builder, S: Shape, T: Shape, dark: Shades) {
  const x = 18.08, z = -30.42, r = dice(23);
  S.cyl(x, z, 0, 0.36, 0.15, 0.2, 12, 0xb46a45); S.cyl(x, z, 0.33, 0.362, 0.18, 0.18, 12, 0x4a382a);
  for (const [k, l] of [[0, 1.5], [2.3, 1.15], [4.2, 0.85]]) {
    const at = (t: number): P3 => [x + Math.cos(k) * 0.13 * t, 0.34 + l * t, z + Math.sin(k) * 0.13 * t];
    S.tube([at(0), at(0.5), at(1)], [0.018, 0.014, 0.008], 5, 0x6b5539);
    for (let i = 0; i < 8; i++) {
      const t = 0.25 + (i / 8) * 0.8, p = at(Math.min(1, t)), a = k + i * 2.4 + r() * 0.5, c = Math.cos(a), s = Math.sin(a), L = 0.2 + 0.1 * r(), up = 0.1 - 0.09 * r(), w = 0.062, q = (d: number, h: number, e: number): P3 => [p[0] + c * d - s * e, p[1] + h, p[2] + s * d + c * e], g = tone(0x3f7a45, 0.8 + 0.4 * r());
      T.quad(q(0.02, 0, 0), q(L * 0.5, up, -w), q(L, up * 0.5, 0), q(L * 0.5, up, w), g);
    }
  }
  B.post(x, z, 0.2, -0.2, 0.7); dark.foot(x - 0.12, z - 0.12, x + 0.12, z + 0.12, 0.24, 0.42);
}
