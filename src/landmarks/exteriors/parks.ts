import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { pave } from './arches';
import { person } from './figures';
import { box, SERIF, write, type Kit, type Place } from './kit';
import { band, square } from './roofs';
import { BRONZE, GRANITE } from './statues';

const G = M.GLOSS;

/** Yellow bricks, a round patch of them under each friend of Dorothy's: laid in rings, with the odd dark one. */
function bricks(p: Place, r: number) {
  const y = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => p.under(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r))) + 0.04; p.draw.cyl(0, 0, y - 0.6, y, r, r, 22, 0xd2a233, M.CONCRETE);
  p.board(r * 2, r * 2, (c, W, H) => { c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2); c.fillStyle = '#9a7420'; c.beginPath(); c.arc(0, 0, W / 2, 0, 7); c.fill(); const n = 13, u = W / 2 / n; for (let i = 1; i <= n; i++) { const m = Math.max(4, Math.round((i - 0.5) * 3.1)); for (let j = 0; j < m; j++) { const a = ((j + (i % 2) / 2) / m) * 6.2832, b = a + 6.2832 / m, g = 0.09 / (i - 0.3); c.fillStyle = ['#e9bd45', '#dcaa35', '#f0cc62', '#e2b23b', '#c98f2a'][(i * 7 + j * 5 + ((i * j) % 3)) % 5]; c.beginPath(); c.arc(0, 0, u * i - u * 0.08, a + g, b - g); c.arc(0, 0, u * (i - 1) + u * 0.08, b - g, a + g, true); c.fill(); } } }, 0, y + 0.012, 0, { lean: Math.PI / 2, cut: true, key: 'ozbricks', px: 110 });
}

/** Pale block, wider at the foot, with a bronze plate towards the path. */
function block(p: Place, h: number, name: string, lines: string[]) {
  square(p.draw, 0, 0, -0.15, h, 0.98, 0.74, 0xd9d4c8, M.CONCRETE, 0, true); p.draw.cyl(0, 0, h, h + 0.03, 0.62, 0.62, 18, 0x8a8a84, M.GLOSS); p.block([[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]], -0.2, h);
  p.board(0.92, h * 0.68, (c, W, H) => { box(c, 0, 0, W, H, '#c9ab62'); box(c, 4, 4, W - 8, H - 8, '#4a3626'); write(c, name, W / 2, H * 0.24, W * 0.86, H * 0.2, '#e9d29a', { font: SERIF, weight: 700 }); lines.forEach((t, i) => write(c, t, W / 2, H * (0.52 + i * 0.2), W * 0.86, H * 0.12, '#e9d29a', { font: SERIF })); }, 0.875, h * 0.47, 0, { lean: Math.atan2(0.24, h + 0.15), px: 170 });
}
export function tinMan(k: Kit) {
  // A bit of the road to him from the corner of the park.
  pave(k, [[497.4, -200.2], [498.6, -199.2], [491.3, -192.6], [490.3, -193.7]], 0xe0b23c, M.BRICK);
  const p = k.at(489.6, -193.1, 0.95), D = p.draw, tin = 0xc3cacd, dark = 0x8d979b;
  bricks(p, 1.9); p.post(0, 0, 0.5, 0, 3.5); block(p, 0.8, 'TIN MAN', ['The first to arrive, in 1995,', 'made of old car bumpers.']);
  p.frame(0, 0.83, 0);
  // Welded from bumpers: drums and pipes. 2.6 m to the tip of the funnel.
  for (const s of [1, -1]) { D.tube([[0, 0.14, s * 0.19], [0, 0.62, s * 0.19], [0, 1.08, s * 0.17]], [0.1, 0.11, 0.12], 10, tin, G); D.ball(0, 0.62, s * 0.19, 0.13, 0.1, 0.13, 9, dark, G); D.box(0.08, 0.07, s * 0.19, 0.42, 0.14, 0.2, tin, G); }
  D.cyl(0, 0, 1.0, 1.72, 0.34, 0.4, 14, tin, G); for (const y of [1.02, 1.36, 1.7]) D.cyl(0, 0, y, y + 0.05, 0.42, 0.42, 14, dark, G);
  D.ball(0.37, 1.45, 0.12, 0.05, 0.09, 0.08, 9, 0xc4323a, G); // the heart
  D.cyl(0, 0, 1.76, 1.86, 0.14, 0.14, 10, dark, G); D.cyl(0, 0, 1.86, 2.24, 0.2, 0.21, 14, tin, G); D.cyl(0, 0, 2.24, 2.34, 0.26, 0.24, 14, dark, G); D.cyl(0, 0, 2.34, 2.62, 0.24, 0.05, 14, tin, G); D.cyl(0, 0, 2.62, 2.78, 0.05, 0.05, 8, dark, G);
  for (const s of [1, -1]) D.ball(0.18, 2.1, s * 0.075, 0.03, 0.035, 0.03, 7, 0x24282a); D.tube([[0.18, 2.03, 0], [0.3, 2.0, 0]], [0.04, 0.02], 7, dark, G); D.box(0.2, 1.94, 0, 0.03, 0.02, 0.14, 0x4d5558);
  D.tube([[0, 1.66, 0.42], [0.1, 1.36, 0.56], [0.42, 1.18, 0.42]], [0.1, 0.09, 0.07], 9, tin, G); D.tube([[0, 1.66, -0.42], [0.05, 1.3, -0.58], [0.3, 1.02, -0.46]], [0.1, 0.09, 0.07], 9, tin, G);
  D.ball(0.45, 1.16, 0.41, 0.08, 0.08, 0.07, 8, dark, G); D.ball(0.33, 1.0, -0.45, 0.08, 0.08, 0.07, 8, dark, G);
  D.beam([0.42, 0.25, 0.41], [0.47, 1.7, 0.41], 0.05, 0x7a5a3c); D.quad([0.46, 1.68, 0.44], [0.78, 1.8, 0.44], [0.8, 1.42, 0.44], [0.46, 1.52, 0.44], dark, G, true); // axe
  p.frame();
}

export function scarecrow(k: Kit) {
  const p = k.at(466.4, -160.3, -0.8), D = p.draw, straw = 0xc9a24f;
  bricks(p, 1.9); p.post(0, 0, 0.45, 0, 3.3); block(p, 0.95, 'SCARECROW', ['Here since 2005.', 'The crows do not mind.']);
  p.frame(0, 0.98, 0);
  person(D, { k: 1.12, look: [0.2, -0.05], rh: [0.32, 1.42, 0.3], re: [-0.3, -1, 0.6], lh: [0.05, 0.98, -0.42], le: [-1, 0, -0.4], rf: [0.1, 0, 0.16], lf: [0, 0, -0.12] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.78, flare: 1.18, bulk: 1.08, hat: (S, a) => { band(S, a[0], a[2], a[1], a[1] + 0.05, 0.27, 0.24, 14, BRONZE, G); S.tube([[a[0], a[1] + 0.03, a[2]], [a[0] - 0.02, a[1] + 0.24, a[2]], [a[0] - 0.1, a[1] + 0.42, a[2] + 0.03]], [0.15, 0.09, 0.02], 9, BRONZE, G); } });
  // Straw at the cuffs, the neck and the boots.
  const tuft = (x: number, y: number, z: number, u: number) => { for (let i = 0; i < 7; i++) { const a = i * 0.9; D.beam([x, y, z], [x + Math.cos(a) * 0.1, y + u * 0.12, z + Math.sin(a) * 0.1], 0.022, straw); } };
  tuft(0.34, 1.57, 0.33, 1); tuft(0.05, 1.08, -0.46, -1); tuft(0.03, 1.72, 0, 0.4); tuft(0.1, 0.2, 0.18, 1); tuft(0, 0.2, -0.14, 1);
  p.frame();
}

export function cowardlyLion(k: Kit) {
  const p = k.at(505.7, -21.9, -0.6), D = p.draw, B = 0x7d6036;
  bricks(p, 1.9); p.post(0, 0, 0.5, 0, 3.3); block(p, 0.95, 'COWARDLY LION', ['Here since 2001.', 'Has not run away yet.']);
  p.frame(0, 0.98, 0);
  // On his hind legs, wringing his own tail.
  person(D, { k: 1.14, look: [0.15, 0.12], rh: [0.3, 1.12, 0.07], lh: [0.32, 1.02, -0.05], rf: [0.05, 0, 0.13], lf: [0.02, 0, -0.13] }, { skin: B, cloth: B, code: G, bulk: 1.28 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; D.ball(-0.02 + 0.03 * Math.cos(a * 3), 1.93 + Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.13, 0.11, 0.11, 7, 0x5f4522, G); }
  D.ball(0.17, 1.86, 0.02, 0.09, 0.075, 0.1, 9, B, G); D.ball(0.25, 1.88, 0.03, 0.03, 0.025, 0.04, 7, 0x35281a, G); for (const s of [1, -1]) D.ball(-0.02, 2.1, s * 0.13, 0.05, 0.07, 0.06, 7, B, G);
  D.tube([[-0.18, 0.95, 0], [-0.4, 0.62, 0.12], [-0.28, 0.4, 0.4], [0.1, 0.62, 0.45], [0.35, 1.15, 0.12], [0.42, 1.42, 0.04]], [0.05, 0.045, 0.04, 0.036, 0.034, 0.03], 7, B, G); D.ball(0.44, 1.5, 0.03, 0.06, 0.1, 0.06, 8, 0x5f4522, G);
  p.frame();
}

/** Where Toto stands, for whoever wants to touch his nose. */
export const TOTO: [number, number] = [306.95, -189.1];
export function dorothy(k: Kit) {
  const p = k.at(306.2, -189.3, 1.05), D = p.draw, skin = 0x8a6040, blue = 0x86a8a0, white = 0x9dbab0, H = 1.13;
  bricks(p, 1.9); p.post(0, 0, 0.42, 0, 3); block(p, 1.1, 'DOROTHY AND TOTO', ['Here since 2007.', 'She likes it better than Kansas.']);
  p.frame(-0.14, H, -0.1);
  person(D, { k: 0.98, look: [-0.1, 0.12], rh: [0.12, 0.98, 0.28], lh: [0.14, 0.9, -0.3], rf: [0.08, 0, 0.09], lf: [-0.03, 0, -0.09] }, { skin, cloth: white, legs: skin, shoe: 0xc0202e, hair: 0x33302f, code: G, hem: 0.5, flare: 1.75, skirt: blue, sleeve: 0 });
  D.tube([[0, 1.02, 0], [0.005, 1.2, 0], [0.01, 1.38, 0]].map((v) => v.map((e) => e * 0.98)), [[0.152, 0.116], [0.16, 0.122], [0.172, 0.118]], 11, blue, G);
  for (const s of [1, -1]) { D.tube([[-0.03, 1.62, s * 0.09], [0.02, 1.45, s * 0.14], [0.07, 1.26, s * 0.13]], [0.035, 0.032, 0.016], 6, 0x33302f, G); D.box(0.05, 1.36, s * 0.13, 0.05, 0.05, 0.09, blue, G); }
  // The basket, and Toto, up on his hind legs with his paws on her skirt.
  D.box(0.16, 0.66, 0.34, 0.24, 0.2, 0.36, 0x9a6f3c, M.BOARDS); D.box(0.16, 0.77, 0.34, 0.27, 0.04, 0.39, 0x7d9a92, G); D.tube([[0.14, 0.76, 0.18], [0.14, 0.96, 0.3], [0.14, 0.76, 0.46]], [0.014, 0.014, 0.014], 5, 0x9a6f3c);
  p.frame(0.44, H, 0.3, 2.45); const fur = 0x3a332e, tuft = (x: number, y: number, z: number, r: number) => D.ball(x, y, z, r, r * 1.1, r * 0.95, 7, fur, G);
  D.tube([[-0.02, 0.17, 0], [0.03, 0.3, 0], [0.09, 0.44, 0], [0.13, 0.56, 0]], [0.085, 0.105, 0.1, 0.075], 9, fur, G); for (const s of [1, -1]) { D.tube([[-0.02, 0.2, s * 0.07], [0.05, 0.11, s * 0.08], [-0.03, 0.03, s * 0.08]], [0.06, 0.045, 0.03], 7, fur, G); D.ball(0.01, 0.025, s * 0.08, 0.055, 0.025, 0.035, 6, fur, G); D.tube([[0.11, 0.5, s * 0.07], [0.22, 0.48, s * 0.07], [0.33, 0.54, s * 0.055]], [0.042, 0.034, 0.028], 6, fur, G); D.tube([[0.13, 0.7, s * 0.06], [0.11, 0.8, s * 0.075]], [0.032, 0.008], 5, fur, G); D.ball(0.22, 0.69, s * 0.035, 0.012, 0.014, 0.012, 5, 0x14110f, G); }
  D.ball(0.16, 0.66, 0, 0.085, 0.085, 0.08, 9, fur, G); D.tube([[0.2, 0.67, 0], [0.29, 0.71, 0]], [0.055, 0.032], 7, fur, G); for (const [x, y, z, r] of [[0.0, 0.34, 0.08, 0.06], [0.0, 0.34, -0.08, 0.06], [0.05, 0.46, 0.08, 0.055], [0.05, 0.46, -0.08, 0.055], [-0.05, 0.24, 0, 0.07], [0.17, 0.6, 0.05, 0.05], [0.17, 0.6, -0.05, 0.05], [0.24, 0.65, 0, 0.045]]) tuft(x, y, z, r); D.tube([[-0.07, 0.2, 0], [-0.15, 0.27, 0], [-0.14, 0.36, 0]], [0.035, 0.03, 0.012], 6, fur, G); D.ball(0.315, 0.722, 0, 0.024, 0.021, 0.024, 8, 0xe2b84f, G); p.frame(); // the nose is worn bright
}

/** Charles Wicker, sweeping the walk, as his granddaughter remembered him. */
export function wicker(k: Kit) {
  const p = k.at(-2251.4, 1330.8, 0.45), D = p.draw;
  D.cyl(0, 0, -0.2, 0.14, 1.25, 1.2, 18, GRANITE, M.STONE); p.post(0, 0, 0.45, 0, 2);
  p.frame(0, 0.14, 0);
  person(D, { k: 1.08, chest: [0.09, 1.44, 0], look: [0, 0.22], rh: [0.36, 1.12, 0.2], lh: [0.46, 0.84, 0.02], rf: [-0.12, 0, 0.12], lf: [0.26, 0, -0.1] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.5, flare: 1.12, beard: true, hat: (S, a) => { band(S, a[0], a[2], a[1], a[1] + 0.03, 0.18, 0.17, 14, BRONZE, G); S.cyl(a[0], a[2], a[1] + 0.02, a[1] + 0.24, 0.125, 0.13, 12, BRONZE, G); } });
  D.beam([0.32, 1.45, 0.27], [0.72, 0.18, -0.22], 0.04, BRONZE, G); D.tube([[0.7, 0.24, -0.2], [0.82, 0.02, -0.34]], [0.05, [0.17, 0.06]], 9, 0x8a6a3a, M.BOARDS);
  p.frame();
}

/** The print in the sidewalk on Roscoe Street, lying in front of number 1918, and what people leave beside it. */
export const RAT: [number, number] = [-2229, -2590.4];
/** For one night the candles there go out with the others, and the coin is needed elsewhere (landmarks/wedding). */
export const SHRINE = { dark: 0, busy: false, /** Where the player's coin lies, in the world. */ coin: [0, 0, 0] };
export function rat(k: Kit) {
  const p = k.at(RAT[0], RAT[1], 0.3), y = p.under(0, 0), D = p.draw;
  p.board(0.42, 0.308, (c, W, H) => { // a rat with its legs spread, seen from above, pressed into the cement
    c.clearRect(0, 0, W, H);
    const draw = (col: string, s: number, d = 0) => {
      c.save(); c.translate(W * 0.44 + d, H / 2 + d); c.scale(s, s); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round';
      c.beginPath(); c.ellipse(-W * 0.02, 0, W * 0.21, H * 0.215, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.2, 0, W * 0.12, H * 0.145, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(W * 0.25, -H * 0.12); c.quadraticCurveTo(W * 0.36, -H * 0.06, W * 0.375, 0); c.quadraticCurveTo(W * 0.36, H * 0.06, W * 0.25, H * 0.12); c.fill();
      for (const e of [1, -1]) { c.beginPath(); c.arc(W * 0.2, e * H * 0.12, W * 0.035, 0, 7); c.fill(); c.lineWidth = W * 0.06; c.beginPath(); c.moveTo(W * 0.1, e * H * 0.12); c.lineTo(W * 0.15, e * H * 0.3); c.moveTo(-W * 0.12, e * H * 0.12); c.lineTo(-W * 0.18, e * H * 0.31); c.stroke(); c.lineWidth = W * 0.02; for (const f of [-1, 0, 1]) { c.beginPath(); c.moveTo(W * 0.16, e * H * 0.31); c.lineTo(W * (0.17 + f * 0.025), e * H * 0.38); c.moveTo(-W * 0.2, e * H * 0.32); c.lineTo(-W * (0.2 + f * 0.025), e * H * 0.39); c.stroke(); } }
      c.lineWidth = W * 0.034; c.beginPath(); c.moveTo(-W * 0.18, 0); c.bezierCurveTo(-W * 0.3, -H * 0.12, -W * 0.34, H * 0.16, -W * 0.42, 0); c.stroke(); c.restore();
    };
    draw('#efe7d5', 1.05, W * 0.01); draw('#3f392f', 1.01, 0); draw('#847b6c', 0.9, W * 0.016); // the far rim in the light, the wall toward the sun in shadow, a floor darker than the pavement
  }, 0, y + 0.02, 0, { lean: Math.PI / 2, px: 600, cut: true });
  // The coin the player leaves, and what others left: more coins, two candles, a plastic flower.
  const own = new Shape(); own.cyl(0, 0, 0, 0.009, 0.024, 0.024, 12, 0xe2b84f, G); const coin = solid(own), [cx, cy, cz] = p.world(-0.05, y + 0.03, 0.02); coin.position.set(cx - k.x, cy - k.y, cz - k.z); SHRINE.coin = [cx, cy, cz]; k.extra.push(coin); k.each.push(() => { coin.visible = !!k.g.store.data.counts['ext:coin'] && !SHRINE.busy; });
  for (let i = 0; i < 11; i++) { const a = i * 2.1, r = 0.27 + 0.1 * ((i * 3) % 4) / 4; D.cyl(Math.cos(a) * r * 1.25, Math.sin(a) * r, y + 0.005, y + 0.014, 0.021, 0.021, 9, i % 3 ? 0xb9bcbd : 0xb87333, G); }
  const fire = new Shape(); for (const [x, z, h, c] of [[-0.62, -0.36, 0.16, 0xb53a3a], [-0.74, -0.2, 0.11, 0xb53a3a], [-0.86, 0.3, 0.2, 0xe9e2d0], [-0.98, 0.16, 0.2, 0x3a6fb0], [-0.5, -0.56, 0.12, 0xe9e2d0]]) { D.cyl(x, z, y, y + h, 0.037, 0.037, 9, c, G); const [fx, fy, fz] = p.world(x, y + h + 0.03, z); fire.ball(fx - k.x, fy - k.y, fz - k.z, 0.012, 0.024, 0.012, 6, 0xffc45a, M.LAMP); }
  const flames = solid(fire); k.extra.push(flames); k.each.push(() => { flames.visible = SHRINE.dark < 0.5; });
  // Two bunches of flowers in paper, a heart on a stick, a yellow duck, playing cards, somebody's glasses, a note.
  for (const [x, z, t, m] of [[-0.95, -0.2, 0.5, 0], [-0.78, 0.62, -0.4, 3]] as const) { const cx = Math.cos(t), sz = Math.sin(t), q = (u: number, h: number, v: number) => [x + u * cx - v * sz, y + h, z + u * sz + v * cx]; D.quad(q(0, 0.015, 0.05), q(0.42, 0.03, 0.2), q(0.42, 0.13, 0), q(0, 0.05, 0), 0xe8d9b8, M.FABRIC, true); D.quad(q(0, 0.05, 0), q(0.42, 0.13, 0), q(0.42, 0.03, -0.2), q(0, 0.015, -0.05), 0xdccca8, M.FABRIC, true); D.tube([q(-0.14, 0.03, 0), q(0.1, 0.05, 0)], [0.022, 0.03], 6, 0x4f8a43); for (let i = 0; i < 9; i++) { const u = 0.4 + ((i * 0.31) % 1) * 0.12, v = -0.15 + ((i * 0.618) % 1) * 0.3, b = q(u, 0.11 + ((i * 0.43) % 1) * 0.05, v); D.ball(b[0], b[1], b[2], 0.042, 0.036, 0.042, 6, [0xd2334a, 0xe887a8, 0x8f6cc0, 0xf0c23a, 0xf1ede0][(i + m) % 5]); if (i % 2) { const l = q(u - 0.08, 0.1, v * 1.2); D.ball(l[0], l[1], l[2], 0.05, 0.025, 0.05, 5, 0x5f9a4b, M.FOLIAGE); } } }
  { const x = -1.02, z = 0.42; D.beam([x, y, z], [x - 0.05, y + 0.72, z + 0.03], 0.012, 0xe9e4da); for (const s of [1, -1]) D.ball(x - 0.05, y + 0.86, z + 0.03 + s * 0.075, 0.045, 0.1, 0.1, 9, 0xd2263a, G); D.cyl(x - 0.05, z + 0.03, y + 0.69, y + 0.82, 0.01, 0.135, 8, 0xd2263a, G); }
  { const x = -0.5, z = 0.5; D.ball(x, y + 0.06, z, 0.085, 0.06, 0.065, 9, 0xf4c62e, G); D.ball(x + 0.055, y + 0.14, z, 0.05, 0.05, 0.05, 9, 0xf4c62e, G); D.box(x + 0.11, y + 0.135, z, 0.04, 0.014, 0.05, 0xe8792a); for (const s of [1, -1]) D.ball(x + 0.09, y + 0.155, z + s * 0.025, 0.009, 0.009, 0.009, 4, 0x1c1c1c); }
  for (let i = 0; i < 5; i++) { const a = i * 1.7, x = -0.72 + Math.cos(a) * 0.13, z = 0.13 + Math.sin(a) * 0.1, c = Math.cos(a) * 0.045, d = Math.sin(a) * 0.045, h = y + 0.008 + i * 0.002; D.quad([x - c - d, h, z - d + c], [x + c - d, h, z + d + c], [x + c + d, h, z + d - c], [x - c + d, h, z - d - c], [0xf4f0e4, 0xc8453a, 0xf4f0e4, 0x3a6fb0, 0x5fa04b][i]); }
  p.board(0.34, 0.24, (c, W, H) => { box(c, 0, 0, W, H, '#f3ead2'); c.strokeStyle = '#8a7a5c'; c.lineWidth = 3; c.strokeRect(4, 4, W - 8, H - 8); ['A RAT FELL HERE.', 'EXPERTS SAY', 'IT WAS A SQUIRREL.'].forEach((t, i) => write(c, t, W / 2, H * (0.26 + i * 0.25), W * 0.84, H * 0.17, '#3a322a', { weight: 700 })); }, -0.9, y + 0.13, -0.02, { lean: 0.35, px: 420 }); D.box(-0.93, y + 0.1, -0.02, 0.03, 0.2, 0.05, 0x6d5a42);
  // A low iron border along the grass by the curb, as in front of half the houses here.
  { const q = k.at(RAT[0], RAT[1]), E = q.draw, z = 1.12, iron = 0x1f2224; for (let i = 0; i < 8; i++) { const x = -2.3 + i * 0.4, g = q.under(x, z), e = q.under(x + 0.4, z); E.beam([x, g, z], [x, g + 0.42, z], 0.025, iron); if (i === 7) E.beam([x + 0.4, e, z], [x + 0.4, e + 0.42, z], 0.025, iron); E.tube(Array.from({ length: 6 }, (_, j) => { const f = j / 5; return [x + 0.4 * f, g + (e - g) * f + 0.18 + Math.sin(f * Math.PI) * 0.16, z]; }), Array(6).fill(0.009), 4, iron); E.beam([x, g + 0.12, z], [x + 0.4, e + 0.12, z], 0.018, iron); } }
}

