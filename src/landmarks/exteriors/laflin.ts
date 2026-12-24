import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { box, clear, group, SERIF, write, type Kit, type Place } from './kit';
import { Meadow } from './meadow';
import type { XZ } from './roofs';
import { stage } from './roofs';
import { edge, fill, HEDGE } from './zoogrounds';

/** In front of the zoo's administration building, toward Clark Street: two walks of yellow brick with small trees and lights along them, a bed in
 *  between, and where they meet an octagon of granite with two big cats of bronze, back to back. Outlines and trees are from the map. */
const WALKS: XZ[] = [[1158.7, 152.9], [1162.7, 161.8], [1187.1, 150.1], [1189.9, 152.9], [1193.9, 153], [1197.1, 151.5], [1188.9, 133.7], [1184.1, 136.2], [1182.9, 139.4], [1183.2, 141.4]], BED: XZ[] = [[1168.2, 151.7], [1169.8, 155.3], [1186, 147.7], [1184.4, 144.2]];
/** Crab apples: place, height, radius of the crown. The measures are picked so that `speciesAt` in render/species.ts makes them crab apples. */
const TREES: [number, number, number, number][] = [[1159.6, 149.5, 4, 2], [1163.7, 147.4, 4.4, 2.05], [1167.7, 145.5, 4.6, 2.15], [1171.9, 143.7, 4.2, 2.15], [1175.9, 141.9, 4.4, 2], [1165.9, 163.4, 4.2, 2], [1169.9, 161.3, 4.2, 2.05], [1174, 159.4, 4.4, 2.15], [1178.1, 157.6, 4.6, 2.05], [1182.2, 155.7, 4.2, 2]];
/** Lights on the outer side of both walks. */
const LIGHTS: XZ[] = ([[WALKS[0], WALKS[9], -1], [WALKS[1], WALKS[2], 1]] as [XZ, XZ, number][]).flatMap(([a, b, s]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * s * 0.4, nz = ((b[0] - a[0]) / l) * s * 0.4; return Array.from({ length: 6 }, (_, i): XZ => { const t = 0.24 + i * 0.145; return [a[0] + (b[0] - a[0]) * t + nx, a[1] + (b[1] - a[1]) * t + nz]; }); });
const MID: XZ = [1164.75, 155.4], AXIS = Math.atan2(13.9, 29.95) + Math.PI, GRANITE = 0x4d5257, BLACK = 0x2b2e33, LIME = 0xd2c6ae;

/** Low light on a post, as they stand along the walks. */
function bollard(p: Place, x: number, z: number) { const D = p.draw, y = p.under(x, z); D.cyl(x, z, y - 0.1, y + 0.72, 0.085, 0.085, 9, 0x5a5f60, 0, false); D.cyl(x, z, y + 0.72, y + 0.86, 0.075, 0.075, 9, 0xfff0cf, M.LAMP, false); D.cyl(x, z, y + 0.86, y + 0.96, 0.1, 0.07, 9, 0x4a4f50); p.post(x, z, 0.1, y - 0.2, y + 0.95); }

/** Big cat lying with its head up, all in broad planes like the original. `look` turns head and neck to the side. */
function cat(p: Place, x: number, y: number, z: number, a: number, k: number, look: number) {
  const D = p.draw, hue = 0x6d4c3e, light = 0x7d594a, dark = 0x553a30, G = M.GLOSS, q = (u: number, v: number, w: number): [number, number, number] => [u * k, v * k, w * k], t = (P: [number, number, number][], r: (number | [number, number])[], n: number, c: number) => D.tube(P.map((e) => q(...e)), r.map((e) => (typeof e === 'number' ? e * k : [e[0] * k, e[1] * k] as [number, number])), n, c, G), b = (u: number, v: number, w: number, rx: number, ry: number, rz: number, c: number, n = 7) => D.ball(...q(u, v, w), rx * k, ry * k, rz * k, n, c, G);
  p.frame(x, y, z, a);
  t([[-0.95, 0.2, 0], [-0.72, 0.27, 0], [-0.3, 0.25, 0], [0.12, 0.29, 0], [0.46, 0.36, 0], [0.66, 0.42, 0]], [0.06, [0.24, 0.27], [0.21, 0.22], [0.25, 0.26], [0.24, 0.27], 0.12], 7, hue);
  for (const s of [1, -1]) { b(-0.62, 0.25, s * 0.2, 0.3, 0.25, 0.15, light); t([[-0.5, 0.1, s * 0.3], [-0.2, 0.07, s * 0.37], [0.02, 0.05, s * 0.34]], [0.1, 0.075, 0.06], 6, hue); b(0.08, 0.05, s * 0.33, 0.1, 0.055, 0.07, dark, 6); t([[0.48, 0.34, s * 0.19], [0.46, 0.12, s * 0.23], [0.72, 0.075, s * 0.21], [1.06, 0.06, s * 0.17]], [0.13, 0.1, 0.075, 0.062], 6, light); b(1.12, 0.055, s * 0.17, 0.1, 0.06, 0.075, dark, 6); }
  const c = Math.cos(look), e = Math.sin(look), h = (u: number, v: number, w: number): [number, number, number] => [0.56 + u * c + w * e, v, -u * e + w * c];
  t([[0.44, 0.42, 0], [0.55, 0.61, 0], h(0.04, 0.76, 0), h(0.07, 0.86, 0)], [0.23, 0.175, 0.145, 0.1], 7, hue); { const m = h(0.09, 0.89, 0); b(m[0], m[1], m[2], 0.165, 0.145, 0.165, hue, 8); } { const m = h(0.23, 0.835, 0); b(m[0], m[1], m[2], 0.095, 0.075, 0.095, light, 6); } { const m = h(0.315, 0.86, 0); b(m[0], m[1], m[2], 0.03, 0.03, 0.04, dark, 5); }
  for (const s of [1, -1]) { const m = h(0.03, 1.02, s * 0.115); b(m[0], m[1], m[2], 0.05, 0.06, 0.05, light, 6); const o = h(0.205, 0.91, s * 0.068); b(o[0], o[1], o[2], 0.022, 0.018, 0.022, 0x2a1d18, 5); }
  t([[-0.92, 0.2, 0], [-1.14, 0.1, 0.12], [-1.12, 0.07, 0.42], [-0.86, 0.06, 0.6], [-0.56, 0.06, 0.62]], [0.075, 0.06, 0.055, 0.055, 0.045], 6, hue);
  p.frame();
}

function siblings(k: Kit) {
  const p = k.at(MID[0], MID[1], AXIS), D = p.draw, y = Math.min(...[0, 1, 2, 3].map((i) => p.under(Math.cos(i * 1.571) * 2, Math.sin(i * 1.571) * 2))), T = { turn: 0.3927 };
  const tier = (y0: number, y1: number, r0: number, r1: number, c: number, code = 0, cap = true) => stage(D, 0, 0, y + y0, y + y1, r0, r1, 8, c, code, cap ? { ...T, cap: true } : T);
  tier(-0.4, 0.14, 2.24, 2.24, GRANITE); tier(0.14, 0.62, 2.12, 2.12, LIME, M.CONCRETE, false); tier(0.62, 0.8, 2.26, 2.26, GRANITE); tier(0.8, 0.9, 2.26, 1.86, GRANITE); tier(0.9, 1.1, 1.62, 1.44, 0x5c6166); tier(1.1, 1.3, 1.36, 1.24, BLACK, M.GLOSS);
  const ring = (r: number): XZ[] => Array.from({ length: 8 }, (_, i) => { const a = 0.3927 + i * 0.7854; return [Math.cos(a) * r, Math.sin(a) * r]; }); p.block(ring(2.24), y - 0.4, y + 0.88); p.block(ring(1.5), y + 0.8, y + 1.3); p.block([[-0.75, -0.95], [0.75, -0.95], [0.75, 0.95], [-0.75, 0.95]], y + 1.2, y + 2.0);
  p.board(1.62, 0.36, (c, w, h) => { box(c, 0, 0, w, h, '#d2c6ae'); write(c, 'LINCOLN PARK ZOO', w / 2, h / 2, w * 0.95, h * 0.62, '#4a4338', { font: SERIF, weight: 500 }); }, 2.12 * Math.cos(0.3927) + 0.012, y + 0.38, 0, { px: 160 });
  // Two of a kind: one looks at the traffic, the other at the house.
  for (const s of [1, -1]) cat(p, s * 0.14, y + 1.3, s * 0.34, (s > 0 ? 0 : Math.PI) + 1.18, 0.98, s > 0 ? -0.95 : -0.7);
}

export function laflin(g: Game) {
  for (const [x, z, h, r] of TREES) { clear(g, x, z, 1.3, { furniture: false }); g.world.plant(x, z, h, r); }
  for (const [x, z, r] of [[1176, 150, 5], [1186, 143, 6], [1168, 153, 4], [1190, 131, 4], [1192, 158, 4], [1191, 143, 7], [1196, 150, 5]]) clear(g, x, z, r, { furniture: false });
  repave(g, WALKS, { [C.PLAZA]: C.YELLOWBRICK, [C.LAWN]: C.YELLOWBRICK, [C.GRASS]: C.YELLOWBRICK, [C.SIDEWALK]: C.YELLOWBRICK, [C.PATH]: C.YELLOWBRICK }, true); repave(g, BED, { [C.LAWN]: C.TIES, [C.GRASS]: C.TIES, [C.YELLOWBRICK]: C.TIES, [C.PLAZA]: C.TIES }, true);
  g.world.lamps(LIGHTS, 0.24);
  group(g, 'siblings', 1174, 150, 180, (k) => {
    k.cast = 90; siblings(k); const p = k.at(k.x, k.z, 0, 0), near = g.world.lite ? 34 : 60;
    edge(k, p, BED);
    for (const [x, z] of LIGHTS) bollard(p, x - k.x, z - k.z);
    for (const fine of [true, false]) { const P = new Meadow(k.x, k.y, k.z, 77, !fine); fill(k, BED, P, 4, HEDGE); const m = P.mesh(); k.extra.push(m); k.each.push((_, d) => { m.visible = d < near === fine; }); }
    // What is left of a tower of the old City Hall, on the lawn to the north.
    const q = k.at(1152.05, 125.85, 0.35), D = q.draw, S = 0xc9bea6; q.box(0, 0.12, 0, 1.5, 0.5, 1.5, 0xb3a68f, M.STONE, 'b'); D.box(0, 0.48, 0, 1.22, 0.26, 1.22, S, M.CONCRETE); D.tube([[0, 0.6, 0], [0, 0.72, 0], [0, 0.95, 0], [0, 1.3, 0], [0, 1.55, 0], [0, 1.68, 0], [0, 1.8, 0], [0, 2.02, 0], [0, 2.2, 0]], [0.42, 0.34, 0.5, 0.6, 0.42, 0.26, 0.3, 0.22, 0.04], 10, S, M.CONCRETE); for (let i = 0; i < 8; i++) { const a = i * 0.7854, c = Math.cos(a), s = Math.sin(a); D.tube([[c * 0.42, 0.72, s * 0.42], [c * 0.62, 1.1, s * 0.62], [c * 0.66, 1.42, s * 0.66], [c * 0.78, 1.52, s * 0.78]], [0.1, 0.13, 0.1, 0.03], 5, 0xd6ccb6, M.CONCRETE); } q.post(0, 0, 0.7, -0.3, 2.1);
    { const y = q.under(1.25, 0); D.box(1.25, y + 0.3, 0, 0.05, 0.7, 0.05, 0x33443d, 0, 'b'); q.board(0.62, 0.36, (c, w, h) => { box(c, 0, 0, w, h, '#33443d'); write(c, 'City Hall relic', w / 2, h * 0.3, w * 0.86, h * 0.26, '#f3ecd8', { weight: 700 }); write(c, 'It used to have the better view.', w / 2, h * 0.68, w * 0.9, h * 0.16, '#d8dccf', { weight: 400 }); }, 1.29, y + 0.72, 0, { lean: 0.5, px: 190 }); }
  });
}
