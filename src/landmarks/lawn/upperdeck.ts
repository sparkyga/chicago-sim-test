import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { Team } from '../wrigley/game/team';
import { frames, Kit as Park, PAINT, shade } from '../wrigley/kit';
import { lightByTowers } from '../wrigley/light';
import { at, BOARD, DIAMOND, diamondY, fence, FIELD, fieldY, fromHome, GATES, inside, out, OX, OZ, PLATFORM, toHome, WALKS } from '../wrigley/plan';
import { bayWidth } from '../wrigley/seats';
import { mild, type Field, type Shot } from './drive';
import { atan2, audio, Boards, cos, D, hypot, type Kit, letters, sin, SWEPT, type V3 } from './kit';
import { Flags, pins } from './pins';

/** Ten balls from the upper deck of the ballpark, over home plate, at five greens laid out on the outfield. The greens and their flags
 *  are there while somebody is up here; batting practice has the grass to itself. */

/** Where the ball lies: near the front of the boards, in line with the plate and the scoreboard. */
const [TX, TZ] = at(PLATFORM.k, 0.5), TEE: V3 = [TX, PLATFORM.y + 0.075, TZ];
/** Metres and degrees from home plate, as a batter would say it, and the colour of the flag. */
const PINS = ([[46, 0, 0xf0c33c], [69, 0, 0xe4002b], [84, -34, 0x3a8fd0], [84, 34, 0xe88a3a], [110, 0, 0xf3efe4]] as const).map(([m, a, color]) => { const [x, z] = fromHome(m * cos(a * D), m * sin(a * D)), d = hypot(x - TX, z - TZ); return { x, z, y: fieldY(x, z), color, d, /** Half as wide as a green, and the part in the middle that is worth ten. */ r: 1.5 + d * 0.047, ten: d * 0.02 }; });
export const UPPER = { tee: TEE, pins: PINS };

export function upperdeck(g: Game, kit: Kit) {
  const W = g.world, P = g.player, HERE = 'upperdeck';
  let flags: Flags | null = null, on = false;
  g.sites.add({ id: HERE, x: TX, z: TZ, r: 95, build });

  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || Math.abs(P.x - TX) > 5 || Math.abs(P.y - PLATFORM.y) > 0.7 || !g.sites.live.has(HERE)) return;
    const d = hypot(P.x - TX, P.z - TZ);
    if (d < 2.2) g.prompts.offer({ label: 'Ten balls at the flags', dist: d, act: play });
  });

  /** Out of the ivy nobody gets a ball back, and what goes over the wall is somebody's. */
  const field = (): Field => ({
    ground: (x, z) => (inside(FIELD, x, z) ? diamondY(x, z) : W.floor(x, z, toHome(x, z)[0] > 60 ? 45 : 19).y),
    wind: [0, 0], touch: board,
    net: (x0, z0, x1, z1, y) => { if (!inside(FIELD, x0, z0) || inside(FIELD, x1, z1)) return false; const [f, r] = toHome(x1, z1), a = atan2(r, f); return y < fieldY(x1, z1) + (Math.abs(a) < 47 * D ? fence(a).h : 1.05); },
  });
  let hit = false;
  /** The scoreboard is not a green, but it is large. */
  function board(s: Shot) {
    const dx = s.x - BOARD.x, dz = s.z - BOARD.z, d = dx * BOARD.nx + dz * BOARD.nz, v = s.vx * BOARD.nx + s.vz * BOARD.nz;
    if (v > 0 || d > 0.1 || d < -1.5 || Math.abs(dx * BOARD.nz - dz * BOARD.nx) > BOARD.half || s.y < BOARD.y0 || s.y > BOARD.y1) return;
    s.vx -= 1.3 * v * BOARD.nx; s.vz -= 1.3 * v * BOARD.nz; s.vx *= 0.7; s.vz *= 0.7; s.spin = 0; hit = true;
    audio.tone(150, 0.3, 0.35, 'triangle', 0.35, 0.002, 90); audio.hiss(900, 1.2, 0.2, 0.09, 0.35, 0.001);
  }
  const odd = (s: Shot) => {
    const [f, r] = toHome(s.x, s.z), a = Math.abs(atan2(r, f)) < 47 * D;
    if (hit) return 'The scoreboard';
    if (s.net) return a ? 'Ground rule double' : '';
    if (!inside(FIELD, s.x, s.z)) return a && f > 60 ? 'A souvenir' : 'In the seats';
    return hypot(s.x - DIAMOND.rubber[0], s.z - DIAMOND.rubber[1]) < 21 ? 'Infield fly' : '';
  };
  const team = () => g.stage.scene.getObjectByName('ballgame')?.userData.team as Team | undefined;
  /** Whoever practises down there goes to the dugout and watches. */
  function aside() { const t = team(); if (!t) return; for (const f of t.field) f.to = null; [t.pitcher, ...t.field.map((f) => f.p)].forEach((p, i) => { p.x = -492.2; p.z = -3137.6 + i * 2.4 + (i % 2) * 0.5; p.y = diamondY(p.x, p.z); p.mode = 'stand'; p.speed = 0; }); }

  function play() {
    on = true; aside();
    pins(g, kit, {
      name: 'Wrigley Field, upper deck', tee: TEE, floor: PLATFORM.y, drop: TEE[1] - 5.9, pins: PINS, flags, field: field(), odd: (s) => { const w = odd(s); hit = false; return w; },
      end: () => { on = false; hit = false; team()?.reset(); },
    });
  }

  function build(): Built {
    const K = new Park(), S = K.draw, { k, half, s0, s1, y } = PLATFORM, w = half / bayWidth(26, 0.6), a = k - w, b = k + w, WOOD = 0xb08a5c, art = new Boards(1024, 200);
    // Boards over four rows of seats, level with the walkway behind them.
    K.sheet(a, b, s0, s1, y, WOOD, M.BOARDS).walk(a, b, s0, s1, y).mass(a, b, s0, s1, 19.9, y - 0.03);
    K.face(a, b, s0, 20.2, y - 0.16, shade(PAINT.steel, 0.92)).face(a, b, s0 - 0.012, y - 0.16, y, PAINT.white).face(a, b, s1, WALKS.upper.y - 0.05, y, WOOD, 0, true);
    for (const [q, right] of [[a, false], [b, true]] as const) K.end(q, s0, s1, 20.2, y, shade(WOOD, 0.72), M.BOARDS, right);
    const p = (q: number, s: number, h = 0) => K.p(q, s, y + h), f = frames(a + 0.012, b - 0.012);
    K.handrail([p(a + 0.012, s1 - 0.1), p(a + 0.012, s0 + 0.07)]).handrail([p(b - 0.012, s0 + 0.07), p(b - 0.012, s1 - 0.1)]);
    // In front only two ropes. Nobody gets over them, or over the rails at the sides, not even with a running jump.
    for (let i = 0; i + 1 < f.length; i++) { for (const h of [0.5, 1.04]) S.beam(p(f[i], s0 + 0.07, h), p(f[i + 1], s0 + 0.07, h), 0.018, PAINT.steel); const [u, , v] = p(f[i], s0 + 0.05), [m, , n] = p(f[i + 1], s0 + 0.05); K.fence(u, v, m, n, y - 0.3, y + 2.6); }
    for (const q of [a, b]) { const [u, , v] = p(q, s0), [m, , n] = p(q, s1 - 0.1); K.fence(u, v, m, n, y - 0.3, y + 2.6); }

    // The tee, in the frame of whoever stands there: x toward the field, z to the right.
    const [ox, oz] = out(k), t = atan2(oz, -ox), here = (x = 0, z = 0) => S.at(TX - OX + x * cos(t) + z * sin(t), y, TZ - OZ - x * sin(t) + z * cos(t), t);
    here(); S.box(-0.15, 0.02, -0.25, 1.5, 0.04, 2.3, 0x2f7a50, M.FABRIC, 'b'); S.box(0, 0.042, 0.02, 0.06, 0.02, 0.5, 0x1f2724, 0, 'b'); S.cyl(0, 0, 0.04, 0.072, 0.008, 0.012, 5, 0xe88a3a);
    here(-0.35, 1.3); S.cyl(0, 0, 0, 0.24, 0.13, 0.16, 8, 0x24478f); S.ball(0, 0.235, 0, 0.145, 0.045, 0.145, 6, 0xe9e9e2, 0, 0, 1); for (const q of [0.6, 3.4]) S.ball(cos(q) * 0.065, 0.268, sin(q) * 0.065, 0.04, 0.04, 0.04, 4, 0xfbfbf6);
    // A bag of clubs that leans on its two legs.
    here(-1.55, -2); S.tube([[0, 0.03, 0], [-0.2, 0.86, 0]], [0.125, 0.14], 10, 0x7a2b2b, M.FABRIC); S.tube([[-0.19, 0.84, 0], [-0.205, 0.9, 0]], [0.146, 0.146], 10, 0xefece2); for (const z of [-0.22, 0.22]) S.beam([-0.14, 0.6, 0], [-0.52, 0.01, z], 0.018, 0x26292b); S.box(0.1, 0.42, 0, 0.1, 0.4, 0.2, 0x8a3535, M.FABRIC);
    for (const [z, h, wood] of [[-0.06, 0.3, 1], [0.05, 0.26, 1], [0, 0.14, 0], [-0.02, 0.2, 0], [0.07, 0.16, 0]] as const) { S.beam([-0.19, 0.84, z], [-0.21 - h * 0.24, 0.88 + h, z * 1.4], 0.012, 0xb9bec2); if (wood) S.ball(-0.24 - h * 0.24, 0.89 + h, z * 1.4, 0.055, 0.035, 0.05, 6, 0x1d2733); else S.box(-0.23 - h * 0.24, 0.89 + h, z * 1.4, 0.07, 0.035, 0.02, 0xb9bec2); }
    // Two boards that say where it is: one up here, one at the main gate.
    const plate = art.draw(0.62, 0.86, (c, u, v) => { c.fillStyle = '#17452f'; c.fillRect(0, 0, u, v); c.strokeStyle = '#efece2'; c.lineWidth = 4; c.strokeRect(7, 7, u - 14, v - 14); letters(c, 'TEN BALLS', u / 2, v * 0.17, u * 0.8, v * 0.17, '#f0c33c', 800); ['Five greens on', 'the outfield. The', 'scoreboard is not', 'one of them.'].forEach((l, i) => letters(c, l, u / 2, v * (0.4 + i * 0.145), u * 0.82, v * 0.1, '#efece2', 650)); });
    const gate = art.draw(0.62, 0.86, (c, u, v) => { c.fillStyle = '#17452f'; c.fillRect(0, 0, u, v); c.strokeStyle = '#efece2'; c.lineWidth = 4; c.strokeRect(7, 7, u - 14, v - 14); letters(c, 'GOLF', u / 2, v * 0.2, u * 0.7, v * 0.24, '#f0c33c', 800); ['Upper deck,', 'behind the plate.', 'Up the ramps, then', 'the stairs.'].forEach((l, i) => letters(c, l, u / 2, v * (0.43 + i * 0.14), u * 0.82, v * 0.1, '#efece2', 650)); });
    const stand = (x: number, h: number, z: number, turn: number, s: typeof plate) => { // a folding board, written on on both sides
      S.at(x, h, z, turn); for (const q of [-1, 1]) { const u = q * 0.235, m = q * 0.03; S.quad([u, 0.03, -0.33 * q], [u, 0.03, 0.33 * q], [m, 0.95, 0.33 * q], [m, 0.95, -0.33 * q], 0x7b5a3a, M.BOARDS, true); }
      const c = cos(turn), n = sin(turn), v = (u: number, e: number, r: number): V3 => [x + u * c + r * n, h + e, z - u * n + r * c];
      for (const q of [-1, 1]) { const at_ = (e: number) => q * (0.235 - 0.205 * ((e - 0.03) / 0.92) + 0.008); art.quad(s, v(at_(0.07), 0.07, 0.31 * q), v(at_(0.07), 0.07, -0.31 * q), v(at_(0.92), 0.92, -0.31 * q), v(at_(0.92), 0.92, 0.31 * q)); }
    };
    { const q: V3 = [TX - OX - 1.5 * cos(t) + 2.15 * sin(t), y, TZ - OZ + 1.5 * sin(t) + 2.15 * cos(t)]; stand(q[0], q[1], q[2], t, plate); }
    { const n = GATES.main, x = n.x + cos(n.yaw) * 2.6 + sin(n.yaw) * 0.4, z = n.z - sin(n.yaw) * 2.6 + cos(n.yaw) * 0.4; stand(x - OX, W.surface(x, z).y, z - OZ, n.yaw - Math.PI / 2 + 0.25, gate); }

    // Five greens of carpet on the grass, swept when it snows.
    const G = new Shape();
    for (const q of PINS) {
      const n = 44, v = (r: number, i: number): V3 => { const e = (i / n) * Math.PI * 2, x = q.x + cos(e) * r, z = q.z + sin(e) * r; return [x - OX, diamondY(x, z) + 0.035, z - OZ]; };
      for (const [r0, r1, c] of [[0, q.ten, 0xc6e08a], [q.ten, q.ten + 0.16, 0xf6f4ec], [q.ten + 0.16, q.r - 0.6, 0x8fc868], [q.r - 0.6, q.r - 0.34, 0xf6f4ec], [q.r - 0.34, q.r, 0x2c6b46]]) for (let i = 0; i < n; i++) G.quad(v(r0, i), v(r0, i + 1), v(r1, i + 1), v(r1, i), c, M.FABRIC);
    }
    const carpet = new THREE.Mesh(geometry(G.done()), SWEPT), blow = new Flags(PINS.map((q) => ({ ...q, y: q.y + 0.045, size: 1.12 })), OX, OZ);
    carpet.receiveShadow = true; carpet.name = 'golf-greens'; flags = blow;
    return lightByTowers(K.built({
      extra: [carpet, blow.mesh, art.mesh(0.35)],
      update: (dt) => { carpet.visible = blow.mesh.visible = on || P.y > 17.5; if (carpet.visible) blow.update(dt, mild(g.stage.conditions.wind)); },
      dispose: () => { carpet.geometry.dispose(); if (flags === blow) flags = null; },
    }));
  }
}
