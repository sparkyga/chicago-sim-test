import { M } from '../../game/art';
import { awning, box, front, lamplight, marquee, SERIF, windows, write, type Draw, type Kit } from './kit';
import { fascia, ground } from './lakeview';
import { parkSign } from './northside';
import { band, roofed, walls, type XZ } from './roofs';

const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2;

/** Shop window full of books, spines out. */
const shelves: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, '#1f2c26'); lamplight(c, W * 0.03, H * 0.04, W * 0.94, H * 0.92, '#5a4a34');
  let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, C = ['#8c2f2a', '#2f4f7a', '#3f6b4a', '#c79a35', '#e6dcc4', '#5a3a5f', '#1f1f22', '#b8653a'];
  c.save(); c.globalCompositeOperation = 'source-atop';
  for (let s = 0; s < 4; s++) { const y0 = H * (0.08 + s * 0.215), h = H * 0.185; for (let x = W * 0.05; x < W * 0.93;) { const w = W * (0.012 + r() * 0.016), t = h * (0.72 + r() * 0.26); if (r() < 0.93) { c.fillStyle = C[Math.floor(r() * 8)]; c.fillRect(x, y0 + h - t, w, t); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + w * 0.25, y0 + h - t * 0.8, w * 0.5, t * 0.12); } x += w + 1; } c.fillStyle = '#3b2a1c'; c.fillRect(W * 0.03, y0 + h, W * 0.94, H * 0.018); }
  c.restore();
};
export function myopic(k: Kit) {
  const p = k.wall(-2220.6, 1131.2, -2232.4, 1121.5), D = p.draw, z = 2.6;
  ground(p, z, 9.6, 3.9, 'bdb', { wall: '#24483a', frame: '#13261f', base: '#1b352b', solid: 0x24483a });
  for (const s of [1, -1]) p.board(3, 2.5, shelves, 0.13, 1.75, z + s * 3.05, { key: 'books', px: 110 });
  fascia(p, 'MYOPIC BOOKS', z, 4.45, 9.4, 0.95, '#f4e9c8', '#24483a', { lit: true, out: 0.25, font: SERIF, weight: 700 });
  // A pair of spectacles for a sign.
  const y = 6.6, X = 1.15, ring = (cy: number) => { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, b = ((i + 1) / 18) * Math.PI * 2; D.beam([X + Math.cos(a) * 0.62, cy + Math.sin(a) * 0.62, z], [X + Math.cos(b) * 0.62, cy + Math.sin(b) * 0.62, z], 0.12, 0x1a1a1a, G); } D.tube([[X, cy, z - 0.02], [X, cy, z + 0.02]], [0.58, 0.58], 18, 0xcfe3ea, G); };
  ring(y - 0.78); ring(y + 0.78); D.beam([X + 0.2, y - 0.18, z], [X + 0.2, y + 0.18, z], 0.12, 0x1a1a1a, G); D.beam([0, y + 1.62, z], [X, y + 1.62, z], 0.08, 0x24282a); D.beam([X, y + 1.3, z], [X, y + 1.64, z], 0.05, 0x24282a);
}

/** The Flat Iron: a white terra cotta wedge, sharp end towards the six corners. */
export function flatIron(k: Kit) {
  const s = k.wall(-2264, 1067.5, -2212.5, 1111.9), clay = 0xe6dfcd;
  const dress = (p: ReturnType<Kit['wall']>, l: number, z: number, name: string) => {
    const D = p.draw; D.box(0.25, 12.1, 0, 0.7, 0.6, l, clay, CUT, 'k'); D.box(0.4, 12.6, 0, 1.05, 0.26, l, 0xf0eadb, 0, 'k'); D.box(0.12, 4.75, 0, 0.36, 0.4, l, clay, CUT, 'k');
    for (let i = 0, n = Math.floor(l / 5.2); i <= n; i++) { const u = -l / 2 + (l * i) / n; D.box(0.08, 8.5, Math.max(-l / 2 + 0.4, Math.min(l / 2 - 0.4, u)), 0.26, 7.2, 0.7, clay, CUT, 'k'); }
    D.box(0.2, 13.4, z, 0.4, 1.5, 15, clay, CUT, 'b'); p.board(14.4, 1.15, (c, W, H) => { box(c, 0, 0, W, H, '#e6dfcd'); write(c, name, W / 2, H / 2, W * 0.96, H * 0.86, '#2c4a5f', { weight: 800 }); }, 0.415, 13.4, z, { px: 66 });
  };
  dress(s, 67.4, 24, 'FLAT IRON ARTS BUILDING');
  const n = k.wall(-2188.3, 1063.3, -2264.1, 1065.3); dress(n, 75.2, -28, 'FLAT IRON ARTS BUILDING');
  // The nose, with a crest and a flag.
  const e = k.at(-2263.4, 1066.6, Math.PI - 0.32), D = e.draw; e.column(0, 0, -0.2, 14.2, 1.35, clay, CUT, 18); band(D, 0, 0, 11.8, 12.4, 1.75, 1.75, 18, clay); band(D, 0, 0, 12.4, 12.75, 2, 2, 18, 0xf0eadb); band(D, 0, 0, 4.5, 4.95, 1.62, 1.62, 18, clay); band(D, 0, 0, 14.2, 14.6, 1.6, 1.6, 18, 0xf0eadb); D.ball(0, 14.6, 0, 1.35, 1.1, 1.35, 16, 0x6f9482, G, 0, 1); D.cyl(0, 0, 15.6, 20, 0.07, 0.04, 8, 0xc3c8ca, G);
  e.board(1.9, 1.2, (c, W, H) => { box(c, 0, 0, W, H, '#ffffff'); box(c, 0, H / 6, W, H / 6, '#8fcbe8'); box(c, 0, (H * 4) / 6, W, H / 6, '#8fcbe8'); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = H * (i % 2 ? 0.06 : 0.135); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(a) * r, H / 2 - Math.cos(a) * r); } c.fill(); } }, -1, 19.3, 0, { a: Q, both: true, px: 70 });
  for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.55; e.board(0.85, 2, (c, W, H) => { box(c, 0, 0, W, H, '#cfc6b0'); lamplight(c, W * 0.12, H * 0.05, W * 0.76, H * 0.9); box(c, 0, H * 0.48, W, H * 0.04, '#cfc6b0'); }, Math.cos(a) * 1.36, 7, -Math.sin(a) * 1.36, { a, key: 'nose' }); e.board(0.85, 1.8, (c, W, H) => { box(c, 0, 0, W, H, '#cfc6b0'); lamplight(c, W * 0.12, H * 0.05, W * 0.76, H * 0.9); box(c, 0, H * 0.48, W, H * 0.04, '#cfc6b0'); }, Math.cos(a) * 1.36, 10.2, -Math.sin(a) * 1.36, { a, key: 'nose2' }); }
}
/** The hotel at the foot of the tower. Its crown is drawn with the steeples. */
export function robey(k: Kit) {
  const p = k.wall(-2351.3, 1047.1, -2323, 1046.2), D = p.draw, st = 0xd6cab0;
  p.box(0.12, 2.5, 0, 0.24, 5.6, 28, st, M.STONE, 'k'); D.box(0.2, 5.4, 0, 0.5, 0.34, 28.2, 0xe6dcc6, CUT, 'k'); p.board(27, 4.4, front('wwwdwww', { wall: '#d6cab0', frame: '#23262a', base: '#8f8573' }), 0.25, 2.25, 0, { px: 36 });
  p.box(1.1, 3.9, 0, 2.2, 0.3, 5.4, 0x1b1c1e); p.board(4.6, 0.8, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'THE ROBEY', W / 2, H / 2, W * 0.96, H * 0.92, '#fff4d8', { lit: true }); }, 2.1, 4.5, 0, { px: 90 }); D.box(2.06, 4.5, 0, 0.05, 0.9, 4.8, 0x1b1c1e);
  // Upright piers all the way up the wedge, as on the real thing.
  for (const w of [[-2351.3, 1047.1, -2323, 1046.2], [-2322.5, 1043.9, -2340.3, 1028.4]]) { const q = k.wall(w[0], w[1], w[2], w[3], p.y), l = Math.hypot(w[2] - w[0], w[3] - w[1]), n = Math.round(l / 3.1); for (let i = 0; i <= n; i++) q.draw.box(0.14, 22.5, Math.max(-l / 2 + 0.4, Math.min(l / 2 - 0.4, -l / 2 + (l * i) / n)), 0.32, 33.6, 0.62, st, CUT, 'kb'); }
}

export function rainbo(k: Kit) {
  const p = k.wall(-2270.6, 1918.7, -2271.2, 1882), z = 7.2, C = ['#ff5a4d', '#ffb02e', '#ffe45c', '#63d471', '#54b6ff', '#c986ff'];
  ground(p, z, 9.4, 3.7, 'bdb', { wall: '#201c1f', frame: '#0e0c0d', base: '#2c272a', solid: 0x201c1f });
  // Glass block on both sides of the door.
  const blocks: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#3a4548'); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) lamplight(c, (W * (i + 0.07)) / 9, (H * (j + 0.07)) / 7, (W * 0.86) / 9, (H * 0.86) / 7, (i + j) % 3 ? '#8fa9ad' : '#7a979c'); };
  for (const s of [1, -1]) p.board(2.7, 1.9, blocks, 0.13, 1.95, z + s * 3, { key: 'gb', px: 90 });
  p.draw.box(0.3, 4.75, z, 0.6, 1.8, 8.6, 0x17131a, 0, 'k');
  p.board(8.4, 1.6, (c, W, H) => { box(c, 0, 0, W, H, '#17131a'); C.forEach((q, i) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.4; c.lineWidth = H * 0.045; const arc = () => { c.beginPath(); c.arc(W * 0.14, H * 0.86, H * (0.72 - i * 0.075), Math.PI, 0); c.stroke(); }; arc(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.strokeStyle = q; arc(); c.restore(); }); write(c, 'RAINBO', W * 0.47, H * 0.5, W * 0.4, H * 0.66, '#ff6a5a', { lit: true }); write(c, 'CLUB', W * 0.82, H * 0.5, W * 0.24, H * 0.66, '#7cd0ff', { lit: true }); }, 0.62, 4.75, z, { px: 90 });
}

export function chopin(k: Kit) {
  const p = k.wall(-1388.5, 1863.3, -1402.8, 1863.6), D = p.draw, cream = 0xe5dbc3, css = '#e5dbc3';
  p.box(0.15, 4.2, 0, 0.3, 9, 14.2, cream, CUT, 'k'); D.box(0.25, 8.6, 0, 0.8, 0.4, 14.6, 0xf0e8d6);
  // Curved gable.
  const N = 10, q = (i: number, x: number) => { const t = (Math.PI * i) / N; return [x, 8.8 + Math.sin(t) * 2.3, -Math.cos(t) * 5]; };
  for (let i = 0; i < N; i++) { D.quad([0.3, 8.8, 0], [0.3, 8.8, 0], q(i, 0.3), q(i + 1, 0.3), cream, CUT); D.quad([0, 8.8, 0], [0, 8.8, 0], q(i + 1, 0), q(i, 0), cream); D.quad(q(i, 0.45), q(i + 1, 0.45), q(i + 1, -0.1), q(i, -0.1), 0xf0e8d6, 0, true); }
  p.board(5.6, 1, (c, W, H) => { box(c, 0, 0, W, H, css); write(c, 'CHOPIN 1918', W / 2, H / 2, W * 0.9, H * 0.82, '#6a4a3c', { font: SERIF, weight: 700 }); }, 0.315, 9.6, 0, { px: 90 });
  p.board(13.4, 2.6, windows(5, { wall: css, trim: '#cdbf9f', arch: true, lit: 0.6, w: 0.5, top: 0.1, foot: 0.92 }), 0.315, 7.0, 0, { px: 60 });
  p.board(13.6, 3.4, front('pwddwp', { wall: css, frame: '#5a1f22', base: '#8f8573', posters: ['#8c2f3c', '#2f4f7a'] }), 0.315, 1.7, 0, { px: 64 });
  marquee(p, { w: 8.6, d: 2.2, y: 3.5, h: 1.7, name: 'CHOPIN THEATRE', lines: ['TONIGHT ON TWO STAGES'], body: 0x6b1f26, css: '#6b1f26', face: '#ffe7b0' });
}

/** The old salt works: one long roof with the name on both slopes, and the brick stack. */
export function saltShed(k: Kit) {
  const y = k.ground(-768, 1437), p = k.at(-766.8, 1452, 0.016, y), e = 12.9 - y, H = 10.2, R = e + 5.8, blue = 0x35506e, css = '#35506e', L = 33.2;
  roofed(p, [-L, 0], [L, 0], H, e, R, blue, M.CORRUGATED, { wall: 0xb9ae98, wallCode: M.CORRUGATED, over: 0.35 });
  const lean = Math.atan2(H, R - e);
  for (const s of [1, -1]) p.board(56, 7.6, (c, W, h) => { box(c, 0, 0, W, h, css); write(c, 'THE SALT SHED', W / 2, h / 2, W * 0.98, h * 0.94, '#f7f4ea', { lit: true, weight: 900 }); }, 0, (e + R) / 2 + 0.07, s * (H / 2 + 0.04), { a: -s * Q, lean, px: 17 });
  // Brick and steel doors at street level, where the map has shops.
  for (const [w, doors] of [[[-733.3, 1440.5, -800.3, 1442.1], [-26, -13, 0, 13, 26]], [[-800.3, 1442.1, -800.2, 1458.1], [0]]] as [number[], number[]][]) {
    const q = k.wall(w[0], w[1], w[2], w[3]), l = Math.hypot(w[2] - w[0], w[3] - w[1]), S = q.draw;
    q.block([[0, -l / 2], [0.2, -l / 2], [0.2, l / 2], [0, l / 2]], -0.4, 4);
    S.box(0.06, 2.1, 0, 0.12, 5.1, l, 0x9b6f5c, B, 'kb'); S.box(0.09, 0.2, 0, 0.18, 1, l + 0.04, 0xb0a48e, CUT, 'kb');
    for (const z of doors) { S.box(0.12, 1.9, z, 0.12, 4, 5, 0xb0a48e, CUT, 'kb'); S.box(0.2, 1.75, z, 0.06, 3.6, 4.4, 0x3f5a74, M.CORRUGATED, 'kb'); }
  }
  // Sign over the gate on Elston Avenue.
  fascia(k.wall(-800.3, 1442.1, -800.2, 1458.1), 'THE SALT SHED', 0, 6.1, 14, 1.9, '#f7f4ea', '#35506e', { lit: true, out: 0.35 }); awning(k.wall(-800.3, 1442.1, -800.2, 1458.1), 0, 8, 3.3, 1.8, 0x35506e);
  // The stack, 32 m of brick.
  const c = k.at(-797.4, 1476.5), S = c.draw, b = 0x9b5d4a; S.cyl(0, 0, -0.4, 2.2, 1.9, 1.85, 20, 0xb0a48e, CUT); S.cyl(0, 0, 2.2, 30.4, 1.65, 1.12, 20, b, B, false); band(S, 0, 0, 30.4, 31, 1.35, 1.4, 20, b, B); band(S, 0, 0, 31, 31.7, 1.55, 1.5, 20, 0xb0a48e, CUT); S.cyl(0, 0, 31.72, 31.74, 0.9, 0.9, 16, 0x1c1a19); for (const h of [8, 14, 20, 26]) S.cyl(0, 0, h, h + 0.12, 1.68 - (h - 2.2) * 0.0188, 1.68 - (h - 2.2) * 0.0188, 20, 0x3a3f41, G, false); c.post(0, 0, 1.85, -0.5, 6); c.post(0, 0, 1.4, 6, 31.7);
}

/** An old frame house among truck yards, with a sign from a beer company's better days. */
export function hideout(k: Kit) {
  const p = k.at(-1038.75, 692.15, Math.atan2(-0.88, 0.48), k.ground(-1037.5, 694.5)), D = p.draw, w = 0xdcd8cc, trim = 0x7a2a26, L = 30;
  p.box(-L / 2, 2.9, 0, L, 6.6, 7.7, w, M.BOARDS, 'tb'); roofed(p, [0, 0], [-L, 0], 3.85, 6.2, 8.9, 0x6b625a, M.SHINGLE, { wall: w, wallCode: M.BOARDS, over: 0.35 });
  D.box(-L / 2, 0.1, 0, L + 0.1, 0.8, 7.8, 0x9c9488, CUT, 'tb'); for (const s of [1, -1]) D.box(0.03, 3.1, s * 3.78, 0.12, 6.4, 0.22, trim);
  const pane = (y: number, z: number, W: number, h: number, on = true) => { D.box(0.06, y + h / 2, z, 0.12, h + 0.3, W + 0.3, trim, 0, 'k'); p.board(W, h, (c, a, b) => { box(c, 0, 0, a, b, '#efe9da'); if (on) lamplight(c, a * 0.06, b * 0.04, a * 0.88, b * 0.92); else box(c, a * 0.06, b * 0.04, a * 0.88, b * 0.92, '#2b343b'); box(c, a * 0.47, 0, a * 0.06, b, '#efe9da'); box(c, 0, b * 0.48, a, b * 0.05, '#efe9da'); }, 0.135, y + h / 2, z, { key: `hd${W}${on}` }); };
  for (const z of [-2.1, 0, 2.1]) pane(4.1, z, 0.95, 1.5, z !== 0); pane(6.9, 0, 0.8, 0.9, false); pane(1.1, 2.3, 1.5, 1.5); pane(1.1, -2.3, 1.5, 1.5); D.box(0.06, 1.15, 0, 0.12, 2.4, 1.3, trim); D.box(0.13, 1.1, 0, 0.06, 2.15, 1, 0x3a2a20, M.BOARDS); D.box(0.17, 1.55, 0, 0.04, 0.7, 0.6, 0x2b343b, M.GLASS);
  for (const s of [1, -1]) for (const x of [-4, -9.5, -15, -21, -26]) { p.frame(x, 0, s * 3.85, -s * Q); D.box(0.05, 2.1, 0, 0.1, 1.9, 1.3, trim, 0, 'k'); D.box(0.11, 2.1, 0, 0.04, 1.6, 1, 0x2b343b, M.GLASS, 'k'); D.box(0.14, 2.1, 0, 0.03, 0.08, 1, trim, 0, 'k'); if (x > -16) { D.box(0.05, 4.9, 0, 0.1, 1.6, 1.1, trim, 0, 'k'); D.box(0.11, 4.9, 0, 0.04, 1.3, 0.8, 0x2b343b, M.GLASS, 'k'); } } p.frame();
  D.quad([0.05, 3.5, 3.7], [1.7, 2.9, 3.7], [1.7, 2.9, -3.7], [0.05, 3.5, -3.7], 0x6b625a, M.SHINGLE, true); for (const z of [-3.6, 3.6]) { D.beam([1.6, 0, z], [1.6, 2.92, z], 0.12, trim); p.post(1.6, z, 0.1, 0, 2.9); }
  // The sign hangs over the sidewalk; a string of lamps runs along the porch.
  D.box(1.25, 4.9, 3.1, 2.1, 1.35, 0.3, 0xf4f1e8); D.box(0.1, 5.4, 3.1, 0.3, 0.1, 0.1, 0x24282a); for (const s of [1, -1]) p.board(2, 1.25, (c, W, H) => { box(c, 0, 0, W, H, '#8c1f22'); c.save(); c.globalAlpha = 1; c.clearRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9); c.globalAlpha = 0.62; c.fillStyle = '#f7f2e4'; c.fillRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9); c.restore(); write(c, 'THE', W / 2, H * 0.24, W * 0.4, H * 0.18, '#1f3f7a', { weight: 800 }); write(c, 'HIDEOUT', W / 2, H * 0.6, W * 0.86, H * 0.42, '#1f3f7a', { weight: 900 }); }, 1.25, 4.9, 3.1 + s * 0.165, { a: -s * Q, key: 'hide', px: 120 });
  for (let i = 0; i < 15; i++) { const z = -3.6 + (i * 7.2) / 14, s = Math.abs(((i % 5) - 2.5) / 2.5), y = 2.72 + s * 0.12; D.ball(1.72, y, z, 0.07, 0.09, 0.07, 6, 0xffe2a6, M.LAMP); if (i < 14) D.beam([1.72, y + 0.08, z], [1.72, 2.8 + Math.abs((((i + 1) % 5) - 2.5) / 2.5) * 0.12, z + 7.2 / 14], 0.02, 0x24282a); }
}

// ------------------------------------------------------------ Cortland ----
/** Middle of the deck: +x to the east bank, +z downstream. */
export const BRIDGE = { x: -1184.85, z: 337.2, a: 0.2973 };
/** Where the bell hangs: on the north sidewalk, beside the tender's house. */
export const BELL: XZ = [-1172.1, 320.2];
export function cortland(k: Kit) {
  const c = 0x6b2f2a, top = k.g.world.floor(BRIDGE.x, BRIDGE.z, 1e4).y, p = k.at(BRIDGE.x, BRIDGE.z, BRIDGE.a, top), D = p.draw, HX = 24.5, Z = 13.15;
  // Two leaves meet in the middle. Their trusses stand above the deck, tallest at the banks, and curve down under it.
  const up = (x: number) => 1.5 + 3.6 * Math.pow(Math.abs(x) / HX, 1.5), dn = (x: number) => -1.7 - 2.6 * Math.pow(Math.abs(x) / HX, 1.8), n = 8;
  for (const s of [1, -1]) for (const h of [1, -1]) {
    const z = s * Z, end = s < 0 && h > 0 ? 18.5 : HX, X = (i: number) => h * (0.25 + ((end - 0.25) * i) / n), // the tender's house stands at one corner
      v = (i: number, y: number) => [X(i), y, z];
    for (let i = 0; i < n; i++) {
      D.beam(v(i, up(X(i))), v(i + 1, up(X(i + 1))), 0.42, c, G); D.beam(v(i, dn(X(i))), v(i + 1, dn(X(i + 1))), 0.42, c, G);
      D.beam(i % 2 ? v(i, up(X(i))) : v(i, 0.15), i % 2 ? v(i + 1, 0.15) : v(i + 1, up(X(i + 1))), 0.24, c, G); D.beam(i % 2 ? v(i, dn(X(i))) : v(i, -0.9), i % 2 ? v(i + 1, -0.9) : v(i + 1, dn(X(i + 1))), 0.24, c, G);
    }
    for (let i = 0; i <= n; i++) D.beam(v(i, dn(X(i))), v(i, up(X(i))), 0.28, c, G);
    D.beam(v(0, 0.12), v(n, 0.12), 0.34, c, G);
    p.fence(X(0), z, X(n), z, -1, 3); p.post(X(n), z, 0.35, -5, 5); p.fence(X(n - 2), z, X(n), z, -5, -1); // over the bank, where the chord comes down to head height
    for (const y of [up(X(0)), dn(X(0)), up(X(n)), dn(X(n))]) D.box(y === up(X(0)) || y === dn(X(0)) ? X(0) : X(n), y, z, 0.5, 0.5, 0.5, c, G); // plates over the open ends
    D.box(X(n), up(X(n)) + 0.3, z, 0.6, 0.5, 0.6, 0xffe2a6, M.LAMP); D.box(X(n), up(X(n)) + 0.62, z, 0.8, 0.14, 0.8, c);
  }
  // The name of the thing on a plate at each end.
  for (const h of [1, -1]) { p.board(3.6, 0.7, (q, W, H) => { box(q, 0, 0, W, H, '#5a4a2c'); q.strokeStyle = '#e9d9a8'; q.lineWidth = H * 0.05; q.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84); write(q, 'CORTLAND STREET BRIDGE  1902', W / 2, H / 2, W * 0.88, H * 0.42, '#e9d9a8', { font: SERIF, weight: 700 }); }, h * 13, 1.45, -Z + 0.3, { a: -Q, px: 110, key: 'plate' }); D.box(h * 13, 1.45, -Z + 0.25, 3.7, 0.78, 0.08, 0x5a4a2c); }
  // The tender's bell, on the sidewalk by the bridge house.
  const b = k.at(BELL[0], BELL[1], BRIDGE.a, k.g.world.floor(BELL[0], BELL[1], 1e4).y), E = b.draw, brass = 0xc79a3c;
  E.cyl(0, 0, -0.1, 0.2, 0.26, 0.22, 12, 0x24282a, G); E.cyl(0, 0, 0.2, 2.15, 0.07, 0.06, 10, 0x24282a, G); E.beam([0, 2.1, -0.42], [0, 2.1, 0.42], 0.09, 0x24282a, G); for (const s of [1, -1]) E.beam([0, 1.45, s * 0.38], [0, 2.1, s * 0.38], 0.07, 0x24282a, G);
  E.tube([[0.34, 2.0, 0], [0.34, 1.93, 0], [0.34, 1.78, 0], [0.34, 1.6, 0], [0.34, 1.5, 0]], [0.05, 0.13, 0.17, 0.2, 0.27], 14, brass, G); E.beam([0, 2.1, 0], [0.34, 2.02, 0], 0.07, 0x24282a, G); E.ball(0.34, 1.48, 0, 0.055, 0.07, 0.055, 8, 0x3a3f41, G); E.beam([0.34, 1.46, 0], [0.34, 1.1, 0], 0.018, 0xd9d0b8); E.ball(0.34, 1.08, 0, 0.04, 0.05, 0.04, 6, 0xb3271f);
  b.post(0, 0, 0.16, 0, 2.2);
}

/** Name of the trail on both sides of its bridge over Damen, readable from the street. */
export function trail606(k: Kit) {
  const y = k.g.world.floor(-2286.5, 646, 1e4).y;
  for (const w of [[-2276.5, 642, -2296.7, 638.3], [-2295.8, 666.6, -2275.7, 659.2]]) { const p = k.wall(w[0], w[1], w[2], w[3], y); p.draw.box(0.16, -0.35, 0, 0.12, 1.5, 7.4, 0x24405a, 0, ''); p.board(7.2, 1.3, (c, W, H) => { box(c, 0, 0, W, H, '#24405a'); write(c, 'THE 606', W * 0.38, H * 0.52, W * 0.62, H * 0.8, '#ffffff', { lit: true, weight: 900 }); write(c, 'BLOOMINGDALE TRAIL', W * 0.84, H * 0.52, W * 0.28, H * 0.4, '#9fd0e6', { weight: 700 }); }, 0.235, -0.35, 0, { px: 96, key: 'six' }); }
  // The bridge rests on a wall at its west end. The survey has a ramp there instead, up to the underside of the deck.
  const q = k.at(-2294, 652, 0, 0), R = ([[-2291.2, 664.8], [-2291.2, 639.4], [-2297, 638.2], [-2297, 667]] as XZ[]).map(([x, z]): XZ => [x + 2294, z - 652]);
  walls(q.draw, R, 3.6, y - 0.5, 0xb3ada0, CUT); q.draw.box(2.86, y - 0.75, 0.1, 0.16, 0.5, 25.2, 0xc2bcae, CUT, 'kb'); q.block(R, 3.6, y - 0.5);
}
export const walshSign = (k: Kit) => parkSign(k.at(-1564.5, 719, -Q - 0.5), 'WALSH PARK');
export const holsteinSign = (k: Kit) => parkSign(k.at(-2938.5, -84, -Q - 0.6), 'HOLSTEIN PARK');
