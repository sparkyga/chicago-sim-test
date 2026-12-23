import { loadPack } from './format';
import { HeightGrid, buildGround } from './build/ground';
import { buildFar } from './build/buildings';
import { buildFacades } from './build/facades';
import { buildProps } from './build/props';
import { buildCars, buildTrees } from './build/plants';
import { buildDecks } from './decks';

export interface NearJob { id: number; type: 'near'; url: string; size: number }
export interface FarJob { id: number; type: 'far'; url: string }
export type Job = NearJob | FarJob;

const buffers = (o: unknown, out: Set<ArrayBuffer>) => {
  if (ArrayBuffer.isView(o)) out.add(o.buffer as ArrayBuffer);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) buffers(v, out);
  return out;
};

self.onmessage = async (e: MessageEvent<Job>) => {
  const j = e.data;
  try {
    const p = await loadPack(j.url), a = p.a;
    let res: Record<string, unknown>;
    if (j.type === 'near') {
      const t0 = performance.now(), H = new HeightGrid(a.hgt as Int16Array), posts: number[] = [];
      const ground = buildGround(p, j.size), facades = a.bstyle ? buildFacades(p) : null, props = buildProps(p, j.size, H, posts);
      const trees = buildTrees(p, j.size, H, posts), cars = buildCars(p, j.size, H), decks = buildDecks(p, j.size);
      const keep: Record<string, unknown> = {};
      for (const k of ['cls', 'hgt', 'pl', 'vxy', 'rv0', 'pr0', 'pz0', 'pz1', 'proof', 'roof', 'bp0', 'bstyle', 'bflag', 'px', 'py', 'pt', 'pa', 'pv', 't0', 'txy', 'tz', 'tf']) if (a[k]) keep[k] = a[k];
      res = { ground, facades, props, trees, cars, decks, keep, posts: new Float32Array(posts), ms: performance.now() - t0 };
    } else {
      const t: Record<string, unknown> = {};
      if (a.tx) {
        const n = a.tx.length, pos = new Float32Array(n * 4), dat = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos.set([a.tx[i] * 0.02, a.tg[i] * 0.01, a.ty[i] * 0.02, a.tc[i]], i * 4); dat.set([a.th[i] * 0.2, a.tr[i] * 0.05, 0], i * 3); }
        t.pos = pos; t.dat = dat;
      }
      res = { boxes: buildFar(p), trees: t, m: p.m };
    }
    (self as unknown as Worker).postMessage({ id: j.id, res }, [...buffers(res, new Set())]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: j.id, error: String(err instanceof Error ? err.stack : err) });
  }
};
