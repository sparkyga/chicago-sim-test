import { B } from '../../anim/rig';
import { ANKLE, stand, type Pose } from '../../anim/solve';
import type { Look } from '../../core/save';
import { dice, type C } from '../bottle/pencil';
import { felt, gusBody, headOf, type Kin, type Mien, placed } from './gus';
import { expose, grayMap, moved, sheet, type Solid, type View } from './lens';
import { dressed, type Sitter } from './sitter';
import { develop } from './studio';

/** The regulars, autumn 1936: twenty-three people with hats, and a place in the second row that nobody took. */

export const GW = 960, GH = 600;
const VIEW: View = { at: [7.6, 1.62, 0], to: [0, 1.04, 0], fov: 0.352, lamp: [7.2, 4.4, -2.6], fill: 0.42, reach: 7.6 };
const STEP = 0.47;
/** Row, place in it; the gap is place 4 of the second. */
export const PLACES: { x: number; y: number; z: number; row: number }[] = [
  ...Array.from({ length: 7 }, (_, i) => ({ row: 0, x: 0.75, y: -0.12, z: (i - 3) * STEP * 1.06 + 0.12 - STEP * 0.53 })),
  ...[0, 1, 2, 3, 5, 6, 7].map((i) => ({ row: 1, x: 0, y: 0, z: (i - 4) * STEP + 0.12 })),
  ...Array.from({ length: 9 }, (_, i) => ({ row: 2, x: -0.5, y: 0.4, z: (i - 4) * STEP - 0.1 })),
];
export const GAP = { x: 0, y: 0, z: 0.12 };
const SKINS = [0xe0ac8a, 0xedbb9b, 0xd49a76, 0xe3b08d, 0x8a5a3c, 0xc98f6a], HAIRS = [0x3a2c24, 0x6b5138, 0x8f8a84, 0x241d1a, 0xb08a55], CLOTH = [0x34373e, 0x5a4f46, 0x77736b, 0x2a2e3a, 0x8d8576, 0x4a3a34, 0x9a988f];

/** The front of the house, as far as it shows between the hats. */
function wall(): Solid[] {
  const e = document.createElement('canvas'); e.width = 700; e.height = 380; const c = e.getContext('2d') as C, r = dice(77);
  c.fillStyle = '#6a625c'; c.fillRect(0, 0, 700, 380); for (let y = 0; y < 380; y += 13) { c.fillStyle = `rgba(20,15,12,${0.35 + r() * 0.2})`; c.fillRect(0, y, 700, 2.4); for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,240,220' : '0,0,0'},.06)`; c.fillRect(r() * 700, y + 2, 60 + r() * 120, 11); } }
  for (const x of [70, 470]) { c.fillStyle = '#d8d2c4'; c.fillRect(x - 9, 12, 178, 190); c.fillStyle = '#25272b'; c.fillRect(x, 20, 160, 172); c.fillStyle = 'rgba(210,215,220,.22)'; c.beginPath(); c.moveTo(x, 150); c.lineTo(x + 110, 20); c.lineTo(x + 150, 20); c.lineTo(x, 192); c.fill(); c.fillStyle = '#d8d2c4'; c.fillRect(x + 77, 20, 6, 172); }
  c.fillStyle = '#3a2f29'; c.fillRect(282, 0, 136, 380); c.fillStyle = '#5b4a3e'; c.fillRect(296, 0, 108, 380); c.fillStyle = '#26282b'; c.fillRect(312, 30, 76, 120);
  const g = document.createElement('canvas'); g.width = g.height = 256; const d = g.getContext('2d') as C; d.fillStyle = '#a7a196'; d.fillRect(0, 0, 256, 256); d.strokeStyle = 'rgba(40,36,30,.6)'; d.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { d.beginPath(); d.moveTo(i, 0); d.lineTo(i, 256); d.moveTo(0, i); d.lineTo(256, i); d.stroke(); } for (let i = 0; i < 700; i++) { d.fillStyle = `rgba(30,25,20,${r() * 0.2})`; d.fillRect(r() * 256, r() * 256, 2, 2); }
  return [sheet([-1.0, -0.1, 3.3], [-1.0, -0.1, -3.3], [-1.0, 3.5, -3.3], [-1.0, 3.5, 3.3], grayMap(e), 0x6a625c), { ...sheet([3.5, 0, 3.4], [3.5, 0, -3.4], [-1.0, 0, -3.4], [-1.0, 0, 3.4], grayMap(g), 0xa7a196), flat: true },
    sheet([-0.18, 0, 2.6], [-0.18, 0, -2.6], [-0.18, 0.4, -2.6], [-0.18, 0.4, 2.6], undefined, 0x4a4038), sheet([-0.18, 0.4, 2.6], [-0.18, 0.4, -2.6], [-1, 0.4, -2.6], [-1, 0.4, 2.6], undefined, 0x5a5048)];
}

const sitting = (r: () => number): Pose => ({ hip: [0, 0.6, 0], lean: 0.04 + r() * 0.08, twist: 0, hands: [[0.3, 0.72, 0.12 + r() * 0.05], [0.3, 0.72, -0.12 - r() * 0.05]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.3, -0.3], [1, -0.3, 0.3]], grip: [0.25, 0.25], seat: true, feet: [[0.36, ANKLE + 0.12, 0.1], [0.36, ANKLE + 0.12, -0.1]], toe: [0, 0] });

/** The whole of it, developed onto `c`, which is GW by GH. With a look somebody stands in the gap, and everybody near has an arm around them. */
export function* group(c: CanvasRenderingContext2D, look: Look | null, k = 2): Generator<void> {
  const l: Solid[] = wall(), bodies: Sitter[] = []; yield;
  for (const o of [{ vest: 0x3c4048 }, { vest: CLOTH[1], coat: true, tie: 0x2a2a30 }, { vest: CLOTH[3], coat: true, tie: 0x8c4a40 }, { vest: CLOTH[4], coat: true, tie: 0x33302c }, { vest: CLOTH[2], shirt: 0xd8d6cc, tie: 0x24262c }, { vest: CLOTH[6], coat: true, tie: null }, { vest: CLOTH[0], coat: true, tie: 0x5a5a60 }]) { bodies.push(gusBody(o)); yield; }
  for (const [i, q] of PLACES.entries()) {
    const r = dice(1936 + i * 31), warmth = (r(), r()), gus = q.row === 1 && q.z > GAP.z && q.z < GAP.z + STEP * 1.2, lady = i % 5 === 2, at = gus ? 0 : lady ? 5 : 1 + Math.floor(r() * 6) % 6 + 0, p = q.row ? stand() : sitting(r), near = q.row === 1 ? Math.round((q.z - GAP.z) / STEP) : 0, body = bodies[at];
    const side = Math.sign(GAP.z - q.z), close = look && q.row > 0 && Math.abs(q.z - GAP.z) < STEP * 1.3;
    p.face = (r() - 0.5) * 0.5 + (look && warmth < 0.7 ? Math.max(-0.5, Math.min(0.5, -(GAP.z - q.z) * 0.35)) : 0); p.tilt = (r() - 0.5) * 0.24; p.look = (r() - 0.35) * 0.12; p.twist = (r() - 0.5) * 0.24;
    if (q.row) { p.hands = [[0.06 + r() * 0.05, 0.84, 0.25], [0.06 + r() * 0.05, 0.84, -0.25]]; if (r() < 0.3 && !close) { p.hands = [[0.2, 1.08, -0.08], [0.21, 1.04, 0.08]]; p.palm = [[-1, 0, 0], [-1, 0, 0]]; } }
    if (close) { // an arm around whoever came
      const h = side > 0 || (!side && r() > 0.5) ? 0 : 1, d = GAP.z - q.z, up = GAP.y - q.y;
      if (near) { p.hands[h] = [-0.05, 1.4, d + side * 0.17]; p.palm = [null, null]; p.palm[h] = [0.2, -1, 0]; p.tips = [null, null]; p.tips[h] = [0.3, -0.5, side * 0.8]; p.tilt = side * 0.16; } else { p.hands[h] = [0.42, 1.44 + up, d + (h ? -0.12 : 0.12)]; p.palm = [null, null]; p.palm[h] = [0.1, -1, 0]; p.tips = [null, null]; p.tips[h] = [1, -0.35, 0]; p.lean = 0.12; }
      p.shrug = [[0, 0], [0, 0]]; p.shrug[h] = [0.3, 0.1];
    }
    const glad = look ? 0.75 + warmth * 0.4 : 0.1 + warmth * 0.45, mien: Mien = gus ? { brow: [0.55, 0.55], knit: look ? 0.4 : 0.8, lid: [0.92, 0.92], eyes: [0, 0], squint: look ? 0.8 : 0.1, mouth: [2.5, 0, look ? 1.3 : 0.1] } : { brow: [0.2 + r() * 0.5, 0.2 + r() * 0.5], knit: 0.2 + r() * 0.3, lid: [0.84 + warmth * 0.12, 0.84 + warmth * 0.12], eyes: [0, 0], squint: glad * 0.7, mouth: [2.0 + glad * 0.7, look && warmth > 0.8 ? 0.9 : 0, glad * 1.35 - 0.12], teeth: true };
    const who: Kin = { skin: SKINS[Math.floor(r() * SKINS.length)], hair: HAIRS[Math.floor(r() * HAIRS.length)], k: [0.95 + r() * 0.1, 0.94 + r() * 0.13, 0.9 + r() * 0.16], stache: !lady && r() < 0.3, specs: r() < 0.2, bob: lady, far: true }; if (gus) { who.skin = who.hair = who.k = undefined; who.stache = who.specs = who.bob = false; }
    const parts = body.hold(p), J = body.bone(B.head); yield;
    parts.push(...headOf(mien, false, who).map((s) => placed(s, J)));
    const tip = r() * 0.24, c2 = Math.cos(tip), s2 = Math.sin(tip), K = who.k ?? [1, 1, 1], hat = placed(felt(gus ? 1 : lady ? 0.2 : r(), gus ? 0x77706a : [0x77706a, 0x3a3532, 0xa39a8c, 0x54504e, 0xc2b8a4][Math.floor(r() * 5)], lady ? 0.84 : 1), [c2 * K[0], s2, 0, 0, -s2, c2 * K[1], 0, 0, 0, 0, K[2], 0, 0.02 * s2, 0.012 + (K[1] - 1) * 0.1, 0, 1]);
    parts.push(placed(hat, J));
    for (const s of parts) l.push(moved(s, q.x, q.y, q.z, (r() - 0.5) * 0.06 + q.z * 0.07)); yield;
  }
  yield; if (look) { const y = dressed(look), p = stand(); yield; p.look = -0.02; p.hands = [[0.05, 0.86, 0.24], [0.05, 0.86, -0.24]]; for (const s of y.hold(p)) l.push(moved(s, GAP.x + 0.06, GAP.y, GAP.z, 0.0)); y.dispose(); } yield;
  const plate = yield* expose(GW * k, GH * k, VIEW, l, 0.3);
  yield* develop(c, plate, 36, k, GW, GH, { warm: 1, grain: 0.75 });
  for (const b of bodies) b.dispose();
}
