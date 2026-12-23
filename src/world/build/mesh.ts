/** Growable vertex / index buffers for building merged geometry in workers. */
export class Buf<T extends Float32Array | Uint8Array | Int8Array | Uint16Array | Uint32Array> {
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
  done(): T { return this.a.slice(0, this.n) as T; }
}
export const f32 = (cap?: number) => new Buf((n) => new Float32Array(n), cap);
export const u8 = (cap?: number) => new Buf((n) => new Uint8Array(n), cap);
export const i8 = (cap?: number) => new Buf((n) => new Int8Array(n), cap);
export const u16 = (cap?: number) => new Buf((n) => new Uint16Array(n), cap);
export const u32 = (cap?: number) => new Buf((n) => new Uint32Array(n), cap);

export const packIndex = (a: Uint32Array, verts: number) => (verts < 65536 ? new Uint16Array(a) : a);
