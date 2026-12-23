import { DISPLAY } from '../../game/art';
import { dice, words } from '../shows/kit';

type C = CanvasRenderingContext2D;
export const RED = '#c4261a', YEL = '#f7c81e', INK = '#2a1510', CREAM = '#fbf1d3';

/** Hot dog seen from the side, `w` wide. */
export function icon(c: C, x: number, y: number, w: number) {
  const h = w * 0.3;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#c98a3e'; c.beginPath(); c.roundRect(-w * 0.43, -h * 0.1, w * 0.86, h * 0.62, h * 0.3); c.fill();
  c.strokeStyle = '#8d2c14'; c.lineWidth = h * 0.46; c.beginPath(); c.moveTo(-w * 0.42, -h * 0.12); c.quadraticCurveTo(0, h * 0.06, w * 0.42, -h * 0.12); c.stroke();
  c.strokeStyle = '#b8431f'; c.lineWidth = h * 0.3; c.stroke();
  c.fillStyle = '#e3aa57'; c.beginPath(); c.roundRect(-w * 0.44, h * 0.08, w * 0.88, h * 0.52, h * 0.26); c.fill();
  c.strokeStyle = '#ffd21f'; c.lineWidth = h * 0.13; c.beginPath();
  for (let i = 0; i <= 12; i++) { const u = -0.36 + 0.06 * i; c.lineTo(u * w, -h * 0.13 + (i % 2 ? h * 0.1 : -h * 0.1)); }
  c.stroke();
  c.fillStyle = '#5a3a1a'; for (let i = 0; i < 16; i++) c.fillRect((-0.38 + 0.05 * i) * w, h * (0.2 + 0.24 * ((i * 7) % 5) / 5), w * 0.01, w * 0.007);
  c.restore();
}

export function band(c: C, w: number, h: number) {
  c.fillStyle = YEL; c.fillRect(-4, -4, w + 8, h + 8);
  c.fillStyle = RED; c.fillRect(-4, -4, w + 8, h * 0.07 + 4); c.fillRect(-4, h * 0.93, w + 8, h * 0.07 + 4);
  words(c, 'THE WIENERS CIRCLE', w / 2, h * 0.5, w * 0.72, h * 0.74, RED, 900, DISPLAY, '#7c140c', h * 0.035);
  icon(c, w * 0.066, h * 0.52, w * 0.1); icon(c, w * 0.934, h * 0.52, w * 0.1);
}

export function pole(c: C, w: number, h: number) {
  c.fillStyle = YEL; c.fillRect(-4, -4, w + 8, h + 8);
  c.strokeStyle = RED; c.lineWidth = w * 0.02; c.strokeRect(w * 0.022, w * 0.022, w * 0.956, h - w * 0.044);
  const y = h * 0.42, r = h * 0.335;
  c.fillStyle = RED; c.beginPath(); c.arc(w / 2, y, r, 0, 7); c.fill();
  c.fillStyle = CREAM; c.beginPath(); c.arc(w / 2, y, r * 0.9, 0, 7); c.fill();
  c.fillStyle = RED; c.beginPath(); c.arc(w / 2, y, r * 0.84, 0, 7); c.fill();
  words(c, 'THE', w / 2, y - r * 0.56, r, r * 0.28, YEL, 800);
  c.fillStyle = CREAM; c.fillRect(w * 0.05, y - r * 0.33, w * 0.9, r * 0.66);
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(w * 0.05, y - r * 0.33, w * 0.9, r * 0.66);
  words(c, 'WIENERS', w / 2, y, w * 0.84, r * 0.62, RED, 900);
  words(c, 'CIRCLE', w / 2, y + r * 0.56, r * 1.2, r * 0.36, YEL, 800);
  words(c, 'CHAR DOGS   FRIES   OPEN LATE', w / 2, h * 0.885, w * 0.88, h * 0.115, INK, 800);
}

export function menu(c: C, w: number, h: number) {
  c.fillStyle = '#20130f'; c.fillRect(-4, -4, w + 8, h + 8);
  c.fillStyle = RED; c.fillRect(-4, -4, w + 8, h * 0.19 + 4);
  words(c, 'SAY IT AND MOVE LEFT', w / 2, h * 0.095, w * 0.9, h * 0.15, CREAM, 800);
  const rows: [string, string][] = [['CHAR DOG', 'the reason you came'], ['POLISH', 'its bigger cousin'], ['CHAR BURGER', 'fine'], ['CHEESE FRIES', 'a vegetable'], ['LEMONADE', 'also a vegetable']];
  rows.forEach(([a, b], i) => {
    const y = h * (0.29 + i * 0.147);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = YEL; c.font = `800 ${h * 0.125}px ${DISPLAY}`; c.fillText(a, w * 0.05, y);
    c.textAlign = 'right'; c.fillStyle = '#e9dcc0'; c.font = `500 ${h * 0.085}px ${DISPLAY}`; c.fillText(b, w * 0.95, y);
  });
}

/** What "everything" means, for whoever looks up before ordering. */
export function chart(c: C, w: number, h: number) {
  c.fillStyle = CREAM; c.fillRect(-4, -4, w + 8, h + 8);
  c.fillStyle = RED; c.fillRect(-4, -4, w + 8, h * 0.17 + 4);
  words(c, 'EVERYTHING', w / 2, h * 0.09, w * 0.9, h * 0.15, YEL, 900);
  icon(c, w * 0.5, h * 0.56, w * 0.44);
  const L: [string, number, number, number, number, string][] = [['mustard', 0.17, 0.3, 0.37, 0.5, '#d9a400'], ['relish', 0.13, 0.5, 0.31, 0.55, '#1f8f3f'], ['onion', 0.13, 0.7, 0.33, 0.62, '#6b6257'], ['tomato', 0.24, 0.88, 0.42, 0.66, '#c4261a'], ['pickle', 0.87, 0.3, 0.63, 0.5, '#6d8a22'], ['sport peppers', 0.84, 0.72, 0.68, 0.57, '#3f8f2a'], ['celery salt', 0.66, 0.89, 0.57, 0.66, '#4a4a35']];
  c.lineWidth = 2;
  for (const [t, x, y, u, v, k] of L) { c.strokeStyle = '#7d6a55'; c.beginPath(); c.moveTo(x * w, y * h); c.lineTo(u * w, v * h); c.stroke(); c.font = `700 ${h * 0.105}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = c.measureText(t).width; c.fillStyle = CREAM; c.fillRect(x * w - l / 2 - 4, y * h - h * 0.055, l + 8, h * 0.11); c.fillStyle = k; c.fillText(t, x * w, y * h); }
}

export function noKetchup(c: C, w: number, h: number) {
  c.fillStyle = '#fdfaf0'; c.fillRect(-4, -4, w + 8, h + 8);
  const y = h * 0.4, r = w * 0.36;
  c.fillStyle = '#b3281c'; c.beginPath(); c.moveTo(w * 0.45, y - r * 0.5); c.lineTo(w * 0.55, y - r * 0.5); c.lineTo(w * 0.61, y - r * 0.18); c.lineTo(w * 0.61, y + r * 0.68); c.lineTo(w * 0.39, y + r * 0.68); c.lineTo(w * 0.39, y - r * 0.18); c.fill(); c.fillRect(w * 0.468, y - r * 0.78, w * 0.064, r * 0.3);
  c.fillStyle = '#fdfaf0'; c.fillRect(w * 0.415, y + r * 0.02, w * 0.17, r * 0.34);
  c.strokeStyle = '#17120f'; c.lineWidth = w * 0.065; c.beginPath(); c.arc(w / 2, y, r, 0, 7); c.moveTo(w / 2 - r * 0.7, y - r * 0.7); c.lineTo(w / 2 + r * 0.7, y + r * 0.7); c.stroke();
  words(c, 'DO NOT ASK', w / 2, h * 0.86, w * 0.86, h * 0.16, '#17120f', 900);
}

export function rules(c: C, w: number, h: number) {
  c.fillStyle = YEL; c.fillRect(-4, -4, w + 8, h + 8);
  words(c, 'HOUSE RULES', w / 2, h * 0.13, w * 0.88, h * 0.17, RED, 900);
  ['1. Know what you want.', '2. Say it.', '3. Move.', '4. There is no 4. Move.'].forEach((t, i) => { c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK; c.font = `700 ${h * 0.105}px ${DISPLAY}`; c.fillText(t, w * 0.09, h * (0.34 + i * 0.165)); });
}

export const plate = (t: string, bg: string, fg: string) => (c: C, w: number, h: number) => { c.fillStyle = bg; c.fillRect(-4, -4, w + 8, h + 8); words(c, t, w / 2, h / 2, w * 0.9, h * 0.72, fg, 800); };

export function back(c: C, w: number, h: number) {
  c.fillStyle = RED; c.fillRect(-4, -4, w + 8, h + 8);
  words(c, 'MORE TABLES IN BACK', w * 0.44, h / 2, w * 0.76, h * 0.62, CREAM, 800);
  c.strokeStyle = YEL; c.lineWidth = h * 0.13; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.86, h / 2); c.lineTo(w * 0.965, h / 2); c.moveTo(w * 0.93, h * 0.24); c.lineTo(w * 0.965, h / 2); c.lineTo(w * 0.93, h * 0.76); c.stroke();
}

/** Glowing tube letters on a dark plate. */
export function neon(c: C, w: number, h: number) {
  c.fillStyle = '#150a0c'; c.fillRect(-4, -4, w + 8, h + 8);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${h * 0.6}px ${DISPLAY}`; c.lineJoin = 'round';
  for (const [l, k] of [[h * 0.14, '#7d1512'], [h * 0.075, '#ff4a3a'], [h * 0.025, '#ffd9cf']] as const) { c.strokeStyle = k; c.lineWidth = l; c.strokeText('OPEN LATE', w / 2, h * 0.54, w * 0.86); }
  c.strokeStyle = '#3fa7d6'; c.lineWidth = h * 0.045; c.beginPath(); c.roundRect(h * 0.09, h * 0.09, w - h * 0.18, h * 0.82, h * 0.2); c.stroke();
}

/** Two walls' worth of felt pen: everybody who ate here signed something. */
export function scribbles(c: C, w: number, h: number) {
  const r = dice(77), INKS = ['#1b1b1f', '#c4261a', '#1d4f9e', '#1f7a3a', '#6a2a86', '#d2691e', '#1b1b1f'], WHO = ['Mia', 'Leo', 'Tess + Jo', 'Big Dave', 'Nana', 'Priya', 'Omar', 'Kat', 'Room 204', 'Lou', 'Wes', 'Ana', 'The Kowalskis', 'Gus', 'Bea', 'Milo', 'Shay', 'Ivy', 'Rob x3', 'Table 2', 'Dee', 'Fern', 'Hank', 'Zoe', 'us again', 'Sam', 'Jules', 'Otis'], SAY = ['was here', 'was hungry', '2 a.m.', 'worth it', 'no regrets', "'98", 'everything!', 'sorry mom', '1st date', 'never again', 'hi', 'still here', '3 dogs', '+ fries', 'from Ohio', 'last bus', 'go home'];
  c.fillStyle = '#efe6d2'; c.fillRect(-4, -4, w + 8, h + 8);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,95,60,${0.02 + r() * 0.04})`; c.beginPath(); c.arc(r() * w, r() * h, 8 + r() * 40, 0, 7); c.fill(); }
  for (let i = 0; i < 175; i++) {
    const x = r() * w, y = r() * h, k = INKS[Math.floor(r() * INKS.length)], s = 9 + r() * 15, q = r();
    c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.7); c.fillStyle = c.strokeStyle = k; c.globalAlpha = 0.55 + r() * 0.4; c.lineWidth = 1.5 + r() * 1.5; c.lineCap = c.lineJoin = 'round';
    if (q < 0.66) { c.font = `${r() < 0.5 ? 'italic ' : ''}${r() < 0.4 ? 700 : 400} ${s}px 'Comic Sans MS', 'Marker Felt', 'Segoe Print', cursive, sans-serif`; c.textAlign = 'center'; c.fillText(WHO[Math.floor(r() * WHO.length)] + (r() < 0.5 ? ` ${SAY[Math.floor(r() * SAY.length)]}` : ''), 0, 0); if (r() < 0.25) { c.beginPath(); c.moveTo(-s * 2, s * 0.5); c.quadraticCurveTo(0, s * 0.9, s * 2, s * 0.35); c.stroke(); } }
    else if (q < 0.76) { c.beginPath(); c.moveTo(0, s * 0.5); c.bezierCurveTo(-s, -s * 0.1, -s * 0.5, -s * 0.8, 0, -s * 0.25); c.bezierCurveTo(s * 0.5, -s * 0.8, s, -s * 0.1, 0, s * 0.5); r() < 0.4 ? c.fill() : c.stroke(); }
    else if (q < 0.84) { c.beginPath(); for (let j = 0; j < 6; j++) { const a = j * 2.513 - 1.57; c.lineTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6); } c.stroke(); }
    else if (q < 0.92) { c.beginPath(); c.arc(0, 0, s * 0.55, 0, 7); c.moveTo(s * 0.3, s * 0.1); c.arc(0, s * 0.05, s * 0.3, 0.1, 3.04); c.stroke(); c.fillRect(-s * 0.24, -s * 0.22, 2.5, 3); c.fillRect(s * 0.18, -s * 0.22, 2.5, 3); }
    else { for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(j * 5, -s * 0.5); c.lineTo(j * 5 + 1, s * 0.5); c.stroke(); } c.beginPath(); c.moveTo(-4, s * 0.4); c.lineTo(20, -s * 0.4); c.stroke(); }
    c.restore();
  }
}
