import * as THREE from 'three';
import { DISPLAY, star } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import type { Kit } from './kit';
import { BOARD, SCREENS, type P2 } from './plan';
import { boardAt } from './outfield';

/** The faces one can draw on: the hand-turned scoreboard, both video boards and the strip under the marquee.
 *  Set `PAINT_FACE.board` and call `repaint('board')`; it is drawn again by itself whenever the ballpark is built anew. */
export type FaceName = 'board' | 'left' | 'right' | 'strip';
type Painter = (c: CanvasRenderingContext2D, w: number, h: number) => void;
/** Pixels of each face. The scoreboard has 58 to the metre. */
export const FACE_SIZE: Record<FaceName, P2> = { board: [1280, 480], left: [1024, 448], right: [640, 232], strip: [768, 128] };
const live = new Map<FaceName, { c: CanvasRenderingContext2D; t: THREE.CanvasTexture }>();

export function repaint(n: FaceName) { const f = live.get(n); if (!f) return; f.c.save(); PAINT_FACE[n](f.c, ...FACE_SIZE[n]); f.c.restore(); f.t.needsUpdate = true; }

/** Paint only a part of a face: `draw` gets its canvas and says whether it has painted anything. False if there is no such face just now. */
export function touch(n: FaceName, draw: (c: CanvasRenderingContext2D) => boolean): boolean { const f = live.get(n); if (!f) return false; f.c.save(); if (draw(f.c)) f.t.needsUpdate = true; f.c.restore(); return true; }
/** How much the scoreboard glows by night. */
export const GLOW = { value: 0.35 };

/** Flat face, `w` by `h` metres, facing local +z with +x to the reader's right. */
export function face(n: FaceName, w: number, h: number, lit: number | { value: number }): THREE.Mesh {
  const e = document.createElement('canvas');
  [e.width, e.height] = FACE_SIZE[n];
  const t = new THREE.CanvasTexture(e);
  t.anisotropy = 4;
  live.set(n, { c: e.getContext('2d')!, t });
  repaint(n);
  const m = decalMaterial(t, lit);
  m.userData.own = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color: string, max = 1e4, weight = 700, align: CanvasTextAlign = 'center') => { c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.font = `${weight} ${px}px ${DISPLAY}`; const l = c.measureText(s).width; if (l > max) c.font = `${weight} ${(px * max) / l}px ${DISPLAY}`; c.fillText(s, x, y + px * 0.04); };

/** Places on the scoreboard, in its pixels, for whoever keeps the score. */
export const SCOREBOARD = {
  /** Two columns of six games, two rows to a game: left edge, first row, row height, then the widths of the pitcher, team, inning and run boxes. */
  columns: [{ x: 26, title: 'NATIONAL' }, { x: 826, title: 'AMERICAN' }], y: 74, row: 32, pitcher: 38, team: 116, inning: 22, runs: 34, width: 428,
  /** Middle part: x from, x to. */
  middle: [474, 806] as P2,
};
const plate = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => { c.fillStyle = '#143526'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(214,226,210,0.16)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };

/** The board without a game: every slot for a plate is empty. */
const board: Painter = (c, w, h) => {
  const S = SCOREBOARD, ink = '#e9eadb';
  c.fillStyle = '#1f4d38'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 1.5);
  for (const { x, title } of S.columns) {
    text(c, title, x + S.pitcher + S.team / 2 + 4, 26, 30, ink);
    text(c, 'P', x + S.pitcher / 2, 54, 18, ink); for (let i = 0; i < 10; i++) text(c, String(i + 1), x + S.pitcher + S.team + 8 + S.inning * (i + 0.5), 54, 18, ink); text(c, 'R', x + S.width - S.runs / 2, 54, 18, ink);
    for (let r = 0; r < 12; r++) {
      const y = S.y + r * S.row + Math.floor(r / 2) * 3;
      plate(c, x, y, S.pitcher - 3, S.row - 4); plate(c, x + S.pitcher, y, S.team, S.row - 4);
      for (let i = 0; i < 10; i++) plate(c, x + S.pitcher + S.team + 9 + S.inning * i, y, S.inning - 3, S.row - 4);
      plate(c, x + S.width - S.runs, y, S.runs, S.row - 4);
    }
  }
  const [a, b] = S.middle, m = (a + b) / 2;
  c.strokeStyle = 'rgba(233,234,219,0.5)'; c.lineWidth = 3; c.strokeRect(a, 14, b - a, h - 28);
  text(c, 'WRIGLEY FIELD', m, 44, 42, ink, 300, 800);
  text(c, 'BATTER', a + 82, 96, 24, ink); plate(c, a + 40, 114, 84, 74);
  text(c, 'BALL', m + 62, 96, 24, ink); text(c, 'STRIKE', m + 62, 134, 24, ink); text(c, 'OUT', m + 62, 172, 24, ink);
  for (const [y, n] of [[96, 3], [134, 2], [172, 2]]) for (let i = 0; i < n; i++) { c.fillStyle = '#143526'; c.beginPath(); c.arc(m + 112 + i * 20, y, 8, 0, 7); c.fill(); }
  text(c, 'VISITORS', a + 64, 240, 24, ink); text(c, 'CUBS', a + 64, 286, 24, ink);
  ['R', 'H', 'E'].forEach((t, i) => { text(c, t, a + 178 + i * 56, 212, 22, ink); for (const y of [222, 268]) plate(c, a + 154 + i * 56, y, 48, 38); });
  text(c, 'UMPIRES', m, 336, 22, ink); ['PLATE', '1ST', '2ND', '3RD'].forEach((t, i) => { const x = a + 42 + i * 83; text(c, t, x, 364, 18, ink); plate(c, x - 26, 376, 52, 40); });
  text(c, 'EST 1937', m, 440, 20, 'rgba(233,234,219,0.7)');
};

/** What both screens show while nobody plays. */
export const NEWS = { line: '' };
const sky = (c: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const leftScreen: Painter = (c, w, h) => {
  sky(c, w, h, '#17324f', '#2b6b52');
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = -6; i < 16; i++) { c.beginPath(); c.moveTo(i * 90, h); c.lineTo(i * 90 + 46, h); c.lineTo(i * 90 + 246, 0); c.lineTo(i * 90 + 200, 0); c.fill(); }
  text(c, 'WELCOME TO', w / 2, h * 0.2, 58, '#cfe6da', w, 600); text(c, 'WRIGLEY FIELD', w / 2, h * 0.47, 150, '#ffffff', w * 0.9, 800);
  for (let i = 0; i < 4; i++) star(c, w / 2 + (i - 1.5) * 74, h * 0.73, 25, '#e4002b');
  text(c, NEWS.line || 'CHICAGO, ILLINOIS', w / 2, h * 0.89, 42, '#ffe08a', w * 0.92, 600);
};
const rightScreen: Painter = (c, w, h) => {
  sky(c, w, h, '#2b6b52', '#17324f');
  text(c, 'ALL GATES ARE OPEN', w / 2, h * 0.3, 60, '#ffffff', w * 0.9, 800); text(c, 'WALK UP, SIT DOWN, STAY A WHILE', w / 2, h * 0.58, 30, '#ffe08a', w * 0.9, 600); text(c, NEWS.line || '1060 WEST ADDISON', w / 2, h * 0.82, 26, '#cfe6da', w * 0.9, 600);
};
/** Lines that take turns on the letter board of the marquee. Others may add to them. A long one is broken in two. */
export const MESSAGES: (() => string)[] = [() => 'WELCOME TO WRIGLEY FIELD', () => 'ALL GATES ARE OPEN  WALK RIGHT IN', () => NEWS.line];
let turn = 0;
const strip: Painter = (c, w, h) => {
  const list = MESSAGES.map((f) => f()).filter(Boolean), s = (list[turn % list.length] ?? '').toUpperCase(), cut = s.length > 14 ? [...s.matchAll(/, |  | /g)].map((m) => m.index).sort((a, b) => Math.abs(a - s.length / 2) - (s[a] === ',' ? 6 : s[a + 1] === ' ' ? 6 : 0) - Math.abs(b - s.length / 2) + (s[b] === ',' ? 6 : s[b + 1] === ' ' ? 6 : 0))[0] : undefined, rows = cut ? [s.slice(0, cut), s.slice(cut + 1).trim()] : [s];
  c.fillStyle = '#100e0c'; c.fillRect(0, 0, w, h);
  rows.forEach((t, i) => { c.fillStyle = '#f7f4ec'; c.textAlign = 'center'; c.textBaseline = 'middle'; let px = rows.length > 1 ? (i ? 46 : 58) : 84; c.font = `800 ${px}px Overpass, Arial, sans-serif`; px *= Math.min(1, (w * 0.93) / c.measureText(t).width); c.font = `800 ${px}px Overpass, Arial, sans-serif`; c.fillText(t, w / 2, h * (rows.length > 1 ? (i ? 0.75 : 0.32) : 0.53)); });
  c.fillStyle = 'rgba(10,8,7,0.35)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
};
export const PAINT_FACE: Record<FaceName, Painter> = { board, left: leftScreen, right: rightScreen, strip };
/** Next line on the strip. */
export function nextMessage() { turn++; repaint('strip'); }

const clockFace: Painter = (c, w) => {
  const m = w / 2;
  c.fillStyle = '#f3f1e6'; c.beginPath(); c.arc(m, m, m - 2, 0, 7); c.fill(); c.strokeStyle = '#1f4d38'; c.lineWidth = 9; c.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r = i % 5 ? 0.86 : 0.82; c.strokeStyle = '#26302b'; c.lineWidth = i % 5 ? 2 : 5; c.beginPath(); c.moveTo(m + Math.sin(a) * m * r, m - Math.cos(a) * m * r); c.lineTo(m + Math.sin(a) * m * 0.9, m - Math.cos(a) * m * 0.9); c.stroke(); }
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; text(c, String(i), m + Math.sin(a) * m * 0.67, m - Math.cos(a) * m * 0.67, 42, '#26302b', 80, 700); }
};

/** Faces in place, in the local frame, with the hands of the clock. */
export function faceMeshes(K: Kit): { list: THREE.Object3D[]; setClock: (hours: number) => void; dispose: () => void } {
  const list: THREE.Object3D[] = [], hang = (m: THREE.Object3D, x: number, y: number, z: number, nx: number, nz: number) => { m.position.set(x - K.x, y, z - K.z); m.rotation.y = Math.atan2(nx, nz); list.push(m); return m; };
  const [bx, bz] = boardAt(0, 0.07);
  hang(face('board', BOARD.half * 2 - 0.1, BOARD.y1 - BOARD.y0 - 0.1, GLOW), bx, (BOARD.y0 + BOARD.y1) / 2, bz, BOARD.nx, BOARD.nz);
  SCREENS.forEach((s, i) => hang(face(i ? 'right' : 'left', s.half * 2, s.y1 - s.y0, 1.1), s.x + s.nx * 0.04, (s.y0 + s.y1) / 2, s.z + s.nz * 0.04, s.nx, s.nz));
  // Clock: dial and two hands.
  const e = document.createElement('canvas'); e.width = e.height = 256; clockFace(e.getContext('2d')!, 256, 256);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(BOARD.clock.r, 32), decalMaterial(new THREE.CanvasTexture(e), 0.9)); dial.material.userData.own = true;
  const [cx, cz] = boardAt(0, 0.13), clock = new THREE.Group(); clock.add(dial);
  const ink = new THREE.MeshBasicMaterial({ color: 0x1b221e }); ink.userData.own = true;
  const hands = [[0.13, 0.86], [0.08, 1.28]].map(([w, l], i) => { const h = new THREE.Mesh(new THREE.PlaneGeometry(w, l + 0.2).translate(0, l / 2 - 0.1, 0), ink); h.position.z = 0.03 + i * 0.015; clock.add(h); return h; });
  hang(clock, cx, BOARD.clock.y, cz, BOARD.nx, BOARD.nz);
  return { list, setClock: (t) => { hands[0].rotation.z = -((t % 12) / 12) * Math.PI * 2; hands[1].rotation.z = -(t % 1) * Math.PI * 2; }, dispose: () => { for (const n of ['board', 'left', 'right'] as const) live.delete(n); } };
}
