import * as THREE from 'three';
import { M } from '../../game/art';
import { glassMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import type { Kit } from './kit';

/** Corners of the mapped outline: 13.4 m along the axis, 9.4 m across. */
const LONG = 13.0, HALF = 4.45, HIGH = 5.55;
const RIBS = 8, CELLS = 7;

/** The arch at South Pond: bent timbers that lean together and apart, so the gaps between them are cells, with a
 *  translucent shell on each. Open at both ends and high enough to walk through. */
export function honeycomb(k: Kit) {
  // The axis runs from the south pond towards the skyline, a little west of north.
  const p = k.at(1462.85, 240.3, Math.atan2(12.7, -4.4) - Math.PI), D = p.draw, wood = 0xcf9f63, dark = 0xb98650;
  /** A point on the vault: `s` along the axis, `a` from 0 (left foot) to 1 (right foot), `r` metres outside the middle line. */
  const at = (s: number, a: number, r = 0): number[] => {
    const t = Math.PI * (1 - a), c = Math.cos(t), e = Math.sin(t), y = HIGH * Math.sign(e) * Math.abs(e) ** 0.86, nx = c * HIGH, ny = e * HALF, l = Math.hypot(nx, ny);
    return [s, 0.42 + y * 0.93 + (ny / l) * r, HALF * c + (nx / l) * r];
  };
  const step = LONG / RIBS, wave = (i: number, a: number) => -LONG / 2 + step * i + (i % 2 ? 1 : -1) * step * 0.47 * Math.cos(a * CELLS * Math.PI * 2);
  const N = 84, w = 0.055, h = 0.17;
  for (let i = 0; i <= RIBS; i++) for (let j = 0; j < N; j++) {
    const a = j / N, b = (j + 1) / N, P = (q: number, s: number, r: number) => at(wave(i, q) + s * w, q, r * h), col = i % 2 ? wood : dark;
    D.quad(P(b, 1, -1), P(a, 1, -1), P(a, 1, 1), P(b, 1, 1), col); D.quad(P(a, -1, -1), P(b, -1, -1), P(b, -1, 1), P(a, -1, 1), col);
    D.quad(P(b, 1, 1), P(a, 1, 1), P(a, -1, 1), P(b, -1, 1), col); D.quad(P(b, -1, -1), P(a, -1, -1), P(a, 1, -1), P(b, 1, -1), col);
  }
  // Shells: each fills the lens between two ribs and bulges outwards.
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [], U = 11, V = 4;
  for (let i = 0; i < RIBS; i++) for (let c = i % 2 ? 0 : -0.5; c < CELLS; c++) {
    const a0 = Math.max(0, c / CELLS), a1 = Math.min(1, (c + 1) / CELLS), base = pos.length / 3;
    for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) {
      const a = a0 + ((a1 - a0) * u) / U, s0 = wave(i, a), s1 = wave(i + 1, a), g = v / V, out = Math.sin((((a - c / CELLS) * CELLS) % 1.0001) * Math.PI) * Math.sin(g * Math.PI);
      const q = at(s0 + (s1 - s0) * g, a, 0.06 + 0.42 * out * Math.min(1, (s1 - s0) / step)), n = at(0, a, 1), o = at(0, a, 0);
      pos.push(...q); nrm.push((g - 0.5) * 0.7, n[1] - o[1], n[2] - o[2]);
      if (u && v) { const e = base + u * (V + 1) + v; idx.push(e - V - 2, e - V - 1, e, e - V - 2, e, e - 1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setIndex(idx);
  const mat = glassMaterial(0xf8f4e8, 0.8);
  mat.userData.own = true;
  const shells = new THREE.Mesh(geo, mat);
  shells.position.set(p.x - k.x, p.y - k.y, p.z - k.z); shells.rotation.y = p.a; shells.renderOrder = 2;
  k.extra.push(shells);
  // Concrete feet that double as benches, a paved floor, and the vault as something to land on.
  p.floor(-LONG / 2 - 0.6, -HALF - 0.55, LONG / 2 + 0.6, HALF + 0.55, 0.05, 0xc9c1b1, M.CONCRETE, 0.35);
  for (const s of [1, -1]) {
    p.box(0, 0.24, s * (HALF - 0.12), LONG + 0.3, 0.42, 0.62, 0xbab3a5, M.CONCRETE, 'b');
    D.box(0, 0.475, s * (HALF - 0.16), LONG + 0.2, 0.05, 0.56, 0xa9804f, M.BOARDS);
    p.block([[-LONG / 2, s * (HALF - 0.4)], [LONG / 2, s * (HALF - 0.4)], [LONG / 2, s * (HALF + 0.3)], [-LONG / 2, s * (HALF + 0.3)]], 0, 2.1);
  }
  for (let j = 0; j < 12; j++) { const [a, b] = [0.06 + (0.88 * j) / 12, 0.06 + (0.88 * (j + 1)) / 12], q = (s: number, e: number) => { const v = at(s, e, 0.3); return p.world(v[0], v[1], v[2]); }; p.floors.quad(q(-LONG / 2, a), q(LONG / 2, a), q(LONG / 2, b), q(-LONG / 2, b), 0.45, C.DECK); }
}
