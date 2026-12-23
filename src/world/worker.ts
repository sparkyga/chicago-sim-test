import { loadPack } from './format';
import { buildGround } from './build/ground';
import { buildBoxes } from './build/buildings';

export interface NearJob { id: number; type: 'near'; url: string; size: number; flat: boolean }
export interface FarJob { id: number; type: 'far'; url: string; flat: boolean }
export type Job = NearJob | FarJob;

const buffers = (o: unknown, out: Set<ArrayBuffer>) => {
  if (ArrayBuffer.isView(o)) out.add(o.buffer as ArrayBuffer);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) buffers(v, out);
  return out;
};

self.onmessage = async (e: MessageEvent<Job>) => {
  const j = e.data;
  try {
    const p = await loadPack(j.url);
    let res: Record<string, unknown>;
    if (j.type === 'near') {
      const t0 = performance.now();
      const ground = buildGround(p, j.size, j.flat);
      const boxes = buildBoxes(p, 0.01, false);
      const keep: Record<string, unknown> = {};
      for (const k of ['cls', 'hgt', 'vxy', 'rv0', 'pr0', 'pz0', 'pz1', 'proof', 'roof', 'bp0', 'bstyle', 'bflag', 'wk'])
        if (p.a[k]) keep[k] = p.a[k];
      res = { ground, boxes, keep, ms: performance.now() - t0 };
    } else {
      res = { boxes: buildBoxes(p, 0.02, true), m: p.m };
    }
    (self as unknown as Worker).postMessage({ id: j.id, res }, [...buffers(res, new Set())]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: j.id, error: String(err) });
  }
};
