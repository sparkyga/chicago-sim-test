import * as THREE from 'three';
import { type C, DARK, goat, guest, hose, INK, keeper, lerp, oval, PAPER, puff, seg, snap, soft, stars, sweat } from './cast';

/** An original silent cartoon in one reel, drawn as it plays: a goat with a ticket, and a man with a rule. */
export const TITLE = 'THE GOAT AT THE GATE';
const W = 640, H = 480, FPS = 12, GROUND = 404;
const { sin, cos, abs, max, floor, PI } = Math;
/** Where the sign and the man stand in the street. */
const SIGN = 338, MAN = 456;
const SERIF = "Georgia, 'Times New Roman', 'DejaVu Serif', serif";

/** Scene starts in seconds. */
const S = { title: 0, gate: 3.8, card1: 16.4, coat: 19.2, card2: 31.6, crate: 33.6, card3: 42.6, game: 44.6, card4: 53.4, night: 55.8, field: 63.2, card5: 69.2, end: 71.6, stop: 77 };
export const LENGTH = S.stop;
/** Noises for the pit: [second, name, loudness]. */
export const CUES: [number, string, number][] = [
  [9.0, 'bleat', 0.35], [12.1, 'munch', 1], [12.6, 'munch', 1], [13.1, 'munch', 1], [14.9, 'bump', 0.6], [15.0, 'boing', 1],
  [27.2, 'munch', 1], [27.6, 'munch', 0.8], [30.1, 'bump', 0.6], [30.25, 'boing', 1],
  [37.0, 'munch', 1], [37.5, 'munch', 1], [38.0, 'munch', 1], [38.5, 'munch', 1], [41.4, 'bump', 0.6], [41.55, 'boing', 1],
  [46.0, 'whiff', 1], [49.35, 'crack', 0.45], [49.7, 'cheer', 0.12], [51.25, 'pop', 0.8], [58.0, 'sniff', 1], [60.2, 'creak', 0.6],
  [63.9, 'munch', 0.7], [64.5, 'munch', 0.7], [65.1, 'munch', 0.7], [65.7, 'munch', 0.7], [66.4, 'clap', 0.5], [66.8, 'clap', 0.5], [67.2, 'clap', 0.5], [73.1, 'bleat', 0.5], [75.2, 'munch', 1], [75.55, 'munch', 1], [75.95, 'munch', 1], [76.25, 'burp', 1],
];

const sheet = (w: number, h: number, draw: (c: C) => void) => { const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!); return e; };
const text = (c: C, s: string, x: number, y: number, px: number, color = PAPER, style = '700') => { c.font = `${style} ${px}px ${SERIF}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const rnd = (n: number) => { const q = sin(n * 127.1 + 11.7) * 43758.5453; return q - floor(q); };

/** Brick wall, gate and street: the set for the first half. */
function set(c: C, night: boolean) {
  const sky = c.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, night ? '#1b1b1d' : '#b9b7ae'); sky.addColorStop(1, night ? '#3a3a3c' : '#e4e2d8');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  if (night) { c.fillStyle = PAPER; c.beginPath(); c.arc(116, 84, 34, 0, 7); c.fill(); c.fillStyle = '#1f1f21'; c.beginPath(); c.arc(130, 76, 30, 0, 7); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(243,241,232,${0.3 + rnd(i) * 0.6})`; c.fillRect(rnd(i + 50) * 420, rnd(i + 90) * 190, 2, 2); } }
  else for (const [x, y, s] of [[90, 74, 1], [230, 118, 0.7]]) { c.fillStyle = '#f1efe6'; for (const [a, b, r] of [[-30, 4, 16], [-8, -6, 22], [18, -2, 19], [38, 6, 13]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); } }
  // Row of roofs far away.
  c.fillStyle = night ? '#29292b' : '#c7c5bb'; c.beginPath(); c.moveTo(0, GROUND); for (const [x, y] of [[0, 300], [46, 300], [46, 268], [70, 250], [94, 268], [94, 310], [150, 310], [150, 280], [206, 280], [206, 322], [262, 322], [262, 292], [300, 292], [300, GROUND]]) c.lineTo(x, y); c.fill();
  // Wall.
  const w = night ? '#4b4a48' : '#a2a097', l = night ? '#3c3b3a' : '#8f8d84'; c.fillStyle = w; c.fillRect(312, 96, 340, GROUND - 96); c.strokeStyle = l; c.lineWidth = 2;
  for (let r = 0; r < 20; r++) { const y = 98 + r * 15.4; c.beginPath(); c.moveTo(312, y); c.lineTo(W, y); c.stroke(); for (let k = 0; k < 12; k++) { const x = 312 + k * 30 + (r % 2) * 15; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 15.4); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(312, 96, 340, GROUND - 96); c.fillStyle = night ? '#5b5a57' : '#cfcdc2'; c.fillRect(302, 84, 350, 18); c.strokeRect(302, 84, 350, 18);
  for (let i = 0; i < 4; i++) { const x = 336 + i * 88; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 84); c.lineTo(x, 34); c.stroke(); c.fillStyle = i % 2 ? PAPER : DARK; c.beginPath(); c.moveTo(x, 36); c.lineTo(x + 40, 46); c.lineTo(x, 58); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); }
  // Gate.
  c.fillStyle = night ? '#141415' : '#2b2a29'; c.beginPath(); c.moveTo(452, GROUND); c.lineTo(452, 236); c.arc(516, 236, 64, PI, 0); c.lineTo(580, GROUND); c.fill(); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = night ? '#7b7a74' : PAPER; c.lineWidth = 6; c.stroke();
  // Name over the gate.
  c.fillStyle = INK; c.fillRect(420, 116, 192, 42); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(426, 122, 180, 30); text(c, 'BALL PARK', 516, 138, 24, PAPER, '900');
  // Street.
  c.fillStyle = night ? '#38383a' : '#d5d3c8'; c.fillRect(0, GROUND, W, H - GROUND); c.fillStyle = night ? '#2b2b2d' : '#b5b3a9'; c.fillRect(0, GROUND + 38, W, H); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, GROUND); c.lineTo(W, GROUND); c.moveTo(0, GROUND + 38); c.lineTo(W, GROUND + 38); c.stroke(); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(60 + i * 112, GROUND); c.lineTo(44 + i * 112, GROUND + 38); c.stroke(); }
  // Hydrant.
  c.fillStyle = night ? '#5b5a57' : '#8a8880'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(40, GROUND); c.lineTo(43, GROUND - 38); c.quadraticCurveTo(54, GROUND - 56, 65, GROUND - 38); c.lineTo(68, GROUND); c.closePath(); c.fill(); c.stroke(); c.fillRect(34, GROUND - 32, 40, 9); c.strokeRect(34, GROUND - 32, 40, 9);
}

/** The field with its scoreboard. */
function park(c: C, night: boolean) {
  c.fillStyle = night ? '#1d1d1f' : '#d9d7cc'; c.fillRect(0, 0, W, H);
  if (night) { c.fillStyle = PAPER; c.beginPath(); c.arc(520, 78, 40, 0, 7); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(243,241,232,${0.3 + rnd(i) * 0.6})`; c.fillRect(rnd(i + 5) * W, rnd(i + 9) * 150, 2, 2); } }
  // Stands.
  c.fillStyle = night ? '#38383a' : '#a9a79f'; c.beginPath(); c.moveTo(0, 210); c.lineTo(0, 120); c.lineTo(190, 160); c.lineTo(190, 232); c.fill(); c.beginPath(); c.moveTo(W, 210); c.lineTo(W, 120); c.lineTo(450, 160); c.lineTo(450, 232); c.fill();
  c.strokeStyle = night ? '#2b2b2d' : '#8f8d84'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 138 + i * 17); c.lineTo(190, 172 + i * 13); c.moveTo(W, 138 + i * 17); c.lineTo(450, 172 + i * 13); c.stroke(); }
  // Scoreboard.
  c.fillStyle = INK; c.fillRect(214, 70, 212, 112); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(220, 76, 200, 100); text(c, 'VISITORS', 292, 104, 21); text(c, '9', 386, 104, 27); text(c, 'HOME', 292, 146, 21); text(c, '0', 386, 146, 27); c.fillStyle = INK; for (const x of [240, 400]) c.fillRect(x - 5, 180, 10, 40);
  // Wall and grass.
  c.fillStyle = night ? '#4b4a48' : '#8f8d84'; c.fillRect(0, 212, W, 34); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-4, 212, W + 8, 34);
}

/** Draws the film at any moment. */
export class Film {
  readonly canvas = sheet(W, H, () => {});
  readonly map = new THREE.CanvasTexture(this.canvas);
  /** Mean brightness of the picture, for the light it throws into the room. */
  glow = 0;
  private c = this.canvas.getContext('2d')!;
  private last = -1;
  private day = sheet(W, H, (c) => set(c, false)); private dark = sheet(W, H, (c) => set(c, true));
  private noon = sheet(W, H, (c) => park(c, false)); private moon = sheet(W, H, (c) => park(c, true));
  private edge = sheet(W, H, (c) => { const g = c.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });

  constructor() { this.map.colorSpace = THREE.SRGBColorSpace; this.map.generateMipmaps = false; this.map.minFilter = THREE.LinearFilter; }

  /** Show second `t`. Does nothing until the next picture is due. */
  show(t: number) {
    const f = floor(t * FPS);
    if (f === this.last) return;
    this.last = f;
    this.frame(max(0, f / FPS), f);
    this.map.needsUpdate = true;
  }

  /** Plain white light, before the film catches. */
  blank() { this.last = -1; this.c.fillStyle = '#0c0c0c'; this.c.fillRect(0, 0, W, H); this.map.needsUpdate = true; this.glow = 0; }

  private card(lines: string[], px = 31) {
    const { c } = this;
    c.fillStyle = '#0f0f0f'; c.fillRect(0, 0, W, H);
    c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(38, 38, W - 76, H - 76); c.lineWidth = 1.5; c.strokeRect(47, 47, W - 94, H - 94);
    for (const [x, y, a] of [[47, 47, 0], [W - 47, 47, PI / 2], [W - 47, H - 47, PI], [47, H - 47, -PI / 2]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#0f0f0f'; c.fillRect(-12, -12, 40, 40); c.lineWidth = 2.5; c.beginPath(); c.arc(28, 28, 27, PI, PI * 1.5); c.moveTo(12, 28); c.bezierCurveTo(12, 12, 12, 12, 28, 12); c.stroke(); c.beginPath(); c.arc(20, 20, 4, 0, 7); c.fillStyle = PAPER; c.fill(); c.restore(); }
    lines.forEach((l, i) => text(c, l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.5, px, PAPER, 'italic 600'));
  }
  /** Black with a round hole in it. */
  private iris(x: number, y: number, r: number) { const { c } = this; c.fillStyle = '#000'; c.beginPath(); c.rect(-9, -9, W + 18, H + 18); c.arc(x, y, max(0.01, r), 0, PI * 2, true); c.fill(); }
  private sign(x: number, board: number, turned: number) {
    const { c } = this; c.save(); c.translate(x, GROUND);
    hose(c, 0, 0, 0, -108, 0, 8); c.translate(0, -132); c.scale(max(0.04, abs(cos(turned * PI))), 1);
    if (board > 0) { const cut = 50 - 100 * board; c.save(); c.beginPath(); c.rect(cut, -32, 100 * board + 4, 66); if (board < 1) for (let i = 0; i < 3; i++) { c.moveTo(cut + 10, -20 + i * 20); c.arc(cut, -20 + i * 20, 10, 0, PI * 2, true); } c.clip('evenodd'); c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(-46, -28, 92, 56); c.strokeRect(-46, -28, 92, 56); if (turned > 0.5) { text(c, 'NO', 0, -11, 24, INK, '900'); text(c, 'GOATS', 0, 13, 22, INK, '900'); } else text(c, 'WELCOME', 0, 1, 15, INK, '900'); c.restore(); }
    c.restore();
  }
  /** Being thrown out: over the street with stars. */
  private thrown(t: number, x0: number, extra?: (c: C) => void) {
    const { c } = this, k = seg(t, 0, 1.15), x = lerp(x0, -150, k), y = GROUND - 30 - sin(k * PI) * 170;
    c.save(); c.translate(x, y); c.rotate(-k * 9); goat(c, { x: 0, y: 56, lx: -0.2, ly: -0.5, jaw: 0.8, ear: -0.6, hop: 3 }); extra?.(c); c.restore();
    if (t < 0.7) stars(c, x0 + 30, GROUND - 70, t / 0.7, 7);
    for (let i = 0; i < 4; i++) { const q = k - 0.06 - i * 0.05; if (q > 0 && q < 1) { c.strokeStyle = INK; c.lineWidth = 3; c.globalAlpha = 0.5; const X = lerp(x0, -150, q), Y = GROUND - 30 - sin(q * PI) * 170; c.beginPath(); c.moveTo(X, Y - 12); c.lineTo(X + 26, Y - 14); c.moveTo(X, Y + 12); c.lineTo(X + 24, Y + 10); c.stroke(); c.globalAlpha = 1; } }
  }

  private frame(t: number, f: number) {
    const { c } = this;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    // The picture never sits quite still in the gate.
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.translate((rnd(f) - 0.5) * 1.6, (rnd(f + 7) - 0.5) * 2.2 + (rnd(f + 3) > 0.985 ? 9 : 0));
    this.scene(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    // Age: vignette, flicker, scratches, dust.
    c.drawImage(this.edge, 0, 0);
    const fl = rnd(f + 21) * 0.13; c.fillStyle = `rgba(0,0,0,${fl})`; c.fillRect(0, 0, W, H);
    const g = floor(f / 7);
    if (rnd(g + 4) < 0.55) { const x = rnd(g) * W + (rnd(f) - 0.5) * 2; c.strokeStyle = `rgba(255,255,250,${0.16 + rnd(f + 1) * 0.2})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 1.5, H); c.stroke(); }
    if (rnd(g + 9) < 0.35) { const x = rnd(g + 31) * W; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let i = 0; i < 5; i++) { if (rnd(f * 3 + i) > 0.5) continue; c.fillStyle = rnd(f + i * 5) < 0.5 ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,250,0.7)'; c.beginPath(); oval(c, rnd(f * 1.7 + i) * W, rnd(f * 2.3 + i) * H, 1 + rnd(f + i) * 2.6, 1 + rnd(f - i) * 1.6, rnd(i) * 3); c.fill(); }
    if (rnd(f + 77) < 0.06) { c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 1.5; const x = rnd(f) * W, y = rnd(f + 2) * H; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 30, y - 24, x + 10, y + 30, x + 46, y + 18); c.stroke(); } // a hair
    c.restore();
    const cards = t < S.gate || (t >= S.card1 && t < S.coat) || (t >= S.card2 && t < S.crate) || (t >= S.card3 && t < S.game) || (t >= S.card4 && t < S.night) || (t >= S.card5 && t < S.end);
    this.glow = (cards ? 0.28 : t >= S.night && t < S.card5 ? 0.42 : t > S.end ? 0.4 : 1) * (1 - fl * 1.6);
  }

  private scene(t: number) {
    const { c } = this;
    if (t < S.gate) {
      this.card([]);
      text(c, 'THE GOAT', W / 2, 140, 62, PAPER, '900'); text(c, 'AT THE GATE', W / 2, 202, 50, PAPER, '900');
      c.fillStyle = PAPER; c.fillRect(W / 2 - 90, 244, 180, 2);
      text(c, 'a comedy in one reel', W / 2, 276, 24, PAPER, 'italic 600');
      goat(c, { x: W / 2 - 12, y: 421, s: 0.68, lx: 0.2 + 0.5 * sin(t * 2), shut: t % 1.7 > 1.55 ? 1 : 0, ear: 0.2 * sin(t * 5), jaw: t > 2.6 && t < 3 ? 0.5 : 0 });
      if (t < 0.5) this.iris(W / 2, H / 2, soft(t, 0, 0.5) * 420); if (t > 3.4) this.iris(W / 2, H / 2, (1 - soft(t, 3.4, 3.8)) * 420);
    } else if (t < S.card1) this.gate(t - S.gate);
    else if (t < S.coat) this.card(['He had a ticket.', 'He had manners.', 'He had four legs.']);
    else if (t < S.card2) this.coat(t - S.coat);
    else if (t < S.crate) this.card(['Plan C.'], 44);
    else if (t < S.card3) this.crate(t - S.crate);
    else if (t < S.game) this.card(['Meanwhile,', 'the home team.'], 38);
    else if (t < S.card4) this.game(t - S.game);
    else if (t < S.night) this.card(['Ninth inning.', 'Nobody left to say no.'], 36);
    else if (t < S.field) this.night(t - S.night);
    else if (t < S.card5) this.graze(t - S.field);
    else if (t < S.end) this.card(['At last, somebody', 'who covered the whole outfield.']);
    else this.end(t - S.end);
  }

  /** The ticket, the sign, and what became of the sign. */
  private gate(t: number) {
    const { c } = this;
    c.drawImage(this.day, 0, 0);
    // A gentleman and a lady are let in.
    for (const [d, lady] of [[0, false], [1.1, true]] as const) { const k = seg(t, d, d + 3.2), x = lerp(150, 516, k); if (k < 1) { c.save(); if (x > 440) { c.beginPath(); c.rect(0, 0, 580, H); c.clip(); c.globalAlpha = 1 - seg(x, 486, 516); } guest(c, x, GROUND - (x > 430 ? 4 : 0), t * 7.5 + d * 3, lady); c.restore(); } }
    const eaten = t > 8.3 ? max(0, 1 - floor((t - 8.3) / 0.5 + 1) / 3) : 1, flip = soft(t, 6.0, 6.35), kick = t > 11.1 ? 1 - seg(t, 11.55, 11.9) : seg(t, 10.95, 11.1), angry = t > 9.9;
    this.sign(SIGN, eaten, flip);
    const tip = t > 1.4 && t < 2.2 || t > 2.5 && t < 3.3;
    // Goat.
    const gone = 11.1;
    if (t < gone) {
      const walk = t > 1.6 && t < 4.4 ? (t - 1.6) * 8.4 : undefined, x = lerp(-70, 188, seg(t, 1.6, 4.4)), third = Math.min(2, floor((t - 7.9) / 0.5));
      const reach = snap(t, 4.7, 5.1) * (1 - soft(t, 5.9, 6.2)), see = soft(t, 6.5, 6.8) * (1 - soft(t, 7.2, 7.4)), bite = t > 7.9 && t < 9.4, chew = bite ? abs(sin((t - 7.9) * 6.3)) : 0, cam = t > 7.2 && t < 7.9;
      goat(c, { x, y: GROUND, walk, nx: reach * 50 + (bite ? 6 + third * 33 : see * -4), ny: reach * -24 + (bite ? -14 + chew * 5 : see * -20), tilt: see * -0.3 + sin(t * 9) * see * 0.05, holds: t < 6.6 ? 'ticket' : undefined, jaw: bite ? chew * 0.9 : t > 4.2 && t < 4.6 ? 0.4 : 0, lx: cam ? -0.1 : see ? sin(t * 9) * 0.8 : 0.7, ly: see ? -0.7 : cam ? 0.15 : 0, shut: cam && t % 0.42 > 0.28 ? 1 : t > 9.4 && t < 10.2 ? 1 : 0, belly: 1 + 0.16 * snap(t, 9.3, 9.7), ear: cam ? 0.5 : sin(t * 8) * 0.12 });
      if (t > 9.7 && t < 10.3) { c.globalAlpha = 0.9; text(c, 'gulp', x + 78, GROUND - 178, 22, INK, 'italic 700'); c.globalAlpha = 1; }
    } else this.thrown(t - gone, 240);
    // Keeper.
    const bend = soft(t, 4.9, 5.3) * (1 - soft(t, 5.8, 6.0)), no = t > 5.9 && t < 7.4;
    keeper(c, { x: MAN, y: GROUND, lean: bend * -0.24 + (kick ? 0.22 * kick : 0), mood: angry ? -1 : bend ? 0.2 : t > 5.8 ? -0.35 : 0.1, a: angry ? [26, 14 + sin(t * 30) * 4] : no ? [60, -14] : bend ? [30 + bend * 66, 4] : tip ? [20, -66] : [30, 34], b: angry ? [24, 12 - sin(t * 30) * 4] : [18, 40], cap: true, lx: t < 4 ? 0.2 : 0.7, ly: t > 4 && t < 10 ? 0.5 : 0, kick, steam: angry && t < 11 ? t : 0, hop: angry && t < 10.9 ? abs(sin(t * 16)) * 7 : 0, shut: tip ? 1 : 0, flower: true });
    if (t > 11.9) puff(c, 225, GROUND, seg(t, 11.9, 12.6), 0.8);
    if (t < 0.4) this.iris(320, 260, soft(t, 0, 0.4) * 430); if (t > 12.1) this.iris(MAN, 260, (1 - soft(t, 12.1, 12.6)) * 430);
  }

  /** A gentleman in a long coat, with very small feet. */
  private coat(t: number) {
    const { c } = this;
    c.drawImage(this.day, 0, 0);
    this.sign(SIGN, 1, 1);
    const gone = 10.9, x = t < 3.2 ? lerp(-60, 246, seg(t, 0.3, 3.2)) : lerp(246, 350, soft(t, 5.0, 6.2)), walking = (t > 0.3 && t < 3.2) || (t > 5.0 && t < 6.2), w = walking ? t * 8.5 : 0, wob = walking ? sin(t * 8.5) * 0.09 : sin(t * 2.3) * 0.02;
    const look = t > 6.4, bite = t > 7.9 && t < 8.7, cam = t > 8.8 && t < 10.6, drop = seg(t, 9.5, 9.95);
    const man = (alone: boolean) => {
      c.save(); c.translate(x, GROUND); c.rotate(wob);
      if (!alone) for (const s of [0, PI]) { const a = w + s, fx = walking ? cos(a) * 15 : s ? -11 : 11, fy = walking ? -max(0, sin(a)) * 13 : 0; hose(c, s ? -8 : 8, -40, fx, fy - 8, 4, 7); c.fillStyle = INK; c.fillRect(fx - 7, fy - 11, 15, 11); }
      // Coat.
      c.fillStyle = '#6b6963'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -132); c.quadraticCurveTo(-34, -70, -36, -24); c.quadraticCurveTo(0, -14, 36, -24); c.quadraticCurveTo(34, -70, 22, -132); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(4, -132); c.quadraticCurveTo(10, -76, 6, -20); c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = INK; c.beginPath(); c.arc(17, -112 + i * 22, 3.6, 0, 7); c.fill(); } c.fillStyle = INK; c.fillRect(-32, -78, 64, 8);
      c.fillStyle = '#6b6963'; c.beginPath(); c.moveTo(-26, -136); c.lineTo(-8, -118); c.lineTo(4, -134); c.lineTo(16, -118); c.lineTo(28, -136); c.closePath(); c.fill(); c.stroke();
      if (alone) { c.restore(); return; }
      // Sleeves: one with a cane, one raises the hat.
      const lift = snap(t, 3.5, 3.9) * (1 - soft(t, 4.4, 4.8));
      hose(c, -18, -118, -40, -78, -8, 14, INK); hose(c, -18, -118, -40, -78, -8, 9, '#6b6963'); hose(c, -40, -80, -48, 0, 0, 4); hose(c, 20, -118, lerp(44, 20, lift), lerp(-80, -186, lift), 14, 14, INK); hose(c, 20, -118, lerp(44, 20, lift), lerp(-80, -186, lift), 14, 9, '#6b6963');
      // The head, upright. The body is none of anybody's business.
      const nx = bite ? 42 : look && t < 7.9 ? 26 * soft(t, 6.4, 7.6) : 0, ny = bite ? 20 : look && t < 7.9 ? 12 * soft(t, 6.4, 7.6) : 0;
      hose(c, 2, -130, 6 + nx, -160 + ny, 0, 26); hose(c, 2, -130, 6 + nx, -160 + ny, 0, 18, PAPER);
      c.save(); c.translate(-54 + nx, -44 + ny); c.beginPath(); c.rect(18, -200, 160, 124); c.clip(); goat(c, { x: 0, y: 0, lx: cam ? -0.1 : look ? 0.9 : 0.6, ly: cam ? 0.1 : look ? 0.4 : 0, jaw: bite ? abs(sin(t * 9)) : 0, shut: cam && t % 0.5 > 0.36 ? 1 : 0, holds: cam && t < 9.6 ? 'flower' : undefined }); c.restore();
      const hx = 8 + nx, hy = -166 + ny;
      // False moustache.
      if (drop < 1) { c.save(); c.translate(hx + 24, hy + 13 + drop * 150); c.rotate(drop * 2.4 + sin(drop * 14) * 0.4); c.fillStyle = INK; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-10, -6, -18, 2, -22, -2); c.bezierCurveTo(-18, 12, -4, 10, 0, 4); c.bezierCurveTo(4, 10, 18, 12, 22, -2); c.bezierCurveTo(18, 2, 10, -6, 0, 0); c.fill(); c.restore(); }
      // Hat, with two holes nobody mentions.
      c.save(); c.translate(hx - 2, hy - 19 - lift * 30); c.rotate(-0.1 - lift * 0.4); c.fillStyle = '#4c4b48'; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-17, -4); c.quadraticCurveTo(-15, -27, 0, -23); c.quadraticCurveTo(15, -28, 18, -4); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(1, -3, 31, 7, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(-17, -10, 35, 5); c.restore();
      if (look && t < 7.9) sweat(c, hx, hy - 6, t);
      c.restore();
    };
    if (t < gone) man(false); else { c.save(); const k = seg(t, gone + 0.5, gone + 0.85); c.translate(x - k * 30, GROUND); c.rotate(-k * 1.5); c.translate(-x, -GROUND); man(true); c.restore(); this.thrown(t - gone, x); }
    const nod = t > 3.6 && t < 4.9, kick = t > 10.95 ? 1 - seg(t, 11.3, 11.6) : seg(t, 10.8, 10.95), mad = t > 10.2;
    if (look && t < 7.9) { c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = (t * 1.4 + i / 3) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc(414 - q * 22, GROUND - 122, 6 + q * 6, 2.6, 3.7); c.stroke(); } c.globalAlpha = 1; }
    keeper(c, { x: MAN, y: GROUND, lean: nod ? sin(t * 8) * 0.05 : t > 1.8 && t < 3.4 ? -0.1 : 0, mood: mad ? -1 : t < 3.5 ? -0.3 : 0.35, a: mad ? [26, 12 + sin(t * 30) * 4] : t > 4.7 && t < 6.4 ? [-44, 20] : nod ? [20, -66] : [30, 34], b: mad ? [24, 14] : [18, 40], lx: cam ? 0 : 0.6, ly: cam ? 0 : look ? -0.3 : 0.1, flower: t < 8.25, kick, steam: mad && t < 10.9 ? t : 0, shut: cam && t % 0.5 > 0.36 ? 1 : 0 });
    if (t < 0.35) this.iris(320, 260, soft(t, 0, 0.35) * 430); if (t > 12.0) this.iris(MAN, 260, (1 - soft(t, 12.0, 12.4)) * 430);
  }

  /** Peanuts, delivered on foot. */
  private crate(t: number) {
    const { c } = this;
    c.drawImage(this.day, 0, 0);
    this.sign(SIGN, 1, 1);
    // It only moves while nobody is looking.
    const look = (t > 1.3 && t < 1.9) || (t > 2.7 && t < 3.2), run = [[0.2, 1.25, -70, 80], [2.0, 2.6, 80, 160], [3.3, 3.8, 160, 212]], gone = 7.8;
    let x = -70, moving = false;
    for (const [a, b, p, q] of run) if (t >= a) { x = lerp(p, q, seg(t, a, b)); moving = t < b; }
    const eat = floor(seg(t, 3.4, 5.4) * 5), shake = t > 3.4 && t < 5.5 ? sin(t * 60) * 2.5 : 0, open = t > 5.6;
    if (t < gone) {
      if (open) goat(c, { x, y: GROUND, belly: 1.42 - 0.12 * soft(t, 5.6, 6.2), holds: t < 6.5 ? 'plank' : undefined, jaw: t > 6.3 && t < 7 ? abs(sin(t * 14)) * 0.7 : 0, lx: t > 6.2 ? 0.8 : -0.1, ly: t > 6.2 ? -0.4 : 0.1, shut: t % 0.6 > 0.48 ? 1 : 0, ear: 0.3 });
      else {
        const u = moving ? -7 : 0;
        for (const [hx, ph] of [[-30, 0], [-18, PI], [22, PI], [34, 0]]) { const a = t * 11 + ph, fx = x + hx + (moving ? cos(a) * 11 : 0), fy = GROUND - (moving ? max(0, sin(a)) * 9 : 0); if (moving || t < 0.2) { hose(c, x + hx, GROUND - 24, fx, fy - 6, 3, 7); c.fillStyle = INK; c.fillRect(fx - 6, fy - 9, 13, 9); } }
        c.save(); c.translate(x + shake, GROUND + u); c.fillStyle = '#c9c6ba'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(-54, -92, 108, 84); c.strokeRect(-54, -92, 108, 84); c.lineWidth = 3; for (const y of [-64, -36]) { c.beginPath(); c.moveTo(-54, y); c.lineTo(54, y); c.stroke(); }
        c.save(); c.rotate(-0.03); text(c, 'PEANUTS', 0, -49, 23, INK, '900'); c.restore();
        // Bites out of it.
        for (let i = 0; i < eat; i++) { const [bx, by] = [[46, -84], [-48, -20], [50, -26], [-46, -86], [4, -92]][i]; c.fillStyle = '#1a1a1a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(bx + cos(k * 1.7) * 11, by + sin(k * 1.7) * 9, 11, 0, 7); c.fill(); } if (i === 0) { c.fillStyle = PAPER; c.beginPath(); c.arc(44, -84, 5, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(46, -84, 2.5, 0, 7); c.fill(); } }
        c.restore();
      }
      // Shells.
      if (t > 3.5) for (let i = 0; i < 16; i++) { const b = 3.5 + (i / 16) * 2, q = t - b; if (q < 0) continue; const vx = (rnd(i) - 0.4) * 150, y = Math.min(0, -70 - 120 * q + 330 * q * q), qq = Math.min(q, 0.86); c.save(); c.translate(x + vx * qq, GROUND + y - 3 + rnd(i + 4) * 20); c.rotate(i + qq * 5); c.fillStyle = '#d9d6cb'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); oval(c, -4, 0, 6, 4.5); oval(c, 4, 0, 5.5, 4.2); c.stroke(); c.fill(); c.restore(); }
    } else this.thrown(t - gone, x);
    const see = t > 5.9, mad = t > 6.9, kick = t > 7.85 ? 1 - seg(t, 8.2, 8.5) : seg(t, 7.7, 7.85), whistle = !look && t < 5.8;
    keeper(c, { x: MAN, y: GROUND, dir: whistle ? 1 : -1, mood: mad ? -1 : look ? -0.3 : see ? 0.4 : 0.1, mouth: whistle ? 0.5 : see && !mad ? 1 : 0, lx: see ? 0.5 : 0.6, ly: see ? 0.5 : whistle ? -0.6 : 0.4, a: mad ? [28, 12 + sin(t * 30) * 4] : look ? [22, -40] : whistle ? [-26, 44] : [30, 34], b: [18, 42], kick, steam: mad && t < 7.8 ? t : 0, flower: false, lean: whistle ? sin(t * 5) * 0.03 : 0 });
    if (whistle) for (let i = 0; i < 2; i++) { const q = (t * 0.9 + i / 2) % 1; c.globalAlpha = 1 - q; text(c, i ? '\u266A' : '\u266B', 500 + q * 34 + sin(q * 9) * 5, GROUND - 178 - q * 46, 28, INK, '700'); c.globalAlpha = 1; }
    if (t < 0.35) this.iris(320, 260, soft(t, 0, 0.35) * 430); if (t > 8.6) this.iris(MAN, 260, (1 - soft(t, 8.6, 9.0)) * 430);
  }

  /** What the crowd was looking at instead. */
  private game(t: number) {
    const { c } = this;
    if (t < 5.6) {
      c.drawImage(this.noon, 0, 0);
      c.fillStyle = '#bdbbb0'; c.fillRect(0, 246, W, H); c.fillStyle = '#e2dfd3'; c.beginPath(); c.moveTo(320, 300); c.lineTo(560, 480); c.lineTo(80, 480); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 246); c.lineTo(W, 246); c.stroke();
      // Crowd, waiting for something to clap at.
      for (let i = 0; i < 26; i++) { const l = i < 13, k = i % 13, x = l ? 8 + k * 14 : W - 8 - k * 14, y = 168 + (i % 3) * 16 + (13 - k) * -2; c.fillStyle = INK; c.beginPath(); c.arc(x, y + (t > 4.6 ? -abs(sin(t * 12 + i)) * 7 : 0), 6, 0, 7); c.fill(); }
      // Batter: swings so hard that he screws himself into the ground.
      const swing = seg(t, 1.35, 1.6), spin = soft(t, 1.5, 2.9), sink = soft(t, 1.7, 2.9) * 62, second = t > 3.4, hit = seg(t, 4.7, 4.85);
      c.save(); c.beginPath(); c.rect(0, 0, W, 442); c.clip(); c.translate(236, 442 + (second ? 40 : sink)); const sq = second ? 1 : cos(spin * 20); c.scale(sq === 0 ? 0.05 : sq, 1);
      keeper(c, { x: 0, y: 0, dir: 1, s: 0.86, team: true, mood: second ? 0.8 : -0.4, a: [lerp(-14, 46, second ? hit : swing), -8], b: [lerp(-10, 50, second ? hit : swing), -4], lx: 0.8, cap: true });
      const ba = lerp(-2.3, 0.5, second ? hit : swing); c.save(); c.translate(lerp(-20, 44, second ? hit : swing), -108); c.rotate(ba); c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, -4); c.lineTo(58, -9); c.quadraticCurveTo(72, 0, 58, 9); c.lineTo(-6, 4); c.closePath(); c.fill(); c.stroke(); c.restore(); c.restore();
      if (t > 1.6 && !second) { for (let i = 0; i < 3; i++) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(236, 400 - i * 34, 64 + i * 8, 13, 0, t * 20 + i, t * 20 + i + 4); c.stroke(); } puff(c, 236, 446, (t * 2) % 1, 0.8); }
      if (second) puff(c, 236, 450, seg(t, 3.4, 3.9), 0.9);
      // Pitcher and ball.
      const wind = t < 0.9 ? seg(t, 0.2, 0.9) : t > 3.9 ? seg(t, 3.9, 4.4) : 0;
      keeper(c, { x: 492, y: 388, s: 0.62, dir: -1, team: true, mood: 0.2, a: [lerp(-34, 44, wind), lerp(-44, -10, wind)], b: [20, 20], kick: wind > 0.4 && wind < 1 ? 0.4 : 0 });
      const p1 = seg(t, 0.9, 1.5), p2 = seg(t, 4.35, 4.75);
      const ball = (x: number, y: number, r: number) => { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
      if (p1 > 0 && p1 < 1) ball(lerp(454, 150, p1), 326 + p1 * 10, 7); if (p2 > 0 && p2 < 1) ball(lerp(454, 282, p2), 326 + p2 * 8, 7);
      if (t > 1.45 && t < 2.6) text(c, 'STEE-RIKE', 330, 268 - seg(t, 1.45, 1.7) * 10, 38, INK, 'italic 900');
      if (t > 4.75) { const k = seg(t, 4.75, 5.6); ball(lerp(282, 336, k), 334 - k * 330, 7 - k * 3); if (k < 0.35) stars(c, 286, 330, k / 0.35, 6); text(c, 'CRACK', 384, 300, 40, INK, 'italic 900'); }
    } else {
      // Outside, where somebody is still waiting.
      c.drawImage(this.day, 0, 0);
      this.sign(SIGN, 1, 1);
      const q = t - 5.6, k = seg(q, 0.25, 1.05), caught = q > 1.05;
      goat(c, { x: 170, y: GROUND, sit: 1, nx: caught ? 0 : -4, ny: caught ? 8 * (1 - snap(q, 1.05, 1.4)) : -12 * soft(q, 0.3, 0.7), tilt: caught ? 0 : -0.75 * soft(q, 0.3, 0.7), jaw: !caught && q > 0.6 ? 1 : 0, holds: caught ? 'ball' : undefined, lx: caught ? -0.05 : 0.6, ly: caught ? 0.1 : -0.8, shut: caught && q % 0.6 > 0.42 ? 1 : 0, ear: caught ? 0.6 : -0.4 });
      if (!caught && k > 0) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(lerp(420, 236, k), lerp(-10, GROUND - 138, k * k), 9, 0, 7); c.fill(); c.stroke(); }
      if (caught && q < 1.7) stars(c, 246, GROUND - 130, seg(q, 1.05, 1.7), 5);
      if (q > 1.6) { text(c, 'Out.', 196, GROUND - 196, 32, INK, 'italic 700'); }
    }
    if (t < 0.35) this.iris(320, 260, soft(t, 0, 0.35) * 430); if (t > 8.4) this.iris(232, 270, (1 - soft(t, 8.4, 8.8)) * 430);
  }

  /** Two who had a long day. */
  private night(t: number) {
    const { c } = this, open = soft(t, 4.2, 5.4);
    c.drawImage(this.dark, 0, 0);
    if (open > 0) { c.save(); c.beginPath(); c.moveTo(458, GROUND); c.lineTo(458, 236); c.arc(516, 236, 58, PI, 0); c.lineTo(574, GROUND); c.clip(); const g = c.createLinearGradient(458, 0, 574, 0); g.addColorStop(0, '#f1efe6'); g.addColorStop(1, '#b9b7ae'); c.fillStyle = g; c.fillRect(574 - 116 * open, 170, 116 * open, 240); c.restore(); c.fillStyle = `rgba(241,239,230,${0.2 * open})`; c.beginPath(); c.moveTo(458, GROUND); c.lineTo(574, GROUND); c.lineTo(520, H); c.lineTo(250, H); c.fill(); }
    // The last of the crowd goes home.
    for (const [d, lady] of [[0, true], [0.5, false], [1.1, false]] as const) { const x = lerp(430, -80, seg(t, d, d + 3)); if (x > -70 && x < 429) guest(c, x, GROUND + 26, t * 5 + d, lady, -1, 1); }
    // Keeper on a box, cap in hand.
    const up = t > 3.9, wx = up ? lerp(336, 424, soft(t, 3.9, 4.5)) : 336;
    if (!up || t < 7.4) { c.fillStyle = '#8a8880'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(312, GROUND - 32, 52, 32); c.strokeRect(312, GROUND - 32, 52, 32); }
    const sniff = t > 2.0 && t < 2.8;
    keeper(c, { x: wx, y: GROUND, sit: up ? 0 : 1, dir: up ? 1 : -1, cap: up, mood: 1, walk: up && t < 4.5 ? t * 9 : undefined, lx: up ? -0.8 : t > 2.6 ? 0.6 : 0.2, ly: up ? 0.2 : t > 2.6 ? 0.1 : 0.8, a: up ? (t > 4.4 ? [52, 8] : [20, 36]) : sniff ? [26, -34] : t > 3 ? [48, 18] : [30, 36], b: up ? [30, -34] : [18, 40], shut: !up && t < 2 && t % 1.1 > 0.7 ? 1 : 0, lean: up ? 0 : 0.1 });
    if (!up && t < 2.4) for (let i = 0; i < 2; i++) { const q = (t * 0.8 + i / 2) % 1; c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); oval(c, 312, GROUND - 118 + q * 86, 3.4, 5); c.fill(); c.stroke(); }
    // Goat brings what it caught.
    const inside = t > 5.2, x = inside ? lerp(172, 516, seg(t, 5.2, 7.0)) : lerp(-70, 172, seg(t, 0.5, 2.0)), walk = (t > 0.5 && t < 2) || inside ? t * 8.4 : undefined, give = soft(t, 2.3, 2.7), fade = inside ? 1 - seg(x, 480, 516) : 1;
    if (fade > 0) { c.save(); c.globalAlpha = fade; goat(c, { x, y: GROUND, walk, sit: t > 2 && !inside ? 1 : 0, nx: t > 2 && !inside ? 10 * give : 0, ny: t > 2 && !inside ? 4 * give : 0, holds: t < 3.1 ? 'ball' : undefined, lx: 0.8, ly: t > 2 && !inside ? -0.3 : 0, shut: t > 3.1 && t < 3.7 ? 1 : 0, ear: t > 3.1 ? 0.5 : 0, jaw: 0 }); c.restore(); }
    if (t > 3.1 && !up) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(286, GROUND - 98, 9, 0, 7); c.fill(); c.stroke(); }
    if (t < 0.4) this.iris(320, 260, soft(t, 0, 0.4) * 430); if (t > 7.0) this.iris(516, 300, (1 - soft(t, 7.0, 7.4)) * 430);
  }

  /** The outfield, at last. */
  private graze(t: number) {
    const { c } = this;
    c.drawImage(this.moon, 0, 0);
    // Four rows, each shorter behind the goat.
    const rows = 4, k = Math.min(rows - 0.001, max(0, (t - 0.2) / 1.24)), r = floor(k), q = k - r, y = (i: number) => 276 + i * 50 + i * i * 3;
    for (let i = 0; i < rows; i++) { const y0 = i ? y(i) - 26 - i * 2 : 246, y1 = i < rows - 1 ? y(i + 1) - 28 - i * 2 : H, d = i % 2 ? -1 : 1, x = lerp(d > 0 ? -90 : W + 90, d > 0 ? W + 90 : -90, i < r ? 1 : i === r ? q : 0); c.fillStyle = '#4a4a48'; c.fillRect(0, y0, W, y1 - y0); const cut = d > 0 ? [0, x] : [x, W - x]; c.fillStyle = i % 2 ? '#8f8d84' : '#a5a39a'; if (cut[1] > 0 && (i < r || i === r)) c.fillRect(cut[0], y0, cut[1], y1 - y0);
      // Tufts that are still there.
      c.strokeStyle = '#6b6963'; c.lineWidth = 3; for (let g = 0; g < 26; g++) { const gx = g * 26 + rnd(g + i * 40) * 14; if (d > 0 ? gx < x : gx > x) continue; const gy = y0 + 12 + rnd(g * 3 + i) * (y1 - y0 - 16); c.beginPath(); c.moveTo(gx - 5, gy - 9); c.lineTo(gx, gy); c.lineTo(gx + 1, gy - 12); c.moveTo(gx, gy); c.lineTo(gx + 6, gy - 8); c.stroke(); } }
    const d = r % 2 ? -1 : 1, x = lerp(d > 0 ? -90 : W + 90, d > 0 ? W + 90 : -90, q), s = 0.62 + r * 0.13;
    if (t > 0.2 && k < rows - 0.01) { goat(c, { x, y: y(r) + 16, s, dir: d, walk: t * 17, nx: 6, ny: 58, tilt: 0.5, jaw: abs(sin(t * 15)) * 0.8, lx: 0.5, ly: 0.4, belly: 1.05 + r * 0.07 }); for (let i = 0; i < 6; i++) { const a = (t * 5 + i / 6) % 1; c.strokeStyle = '#c9c6ba'; c.lineWidth = 3; const gx = x + d * (76 * s - a * 60 * s), gy = y(r) + 4 - sin(a * PI) * 46 * s - rnd(i) * 14; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 5, gy + 7); c.stroke(); } }
    // One man in the stands.
    const j = abs(sin(t * 9)) * 9; c.save(); c.beginPath(); c.rect(0, 0, W, 212); c.clip(); keeper(c, { x: 92, y: 262 - j, s: 0.66, dir: 1, mood: 0.7, a: [14, -62 + sin(t * 18) * 8], b: [26, -60 - sin(t * 18) * 8], mouth: 1, lx: 0.6, ly: 0.6, cap: false }); c.restore();
    const cap = (t * 0.7) % 1; c.save(); c.translate(116 + sin(t * 4) * 8, 120 - sin(cap * PI) * 74); c.rotate(cap * 12); c.fillStyle = '#4c4b48'; c.strokeStyle = PAPER; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, 16, 8, 0, PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(12, 0); c.lineTo(26, 3); c.stroke(); c.restore();
    if (t < 0.35) this.iris(320, 280, soft(t, 0, 0.35) * 430); if (t > 5.5) this.iris(320, 300, (1 - soft(t, 5.5, 5.95)) * 430);
  }

  /** The end, most of it. */
  private end(t: number) {
    const { c } = this;
    c.fillStyle = '#0f0f0f'; c.fillRect(0, 0, W, H);
    if (t < 2.3) {
      // The hole closes, somebody holds it open.
      const hold = t > 0.8 && t < 2.0, r = t < 0.8 ? lerp(330, 92, soft(t, 0, 0.75)) : hold ? 92 + snap(t, 0.85, 1.15) * 26 + sin(t * 24) * 2 : (1 - soft(t, 2.0, 2.12)) * 118;
      c.fillStyle = '#c9c6ba'; c.fillRect(0, 0, W, H);
      goat(c, { x: 196, y: 430, s: 2.0, nx: -6, lx: hold ? -0.15 : 0.4, ly: 0, shut: t > 1.2 && t < 1.42 ? 1 : 0, jaw: t > 1.5 && t < 1.95 ? 0.9 : 0, ear: 0.4 + sin(t * 7) * 0.2 });
      this.iris(320, 200, r);
      if (hold) for (const s of [1, -1]) { hose(c, 320 + s * 260, 330, 320 + s * r * 0.93, 210, s * 20, 15, PAPER); c.fillStyle = PAPER; c.save(); c.translate(320 + s * r * 0.93, 210); c.rotate(s * 1.57); c.fillRect(-12, -10, 24, 20); c.restore(); }
      return;
    }
    const q = t - 2.3, bites = floor(seg(q, 1.0, 2.1) * 3.999);
    this.card([]);
    text(c, 'THE', 214, 236, 82, PAPER, '900');
    c.save(); c.beginPath(); c.rect(306, 150, lerp(230, 0, bites / 3), 170); c.clip(); text(c, 'END', 412, 236, 82, PAPER, '900'); c.restore();
    if (bites > 0 && bites < 3) { c.fillStyle = '#0f0f0f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(306 + 230 * (1 - bites / 3), 170 + i * 30, 17, 0, 7); c.fill(); } }
    const come = snap(q, 0.5, 0.95), leave = soft(q, 2.75, 3.05), x = lerp(W + 190, 306 + 230 * (1 - bites / 3) + 104, come) + leave * 300;
    goat(c, { x, y: 356, s: 1.3, dir: -1, jaw: q > 0.95 && q < 2.1 ? abs(sin(q * 9)) : q > 2.35 && q < 2.65 ? 0.6 : 0, lx: q > 2.1 ? -0.1 : 0.7, ly: 0, shut: q > 2.7 ? 1 : 0, belly: 1 + bites * 0.08, ear: 0.3 });
  }
}
