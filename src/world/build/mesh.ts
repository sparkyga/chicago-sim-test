type Numbers = Float32Array | Uint8Array | Int8Array | Int16Array | Uint16Array | Uint32Array;

/** Growable vertex / index buffers for building merged geometry in workers. */
export class Buf<T extends Numbers> {
  n = 0;
  private room: number;
  constructor(public a: T) { this.room = a.length; }
  need(k: number) { if (this.n + k > this.room) this.grow(k); }
  private grow(k: number) {
    const b = new (this.a.constructor as new (n: number) => T)(this.room = Math.max(this.room * 2, this.n + k));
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
// The same lines again for every kind of number: a piece of code that has only ever seen one kind of array writes to it several times as fast.
class F32 extends Buf<Float32Array> { override push3(x: number, y: number, z: number) { this.need(3); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; this.n = n + 3; } }
class U32 extends Buf<Uint32Array> { override push3(x: number, y: number, z: number) { this.need(3); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; this.n = n + 3; } }
class U8 extends Buf<Uint8Array> { override push4(x: number, y: number, z: number, w: number) { this.need(4); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; a[n + 3] = w; this.n = n + 4; } }
class I8 extends Buf<Int8Array> { override push4(x: number, y: number, z: number, w: number) { this.need(4); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; a[n + 3] = w; this.n = n + 4; } }
class I16 extends Buf<Int16Array> { override push4(x: number, y: number, z: number, w: number) { this.need(4); const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; a[n + 3] = w; this.n = n + 4; } }
export const f32 = (cap = 4096): Buf<Float32Array> => new F32(new Float32Array(cap));
export const u8 = (cap = 4096): Buf<Uint8Array> => new U8(new Uint8Array(cap));
export const i8 = (cap = 4096): Buf<Int8Array> => new I8(new Int8Array(cap));
export const i16 = (cap = 4096): Buf<Int16Array> => new I16(new Int16Array(cap));
export const u32 = (cap = 4096): Buf<Uint32Array> => new U32(new Uint32Array(cap));

export const packIndex = (a: Uint32Array, verts: number) => (verts < 65536 ? new Uint16Array(a) : a);
