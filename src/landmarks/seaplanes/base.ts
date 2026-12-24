import * as THREE from 'three';
import { DISPLAY, M, paint, panel, sign, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { lamps } from '../../game/seaplane';
import { byId } from '../../game/vehicles';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { JETTY } from './sortie';

/** Middle of the hut and the way its counter faces, south of the gangway and off the path. */
export const HUT = { x: 1727, z: -601 };

/** A striped sock that fills with the wind: its last rings hang down in a calm. */
function sock() {
  const arm = new THREE.Group(), rings: THREE.Object3D[] = [];
  let at: THREE.Object3D = arm;
  for (let i = 0; i < 5; i++) { const S = new Shape(), r = 0.34 - i * 0.045; S.tube([[0, 0, 0], [0.5, 0, 0]], [r, r - 0.045], 12, i % 2 ? 0xf6f3ea : 0xf0691e, M.FABRIC, false); const o = new THREE.Group(); o.add(solid(S, true)); o.position.x = i ? 0.5 : 0.05; at.add(o); rings.push(o); at = o; }
  return { arm, rings };
}

/** Gangway, float, the plane tied up by its tail, the hut with its counter, and the sock. */
export function base(g: Game) {
  const W = g.world;
  W.clearing([[1712, -620], [1742, -620], [1742, -592], [1712, -592]], { cars: false });
  g.sites.add({ id: 'seaplanes', x: JETTY.x, z: JETTY.z, r: 300, build() {
    const y = W.floor(JETTY.x, JETTY.z, W.surface(JETTY.x, JETTY.z).y + 2).y, B = new Builder(JETTY.x, y, JETTY.z, 0), D = B.draw, sea = -y, top = sea + 0.5, x0 = JETTY.gang, x1 = x0 + JETTY.float, extra: THREE.Object3D[] = [], post = (u: number, v: number) => B.column(u, v, sea - 3.4, top + 1.3, 0.14, 0x6f5338, 0, 9);
    // Level over the top of the bank, then down across the stones, just clear of them.
    const from = 6.4, down = (u: number) => 0.06 + ((top - 0.04) * (u - from)) / (x0 + 0.3 - from);
    B.floor(-0.6, -0.9, from + 0.05, 0.9, 0.07, 0xb08a5f, M.BOARDS, 0.12, C.BOARDWALK); B.stairs(from, 0.07, 0, x0 + 0.3, top + 0.02, 0, 1.7, 0x9a7a55, M.BOARDS, C.BOARDWALK);
    // No rail where the lower path crosses.
    for (const s of [0.9, -0.9]) { B.rail(from - 1.6, 0.06, s, from, 0.06, s, 0.95, 0xd9dcdc); B.rail(from, 0.06, s, 10.2, down(10.2), s, 0.95, 0xd9dcdc); B.rail(14.6, down(14.6), s, x0, top, s, 0.95, 0xd9dcdc); B.column(x0 - 2.4, s, sea - 1.5, down(x0 - 2.4), 0.11, 0x6f5338, 0, 8); }
    B.floor(x0, -2.1, x1, 2.1, top, 0xb08a5f, M.BOARDS, 0.16, C.BOARDWALK);
    for (const s of [1.6, -1.6]) D.tube([[x0 + 0.2, top - 0.44, s], [x1 - 0.2, top - 0.44, s]], [0.32, 0.32], 10, 0xc4302b, M.GLOSS);
    for (const s of [2.12, -2.12]) D.box((x0 + x1) / 2, top - 0.1, s, JETTY.float, 0.2, 0.05, 0xe9e4d6);
    D.box(x1 + 0.02, top - 0.1, 0, 0.05, 0.2, 4.24, 0xe9e4d6);
    for (const [u, v] of [[x0 + 0.5, 2.3], [x0 + 0.5, -2.3], [x1 - 0.5, 2.3], [x1 - 0.5, -2.3]]) post(u, v);
    for (const v of [1.2, -1.2]) { D.box(x1 - 0.3, top + 0.09, v, 0.07, 0.05, 0.34, 0x59636a, M.GLOSS); D.box(x1 - 0.3, top + 0.04, v, 0.07, 0.09, 0.1, 0x59636a, M.GLOSS); }
    // Fuel cans, a coil of rope, a bench made of a float that had its day.
    D.box(x0 + 1.1, top + 0.24, -1.55, 0.36, 0.46, 0.2, 0xd31f36, M.GLOSS); D.box(x0 + 1.55, top + 0.24, -1.6, 0.36, 0.46, 0.2, 0xe8b32a, M.GLOSS); B.block([[x0 + 0.9, -1.8], [x0 + 1.75, -1.8], [x0 + 1.75, -1.4], [x0 + 0.9, -1.4]], top, top + 0.5);
    for (let i = 0; i < 3; i++) { const r = 0.24 - i * 0.05, n = 14, p = Array.from({ length: n + 1 }, (_, k) => [x1 - 1.2 + Math.cos((k / n) * 6.283) * r, top + 0.03 + i * 0.045, 1.5 + Math.sin((k / n) * 6.283) * r]); D.tube(p, p.map(() => 0.025), 5, 0xd9cfae, 0, false); }
    // The plane, tail to the float.
    const ride = byId('plane').make(); ride.root.position.set(x1 + 4.35, sea - 0.32, 0); extra.push(ride.root); ride.air!.blur.visible = false;
    for (const s of [1.16, -1.16]) D.beam([x1 - 0.3, top + 0.1, s * 1.03], [x1 + 1.85, sea + 0.28, s], 0.03, 0xd9cfae);
    B.block([[x1 + 0.6, -1.7], [x1 + 7.4, -1.7], [x1 + 7.4, 1.7], [x1 + 0.6, 1.7]], sea - 0.8, sea + 2.4);

    // The hut: boards, a tin roof, a counter under a shutter that is propped open to the path.
    const hx = HUT.x - JETTY.x, hz = HUT.z - JETTY.z, hy = W.surface(HUT.x, HUT.z).y - y, w = 1.9, d = 1.4, h = 2.35, blue = 0x2f6f9c, cream = 0xf1ebdb;
    B.floor(hx - w - 0.1, hz - d - 0.1, hx + w + 0.1, hz + d + 0.1, hy + 0.12, 0x9a8a72, M.BOARDS, 0.4);
    B.wall(hx - w, hz + d, hx + w, hz + d, hy + 0.1, hy + h, 0.12, blue, M.BOARDS); B.wall(hx - w, hz - d, hx - w, hz + d, hy + 0.1, hy + h, 0.12, blue, M.BOARDS); B.wall(hx + w, hz - d, hx + w, hz + d, hy + 0.1, hy + h, 0.12, blue, M.BOARDS);
    B.wall(hx - w, hz - d, hx + w, hz - d, hy + 0.1, hy + h, 0.12, blue, M.BOARDS, [[0.45, 2.7, 0.98, 1.95]]);
    B.block([[hx - w, hz - d], [hx + w, hz - d], [hx + w, hz + d], [hx - w, hz + d]], hy, hy + h);
    D.box(hx - 0.33, hy + 1.06, hz - d - 0.16, 2.5, 0.06, 0.4, cream, M.BOARDS); D.box(hx - 0.33, hy + 1.5, hz - d + 0.5, 2.2, 0.9, 0.05, 0x2a2622);
    { const a = hy + 1.97, q = [[hx - 1.5, a, hz - d - 0.07], [hx + 0.86, a, hz - d - 0.07], [hx + 0.86, a + 0.32, hz - d - 0.98], [hx - 1.5, a + 0.32, hz - d - 0.98]]; D.quad(q[0], q[1], q[2], q[3], cream, M.BOARDS, true); for (const s of [hx - 1.4, hx + 0.76]) D.beam([s, hy + 1.2, hz - d - 0.08], [s, a + 0.27, hz - d - 0.9], 0.03, 0xe9e4d6); }
    for (const s of [1, -1]) { const e = hz + s * (d + 0.32), r = hy + h + 0.62, q = [[hx - w - 0.25, hy + h - 0.02, e], [hx + w + 0.25, hy + h - 0.02, e], [hx + w + 0.25, r, hz], [hx - w - 0.25, r, hz]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], 0xc9ccc8, M.CORRUGATED); const u = q.map(([a, b, c]) => [a, b - 0.05, c]).reverse(); D.quad(u[0], u[1], u[2], u[3], 0x8a8f8c); }
    for (const s of [1, -1]) D.quad(...([[hx + s * w, hy + h, hz + s * d], [hx + s * w, hy + h, hz - s * d], [hx + s * w, hy + h + 0.56, hz], [hx + s * w, hy + h + 0.56, hz]] as [number[], number[], number[], number[]]), blue, M.BOARDS, true);
    const name = sign('SEAPLANES', 2.5, 0.42, '#f7f5ee', '#c4202c', 0.35); name.position.set(hx - 0.33, hy + 2.72, hz - d - 0.31); name.rotation.y = Math.PI / 2; extra.push(name);
    // What there is to do, painted by hand beside the counter.
    const menu = panel(paint(300, 420, (c, a, b) => {
      c.fillStyle = '#24312f'; c.fillRect(0, 0, a, b); c.strokeStyle = '#caa56a'; c.lineWidth = 12; c.strokeRect(6, 6, a - 12, b - 12); c.textAlign = 'center'; c.fillStyle = '#ffdf8f'; c.font = `800 50px ${DISPLAY}`; c.fillText('TODAY', a / 2, 72);
      c.fillStyle = '#f2efe4'; c.font = `600 32px ${DISPLAY}`; ['First flight', 'Down on the star', 'Sixty seconds', 'Races'].forEach((t, i) => c.fillText(t, a / 2, 138 + i * 52)); c.fillStyle = '#9fb8b0'; c.font = `500 25px ${DISPLAY}`; c.fillText('No parachutes.', a / 2, 358); c.fillText('It floats.', a / 2, 388);
    }), 0.62, 0.87, 0.1); menu.position.set(hx + 1.45, hy + 1.5, hz - d - 0.09); menu.rotation.y = Math.PI / 2; extra.push(menu);

    // The sock on its pole, by the gangway.
    const px = -1.6, pz = -3.2, py = W.surface(JETTY.x + px, JETTY.z + pz).y - y, S = sock(), wind = new THREE.Group();
    D.tube([[px, py - 0.2, pz], [px, py + 5.6, pz]], [0.07, 0.045], 9, 0xe6e8e6, M.GLOSS); D.ball(px, py + 5.66, pz, 0.08, 0.08, 0.08, 8, 0xff5340, M.SIGN); B.post(px, pz, 0.12, py - 0.2, py + 2.4); wind.position.set(px, py + 5.35, pz); wind.add(S.arm); extra.push(wind);
    // Bulbs along the rails, on the posts of the float and under the shutter, for whoever comes in after dark.
    const L: [number, number, number][] = [];
    for (const [i, u] of [5, 7.6, 10.2, 14.6, 17, 19.2].entries()) L.push([u, (u < from ? 0.06 : down(u)) + 1.03, i % 2 ? 0.9 : -0.9]);
    for (const [u, v] of [[x0 + 0.5, 2.3], [x0 + 0.5, -2.3], [x1 - 0.5, 2.3], [x1 - 0.5, -2.3]]) L.push([u, top + 1.38, v]);
    for (let i = 0; i < 6; i++) L.push([hx - 1.44 + i * 0.45, hy + 2.22 - 0.05 * Math.sin((i / 5) * Math.PI), hz - d - 0.99]);
    for (const [u, v, w2] of L) D.ball(u, v, w2, 0.05, 0.05, 0.05, 7, 0xffe2a8, M.LAMP);
    extra.push(lamps(L, L.map(() => 0xffb860), L.map(() => 0)));
    // What they light up. Only a few boxes of light fit into the picture, so these are there only in the dark.
    const glow: Room[] = [{ x: HUT.x, z: HUT.z - 3.4, a: 0, hx: 5.2, hz: 5.6, y0: y + hy - 1, y1: y + hy + 5, color: 0xffd79a, level: 0, keep: 1, soft: 2.8 }, { x: JETTY.x + 15.5, z: JETTY.z, a: 0, hx: 16, hz: 5, y0: -1.5, y1: y + 4.5, color: 0xffd79a, level: 0, keep: 1, soft: 2.8 }];
    let t = 0, lit = false;
    const dark = (on: boolean) => { if (on === lit) return; lit = on; if (on) g.rooms.add(...glow); else g.rooms.remove(...glow); };
    return B.built({ extra, dispose: () => dark(false), update(dt, dist) {
      const n = U.uNight.value; dark(n > 0.02 && dist < 200); if (lit) { glow[0].level = 0.42 * n; glow[1].level = 0.34 * n; }
      if (dist > 200) return;
      t += dt;
      const [wx, wz] = g.stage.conditions.wind, v = Math.hypot(wx, wz), droop = Math.max(0, 1 - v / 9);
      S.arm.rotation.y = Math.atan2(-wz, wx) + Math.sin(t * 1.3) * 0.12;
      S.rings.forEach((o, i) => { o.rotation.z = -droop * (i ? 0.34 : 0.5) + Math.sin(t * (3 + v * 0.35) - i * 0.9) * 0.05 * Math.min(1.5, v / 5); });
      // One's own plane is out there: the berth is empty then.
      const cur = g.garage.current; ride.root.visible = !(cur?.flight && Math.hypot(cur.x - JETTY.x, cur.z - JETTY.z) < 500) && !(g.races.on?.course.rides[0] === 'plane');
      ride.root.position.y = sea - 0.32 + Math.sin(t * 1.4) * 0.035; ride.root.rotation.x = Math.sin(t * 1.05) * 0.018; ride.root.rotation.z = Math.sin(t * 1.25 + 1) * 0.012;
    } });
  } });
}
