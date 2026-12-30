import { get } from '../core/get';
import { loose, relight } from './tight';

/** Reader for the chunk container written by pipeline/binfmt.py. */
export type Arr = Uint8Array | Int8Array | Uint16Array | Int16Array | Uint32Array | Int32Array | Float32Array;
export interface Pack { a: Record<string, Arr>; m: Record<string, number>; buffer: ArrayBuffer }

const CTOR: Record<string, new (b: ArrayBuffer, o: number, n: number) => Arr> = {
  u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array,
};

export async function loadPack(url: string, tries = 4, got?: (share: number) => void): Promise<Pack> {
  const res = await get(url, tries, got);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return parsePack(await unzip(await res.arrayBuffer()), url);
}

export async function unzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const h = new Uint8Array(buf, 0, 2);
  if (h[0] !== 0x1f || h[1] !== 0x8b) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export function parsePack(buf: ArrayBuffer, label = 'pack'): Pack {
  const u8 = new Uint8Array(buf);
  if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== 'CHI1') throw new Error(`${label}: not a map file (is it missing?)`);
  const n = new DataView(buf).getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + n))) as { a: Record<string, [string, number, number, string?]>; m: Record<string, number> };
  const base = 8 + n;
  const a: Record<string, Arr> = {};
  for (const k in head.a) {
    const [t, off, len, how] = head.a[k], s = Number(t[1]) as 1 | 2 | 4;
    a[k] = how ? new CTOR[t](loose(new Uint8Array(buf, base + off, len * s), len, s, how), 0, len) : new CTOR[t](buf, base + off, len);
  }
  if (a.aux && a.lamps) relight(a.aux as Uint8Array, a.lamps as Uint32Array);
  return { a, m: head.m, buffer: buf };
}
