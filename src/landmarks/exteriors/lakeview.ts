import { M } from '../../game/art';
import { awning, blade, box, front, label, marquee, SERIF, write, type Draw, type Kit, type Place } from './kit';

/** Painted ground floor over the generic shops, a hand's breadth in front of the wall. */
export function ground(p: Place, z: number, w: number, h: number, bays: string, o: Parameters<typeof front>[1] & { solid?: number; code?: number } = {}) {
  p.draw.box(0.05, h / 2 - 0.2, z, 0.1, h + 0.4, w, o.solid ?? 0xb9ae99, o.code ?? 0, 'kb');
  p.board(w, h, front(bays, o), 0.115, h / 2, z, { px: Math.min(72, 1000 / w) });
}
/** Name board on the wall, standing a little proud of it. With `back` it hangs free, from there to `out`. */
export function fascia(p: Place, t: string, z: number, y: number, w: number, h: number, fg: string, bg: string, o: Parameters<typeof label>[3] & { solid?: number; out?: number; back?: number; a?: number; px?: number } = {}) {
  const x = o.out ?? 0.12, b = o.back ?? 0;
  p.draw.box((x + b) / 2, y, z, x - b, h + 0.08, w + 0.08, o.solid ?? parseInt(bg.slice(1, 7), 16), 0, b ? '' : 'k');
  p.board(w, h, label(t, fg, bg, o), x + 0.015, y, z, { px: o.px ?? Math.min(96, 1000 / w) });
}

export function metro(k: Kit) {
  const p = k.wall(-724.2, -3308, -735.8, -3326.6);
  ground(p, 0, 21.4, 4.7, 'pbaddapbdp', { wall: '#d8ccb2', base: '#8f8470', solid: 0xcdc1a7 });
  marquee(p, { w: 10, d: 2.8, y: 3.6, h: 2.3, name: 'METRO', lines: ['TONIGHT  DOORS AT 8', 'EIGHTEEN AND OVER'], body: 0x161616, css: '#161616', face: '#fdf8ea', gold: 0xb9bcbd });
  blade(p, 'METRO', { z: -4.2, y: 7.4, h: 8.4, d: 1.7, gap: 0.4, body: 0x161616, css: '#161616', color: '#fdf8ea', edge: 0xc0392b });
  fascia(p, 'SMART BAR', -8.2, 3.9, 3, 0.62, '#fdf8ea', '#1c2f55', { lit: true, out: 0.2 });
  // Terra cotta strips up the front, and a stepped crown.
  for (const z of [-10.6, -5.4, 0, 5.4, 10.6]) p.draw.box(0.1, 12, z, 0.24, 14.4, 0.7, 0xdccfb4, M.STONE, 'k');
  p.draw.box(0.1, 20, 0, 0.6, 1.5, 9, 0xdccfb4, M.STONE); p.draw.box(0.1, 21, 0, 0.6, 0.9, 5, 0xdccfb4, M.STONE);
}

export function sluggers(k: Kit) {
  const p = k.wall(-507.3, -2946.7, -519.2, -2965.9), D = p.draw;
  fascia(p, 'SLUGGERS', 0, 4.95, 15, 1.9, '#ffffff', '#173a7a', { lit: true, out: 0.35, border: '#c8202f' });
  fascia(p, 'WORLD CLASS SPORTS BAR', 0, 3.62, 12, 0.62, '#ffffff', '#c8202f', { out: 0.3 });
  // A ball, and two bats behind it.
  for (const s of [1, -1]) D.tube([[0.3, 6.6, s * 2.1], [0.32, 8.6, s * 0.4], [0.34, 10.9, -s * 1.7]], [0.09, 0.16, 0.24], 9, 0xc89a5c, M.BOARDS);
  D.tube([[0.05, 8.9, 0], [0.7, 8.9, 0]], [1.35, 1.35], 24, 0xf4f1e8);
  p.board(2.6, 2.6, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#f7f4ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.strokeStyle = '#c8202f'; c.lineWidth = W * 0.02; for (const s of [1, -1]) { c.beginPath(); c.arc(W / 2 + s * W * 0.62, H / 2, W * 0.45, 0, 7); c.stroke(); for (let i = -4; i <= 4; i++) { const a = i * 0.16 + (s > 0 ? Math.PI : 0), x = W / 2 + s * W * 0.62 + Math.cos(a) * W * 0.45, y = H / 2 + Math.sin(a) * W * 0.45; c.beginPath(); c.moveTo(x - W * 0.035, y - H * 0.02); c.lineTo(x + W * 0.035, y + H * 0.02); c.stroke(); } } }, 0.72, 8.9, 0, { cut: true });
  for (const s of [1, -1]) p.board(1.4, 5, (c, W, H) => { box(c, 0, 0, W, H, '#c8202f'); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); write(c, s > 0 ? 'BATTING CAGES' : 'UPSTAIRS', 0, 0, H * 0.9, W * 0.62, '#ffffff'); c.restore(); }, 0.1, 8.7, s * 8.4);
}

export function murphys(k: Kit) {
  const n = k.wall(-315.5, -3215.5, -351.9, -3214.9);
  fascia(n, 'MURPHY’S BLEACHERS', -10, 3.62, 14, 0.95, '#fbf6e4', '#1c5a38', { out: 0.5, border: '#d8b65a' });
  for (let i = 0; i < 4; i++) awning(n, -15.6 + i * 3.8, 3, 2.35, 1.15, 0x1f6b42, 0xf2eee0);
  fascia(n, 'BEER GARDEN', 6, 3.62, 7, 0.7, '#fbf6e4', '#1c5a38', { out: 0.5 });
  const w = k.wall(-351.9, -3214.9, -351.8, -3206.4);
  fascia(w, 'MURPHY’S', 0, 3.62, 7.4, 0.95, '#fbf6e4', '#1c5a38', { out: 0.5, border: '#d8b65a' });
  awning(w, 0, 6.6, 2.35, 1.15, 0x1f6b42, 0xf2eee0);
  // The sign on the roof, for people coming down Waveland, and a string of pennants.
  const r = k.at(-350.4, -3213.4, Math.PI * 0.75), D = r.draw;
  for (const z of [-3.2, 3.2]) { D.beam([-0.1, 4, z], [-0.1, 7.1, z], 0.12, 0x3a3f41); D.beam([-1.5, 4, z], [-0.1, 6.4, z], 0.08, 0x3a3f41); }
  r.draw.box(0, 6.1, 0, 0.16, 1.9, 7.4, 0x1c5a38);
  r.board(7.2, 1.75, label('MURPHY’S', '#ffffff', '#1c5a38', { lit: true, border: '#d8b65a' }), 0.1, 6.1, 0, { px: 100 }).board(7.2, 1.75, label('MURPHY’S', '#ffffff', '#1c5a38', { lit: true, border: '#d8b65a' }), -0.1, 6.1, 0, { a: Math.PI, px: 100 });
}

export function mercury(k: Kit) {
  const p = k.wall(-1157.7, -3375.3, -1157.2, -3344.9), D = p.draw, cream = 0xe2d7bd;
  D.box(0.14, 3.7, 0, 0.3, 7.6, 10, cream, M.STONE); D.box(0.16, 7.55, 0, 0.5, 0.3, 10.3, 0xcdbf9f);
  // A round gable with a shell of rays.
  const N = 12, r = 2.7, f = 0.29, q = (i: number, x: number, e = r) => { const t = (Math.PI * i) / N; return [x, 7.65 + Math.sin(t) * e, -Math.cos(t) * e]; };
  for (let i = 0; i < N; i++) { D.quad(q(i, f, 0), q(i, f, 0), q(i, f), q(i + 1, f), i % 2 ? 0xcbbb95 : 0xf1e9d4); D.quad(q(i, 0, 0), q(i, 0, 0), q(i + 1, 0), q(i, 0), cream); D.quad(q(i, f), q(i + 1, f), q(i + 1, 0), q(i, 0), 0xcdbf9f, 0, true); }
  p.block([[0, -5], [0.3, -5], [0.3, 5], [0, 5]], 0, 7.6);
  p.board(9.4, 3.5, front('pdtdp', { wall: '#e2d7bd', base: '#8f8470', posters: ['#24406e', '#a63c2e', '#c79a35'] }), 0.31, 1.75, 0);
  marquee(p, { w: 7.4, d: 2.2, y: 3.5, h: 1.75, name: 'MERCURY THEATER', lines: ['NOW PLAYING'], body: 0x1a2f55, css: '#1a2f55', face: '#ffd977' });
  p.board(3.4, 1.3, (c, W, H) => { box(c, 0, 0, W, H, '#cdbf9f'); for (let i = 0; i < 3; i++) box(c, W * (0.06 + i * 0.315), H * 0.1, W * 0.25, H * 0.8, '#39424a'); }, 0.31, 6.4, 0);
}

export function vic(k: Kit) {
  const p = k.wall(-330.1, -2181.2, -329.2, -2154.6);
  ground(p, 0, 25.6, 4.9, 'pbwpaddapwbp', { wall: '#d9ceb6', base: '#857a67', solid: 0xcdc1a7 });
  marquee(p, { w: 9.6, d: 3, y: 3.7, h: 2.3, name: 'THE VIC', lines: ['LIVE TONIGHT', 'DOORS AT 7'], body: 0x2a1416, css: '#2a1416', face: '#ffcf6b' });
  blade(p, 'VIC', { z: 0, y: 7.2, h: 6, d: 2.1, body: 0x8d1f24, css: '#8d1f24', color: '#ffe9b8', edge: 0xc9a24a });
  // Three tall arched windows under a heavy cornice.
  const win: Draw = (c, W, H) => { c.clearRect(0, 0, W, H); const arc = (m: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(m, H); c.lineTo(m, W / 2); c.arc(W / 2, W / 2, W / 2 - m, Math.PI, 0); c.lineTo(W - m, H); c.fill(); }; arc(0, '#d9ceb6'); arc(W * 0.12, '#30383e'); for (const x of [0.36, 0.62]) box(c, W * x, W * 0.14, W * 0.03, H, '#d9ceb6'); for (const y of [0.42, 0.66]) box(c, W * 0.12, H * y, W * 0.76, H * 0.012, '#d9ceb6'); box(c, 0, H * 0.965, W, H * 0.035, '#c3b695'); };
  for (const z of [-7.4, 7.4]) p.board(3, 6.4, win, 0.07, 9.6, z, { key: 'vicwin', cut: true });
  p.draw.box(0.25, 14.2, 0, 0.6, 0.8, 26, 0xd9ceb6, M.STONE, 'k'); p.draw.box(0.35, 14.75, 0, 0.9, 0.3, 26.4, 0xe4dac4, 0, 'k');
}

export function briar(k: Kit) {
  const p = k.wall(73.4, -2110.3, 73.9, -2087.4);
  ground(p, 0, 22.4, 4.6, 'wpddpddpw', { wall: '#28334a', frame: '#0f141f', base: '#1a2233', solid: 0x28334a, posters: ['#2c6fb5', '#1c4f8f', '#5a9bd6'] });
  marquee(p, { w: 11, d: 2.2, y: 3.6, h: 1.8, name: 'BRIAR STREET THEATRE', lines: ['HALSTED AND BRIAR'], body: 0x10203e, css: '#10203e', face: '#bfe0ff', paper: '#dfeaf5', gold: 0x9fb4c8 });
  blade(p, 'BRIAR', { z: 9.4, y: 5.6, h: 5, d: 1.3, body: 0x10203e, css: '#10203e', color: '#bfe0ff', edge: 0x9fb4c8 });
  const n = k.wall(111.2, -2111.2, 73.4, -2110.3);
  ground(n, -12.6, 11.6, 4.6, 'wpwpw', { wall: '#28334a', frame: '#0f141f', base: '#1a2233', solid: 0x28334a, posters: ['#2c6fb5', '#1c4f8f'] });
  fascia(n, 'BRIAR STREET THEATRE', -12.4, 5.5, 10.4, 0.95, '#bfe0ff', '#10203e', { lit: true, out: 0.25 });
}

export function schubas(k: Kit) {
  const p = k.wall(-1095.6, -2186.6, -1132.2, -2185.9), D = p.draw, brick = 0x9b5d4a, z = -12.2, trim = 0xd9cdb0;
  // Stepped gable with the globe the brewery left behind, here a plain one with a band.
  for (const [w, y0, y1] of [[7.6, 8.4, 9.4], [5.4, 9.4, 10.5], [3.2, 10.5, 11.5]]) { D.box(0.12, (y0 + y1) / 2, z, 0.5, y1 - y0, w, brick, M.BRICK, 'b'); D.box(0.12, y1 + 0.06, z, 0.62, 0.14, w + 0.16, trim); }
  D.tube([[0.3, 9.35, z], [0.46, 9.35, z]], [1.3, 1.3], 28, trim); D.ball(0.42, 9.35, z, 0.62, 1.08, 1.08, 20, 0x5f7f86);
  for (const e of [-0.5, 0, 0.5]) D.tube(Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 8, r = Math.sqrt(1 - e * e); return [0.44 + Math.cos(a) * 0.63 * r, 9.35 + e * 1.1, z + Math.sin(a) * 1.1 * r]; }), Array(9).fill(0.025), 4, 0xb9c7c4);
  p.board(2.5, 0.52, label('SCHUBAS', '#f4ecd6', '#7c2f25', { font: SERIF, weight: 700 }), 1.09, 9.32, z, { lean: 0.02 });
  D.box(0.56, 9.32, z, 1.04, 0.56, 2.56, 0x7c2f25, 0, 'k');
  fascia(p, 'SCHUBAS TAVERN', z, 3.95, 9.4, 0.8, '#f4ecd6', '#6e2a20', { font: SERIF, weight: 700, out: 0.2, border: '#d9cdb0' });
  fascia(p, 'LIVE MUSIC EVERY NIGHT', 4, 3.95, 10, 0.55, '#6e2a20', '#efe5cc', { out: 0.2 });
  blade(p, 'SCHUBAS', { z: -17.4, y: 4.9, h: 4.4, d: 0.95, body: 0x1d4a36, css: '#1d4a36', color: '#ffe3a0', edge: 0xd9cdb0 });
  const w = k.wall(-1133.5, -2184.5, -1133, -2178.4);
  fascia(w, 'TAVERN', 0, 3.95, 4.8, 0.8, '#f4ecd6', '#6e2a20', { font: SERIF, weight: 700, out: 0.2, border: '#d9cdb0' });
}

export function athenaeum(k: Kit) {
  const p = k.wall(-1153.6, -1714.4, -1153.8, -1724.1);
  ground(p, 0, 9.4, 3.7, 'pdddp', { wall: '#d2c8b2', base: '#8f8573', solid: 0xc6bca6 });
  marquee(p, { w: 8.4, d: 2.6, y: 3.6, h: 0.95, name: 'ATHENAEUM CENTER', lines: [], body: 0x23303f, css: '#23303f', face: '#ffe7b0' });
  p.draw.box(0.1, 6.2, 0, 0.2, 1.3, 8.8, 0xd2c8b2, M.STONE, 'k');
  p.board(8.4, 1.1, (c, W, H) => { box(c, 0, 0, W, H, '#d2c8b2'); write(c, 'ATHENAEUM', W / 2, H / 2, W * 0.86, H * 0.7, '#4a4336', { font: SERIF, weight: 700 }); }, 0.22, 6.2, 0);
}
