import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { globe } from './garden';
import { spread } from './houses';
import { box, SANS, warm, write, type Kit, type Place } from './kit';
import { bar, flat, type XZ } from './roofs';

// Theater on the Lake, after photos by day and at night. The laser scan gives the roof: half its area lies above 6.9 m, a twentieth above 9.6 m.
const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, W = M.BOARDS, SH = M.SHINGLE, BRICK = 0x9c6450, CAP = 0xd8d0bc, STEEL = 0x2f3634, TRIM = 0x5b544d, ROOF = 0x7d756a, COPPER = 0x5f8a72, GLASS = 0x34424a;
/** Half length and half width at the eaves, at the walls, and where the steep roof starts; heights over the ground; floor of the veranda. */
const E = { x: 37.9, z: 15.5, y: 4.4 }, WALL = { x: 32.7, z: 11.2 }, UP = { x: 32.9, z: 10.2, y: 5.95 }, TOP = 9.95, F = 0.4;

/** Wall of glass in steel bars between two brick piers, `w` wide: small panes above, tall ones below, some with a double door. */
function bay(D: Shape, z: number, w: number, door: boolean, on: boolean) {
  const h = 3.75, y = F; D.box(-0.02, y + h / 2, z, 0.06, h, w, GLASS, on ? M.WINDOW : M.GLASS, 'k'); const n = 5; for (let i = 0; i <= n; i++) if (!door || i < 2 || i > 3) D.box(0.04, y + h / 2, z - w / 2 + (w * i) / n, 0.08, h, i % n ? 0.06 : 0.1, STEEL, 0, 'ktb'); for (const e of [0.06, 2.35, 2.95, 3.45]) D.box(0.04, y + e, z, 0.08, 0.07, w, STEEL, 0, 'klr');
  if (door) { D.box(0.06, y + 1.17, z, 0.1, 2.34, 1.9, STEEL, 0, 'kb'); for (const s of [1, -1]) { D.box(0.12, y + 1.25, z + s * 0.46, 0.02, 1.9, 0.74, GLASS, M.WINDOW, 'k'); D.box(0.15, y + 1.1, z + s * 0.09, 0.03, 0.5, 0.03, 0xb9bfc0, G); } } else D.box(0.05, y + 0.32, z, 0.06, 0.05, w, STEEL, 0, 'klr');
}
/** Curved bracket from a pier out to the eaves. */
const knee = (D: Shape, z: number, d: number) => { const q = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 2) * (i / 5); return [0.3 + (1 - Math.cos(a)) * d, 2.4 + Math.sin(a) * 1.72, z]; }); for (let i = 0; i < 5; i++) D.beam(q[i], q[i + 1], 0.13, TRIM); D.beam([0.3, 4.16, z], [0.3 + d, 4.16, z], 0.14, TRIM); };

export function onTheLake(k: Kit) {
  const y = k.ground(1598, -820), p = k.at(1605, -788.3, Math.atan2(-61.3, 44.5), y), D = p.draw; // +x runs along the shore to the south, -z looks at the lake
  // Roof: a flat skirt all round, a steeper gable on top of it.
  const P = (x: number, h: number, z: number) => [x, h, z];
  for (const s of [1, -1]) {
    const a = P(-E.x, E.y, s * E.z), b = P(E.x, E.y, s * E.z), c = P(UP.x, UP.y, s * UP.z), d = P(-UP.x, UP.y, s * UP.z); if (s > 0) D.quad(a, b, c, d, ROOF, SH); else D.quad(b, a, d, c, ROOF, SH);
    const e = P(s * E.x, E.y, E.z), f = P(s * E.x, E.y, -E.z), g = P(s * UP.x, UP.y, -UP.z), h = P(s * UP.x, UP.y, UP.z); if (s > 0) D.quad(e, f, g, h, ROOF, SH); else D.quad(f, e, h, g, ROOF, SH);
    const o = 0.9, m = P(-UP.x - o, UP.y - 0.02, s * UP.z), n = P(UP.x + o, UP.y - 0.02, s * UP.z), q = P(UP.x + o, TOP, 0), r = P(-UP.x - o, TOP, 0); D.quad(...((s > 0 ? [m, n, q, r] : [n, m, r, q]) as [number[], number[], number[], number[]]), ROOF, SH, true);
    for (const t of [0.3, 0.63]) D.box(0, UP.y + (TOP - UP.y) * t + 0.03, s * UP.z * (1 - t), UP.x * 2 + 1.7, 0.1, 0.16, 0x655d53, 0, 'b'); // the shingles are laid in three lifts
    for (const u of [-1, 1]) { bar(D, [u * (UP.x + 0.86), UP.y - 0.14, s * (UP.z + 0.12)], [u * (UP.x + 0.86), TOP - 0.12, 0], 0.34, TRIM); bar(D, [u * (UP.x + 0.9), UP.y + 0.1, s * (UP.z + 0.02)], [u * (UP.x + 0.9), TOP + 0.1, 0], 0.12, COPPER, G); }
    D.box(0, E.y - 0.12, s * (E.z + 0.02), E.x * 2 + 0.2, 0.26, 0.14, TRIM); D.box(s * (E.x + 0.02), E.y - 0.12, 0, 0.14, 0.26, E.z * 2 + 0.2, TRIM); for (const u of [1, -1]) bar(D, [s * E.x, E.y + 0.06, u * E.z], [s * UP.x, UP.y + 0.05, u * UP.z], 0.14, COPPER, G);
    // Boards under the eaves.
    D.quad([-E.x, E.y - 0.2, s * WALL.z], [E.x, E.y - 0.2, s * WALL.z], [E.x, E.y - 0.2, s * E.z], [-E.x, E.y - 0.2, s * E.z], 0x5a5048, W, true); D.quad([s * WALL.x, E.y - 0.2, -WALL.z], [s * WALL.x, E.y - 0.2, WALL.z], [s * E.x, E.y - 0.2, WALL.z], [s * E.x, E.y - 0.2, -WALL.z], 0x5a5048, W, true);
  }
  D.box(0, TOP + 0.08, 0, UP.x * 2 + 1.9, 0.16, 0.24, COPPER, G); for (const s of [1, -1]) D.ball(s * (UP.x + 0.95), TOP + 0.26, 0, 0.14, 0.24, 0.14, 7, COPPER, G);
  p.slopes([-UP.x, 0], [UP.x, 0], UP.z, UP.y, TOP); p.slopes([-E.x, 0], [E.x, 0], E.z, E.y, E.y + (E.z * (UP.y - E.y)) / (E.z - UP.z), E.z); p.block([[-WALL.x, -WALL.z], [WALL.x, -WALL.z], [WALL.x, WALL.z], [-WALL.x, WALL.z]], -1, 6);
  // Gables: louvres between dark timbers, cream plaster in the panels round them.
  const gw = UP.z * 2, gh = TOP - UP.y;
  for (const s of [0, Math.PI]) p.board(gw, gh, (c, w, h) => {
    const m = w / gw; c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(0, h); c.lineTo(w, h); c.lineTo(w / 2, 0); c.closePath(); c.clip(); box(c, 0, 0, w, h, '#ece6d0'); const t = '#5b544d', lv = 4.9 * m;
    for (let i = -8; i <= 8; i++) box(c, w / 2 + i * 1.22 * m - 0.07 * m, 0, 0.14 * m, h, t); box(c, 0, h - 0.24 * m, w, 0.24 * m, t); box(c, 0, h - 2.3 * m, w, 0.2 * m, t);
    box(c, w / 2 - lv, h - 2.2 * m, lv * 2, 2.0 * m, '#6a625a'); for (let j = 0; j < 9; j++) box(c, w / 2 - lv, h - 2.1 * m + j * 0.21 * m, lv * 2, 0.1 * m, '#37322d'); for (let i = -4; i <= 4; i++) box(c, w / 2 + i * 1.22 * m - 0.08 * m, h - 2.2 * m, 0.16 * m, 2.0 * m, t); box(c, w / 2 - 0.26 * m, 0, 0.52 * m, h, t);
  }, (s ? -1 : 1) * (UP.x + 0.02), UP.y + gh / 2, 0, { a: s, px: 50, key: 'totlgable', cut: true });

  // Walls: brick piers with glass between them, seen under the eaves from every side.
  const side = (q: Place, l: number, n: number, doors: (i: number) => boolean) => {
    const S = q.draw, u = l / n; S.box(-0.06, F + 4.0, 0, 0.2, 0.5, l, TRIM, 0, 'k'); S.box(0.02, F / 2 - 0.3, 0, 0.12, F + 0.6, l, BRICK, B, 'kb');
    for (let i = 0; i < n; i++) bay(S, l / 2 - u * (i + 0.5), u - 0.95, doors(i), i % 4 !== 2);
    for (let i = 0; i <= n; i++) { const z = l / 2 - u * i; S.box(0.12, F + 1.9, z, 0.5, 4.2, 0.95, BRICK, B, 'kb'); S.box(0.16, F + 0.12, z, 0.62, 0.3, 1.08, CAP, CUT, 'kb'); if (i && i < n) knee(S, z, 3.5); }
  };
  const [ax, , az] = p.world(WALL.x, 0, -WALL.z), [bx, , bz] = p.world(WALL.x, 0, WALL.z), [cx, , cz] = p.world(-WALL.x, 0, -WALL.z), [dx, , dz] = p.world(-WALL.x, 0, WALL.z);
  const south = k.wall(bx, bz, ax, az, y); side(south, WALL.z * 2, 4, (i) => i > 0); south.board(7.4, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#5b544d'); write(c, 'THEATER ON THE LAKE', w / 2, h / 2, w * 0.94, h * 0.76, '#f3e6c4', { font: SANS, weight: 700, lit: true }); }, 0.06, F + 4.0, 0, { px: 90 });
  side(k.wall(ax, az, cx, cz, y), WALL.x * 2, 12, (i) => i % 3 === 1); side(k.wall(cx, cz, dx, dz, y), WALL.z * 2, 4, () => false); side(k.wall(dx, dz, bx, bz, y), WALL.x * 2, 12, (i) => i === 8 || i === 10);
  p.frame();

  // Veranda round the hall, a brick parapet towards the lake with piers and stone caps, a way down to the walk in the middle and near the south end.
  for (const [x0, z0, x1, z1] of [[-37.2, -15.1, 37.2, -WALL.z], [-37.2, WALL.z, 6, 15.1], [24.6, WALL.z, 37.2, 15.1], [-37.2, -WALL.z, -WALL.x, WALL.z], [WALL.x, -WALL.z, 37.2, WALL.z]]) p.floor(x0, z0, x1, z1, F, 0xb9ad9c, CUT, 0.3);
  D.box(0, F / 2 - 0.3, -15.05, 74.6, F + 0.5, 0.16, 0xb5aa98, CUT, 'b'); D.box(-37.15, F / 2 - 0.3, 0, 0.16, F + 0.5, 30.2, 0xb5aa98, CUT, 'b'); D.box(-15, F / 2 - 0.3, 15.05, 44.4, F + 0.5, 0.16, 0xb5aa98, CUT, 'b');
  const low = (x0: number, x1: number, z: number) => { const n = Math.max(1, Math.round((x1 - x0) / 5.5)), u = (x1 - x0) / n; p.box((x0 + x1) / 2, F + 0.4, z, x1 - x0, 1.4, 0.34, BRICK, B, 'b'); D.box((x0 + x1) / 2, F + 1.13, z, x1 - x0, 0.1, 0.46, 0x8d5846, CUT); for (let i = 0; i <= n; i++) { D.box(x0 + u * i, F + 0.45, z, 0.62, 1.5, 0.5, BRICK, B, 'b'); D.box(x0 + u * i, F + 1.25, z, 0.76, 0.14, 0.64, 0x8d5846, CUT); } };
  low(-36.8, -4, -14.85); low(0, 25, -14.85); low(30, 36.9, -14.85); low(-36.8, 5.6, 14.85); for (const [m, w] of [[-2, 3.6], [27.5, 4.4]]) p.stairs(m, Math.min(-0.1, p.under(m, -17)), -16.5, m, F, -15.1, w, 0xc4bbaa, CUT); for (const [m, w] of [[15.3, 18.6]]) p.stairs(m, Math.min(-0.1, p.under(m, 13)), WALL.z + 1.5, m, F, WALL.z + 0.2, w, 0xc4bbaa, CUT);
  for (const x of [-37.4, -19, 0, 19, 37.4]) { D.cyl(x, -15.3, 0, 4.2, 0.06, 0.06, 7, STEEL, G, false); p.post(x, -15.3, 0.08, 0, 4.2); } for (const z of [-7, 0, 7]) D.box(35.6, E.y - 0.24, z, 0.4, 0.06, 0.4, 0xfff1cf, M.LAMP); for (let i = 0; i < 11; i++) D.box(-30 + i * 6, E.y - 0.24, -13.4, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);

  // The wing towards the drive: brick with small windows under a hipped roof.
  const [ox, , oz] = p.local(1582.35, y, -771.35), hw = 9.3, end = Math.abs(oz), wx = ox; const wing = (q: Place, l: number, ent: boolean) => { const S = q.draw; S.box(0, 2.0, 0, 0.12, 4.6, l, BRICK, B, 'kbt'); S.box(0.06, 0.3, 0, 0.16, 0.9, l + 0.1, 0xb5aa98, CUT, 'kb'); for (const z of spread(l, 3)) { if (ent && Math.abs(z) < 1.6) continue; S.box(0.06, 2.3, z, 0.08, 1.5, 1.15, TRIM, 0, 'k'); S.box(0.1, 2.3, z, 0.03, 1.34, 0.98, GLASS, Math.round(z) % 2 ? M.WINDOW : M.GLASS, 'k'); S.box(0.12, 2.3, z, 0.03, 1.34, 0.05, STEEL, 0, 'k'); S.box(0.1, 1.48, z, 0.14, 0.1, 1.3, CAP, 0, 'k'); } if (ent) { S.box(0.08, 1.35, 0, 0.12, 2.7, 2.4, STEEL, 0, 'kb'); for (const e of [1, -1]) S.box(0.15, 1.25, e * 0.55, 0.03, 2.2, 0.9, GLASS, M.WINDOW, 'k'); q.board(1.5, 0.34, (c, w, h) => { box(c, 0, 0, w, h, '#2f3634'); write(c, 'ENTRANCE', w / 2, h / 2, w * 0.86, h * 0.6, '#f3e6c4', { lit: true, weight: 700, font: SANS }); }, 0.15, 2.95, 0, { px: 90 }); } };
  const at = (x: number, z: number) => { const [X, , Z] = p.world(x, 0, z); return [X, Z] as XZ; }, c0 = at(wx - hw + 1.1, end - 1.1), c1 = at(wx + hw - 1.1, end - 1.1), c2 = at(wx + hw - 1.1, WALL.z), c3 = at(wx - hw + 1.1, WALL.z);
  wing(k.wall(c0[0], c0[1], c1[0], c1[1], y), hw * 2 - 2.2, false); wing(k.wall(c1[0], c1[1], c2[0], c2[1], y), end - 1.1 - WALL.z, true); wing(k.wall(c3[0], c3[1], c0[0], c0[1], y), end - 1.1 - WALL.z, false); p.frame(); p.block([[wx - hw + 1.1, WALL.z], [wx + hw - 1.1, WALL.z], [wx + hw - 1.1, end - 1.1], [wx - hw + 1.1, end - 1.1]], -1, 4.4);
  const top = 7.3, hip = end - 6.4, e0 = 4.2; D.quad(P(wx - hw, e0, end), P(wx + hw, e0, end), P(wx, top, hip), P(wx, top, hip), ROOF, SH, true); D.quad(P(wx + hw, e0, end), P(wx + hw, e0, 9), P(wx, top, 5), P(wx, top, hip), ROOF, SH, true); D.quad(P(wx - hw, e0, 9), P(wx - hw, e0, end), P(wx, top, hip), P(wx, top, 5), ROOF, SH, true); p.slopes([wx, end], [wx, 6], hw, e0, top, 6.4); D.box(wx, top + 0.05, (hip + 5) / 2, 0.2, 0.14, hip - 5, COPPER, G); D.box(wx, e0 - 0.1, end, hw * 2 + 0.1, 0.24, 0.14, TRIM); for (const s of [1, -1]) D.box(wx + s * hw, e0 - 0.1, (end + 12) / 2, 0.14, 0.24, end - 12, TRIM);

  // The patio at the south end: a low wall with brick piers under blocks of stone, steps in the corner towards the lake, tables under pale umbrellas.
  const T: XZ[] = [[37.2, 14], [44.6, 14], [48.6, 9.6], [50.2, 4.6], [50.2, -5.2], [48, -10.4], [44, -13.8], [37.2, -13.8]], floorY = F; const w = T.map(([x, z]) => { const [X, , Z] = p.world(x, 0, z); return [X, Z] as [number, number]; }); p.floors.poly(w, y + floorY); flat(D, T, floorY, 0xb8a795, CUT);
  for (let i = 0; i + 1 < T.length; i++) { // stone edge, then piers; open where the steps are
    const [a, b] = [T[i], T[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), open = i === 4; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1])); D.box(-0.14, (floorY - 1.4) / 2, 0, 0.3, floorY + 1.4, l + 0.2, 0xcac3b4, CUT, 'b'); p.frame(); const n = Math.max(1, Math.round(l / 3.4)); for (let j = i ? 1 : 0; j <= n; j++) { const f = j / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; p.box(x, floorY + 0.35, z, 0.72, 1.0, 0.72, BRICK, B, 'b'); D.box(x, floorY + 0.98, z, 0.92, 0.3, 0.92, CAP, CUT); D.box(x, floorY + 1.16, z, 0.7, 0.12, 0.7, CAP); }
    if (!open) p.fence(a[0], a[1], b[0], b[1], -0.5, floorY + 1); for (let j = 0; j < n; j++) if (!open || j !== 1) for (const h of [0.38, 0.72]) D.beam([a[0] + ((b[0] - a[0]) * (j + 0.12)) / n, floorY + h, a[1] + ((b[1] - a[1]) * (j + 0.12)) / n], [a[0] + ((b[0] - a[0]) * (j + 0.88)) / n, floorY + h, a[1] + ((b[1] - a[1]) * (j + 0.88)) / n], 0.04, STEEL, G); else { const f = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; p.stairs(x + 1.7, Math.min(-0.1, p.under(x + 2, z)), z + 0.7, x, floorY, z, 2.3, 0xcac3b4, CUT); }
  }
  p.fence(50.2, 4.6, 49.7, 0.9, -0.5, floorY + 1);
  if (warm()) for (const [i, [x, z]] of ([[41, 9.6], [44.6, 5.6], [40.4, 4.4], [45.4, 0.2], [40.6, -1], [45, -5.4], [40.4, -6.6], [43.4, -10]] as XZ[]).entries()) {
    D.cyl(x, z, F, F + 0.72, 0.05, 0.05, 6, STEEL, 0, false); D.cyl(x, z, F + 0.7, F + 0.75, 0.52, 0.52, 12, 0x2f7f86); p.post(x, z, 0.5, F, F + 0.8); if (i % 4 !== 3) { D.cyl(x, z, F + 0.75, F + 2.5, 0.03, 0.03, 5, 0xc9b48a, 0, false); p.thin.cyl(x, z, F + 2.25, F + 2.75, 1.5, 0.05, 8, 0xf3ecd8, M.FABRIC, false); }
    for (let c = 0; c < 4; c++) { const a = c * 1.571 + i, X = x + Math.cos(a) * 0.92, Z = z + Math.sin(a) * 0.92; D.box(X, F + 0.45, Z, 0.42, 0.05, 0.42, 0x2f8f98); D.box(X + Math.cos(a) * 0.2, F + 0.7, Z + Math.sin(a) * 0.2, Math.abs(Math.sin(a)) * 0.36 + 0.05, 0.5, Math.abs(Math.cos(a)) * 0.36 + 0.05, 0x2f8f98); for (const [m, n] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) D.box(X + m * 0.17, F + 0.22, Z + n * 0.17, 0.03, 0.44, 0.03, 0x24575c, 0, 'tb'); }
  }
  // Racks for bicycles by the walk, and the lamps of the park.
  const r = k.at(1643.2, -775.4, Math.atan2(-61.3, 44.5)), R = r.draw; for (let i = 0; i < 6; i++) { const x = -4 + i * 1.5; R.tube([[x, 0, -0.35], [x, 0.72, -0.35], [x, 0.86, -0.2], [x, 0.86, 0.2], [x, 0.72, 0.35], [x, 0, 0.35]], Array(6).fill(0.03), 6, 0xb4bcbe, G); r.block([[x - 0.05, -0.36], [x + 0.05, -0.36], [x + 0.05, 0.36], [x - 0.05, 0.36]], 0, 0.88); }
  for (const [x, z] of [[1642.4, -752.6], [1634.4, -738.6], [1648, -790], [1623.4, -827]] as XZ[]) globe(k, x, z);
}
