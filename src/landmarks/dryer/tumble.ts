import { cos, floor, INK, lerp, max, MID, type Pen, PI, type Q, rnd, seg, sin, soft } from './cloth';
import { PAIR, sock, SOCK_AT_REST } from './cast';
import { navy } from './line';

/** What goes around in number 7 while nobody watches: everybody who will be in the film. `turns` is the angle of the drum, `pair` whether the two socks are still in there. */
const LOAD = ['shirt', 'towel', 'sock', 'cap', 'hanky', 'john', 'mitten', 'sock2'] as const;

/** The way of one piece: up along the wall on the left, over, and down through the middle. `u` runs from 0 to 1. Gives x, y and its turn. */
function way(u: number, r: number): [number, number, number] {
  const top = 0.6, a0 = PI * 0.62, a1 = PI * 1.62; // clockwise from upright: from below, over the left, almost to the top
  if (u < top) { const a = lerp(a0, a1, u / top); return [MID + sin(a) * r, MID - cos(a) * r, a]; }
  const k = (u - top) / (1 - top), x0 = MID + sin(a1) * r, y0 = MID - cos(a1) * r, x1 = MID + sin(a0) * r, y1 = MID - cos(a0) * r;
  return [lerp(x0, x1, k), lerp(y0, y1, k * k) - 34 * sin(k * PI) * (1 - k), a1 + k * 2.6];
}

function piece(p: Pen, what: (typeof LOAD)[number], x: number, y: number, a: number, s: number, flop: number) {
  const { c } = p, w = (i: number) => flop * sin(i * 2.4 + a * 2);
  p.at(x, y, a, s, s, () => {
    const cloth = (o: Q[], f: Parameters<Pen['of']>[0], hem = '') => p.piece(o, p.of(f), 7, hem);
    if (what === 'shirt') { cloth([[-70, -46 + w(1)], [-20, -62], [38, -56 + w(2)], [76, -20], [66, 40 + w(3)], [18, 62], [-44, 54 + w(4)], [-82, 10]], 'pin', 'rgba(255,255,255,0.5)'); p.cord([[40, 10], [74, 40 + w(5)], [96, 82]], 30, p.of('pin'), 5); p.at(100, 92, 0.5, 1, 1, () => { p.piece([[-20, -14, 1], [20, -14, 1], [23, 18, 1], [-23, 18, 1]], p.of('cuff'), 5.5); }); }
    else if (what === 'towel') cloth([[-76, -34], [-30, -58 + w(1)], [40, -44], [80, -8 + w(2)], [58, 42], [0, 56 + w(3)], [-58, 44]], 'lemon', 'rgba(200,120,20,0.6)');
    else if (what === 'hanky') cloth([[-50, -40, 1], [6, -34 + w(1)], [52, -44, 1], [44, 8], [56, 46, 1], [0, 38 + w(2)], [-46, 50, 1], [-54, 4]], 'hanky', 'rgba(20,110,90,0.75)');
    else if (what === 'cap') { cloth([[-66, 8], [-60, -30], [-14, -50], [40, -42], [70, -8], [62, 16], [0, 26]], 'tweed'); cloth([[-70, 6], [-40, 18], [-34, 34], [-70, 40], [-104, 26]], 'tweed', 'rgba(255,230,180,0.75)'); }
    else if (what === 'john') { cloth([[-96, -26 + w(1)], [-30, -36], [40, -26 + w(2)], [92, -34], [96, 24], [36, 32 + w(3)], [-32, 28], [-94, 34]], 'whale'); p.piece([[88, -38, 1], [88, 30, 1], [116, 28, 1], [116, -36, 1]], p.of('orange'), 6.5); }
    else if (what === 'mitten') { p.piece([[-8, 20], [-20, 52], [2, 66], [20, 48], [18, 18]], p.of('orange'), 6.5); cloth([[-54, -26, 1], [-10, -36], [36, -24], [46, 4], [24, 28], [-54, 26, 1]], 'orange'); p.piece([[-52, -30, 1], [-52, 30, 1], [-80, 26, 1], [-80, -26, 1]], p.of('yellow'), 6.5); }
    else { c.translate(-20, 60); sock(p, { ...SOCK_AT_REST, s: 1.05, nod: 0.1 + w(1) * 0.03, bow: 0.2, lean: 0.1, gape: 0.5, dir: what === 'sock2' ? -1 : 1 }, { ...PAIR, eye: 'none' }, 7); }
  });
}
/** The shoe. It falls once a beat. */
function shoe(p: Pen, x: number, y: number, a: number, s: number) {
  p.at(x, y, a, s, s, () => {
    p.piece([[-62, 14, 1], [-60, -44], [-22, -52, 1], [-6, -22], [34, -14], [64, 0], [66, 16, 1]], '#eef3fa', 7, 'rgba(90,110,170,0.5)'); p.piece([[-38, -10], [6, -20], [22, -12], [-20, 6]], p.of('red'), 4.5); p.piece([[-66, 12, 1], [70, 12, 1], [68, 30], [-64, 30]], '#ffffff', 6.5); for (const [u, v] of [[-16, -40], [-6, -28], [6, -20]]) p.line([[u - 9, v + 5], [u + 9, v - 3]], 5, INK, 0.3);
  });
}

/** Draws the drum at an angle. `calm` 0 to 1: everything settles, and a dark blue cloth spreads over it until there is nothing else. */
export function tumble(p: Pen, turns: number, calm: number, pair: boolean) {
  const { c } = p;
  p.put(p.kept('drum', (q) => { const g = q.c.createRadialGradient(MID, MID + 40, 20, MID, MID, 262); g.addColorStop(0, '#5a6884'); g.addColorStop(0.6, '#3a4562'); g.addColorStop(1, '#1e2440'); q.c.fillStyle = g; q.c.fillRect(0, 0, 512, 512); }));
  // Holes in the far wall go around, and so does the fin.
  c.fillStyle = 'rgba(18,16,42,0.75)'; c.beginPath(); for (const [r, n, s] of [[70, 10, 6], [118, 16, 7], [168, 22, 8], [214, 28, 9]]) for (let i = 0; i < n; i++) { const a = (i / n + turns) * PI * 2 + r, x = MID + cos(a) * r, y = MID + sin(a) * r; c.moveTo(x + s, y); c.arc(x, y, s, 0, 7); } c.fill();
  p.at(MID, MID, turns * PI * 2, 1, 1, () => { p.piece([[-26, -262, 1], [26, -262, 1], [15, -118], [0, -104], [-15, -118]], '#aab5cc', 6); });
  const n = LOAD.length;
  for (let i = 0; i < n; i++) {
    const what = LOAD[i]; if (!pair && (what === 'sock' || what === 'sock2')) continue;
    const u = turns * (0.94 + 0.03 * (i % 3)) + rnd(i * 3 + 2) * 0.5 + i / n, r = 128 + 44 * rnd(i * 7 + floor(u)), [x, y, a] = way(u - floor(u), r), k = calm;
    piece(p, what, lerp(x, MID + (rnd(i + 20) - 0.5) * 330, k), lerp(y, 390 + rnd(i + 30) * 80, k), lerp(a * 0.8 + i, i, k), 0.98, 8 * (1 - k));
  }
  { const v = turns * 2, f = v - floor(v), x = MID + 46 * sin(floor(v) * 2.3) + 30 * f, y = lerp(410, 120, 4 * f * (1 - f)); shoe(p, lerp(x, 330, calm), lerp(y, 440, calm), floor(v) * 1.9 + f * 2.2, 0.8); }
  const k = max(0, seg(calm, 0.25, 1)); if (k > 0) {
    // The blue cloth comes up from below like a tide.
    const e = soft(k, 0, 1), y = lerp(560, -70, e), o: Q[] = [[-40, 600, 1]]; for (let i = 0; i <= 8; i++) o.push([-40 + i * 74, y + 46 * sin(i * 1.4 + turns * 9) * (1 - e * 0.6) + 60 * Math.abs(i - 4) * 0.2 * (1 - e)]); o.push([560, 600, 1]);
    c.save(); const path = p.path(o, true, 1.2); c.clip(path); p.put(navy(p)); c.restore(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(path); c.save(); c.setLineDash([11, 8]); c.strokeStyle = 'rgba(190,210,255,0.6)'; c.lineWidth = 3; c.translate(0, 16); c.stroke(path); c.restore();
  }
}
