import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { awning, box, clearWall, group, write, type Kit, type Place } from '../exteriors/kit';
import { portal } from './parts';

/** The small working buildings of the park: names, doors and hatches on the walls that the map gives. Walls, roofs and colours are in world/book/parks.ts. */
type W4 = [number, number, number, number];
const TRIM = 0xd2c8b2, GREEN = 0x2f4a35;
const name = (p: Place, t: string, y: number, w: number, h = 0.42, z = 0) => { p.draw.box(0.05, y, z, 0.07, h + 0.1, w + 0.1, 0x24382a, 0, 'k'); p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, '#2f4a35'); write(c, t, W / 2, H / 2, W * 0.92, H * 0.62, '#f2ead2', { weight: 700 }); }, 0.1, y, z, { px: 130, key: `name${t}` }); };
/** Steel door in a stone frame, with what is behind it in small letters. */
function door(p: Place, z: number, t: string) {
  const D = p.draw, y = Math.max(-0.1, p.under(0.6, z)); D.box(0.04, y + 1.12, z, 0.12, 2.34, 1.24, TRIM, M.CONCRETE, 'k'); D.box(0.08, y + 1.05, z, 0.1, 2.1, 0.98, GREEN, M.GLOSS, 'k'); D.box(0.16, y + 1.02, z + 0.36, 0.05, 0.22, 0.04, 0xb9bfbf, M.GLOSS); D.box(0.55, y + 0.02, z, 1.1, 0.1, 1.5, 0xbdb7aa, M.CONCRETE, 'b');
  p.board(0.5, 0.16, (c, W, H) => { box(c, 0, 0, W, H, '#f2ead2'); write(c, t, W / 2, H / 2, W * 0.88, H * 0.62, '#24382a', { weight: 800 }); }, 0.14, y + 1.62, z, { px: 200, key: `door${t}` });
}
/** Window over a counter where one buys something, open under a striped awning, with a list of what there is. */
function hatch(p: Place, z: number, w: number, a: number, list: string[]) {
  const D = p.draw; D.box(0.03, 1.72, z, 0.1, 1.4, w + 0.24, TRIM, M.CONCRETE, 'k'); D.box(0.06, 1.72, z, 0.08, 1.16, w, 0x2a2622, 0, 'k'); D.box(0.095, 2.18, z, 0.04, 0.16, w - 0.2, 0xffdca0, M.LAMP, 'k'); D.box(0.24, 1.08, z, 0.42, 0.08, w + 0.2, 0xb9bfbf, M.GLOSS); for (const u of [-w * 0.3, w * 0.25]) D.box(0.12, 1.3, z + u, 0.06, 0.34, 0.24, 0xc98b3a, 0, 'k'); awning(p, z, w + 0.7, 2.62, 1.2, a, 0xf3efe5);
  p.board(0.8, 1.05, (c, W, H) => { box(c, 0, 0, W, H, '#262a28'); list.forEach((t, i) => write(c, t, W / 2, H * (0.14 + (i * 0.8) / list.length), W * 0.84, (H * 0.5) / list.length, i ? '#f2ead2' : '#f0bd3c', { weight: 700 })); }, 0.06, 1.62, z + w / 2 + 0.75, { px: 130, key: `list${list[0]}` });
}

const CAFE: W4 = [694.88, -3566.87, 697.79, -3571.87], CAFE2: W4 = [677.85, -3576.21, 692.08, -3567.8], TACOS: W4 = [579.42, -3404.61, 569.69, -3402.13], BIKES: W4 = [562, -3399.99, 556.33, -3398.43], FIELD: W4 = [1652.29, 581.25, 1651.02, 606.85], FULL: W4 = [1556.37, -825.03, 1564.31, -830.43], NEAR: W4 = [1113.15, -2177.37, 1110.11, -2167.36], FAR: W4 = [1700.4, -163.83, 1702.96, -151.38], CLUB: W4 = [897.93, -2999.98, 884.45, -3003.49];
const WC = (w: W4, z = 2.4) => (k: Kit) => { k.cast = 60; const p = k.wall(...w); door(p, z, 'WOMEN'); door(p, -z, 'MEN'); };

export function houses(g: Game) {
  for (const w of [CAFE, CAFE2, TACOS, BIKES, FIELD, FULL, NEAR, FAR, CLUB]) clearWall(g, ...w, 4);
  const at = (id: string, w: W4, f: (k: Kit) => void) => group(g, id, (w[0] + w[2]) / 2, (w[1] + w[3]) / 2, 170, f);
  at('clockcafe', CAFE2, (k) => { k.cast = 60; hatch(k.wall(...CAFE2), 0, 3.2, 0x2f5f86, ['CAFE', 'Coffee', 'Hot dogs', 'Ice cream', 'Lemonade']); name(k.wall(...CAFE), 'CLOCK TOWER CAFE', 2.6, 3.8, 0.42); });
  at('parktacos', TACOS, (k) => { k.cast = 60; const p = k.wall(...TACOS); hatch(p, 1.8, 2.6, 0xc23b2e, ['TACOS', 'Chicken', 'Pork', 'Beans', 'Horchata']); name(p, 'TWO WHEEL TACOS', 2.95, 4.4, 0.42, -2.6); });
  at('parkbikes', BIKES, (k) => { k.cast = 60; const p = k.wall(...BIKES); hatch(p, 0.4, 2, 0x2f6fb0, ['BIKES', 'Repairs', 'Rentals', 'Air']); });
  at('southhouse', FIELD, (k) => { k.cast = 80; const p = k.wall(...FIELD); portal(p, { doors: 1, steps: 0, name: 'SOUTH FIELD HOUSE' }); });
  at('fullertonwc', FULL, WC(FULL)); at('telscerwc', NEAR, WC(NEAR)); at('lagoonwc', FAR, WC(FAR, 1.27));
  at('archeryclub', CLUB, (k) => { k.cast = 60; const p = k.wall(...CLUB); door(p, -3.6, 'CLUB'); name(p, 'LINCOLN PARK ARCHERY CLUB', 2.35, 5.2, 0.4, 1.4); });
}
