import { get } from '../core/get';

export interface Manifest {
  stage: number;
  flat: boolean;
  origin: { lat: number; lon: number };
  chunk: number;
  x0: number;
  z0: number;
  nx: number;
  nz: number;
  far: number;
  /** Playable area in world metres [x, z]. */
  play: [number, number][];
  /** [i, j, bytes, buildings] */
  chunks: [number, number, number, number][];
  fars: [number, number, number, number][];
  overview: { w: number; h: number; res: number };
  counts: { buildings: number; lidar: number };
  maxTop: number;
}

export async function loadManifest(base: string): Promise<Manifest> {
  const r = await get(`${base}/manifest.json`);
  // A dev server answers unknown paths with index.html, so check the type as well.
  if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json'))
    throw new Error('The map data in public/data was not found. If it was just rebuilt, restart npm start.');
  return r.json();
}
