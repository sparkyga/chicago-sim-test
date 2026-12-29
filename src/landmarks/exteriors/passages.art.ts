import type { Draw } from './kit';

/** Two walls below LaSalle Drive, one with a day over the lake and one with a night over the park. In the city there are two such paintings of 100 feet there; these are not copies of them. */
const { sin, cos, PI, floor } = Math;
const pick = (i: number, k: number) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - floor(v); };
/** Rows of hills or waves from one end to the other. */
const row = (c: CanvasRenderingContext2D, w: number, h: number, y: number, a: number, n: number, shift: number, color: string) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 120; i++) { const t = i / 120; c.lineTo(t * w, h * (y - a * (sin(t * n * PI * 2 + shift) * 0.7 + sin(t * n * 4.6 + shift * 2.1) * 0.3))); } c.lineTo(w, h); c.fill(); };
const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); };
const day: Draw = (c, w, h) => {
  c.fillStyle = '#a9d3de'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const x = w * 0.2, y = h * 0.36, a = (i / 16) * PI * 2; c.fillStyle = '#f3cf6b'; c.beginPath(); c.moveTo(x + cos(a - 0.09) * h * 0.24, y + sin(a - 0.09) * h * 0.24); c.lineTo(x + cos(a) * h * 0.4, y + sin(a) * h * 0.4); c.lineTo(x + cos(a + 0.09) * h * 0.24, y + sin(a + 0.09) * h * 0.24); c.fill(); }
  disc(c, w * 0.2, h * 0.36, h * 0.2, '#f0b84c'); for (let i = 0; i < 9; i++) { const x = w * (0.32 + i * 0.077), y = h * (0.14 + pick(i, 1) * 0.16); for (const [d, r] of [[-0.12, 0.07], [0, 0.1], [0.13, 0.075]]) disc(c, x + d * h, y, r * h, '#eef3ee'); }
  row(c, w, h, 0.6, 0.05, 5, 0.4, '#5fa3b4'); row(c, w, h, 0.7, 0.04, 9, 1.7, '#3f86a0'); row(c, w, h, 0.84, 0.05, 4, 2.6, '#e2c58d'); row(c, w, h, 0.93, 0.03, 7, 0.9, '#7fa35c');
  for (let i = 0; i < 7; i++) { const x = w * (0.08 + i * 0.14 + pick(i, 2) * 0.04), y = h * (0.6 + pick(i, 3) * 0.06), s = h * 0.13; c.fillStyle = '#f4f1e6'; c.beginPath(); c.moveTo(x, y - s * 1.7); c.lineTo(x + s, y); c.lineTo(x, y); c.fill(); c.fillStyle = ['#c8553d', '#2f5d73', '#d99a3c'][i % 3]; c.beginPath(); c.moveTo(x - s * 0.7, y + 1); c.lineTo(x + s * 1.1, y + 1); c.lineTo(x + s * 0.7, y + s * 0.34); c.lineTo(x - s * 0.4, y + s * 0.34); c.fill(); }
  c.strokeStyle = '#33505a'; c.lineWidth = h * 0.012; for (let i = 0; i < 14; i++) { const x = w * pick(i, 5), y = h * (0.2 + pick(i, 6) * 0.25), s = h * 0.045; c.beginPath(); c.arc(x - s, y, s, PI * 1.1, PI * 1.95); c.arc(x + s, y, s, PI * 1.05, PI * 1.9); c.stroke(); }
};
const night: Draw = (c, w, h) => {
  c.fillStyle = '#23305a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) disc(c, w * pick(i, 1), h * pick(i, 2) * 0.6, h * (0.006 + pick(i, 3) * 0.01), i % 5 ? '#dfe3ee' : '#f0d58a');
  disc(c, w * 0.76, h * 0.32, h * 0.2, '#efe6c4'); disc(c, w * 0.76 + h * 0.09, h * 0.28, h * 0.17, '#23305a'); row(c, w, h, 0.66, 0.07, 4, 1.1, '#34457a'); row(c, w, h, 0.76, 0.05, 6, 2.9, '#2c5a62'); row(c, w, h, 0.9, 0.04, 5, 0.2, '#1c3b44');
  for (let i = 0; i < 26; i++) { const x = w * ((i + pick(i, 4) * 0.8) / 26), y = h * (0.86 - pick(i, 5) * 0.08), s = h * (0.16 + pick(i, 6) * 0.13); c.fillStyle = i % 3 ? '#16303a' : '#1f4a4c'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - s * (1.25 - k * 0.3)); c.lineTo(x + s * (0.26 + k * 0.1), y - s * (0.55 - k * 0.27)); c.lineTo(x - s * (0.26 + k * 0.1), y - s * (0.55 - k * 0.27)); c.fill(); } }
  for (let i = 0; i < 34; i++) disc(c, w * pick(i, 8), h * (0.68 + pick(i, 9) * 0.24), h * 0.012, '#e9cf6c');
};
export const DAYS: [Draw, Draw] = [day, night];
