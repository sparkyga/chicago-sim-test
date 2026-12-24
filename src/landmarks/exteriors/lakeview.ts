import { M } from '../../game/art';
import { awning, blade, box, front, label, marquee, write, type Kit, type Place } from './kit';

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
