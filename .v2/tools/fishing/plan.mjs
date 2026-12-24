import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PALETTE, isWater } from '@/src/world/classes';
const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(file, W, H, rgb) {
  const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; }, hd = Buffer.alloc(13);
  hd.writeUInt32BE(W, 0); hd.writeUInt32BE(H, 4); hd[8] = 8; hd[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
}
// 3x5 digits
const F = { 0: '757', 1: '262', 2: '', };
export class Plan {
  constructor(x0, z0, x1, z1, k) { this.x0 = x0; this.z0 = z0; this.k = k; this.W = Math.round((x1 - x0) * k); this.H = Math.round((z1 - z0) * k); this.a = new Uint8Array(this.W * this.H * 3).fill(40); }
  px(i, j, c, o = 1) { if (i < 0 || j < 0 || i >= this.W || j >= this.H) return; const p = (j * this.W + i) * 3; for (let q = 0; q < 3; q++) this.a[p + q] = this.a[p + q] * (1 - o) + ((c >> (16 - q * 8)) & 255) * o; }
  each(f) { for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const c = f(this.x0 + (i + 0.5) / this.k, this.z0 + (j + 0.5) / this.k); if (c !== undefined && c !== null) this.px(i, j, c); } return this; }
  line(ax, az, bx, bz, c, o = 1) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * this.k) + 1; for (let t = 0; t <= n; t++) this.px(Math.round((ax + ((bx - ax) * t) / n - this.x0) * this.k), Math.round((az + ((bz - az) * t) / n - this.z0) * this.k), c, o); return this; }
  dot(x, z, r, c) { const n = Math.ceil(r * this.k); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i, j) <= Math.max(0.6, r * this.k)) this.px(Math.round((x - this.x0) * this.k) + i, Math.round((z - this.z0) * this.k) + j, c); return this; }
  world(W) {
    this.each((x, z) => { const s = W.surface(x, z); let c = PALETTE[s.cls]; if (s.water) { const d = W.depth(x, z, s.cls); c = d < 0.45 ? 0x9fd6e0 : d < 0.9 ? 0x7cc0da : 0x3f93bd; } const f = W.floor(x, z, 1e4); if (f.kind === 'deck') c = f.y - s.y > 2.2 ? 0x8a7ab0 : 0xcaa06a; if (f.kind === 'roof') c = f.prism.style === -1 ? 0xd05050 : 0x7a5a4a; return c; });
    const seen = new Set();
    for (const c of W.chunks.values()) for (const g of c.solids.segs) if (!seen.has(g)) { seen.add(g); this.line(g.ax, g.az, g.bx, g.bz, 0xff2020); }
    return this;
  }
  grid(m) { for (let x = Math.ceil(this.x0 / m) * m; x < this.x0 + this.W / this.k; x += m) this.line(x, this.z0, x, this.z0 + this.H / this.k, 0x000000, 0.25); for (let z = Math.ceil(this.z0 / m) * m; z < this.z0 + this.H / this.k; z += m) this.line(this.x0, z, this.x0 + this.W / this.k, z, 0x000000, 0.25); return this; }
  save(f) { png(f, this.W, this.H, this.a); console.log(`${f} ${this.W}x${this.H}`); }
}
