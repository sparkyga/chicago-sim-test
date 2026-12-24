import { DISPLAY } from '../../game/art';
import { APRON, BALL, BLOCKS, CUP, FIELD, LAMPS, LANES, laneX, LONG, MID, type P2, PULL, RAILS, REST, STARS, STOPS, stopY, TANKS, WAY, WIDE } from './table';

/** What is printed on the table and its glass: five inks on bare maple, as in 1953. Everything in the millimetres of `table.ts`, up is up. */
export const INK = { line: '#1d1917', red: '#c5332b', blue: '#7dbbd8', deep: '#2c6fa3', green: '#2f7a50', cream: '#f4e7c8', yellow: '#f0b73a', wood: '#d6a968' };
type C = CanvasRenderingContext2D;

/** Draws in millimetres with y up. `k` is pixels for each of them. */
class Pen {
  constructor(readonly c: C, readonly k: number, readonly high: number) {}
  X(x: number) { return x * this.k; }
  Y(y: number) { return (this.high - y) * this.k; }
  /** A line through points; with `soft` it is rounded at every one of them. */
  path(p: readonly P2[], o: { shut?: boolean; soft?: boolean } = {}) {
    const { c } = this, n = p.length, at = (i: number) => p[(i + n) % n], mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.beginPath();
    if (!o.soft) p.forEach((q, i) => (i ? c.lineTo(this.X(q[0]), this.Y(q[1])) : c.moveTo(this.X(q[0]), this.Y(q[1]))));
    else if (o.shut) { const s = mid(at(-1), at(0)); c.moveTo(this.X(s[0]), this.Y(s[1])); for (let i = 0; i < n; i++) { const m = mid(at(i), at(i + 1)); c.quadraticCurveTo(this.X(at(i)[0]), this.Y(at(i)[1]), this.X(m[0]), this.Y(m[1])); } } else {
      c.moveTo(this.X(p[0][0]), this.Y(p[0][1]));
      for (let i = 1; i < n - 1; i++) { const m = i === n - 2 ? p[n - 1] : mid(p[i], p[i + 1]); c.quadraticCurveTo(this.X(p[i][0]), this.Y(p[i][1]), this.X(m[0]), this.Y(m[1])); }
    }
    if (o.shut) c.closePath();
    return this;
  }
  round(x: number, y: number, r: number, from = 0, to = 360) { this.c.beginPath(); this.c.arc(this.X(x), this.Y(y), r * this.k, (-from * Math.PI) / 180, (-to * Math.PI) / 180, true); return this; }
  box(x0: number, y0: number, x1: number, y1: number, r = 0) { this.c.beginPath(); this.c.roundRect(this.X(x0), this.Y(y1), (x1 - x0) * this.k, (y1 - y0) * this.k, r * this.k); return this; }
  fill(ink: string, a = 1) { this.c.globalAlpha = a; this.c.fillStyle = ink; this.c.fill(); this.c.globalAlpha = 1; return this; }
  line(ink: string, w: number, dash?: number[], a = 1) { const { c } = this; c.globalAlpha = a; c.strokeStyle = ink; c.lineWidth = w * this.k; c.lineJoin = c.lineCap = 'round'; c.setLineDash((dash ?? []).map((d) => d * this.k)); if (dash) c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; return this; }
  /** Fill with an ink and draw round it. */
  ink(f: string, w = 1.1) { return this.fill(f).line(INK.line, w); }
  star(x: number, y: number, r: number, turn = 0, points = 6, waist = 0.5) { const { c } = this; c.beginPath(); for (let i = 0; i < points * 2; i++) { const a = (i / points) * Math.PI + turn, q = i % 2 ? r * waist : r; c.lineTo(this.X(x + Math.sin(a) * q), this.Y(y + Math.cos(a) * q)); } c.closePath(); return this; }
  /** Lettering around its middle, `h` high. `turn` in degrees counter-clockwise, `w` squeezes it into so many millimetres, `edge` draws round it. */
  text(t: string, x: number, y: number, h: number, ink: string, o: { turn?: number; w?: number; edge?: string; line?: number; weight?: number; align?: CanvasTextAlign; gap?: number } = {}) {
    const { c, k } = this;
    c.save(); c.translate(this.X(x), this.Y(y)); c.rotate((-(o.turn ?? 0) * Math.PI) / 180);
    c.font = `${o.weight ?? 800} ${h * 1.32 * k}px ${DISPLAY}`; c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle';
    if (o.gap && 'letterSpacing' in c) c.letterSpacing = `${o.gap * k}px`;
    if (o.w) { const m = c.measureText(t).width; if (m > o.w * k) c.scale((o.w * k) / m, 1); }
    if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = (o.line ?? 2) * k; c.lineJoin = 'round'; c.strokeText(t, 0, h * 0.05 * k); }
    c.fillStyle = ink; c.fillText(t, 0, h * 0.05 * k);
    c.restore();
    return this;
  }
  /** Everything `f` draws stays inside the outline drawn last. */
  within(f: () => void) { this.c.save(); this.c.clip(); f(); this.c.restore(); return this; }
}
const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Boards of maple under varnish, along the table. */
function maple(P: Pen, w: number, h: number) {
  const { c, k } = P, rnd = dice(11);
  c.fillStyle = INK.wood; c.fillRect(0, 0, w * k, h * k);
  for (let x = 0; x < w; x += 42) { P.box(x, 0, x + 42, h).fill(rnd() < 0.5 ? '#c99a58' : '#e2ba7c', 0.12 + rnd() * 0.2); P.path([[x, 0], [x, h]]).line('#8a5f2c', 0.35, undefined, 0.35); }
  for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * h, l = 40 + rnd() * 240, s = (rnd() - 0.5) * 5; P.path([[x, y], [x + s, y + l * 0.5], [x + s * 0.4, y + l]], { soft: true }).line(rnd() < 0.6 ? '#9a6b32' : '#f0d199', 0.25 + rnd() * 0.5, undefined, 0.1 + rnd() * 0.16); }
}

/** The left bank of the lake, from the bottom up. */
const SHORE: P2[] = [[352, -10], [360, 90], [398, 180], [407, 250], [402, 330], [388, 400], [392, 440], [418, 470], [424, 520], [432, 600], [432, 900]];
const RIVER: P2[] = [[234, -10], [234, 60], [232, 120], [214, 168], [170, 205], [122, 258], [92, 330], [74, 400], [80, 455], [62, 520], [52, 600], [50, 720]];
const FREEWAY: P2[] = [[60, -10], [44, 80], [22, 180], [17, 300], [16, 420], [28, 480]];

/** The wood. */
export function field(c: C, k: number) {
  const P = new Pen(c, k, LONG), { line, red, blue, deep, green, cream, yellow } = INK;
  maple(P, WIDE, LONG);

  // The lake, with waves where nothing lies on top of it.
  P.path([...SHORE, [WIDE, 900], [WIDE, -10]], { shut: true }).fill(blue);
  P.within(() => { for (let y = 10; y < 620; y += 13) for (let x = 366 + ((y / 13) % 2) * 9; x < 470; x += 22) P.path([[x, y], [x + 3.5, y + 2.6], [x + 7, y], [x + 10.5, y + 2.6], [x + 14, y]], { soft: true }).line(deep, 0.9, undefined, 0.75); });
  P.path(SHORE, { soft: false }).line(cream, 4).line(line, 1.1);
  // Lincoln Park along it.
  P.path([[372, 250], [398, 246], [398, 330], [383, 398], [386, 442], [410, 472], [416, 520], [392, 512], [366, 470], [356, 400], [366, 330]], { shut: true, soft: true }).ink(green);
  for (const [x, y] of [[384, 420], [376, 392], [398, 488], [380, 455], [372, 418]]) P.round(x, y, 4.6).ink('#3f9463', 0.7);
  P.text('LINCOLN PARK', 372, 428, 5, cream, { turn: 78, w: 62, weight: 700 });

  // Streets, the numbered ones level with the stops of the L.
  STOPS.forEach((s, i) => { const y = stopY(i); if (s !== 'Paulina' && s !== 'Sedgwick' && s !== 'Southport') P.path([[96, y], [370, y]]).line(line, 0.6, undefined, 0.38); });
  for (const [a, b] of [[[190, 170], [92, 400]], [[250, 200], [150, 560]], [[272, 190], [232, 330]], [[286, 200], [262, 470]], [[300, 205], [300, 380]], [[160, 200], [160, 430]], [[200, 200], [200, 430]], [[268, 200], [268, 430]]] as [P2, P2][]) P.path([a, b]).line(line, 0.6, undefined, 0.3);

  for (const [t, x, y, turn] of [['WEST TOWN', 92, 158, 0], ['WICKER PARK', 158, 332, 0], ['OLD TOWN', 298, 268, 0], ['LAKE VIEW', 150, 416, 0], ['GOLD COAST', 372, 158, 0]] as [string, number, number, number][]) P.text(t, x, y, 6, line, { gap: 1.4, weight: 600, turn });
  // Division Street, and who stands there.
  P.path([[44, 138], [150, 138]]).line(line, 0.6, undefined, 0.45); P.box(56, 128, 62, 150, 2.6).fill(cream); P.within(() => { for (let i = 0; i < 8; i++) P.path([[52, 122 + i * 5], [66, 129 + i * 5]]).line(i % 2 ? blue : red, 2); }); P.box(56, 128, 62, 150, 2.6).line(line, 0.9); P.text('YOU ARE HERE', 68, 145, 6, red, { align: 'left', weight: 850, edge: '#dcb478', line: 1.6 });

  // The expressway on the left, where many a ball has gone, and the river between the flippers.
  P.path(FREEWAY, { soft: true }).line(line, 25).line('#6d6a66', 22.6).line(yellow, 0.9, [7, 6]);
  P.path(RIVER, { soft: true }).line(line, 27).line(deep, 24.6).line(blue, 19);
  P.path([[232, 120], [262, 158], [300, 196]], { soft: true }).line(line, 15).line(deep, 12.6).line(blue, 8);
  P.path(RIVER, { soft: true }).line(deep, 1, [9, 12], 0.8);
  P.text('THE RIVER', 234, 116, 6.5, cream, { edge: line, line: 1.6, turn: 0, w: 40 });
  P.text('EXPRESSWAY', 17.5, 356, 7.5, cream, { turn: 90, edge: line, line: 1.8 });
  P.text('THE LAKE', 451, 372, 9, cream, { turn: 90, edge: deep, line: 2.4 });

  // The goat, looking in from the edge.
  goat(P, 62, 520, 1);

  // The line of the L with ten stops.
  P.path([[MID, 200], [MID, stopY(9) + 22]]).line(line, 7.5).line(cream, 5).line('#7a4a2a', 2.6);
  STOPS.forEach((s, i) => { const y = stopY(i), left = i % 2 === 0; P.round(MID, y, 10.4).ink(cream, 1); P.text(s.toUpperCase(), MID + (left ? -14 : 14), y, 5.4, line, { align: left ? 'right' : 'left', weight: 750, edge: '#dcb478', line: 1.4 }); });
  P.star(MID, 178, 21).ink(cream); P.text('DOUBLE', MID, 199, 4, line, { weight: 800, edge: '#dcb478', line: 1.4 });

  // The name, on a flag in the wind. Its four stars stand up out of the wood.
  const wave = (y: number): P2[] => Array.from({ length: 13 }, (_, i) => { const x = 142 + i * 15.6, u = Math.abs(x - MID); return [x, y - u * 0.16 + Math.sin(i * 0.9) * 2]; }), stripe = (a: number, b: number, ink: string, w = 1) => P.path([...wave(a), ...wave(b).reverse()], { shut: true }).ink(ink, w);
  stripe(536, 676, cream, 1.4); stripe(550, 574, blue, 0.01); stripe(640, 664, blue, 0.01); P.path([...wave(536), ...wave(676).reverse()], { shut: true }).line(line, 1.6);
  P.path([[141, 512], [141, 666]]).line(line, 3.4).line(yellow, 1.6); P.round(141, 669, 3.6).ink(yellow, 0.9);
  for (const s of STARS) P.star(s.x, s.y - 27, 12.5, (-s.a * Math.PI) / 180).ink(cream, 0.9);
  for (const [edge, w] of [[line, 5.2], [cream, 2.4]] as [string, number][]) for (const [i, ch] of [...'NORTH SIDE'].entries()) { const u = (i - 4.5) * 18; P.text(ch, 202 + u, 470 - u * u * 0.0018, 24, red, { turn: -u * 0.18, edge, line: w, weight: 900 }); }

  // Rooftops with rays behind the tanks.
  const [cx, cy] = [226, 776];
  const roof = () => P.path([[128, 700], [128, 884], [136, 903], [331, 903], [331, 690]], { shut: true });
  roof().fill(cream); P.within(() => { for (let i = 0; i < 24; i += 2) P.path([[cx, cy], [cx + Math.cos(i * 0.2618) * 260, cy + Math.sin(i * 0.2618) * 260], [cx + Math.cos((i + 1) * 0.2618) * 260, cy + Math.sin((i + 1) * 0.2618) * 260]], { shut: true }).fill(red, 0.92); }); roof().line(line, 1.4);
  for (const p of TANKS) { P.round(p[0], p[1], 41).ink(cream, 1.2); P.round(p[0], p[1], 34).line(line, 0.8, [3, 3]); }
  P.text('100', TANKS[0][0] - 1, TANKS[0][1] - 37.5, 5, line); P.text('100', TANKS[1][0] + 1, TANKS[1][1] - 37.5, 5, line); P.text('LIT 300', TANKS[2][0], TANKS[2][1] - 37.5, 5, line);

  // The sky over the exits, and the Drive that goes round on top.
  P.path([[137, 900], [137, LONG], [WIDE, LONG], [WIDE, 878], [430, 878], [430, 850], [331, 772], [331, 900]], { shut: true }).fill('#b9dbe6');
  for (const [x, y, s] of [[190, 1000, 1], [330, 940, 0.8], [392, 900, 1], [280, 1012, 0.7]]) { for (const pass of [0, 1]) for (const [u, v, r] of [[0, 0, 11], [13, 3, 13], [27, 0, 10], [14, -5, 10]]) { P.round(x + u * s, y + v * s, r * s); if (pass) P.fill(cream); else P.line(line, 1.8); } }
  P.path([[449, 600], [449, 930]]).line(line, 32).line('#5f6d74', 29).line(cream, 1.3, [10, 9]);
  c.beginPath(); c.moveTo(P.X(492), P.Y(-10)); c.lineTo(P.X(492), P.Y(930)); c.arc(P.X(380), P.Y(930), 112 * k, 0, -Math.PI / 2, true); c.lineTo(P.X(137), P.Y(1042)); P.line(line, 34).line('#5f6d74', 31).line(cream, 1.4, [13, 11]);
  P.text('DRIVE NORTH', 492, 560, 11, cream, { turn: 90, edge: line, line: 2.6 });
  LANES.forEach(([, s], i) => { P.box(laneX(i) - 19, 906, laneX(i) + 19, 958).fill(cream); P.box(laneX(i) - 19, 878, laneX(i) + 19, 906).fill(cream); P.round(laneX(i), 934, 15.4).ink(cream, 1); P.box(laneX(i) - 15, 886, laneX(i) + 15, 900, 3).ink(cream, 0.9); P.text(s.toUpperCase(), laneX(i) + (i ? 0 : 2), 970, 7, line, { w: i ? 40 : 37, weight: 850, edge: cream, line: 2 }); });

  // The ballpark: grass, dirt, a diamond, and the alley where the goat gets in.
  const park = () => P.path([[47, 706], [47, LONG], [137, LONG], [137, 905], [126, 890], [126, 818], [107, 803], [96, 762], [74, 722]], { shut: true });
  park().fill(green); P.within(() => { for (let i = -6; i < 12; i++) P.path([[i * 20, 690], [i * 20 + 80, 940], [i * 20 + 90, 940], [i * 20 + 10, 690]], { shut: true }).fill('#3d8c60', 0.8); }); park().line(line, 1.3);
  P.path([[CUP.c[0] - 32, CUP.c[1] + 6], [CUP.c[0], CUP.c[1] - 62], [CUP.c[0] + 26, CUP.c[1] - 26], [CUP.c[0] + 34, CUP.c[1] + 8], [CUP.c[0], CUP.c[1] + 36]], { shut: true, soft: true }).ink('#b3653a', 1.1);
  P.path([[CUP.c[0], CUP.c[1] - 46], [CUP.c[0] + 20, CUP.c[1] - 22], [CUP.c[0], CUP.c[1]], [CUP.c[0] - 20, CUP.c[1] - 22]], { shut: true }).fill('#3d8c60').line(cream, 1.5);
  for (const [u, v] of [[0, -46], [20, -22], [-20, -22]]) P.box(CUP.c[0] + u - 2.2, CUP.c[1] + v - 2.2, CUP.c[0] + u + 2.2, CUP.c[1] + v + 2.2).fill(cream);
  P.round(CUP.c[0], CUP.c[1], CUP.r + 1.8).ink('#241a14', 1);
  P.path([[0, 640], [0, LONG], [47, LONG], [47, 716], [38, 700], [20, 676]], { shut: true }).ink('#b98f5c', 1.2); P.path([[22, 700], [22, 925]]).line(line, 0.7, [4, 5], 0.45); P.text('THIS WAY, MURPHY', 23, 802, 7.4, line, { turn: 90, w: 122, weight: 800 });

  // Where to aim, and what for.
  const way = (l: (typeof LAMPS)[number], w: number, words: string[], dx: number, dy: number, al: CanvasTextAlign, ink = line) => { arrow(P, l.x, l.y, l.r + 3, l.turn ?? 0); P.ink(cream, 1); words.forEach((t, i) => P.text(t, l.x + dx, l.y + dy - i * w * 1.2, w, ink, { align: al, weight: 850, edge: '#dcb478', line: 1.6 })); };
  for (const l of LAMPS) {
    if (l.id.startsWith('ride')) P.round(l.x, l.y, l.r + 2.4).ink(cream, 1);
    if (l.id === 'orbit') way(l, 5, ['LIGHTS TANKS'], -4, -27, 'center');
    if (l.id === 'park') way(l, 5, ['INNING', '2,000'], -13, 14, 'right');
    if (l.id === 'gate') { arrow(P, l.x, l.y, l.r + 3, l.turn ?? 0); P.ink(cream, 1); P.text('LET HIM IN', 26, 668, 5.6, cream, { weight: 850, edge: line, line: 1.6, w: 44 }); P.text('10,000', 26, 660, 5, yellow, { weight: 850, edge: line, line: 1.5 }); }
  }
  // The lamps while they are dark: coloured plastic with nothing behind it.
  const OFF = { red: ['#7d2c25', '#e7bfa6'], blue: ['#27516f', '#cfe4ee'], green: ['#1e5236', '#bfe0c6'], yellow: ['#9b752c', '#f2dfae'], cream: ['#b8a47c', line] };
  for (const l of LAMPS) {
    if (l.form === 'ring' || /^(ball|pull|inning)/.test(l.id)) continue;
    const [f, t] = OFF[l.ink];
    if (l.form === 'dot') P.round(l.x, l.y, l.r); else if (l.form === 'arrow') arrow(P, l.x, l.y, l.r, l.turn ?? 0); else if (l.form === 'star') P.star(l.x, l.y, l.r, l.id === 'double' ? 0 : (-STARS[Number(l.id[4])].a * Math.PI) / 180); else P.box(l.x - l.r * 1.3, l.y - l.r * 0.55, l.x + l.r * 1.3, l.y + l.r * 0.55, 2.4);
    P.fill(f); if (l.text) P.text(l.text, l.x, l.y, tall(l), t, { weight: 900, w: l.r * (l.form === 'bar' ? 2.2 : 1.66) });
  }
  P.text('THE L', 345, 430, 9, red, { turn: 66, edge: cream, line: 2.4, weight: 900 }); P.path([[338, 494], [349, 520]]).line(line, 4.6).line(red, 2.6);

  tops(P);
  scoreboard(P);
}

/** The scoreboard on the stands, painted where the tin hides the wood: 100 by 46 millimetres from this corner. */
export const SCORE = { x: 20, y: 12, w: 100, h: 46 };
function scoreboard(P: Pen) {
  const { x, y, w, h } = SCORE, { line, cream, yellow } = INK;
  P.box(x, y, x + w, y + h).ink('#1c4b32', 1.6); P.box(x + 3, y + 3, x + w - 3, y + h - 3, 1).line('#3d8c60', 0.8);
  P.text('INNING', x + 22, y + 37, 9, cream, { weight: 850 }); P.text('9 WIN 25,000', x + 72, y + 37, 7, yellow, { weight: 750 });
  for (const l of LAMPS) if (l.id.startsWith('inning')) { P.round(l.x, l.y, l.r + 0.6).ink('#4d3f1d', 0.7); P.text(l.text!, l.x, l.y, 5.6, '#a8925e', { weight: 850 }); }
  P.path([[x + 6, y + 14], [x + w - 6, y + 14]]).line('#3d8c60', 0.8); P.text('VISITORS WELCOME. NO GOATS.', x + w / 2, y + 8, 5.4, cream, { weight: 650, w: w - 12 });
  void line;
}

/** What lies on top of the blocks and kickers. It is printed where they stand: nobody sees the wood under them. */
function tops(P: Pen) {
  const { line, red, blue, deep, green, cream, yellow } = INK, { c } = P;
  // Shadows that all of it throws on the wood, toward the player.
  c.save(); c.shadowColor = 'rgba(20,12,6,0.55)'; c.shadowBlur = 9 * P.k; c.shadowOffsetY = 5 * P.k;
  for (const b of BLOCKS) P.path(b.at, { shut: true }).fill(line);
  c.shadowBlur = 5 * P.k; c.shadowOffsetY = 3.5 * P.k;
  for (const r of RAILS) { if (r.hidden || r.flap || ['star', 'tank'].includes(r.m)) continue; if (r.at.length === 1) P.round(r.at[0][0], r.at[0][1], Math.max(2, r.r)).fill(line); else if (r.r) P.path(r.at).line(line, r.r * 2); }
  for (const t of TANKS) P.round(t[0], t[1], 20).fill(line);
  c.restore();
  const on = (id: string, f: () => void, under: string) => { const b = BLOCKS.find((q) => q.id === id)!; P.path(b.at, { shut: true }).fill(under); P.within(f); P.path(b.at, { shut: true }).line(line, 1.6); };
  on('left', () => { P.path([[0, 380], [30, 490], [0, 640]], { soft: true }).line(cream, 1.6); P.text('ONE WAY', 10, 540, 7, cream, { turn: 82, w: 60 }); arrow(P, 11, 594, 9, 6); P.fill(cream); }, '#33664b');
  on('right', () => { for (let y = 380; y < 640; y += 11) for (let x = 428; x < 470; x += 15) P.path([[x, y], [x + 3, y + 2.4], [x + 6, y], [x + 9, y + 2.4], [x + 12, y]], { soft: true }).line(deep, 0.9); for (const [x, y, s] of [[454, 556, 1], [444, 498, 1.15], [459, 442, 0.8]]) boat(P, x, y, s); }, blue);
  const deck = () => { P.box(331, 520, 430, 860).fill('#b9c3c4'); for (let y = 520; y < 860; y += 9) P.path([[331, y], [430, y]]).line('#7d8a8d', 1.1); };
  on('station', () => {
    deck();
    for (const x of [377, 414]) for (const d of [-8, 8]) P.path([[x + d, 664], [x + d, 860]]).line('#59443a', 2);
    P.box(338, 688, 368, 846).fill('#8a6a48').line(line, 1); P.box(334, 742, 372, 760, 2).ink(deep, 1.1); P.text('ADDISON', 353, 751, 9.6, cream, { w: 34, weight: 900 });
    for (const y of [700, 722, 780]) P.path([[340, y], [366, y]]).line(line, 0.6, undefined, 0.5);
  }, '#b9c3c4');
  for (const id of ['stepsL', 'stepsR']) on(id, deck, '#b9c3c4');
  on('corner', () => { const x = 487, y = 1037; P.round(x, y, 15).ink(cream, 1.2); P.star(x, y, 13.5, 0, 4, 0.3).fill(deep); P.path([[x, y + 13.5], [x + 4, y], [x, y]], { shut: true }).fill(red); P.path([[x, y + 13.5], [x - 4, y], [x, y]], { shut: true }).fill('#8e2620'); P.text('N', x + 7.5, y + 9.5, 6, line, { weight: 900 }); }, deep);
  on('stands', () => { for (let i = 0; i < 9; i++) P.path([[0, 936 + i * 14], [137, 936 + i * 14]]).line('#2a4d3a', 4); const rnd = dice(3); for (let i = 0; i < 210; i++) P.round(2 + rnd() * 132, 942 + Math.floor(rnd() * 9) * 14, 2.6).fill([red, cream, blue, yellow, '#6b4a34'][Math.floor(rnd() * 5)]); }, '#4b7a60');
  for (const id of ['slingL', 'slingR']) on(id, () => { const m = id === 'slingL' ? 1 : -1, x = MID - m * 135; P.star(x, 312, 13, 0.1 * m).ink(cream, 1); P.path([[MID - m * 104, 236], [MID - m * 152, 340]]).line(yellow, 3); }, red);
  void green;
}
function boat(P: Pen, x: number, y: number, s: number) { P.path([[x - 9 * s, y], [x + 9 * s, y], [x + 6 * s, y - 4 * s], [x - 6 * s, y - 4 * s]], { shut: true }).ink('#8a4a2c', 0.8); P.path([[x + 0.6 * s, y + 1.4 * s], [x + 0.6 * s, y + 17 * s], [x + 8 * s, y + 1.4 * s]], { shut: true }).ink(INK.cream, 0.8); P.path([[x - 0.8 * s, y + 1.4 * s], [x - 0.8 * s, y + 13 * s], [x - 6.5 * s, y + 1.4 * s]], { shut: true }).ink(INK.red, 0.8); }

/** Height of the writing on a lamp. */
const tall = (l: (typeof LAMPS)[number]) => (l.form === 'bar' ? l.r * 0.8 : l.r * ((l.text?.length ?? 1) > 3 ? 0.72 : (l.text?.length ?? 1) > 1 ? 0.85 : 1.15));
function arrow(P: Pen, x: number, y: number, r: number, turn: number) {
  const a = (turn * Math.PI) / 180, q = (u: number, v: number): P2 => [x + u * Math.cos(a) + v * Math.sin(a), y - u * Math.sin(a) + v * Math.cos(a)];
  P.path([q(0, r), q(r * 0.86, -r * 0.1), q(r * 0.42, -r * 0.1), q(r * 0.42, -r), q(-r * 0.42, -r), q(-r * 0.42, -r * 0.1), q(-r * 0.86, -r * 0.1)], { shut: true });
}

/** A billy goat of good family. It would like to see the game. */
function goat(P: Pen, x: number, y: number, s: number) {
  const { c, k } = P, { line, cream, red } = INK, q = (p: P2[]): P2[] => p.map(([a, b]) => [x + a * s, y + b * s]);
  c.save();
  P.path(q([[-44, -34], [-20, -30], [4, -20], [8, 0], [-8, 14], [-44, 16]]), { shut: true, soft: true }).ink(cream, 1.4); // neck
  P.path(q([[-6, 24], [-16, 38], [-32, 42], [-40, 36], [-24, 34], [-14, 20]]), { shut: true, soft: true }).ink('#8d7a5e', 1.2); // horn behind
  P.path(q([[-16, 22], [-30, 16], [-42, 20], [-34, 8], [-18, 10]]), { shut: true, soft: true }).ink(cream, 1.2); // ear
  P.path(q([[-20, 20], [-4, 27], [10, 22], [26, 6], [36, -4], [34, -14], [22, -18], [8, -14], [-8, -14], [-20, -2]]), { shut: true, soft: true }).ink(cream, 1.6); // head
  P.path(q([[4, 24], [-2, 40], [-16, 50], [-28, 49], [-14, 43], [-8, 24]]), { shut: true, soft: true }).ink('#a8926f', 1.3); // horn
  P.path(q([[14, -16], [18, -30], [10, -42], [6, -28], [2, -17]]), { shut: true, soft: true }).ink(cream, 1.3); // beard
  P.round(x + 7 * s, y + 10 * s, 4.4 * s).ink('#fff8e2', 1); P.box(x + 5 * s, y + 8.6 * s, x + 11 * s, y + 11 * s, 0.8).fill(line); // an eye with a level pupil
  P.path(q([[31, -4], [28, -7]])).line(line, 1.6); P.path(q([[33, -13], [24, -11], [17, -13]]), { soft: true }).line(line, 1.2);
  P.path(q([[-30, -26], [-14, -20], [0, -12]]), { soft: true }).line(red, 3.4); P.round(x - 1 * s, y - 15 * s, 3.2 * s).ink(INK.yellow, 0.8); // collar and bell
  c.restore(); void k;
}

// ------------------------------------------------------------- lit lamps --
/** One picture of all lamps as they look when they are lit, each in a square of its own. Gives the place of each as [left, bottom, right, top], 0 to 1. */
export const SHEET = { size: 1024, cells: 8 };
export function lamps(c: C): Map<string, [number, number, number, number]> {
  const { size, cells } = SHEET, g = size / cells, out = new Map<string, [number, number, number, number]>(), HUE = { red: ['#ff5a3c', '#ffd9c0'], blue: ['#5fc4ff', '#e8f8ff'], green: ['#5fe08a', '#eafff0'], yellow: ['#ffc23a', '#fff3cc'], cream: ['#ffd890', '#fff8e6'] };
  c.clearRect(0, 0, size, size);
  LAMPS.forEach((l, i) => {
    const x0 = (i % cells) * g, y0 = Math.floor(i / cells) * g, m = g / 2, k = (g * 0.27) / l.r, [hue, core] = HUE[l.ink];
    c.save(); c.beginPath(); c.rect(x0, y0, g, g); c.clip(); c.translate(x0, y0);
    const glow = c.createRadialGradient(m, m, g * 0.12, m, m, g * 0.5);
    glow.addColorStop(0, `${hue}b0`); glow.addColorStop(0.45, `${hue}48`); glow.addColorStop(1, `${hue}00`);
    c.fillStyle = glow; if (l.form !== 'ring') c.fillRect(0, 0, g, g);
    const P = new Pen(c, k, g / k), u = m / k, mid = c.createRadialGradient(m, m, 0, m, m, g * 0.3);
    mid.addColorStop(0, core); mid.addColorStop(0.55, hue); mid.addColorStop(1, hue);
    c.fillStyle = mid;
    if (l.form === 'dot') P.round(u, u, l.r); else if (l.form === 'star') P.star(u, u, l.r); else if (l.form === 'arrow') arrow(P, u, u, l.r, l.turn ?? 0); else if (l.form === 'bar') P.box(u - l.r * 1.3, u - l.r * 0.55, u + l.r * 1.3, u + l.r * 0.55, 2.4);
    else { const r = c.createRadialGradient(m, m, g * 0.16, m, m, g * 0.5); r.addColorStop(0, `${hue}00`); r.addColorStop(0.18, `${core}ff`); r.addColorStop(0.42, `${hue}cc`); r.addColorStop(1, `${hue}00`); c.fillStyle = r; c.fillRect(0, 0, g, g); }
    if (l.form !== 'ring') c.fill();
    if (l.text) P.text(l.text, u, u, tall(l), INK.line, { weight: 900, w: l.r * (l.form === 'bar' ? 2.2 : 1.66) });
    c.restore();
    out.set(l.id, [x0 / size, 1 - (y0 + g) / size, (x0 + g) / size, 1 - y0 / size]);
  });
  return out;
}

// -------------------------------------------------------------- the apron --
/** Two cards and the scale of the plunger, on green tin: `FIELD` by `APRON` + 34 millimetres. */
export const TIN = { w: FIELD, h: APRON + 34 };
export function apron(c: C, k: number) {
  const P = new Pen(c, k, TIN.h), { line, cream, red, green } = INK;
  P.box(0, 0, TIN.w, TIN.h).fill('#255f40');
  const rnd = dice(5); for (let i = 0; i < 90; i++) P.round(rnd() * TIN.w, rnd() * TIN.h, 0.4 + rnd()).fill('#1c4b32', 0.5);
  P.box(24, 14, 166, 84, 2).ink(cream, 0.9);
  P.text('NORTH SIDE', 95, 76, 8, red, { weight: 900 });
  ['All four stars: double bonus.', 'G-O-A-T opens the gate: 10,000', 'The Drive lights the tanks.', 'Nine innings: 25,000'].forEach((t, i) => P.text(t, 95, 64 - i * 11.6, 6.9, line, { weight: 700, w: 134 }));
  P.text('BALL', MID, 52, 6.5, cream, { weight: 850 });
  for (const n of [1, 2, 3]) P.round(MID + (n - 2) * 24, 36, 9.6).ink('#143726', 1);
  P.box(300, 14, 466, 84, 2).ink(cream, 0.9);
  P.text('PULL FOR', 330, 74, 6.4, red, { weight: 900, align: 'left' });
  LANES.forEach(([, s], i) => { const y = REST[1] - BALL - (WAY * PULL.exits[i]) / PULL.time; P.text(s.toUpperCase(), 450, y, 6.6, line, { align: 'right', weight: 800 }); P.round(459, y, 4).fill('#7c2a24'); P.path([[463.5, y], [468, y]]).line(line, 1); });
  void green;
}

// ------------------------------------------------------------- the glass --
/** The picture at the back, in millimetres, and the windows of the six drums in it: middle, width, height. */
export const GLASS = { w: 520, h: 430, drums: (i: number): [number, number, number, number] => [118 + i * 56.8, 62, 46, 64] };
/** Night over the lake: the L, the park, and somebody who was not let in. */
export function glassArt(c: C, k: number) {
  const P = new Pen(c, k, GLASS.h), { line, red, cream, yellow, green, blue, deep } = INK, { w, h } = GLASS, rnd = dice(21);
  P.box(0, 0, w, h).fill('#17324a');
  for (let i = 0; i < 12; i++) { const a = (i / 24) * Math.PI * 2; P.path([[260, 250], [260 + Math.cos(a) * 520, 250 + Math.sin(a) * 520], [260 + Math.cos(a + 0.131) * 520, 250 + Math.sin(a + 0.131) * 520]], { shut: true }).fill('#24527a'); }
  for (let i = 0; i < 60; i++) P.star(rnd() * w, 290 + rnd() * 140, 1 + rnd() * 1.6, 0, 4, 0.3).fill(cream, 0.9);
  // Downtown, windows lit.
  for (const [x, b, t] of [[300, 46, 250], [340, 34, 305], [366, 42, 270], [402, 30, 330], [428, 46, 284], [470, 40, 240], [262, 40, 214], [500, 30, 210]]) { P.box(x, 120, x + b, t).ink('#0f2233', 1.2); for (let y = 200; y < t - 8; y += 9) for (let u = x + 5; u < x + b - 6; u += 8) if (rnd() < 0.55) P.box(u, y, u + 4, y + 5).fill(yellow, 0.95); }
  P.path([[402 + 15, 330], [402 + 15, 362]]).line(line, 2.4); P.path([[402 + 9, 330], [402 + 9, 352]]).line(line, 1.8);
  // The ballpark on the left, with lights it did not have for another 35 years.
  P.path([[0, 120], [0, 226], [60, 238], [150, 224], [236, 176], [250, 120]], { shut: true }).ink(green, 1.6);
  for (let i = 0; i < 7; i++) P.path([[0, 214 - i * 13], [226 - i * 2, 172 - i * 7]]).line('#1d4f34', 2.4);
  for (let i = 0; i < 150; i++) { const x = rnd() * 212, row = Math.floor(rnd() * 7), y = 214 - row * 13 - (x / 226) * (42 - row * 6) + 5; P.round(x, y, 2.6).fill([red, cream, blue, yellow, '#6b4a34'][Math.floor(rnd() * 5)]); }
  P.box(48, 238, 132, 286, 2).ink('#1d4f34', 1.6); P.text('9TH', 72, 262, 20, cream, { weight: 900 }); P.text('SIDE', 110, 262, 11, yellow, { weight: 800 });
  // The L crosses the picture.
  P.box(0, 150, w, 158).ink('#5a463a', 1.2); for (let x = 12; x < w; x += 46) P.path([[x, 150], [x, 104]]).line('#5a463a', 4.4);
  for (let i = 0; i < 3; i++) { const x = 150 + i * 122; P.box(x, 159, x + 116, 196, 5).ink('#c8b98f', 1.6); P.box(x + 2, 162, x + 114, 169).fill(green); P.box(x + 2, 190, x + 114, 194).fill(green); for (let q = 0; q < 6; q++) P.box(x + 7 + q * 18, 172, x + 20 + q * 18, 187, 1.5).ink('#ffe3a0', 0.9); }
  // Somebody who would like to see the game.
  goat(P, 420, 176, 1.75);
  // The name.
  P.path([[70, 318], [450, 318], [438, 344], [450, 372], [450, 408], [70, 408], [70, 372], [82, 344]], { shut: true }).ink(red, 2.6); P.path([[78, 325], [442, 325], [430, 345], [442, 371], [442, 401], [78, 401], [78, 371], [90, 345]], { shut: true }).line(yellow, 1.6);
  P.text('NORTH SIDE', 260, 363, 58, cream, { edge: line, line: 7, weight: 900, w: 330 }); P.text('NORTH SIDE', 260, 363, 58, cream, { weight: 900, w: 330 });
  // Below: the board with the drums.
  P.box(0, 0, w, 112).ink('#201812', 1.6); P.box(6, 6, w - 6, 106, 4).line(yellow, 1.4);
  for (let i = 0; i < 6; i++) { const [x, y, dw, dh] = GLASS.drums(i); P.box(x - dw / 2 - 3, y - dh / 2 - 3, x + dw / 2 + 3, y + dh / 2 + 3, 3).ink('#8f8064', 1.2); }
  P.text('CHICAGO', 48, 72, 13, yellow, { w: 60, weight: 850 }); P.text('1953', 48, 52, 15, cream, { weight: 850 }); P.text('FOR AMUSEMENT ONLY', 260, 15, 7.5, yellow, { gap: 2, weight: 650 });
  void deep;
}
/** The strip that goes round a drum: 0 at the bottom, 9 at the top. */
export function reelArt(c: C) {
  const { width: w, height: h } = c.canvas, s = h / 10;
  c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1a1614'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${s * 0.86}px ${DISPLAY}`;
  for (let i = 0; i < 10; i++) c.fillText(String(i), w / 2, h - (i + 0.5) * s + s * 0.05);
}
