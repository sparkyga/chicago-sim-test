import { M } from '../../../game/art';
import { win } from '../../exteriors/facade';
import { blade, box, marquee, write, type Draw, type Place } from '../../exteriors/kit';
import { shaped, tier } from '../../exteriors/masonry';
import { copperCross, type Finial } from './churches';
import { B, CUT, G, GREEN, IRON, letters, RED, rnd, SAND, SLATE, TAU, wide } from './stone';

/** Street fronts: turret, canopies, water tank, old advertisement. */
/** Turret on the corner of a house: eight sides, windows on every floor, a cone, dome or flat top. Put the place on the corner with +x pointing out into the crossing: `k.at(x, z, angle)`. Gives the height of its tip. */
export function cornerTurret(p: Place, o: { x?: number; z?: number; r?: number; /** Its foot, 0 for one that stands on the ground, and the end of its walls. */ y0?: number; y1?: number; floors?: number; top?: 'cone' | 'dome' | 'flat'; rise?: number; wall?: number; code?: number; trim?: number; roof?: number; copper?: boolean; finial?: Finial } = {}) {
  const { x = 0, z = 0, r = 1.8, y0 = 4.2, y1 = 13, top = 'cone', wall = RED, code = B, trim = SAND, copper = false, finial = 'ball' } = o, floors = o.floors ?? Math.max(1, Math.round((y1 - Math.max(0.6, y0)) / 3.5)), rise = o.rise ?? (top === 'cone' ? r * 2 : top === 'dome' ? r * 1.1 : 0.6), roof = o.roof ?? (copper ? GREEN : SLATE), D = p.draw, f = Math.PI / 8, q = r / Math.cos(f), foot = y0 > 1 ? y0 : -0.5, st = (y1 - 0.7 - Math.max(0, y0)) / floors, side = 2 * r * Math.tan(f);
  tier(D, x, z, foot, y1, q, q, 8, wall, code, { turn: f }); if (y0 > 1) { tier(D, x, z, y0 - r * 0.8, y0, q * 0.25, q * 1.04, 8, trim, CUT, { turn: f, foot: true }); tier(D, x, z, y0, y0 + 0.24, q * 1.06, q * 1.06, 8, trim, 0, { turn: f, cap: true }); } else tier(D, x, z, -0.5, 0.7, q * 1.05, q * 1.05, 8, trim, CUT, { turn: f, cap: true });
  tier(D, x, z, y1 - 0.5, y1 - 0.2, q * 1.05, q * 1.12, 8, trim, 0, { turn: f, foot: true }); tier(D, x, z, y1 - 0.2, y1 + 0.06, q * 1.18, q * 1.18, 8, trim, 0, { turn: f, foot: true, cap: true });
  p.block(Array.from({ length: 8 }, (_, i): [number, number] => [x + Math.cos(f + (i / 8) * TAU) * q, z + Math.sin(f + (i / 8) * TAU) * q]), foot, y1);
  // Only the five sides that look at the street have windows.
  for (const i of [-2, -1, 0, 1, 2]) { const a = i * f * 2; p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a); for (let j = 0; j < floors; j++) win(D, 0, Math.max(0, y0) + st * j + 0.85, 0, side * 0.6, st - 1.35, { cols: 1, rows: 2, trim, head: 0.18, lit: rnd(i * 5 + j * 3) > 0.5 }); } p.frame();
  const E = y1 + 0.06, skin = copper ? G : M.SHINGLE; let tip = E + rise;
  if (top === 'cone') tier(D, x, z, E, tip, q * 1.12, 0.04, 8, roof, skin, { turn: f }); else if (top === 'dome') shaped(D, x, z, 8, [[1.05, 0], [0.98, 0.3], [0.78, 0.62], [0.46, 0.86], [0.08, 1]].map(([a, b]): [number, number] => [a * r, E + b * rise]), roof, copper ? 0x6b9480 : roof, { turn: f, code: skin, w: 0.07 }); else { tier(D, x, z, E, tip, q, q, 8, wall, code, { turn: f }); tier(D, x, z, tip, tip + 0.16, q * 1.06, q * 1.06, 8, trim, CUT, { turn: f, foot: true, cap: true }); return tip + 0.16; }
  p.post(x, z, r * 0.45, y1, y1 + rise * 0.6); if (finial !== 'none') { copperCross(p, { x, z, y: tip - 0.06, h: r * 0.55, kind: finial, color: copper ? 0x6b9480 : 0x4a4f4d }); tip += r * 0.55; } return tip;
}

/** Roof over an entrance: 'steel' hangs flat on two rods, 'cloth' is an arched awning on poles that reaches `d` out to the curb. */
export function canopy(p: Place, o: { x?: number; z?: number; w?: number; d?: number; /** Clear height under it. */ y?: number; kind?: 'steel' | 'cloth'; color?: number; ink?: string; name?: string } = {}) {
  const { x = 0, z = 0, kind = 'steel', w = kind === 'steel' ? 4.4 : 2.4, y = kind === 'steel' ? 3.1 : 2.5, name = '', ink = '#f3eedc' } = o, d = o.d ?? (kind === 'steel' ? 1.7 : 3.4), color = o.color ?? (kind === 'steel' ? 0x33383a : 0x24513c), D = p.draw, T = p.thin;
  if (kind === 'steel') {
    D.box(x + d / 2, y + 0.16, z, d, 0.32, w, color, G, 'k'); D.quad([x + 0.1, y - 0.01, z - w / 2 + 0.2], [x + d - 0.2, y - 0.01, z - w / 2 + 0.2], [x + d - 0.2, y - 0.01, z + w / 2 - 0.2], [x + 0.1, y - 0.01, z + w / 2 - 0.2], 0xf1e2bf, M.WINDOW); for (const s of [1, -1]) D.beam([x, y + 1.7, z + s * w * 0.38], [x + d * 0.85, y + 0.3, z + s * w * 0.38], 0.05, IRON); p.bump(x, x + d, z - w / 2, z + w / 2, y, y + 0.32);
    if (name) letters(p, name, x + d + 0.03, y + 0.16, z, wide(name, 0.26, w - 0.3), 0.26, ink, ''); return;
  }
  const n = 6, L = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [y + 0.25 + Math.sin(a) * w * 0.24, z + (Math.cos(a) * w) / 2]; });
  for (let i = 0; i < n; i++) { const [a, b] = [L[i], L[i + 1]]; T.quad([x, a[0], a[1]], [x + d, a[0], a[1]], [x + d, b[0], b[1]], [x, b[0], b[1]], color, M.FABRIC); T.quad([x + d, y + 0.25, z], [x + d, a[0], a[1]], [x + d, b[0], b[1]], [x + d, b[0], b[1]], color, M.FABRIC); }
  for (const s of [1, -1]) { const e = z + (s * w) / 2, g = p.under(x + d - 0.1, e); T.quad([x, y, e], [x + d, y, e], [x + d, y + 0.25, e], [x, y + 0.25, e], color, M.FABRIC); D.cyl(x + d - 0.1, e, g, y + 0.25, 0.035, 0.035, 6, 0xc3a75a, G, false); p.post(x + d - 0.1, e, 0.05, g - 0.2, y); } T.quad([x + d, y, z + w / 2], [x + d, y, z - w / 2], [x + d, y + 0.25, z - w / 2], [x + d, y + 0.25, z + w / 2], color, M.FABRIC);
  if (name) letters(p, name, x + d + 0.03, y + 0.24, z, wide(name, 0.24, w - 0.3), 0.24, ink, '');
}

/** Canopy of a cinema or stage with letter boards on three sides, and an upright sign over it if `up` has letters. */
export function theatreMarquee(p: Place, o: { z?: number; w?: number; d?: number; y?: number; h?: number; name?: string; lines?: string[]; up?: string; body?: number; css?: string } = {}) {
  const { z = 0, w = 7, d = 2.4, y = 3.4, h = 1.7, name = 'THEATRE', lines = ['TONIGHT AT 8'], up = '', body = 0x7a2a26, css = '#7a2a26' } = o; marquee(p, { z, w, d, y, h, name, lines, body, css }); if (up) blade(p, up, { z, y: y + h + 0.8, h: Math.max(3, up.length * 0.95), body, css, color: '#ffe7b0', edge: 0xc9a24a });
}

/** Wooden water tank on steel legs, for a roof `y` high. Gives the height of its tip. */
export function waterTank(p: Place, o: { x?: number; z?: number; y?: number; /** Height of the legs, of the tank, its radius. */ legs?: number; h?: number; r?: number; wood?: number } = {}) {
  const { x = 0, z = 0, y = 0, legs = 4, h = 3.4, r = 1.7, wood = 0x7d6148 } = o, D = p.draw, a = r * 0.72, t = y + legs, rust = 0x4c3b34;
  for (const i of [1, -1]) for (const j of [1, -1]) { D.beam([x + i * a * 1.15, y, z + j * a * 1.15], [x + i * a, t, z + j * a], 0.16, rust, M.STEEL); p.post(x + i * a * 1.1, z + j * a * 1.1, 0.12, y - 0.1, t); }
  for (const [i, j, k, l] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) { D.beam([x + i * a * 1.12, y + legs * 0.12, z + j * a * 1.12], [x + k * a * 1.03, y + legs * 0.88, z + l * a * 1.03], 0.06, rust, M.STEEL); D.beam([x + i * a * 1.08, y + legs * 0.5, z + j * a * 1.08], [x + k * a * 1.08, y + legs * 0.5, z + l * a * 1.08], 0.08, rust, M.STEEL); }
  D.box(x, t + 0.08, z, r * 1.9, 0.16, r * 1.9, rust, M.STEEL); D.cyl(x, z, t + 0.16, t + 0.16 + h, r, r * 0.95, 14, wood, M.BOARDS, false); for (const f of [0.08, 0.25, 0.46, 0.72, 0.94]) D.cyl(x, z, t + 0.13 + h * f, t + 0.2 + h * f, r * (1.02 - 0.05 * f), r * (1.02 - 0.05 * f), 14, 0x3d3632, 0, false);
  const tip = t + 0.16 + h + r * 0.62; D.cyl(x, z, t + 0.1 + h, tip, r * 1.08, 0.05, 14, 0x5d5348, M.SHINGLE); p.block(Array.from({ length: 8 }, (_, i): [number, number] => [x + Math.cos((i / 8) * TAU) * r, z + Math.sin((i / 8) * TAU) * r]), t, t + 0.16 + h); D.beam([x + r + 0.05, y, z], [x + r + 0.05, t + h, z], 0.05, rust, 0); return tip;
}

/** Goods that never were. */
const GOODS: [string, string, string][] = [['FIVE BELLS', 'COFFEE', 'FRESH EVERY MORNING'], ['PRAIRIE STAR', 'OVERALLS', 'WEAR LIKE IRON'], ['NORTHLIGHT', 'LAMP OIL', 'CLEAR AND STEADY'], ['LAKE WIND', 'SOAP', 'FIVE CENTS A CAKE'], ['HOLLOWAY & DAUGHTERS', 'COAL AND ICE', 'WE CARRY IT UP'], ['MERIDIAN', 'BAKING POWDER', 'IT RISES']], OLD = [['#4d6672', '#d8cfb8'], ['#6d4038', '#dccfae'], ['#3f4d42', '#d9cda6'], ['#c4b795', '#5a3b35']];
/** Old advertisement on a brick wall, for something invented. Where the paint has come off the wall shows. Own words: `text`, three lines. */
export function paintedWall(p: Place, o: { x?: number; y?: number; z?: number; w?: number; h?: number; seed?: number; text?: string[] } = {}) {
  const { x = 0.04, y = 7, z = 0, w = 8, h = 5, seed = 0 } = o, s = Math.abs(Math.floor(seed)), t = o.text ?? GOODS[s % 6], [bg, fg] = OLD[(s + Math.floor(s / 6)) % 4];
  const draw: Draw = (c, W, H) => {
    box(c, 0, 0, W, H, bg); box(c, W * 0.03, H * 0.04, W * 0.94, H * 0.012, fg); box(c, W * 0.03, H * 0.945, W * 0.94, H * 0.012, fg);
    const n = t.length; t.forEach((l, i) => write(c, l, W / 2, n === 3 ? H * [0.24, 0.55, 0.83][i] : (H * (i + 0.5)) / n, W * 0.86, n === 3 ? H * [0.2, 0.3, 0.1][i] : (H * 0.55) / n, fg, { weight: 800 }));
    // Weather: brick courses show through as fine gaps, larger patches are gone, most of them at the edges.
    for (let i = 0; i < 420; i++) { const a = rnd(i + s * 71), b = rnd(i + 900 + s * 31), e = Math.min(a, 1 - a, b, 1 - b), k = e < 0.08 ? 2.4 : 1; if (e > 0.08 && i % 3) continue; c.clearRect(a * W, Math.round(b * H * 0.25) * 4, W * 0.012 * k * (0.5 + rnd(i + 50)), H * 0.012 * k); }
  };
  p.board(w, h, draw, x, y, z, { on: true, cut: true, px: Math.min(48, 520 / w), key: `ad:${s}:${t.join()}:${w}` });
}
