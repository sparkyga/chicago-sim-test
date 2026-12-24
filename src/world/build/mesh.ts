/** Growable vertex / index buffers for building merged geometry in workers. */
export class Buf<T extends Float32Array | Uint8Array | Int8Array | Int16Array | Uint16Array | Uint32Array> {
  a: T;
  n = 0;
  constructor(private make: (n: number) => T, cap = 4096) { this.a = make(cap); }
  need(k: number) {
    if (this.n + k <= this.a.length) return;
    const b = this.make(Math.max(this.a.length * 2, this.n + k));
    b.set(this.a as never);
    this.a = b;
  }
  push(...v: number[]) {
    this.need(v.length);
    for (let i = 0; i < v.length; i++) this.a[this.n++] = v[i];
  }
  /** Three or four numbers: the same as push, but this runs a hundred thousand times a chunk, and there a list of arguments costs more than the numbers. */
  push3(x: number, y: number, z: number) { this.need(3); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; this.n = n + 3; }
  push4(x: number, y: number, z: number, w: number) { this.need(4); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; a[n + 3] = w; this.n = n + 4; }
  done(): T { return this.a.slice(0, this.n) as T; }
}
export const f32 = (cap?: number) => new Buf((n) => new Float32Array(n), cap);
export const u8 = (cap?: number) => new Buf((n) => new Uint8Array(n), cap);
export const i8 = (cap?: number) => new Buf((n) => new Int8Array(n), cap);
export const i16 = (cap?: number) => new Buf((n) => new Int16Array(n), cap);
export const u32 = (cap?: number) => new Buf((n) => new Uint32Array(n), cap);

export const packIndex = (a: Uint32Array, verts: number) => (verts < 65536 ? new Uint16Array(a) : a);
