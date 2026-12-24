import * as THREE from 'three';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { builder, half as reach, low, SHIP } from '../beachhouse/plan';
import { toWorld, type Hole, type Kerb, type Patch } from './course';
import { rounds } from './golf';
import { course, cup, felt, flags, tees } from './greens';
import { audio, Boards, cos, type Kit, letters, max, PI, sin, SWEPT, type V3 } from './kit';
import { kerb, type P2 } from './putt';

/** Three lanes on the lower deck of the beach house, on the side away from the lake. The house is shaped like a steamer, and the lanes behave as if
 *  it were one: they roll from side to side. They only count for the stars on the signs. */
const PERIOD = 7, ROLL = 0.055, Z = -11, HW = 0.95, UP = 3.06, B = builder();
/** Slope to the side after t seconds: positive when the right side is up. */
export const swell = (t: number) => ROLL * sin((t / PERIOD) * PI * 2);
const lane = (id: number, name: string, par: number, from: number, long: number, cup_: P2, posts: [number, number, number][], path: P2[]): Hole => {
  const [x, , z] = B.world(from + 0.6, 0, Z), end = long - 0.6, patch: Patch = { nu: Math.round(long / 0.5), nv: 4, at: (u, v) => [-0.6 + long * u, -HW + HW * 2 * v] }, edge: Kerb = { p: [[-0.6, -HW], [end, -HW], [end, HW], [-0.6, HW]], loop: true };
  return { id, name, par, hw: HW, tee: [0, 0], cup: cup_, x, z, a: SHIP.a, h: (u, w, t) => (u > -0.601 && u < end + 0.001 && Math.abs(w) < HW + 0.001 ? w * swell(t) : null), patches: [patch], kerbs: [edge], walls: kerb(edge.p, 0.62, true), discs: posts.map(([u, w, r]) => ({ x: u, z: w, r, e: 0.62 })), path: [[0, 0], ...path, cup_] };
};
export const DECK: Hole[] = [
  lane(21, 'Calm water', 2, -31, 13.5, [12.2, 0.2], [], []),
  lane(22, 'Two bollards', 3, -15.5, 12, [10.8, -0.4], [[4.5, 0.25, 0.17], [7.5, -0.35, 0.17]], [[4.5, -0.4], [7.5, 0.35]]),
  lane(23, 'Captain\'s dinner', 3, -1.5, 14.5, [13.2, 0], [[5, -0.5, 0.2], [8, 0.45, 0.2], [11, -0.3, 0.2]], [[5, 0.25], [8, -0.35], [11, 0.4]]),
];
const NAVY = 0x16365f, WHITE = 0xf7f5ee, RED = 0xc02c22;

export function deckgolf(g: Game, kit: Kit) {
  const R = rounds(g, kit), [mx, , mz] = B.world(-8, 0, Z), MID = { x: mx, z: mz }, SITE = 'deckgolf';
  g.sites.add({ id: SITE, x: mx, z: mz, r: 120, build });
  R.add({ id: 'deck', site: SITE, holes: DECK, x: mx, z: mz, near: 34, leave: 46, take: '', left: 'The putter stays on board.', name: 'Deck golf', counts: false });

  function build(): Built {
    const base = SHIP.y + UP, BB = new Builder(MID.x, 0, MID.z, 0), S = new Shape(), F = new Shape(), L = new Shape(), signs = new Boards(1024, 230), local = (x: number, y: number, z: number): V3 => { const [X, Y, Z_] = B.world(x, y, z); return [X - MID.x, Y, Z_ - MID.z]; }, dir: V3 = [cos(SHIP.a), 0, -sin(SHIP.a)];
    // ---- what rolls: felt, borders, posts, cups. Drawn level, and tilted together about the middle line of the lanes ----
    for (const h of DECK) {
      course.base[h.id] = base; felt(F, BB, { ...h, h: (x, z) => h.h(x, z, 0) }, base, MID, () => 0x2f7f9c); F.at(h.x - MID.x, base, h.z - MID.z, h.a);
      const x1 = h.kerbs[0].p[1][0], t = 0.11, top = 0.12, lo = -0.09;
      for (const s of [-1, 1]) { F.box((x1 - 0.6) / 2, (top + lo) / 2, s * (HW + t / 2), x1 + 0.6 + t * 2, top - lo, t, WHITE, 0, 't'); for (let i = 0, n = Math.round((x1 + 0.6 + t * 2) / 0.44); i < n; i++) { const w = (x1 + 0.6 + t * 2) / n; F.box(-0.6 - t + w * (i + 0.5), top + 0.004, s * (HW + t / 2), w, 0.008, t, i % 2 ? WHITE : RED, 0, 'bfklr'); } }
      for (const x of [-0.6 - t / 2, x1 + t / 2]) F.box(x, (top + lo) / 2, 0, t, top - lo, HW * 2, WHITE, 0, 'b');
      F.box(-0.02, 0.004, 0, 0.42, 0.012, 0.5, NAVY, M.FABRIC, 'b'); cup(F, h);
      // Bollards with a turn of rope, one with a plate of spaghetti for the captain.
      h.discs?.forEach(({ x, z, r }, i) => { F.cyl(x, z, 0, 0.05, r + 0.03, r + 0.03, 18, 0x2b3338); F.cyl(x, z, 0.05, 0.36, r, r * 0.86, 18, 0x2b3338, M.GLOSS); F.cyl(x, z, 0.36, 0.44, r * 1.12, r * 1.05, 18, 0x2b3338, M.GLOSS); for (const y of [0.16, 0.21, 0.26]) F.tube(Array.from({ length: 15 }, (_, k): V3 => [x + cos(k * 0.4488) * (r + 0.012), y, z + sin(k * 0.4488) * (r + 0.012)]), Array(15).fill(0.021), 5, 0xd9c08a, 0, false); if (h.id === 23 && i === 1) { F.cyl(x, z, 0.44, 0.46, 0.14, 0.17, 16, WHITE); F.ball(x, 0.47, z, 0.11, 0.045, 0.11, 10, 0xe8c56a); F.ball(x, 0.51, z, 0.055, 0.03, 0.055, 8, 0xb8372a); } const [X, Z_] = toWorld(h, x, z); BB.post(X - MID.x, Z_ - MID.z, r + 0.02, base - 0.1, base + 0.9); });
    }
    F.at(0, 0, 0);
    // ---- what stands: feet under the lanes, signs, lantern posts, a dial that shows the roll ----
    for (const h of DECK) for (let x = 0.4; x < h.kerbs[0].p[1][0]; x += 2.4) { const [X, Z_] = toWorld(h, x, 0), [lx] = B.local(X, 0, Z_), y = SHIP.y + low(lx); S.at(X - MID.x, y, Z_ - MID.z, h.a); S.box(0, (base - 0.07 - y) / 2, 0, 0.16, max(0.02, base - 0.07 - y), 0.5, 0x6b7378); }
    const posts: V3[] = []; for (const x of [-31.6, -16.4, -2, 13.4]) { const y = low(x), z = Math.max(Z - 1.75, 0.48 - reach(x)), p = local(x, y, z), q = local(x, y + 2.35, z), r = local(x, y + 2.35, z + 0.4); S.at(0, 0, 0); S.beam(p, q, 0.06, NAVY); S.beam(q, r, 0.04, NAVY); S.at(...p, SHIP.a); S.cyl(0, 0, 0, 0.05, 0.12, 0.1, 10, NAVY); S.at(0, 0, 0); posts.push(r); BB.post(p[0], p[2], 0.09, y + SHIP.y, y + SHIP.y + 2.3); }
    const dial = local(-28.4, low(-28.4) + 1.35, Z - 1.85); { S.at(dial[0], dial[1], dial[2], SHIP.a + PI); S.box(-0.03, -0.68, 0, 0.06, 1.36, 0.06, NAVY); S.box(-0.01, 0.02, 0, 0.03, 0.5, 0.78, 0x8a6a48, M.BOARDS); }
    const face = signs.draw(0.7, 0.42, (c, w, h) => { c.fillStyle = '#f7f1dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17252f'; c.lineWidth = 2; const x = w / 2, y = h * 0.08, r = h * 0.8; for (let i = -6; i <= 6; i++) { const a = PI / 2 - i * 0.11; c.beginPath(); c.moveTo(x + cos(a) * r, y + sin(a) * r); c.lineTo(x + cos(a) * r * (i % 3 ? 0.93 : 0.86), y + sin(a) * r * (i % 3 ? 0.93 : 0.86)); c.stroke(); } letters(c, 'PORT', w * 0.14, h * 0.3, w * 0.2, h * 0.13, '#c02c22', 750); letters(c, 'STARBOARD', w * 0.83, h * 0.3, w * 0.3, h * 0.13, '#2f7f4f', 750); });
    signs.put(face, dial[0] + cos(SHIP.a + PI) * 0.012, dial[1] + 0.02, dial[2] - sin(SHIP.a + PI) * 0.012, SHIP.a + PI);
    const note = signs.draw(1.0, 0.5, (c, w, h) => { c.fillStyle = '#16365f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f7f5ee'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12); letters(c, 'DECK GOLF', w / 2, h * 0.24, w * 0.8, h * 0.26, '#f7c81e', 800); letters(c, 'The building does not move.', w / 2, h * 0.55, w * 0.86, h * 0.16, '#f7f5ee', 600); letters(c, 'The ball disagrees.', w / 2, h * 0.78, w * 0.8, h * 0.16, '#f7f5ee', 600); });
    { const p = local(-31.1, low(-31.1) + 1.25, Z + 1.75), a = SHIP.a + PI + 0.65; S.at(p[0], p[1], p[2], a); for (const s of [-0.4, 0.4]) S.box(0, -0.55, s, 0.05, 1.4, 0.05, NAVY); S.box(0, 0, 0, 0.04, 0.54, 1.04, NAVY); signs.put(note, p[0] + cos(a) * 0.025, p[1], p[2] - sin(a) * 0.025, a); BB.post(p[0], p[2], 0.2, p[1] - 1.2, p[1] + 0.4); }
    S.at(0, 0, 0);
    const stars = tees(signs, S, DECK, MID, (x, z) => SHIP.y + low(B.local(x, 0, z)[0]), (h) => R.star(h), { paper: '#f7f5ee', ink: '#16365f', band: '#c02c22', post: 0x8b9195 }, (h) => [1.5, h.hw + 0.55]);
    // Lanterns: they show the roll three times as large as it is.
    L.cyl(0, 0, -0.34, 0, 0.006, 0.006, 4, 0x2b3338); L.cyl(0, 0, -0.4, -0.34, 0.09, 0.03, 8, NAVY); L.cyl(0, 0, -0.62, -0.4, 0.075, 0.075, 8, 0xfff0c8, M.LAMP); L.cyl(0, 0, -0.66, -0.62, 0.085, 0.085, 8, NAVY);

    const roll = new THREE.Group(), body = new THREE.Mesh(geometry(F.done()), SWEPT), still = new THREE.Mesh(geometry(S.done()), SWEPT), sign = signs.mesh(0.35, true), cloth = flags(DECK, MID, RED), lamps = new THREE.InstancedMesh(geometry(L.done()), SWEPT, posts.length + 1);
    body.receiveShadow = still.receiveShadow = still.castShadow = true; roll.add(body, cloth); roll.name = 'deckgolf-roll'; stars(sign); lamps.frustumCulled = cloth.castShadow = false;
    const axis = new THREE.Vector3(...dir), q = new THREE.Quaternion(), p = new THREE.Vector3(0, base, 0), v = new THREE.Vector3(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), half = new THREE.Vector3(0.5, 0.52, 0.5);
    const light: Room = { x: mx, z: mz, a: SHIP.a, hx: 26, hz: 3.6, y0: SHIP.y + 2.6, y1: SHIP.y + 7.5, level: 0, keep: 1, soft: 2, color: 0xffe6b8 };
    return BB.built({
      extra: [roll, still, sign, lamps], rooms: [light],
      update: (dt, dist) => {
        const T = (course.clock[21] = course.clock[22] = course.clock[23] = course.clock[21] + dt), s = swell(T), was = swell(T - dt); light.level = 0.42 * U.uNight.value;
        q.setFromAxisAngle(axis, -Math.atan(s)); roll.quaternion.copy(q); roll.position.copy(p).sub(v.copy(p).applyQuaternion(q));
        q.setFromAxisAngle(axis, s * 3); posts.forEach((o, i) => lamps.setMatrixAt(i, m.compose(v.set(...o), q, one))); 
        // A small one hangs in front of the dial and points.
        lamps.setMatrixAt(posts.length, m.compose(v.set(dial[0] - dir[0] * 0.07, dial[1] + 0.21, dial[2] - dir[2] * 0.07), q.setFromAxisAngle(axis, s * 9), half)); lamps.instanceMatrix.needsUpdate = true;
        // Wood that gives, once each way.
        if (dist < 26 && (s > 0.048) !== (was > 0.048)) audio.play('creak', 0.12 * audio.near(mx, mz, 26));
      },
      dispose: () => { for (const h of DECK) { delete course.base[h.id]; course.star.delete(h.id); course.flag.delete(h.id); } cloth.dispose(); lamps.dispose(); },
    });
  }
}
