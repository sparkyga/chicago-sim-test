// A small drawing board for film strips: posed animals seen from any side, lines, bars and lettering, written as one PNG. No browser, no dependency.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

/** Letters of 5 x 7 dots, one number of 35 bits each, rows from the top. */
const FONT = Object.fromEntries(`A01110100011000111111100011000110001|B11110100011000111110100011000111110|C01110100011000010000100001000101110|D11110100011000110001100011000111110|E11111100001000011110100001000011111|F11111100001000011110100001000010000|G01110100011000010111100011000101111|H10001100011000111111100011000110001|I01110001000010000100001000010001110|J00111000100001000010000101001001100|K10001100101010011000101001001010001|L10000100001000010000100001000011111|M10001110111010110101100011000110001|N10001100011100110101100111000110001|O01110100011000110001100011000101110|P11110100011000111110100001000010000|Q01110100011000110001101011001001101|R11110100011000111110101001001010001|S01111100001000001110000010000111110|T11111001000010000100001000010000100|U10001100011000110001100011000101110|V10001100011000110001100010101000100|W10001100011000110101101011010101010|X10001100010101000100010101000110001|Y10001100011000101010001000010000100|Z11111000010001000100010001000011111|001110100011001110101110011000101110|100100011000010000100001000010001110|201110100010000100010001000100011111|311111000100010000010000011000101110|400010001100101010010111110001000010|511111100001111000001000011000101110|600110010001000011110100011000101110|711111000010001000100010000100001000|801110100011000101110100011000101110|901110100011000101111000010001001100|.00000000000000000000000000110001100|,00000000000000000000011000010001000|:00000011000110000000011000110000000|-00000000000000011111000000000000000|+00000001000010011111001000010000000|/00000000010001000100010001000000000|%11000110010001000100010001001100011|(00010001000100001000010000010000010|)01000001000001000010000100010001000|=00000000001111100000111110000000000|'01100001000100000000000000000000000|°01100100101001001100000000000000000|~00000000000100010101000100000000000|<00010001000100010000010000010000010|>01000001000001000001000100010001000|*00000001001010101110101010010000000|_00000000000000000000000000000011111|?01110100010000100010001000000000100`.split('|').map((s) => [s[0], s.slice(1)]));
const hex = (h) => (Array.isArray(h) ? h : [(h >> 16) & 255, (h >> 8) & 255, h & 255]);

export class Board {
  /** Everything is drawn twice as large and halved at the end, so that edges are smooth. */
  constructor(w, h, bg = 0xf4f2ec) { this.w = w * 2; this.h = h * 2; this.px = new Uint8Array(this.w * this.h * 3); this.z = new Float32Array(this.w * this.h).fill(1e9); this.fill(0, 0, w, h, bg); }
  fill(x, y, w, h, c) { const [r, g, b] = hex(c), x0 = Math.max(0, Math.round(x * 2)), x1 = Math.min(this.w, Math.round((x + w) * 2)), y0 = Math.max(0, Math.round(y * 2)), y1 = Math.min(this.h, Math.round((y + h) * 2)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = (j * this.w + i) * 3; this.px[o] = r; this.px[o + 1] = g; this.px[o + 2] = b; } }
  dot(x, y, r, c, clip) { const [R, G, B] = hex(c), X = x * 2, Y = y * 2, q = r * 2; for (let j = Math.floor(Y - q); j <= Y + q; j++) for (let i = Math.floor(X - q); i <= X + q; i++) if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= q * q && i >= 0 && j >= 0 && i < this.w && j < this.h && (!clip || (i >= clip[0] * 2 && i < clip[2] * 2 && j >= clip[1] * 2 && j < clip[3] * 2))) { const o = (j * this.w + i) * 3; this.px[o] = R; this.px[o + 1] = G; this.px[o + 2] = B; } }
  line(x0, y0, x1, y1, c, r = 0.5, clip) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); for (let i = 0; i <= n; i++) this.dot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, c, clip); }
  text(x, y, s, c = 0x333333, k = 1) { const [r, g, b] = hex(c); let X = Math.round(x * 2); for (const l of String(s).toUpperCase()) { const f = FONT[l]; if (f) for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (f[j * 5 + i] === '1') for (let e = 0; e < 2 * k; e++) for (let q = 0; q < 2 * k; q++) { const a = X + i * 2 * k + q, d = Math.round(y * 2) + j * 2 * k + e; if (a >= 0 && d >= 0 && a < this.w && d < this.h) { const o = (d * this.w + a) * 3; this.px[o] = r; this.px[o + 1] = g; this.px[o + 2] = b; } } X += 12 * k; } return (X / 2) - x; }

  /** A posed skin: { pos, nrm, col (r, g, b, coat), idx }. `cell` is [x0, y0, x1, y1], `view` turns places into the picture. */
  mesh(m, view, cell, o = {}) {
    const n = m.pos.length / 3, S = new Float32Array(n * 3), [cx0, cy0, cx1, cy1] = cell.map((v) => v * 2), W = this.w, L = o.light ?? [0.35, 0.8, 0.5], ll = Math.hypot(...L), k = o.fade ?? 0, bg = hex(o.bg ?? 0xf4f2ec);
    for (let i = 0; i < n; i++) { const p = view.at(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); S[i * 3] = p[0] * 2; S[i * 3 + 1] = p[1] * 2; S[i * 3 + 2] = p[2]; }
    for (let t = 0; t < m.idx.length; t += 3) {
      const a = m.idx[t], b = m.idx[t + 1], c = m.idx[t + 2], ax = S[a * 3], ay = S[a * 3 + 1], bx = S[b * 3], by = S[b * 3 + 1], ex = S[c * 3], ey = S[c * 3 + 1], area = (bx - ax) * (ey - ay) - (ex - ax) * (by - ay);
      if (Math.abs(area) < 1e-6) continue;
      const x0 = Math.max(cx0, Math.floor(Math.min(ax, bx, ex))), x1 = Math.min(cx1 - 1, Math.ceil(Math.max(ax, bx, ex))), y0 = Math.max(cy0, Math.floor(Math.min(ay, by, ey))), y1 = Math.min(cy1 - 1, Math.ceil(Math.max(ay, by, ey)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((bx - px) * (ey - py) - (ex - px) * (by - py)) / area, v = ((ex - px) * (ay - py) - (ax - px) * (ey - py)) / area, w = 1 - u - v;
        if (u < 0 || v < 0 || w < 0) continue;
        const d = u * S[a * 3 + 2] + v * S[b * 3 + 2] + w * S[c * 3 + 2], e = y * W + x;
        if (d >= this.z[e]) continue;
        this.z[e] = d;
        let nx = u * m.nrm[a * 3] + v * m.nrm[b * 3] + w * m.nrm[c * 3], ny = u * m.nrm[a * 3 + 1] + v * m.nrm[b * 3 + 1] + w * m.nrm[c * 3 + 1], nz = u * m.nrm[a * 3 + 2] + v * m.nrm[b * 3 + 2] + w * m.nrm[c * 3 + 2];
        const l = Math.hypot(nx, ny, nz) || 1, s = (0.52 + 0.5 * Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / l / ll) + 0.06 * (ny / l)) * (1 - k);
        for (let q = 0; q < 3; q++) this.px[e * 3 + q] = Math.min(255, (u * m.col[a * 4 + q] + v * m.col[b * 4 + q] + w * m.col[c * 4 + q]) * s + bg[q] * k);
      }
    }
  }

  png(file) {
    const W = this.w / 2, H = this.h / 2, raw = Buffer.alloc((W * 3 + 1) * H), P = this.px, w = this.w;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { const o = (y * 2 * w + x * 2) * 3 + c; raw[y * (W * 3 + 1) + 1 + x * 3 + c] = (P[o] + P[o + 3] + P[o + w * 3] + P[o + w * 3 + 3] + 2) >> 2; }
    const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; }, hd = Buffer.alloc(13);
    hd.writeUInt32BE(W, 0); hd.writeUInt32BE(H, 4); hd[8] = 8; hd[9] = 2;
    writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
    return [W, H];
  }
}

/** Looks at the point (x, y, z), which lands on (sx, sy) in the picture. `turn` 0 is from the right side of someone who faces +x, a quarter turn from the front; `tip` looks down. */
export function view({ x = 0, y = 0, z = 0, sx, sy, k, turn = 0, tip = 0 }) {
  const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tip), st = Math.sin(tip), r = [c, 0, -s], f = [-s * ct, -st, -c * ct], u = [-s * st, ct, -c * st];
  return { at: (px, py, pz) => { const a = px - x, b = py - y, d = pz - z; return [sx + (a * r[0] + d * r[2]) * k, sy - (a * u[0] + b * u[1] + d * u[2]) * k, a * f[0] + b * f[1] + d * f[2]]; } };
}
