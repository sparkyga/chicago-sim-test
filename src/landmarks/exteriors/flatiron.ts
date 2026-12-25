import { M } from '../../game/art';
import { awning, box, lamplight, write, type Draw, type Kit, type Place } from './kit';
import { arc, strip } from './masonry';
import { bar, flat, walls, type XZ } from './roofs';
import { sash } from './windows';

/** The Flat Iron at the six corners, measured in two photographs, one from the street and one from the tower across it: the piers stand
 *  where they really do, so the first bay on North Avenue is wider than the others and the bays on Milwaukee Avenue grow away from the point. */
const B = M.BRICK, CLAY = 0xe9e4d4, LIP = 0xf3efe2, BLACK = 0x1b1c1f, Q = Math.PI / 2, css = '#e9e4d4', DOT = '#26221d', WINE = '#74443f', JOINT = '#b9b19c';
/** Milwaukee Avenue, the wall to the east, North Avenue and the narrow end, from the map. */
const IRON: XZ[] = [[-2263.98, 1067.47], [-2212.47, 1111.93], [-2188.29, 1085.29], [-2188.33, 1063.32], [-2264.07, 1065.26]];
/** Middles of the piers along both streets, in metres from the narrow end. */
const NORTH = [0.5, 8.8, 15.2, 21.35, 27.5, 33.35, 39.25, 45.5, 51.5, 58, 64.6, 70.1, 75.26], MILWAUKEE = [0.5, 5.75, 11.45, 17.5, 23.75, 31.1, 38.4, 45.6, 52.9, 60.2, 67.54];
/** The third floor for whoever builds in there: outline of the house, where its ground is measured, floor and ceiling above that, metres from the narrow end to the middle of the studio doors on Milwaukee Avenue, and the piers on North Avenue. */
export const LOFT = { outline: IRON, ground: [-2265.5, 1066] as XZ, floor: 8.2, top: 11.9, door: (MILWAUKEE[4] + MILWAUKEE[5]) / 2, north: NORTH };

/** A pier of white glazed tile, `w` metres wide: a row of dark squares down each side and a wine-red band between them, broken by a lozenge at every floor. */
const pierArt = (w: number): Draw => (c, W, H) => { // half its height, a lozenge in the middle: every pier has it twice
  const m = W / w, e = Math.min(0.17, w * 0.2) * m, q = 0.115 * m, t = Math.min(0.15, w * 0.14) * m; box(c, 0, 0, W, H, css); c.strokeStyle = JOINT; c.lineWidth = 1; for (let y = 0; y < H; y += m * 0.42) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (const x of [e, W - e]) { box(c, x - q * 0.85, 0, q * 1.7, H, '#f3efe2'); for (let y = m * 0.045; y < H - q; y += H / 24) box(c, x - q / 2, y, q, q, DOT); }
  box(c, W / 2 - t * 0.62, 0, t * 1.24, H, '#8d8672'); box(c, W / 2 - t / 2, 0, t, H, WINE);
  for (const [r, k] of [[0.19, css], [0.13, DOT]] as const) { const u = r * m * Math.min(1, w * 1.1), y = H * 0.46; c.fillStyle = k; c.beginPath(); c.moveTo(W / 2, y - u * 1.9); c.lineTo(W / 2 + u, y); c.lineTo(W / 2, y + u * 1.9); c.lineTo(W / 2 - u, y); c.fill(); }
};
const checks = (c: CanvasRenderingContext2D, x0: number, x1: number, y: number, u: number) => { for (let x = x0, i = 0; x < x1 - u * 0.5; x += u, i++) box(c, x, y + (i % 2 ? u : 0), u, u, DOT); };
/** Panel under a row of windows: plain tiles between two bands of chequers. */
const panelArt: Draw = (c, W, H) => { box(c, 0, 0, W, H, css); c.strokeStyle = JOINT; c.lineWidth = Math.max(1, H * 0.012); for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo((W * i) / 9, H * 0.1); c.lineTo((W * i) / 9, H * 0.9); c.stroke(); } const u = H * 0.085; for (const y of [0.17, 0.66]) { box(c, 0, H * y - u * 0.5, W, u * 3, '#f3efe2'); checks(c, W * 0.01, W * 0.99, H * y, u); } };
/** The frieze between two piers: a field framed in squares with a wine-red roundel. */
const friezeArt: Draw = (c, W, H) => { box(c, 0, 0, W, H, css); const u = H * 0.075, a = H * 0.18, b = H * 0.76; box(c, a, a + u * 1.7, W - a * 2, b - a - u * 2.4, '#ddd6c3'); for (let x = a; x < W - a; x += u * 1.9) { box(c, x, a, u, u, DOT); box(c, x, b, u, u, DOT); } for (let y = a; y < b; y += u * 1.9) for (const x of [a, W - a - u]) box(c, x, y, u, u, DOT); for (const [r, q] of [[0.27, css], [0.24, DOT], [0.2, WINE], [0.12, '#8c5a54']] as const) { c.fillStyle = q; c.beginPath(); c.arc(W / 2, H * 0.51, H * r, 0, 7); c.fill(); } };
/** Leaves that open upwards between two scrolls: on the capitals and in the frieze over every pier. */
const leafArt: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, '#c9c0aa'); c.lineCap = 'round'; const leaf = (x: number, y: number, a: number, l: number, w: number) => { c.save(); c.translate(W * x, H * y); c.rotate(a); for (const [k, q] of [[1.25, '#8d8470'], [1, '#f6f2e6']] as const) { c.fillStyle = q; c.beginPath(); c.moveTo(-W * w * 0.4 * k, 0); c.quadraticCurveTo(-W * w * 1.1 * k, -H * l * 0.6, 0, -H * l * (k > 1 ? 1.06 : 1)); c.quadraticCurveTo(W * w * 1.1 * k, -H * l * 0.6, W * w * 0.4 * k, 0); c.fill(); } c.strokeStyle = '#a79d87'; c.lineWidth = W * 0.012; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -H * l * 0.85); c.stroke(); c.restore(); };
  for (const s of [-1, 1]) { const x = 0.5 + s * 0.36; for (const [r, q] of [[0.15, '#8d8470'], [0.13, '#f6f2e6'], [0.075, '#8d8470'], [0.045, '#f6f2e6']] as const) { c.fillStyle = q; c.beginPath(); c.arc(W * x, H * 0.24, W * r, 0, 7); c.fill(); } }
  for (const s of [-1, 1]) { leaf(0.5 + s * 0.3, 1, s * 0.32, 0.62, 0.085); leaf(0.5 + s * 0.14, 1, s * 0.16, 0.82, 0.08); } leaf(0.5, 1, 0, 0.95, 0.09);
};

const SHOPS: [string, string][] = [['GALLERY', '#e8e4da'], ['PRINTS & FRAMES', '#c94f3a'], ['COFFEE', '#d9a93c'], ['RECORDS', '#3f7f8c'], ['VINTAGE', '#b8453d'], ['PAINTS', '#7d5a94'], ['BARBER', '#d8d2c4'], ['BOOKS & ZINES', '#5b7a4a']];
/** Shop front in black steel: a row of small panes on top, tall ones below, a glass door in one of them, and something in every window. */
const shopArt = (i: number, n: number): Draw => (c, W, H) => {
  const [name, tint] = SHOPS[i % SHOPS.length], u = W / n, door = i % 2 ? n - 2 : 1, frame = '#17191b'; let s = i * 911 + 37; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 4; k++) r();
  box(c, 0, 0, W, H, frame); lamplight(c, 0, H * 0.02, W, H * 0.22, '#5a666a'); lamplight(c, 0, H * 0.26, W, H * 0.7, '#414c50');
  c.save(); c.globalCompositeOperation = 'source-atop'; box(c, 0, H * 0.74, W, H * 0.24, 'rgba(58,48,40,.55)');
  for (let j = 0; j < n; j++) { if (j === door) continue; const x = u * j, k = (i + j) % 4;
    if (k === 0) { c.fillStyle = tint; c.fillRect(x + u * 0.12, H * 0.42, u * 0.76, H * 0.4); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x + u * 0.2, H * 0.5, u * 0.6, H * 0.035); c.fillRect(x + u * 0.2, H * 0.57, u * 0.42, H * 0.025); }
    else if (k === 1) for (let m = 0; m < 5; m++) { c.fillStyle = ['#a24a35', '#3f6a7a', '#c79a45', '#5d6f4a', '#d8cfb8'][Math.floor(r() * 5)]; const h = H * (0.07 + r() * 0.13); c.fillRect(x + u * (0.08 + m * 0.18), H * 0.86 - h, u * 0.13, h); }
    else if (k === 2) { box(c, x + u * 0.08, H * 0.475, u * 0.84, H * 0.012, '#c9c4b6'); for (let m = 0; m < 5; m++) { const v = x + u * (0.2 + m * 0.15), h = H * (0.16 + r() * 0.1); c.fillStyle = [tint, '#2f4350', '#d8cfb8', '#5d6f4a', '#8c4a4a'][(m + i) % 5]; c.beginPath(); c.moveTo(v, H * 0.485); c.lineTo(v + u * 0.085, H * 0.52); c.lineTo(v + u * 0.07, H * 0.52 + h); c.lineTo(v - u * 0.07, H * 0.52 + h); c.lineTo(v - u * 0.085, H * 0.52); c.fill(); } }
    else for (const [a, b, q] of [[0.14, 0.4, 0.3], [0.52, 0.38, 0.34], [0.2, 0.62, 0.55]]) { c.fillStyle = '#ece7db'; c.fillRect(x + u * a, H * b, u * q, H * 0.15); c.fillStyle = ['#a24a35', '#3f6a7a', '#c79a45', '#5d6f4a'][Math.floor(r() * 4)]; c.fillRect(x + u * (a + 0.04), H * (b + 0.02), u * (q - 0.08), H * 0.11); } }
  c.restore(); for (let j = 0; j <= n; j++) box(c, u * j - H * 0.012, 0, H * 0.024, H, frame); box(c, 0, H * 0.235, W, H * 0.028, frame); box(c, 0, H * 0.955, W, H * 0.045, frame);
  box(c, u * door + H * 0.012, H * 0.955, u - H * 0.024, H * 0.03, '#5a666a'); box(c, u * door + u * 0.16, H * 0.3, H * 0.014, H * 0.66, frame); box(c, u * door + u * 0.84, H * 0.3, H * 0.014, H * 0.66, frame); box(c, u * door + u * 0.76, H * 0.6, H * 0.016, H * 0.12, '#c9c4b6');
  const t = door > n / 2 ? 0 : n - 2; const L = name.split(' & '); L.forEach((q, j) => write(c, j ? `& ${q}` : q, u * (t + 0.5), H * (0.335 + j * 0.075), u * 0.8, H * 0.06, '#f4efe2', { lit: true, weight: 700 }));
};
/** The bank at the point, at 1585 N Milwaukee since 2025: a dark band with the name behind the glass, blinds over the desks. */
const bankArt = (n: number): Draw => (c, W, H) => {
  const u = W / n, frame = '#17191b'; box(c, 0, 0, W, H, frame); lamplight(c, 0, H * 0.02, W, H * 0.22, '#5a666a'); lamplight(c, 0, H * 0.26, W, H * 0.7, '#4a5458'); c.save(); c.globalCompositeOperation = 'source-atop';
  box(c, 0, H * 0.3, W, H * 0.13, '#a8323a'); for (let i = 0; i < 9; i++) box(c, 0, H * (0.46 + i * 0.022), W, H * 0.012, 'rgba(226,222,210,.8)'); box(c, 0, H * 0.78, W, H * 0.17, 'rgba(62,48,38,.7)'); c.restore(); write(c, 'WELLS FARGO', W / 2, H * 0.367, W * 0.6, H * 0.07, '#f4d9a0', { lit: true, weight: 800 });
  for (let j = 0; j <= n; j++) box(c, u * j - H * 0.012, 0, H * 0.024, H, frame); box(c, 0, H * 0.235, W, H * 0.028, frame); box(c, 0, H * 0.955, W, H * 0.045, frame);
};
/** The old way in on North Avenue: a sage-green arch over a fan of three panes. */
const archArt: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, css); const sage = '#8d947a'; c.fillStyle = sage; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.36); c.quadraticCurveTo(W / 2, -H * 0.2, W, H * 0.36); c.lineTo(W, H); c.fill();
  c.save(); c.beginPath(); c.moveTo(W * 0.09, H * 0.34); c.quadraticCurveTo(W / 2, -H * 0.06, W * 0.91, H * 0.34); c.closePath(); c.clip(); lamplight(c, 0, 0, W, H * 0.36, '#5a6466'); for (const x of [0.33, 0.67]) box(c, W * x - W * 0.012, 0, W * 0.024, H * 0.4, '#e9e4d4'); c.restore();
  c.strokeStyle = '#e9e4d4'; c.lineWidth = H * 0.02; c.beginPath(); c.moveTo(W * 0.09, H * 0.34); c.quadraticCurveTo(W / 2, -H * 0.06, W * 0.91, H * 0.34); c.closePath(); c.stroke();
  box(c, W * 0.05, H * 0.4, W * 0.9, H * 0.6, '#17191b'); for (const [x, w] of [[0.07, 0.26], [0.35, 0.145], [0.505, 0.145], [0.67, 0.26]]) lamplight(c, W * x, H * 0.43, W * w, H * 0.52, '#414c50'); c.save(); c.globalCompositeOperation = 'source-atop'; box(c, W * 0.09, H * 0.6, W * 0.22, H * 0.3, '#a8323a'); box(c, W * 0.69, H * 0.56, W * 0.22, H * 0.36, '#2f4350'); c.restore(); for (const x of [0.485, 0.51]) box(c, W * x, H * 0.66, W * 0.007, H * 0.12, '#d8cfae');
};
/** Doors to the studios on Milwaukee Avenue. */
const studioArt: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#5c2327'); box(c, W * 0.04, H * 0.05, W * 0.92, H * 0.2, '#6d2b30'); write(c, '1579', W / 2, H * 0.15, W * 0.3, H * 0.1, '#ecd9b0', { lit: true, weight: 700 }); for (const [x, w] of [[0.05, 0.24], [0.32, 0.17], [0.51, 0.17], [0.71, 0.24]]) lamplight(c, W * x, H * 0.3, W * w, H * 0.64, '#4a4a48'); c.save(); c.globalCompositeOperation = 'source-atop'; for (const [x, y] of [[0.08, 0.4], [0.17, 0.4], [0.08, 0.6], [0.17, 0.6], [0.75, 0.42], [0.84, 0.42], [0.79, 0.62]]) { box(c, W * x, H * y, W * 0.075, H * 0.15, '#e6dfcd'); box(c, W * (x + 0.012), H * (y + 0.02), W * 0.05, H * 0.07, x > 0.5 ? '#3f6a7a' : '#a24a35'); } c.restore(); for (const x of [0.475, 0.515]) box(c, W * x, H * 0.55, W * 0.008, H * 0.14, '#d8cfae'); };

/** Sash windows between two piers, narrow ones at both ends and two or three wide ones between them, from y0 to y1. */
function lights(p: Place, z: number, g: number, y0: number, y1: number, seed: number) {
  const D = p.draw, a = 0.6, t = 0.24, wide = g > 6 ? 3 : 2, b = (g - 2 * a - (wide + 3) * t) / wide, h = y1 - y0, rail = y0 + h * 0.54; strip(D, 0.03, z - g / 2, z + g / 2, y0, y1, 0x35414a, seed % 3 ? M.GLASS : M.WINDOW);
  let u = z - g / 2; for (let i = 0; i <= wide + 2; i++) { D.box(0.11, y0 + h / 2, u + t / 2, 0.18, h, t, CLAY, 0, 'ktb'); u += t; if (i === wide + 2) break; const w = i === 0 || i === wide + 1 ? a : b, k = (seed * 7 + i * 5) % 11; strip(D, 0.07, u, u + w, rail - 0.05, rail + 0.05, LIP); if (k < 4) strip(D, 0.045, u + 0.03, u + w - 0.03, k < 2 ? rail : y0 + h * 0.3, y1, [0xe7e0cf, 0xd7cdb8, 0xb9c9c6, 0x9a8579][k]); u += w; }
  D.box(0.1, y1 - 0.05, z, 0.16, 0.1, g, CLAY, 0, 'klr'); if (seed % 7 === 3) { D.box(0.34, y0 + 0.24, z + g * 0.22, 0.5, 0.42, 0.62, 0xb9b6ac, M.LOUVER, 'k'); }
}
/** One street side, `q` 1 when the narrow end is at +z. Shops change with `first`. */
function street(p: Place, l: number, q: number, piers: number[], first: number, special: number) {
  const D = p.draw, Z = (s: number) => q * (l / 2 - s), n = piers.length;
  for (let i = 0; i + 1 < n; i++) {
    const s0 = piers[i] + 0.5, s1 = piers[i + 1] - 0.5, g = s1 - s0, z = Z((s0 + s1) / 2), big = g > 6, w = big ? 7 : 5, k = big ? (i + first) % 3 : 3 + ((i * 3 + first) % 5); // eight fronts in all, or painting them takes too long
    lights(p, z, g, 5.12, 7.66, i * 2 + first); lights(p, z, g, 9.14, 12.08, i * 2 + first + 3);
    const bank = i === 0, art = bank ? bankArt(big ? 5 : 4) : i !== special ? shopArt(k, big ? 5 : 4) : first ? studioArt : archArt; strip(D, 0.03, z - g / 2, z + g / 2, -0.1, 3.64, BLACK); p.board(g, 3.62, art, 0.05, 1.82, z, { px: 54, key: bank ? `iron:bank${w}` : i === special ? `iron:way${first}` : `iron:shop${k}:${w}` });
    if (i !== special) for (let j = 1; j < (big ? 5 : 4); j++) D.box(0.09, 1.8, z - g / 2 + (g * j) / (big ? 5 : 4), 0.12, 3.6, 0.09, BLACK, 0, 'ktb'); if (i !== special) D.box(0.08, 2.76, z, 0.1, 0.1, g, BLACK, 0, 'klr');
    // Two panels, each between a head and a sill.
    for (const [a, b, c, e] of [[3.64, 3.93, 5.02, 5.14], [7.66, 7.98, 9.02, 9.16]]) { D.box(0.15, (a + b) / 2, z, 0.3, b - a, g, CLAY, 0, 'klr'); D.box(0.19, b - 0.04, z, 0.38, 0.08, g, LIP, 0, 'klr'); D.box(0.11, (b + c) / 2, z, 0.22, c - b, g, CLAY, 0, 'ktblr'); p.board(g, c - b, panelArt, 0.235, (b + c) / 2, z, { px: 58, key: `iron:panel${w}` }); D.box(0.19, (c + e) / 2, z, 0.38, e - c, g, LIP, 0, 'klr'); }
    p.board(g, 0.96, friezeArt, 0.375, 12.8, z, { px: 60, key: `iron:frieze${w}` });
  }
  D.box(0.18, 12.7, 0, 0.36, 1.2, l, CLAY, 0, 'k'); D.box(0.21, 12.18, 0, 0.42, 0.14, l + 0.1, LIP, 0, 'k'); D.box(0.21, 13.32, 0, 0.42, 0.08, l + 0.1, LIP, 0, 'k'); D.box(0.13, 13.47, 0, 0.62, 0.2, l + 0.24, LIP);
  piers.forEach((s) => pier(p, Z(s), 1));
}
/** Pier with its black foot and a capital of leaves that leans out. Over it the leaves come once more in the frieze, not on the narrow end. */
function pier(p: Place, z: number, w: number, crest = true) {
  const D = p.draw, r = w / 2, b = r + 0.02, t = r + 0.09, y0 = 11.26, y1 = 12.02, lean = Math.atan2(0.16, y1 - y0); D.box(0.17, 6.3, z, 0.34, 10, w, CLAY, 0, 'ktb'); for (const y of [3.8, 8.76]) p.board(w, 4.96, pierArt(w), 0.355, y, z, { px: 72, key: `iron:pier${w}` }); D.box(0.21, 0.55, z, 0.42, 1.5, w + 0.06, BLACK, 0, 'kb'); D.box(0.19, 1.32, z, 0.4, 0.05, w + 0.04, 0x3a3b3e, 0, 'k'); D.box(0.19, y0 - 0.02, z, 0.42, 0.07, w + 0.06, LIP, 0, 'k');
  D.quad([0.4, y0, z + b], [0.4, y0, z - b], [0.56, y1, z - t], [0.56, y1, z + t], CLAY); for (const s of [1, -1]) { const q = [[0, y0, z + s * b], [0.4, y0, z + s * b], [0.56, y1, z + s * t], [0, y1, z + s * t]]; if (s > 0) D.quad(q[0], q[1], q[2], q[3], CLAY); else D.quad(q[1], q[0], q[3], q[2], CLAY); }
  p.board(w + 0.08, Math.hypot(0.16, y1 - y0), leafArt, 0.49, (y0 + y1) / 2, z, { px: 110, key: 'iron:leaf', lean: -lean }); for (const u of [-0.33, 0, 0.33]) D.quad([0.52, y1 - 0.3, z + (u + 0.1) * w], [0.52, y1 - 0.3, z + (u - 0.1) * w], [0.68, y1 - 0.05, z + (u - 0.13) * w], [0.68, y1 - 0.05, z + (u + 0.13) * w], LIP);
  D.box(0.3, y1 + 0.05, z, 0.62, 0.1, w + 0.24, LIP, 0, 'k'); if (crest) p.board(w * 0.8, 0.86, leafArt, 0.38, 12.76, z, { px: 110, key: 'iron:leaf' });
}

export function flatIron(k: Kit) {
  const y = k.ground(-2265.5, 1066), c = k.at(-2230, 1080, 0, y), D = c.draw, R = IRON.map(([x, z]): XZ => [x + 2230, z - 1080]), len = (i: number) => { const a = IRON[i], b = IRON[(i + 1) % 5]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }, side = (i: number) => { const a = IRON[i], b = IRON[(i + 1) % 5]; return k.wall(a[0], a[1], b[0], b[1], y); };
  walls(D, R, -0.8, 13.3, CLAY); flat(D, R, 12.5, 0x8f8d86);
  // Solid below and above. The third floor is hollow, with walls 35 cm thick: people play golf there (lawn/flatiron.ts).
  c.block(R, -0.8, LOFT.floor); c.block(R, LOFT.top, 12.5);
  R.forEach((a, i) => { const b = R[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: XZ = [((b[1] - a[1]) / l) * 0.35, (-(b[0] - a[0]) / l) * 0.35], m: XZ = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = Math.sign((8 - m[0]) * n[0] + (2 - m[1]) * n[1]); c.block([a, b, [b[0] + n[0] * s, b[1] + n[1] * s], [a[0] + n[0] * s, a[1] + n[1] * s]], LOFT.floor, LOFT.top); });
  // Behind the parapet: a brick house over the stairs, fans and coolers beside it, a chimney at the far corner.
  R.forEach((a, i) => { const b = R[(i + 1) % 5], l = len(i); D.quad([b[0], 12.45, b[1]], [a[0], 12.45, a[1]], [a[0], 13.3, a[1]], [b[0], 13.3, b[1]], 0x9d9688, B); const h = Math.hypot(a[0], a[1]), q = 1 - 0.3 / h; c.block([a, b, [b[0] * q, b[1] * q], [a[0] * q, a[1] * q]], 12.4, l > 3 ? 13.5 : 13.5); });
  { const x0 = 5.5, z0 = -5.5, w = 14, d = 11; c.box(x0 + w / 2, 14.7, z0 + d / 2, w, 4.6, d, 0x8c8177, B, 'b'); D.box(x0 + w / 2, 17.05, z0 + d / 2, w + 0.2, 0.14, d + 0.2, 0xc9c2b2); c.frame(x0, 0, z0 + d / 2, Math.PI); for (const e of [3.6, -3.6]) { strip(D, 0.03, e - 0.35, e + 0.35, 14.6, 15.9, 0x35414a, M.WINDOW); arc(D, 0, 15.9, e, 0.35, 0.55, 0.08, 0xc9c2b2, 0, 0, Math.PI, 6); D.box(0.06, 14.52, e, 0.16, 0.12, 1, 0xc9c2b2, 0, 'k'); } D.box(0.05, 13.55, 0, 0.08, 2.1, 1, 0x4a4b4c, 0, 'k'); c.frame(); for (const [z, s] of [[-4.2, 1], [-2.6, 1], [2.4, 1.3], [4.4, 1]]) { c.box(x0 - 1.7, 12.5 + s * 0.5, z, 1.1, s, 1.1, 0x8f9394, M.LOUVER, 'b'); D.cyl(x0 - 1.7, z, 12.5 + s, 12.56 + s, 0.4, 0.4, 10, 0x3a3d3e); } }
  c.box(-15, 13.4, -7.6, 1.8, 1.8, 1.6, 0x9a9d9c, 0, 'b'); D.box(-15, 12.65, -7.6, 2.6, 0.3, 2.4, 0x5a5b5a, 0, 'b'); c.box(35.6, 14.1, -9.6, 1.9, 3.4, 1.9, 0xa8957a, B, 'tb'); D.box(35.6, 15.5, -9.6, 1.94, 1.2, 1.94, 0x9a5a44, B, 'tb'); D.box(35.6, 16.15, -9.6, 2.1, 0.14, 2.1, 0xb9b2a2); for (const [x, z] of [[24, 6], [30, 2]]) { c.box(x, 12.75, z, 4.4, 0.6, 2.6, 0x9a958a, 0, 'b'); for (const e of [1, -1]) { const P = (u: number, v: number, h: number) => [x + u * 2.2 * e, h, z + v * e]; D.quad(P(-1, 1.3, 13.05), P(1, 1.3, 13.05), P(1, 0, 13.8), P(-1, 0, 13.8), 0x58686f, M.GLASS); D.quad(P(1, 1.3, 13.05), P(1, -1.3, 13.05), P(1, 0, 13.8), P(1, 0, 13.8), 0x9a958a); for (const u of [-1, -0.5, 0, 0.5, 1]) bar(D, P(u, 1.32, 13.07), P(u, 0, 13.84), 0.07, 0xc9c6bd); } }
  // Seams of the roofing, vents, a hatch and one more row of coolers.
  for (const [a, b, z] of [[-22, 4, -9], [-10, 34, -11.8], [20, 37, -6.5], [8, 30, 10], [2, 18, 14.5]]) D.quad([a, 12.52, z + 0.12], [b, 12.52, z + 0.12], [b, 12.52, z - 0.12], [a, 12.52, z - 0.12], 0x5c5b57);
  for (const [x, z] of [[-6, -9], [-1, 8], [12, 11], [22, -9], [31, -12.4], [36, 0]]) { D.cyl(x, z, 12.5, 13.2, 0.16, 0.16, 8, 0xa9aaa6); D.cyl(x, z, 13.2, 13.32, 0.28, 0.2, 8, 0xa9aaa6); } c.box(25, 12.95, -4.4, 1.4, 0.9, 1.2, 0x7f8282, 0, 'b'); for (const z of [9.6, 11.4]) c.box(16, 13.05, z, 1.3, 1.1, 1.1, 0x9b9f9f, M.LOUVER, 'b');
  street(side(0), len(0), 1, MILWAUKEE, 1, 4); street(side(3), len(3), -1, NORTH, 0, 1);
  // Milwaukee Avenue: a red marquee over the doors to the studios. North Avenue: an awning far down the street.
  { const m = side(0), z = len(0) / 2 - 27.4, E = m.draw; m.box(1.15, 3.52, z, 2.3, 0.62, 5.6, 0x7a2a2f, 0); E.box(1.15, 3.86, z, 2.4, 0.08, 5.7, 0xd9d2c0); E.box(1.15, 3.2, z, 2.1, 0.03, 5.3, 0xf3e6c4, M.LAMP, 't'); for (const e of [2.4, -2.4]) bar(E, [0.36, 5.7, z + e], [2.1, 3.9, z + e], 0.05, BLACK); m.board(5.2, 0.44, (q, W, H) => { box(q, 0, 0, W, H, '#7a2a2f'); write(q, 'FLAT IRON ARTS BUILDING', W / 2, H / 2, W * 0.94, H * 0.72, '#f3e6c4', { lit: true, weight: 700 }); }, 2.32, 3.52, z, { px: 110 }); for (const a of [Q, -Q]) m.board(2, 0.44, (q, W, H) => { box(q, 0, 0, W, H, '#7a2a2f'); write(q, '1579', W / 2, H / 2, W * 0.5, H * 0.72, '#f3e6c4', { lit: true, weight: 700 }); }, 1.15, 3.52, z + (a > 0 ? -2.82 : 2.82), { a, px: 90, key: 'iron:1579' }); }
  awning(side(3), 72.7 - len(3) / 2, 4, 2.9, 1.2, 0x33404a);
  // Common brick towards the alley, with old sash windows.
  for (const i of [1, 2]) { const q = side(i), l = len(i), n = Math.floor(l / 4); q.draw.box(0.04, 6.3, 0, 0.08, 13.8, l, 0xa99e93, B, 'k'); q.draw.box(0.05, 13.25, 0, 0.4, 0.16, l, 0xcfc8b6); for (let j = 0; j < n; j++) for (const h of [5.6, 9.4]) { const z = -l / 2 + (l * (j + 0.5)) / n; sash(q.draw, 0.08, h, z, 1.2, 2, 0xd2c8b4, (i + j) % 3 === 0); arc(q.draw, 0.08, h + 1.9, z, 0.72, 0.95, 0.04, 0x968678, 0, 0.75, Math.PI - 0.75, 4); } for (const f of [0.2, 0.7]) { q.draw.box(0.1, 1.2, -l / 2 + l * f, 0.06, 2.4, 1.1, 0x4a4f50, 0, 'k'); q.draw.box(0.09, 1.1, -l / 2 + l * (f + 0.13), 0.06, 2.9, 2.6, 0x7e8280, M.CORRUGATED, 'k'); } q.draw.cyl(0.18, l / 2 - 0.5, -0.2, 12.9, 0.07, 0.07, 6, 0x6f6a60, 0, false); }
  // The point: a pier at each edge, one window on every floor, a shield and a panel of chequers between them.
  const e = side(4), E = e.draw, l = len(4), g = 0.95; for (const s of [1, -1]) pier(e, s * (l / 2 - 0.3), 0.7, false);
  strip(E, 0.05, -g / 2, g / 2, -0.1, 3.7, BLACK); e.board(g, 3.6, (q, W, H) => { box(q, 0, 0, W, H, '#17191b'); lamplight(q, W * 0.07, H * 0.02, W * 0.86, H * 0.2, '#5a666a'); lamplight(q, W * 0.07, H * 0.25, W * 0.86, H * 0.72, '#414c50'); q.save(); q.globalCompositeOperation = 'source-atop'; box(q, W * 0.07, H * 0.4, W * 0.86, H * 0.34, '#2c3f66'); q.restore(); write(q, 'STUDIOS', W / 2, H * 0.5, W * 0.72, H * 0.1, '#f4efe2', { lit: true }); write(q, 'UPSTAIRS', W / 2, H * 0.6, W * 0.72, H * 0.08, '#f4efe2', { lit: true }); }, 0.07, 1.82, 0, { px: 110 });
  for (const [y0, y1] of [[5.06, 7.6], [9.2, 11.95]]) { strip(E, 0.05, -g / 2, g / 2, y0, y1, 0x35414a, M.WINDOW); strip(E, 0.08, -g / 2, g / 2, y0 + (y1 - y0) * 0.52, y0 + (y1 - y0) * 0.56, LIP); for (const s of [1, -1]) E.box(0.1, (y0 + y1) / 2, s * (g / 2 - 0.04), 0.12, y1 - y0, 0.08, CLAY, 0, 'ktb'); }
  for (const [y0, y1] of [[3.66, 5.02], [7.62, 9.16]]) { E.box(0.12, (y0 + y1) / 2, 0, 0.24, y1 - y0, g, CLAY, 0, 'klr'); for (const v of [y0 + 0.1, y1 - 0.06]) E.box(0.2, v, 0, 0.42, 0.14, g + 0.1, LIP, 0, 'k'); e.board(g, y1 - y0 - 0.32, y0 < 4 ? (q, W, H) => { leafArt(q, W, H); q.fillStyle = '#d3ccb8'; q.strokeStyle = '#a49b86'; q.lineWidth = W * 0.03; q.beginPath(); q.moveTo(W * 0.3, H * 0.2); q.lineTo(W * 0.7, H * 0.2); q.quadraticCurveTo(W * 0.72, H * 0.66, W * 0.5, H * 0.86); q.quadraticCurveTo(W * 0.28, H * 0.66, W * 0.3, H * 0.2); q.fill(); q.stroke(); } : (q, W, H) => { box(q, 0, 0, W, H, css); for (let j = 0; j < 12; j++) for (const x of [0.1, 0.2, 0.8, 0.9]) box(q, W * (x - 0.035), H * (0.05 + j * 0.078) + (x === 0.1 || x === 0.9 ? 0 : H * 0.039), W * 0.07, H * 0.039, DOT); q.strokeStyle = '#a49b86'; q.lineWidth = W * 0.02; q.strokeRect(W * 0.3, H * 0.12, W * 0.4, H * 0.76); }, 0.25, (y0 + y1) / 2, 0, { px: 120 }); }
  E.box(0.18, 12.7, 0, 0.36, 1.2, l + 0.5, CLAY, 0, 'k'); E.box(0.21, 12.18, 0, 0.42, 0.14, l + 0.6, LIP, 0, 'k'); E.box(0.21, 13.32, 0, 0.42, 0.08, l + 0.6, LIP, 0, 'k'); E.box(0.13, 13.47, 0, 0.62, 0.2, l + 0.72, LIP); e.board(l + 0.3, 0.98, friezeArt, 0.375, 12.76, 0, { px: 90, key: 'iron:pointfrieze' });
}
