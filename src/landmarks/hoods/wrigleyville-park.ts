import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import * as P from './parts';
import type { XZ } from '../exteriors/roofs';

/** John Kelly Park, 3800 N Seminary: a strip of lawn along the wall of the cemetery, with old lamps, a winding path and a playground at Dakin Street. */
const PATH: XZ[] = [[-575.1, -3820], [-579.64, -3810], [-583.8, -3791.2], [-583, -3781.9], [-575.9, -3755], [-573.4, -3712.3], [-581.5, -3678.2], [-581, -3667.3], [-573.9, -3632.6], [-573, -3586.7], [-578.1, -3538.4], [-571.9, -3499.4], [-570.6, -3464]];

/** One stretch of the wall between the park and the graves, in panels between piers. It has openings, so that nobody has to walk around. */
export function wallOf(k: Kit, z0: number, z1: number) {
  const X = (z: number) => -588.96 + ((z + 3817.43) / 187.02) * 4.53 - 0.4, n = Math.max(1, Math.round(Math.abs(z1 - z0) / 4)); k.cast = 60;
  for (let i = 0; i < n; i++) {
    const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n, p = k.at((X(a) + X(b)) / 2, (a + b) / 2, 0), h = 1.95, l = Math.abs(b - a), D = p.draw;
    p.box(0, h / 2 - 0.2, 0, 0.24, h + 0.4, l, 0xa39c8d, M.CONCRETE, 'b'); D.box(0, h + 0.05, 0, 0.36, 0.12, l, 0x8d8678, M.CONCRETE); for (const s of i === n - 1 ? [-1, 1] : [-1]) { p.box(0, h / 2, (s * l) / 2, 0.46, h + 0.6, 0.46, 0x98907f, M.CONCRETE, 'b'); D.box(0, h + 0.34, (s * l) / 2, 0.58, 0.14, 0.58, 0x8d8678, M.CONCRETE); }
  }
}
/** Lamps and benches along a part of the path. */
export function walk(k: Kit, z0: number, z1: number) {
  k.cast = 45;
  for (let z = z0 + 9; z < z1; z += 27) {
    let i = 0; while (i < PATH.length - 2 && PATH[i + 1][1] < z) i++; const [a, b] = [PATH[i], PATH[i + 1]], t = (z - a[1]) / (b[1] - a[1]), x = a[0] + (b[0] - a[0]) * t, left = x > -577 ? -1 : 1;
    lamp(k, x + left * 2.1, z); if (z > -3738 && z < -3700) continue; P.bench(k.at(x + left * 2.3, z + 8, left < 0 ? 0 : Math.PI));
  }
}
/** Grey post of cast metal with an acorn of glass. */
function lamp(k: Kit, x: number, z: number) {
  const p = k.at(x, z), D = p.draw, c = 0x7d8688; D.cyl(0, 0, -0.1, 0.35, 0.27, 0.22, 8, c); D.cyl(0, 0, 0.35, 0.9, 0.2, 0.11, 8, c); D.cyl(0, 0, 0.9, 3.7, 0.09, 0.065, 8, c); D.cyl(0, 0, 3.7, 3.85, 0.16, 0.18, 8, c); D.ball(0, 4.12, 0, 0.21, 0.3, 0.21, 8, 0xfff3d6, M.LAMP); D.cyl(0, 0, 4.36, 4.56, 0.14, 0.02, 8, c); p.post(0, 0, 0.16, -0.1, 3.8);
}
export const LAMPS: XZ[] = [-3811, -3757, -3703, -3649, -3595, -3541, -3487].map((z) => [-577, z]);
export function play(k: Kit) {
  P.playground(k.at(-580.5, -3722.5, Math.PI / 2), { size: 2, d: 9.5, seed: 1 });
  P.ironFence(k, [[-585.2, -3733.5], [-576, -3733.5], [-575.2, -3711.5], [-585.2, -3711.5], [-585.2, -3733.5]], { h: 1.2, gates: [[-575.5, -3719]], leaves: false });
  P.drinkingFountain(k.at(-573.4, -3708)); P.parkSign(k.at(-571.6, -3701.5, 0), { name: 'JOHN KELLY PARK' });
}
export function ends(k: Kit) { P.parkSign(k.at(-572.2, -3814.5, -Math.PI / 2 + 0.4), { name: 'JOHN KELLY PARK' }); }
/** Ann Sather Garden, by the railroad on Irving Park Road: neighbors grow vegetables in boxes of old timber around the shelter that is on the map. */
export function garden(k: Kit) {
  k.cast = 50; const wood = 0x8a6b4a, LEAF = [0x4f7d3a, 0x6b9440, 0x3f6b3c, 0x7f9a4a], HUE = [0xd2402f, 0xe8b83a, 0xd97fa8, 0x8a4fa0, 0xf0ece0];
  [[-548.6, -3811], [-548.6, -3805.6], [-545.6, -3797.2], [-545.4, -3792.2], [-541.6, -3808.4], [-541.4, -3803], [-540.6, -3789.4], [-535, -3808.4]].forEach(([x, z], n) => {
    const p = k.at(x, z), D = p.draw, w = 3.6, d = 1.5; p.block([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], -0.2, 0.42);
    for (const s of [1, -1]) { D.box(0, 0.16, s * d / 2, w, 0.55, 0.09, wood, M.BOARDS, 'b'); D.box(s * w / 2, 0.16, 0, 0.09, 0.55, d + 0.09, wood, M.BOARDS, 'b'); } D.quad([-w / 2, 0.36, d / 2], [w / 2, 0.36, d / 2], [w / 2, 0.36, -d / 2], [-w / 2, 0.36, -d / 2], 0x4a3626);
    if (n % 3 === 1) for (let i = 0; i < 4; i++) { const u = -1.35 + i * 0.9; for (const e of [[0.25, 0.22], [-0.25, 0.22], [0, -0.25]]) D.beam([u + e[0], 0.35, e[1]], [u, 2.0, 0], 0.03, 0xb89a68); for (const [h, r] of [[0.6, 0.3], [1.05, 0.27], [1.45, 0.2]]) D.ball(u + (h > 1 && h < 1.2 ? 0.06 : -0.03), h, 0, r, r * 0.85, r, 6, LEAF[(n + i) % 4], M.FOLIAGE); D.ball(u + 0.22, 0.95, 0.16, 0.07, 0.07, 0.07, 5, 0xd2402f); D.ball(u - 0.16, 1.25, 0.2, 0.06, 0.06, 0.06, 5, 0xd2402f); }
    else for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const u = -1.5 + i * 0.6, r = 0.2 + ((i * 3 + n) % 3) * 0.04; D.ball(u, 0.48, s * 0.36, r, r * 0.9, r, 6, LEAF[(n + (s > 0 ? 1 : 0)) % 4], M.FOLIAGE); if (n % 3 === 2) D.ball(u + 0.05, 0.68, s * 0.36, 0.09, 0.08, 0.09, 5, HUE[(i + n) % 5], M.FOLIAGE); }
  });
  P.bench(k.at(-544.8, -3788, Math.PI / 2)); P.parkSign(k.at(-545.6, -3816.6, Math.PI / 2), { name: 'ANN SATHER GARDEN', lines: ['NEIGHBORS GROW HERE'] });
  P.ironFence(k, GARDEN, { h: 1.2, gates: [[-540.5, -3817.9], [-545, -3784]] });
}
const GARDEN: XZ[] = [[-551.4, -3817.6], [-531, -3818], [-530.4, -3784], [-547.6, -3783.8], [-548.2, -3800.6], [-551, -3802.8], [-551.4, -3817.6]];
