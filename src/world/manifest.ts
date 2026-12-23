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
  const r = await fetch(`${base}/manifest.json`);
  if (!r.ok) throw new Error(`manifest: HTTP ${r.status}. Is public/data present?`);
  return r.json();
}
