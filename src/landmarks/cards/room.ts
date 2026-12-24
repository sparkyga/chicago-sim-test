import * as THREE from 'three';
import { M, paint, panel, solid } from '../../game/art';
import type { Builder } from '../../game/builder';
import type { Pose } from '../../game/avatar';
import { decalMaterial } from '../../render/materials';
import { folk, type People, type Person, WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { bake, bakedMaterial, dice, Face, type Hole, type Lamp, type P3, type Prints, rod, seated, tone, words } from '../shows/kit';
import { Cards, face } from './deck';
import { DOOR, HOUSE, ROOM, SPOT_, TABLES, TAKEN, TOP } from './plan';
import { PANE_E, PANE_S, SILL, SMALL } from './house';

/** The room behind the side door: walls of wood, nine tables, a short bar, a ceiling full of cards. */
const OAK = 0x7a4c2c, DARK = 0x4a2c1b, FLOOR = 0x8a5c38, PLASTER = 0xb98f56, BRASS = 0xc9a24a, GREEN = 0x2c5a45, WHITE = 0xf1ece0, { sin, cos, PI, max } = Math;
type C = CanvasRenderingContext2D;
const fill = (c: C, w: number, h: number, s: string) => { c.fillStyle = s; c.fillRect(-4, -4, w + 8, h + 8); };

/** Where chairs stand: at the table, and which way one looks who sits there (0 along +x). The first of a table is the player's. */
export interface Chair { table: number; x: number; z: number; a: number }
export const CHAIRS: readonly Chair[] = TABLES.flatMap((t, i): Chair[] => { const d = t.r + 0.2; if (i === 0) return [{ table: 0, x: t.x + d, z: t.z, a: PI }]; const across = i % 2 === 0 && i !== 4; return across ? [{ table: i, x: t.x + d, z: t.z, a: PI }, { table: i, x: t.x - d, z: t.z, a: 0 }] : [{ table: i, x: t.x, z: t.z + (t.z > 7 ? -d : d), a: t.z > 7 ? -PI / 2 : PI / 2 }, { table: i, x: t.x + (t.z > 7 ? d : 0), z: t.z > 7 ? t.z : t.z - d, a: t.z > 7 ? PI : -PI / 2 }]; });

const lamps: Lamp[] = [...TABLES.map((t, i): Lamp => ({ at: [t.x - (i ? 0 : 0.3), i ? 1.98 : 2.2, t.z], r: i ? 3.4 : 4.6, color: 0xffc27a, k: i ? 0.85 : 1.25 })), { at: [23.4, 2.3, 1.1], r: 3.6, color: 0xffc27a, k: 0.9 }, { at: [ROOM.x0 + 1.1, 2.75, SPOT_.z + 0.1], r: 3.2, color: 0xffd29a, k: 1.0 }];

function chair(S: Shape, c: Chair) {
  S.at(c.x, 0, c.z, c.a); const w = 0x5a3320;
  S.cyl(0, 0, 0.435, 0.455, 0.205, 0.2, 14, w); S.cyl(0, 0, 0.455, 0.462, 0.17, 0.165, 14, 0xb98a55);
  for (const [x, z] of [[0.13, 0.13], [0.13, -0.13]]) S.tube([[x, 0.44, z], [x * 1.25, 0, z * 1.25]], [0.015, 0.012], 6, w);
  for (const s of [1, -1]) S.tube([[-0.2, 0, 0.165 * s], [-0.165, 0.44, 0.15 * s], [-0.19, 0.66, 0.165 * s], [-0.235, 0.84, 0.13 * s], [-0.25, 0.9, 0.0]], [0.013, 0.015, 0.014, 0.014, 0.014], 6, w);
  for (const s of [1, -1]) S.tube([[-0.168, 0.46, 0.09 * s], [-0.195, 0.66, 0.095 * s], [-0.225, 0.79, 0.055 * s], [-0.232, 0.81, 0]], [0.009, 0.009, 0.009, 0.009], 5, w);
  const ring: P3[] = []; for (let i = 0; i <= 14; i++) ring.push([cos((i / 14) * PI * 2) * 0.15, 0.2, sin((i / 14) * PI * 2) * 0.15]); S.tube(ring, ring.map(() => 0.008), 5, w); S.at(0, 0, 0);
}
function table(S: Shape, i: number) {
  const { x, z, r } = TABLES[i], top = i ? 0x6a3f24 : 0x5a3520; S.at(x, 0, z);
  S.box(0, TOP - 0.018, 0, r * 2, 0.036, r * 2, top, i ? M.BOARDS : 0); S.box(0, TOP - 0.06, 0, r * 2 - 0.1, 0.05, r * 2 - 0.1, tone(top, 0.75)); S.cyl(0, 0, 0.1, TOP - 0.08, 0.05, 0.045, 10, DARK); S.cyl(0, 0, 0.24, 0.34, 0.075, 0.06, 10, DARK); for (let k = 0; k < 4; k++) { const a = (k / 4) * PI * 2 + PI / 4; S.tube([[cos(a) * 0.04, 0.2, sin(a) * 0.04], [cos(a) * r * 0.45, 0.11, sin(a) * r * 0.45], [cos(a) * r * 0.78, 0.015, sin(a) * r * 0.78]], [0.03, 0.026, 0.02], 7, DARK); }
  S.at(0, 0, 0);
}
/** A shade of green glass on a chain. */
function lamp(S: Shape, x: number, y: number, z: number) { S.cyl(x, z, y - 0.02, y + 0.12, 0.2, 0.05, 16, GREEN, 0, false); S.cyl(x, z, y - 0.02, y + 0.118, 0.194, 0.046, 16, 0xd9a860, M.LIT, false); S.cyl(x, z, y + 0.12, y + 0.17, 0.045, 0.03, 10, BRASS); S.ball(x, y + 0.015, z, 0.04, 0.045, 0.04, 8, 0xfff3d6, M.LIT); S.beam([x, y + 0.16, z], [x, ROOM.top, z], 0.012, 0x2a2420); }

const NAMES = 'ROSA EMIL HANK LOTTE WALT IRENE GUS MAE OTTO VERA STAN PEARL IKE DOT FRITZ BEA LOU AGNES MILT OLGA ROY INGE CARL JUNE NELL ABE IDA SAL RUTH ED FAY MAX EVA ART LIL SID'.split(' ');
/** Cards, each with a name and a year, and the wood between them. It comes four times by two. */
function ceiling(c: C, w: number, h: number) {
  const r = dice(4711); c.fillStyle = '#5d3c25'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += w / 24) { c.fillStyle = `rgba(20,10,4,${0.12 + 0.2 * r()})`; c.fillRect(x, 0, w / 24 - 1.5, h); c.fillStyle = 'rgba(10,5,2,0.6)'; c.fillRect(x - 1, 0, 2, h); }
  const nx = 13, ny = 13, W = w / nx, H = h / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (r() < 0.1) continue; const s = (w / 1024) * 0.37, x = (i + 0.5 + (r() - 0.5) * 0.35) * W, y = (j + 0.5 + (r() - 0.5) * 0.22) * H, n = Math.floor(r() * 52), old = r(); c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.9 + (r() < 0.2 ? PI : 0)); c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(-56 * s + 3, -79 * s + 4, 113 * s, 158 * s); c.scale(s, s); c.translate(-56.5, -79); c.beginPath(); c.rect(0, 0, 113, 158); c.clip(); face(c, n);
    c.fillStyle = `rgba(150,110,50,${0.08 + 0.3 * old})`; c.fillRect(0, 0, 113, 158); c.translate(56, 128); c.rotate(-0.12 + r() * 0.2); c.fillStyle = 'rgba(250,244,228,0.86)'; c.fillRect(-52, -29, 104, 50); c.fillStyle = r() < 0.5 ? '#1f2c55' : '#26211f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 32px Georgia, serif`; const q = NAMES[Math.floor(r() * NAMES.length)]; c.fillText(q, 0, -14, 98); c.font = `italic 700 26px Georgia, serif`; c.fillText(String(1922 + Math.floor((1 - old) * 100)), 0, 10, 98); c.restore();
  }
}
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** The player's card with the day it was found, to hang somewhere: a panel that looks along +x, 0.7 as wide as it is high. */
export function keepsake(card: number, when: number, h: number, rain = false) {
  const d = new Date(when), t = paint(226, 316, (c, w, k) => { c.scale(2, 2); face(c, card); c.setTransform(1, 0, 0, 1, 0, 0); if (rain) { c.fillStyle = 'rgba(205,190,160,0.16)'; c.fillRect(0, 0, w, k); return; } c.translate(w * 0.52, k * 0.86); c.rotate(-0.07); c.fillStyle = 'rgba(250,246,234,0.9)'; c.fillRect(-w * 0.47, -34, w * 0.94, 62); c.fillStyle = '#1f2c55'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 36px Georgia, serif'; c.fillText('YOU', 0, -16); c.font = 'italic 700 27px Georgia, serif'; c.fillText(`${MONTH[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`, 0, 13); });
  return panel(t, h * 0.715, h, 0);
}

/** The words of a note, on the page of an order pad. */
export function slip(text: string, w = 0.2, h = 0.13) { return panel(paint(400, 260, (c, W, H) => { fill(c, W, H, '#f3ecd2'); c.strokeStyle = 'rgba(70,110,160,0.35)'; c.lineWidth = 2; for (let y = 58; y < H; y += 38) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); } c.strokeStyle = 'rgba(190,60,50,0.5)'; c.beginPath(); c.moveTo(44, 0); c.lineTo(44, H); c.stroke(); c.fillStyle = '#2a2d4a'; const q = text.split(' '), lines: string[] = ['']; for (const s of q) { const l = lines[lines.length - 1]; if ((l + ' ' + s).length > 13 && l) lines.push(s); else lines[lines.length - 1] = l ? `${l} ${s}` : s; } const z = Math.min(64, (H - 50) / lines.length); lines.forEach((l, i) => words(c, l, W / 2 + 14, H / 2 + (i - (lines.length - 1) / 2) * z, W * 0.8, z * 0.86, '#2a2d4a', 700, 'Georgia, serif')); }), w, h, 0, true); }

export interface Fittings { still: THREE.Mesh; leaf: THREE.Object3D; ceiling: THREE.Mesh; old: Cards; dim: { value: number } }

export function room(B: Builder, art: Prints, faces: THREE.Texture, fine: boolean): Fittings {
  const S = new Shape(), { x0, x1, z0, z1, top } = ROOM, r = dice(23), N = new Face(S, 0, 0, z0, 1, 0), O = new Face(S, 0, 0, z1, -1, 0), W = new Face(S, x0, 0, z1, 0, -1), E = new Face(S, x1, 0, 0, 0, 1), cell = 0.62, east = 7.79, south = 26.61;
  B.floors.quad(B.world(x0 - 0.1, 0, z0 - 0.1), B.world(HOUSE.long, 0, z0 - 0.1), B.world(HOUSE.long, 0, HOUSE.deep), B.world(x0 - 0.1, 0, HOUSE.deep), 0.2);
  for (let x = x0; x < HOUSE.long - 0.1; x += 0.6) for (let z = z0; z < z1; z += 0.606) S.quad([x, 0, z + 0.606], [x + 0.6, 0, z + 0.606], [x + 0.6, 0, z], [x, 0, z], tone(FLOOR, 0.92 + 0.14 * r()), M.BOARDS);
  // Walls: panels of oak up to the shoulder, brown old plaster over them. The one that cards are thrown at is all boards.
  const q0 = DOOR.x - DOOR.w / 2, q1 = DOOR.x + DOOR.w / 2, neg = (h: Hole): Hole => ({ ...h, u0: -h.u1, u1: -h.u0 }), hs: Hole[] = [{ u0: q0, u1: q1, v0: 0, v1: DOOR.h }, { u0: SMALL[0], u1: SMALL[1], v0: SMALL[2], v1: SMALL[3] }, { u0: PANE_S[0], u1: PANE_S[1], v0: SILL, v1: 3.0 }].map(neg), he: Hole[] = PANE_E.map(([a, b]) => ({ u0: HOUSE.deep - b, u1: HOUSE.deep - a, v0: SILL, v1: 3.0 }));
  const wall = (F: Face, a: number, b: number, holes: Hole[], deep: number) => {
    F.wall(a, 0, b, top, 0, holes, PLASTER, 0, deep, DARK, 0, cell); const clear = (u0: number, u1: number, v0: number, v1: number) => !holes.some((h) => u1 > h.u0 - 0.05 && u0 < h.u1 + 0.05 && v1 > h.v0 && v0 < h.v1), n = Math.round((b - a) / 0.62), w = (b - a) / n;
    for (let i = 0; i < n; i++) { const p = a + i * w, q = p + w; if (clear(p, q, 0, 1.3)) { F.rect(p, 0, q, 1.3, 0.02, OAK, M.PLANKS); F.bar(p, 0.16, p + 0.07, 1.22, 0.02, 0.04, tone(OAK, 0.82)); F.bar(q - 0.07, 0.16, q, 1.22, 0.02, 0.04, tone(OAK, 0.82)); F.bar(p, 1.12, q, 1.22, 0.02, 0.04, tone(OAK, 0.82)); F.bar(p, 0, q, 0.16, 0.02, 0.05, DARK); F.bar(p, 1.22, q, 1.3, 0.0, 0.075, DARK); } else if (clear(p, q, 0, 0.6)) { F.rect(p, 0, q, 0.6, 0.02, OAK, M.PLANKS); F.bar(p, 0, q, 0.16, 0.02, 0.05, DARK); } F.bar(p, top - 0.16, q, top, 0, 0.07, DARK); }
  };
  wall(N, x0, x1, [], 0); wall(O, -south, -x0, hs, 0.12); wall(E, z0, east, he, 0.15);
  W.grid(0, 0, z1 - z0, top, 0, 0.5, OAK, M.PLANKS); for (let i = 0; i <= 14; i++) { const u = (i / 14) * (z1 - z0); W.bar(u - 0.004, 0, u + 0.004, top, -0.01, 0.002, DARK); } W.bar(0, 0, z1 - z0, 0.16, 0, 0.03, DARK); W.bar(0, top - 0.16, z1 - z0, top, 0, 0.07, DARK);
  // Beams under the ceiling, not where the cards of the table go.
  for (const x of [20.6, 23.4, 26.2]) S.box(x, top - 0.09, (z0 + z1) / 2, 0.16, 0.18, z1 - z0, DARK, 0, 't');
  TABLES.forEach((_, i) => table(S, i)); for (const c of CHAIRS) chair(S, c); lamps.slice(0, 10).forEach((l) => lamp(S, l.at[0], l.at[1] + 0.03, l.at[2]));
  for (const t of TABLES) B.block([[t.x - t.r, t.z - t.r], [t.x + t.r, t.z - t.r], [t.x + t.r, t.z + t.r], [t.x - t.r, t.z + t.r]], 0, TOP); for (const c of CHAIRS) B.post(c.x, c.z, 0.17, 0, 0.9);
  // The bar: counter, foot rail, taps, a shelf of bottles in front of an old mirror.
  { const a = 21.4, b = 25.4, z = 1.42; B.block([[a, z - 0.5], [b, z - 0.5], [b, z + 0.05], [a, z + 0.05]], 0, 1.1); const F = new Face(S, 0, 0, z, 1, 0); F.bar(a, 0, b, 1.04, -0.5, 0, OAK, 0, 't'); for (let i = 0; i < 5; i++) { const p = a + 0.08 + i * 0.79; F.bar(p, 0.2, p + 0.68, 0.92, 0, 0.025, tone(OAK, 1.15)); F.bar(p + 0.09, 0.29, p + 0.59, 0.83, 0.025, 0.032, DARK); } S.box((a + b) / 2, 1.07, z - 0.21, b - a + 0.14, 0.06, 0.66, 0x7d4426, M.GLOSS); rod(S, [[a + 0.1, 0.16, z + 0.14], [b - 0.1, 0.16, z + 0.14]], 0.022, BRASS, M.METAL, 8);
    for (const x of [22.5, 22.75, 23.0]) { S.cyl(x, z - 0.3, 1.1, 1.36, 0.028, 0.024, 8, BRASS, M.METAL); S.tube([[x, 1.33, z - 0.3], [x, 1.35, z - 0.18], [x, 1.3, z - 0.15]], [0.012, 0.012, 0.01], 6, BRASS, M.METAL); S.tube([[x, 1.36, z - 0.3], [x, 1.52, z - 0.31]], [0.014, 0.02], 8, 0x241a14); }
    N.bar(a + 0.1, 0, b - 0.1, 0.95, 0, 0.32, OAK); N.bar(a + 0.05, 0.95, b - 0.05, 1.0, 0, 0.36, DARK); N.rect(a + 0.3, 1.08, b - 0.3, 2.3, 0.02, 0x3a4a48, M.GLASS); N.bar(a + 0.18, 1.0, a + 0.3, 2.42, 0, 0.1, OAK); N.bar(b - 0.3, 1.0, b - 0.18, 2.42, 0, 0.1, OAK); N.bar(a + 0.12, 2.3, b - 0.12, 2.46, 0, 0.16, DARK);
    for (const [y, m] of [[1.0, 26], [1.62, 24]] as const) { if (y > 1.1) N.bar(a + 0.3, y - 0.03, b - 0.3, y, 0.02, 0.2, DARK); for (let i = 0; i < m; i++) { if (r() < 0.12) continue; const x = a + 0.4 + ((b - a - 0.8) * (i + 0.5)) / m, h = 0.2 + 0.08 * r(), w = 0.032 + 0.008 * r(), c = [0x3f6a3c, 0x7a4a1e, 0x8a2a22, 0xc9b27a, 0x2e4a5a, 0xa8762a][Math.floor(r() * 6)], z = z0 + 0.12; S.cyl(x, z, y, y + h * 0.62, w, w, 7, c, M.GLOSS); S.cyl(x, z, y + h * 0.62, y + h * 0.78, w, w * 0.36, 7, c, M.GLOSS, false); S.cyl(x, z, y + h * 0.78, y + h, w * 0.36, w * 0.36, 6, c, M.GLOSS); if (i % 2) S.cyl(x, z, y + 0.05, y + 0.12, w + 0.001, w + 0.001, 7, 0xeee2c4, 0, false); } }
    S.box(24.7, 1.24, z - 0.25, 0.34, 0.28, 0.3, 0x8a6a2c, M.METAL); S.box(24.7, 1.42, z - 0.32, 0.3, 0.1, 0.1, 0x8a6a2c, M.METAL); for (let i = 0; i < 12; i++) S.ball(24.58 + (i % 4) * 0.08, 1.2 + Math.floor(i / 4) * 0.055, z - 0.09, 0.013, 0.013, 0.008, 6, WHITE); for (let i = 0; i < 5; i++) S.cyl(21.75 + i * 0.12, z - 0.12 - (i % 2) * 0.09, 1.1, 1.22, 0.032, 0.036, 9, 0xcfd8d6, M.GLOSS); }
  // On the tables somebody eats at, and salt and napkins on all but his.
  TABLES.forEach((t, i) => { if (!i) return; for (const s of [-1, 1]) S.cyl(t.x + 0.05 * s, t.z + 0.02, TOP, TOP + 0.07, 0.016, 0.013, 7, s > 0 ? WHITE : 0x3a3430); S.box(t.x - 0.11, TOP + 0.045, t.z + 0.02, 0.05, 0.09, 0.11, 0xb8bcbe, M.METAL); if (!TAKEN.includes(i)) return; const c = CHAIRS.find((q) => q.table === i)!, ux = cos(c.a), uz = -sin(c.a), px = c.x + ux * 0.38, pz = c.z + uz * 0.38; S.cyl(px, pz, TOP, TOP + 0.014, 0.1, 0.13, 18, WHITE, M.GLOSS); if (i === 3) for (let k = 0; k < 5; k++) S.ball(px + cos(k * 1.3) * 0.05, TOP + 0.03, pz + sin(k * 1.3) * 0.05, 0.03, 0.02, 0.026, 7, [0xb5653a, 0xd9b45a][k % 2]); if (i === 6) { S.ball(px, TOP + 0.02, pz, 0.07, 0.028, 0.055, 9, 0xd8a24a); S.ball(px + 0.03, TOP + 0.03, pz + 0.05, 0.03, 0.02, 0.03, 7, 0x5f8f3a); } if (i === 7) { S.cyl(px, pz, TOP + 0.014, TOP + 0.05, 0.07, 0.095, 14, WHITE, M.GLOSS, false); S.cyl(px, pz, TOP + 0.03, TOP + 0.04, 0.085, 0.085, 14, 0xb5472a); } S.cyl(px + ux * 0.12 - uz * 0.17, pz + uz * 0.12 + ux * 0.17, TOP, TOP + 0.14, 0.032, 0.038, 10, 0xc98a2a, M.GLOSS); S.cyl(px + ux * 0.12 - uz * 0.17, pz + uz * 0.12 + ux * 0.17, TOP + 0.14, TOP + 0.16, 0.039, 0.039, 10, 0xf6efe0); });
  // Pictures on the walls.
  const frame = (F: Face, u: number, v: number, w: number, h: number, p: (c: C, w: number, h: number) => void) => { F.bar(u - w / 2 - 0.035, v - h / 2 - 0.035, u + w / 2 + 0.035, v + h / 2 + 0.035, 0, 0.03, 0x33211a); art.on(F, art.paint(Math.round(w * 230), Math.round(h * 230), p), u - w / 2, v - h / 2, u + w / 2, v + h / 2, 0.034); };
  const photo = (kind: number) => (c: C, w: number, h: number) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9c8a4'); g.addColorStop(1, '#a8916a'); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = '#4a3a2a'; const man = (x: number, s: number, up = false) => { c.beginPath(); c.arc(x, h * 0.42, s * 0.16, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - s * 0.3, h * 0.95); c.quadraticCurveTo(x - s * 0.32, h * 0.56, x, h * 0.55); c.quadraticCurveTo(x + s * 0.32, h * 0.56, x + s * 0.3, h * 0.95); c.fill(); if (up) { c.lineWidth = s * 0.1; c.strokeStyle = '#4a3a2a'; c.beginPath(); c.moveTo(x + s * 0.2, h * 0.64); c.lineTo(x + s * 0.44, h * 0.22); c.stroke(); } }; if (kind === 0) { man(w * 0.34, h * 0.6, true); c.fillStyle = '#efe4c8'; for (let i = 0; i < 16; i++) { c.save(); c.translate(w * (0.6 + 0.3 * r()), h * (0.12 + 0.5 * r())); c.rotate(r() * 3); c.fillRect(-3, -4, 6, 9); c.restore(); } } else if (kind === 1) { for (let i = 0; i < 5; i++) man(w * (0.14 + 0.18 * i), h * (0.45 + 0.1 * (i % 2))); } else { c.fillRect(w * 0.12, h * 0.24, w * 0.76, h * 0.56); c.fillStyle = '#e8d8b0'; for (let i = 0; i < 6; i++) c.fillRect(w * (0.17 + 0.12 * i), h * 0.34, w * 0.07, h * 0.16); c.fillStyle = '#2a2018'; c.fillRect(w * 0.44, h * 0.58, w * 0.12, h * 0.22); } c.strokeStyle = 'rgba(255,250,230,0.5)'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); };
  frame(N, 17.0, 1.95, 0.6, 0.44, photo(0)); frame(N, 18.1, 1.9, 0.44, 0.56, photo(1)); frame(N, 19.0, 1.98, 0.5, 0.38, photo(2)); frame(N, 26.5, 1.95, 0.62, 0.44, photo(1)); frame(O, -20.2, 1.95, 0.46, 0.58, photo(0));
  frame(N, 20.3, 1.95, 0.72, 0.9, (c, w, h) => { fill(c, w, h, '#23332c'); words(c, 'TODAY', w / 2, h * 0.16, w * 0.6, 26, '#f1ead2', 700); words(c, 'FOOD', w / 2, h * 0.34, w * 0.7, 44, '#f1ead2', 800); words(c, 'TOMORROW', w / 2, h * 0.6, w * 0.7, 26, '#f1ead2', 700); words(c, 'FOOD', w / 2, h * 0.78, w * 0.7, 44, '#f1ead2', 800); });
  frame(W, z1 - 1.05, 1.72, 0.62, 0.4, (c, w, h) => { fill(c, w, h, '#efe4c6'); words(c, 'PLEASE LEAVE', w / 2, h * 0.24, w * 0.86, 19, '#3a2a22', 700); words(c, 'THE CARDS UP THERE.', w / 2, h * 0.5, w * 0.88, 19, '#3a2a22', 700); words(c, 'THEY ARE THINKING.', w / 2, h * 0.76, w * 0.88, 19, '#8a2f26', 700); });
  // Clock without hands, coats on hooks.
  { const u = -22.62; O.ring(u, 2.35, 0, 0.17, 0, 0.03, WHITE, 0, 0, 1, 20); O.ring(u, 2.35, 0.17, 0.205, 0, 0.05, DARK, 0, 0, 1, 20); for (let i = 0; i < 12; i++) O.disc(u + cos(i * 0.5236) * 0.14, 2.35 + sin(i * 0.5236) * 0.14, 0.009, 0.034, 6, 0x2a2420); O.bar(-20.75, 1.62, -19.65, 1.72, 0, 0.03, DARK); for (const [k, h] of [[-20.6, 0x3a4456], [-20.2, 0x6a3a2a], [-19.8, 0x4a4a3a]]) S.tube([O.p(k, 1.66, 0.06), O.p(k, 1.52, 0.09), O.p(k, 1.1, 0.1), O.p(k, 0.72, 0.09)], [[0.05, 0.03], [0.15, 0.06], [0.15, 0.075], [0.18, 0.08]], 9, h, M.FABRIC); }
  const dim = { value: 1 }, still = new THREE.Mesh(bake(S, lamps), bakedMaterial(dim, true)); still.receiveShadow = false; still.name = 'cards-room';
  // Door, hung at its left side seen from the street.
  const D = new Shape(), F = new Face(D, 0, 0, 0, 1, 0), wd = DOOR.w; for (const [G, s] of [[F, 1], [new Face(D, wd, 0, -0.05, -1, 0), 1]] as const) { void s; G.bar(0, 0, wd, DOOR.h, -0.024, 0, 0x5b3423); G.bar(0.12, 0.14, wd - 0.12, 0.86, 0, 0.012, 0x6b4029); G.rect(0.12, 1.0, wd - 0.12, 2.0, 0.003, 0x4a3018, M.GLASS); for (const v of [0.98, 1.98]) G.bar(0.1, v, wd - 0.1, v + 0.04, 0, 0.012, 0x4a2a1c); } for (const z of [0.045, -0.095]) D.ball(wd - 0.07, 1.02, z, 0.026, 0.026, 0.026, 9, BRASS, M.METAL); const leaf = solid(D, true); leaf.position.set(q0, 0, HOUSE.deep - 0.13);
  // The ceiling, once drawn and laid eight times.
  const px = fine ? 1448 : 1024, tex = paint(px, Math.round(px * 1.383), ceiling); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const roof = new THREE.Mesh(new THREE.PlaneGeometry(HOUSE.long - x0, HOUSE.deep - 0.1).rotateX(PI / 2), decalMaterial(tex, 0)); (roof.geometry.getAttribute('uv') as THREE.BufferAttribute).array.forEach((v, i, a) => { a[i] = i % 2 ? v * 2 : v * 4; }); roof.material.userData.own = true; roof.position.set((x0 + HOUSE.long) / 2, top, HOUSE.deep / 2); roof.name = 'cards-ceiling';
  // Some that have stuck to the wall, and stay there.
  const old = new Cards(24, faces); let n = 0; for (let i = 0; i < 19; i++) { const l = old.all[n++], z = z0 + 0.5 + r() * (z1 - z0 - 1), y = 2.05 + r() * 0.85; if (Math.abs(z - SPOT_.z) < 0.34 && y < 2.2) { n--; continue; } l.on = true; l.face = Math.floor(r() * 52); l.p.set(x0 + 0.006, y, z); l.q.setFromEuler(new THREE.Euler(0, PI / 2, (r() - 0.5) * 1.1, 'YXZ')); l.size = 1.35; l.curl = r() * 1.6; l.under = -99; } old.send();
  return { still, leaf, ceiling: roof, old, dim };
}

/** Three people who eat, and do not look up. */
export class Guests {
  readonly all: { p: Person; chair: Chair; at: number }[] = [];
  constructor(people: People) {
    const wear = [{ skin: 0xb57a52, hair: 0x2a211c, top: 0x4a5a6a, low: 0x3a3a3f, wear: 0 }, { skin: 0xe6b893, hair: 0xa9a7a3, top: 0x7a4a3a, low: 0x4a463c, wear: WEAR.longHair }, { skin: 0x7a4e34, hair: 0x1c1815, top: 0x5f6b48, low: 0x2f3440, wear: WEAR.vest }];
    TAKEN.forEach((t, i) => { const chair = CHAIRS.find((c) => c.table === t)!, base = folk(dice(40 + i)), p = people.add({ x: chair.x, y: 0, z: chair.z, yaw: chair.a - PI / 2, scale: 0.97, phase: 0.2 + i * 0.31, folk: { ...base, ...wear[i], accent: 0x3a2f2a } }), one = { p, chair, at: i * 1.7 }; p.pose = (s) => this.eat(one, s); p.phase = 0.2 + i * 0.31; this.all.push(one); });
  }
  private poses = new Map<Person, Pose>();
  /** Fork to the plate, a while of nothing, up to the mouth, chewing. */
  private eat(o: { p: Person; at: number }, s: number): Pose {
    const q = this.poses.get(o.p) ?? { ...seated(0.45), hands: [[0.4, 0.8, 0.1], [0.36, 0.79, -0.16]] as [P3, P3] } as Pose; this.poses.set(o.p, q); const t = (s + o.at * 3) % (7.5 + o.at), up = t < 1 ? t : t < 1.7 ? 1 : max(0, 1 - (t - 1.7) / 0.9), k = up * up * (3 - 2 * up), poke = t > 5 ? 0.012 * sin(t * 9) : 0;
    q.lean = 0.2 - 0.05 * k; q.hands[0] = [0.4 - 0.2 * k, 0.83 + 0.33 * k + poke, 0.1 - 0.05 * k]; q.palm = [[-0.4 * k, k - 1, -0.5], [0, -1, 0.2]]; q.tips = [[0.7 - 0.9 * k, -0.4 + 0.8 * k, -0.6], [0.8, -0.2, 0.55]]; q.grip = [0.75, 0.2]; q.look = this.up > 0 && o.at === 0 ? 0 : 0.55 - 0.2 * k + (t > 2 && t < 4 ? 0.02 * sin(t * 14) : 0); return q;
  }
  /** For so many seconds one of them looks at the wall. */
  up = 0;
  update(dt: number) { this.up -= dt; const a = this.all[0].p; a.look = this.up > 0 ? this.wall : null; }
  private wall = { x: SPOT_.x, y: 1.7, z: SPOT_.z };
}
