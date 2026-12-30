import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { SERIF, awning, box, group, label, write, type Kit, type Place } from '../exteriors/kit';
import { mine } from '../exteriors/facade';
import { flat, type XZ } from '../exteriors/roofs';
import { edgeOf } from '../exteriors/townhouses';
import { flats, lay, settle, type Block } from './lakeviewwest-flats';
import { BR, CUT, door, win } from './northcenter-homes';
import { dull } from './northcenter-oakley';
import { arc, course, mass, sheet } from './northcenter-parts';

/** Buildings on Clark, Addison and Grace near the ballpark that follow street photos of October 2022 (KartaView, looked at, not copied): what stood there by rule or by guess was something else. `Block` is the kit of Lake View West,
 *  `more` draws on top what its letters do not know. Their pages are in world/book/wrigleyville-photos.ts and, where there was one before, in the older files. */
type Photo = Block & { more?: (k: Kit, p: Place, b: Block) => void };
const LIME = 0xcfc6b2, WHITE = 0xeceae2, DARK = 0x24272a;

/** A gable over a front: a triangle of the wall with a coping, `d` metres deep, its foot at `y`, between z0 and z1. */
function gable(S: Shape, z0: number, z1: number, y: number, top: number, wall: number, cap: number, d = 0.5, code: number = BR) {
  const m = (z0 + z1) / 2; S.tri([0.02, y, z1], [0.02, y, z0], [0.02, top, m], wall, code); S.tri([-d, y, z0], [-d, y, z1], [-d, top, m], wall, code);
  for (const z of [z0, z1]) S.beam([-d / 2, y, z], [-d / 2, top + 0.1, m], 0.2, cap); for (const [a, b] of [[z1, m], [m, z0]]) { const ya = a === m ? top : y, yb = b === m ? top : y; S.quad([0.14, ya, a], [0.14, yb, b], [-d - 0.1, yb, b], [-d - 0.1, ya, a], cap); }
}
/** A roof of tiles round a building: from the eaves up to where it is `inn` metres in, flat above. */
function tiles(p: Place, ring: XZ[], y0: number, y1: number, out: number, inn: number, color: number, cap: number) {
  const S = p.frame().draw, r = mine(p, ring), n = r.length, off = (d: number) => r.map((q, i): XZ => {
    const a = r[(i + n - 1) % n], b = r[(i + 1) % n], u = Math.hypot(q[0] - a[0], q[1] - a[1]), v = Math.hypot(b[0] - q[0], b[1] - q[1]), n0: XZ = [-(q[1] - a[1]) / u, (q[0] - a[0]) / u], n1: XZ = [-(b[1] - q[1]) / v, (b[0] - q[0]) / v], k = d / Math.max(0.35, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [q[0] + (n0[0] + n1[0]) * k, q[1] + (n0[1] + n1[1]) * k];
  }), e = off(out), t = off(-inn);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; S.quad([e[i][0], y0, e[i][1]], [e[j][0], y0, e[j][1]], [t[j][0], y1, t[j][1]], [t[i][0], y1, t[i][1]], color, M.SHINGLE); S.quad([e[j][0], y0, e[j][1]], [e[i][0], y0, e[i][1]], [r[i][0], y0 - 0.02, r[i][1]], [r[j][0], y0 - 0.02, r[j][1]], 0x5a4a3c); S.beam([e[i][0], y0, e[i][1]], [e[j][0], y0, e[j][1]], 0.16, 0x4d8a76); }
  flat(S, t, y1, cap); p.block(r, y0, y1);
}

const ROSE = { wall: 0x877672, stone: 0xb9b0a4, frame: 0xe0ddd4, top: 'cope', side: 0x9a8a80, clad: 0xa59c90, sash: true } as const;
/** The roof edge of the row at 3836 N Clark: a dark eave over every bay, stone under it, piers at the ends that rise above the wall, four square holes under each loggia. */
function eaves(p: Place, b: Block, i: number) {
  const l = edgeOf(p, b.r, i), S = p.draw, g = b.g ?? 3.2, s = (b.h - 0.75 - g) / (b.n - 1); for (const [t, z, w] of lay(b.up, l)) {
    if (t === 'S') { S.box(0.55, b.h + 0.05, z, 1.9, 0.16, Math.min(3.5, w - 0.35) + 0.9, 0x2c2a29); S.box(0.4, b.h - 0.35, z, 1.2, 0.5, Math.min(3.5, w - 0.35) * 0.75, 0x877672, BR, 'k'); }
    if (t === 'o') for (let f = 1; f < b.n; f++) for (let j = 0; j < 4; j++) sheet(S, 0.44, g + (f - 1) * s - 0.62, g + (f - 1) * s - 0.36, z - 0.9 + j * 0.5, z - 0.64 + j * 0.5, 0x3a3230);
  }
  if (l > 8) for (const e of [1, -1]) { S.box(0.05, b.h + 0.55, e * (l / 2 - 0.4), 0.7, 1.5, 0.75, 0x877672, BR, 'b'); S.box(0.05, b.h + 1.32, e * (l / 2 - 0.4), 0.86, 0.14, 0.92, 0xb9b0a4, CUT); }
}
const BLOCKS: Photo[] = [
  // 3839 N Clark, 2022: charcoal brick, four floors to the street and one set back; narrow panes and threes with pale sills, a garage and a glazed ground floor. No balcony looks at Clark, they are round the corner. Street photo of 2022, permit of 2020
  { r: [[-861.6, -3578.2], [-849.8, -3558.4], [-828.1, -3571.0], [-832.6, -3579.3]], e: 'fpnp', o: [-843, -3571, 7], h: 15.4, porch: true, n: 4, g: 4.1, wall: 0x504e50, stone: 0xb4afa8, frame: 0x17191c, up: '13.3.31', low: '22lldg', top: 'cope', acc: 0x3a393b, side: 0x504e50, roof: 'deck', goods: ['blinds'],
    more: (_, p) => { p.frame(); const r = mine(p, [[-855, -3574], [-847, -3560.8], [-832, -3569.6], [-836, -3577]]); for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4]; p.draw.quad([a[0], 14.7, a[1]], [b[0], 14.7, b[1]], [b[0], 17.9, b[1]], [a[0], 17.9, a[1]], 0x8a5a45, BR); } flat(p.draw, r, 17.9, 0xb9b6ae); p.block(r, 14.7, 17.9); } },
  // 3914 N Clark, 1912: a pale stone ground floor with a round-arched door and a wide shop window, brown brick over it, threes in cream frames left and right of glass doors with small iron balconies, a skirt of grey green tiles between two pointed gables. Street photo of 2022
  { r: [[-959.3, -3662.8], [-959.2, -3655.8], [-951.1, -3655.9], [-950.2, -3656.6], [-939.5, -3656.9], [-939.5, -3655.8], [-931.5, -3656.0], [-936.0, -3663.5], [-946.0, -3663.3], [-945.9, -3661.8], [-950.0, -3661.7], [-951.4, -3662.9]], e: 'paannnfppppp', o: [-953, -3659, 3.3], h: 10.5, n: 3, g: 3.9, wall: 0x8c6a58, stone: LIME, frame: 0xe4dcc6, clad: 0xcdc3b0, up: '3f3', low: '.sD', top: 'tile', acc: 0x7d8d84, acode: M.SHINGLE, belt: [2], side: 0xa58e76, goods: ['rent'], sash: true,
    more: (_, p, b) => { const l = edgeOf(p, b.r, 6), S = p.draw, z = l / 2 - 1.15; for (const s of [1, -1]) gable(S, s * (l / 2 - 1.1) - 1.1, s * (l / 2 - 1.1) + 1.1, b.h - 0.15, b.h + 0.65, 0x8c6a58, LIME, 0.3); for (const s of [1, -1]) S.box(0.06, b.h - 0.5, s * (l / 2 - 1.1), 0.34, 0.9, 2.2, 0x8c6a58, BR, 'k'); arc(S, 0.05, 2.1, z, 0.6, 0.32, LIME, CUT, 8); sheet(S, 0.05, 0, 2.1, z - 0.6, z + 0.6, 0x2c2622); for (let i = 0; i < 6; i++) { const q = (t: number): number[] => [0.05, 2.1 + Math.sin(t) * 0.6, z + Math.cos(t) * 0.6]; S.tri([0.05, 2.1, z], q((Math.PI * i) / 6), q((Math.PI * (i + 1)) / 6), 0x2c2622); } S.box(0.12, b.h - 1.9, 0, 0.12, 0.8, 0.7, LIME, CUT, 'k'); } },
  // 3912 N Clark, 1912: two floors of brown brick, a skirt of brown tiles, stone balls on the end piers, a bar below. Street photo of 2022, licence
  { r: [[-951.4, -3654.8], [-951.2, -3647.8], [-945.4, -3647.9], [-945.5, -3648.8], [-938.7, -3649.1], [-937.2, -3648.0], [-927.4, -3648.4], [-931.3, -3655.3]], e: 'apppppfn', o: [-944, -3651.5, 3.2], h: 7.9, n: 2, g: 3.8, wall: 0x87614e, stone: LIME, frame: 0x2a2522, up: '2.2', low: 'Ds', top: 'tile', acc: 0x5d4436, acode: M.SHINGLE, side: 0xa58e76, signs: [['STARS & GARTERS', '#f0d9a6', '#3a1f1c']], goods: ['cafe'], sash: true,
    more: (_, p, b) => { const l = edgeOf(p, b.r, 6), S = p.draw; for (const s of [1, -1]) { S.box(0.1, b.h / 2 + 0.2, s * (l / 2 - 0.25), 0.3, b.h + 0.6, 0.5, 0x87614e, BR, 'kb'); S.box(0.1, b.h + 0.55, s * (l / 2 - 0.25), 0.44, 0.14, 0.62, LIME, CUT); S.ball(0.1, b.h + 0.85, s * (l / 2 - 0.25), 0.22, 0.24, 0.22, 8, LIME, CUT); } } },
  // 3848 N Clark, 1913: a garage of one floor: red brown brick over a front painted white, two doors that roll up, an office under a blue awning. Street photo of 2022, licence
  { r: [[-927.8, -3576.1], [-920.9, -3564.4], [-917.7, -3566.3], [-917.1, -3565.2], [-887.8, -3582.5], [-895.4, -3595.2]], e: 'annnfa', o: [-908, -3579, 7], h: 5.8, n: 1, g: 3.75, wall: 0x84493a, stone: LIME, frame: 0x3b4a5c, clad: WHITE, cladding: M.CONCRETE, up: '1', low: '.gg.sD', top: 'cope', side: 0x9b7a66, signs: [['OPEN   AUTO REPAIR', '#b3282d', '#f1efe8']], goods: ['blinds'], cloth: 0x27519c,
    more: (_, p, b) => { const l = edgeOf(p, b.r, 4), S = p.draw; for (const z of [l / 2 - 0.4, 1.0, -l / 2 + 0.4]) { S.box(0.1, 2.05, z, 0.24, 4.1, 0.62, WHITE, CUT, 'k'); S.box(0.12, 4.15, z, 0.34, 0.18, 0.8, WHITE, CUT, 'k'); } p.board(4.8, 0.55, label('FRED’S GARAGE', '#f5efe0', '#24458c', { weight: 800 }), 0.1, 3.05, 4.1, { on: true, px: 60 }); p.board(1.5, 1.0, (c, w, h) => { box(c, 0, 0, w, h, '#f1efe8'); write(c, 'FOREIGN', w / 2, h * 0.3, w * 0.86, h * 0.3, '#24458c', { weight: 800 }); write(c, '& DOMESTIC', w / 2, h * 0.7, w * 0.86, h * 0.3, '#b3282d', { weight: 800 }); }, 0.42, 2.4, l / 2 - 0.4, { on: true, px: 60 }); } },
  // 3762 to 3766 N Clark, 2013: one front of six flats on two lots, dark brown brick with bands of stone, deep loggias left and right and narrow panes between them. Street photo of 2022
  { r: [[-815.1, -3397.8], [-814.8, -3391.0], [-778.4, -3392.7], [-778.8, -3399.5]], e: 'nafn', o: [-797, -3394.5, 3.2], h: 14.2, n: 4, g: 3.9, wall: 0x6f4f45, stone: 0xb9ab9a, frame: 0x26282b, up: 'o1', low: 'od', top: 'cope', belt: [1, 2, 3], side: 0x8a6a58 },
  { r: [[-815.1, -3404.2], [-814.8, -3398.3], [-779.0, -3399.8], [-782.9, -3406.6], [-801.6, -3405.7], [-801.5, -3405.2], [-802.4, -3405.1]], e: 'nnfaaap', o: [-797, -3402.5, 2.9], h: 14.2, n: 4, g: 3.9, wall: 0x6f4f45, stone: 0xb9ab9a, frame: 0x26282b, up: '1o', low: '2o', top: 'cope', belt: [1, 2, 3], side: 0x8a6a58 },
  // 3768 N Clark, 1930: one low floor behind rough dark stone under a skirt of red brown metal. Street photo of 2022; a permit of 2026 is for a new house there
  { r: [[-818.6, -3413.1], [-818.5, -3409.1], [-813.0, -3409.3], [-813.1, -3406.4], [-783.3, -3407.0], [-787.7, -3413.8]], e: 'paanfn', o: [-809, -3410, 3], h: 4.6, n: 1, g: 4, wall: 0x5d564e, code: M.STONE, stone: 0x857b6f, frame: 0xd9d4c8, up: '1', low: 'l.D', top: 'tile', acc: 0x6e4238, acode: M.SHINGLE, side: 0x8f7a68 },
  // 3836 to 3844 N Clark, 2000: one row on three lots: grey rose brick over a foot of rough stone, bays under dark eaves and deep loggias by turns, square holes in the brick below the loggias, piers that end above the roof like chimneys, a garage door. Street photo of 2022
  { r: [[-903.5, -3535.2], [-901.1, -3531.2], [-869.1, -3549.4], [-871.6, -3553.1], [-892.0, -3542.0]], e: 'pafnp', o: [-884, -3541.5, 2.2], h: 14, n: 4, g: 3.2, ...ROSE, up: '2', low: 'g', more: (_, p, b) => eaves(p, b, 2) },
  { r: [[-900.7, -3552.9], [-893.6, -3542.1], [-872.4, -3554.1], [-879.2, -3565.9]], e: 'pnfn', o: [-885, -3553.5, 6], h: 14, porch: true, n: 4, g: 3.2, ...ROSE, up: 'oSoS', low: '1.1d', more: (_, p, b) => eaves(p, b, 2) },
  { r: [[-909.2, -3567.1], [-901.5, -3554.1], [-879.9, -3567.1], [-887.6, -3579.7]], e: 'pnfa', o: [-895, -3567, 6.5], h: 14, porch: true, n: 4, g: 3.2, ...ROSE, up: 'oS2o', low: '1d1.', more: (_, p, b) => eaves(p, b, 2) },
  // 3551 N Wilton at Addison, 1901: brown brick over a ground floor of pale stone, bays at both ends, the door between them under a small pediment. Street photo of 2022
  { r: [[-247.6, -3010.6], [-247.0, -3008.8], [-246.9, -2998.0], [-247.4, -2995.8], [-247.0, -2994.5], [-246.4, -2987.3], [-239.7, -2987.3], [-239.4, -2986.3], [-232.1, -2986.3], [-232.4, -3017.5], [-233.1, -3018.0], [-235.6, -3018.2], [-236.4, -3017.4], [-243.1, -3017.2], [-244.0, -3017.9], [-245.5, -3018.2], [-246.3, -3017.9], [-247.2, -3017.2]], e: 'pppppaappaffffffff', o: [-240, -2997, 7], h: 12.2, porch: true, n: 3, g: 4.6, wall: 0x87604b, stone: 0xc9c1af, frame: 0x26282a, clad: 0xc4bcaa, up: '1.1', low: 'd', bit: '2', top: 'stone', base: 1, side: 0xa98a68, acc: 0x4a3428, sash: true, more: pediment(12) },
  // 915 to 919 W Addison, 1901: its larger brother: three bays, two doors, the left one under a balcony of stone. Street photo of 2022
  { r: [[-229.4, -3017.5], [-229.0, -2993.3], [-222.6, -2993.4], [-222.6, -2996.0], [-223.5, -2996.0], [-223.5, -2999.3], [-221.5, -2999.3], [-221.5, -2995.8], [-219.5, -2995.8], [-219.5, -2993.8], [-212.2, -2993.9], [-212.2, -2996.0], [-209.6, -2996.0], [-210.0, -3018.0], [-212.3, -3018.9], [-214.8, -3017.8], [-218.1, -3018.0], [-220.4, -3018.8], [-222.7, -3017.8], [-225.0, -3017.8], [-226.3, -3018.7], [-227.3, -3018.7]], e: 'aappppppppppafffffffff', o: [-219, -3008, 8.5], h: 12.5, n: 3, g: 4.6, wall: 0x87604b, stone: 0xc9c1af, frame: 0x26282a, clad: 0xc4bcaa, up: '1.', low: 'd', bit: '2', top: 'stone', base: 1, side: 0xa98a68, acc: 0x4a3428, sash: true, more: pediment(15) },
  // 3607 N Wilton at Addison: tan brown brick over a ground floor of stone, slanted bays at both ends up to raised parapets, a door with a pediment between them. Street photo of 2022
  { r: [[-249.4, -3066.0], [-248.8, -3040.1], [-247.6, -3039.3], [-245.9, -3039.3], [-245.2, -3040.0], [-238.2, -3040.1], [-237.6, -3039.4], [-235.7, -3039.7], [-234.8, -3040.7], [-234.8, -3044.8], [-234.0, -3045.9], [-234.1, -3047.7], [-234.9, -3048.7], [-235.7, -3066.6], [-241.6, -3066.5], [-243.3, -3067.3], [-244.7, -3067.3], [-245.6, -3066.7], [-246.2, -3067.2], [-248.3, -3067.0]], e: 'pfffffffannnnnpppppp', o: [-242, -3056, 6.6], h: 11.9, n: 3, g: 4.4, wall: 0x987459, stone: 0xc9c1af, frame: 0xd9d6cc, clad: 0xbfb6a4, up: '1.1', low: '1d1', top: 'stone', belt: [1], base: 1, side: 0x98785f, acc: 0x4a3428, sash: true, more: pediment(4) },
  // 911 W Addison, 1901: a narrow greystone beside the alley: rough blocks, an arched window over a black iron porch, a steep pointed gable in a slate roof, a chimney. Counted off from the alley. Street photo of 2022
  { r: [[-204.7, -3014.7], [-204.3, -2995.2], [-199.7, -2995.3], [-199.8, -3001.0], [-200.7, -3002.2], [-200.8, -3008.6], [-199.9, -3008.6], [-200.0, -3014.8]], e: 'apannnnf', o: [-202.6, -3003, 1.6], h: 7.6, n: 2, g: 3.9, wall: 0xa1988a, code: M.STONE, stone: 0xc9c1af, frame: DARK, up: '1.1', low: '1D', top: 'cope', side: 0x9a7f68, sash: true,
    more: (_, p, b) => { const l = edgeOf(p, b.r, 7), S = p.draw, h = b.h, T = h + 4.2, w = l / 2 + 0.15, D = 8;
      for (const s of [1, -1]) S.quad([0.1, h - 0.1, s * w], [-D, h - 0.1, s * w], [-D + 1.6, T - 0.4, 0], [0.1, T - 0.4, 0], 0x4a4a4e, M.SHINGLE); for (const s of [1, -1]) S.quad([-D + 1.6, T - 0.4, 0], [-D, h - 0.1, s * w], [0.1, h - 0.1, s * w], [0.1, T - 0.4, 0], 0x4a4a4e, M.SHINGLE); gable(S, -w, w, h - 0.1, T, 0xa1988a, 0x2e2f32, 0.35, M.STONE); S.quad([-D, h - 0.1, w], [-D, h - 0.1, -w], [-D + 1.6, T - 0.4, 0], [-D + 1.6, T - 0.4, 0], 0x4a4a4e, M.SHINGLE);
      win(S, h + 0.9, 0, 0.7, 1.5, { c: 0xc9c1af, f: DARK, n: 1 }, 0.03); S.box(-1.6, h + 2.2, l / 2 - 0.3, 0.7, 3.8, 0.55, 0x8d6a55, BR, 'b'); p.slopes([0.1, 0], [-D, 0], w, h - 0.1, T - 0.4);
      // The arch over the middle window, and the porch below it with its rail.
      const y = 4.75; sheet(S, 0.06, y - 0.2, y + 2.1, -0.95, 0.95, 0xa1988a, M.STONE); win(S, y, 0, 1.05, 1.35, { c: 0xc9c1af, f: DARK, n: 1 }, 0.08); arc(S, 0.1, y + 1.35, 0, 0.52, 0.26, 0xc9c1af, CUT, 8); for (let i = 0; i < 6; i++) { const q = (t: number): number[] => [0.11, y + 1.35 + Math.sin(t) * 0.52, Math.cos(t) * 0.52]; S.tri([0.11, y + 1.35, 0], q((Math.PI * i) / 6), q((Math.PI * (i + 1)) / 6), 0x2c353b, M.GLASS); }
      S.box(0.62, 3.85, 0, 1.2, 0.3, l, 0x1f2124); p.thin.quad([1.2, 4, l / 2], [1.2, 4, -l / 2], [1.2, 4.75, -l / 2], [1.2, 4.75, l / 2], DARK, 40); S.beam([1.2, 4.75, l / 2], [1.2, 4.75, -l / 2], 0.06, DARK); } },
  // 950 W Addison, 1902: beside the station, dark red brown brick on rough brown stone, a round bay of two floors, a steep gable of wood with three small windows between ribs, red steps on both sides, a blue sign on posts. Street photo of 2022, licence
  { r: [[-330.4, -3062.2], [-329.4, -3040.6], [-324.0, -3040.8], [-322.6, -3042.4], [-322.8, -3052.4], [-321.8, -3052.9], [-321.8, -3056.6], [-323.0, -3057.4], [-323.2, -3063.8], [-329.3, -3063.6], [-329.3, -3062.2]], e: 'nffaaaannpp', o: [-326.5, -3055, 3.2], h: 11.6, n: 3, g: 3.7, wall: 0x5f463d, stone: 0x7a594b, frame: DARK, clad: 0x6b5348, up: '1..', low: 'Dl', top: 'cope', side: 0x8f6c58, sash: true, more: (k, p, b) => brownstone(k, p, b) },
];

/** A pediment on brackets over the door in the middle of wall `i`. */
function pediment(i: number) {
  return (_: Kit, p: Place, b: Block) => { const l = edgeOf(p, b.r, i), S = p.draw, c = 0xd2cab8, y = 3.35; void l; S.box(0.35, y, 0, 0.7, 0.24, 2.9, c, CUT); S.tri([0.6, y + 0.12, 1.4], [0.6, y + 0.12, -1.4], [0.6, y + 0.95, 0], c, CUT); for (const s of [1, -1]) { S.quad([0.7, y + 0.12, s * 1.5], [0, y + 0.12, s * 1.5], [0, y + 1.02, 0], [0.7, y + 1.02, 0], c, CUT); S.quad([0.7, y + 1.02, 0], [0, y + 1.02, 0], [0, y + 0.12, s * 1.5], [0.7, y + 0.12, s * 1.5], c, CUT); S.box(0.28, 1.6, s * 1.2, 0.44, 3.2, 0.34, c, CUT, 'k'); } p.bump(0, 0.5, 1.03, 1.37, 0, 3.2); p.bump(0, 0.5, -1.37, -1.03, 0, 3.2); };
}
/** What makes 950 W Addison: the bay, the gable, the steps, the sign. */
function brownstone(_: Kit, p: Place, b: Block) {
  const l = edgeOf(p, b.r, 1), S = p.draw, W = dull(0x5f463d), RED = 0x8a463a, WOOD = 0x7a5239, h = b.h;
  // The bay: seven sides of a drum, right of the middle, over two floors.
  const z0 = -0.75, r = 1.75, N = 6, q = (i: number, e = 0): XZ => { const a = Math.PI * (i / N) ; return [Math.sin(a) * (r + e) * 0.72, z0 + Math.cos(a) * (r + e)]; };
  for (let i = 0; i < N; i++) { const a = q(i), c = q(i + 1), side = (y0: number, y1: number, e: number, col: number, m: number) => { const u = q(i, e), v = q(i + 1, e); S.quad([u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], col, m); }; side(3.5, h, 0, W, BR); for (const y of [3.5, 7.1, h - 0.5]) side(y, y + 0.35, 0.08, 0x7a594b, CUT);
    if (i === 0 || i === N - 1 || i === 1 || i === 3) continue; for (const y of [4.6, 8.2]) { const t = (k: number, d: number): number[] => { const n = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / n, nz = (c[0] - a[0]) / n; return [a[0] + (c[0] - a[0]) * k + nx * d, 0, a[1] + (c[1] - a[1]) * k + nz * d]; }, pane = (k0: number, k1: number, y0: number, y1: number, d: number, col: number, m: number) => { const u = t(k0, d), v = t(k1, d); S.quad([u[0], y0, u[2]], [v[0], y0, v[2]], [v[0], y1, v[2]], [u[0], y1, u[2]], col, m); }; pane(0.06, 0.94, y - 0.1, y + 1.9, 0.02, DARK, 0); pane(0.14, 0.86, y, y + 0.88, 0.04, 0x34424b, M.WINDOW); pane(0.14, 0.86, y + 0.94, y + 1.82, 0.04, 0x3d4c55, M.GLASS); } }
  const roof = Array.from({ length: N + 1 }, (_, i) => q(i, 0.12)); flat(S, roof, h, 0x4a3b34); p.block(roof, 3.5, h);
  // The gable: boards in a dark orange brown, ribs that meet, three small windows.
  const T = h + 4.4, w = l / 2 + 0.1; S.tri([0.35, h - 0.2, w], [0.35, h - 0.2, -w], [0.35, T, 0], WOOD, M.BOARDS); for (const s of [1, -1]) { S.beam([0.45, h - 0.2, s * w], [0.45, T + 0.1, 0], 0.26, 0x5e3527); S.quad([0.5, h - 0.2, s * w], [-7, h - 0.2, s * w], [-7, T, 0], [0.5, T, 0], 0x48423f, M.SHINGLE); S.quad([0.5, T, 0], [-7, T, 0], [-7, h - 0.2, s * w], [0.5, h - 0.2, s * w], 0x48423f, M.SHINGLE); S.beam([0.42, h + 2.1, s * 0.05], [0.42, h + 0.75, s * (w - 1.0)], 0.1, 0x5e3527); S.beam([0.42, h + 3.0, s * 0.05], [0.42, h + 1.9, s * (w - 1.9)], 0.1, 0x5e3527); }
  S.tri([-7, h - 0.2, -w], [-7, h - 0.2, w], [-7, T, 0], W, BR); S.box(0.42, h - 0.1, 0, 0.3, 0.3, l + 0.3, 0x5e3527, 0, 'k'); for (const z of [-0.95, 0, 0.95]) win(S, h + 0.35, z, 0.62, 1.15, { c: 0x5e3527, f: DARK, n: 1 }, 0.38); p.slopes([0.5, 0], [-7, 0], w, h - 0.2, T);
  // Red steps up to the door on the left between low walls, the tavern under them; a sign that glows in the window.
  const z = l / 2 - 0.75; for (let i = 0; i < 7; i++) S.box(0.35 + i * 0.3, 0.55 - i * 0.04 + (6 - i) * 0.045, z, 0.3, 1.3 - i * 0.18, 1.15, RED, CUT, 'b'); for (const s of [1, -1]) S.beam([0.1, 1.9, z + s * 0.66], [2.3, 0.75, z + s * 0.66], 0.18, RED); p.bump(0, 1.3, z - 0.6, z + 0.6, -0.4, 0.9); door(S, 1.15, z, 1, 0x3b2a22, { c: 0x8a5a48, g: 'half' }, 0.05); arc(S, 0.07, 3.3, z, 0.55, 0.3, 0x8a5a48, CUT, 7);
  p.board(1.9, 0.42, (c, u, v) => { box(c, 0, 0, u, v, '#1b1416'); write(c, 'PIZZA & BEER', u / 2, v / 2, u * 0.9, v * 0.66, '#ff5a4a', { lit: true, weight: 700 }); }, 0.12, 2.75, -0.9, { on: true, px: 90 });
  // The sign before the house: blue posts, a white board, a red awning behind it.
  for (const s of [1.05, -1.05]) S.beam([1.9, 0, -0.9 + s], [1.9, 3.3, -0.9 + s], 0.12, 0x2a4f9e); S.box(1.9, 3.1, -0.9, 0.24, 1.1, 2.5, 0x2a4f9e); for (const s of [1, -1]) p.board(2.3, 0.9, (c, u, v) => { box(c, 0, 0, u, v, '#f0eee6'); write(c, 'THE DUGOUT', u / 2, v * 0.4, u * 0.9, v * 0.42, '#24458c', { weight: 800 }); write(c, 'TAP & TICKETS', u / 2, v * 0.78, u * 0.8, v * 0.24, '#b3282d', { weight: 800 }); }, 1.9 + s * 0.14, 3.1, -0.9, { on: true, a: s > 0 ? 0 : Math.PI, px: 80 }); awning(p, -0.9, 2.6, 2.35, 1.1, 0xa3262b); void course; void SERIF;
}

/** The waiting room and the office at the gate of Graceland Cemetery, about 1896: low houses of brown brick under broad roofs of red tiles with green gutters. Street photo of 2022 for the first, a photo from the air of 2025 for the roof of the second; its walls are drawn like those of the first. */
const GATE: { ring: XZ[]; inn: number; top: number; cap: number; seen: number[] }[] = [
  { ring: [[-1026.1, -3870.5], [-1018.8, -3855.1], [-1006.8, -3860.7], [-1010.9, -3869.3], [-1014.5, -3867.6], [-1017.7, -3874.4]], inn: 4.1, top: 3.1, cap: 0xb0614a, seen: [0] },
  { ring: [[-994.4, -3843.8], [-994.1, -3836.4], [-990.6, -3836.5], [-990.5, -3831.5], [-975.6, -3832.0], [-976.2, -3850.1], [-991.1, -3849.6], [-990.9, -3845.6], [-993.0, -3845.6], [-992.9, -3843.8]], inn: 3.8, top: 2.6, cap: 0xd8d6cf, seen: [2, 3] },
];
function gatehouse(k: Kit, i: number) {
  const g = GATE[i], brick = dull(0x84705d), h = 3.5, x = g.ring.reduce((s, q) => s + q[0], 0) / g.ring.length, z = g.ring.reduce((s, q) => s + q[1], 0) / g.ring.length, { p } = mass(k, g.ring, k.ground(x, z), h, brick, (S, l, j) => {
    S.box(0.07, 0.3, 0, 0.14, 1.2, l + 0.1, 0xbdb3a0, M.STONE, 'kb'); if (l < 3) return; const n = Math.max(1, Math.round(l / 3.1)); for (let m = 0; m < n; m++) { const u = l / 2 - (l * (m + 0.5)) / n; if (g.seen.includes(j) && m === n - 1 || i === 1 && j === 4 && m === 1) { sheet(S, 0.03, 0, 2.8, u - 0.9, u + 0.9, 0x2c2723); door(S, 0.1, u, 1.1, 0x4a3426, { c: 0xbdb3a0, g: 'half' }, 0.05); continue; } win(S, 1.35, u, 1.5, 1.25, { c: 0xbdb3a0, f: 0x6b4a34, n: 2 }); }
  }, { low: 0 });
  tiles(p, g.ring, h - 0.12, h + g.top, 0.75, g.inn, 0xb0614a, g.cap); if (!i) { const [u, , v] = p.local(-1018, 0, -3866); p.draw.box(u, h + 2.3, v, 1.5, 3, 0.8, brick, BR, 'b'); }
}

export const wrigleyvillePhotos = (g: Game) => {
  settle(g, BLOCKS, 'lw-blockphoto', (k, b) => { const p = flats(k, b); (b as Photo).more?.(k, p, b); p.frame(); });
  GATE.forEach((q, i) => { g.world.clearing(q.ring.map(([x, z]): XZ => [x, z]), { buildings: true, trees: false, cars: false, furniture: false }); const [x, z] = [0, 1].map((j) => q.ring.reduce((s, r) => s + r[j], 0) / q.ring.length); group(g, `w:gate${i}`, x, z, 'chunk', (k) => gatehouse(k, i)); });
};
