import * as THREE from 'three';
import { drawn } from '../../anim/gestures';
import { audio } from '../../core/audio';
import { Builder } from '../../game/builder';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { dark, snowy } from '../../game/news';
import type { Trade } from '../../game/trades';
import { U } from '../../render/materials';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import type { HouseReel } from './house';
import { lunch } from './moves';
import { BOARDS, FRONTS, LOT, MIDDLE, TRIPOD } from './plan';
import { crank } from './score';
import { buildSet, sandwich, type Set3 } from './set';
import { review, unpack } from './takes';

export const at = (x: number, z: number) => ({ x: LOT.x + x, z: LOT.z + z });
export const LOT_AT = { x: LOT.x, z: LOT.z };
/** Where one stands to be asked. */
export const HIRE = at(-8.3, 2.3);
/** The stage direction as an angle for a yaw: from x, z of the stage. */
const yaw = (dx: number, dz: number) => Math.atan2(-dx, -dz);

const megaphone = () => { const S = new Shape(); S.tube([[-0.13, -0.075, -0.03], [-0.06, -0.075, -0.03], [0.19, -0.075, -0.03], [0.2, -0.075, -0.03]], [0.022, 0.03, 0.095, 0.1], 16, 0xd9b45a, 0, false); S.tube([[0.2, -0.075, -0.03], [0.19, -0.075, -0.03], [-0.06, -0.075, -0.03]], [0.098, 0.09, 0.028], 16, 0x7a5a22, 0, false); return solid(S, true); };
const clamp = (v: number) => Math.min(1, Math.max(0, v)), bump = (t: number, a: number, b: number, c: number, d: number) => { const e = (u: number) => u * u * (3 - 2 * u); return e(clamp((t - a) / (b - a))) * (1 - e(clamp((t - c) / (d - c)))); };
/** Shouts at an empty street, listens, and is not satisfied. */
const directing: Trade = {
  work: drawn((s, t) => { const u = t % 11, up = bump(u, 0.6, 1.1, 3.6, 4.2) + bump(u, 7, 7.4, 8.6, 9.1), arm = bump(u, 1.6, 2.0, 3.0, 3.5); s.p.lean = 0.02 - 0.05 * up; s.p.look = -0.06 * up; s.p.face = 0.25 * Math.sin(t * 0.5) * (1 - up); s.hand(0, 0.16 + 0.1 * up, 0.92 + 0.6 * up, 0.27 - 0.16 * up).tips(0, 0.4 * up, up * 0.9 - 0.9, -0.2 * up).bend(0, -0.4, -0.7, 0.8); s.p.grip[0] = 0.75; s.hand(1, 0.05 + 0.4 * arm, 0.87 + 0.55 * arm, -0.265 - 0.1 * arm); s.p.grip[1] = 0.25 * (1 - arm); }),
  still: drawn((s) => { s.hand(0, 0.12, 0.94, 0.27).bend(0, -0.4, -0.7, 0.8); s.p.grip[0] = 0.75; }), free: 'left', holds: () => [megaphone(), null],
};
/** Turns the crank whether there is film in it or not. */
const turning: Trade = {
  whole: true, free: 'left',
  work: drawn((s, t) => { const a = -t * Math.PI * 4 * 0.5; s.p.lean = 0.09; s.p.look = 0.04; s.p.twist = 0.04 * Math.sin(a); s.hip(0, 0.895, 0).foot(0, -0.08, 0.075, 0.15, 0, 0.3).foot(1, 0.16, 0.075, -0.13, 0, 0.1); s.hand(0, 0.33 + 0.075 * Math.cos(a), 1.33 + 0.075 * Math.sin(a), 0.24).bar(0, 0, 0, 1).bend(0, -0.3, -0.9, 0.6); s.p.grip[0] = 0.9; s.hand(1, 0.3, 1.18, -0.16).palm(1, 1, 0, 0.3); s.p.grip[1] = 0.4; }),
  live: (g, q, _p, t, dt) => { if (t >= 0 && dt > 0 && Math.floor(t * 8) !== Math.floor((t - dt) * 8)) { const n = audio.near(q.x, q.z, 26); if (n > 0.05 && !g.act) crank(Math.floor(t * 8), 0.45 * n); } },
};
const eating: Trade = { whole: true, work: lunch(), free: 'left', holds: () => { const g = new THREE.Group(), b = sandwich(); b.position.set(0.02, -0.02, -0.03); g.add(b); return [g, null]; } };

/** The lot: house fronts with nothing behind them, somebody who shouts, somebody who turns, and a sign that says what they are short of. */
export function lot(g: Game, hire: () => void) {
  const ring: [number, number][] = [[-3167.2, -3568.9], [-3139.5, -3568.9], [-3139.5, -3543], [-3167.2, -3543]];
  g.world.clearing(ring, { trees: true, furniture: true, cars: true });
  let set: Set3 | null = null, hole: number | null = null;
  /** What the last film has left of the middle house. */
  const mend = () => { if (!set) return; const p = unpack(g.store.data.film), t = p?.takes.find((q) => q.id === 'house'), z = t ? (review(t).reel as HouseReel) : null, h = z && z.fits === false ? z.z : null; if (h !== hole) { hole = h; set.hole(h); } };
  g.sites.add({ id: 'extra-lot', x: LOT.x, z: LOT.z, r: 230, build() {
    const B = new Builder(LOT.x, LOT.y, LOT.z, 0), S = B.draw, low = (x: number, z: number) => g.world.surface(LOT.x + x, LOT.z + z).y - LOT.y, { x0, x1, z0, z1 } = BOARDS;
    set = buildSet(); hole = null; mend(); const mine = set;
    B.floors.quad(B.world(x0, 0, z0), B.world(x1, 0, z0), B.world(x1, 0, z1), B.world(x0, 0, z1), 0.3);
    for (const [z, w, h] of [[-MIDDLE.w / 2 - 2.3, 4.5, 6.1], [0, MIDDLE.w, MIDDLE.h], [MIDDLE.w / 2 + 2.3, 4.5, 6.4]]) B.block([[FRONTS - 0.05, z - w / 2], [FRONTS + 0.12, z - w / 2], [FRONTS + 0.12, z + w / 2], [FRONTS - 0.05, z + w / 2]], -0.3, h);
    // The camera: a box with a crank, on three legs.
    const C = TRIPOD, gy = low(C.x, C.z), t = 1.28; for (const a of [0.5, 2.6, 4.7]) S.beam([C.x + Math.cos(a) * 0.52, gy, C.z + Math.sin(a) * 0.52], [C.x, t, C.z], 0.05, 0xa9793f); S.cyl(C.x, C.z, t - 0.04, t + 0.03, 0.12, 0.12, 12, 0x3a3630);
    S.box(C.x, t + 0.22, C.z, 0.44, 0.38, 0.24, 0x7a4a2a, M.BOARDS); for (const [x, y] of [[-0.16, 0.5], [0.12, 0.54]]) S.wheel(C.x + x, t + y, C.z, 0.15, 0.09, 18, 0x23211f, 0x4a443c); S.tube([[C.x + 0.22, t + 0.24, C.z], [C.x + 0.36, t + 0.24, C.z]], [0.055, 0.07], 14, 0xb98f3c, M.GLOSS); S.box(C.x + 0.38, t + 0.38, C.z, 0.05, 0.02, 0.2, 0x23211f); B.post(C.x, C.z, 0.34, gy, 2);
    // A chair with a name on it that nobody sits on.
    const chair = (x: number, z: number, a: number, word: string) => { const y = low(x, z), c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number, w: number): [number, number, number] => [x + u * c - w * s, y + v, z + u * s + w * c]; for (const w of [-0.26, 0.26]) { S.beam(p(-0.22, 0, w), p(0.24, 0.46, w), 0.035, 0xc49a62); S.beam(p(0.24, 0, w), p(-0.22, 0.46, w), 0.035, 0xc49a62); S.beam(p(-0.22, 0.42, w), p(-0.27, 0.95, w), 0.035, 0xc49a62); S.beam(p(-0.25, 0.66, w), p(0.24, 0.66, w), 0.04, 0xc49a62); } S.quad(p(-0.22, 0.46, -0.26), p(-0.22, 0.46, 0.26), p(0.24, 0.46, 0.26), p(0.24, 0.46, -0.26), 0x2f4a3f, M.FABRIC, true); const b = panel(paint(256, 96, (q, w, h) => { q.fillStyle = '#2f4a3f'; q.fillRect(0, 0, w, h); q.fillStyle = '#f2e7c8'; q.font = `800 58px ${DISPLAY}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(word, w / 2, h * 0.54); }), 0.54, 0.2, 0, true), m = p(-0.268, 0.84, 0); b.position.set(...m); b.rotation.y = Math.PI - a; B.post(x, z, 0.3, y, y + 1); return b; };
    const back = chair(-8.9, -2.9, 0.12, 'DIRECTOR');
    // An arc lamp for the hours in which the sun is not under contract.
    const lx = -6.6, lz = 5.6, ly = low(lx, lz); for (const a of [0.2, 2.3, 4.4]) S.beam([lx + Math.cos(a) * 0.5, ly, lz + Math.sin(a) * 0.5], [lx, ly + 0.9, lz], 0.045, 0x2c2f33); S.tube([[lx, ly + 0.6, lz], [lx, 3.1, lz]], [0.035, 0.03], 8, 0x2c2f33); S.tube([[lx - 0.22, 3.25, lz + 0.12], [lx + 0.16, 3.12, lz - 0.1]], [0.2, 0.25], 14, 0x3a3f45); const L = new Shape(); L.tube([[lx + 0.165, 3.118, lz - 0.103], [lx + 0.17, 3.116, lz - 0.106]], [0.22, 0.22], 14, 0xeaf2ff, M.LIT); const lens = solid(L); lens.castShadow = false; B.post(lx, lz, 0.35, ly, 3);
    // What they are short of, on a board by the sidewalk. Both sides say it.
    const bx = -9.9, bz = 6.3, by = low(bx, bz), face = paint(384, 560, (c, w, h) => { c.fillStyle = '#f6eed8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d1a16'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = (s: string, y: number, px: number, f = "Georgia, 'Times New Roman', serif") => { c.font = `900 ${px}px ${f}`; const m = c.measureText(s).width; if (m > w - 70) c.font = `900 ${(px * (w - 70)) / m}px ${f}`; c.fillText(s, w / 2, y); }; l('EXTRA', 100, 96); l('WANTED', 192, 96); c.fillRect(60, 252, w - 120, 5); l('must be able', 304, 44); l('to fall down', 354, 44); c.fillRect(60, 398, w - 120, 5); l('No lines.', 444, 38); l('Bring own hat.', 494, 38); });
    const a1 = panel(face, 0.72, 1.05), a2 = panel(face, 0.72, 1.05); a1.position.set(bx - 0.24, by + 0.6, bz); a1.rotation.set(0, Math.PI, -0.2, 'YXZ'); a2.position.set(bx + 0.24, by + 0.6, bz); a2.rotation.set(0, 0, 0.2, 'YXZ'); for (const s of [1, -1]) for (const z of [-0.36, 0.36]) S.beam([bx + 0.38 * s, by, bz + z], [bx + 0.1 * s, by + 1.2, bz + z], 0.035, 0x6a4a2c); B.post(bx, bz, 0.42, by, 1.2 + by);
    // The crate somebody has lunch on, and what else is behind the scenery.
    const cx = FRONTS + 1.19, cz = MIDDLE.attic.z - 1.9; S.box(cx, 0.22, cz, 0.5, 0.44, 0.6, 0xb58c56, M.BOARDS); B.block([[cx - 0.1, cz - 0.3], [cx + 0.25, cz - 0.3], [cx + 0.25, cz + 0.3], [cx - 0.1, cz + 0.3]], -0.2, 0.44); for (let i = 0; i < 4; i++) S.box(7.2 + 0.03 * i, low(7.2, 4) + 0.05 + i * 0.06, 4.2 + 0.1 * i, 0.24, 0.05, 4.4, i % 2 ? 0xe0bd84 : 0xd0a86c, M.PLANKS);
    // The stage is lit when the city is dark.
    const room = { x: LOT.x + 0.4, z: LOT.z, a: 0, hx: 8.5, hz: 8.6, y0: LOT.y - 0.6, y1: LOT.y + 9, color: 0xe6efff, level: 0, keep: 1, soft: 3 };
    return B.built({ extra: [mine.root, back, a1, a2, lens], rooms: [room], update: () => { const n = U.uNight.value; room.level = 0.85 * n; lens.visible = n > 0.3; }, dispose: () => { mine.dispose(); if (set === mine) set = null; } });
  } });
  const here = () => g.sites.live.has('extra-lot'), c = at(-8.5, 1.5), l = at(TRIPOD.x - 0.42, TRIPOD.z - 0.24), o = at(FRONTS + 1.15, MIDDLE.attic.z - 1.9);
  g.locals.add({
    id: 'cleo', name: 'Cleo', job: 'director', x: c.x, z: c.z, yaw: yaw(1, -0.15), does: directing, when: here, folk: { skin: 0xd9a27c, hair: 0x2a1c18, top: 0xf0e7d2, low: 0x5a4632, accent: 0x7a2a34, wear: WEAR.vest | WEAR.longHair },
    lines: [
      (q) => (dark(q) ? 'Night for day. Nobody will know.' : snowy(q) ? 'It snows in Africa too, if I say so.' : 'We are making pictures. Mostly of people falling down.'),
      'A lion was hunted on this lot in 1909. The picture was set in Africa. People wrote letters.',
      'I had a star once. They wanted a chair.',
      'The houses are real. From here.',
      'Falling is easy. It is stopping that looks bad.',
    ],
    then: () => hire(),
  }, {
    id: 'lem', name: 'Lem', job: 'camera operator', x: l.x, z: l.z, yaw: yaw(1, 0.04), does: turning, when: here, folk: { skin: 0x704327, hair: 0x1f1a19, top: 0x8c8f95, low: 0x2b2d31, accent: 0x57534b, wear: WEAR.vest | WEAR.cap },
    lines: ['Two turns a second. I hum, that is how I know.', 'If I turn slower, you run faster. That is the whole art.', 'The studio was right across Byron Street, from 1907. Then the sun moved to California and they went after it.', 'There is film in it today. I looked.'],
  }, {
    id: 'otto', name: 'Otto', job: 'carpenter', x: o.x, z: o.z, y: LOT.y, yaw: yaw(-1, 0), mode: 'sit', seat: 0.44, scale: 1.09, does: eating, when: here, folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x8c8f95, low: 0x26282b, accent: 0xe9e4d6, wear: WEAR.apron | WEAR.cap },
    lines: ['Lunch.', 'I built the front. Nobody asked for a back.', 'I have never hit anybody with a plank. I would have noticed.', 'It is only nailed at the bottom. They want it that way.'],
  });
  return { mend, near: () => here() };
}
