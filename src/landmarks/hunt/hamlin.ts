import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { WEAR } from '../../render/people';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { found, keyShape, Lure, SWEPT, take } from './keys';

/** The two mapped courts side by side: middle, and the slight turn of the street grid. Local x runs across the nets' posts, z along play. */
const AT = { x: -2514.07, z: -1807.77, a: 0.0153 }, APART = 7.32, HX = 17.4;
const LANE = 5.485, SINGLE = 4.115, BASE = 11.885, SERVE = 6.4, POST = LANE + 0.915;
const BLUE = 0x3f79ad, GREEN = 0x5c9272, LINE = 0xf6f4ec, POLE = 0x2d4a3e, YELLOW = 0xd9f03c;
const BASKET = { x: 0.2, z: -1.05 }, BALLS = 30, R = 0.036;
/** Openings in the fence: side, from, to. */
const GATES: [number, number, number][] = [[-1, 5.2, 6.9], [1, 2.6, 4.3]];

/** What is painted at a point of the court surface. */
function paint(x: number, z: number) {
  const u = Math.abs(Math.abs(x) - APART), v = Math.abs(z);
  if (u > LANE || v > BASE) return GREEN;
  if (u > LANE - 0.07 || Math.abs(u - SINGLE) < 0.035 || v > BASE - 0.1 || (u < SINGLE && Math.abs(v - SERVE) < 0.035) || (u < 0.035 && (v < SERVE || v > BASE - 0.28))) return LINE;
  return BLUE;
}

/** A wire basket on legs, about 70 cm tall. */
function basket() {
  const S = new Shape(), w = 0.185, d = 0.15, y0 = 0.42, y1 = 0.7, wire = 0x565d61;
  for (const y of [y0, y0 + 0.09, y0 + 0.18, y1]) { const t = y === y1 ? 0.011 : 0.0055; for (const s of [1, -1]) { S.beam([-w, y, s * d], [w, y, s * d], t, wire); S.beam([s * w, y, -d], [s * w, y, d], t, wire); } }
  for (let i = 0; i <= 6; i++) { const x = -w + (2 * w * i) / 6; for (const s of [1, -1]) S.beam([x, y0, s * d], [x, y1, s * d], 0.005, wire); S.beam([x, y0, -d], [x, y0, d], 0.005, wire); }
  for (let i = 1; i < 5; i++) { const z = -d + (2 * d * i) / 5; for (const s of [1, -1]) S.beam([s * w, y0, z], [s * w, y1, z], 0.005, wire); S.beam([-w, y0, z], [w, y0, z], 0.005, wire); }
  for (const s of [1, -1]) S.tube([[-0.17, 0.0, s * 0.18], [-0.16, 0.05, s * 0.17], [-0.13, y1, s * (d + 0.012)], [-0.1, y1 + 0.05, s * (d + 0.012)], [0.1, y1 + 0.05, s * (d + 0.012)], [0.13, y1, s * (d + 0.012)], [0.16, 0.05, s * 0.17], [0.17, 0.0, s * 0.18]], Array(8).fill(0.008), 6, 0x8f979b, M.GLOSS);
  return S;
}

function racket(S: Shape, x: number, y: number, z: number, a: number) {
  const c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number, h = 0) => [x + u * c + v * s, y + h, z - u * s + v * c];
  S.tube(Array.from({ length: 19 }, (_, i) => p(0.17 + Math.cos(i * 0.349) * 0.165, Math.sin(i * 0.349) * 0.125)), Array(19).fill(0.0095), 6, 0xd5452f, M.GLOSS, false);
  S.tube([p(0.0, 0.03), p(-0.12, 0)], [0.008, 0.009], 6, 0xd5452f, M.GLOSS); S.tube([p(0.0, -0.03), p(-0.12, 0)], [0.008, 0.009], 6, 0xd5452f, M.GLOSS); S.tube([p(-0.12, 0), p(-0.34, 0)], [0.0145, 0.016], 8, 0x26292c);
  for (let i = -4; i <= 4; i++) { const v = i * 0.026, l = 0.16 * Math.sqrt(1 - (v / 0.125) ** 2); S.beam(p(0.17 - l, v), p(0.17 + l, v), 0.002, 0xf2efe4); }
  for (let i = -5; i <= 5; i++) { const u = i * 0.028, l = 0.12 * Math.sqrt(1 - (u / 0.165) ** 2); S.beam(p(0.17 + u, -l), p(0.17 + u, l), 0.002, 0xf2efe4); }
}

export function hamlin(g: Game) {
  const W = g.world;
  /** The courts module lays its own paving and nets on every court of the city. Where it does, mine stay away. */
  const laid = () => [...g.sites.live].some(([id, b]) => id.startsWith('courts:') && !!b.root?.children.some((o) => Math.hypot(o.position.x - AT.x, o.position.z - AT.z) < 12));
  g.sites.add({ id: 'hunt-hamlin', x: AT.x, z: AT.z, r: 170, build() {
    const theirs = laid(), HZ = theirs ? 18.5 : 17;
    const y = W.surface(AT.x, AT.z).y, B = new Builder(AT.x, y, AT.z, AT.a), T = B.thin, D = B.draw;
    const h = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return (theirs ? W.floor(X, Z, y + 2).y : W.surface(X, Z).y + 0.04) - y; };

    if (!theirs) {
    // The surface, cut along every line so nothing lies on top of anything else.
    const xs = [-HX, -HX + 3, 0, HX - 3, HX], zs = [-HZ, -14.4, -9, -3.2, 0, 3.2, 9, 14.4, HZ];
    for (const c of [-APART, APART]) for (const s of [1, -1]) xs.push(c + s * LANE, c + s * (LANE - 0.07), c + s * (SINGLE + 0.035), c + s * (SINGLE - 0.035), c + s * 0.035);
    for (const s of [1, -1]) zs.push(s * BASE, s * (BASE - 0.1), s * (BASE - 0.28), s * (SERVE + 0.035), s * (SERVE - 0.035));
    xs.sort((p, q) => p - q); zs.sort((p, q) => p - q);
    const Y = zs.map((z) => xs.map((x) => h(x, z)));
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < xs.length; i++) {
      const [x0, x1, z0, z1] = [xs[i], xs[i + 1], zs[j], zs[j + 1]];
      D.quad([x0, Y[j + 1][i], z1], [x1, Y[j + 1][i + 1], z1], [x1, Y[j][i + 1], z0], [x0, Y[j][i], z0], paint((x0 + x1) / 2, (z0 + z1) / 2));
    }
    const rim = (ax: number, az: number, bx: number, bz: number) => { for (let i = 0; i < 6; i++) { const p = (k: number) => [ax + ((bx - ax) * k) / 6, az + ((bz - az) * k) / 6], [px, pz] = p(i), [qx, qz] = p(i + 1); D.quad([px, h(px, pz) - 0.2, pz], [qx, h(qx, qz) - 0.2, qz], [qx, h(qx, qz), qz], [px, h(px, pz), pz], 0xb9b6ac); } };
    rim(-HX, HZ, HX, HZ); rim(HX, HZ, HX, -HZ); rim(HX, -HZ, -HX, -HZ); rim(-HX, -HZ, -HX, HZ);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const p = (a: number, b: number) => { const u = -HX + (2 * HX * a) / 6, v = -HZ + (2 * HZ * b) / 6; return B.world(u, h(u, v), v); };
      B.floors.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), 0.1, C.PAVED);
    }

    // Nets.
    for (const c of [-APART, APART]) {
      const n = 8, at = (i: number) => c - POST + (2 * POST * i) / n, top = (x: number) => h(x, 0) + 0.914 + 0.156 * ((x - c) / POST) ** 2;
      for (let i = 0; i < n; i++) {
        const a = at(i), b = at(i + 1);
        T.quad([a, h(a, 0) + 0.02, 0], [b, h(b, 0) + 0.02, 0], [b, top(b) - 0.05, 0], [a, top(a) - 0.05, 0], 0x1d2427, M.CHAINLINK);
        for (const s of [1, -1]) { const q = [[a, top(a) - 0.06, s * 0.012], [b, top(b) - 0.06, s * 0.012], [b, top(b), 0], [a, top(a), 0]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], LINE); }
      }
      D.box(c, h(c, 0) + 0.45, 0, 0.05, 0.9, 0.016, LINE);
      for (const s of [1, -1]) { const x = c + s * (POST + 0.04); D.cyl(x, 0, h(x, 0) - 0.05, h(x, 0) + 1.09, 0.042, 0.042, 10, POLE, M.GLOSS); D.ball(x, h(x, 0) + 1.09, 0, 0.042, 0.03, 0.042, 8, POLE, M.GLOSS, 0, 1); B.post(x, 0, 0.05, -0.3, 1.1); }
      B.fence(c - POST, 0, c + POST, 0, -0.3, 1.0);
    }
    }

    // Chain-link all round, with a way in from the sidewalk and one from the park path.
    const tall = 3, side = (ax: number, az: number, bx: number, bz: number, gates: [number, number][]) => {
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, p = (d: number): [number, number] => [ax + ux * d, az + uz * d];
      const cuts = [0, l]; for (const q of gates) cuts.push(...q);
      const n = Math.round(l / 3.2); for (let i = 1; i < n; i++) { const d = (l * i) / n; if (!gates.some(([f, t]) => d > f - 1 && d < t + 1)) cuts.push(d); }
      cuts.sort((q, r) => q - r);
      cuts.forEach((d, i) => {
        const [x, z] = p(d), e = h(x, z), edge = d === 0 || d === l || gates.some((q) => q.includes(d));
        if (d < l) { D.cyl(x, z, e - 0.1, e + tall, edge ? 0.042 : 0.03, edge ? 0.042 : 0.03, 8, POLE); if (edge) D.ball(x, e + tall, z, 0.05, 0.04, 0.05, 8, POLE, 0, 0, 1); }
        if (i === cuts.length - 1) return;
        const [X, Z] = p(cuts[i + 1]), E = h(X, Z), open = gates.some(([f]) => f === d), lo = open ? 2.2 : 0.06;
        T.quad([x, e + lo, z], [X, E + lo, Z], [X, E + tall, Z], [x, e + tall, z], 0x4b6b5b, M.CHAINLINK);
        for (const k of open ? [lo, tall] : [0.08, 1.5, tall]) D.beam([x, e + k, z], [X, E + k, Z], 0.038, POLE);
        if (!open) B.fence(x, z, X, Z, Math.min(e, E) - 0.3, Math.max(e, E) + tall); else for (const [a, b] of [[x, z], [X, Z]]) B.post(a, b, 0.05, -0.3, tall);
      });
    };
    const X = HX - 0.25, Z = HZ - 0.25, cut = (s: number) => GATES.filter((q) => q[0] === s).map(([, f, t]) => [f + Z, t + Z] as [number, number]);
    side(-X, -Z, X, -Z, []); side(X, Z, -X, Z, []); side(-X, -Z, -X, Z, cut(-1)); side(X, -Z, X, Z, cut(1));
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const e = h(sx * X, sz * Z); D.cyl(sx * X, sz * Z, e - 0.1, e + tall, 0.042, 0.042, 8, POLE); }

    // Bench between the courts, with what a coach leaves on it.
    const bz = 2.35, by = h(0, bz);
    for (const k of [-0.13, 0, 0.13]) D.box(k, by + 0.44, bz, 0.115, 0.035, 1.8, 0xa9794b, M.BOARDS);
    for (const s of [-0.62, 0.62]) { D.box(0, by + 0.4, bz + s, 0.36, 0.045, 0.05, POLE); for (const k of [-0.14, 0.14]) D.box(k, by + 0.19, bz + s, 0.045, 0.4, 0.05, POLE); }
    B.block([[-0.2, bz - 0.9], [0.2, bz - 0.9], [0.2, bz + 0.9], [-0.2, bz + 0.9]], by - 0.2, by + 0.46);
    racket(D, 0.02, by + 0.468, bz - 0.35, 1.45); D.cyl(-0.06, bz + 0.45, by + 0.457, by + 0.64, 0.034, 0.034, 10, 0x4aa5d8, M.GLOSS); D.cyl(-0.06, bz + 0.45, by + 0.64, by + 0.675, 0.02, 0.018, 8, 0xf3f1ea);
    D.box(0.02, by + 0.469, bz + 0.68, 0.24, 0.022, 0.2, 0xf1eee4, M.FABRIC); D.box(0.02, by + 0.481, bz + 0.68, 0.24, 0.006, 0.05, 0xc9382f, M.FABRIC);

    // The basket and its balls. Tipping it over is the only way to see what is at the bottom.
    const had = found(g, 'hamlin'), hop = new THREE.Group(), tilt = new THREE.Group(), gy = h(BASKET.x, BASKET.z), key = solid(keyShape());
    hop.position.set(BASKET.x + 0.17, gy, BASKET.z); tilt.position.set(-0.17, 0, 0); tilt.add(solid(basket())); hop.add(tilt);
    key.position.set(-0.02, 0.655, 0.04); key.rotation.set(0.5, 0.7, -2.1); key.visible = !had; tilt.add(key);
    B.post(BASKET.x, BASKET.z, 0.2, gy - 0.3, gy + 0.75);
    const stand = B.solids.posts[B.solids.posts.length - 1];
    const BS = new Shape(); BS.ball(0, 0, 0, R, R, R, 10, YELLOW);
    const bm = new THREE.InstancedMesh(geometry(BS.done()), SWEPT, BALLS), P3 = new Float32Array(BALLS * 3), V = new Float32Array(BALLS * 3), m4 = new THREE.Matrix4();
    bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false;
    for (let i = 0; i < BALLS; i++) { const k = i % 12, l = Math.floor(i / 12), a = i * 2.4; P3[i * 3] = BASKET.x + ((k % 4) - 1.5) * 0.082 + Math.sin(a) * 0.006; P3[i * 3 + 1] = gy + 0.42 + R + 0.008 + l * 0.062 + (l === 2 ? 0.012 * Math.cos(a) : 0); P3[i * 3 + 2] = BASKET.z + (Math.floor(k / 4) - 1) * 0.084 + Math.cos(a) * 0.006 + (l % 2) * 0.02; }
    const put = (i: number) => { m4.makeTranslation(P3[i * 3], P3[i * 3 + 1], P3[i * 3 + 2]); bm.setMatrixAt(i, m4); };
    for (let i = 0; i < BALLS; i++) put(i);

    const lure = new Lure(g, ...B.world(BASKET.x, gy + 0.7, BASKET.z), 0.28), [wx, , wz] = B.world(BASKET.x, 0, BASKET.z), mid = B.world(BASKET.x + 0.35, gy + 0.3, BASKET.z);
    let t = -1, out = false, pock = 0, ask = 0;
    const roll = (dt: number) => {
      const [px, py, pz] = B.local(g.player.x, g.player.y, g.player.z), pv = Math.hypot(g.player.vx, g.player.vz);
      let moved = false;
      for (let i = 0; i < BALLS; i++) {
        const o = i * 3;
        let x = P3[o], q = P3[o + 1], z = P3[o + 2], vx = V[o], vy = V[o + 1], vz = V[o + 2];
        const fy = h(x, z) + R;
        // A shoe sends it on its way.
        const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
        if (d < 0.36 && Math.abs(q - py) < 0.45 && pv > 0.4 && Math.hypot(vx, vz) < pv) { const s = (pv * 1.25 + 0.6) / (d || 1); vx = dx * s + (Math.random() - 0.5) * 0.7; vz = dz * s + (Math.random() - 0.5) * 0.7; if (pv > 5) vy = 1.4; if (g.garage.walking) audio.tone(250 + Math.random() * 60, 0.05, 0.05, 'triangle'); }
        if (!vx && !vz && !vy && q <= fy + 0.002) continue;
        moved = true;
        vy -= 9.8 * dt; q += vy * dt;
        if (q <= fy) { q = fy; if (vy < -0.9) { if (pock > 0) { pock--; audio.tone(330 + Math.random() * 90, 0.06 * audio.near(...pt(x, z), 30), 0.05, 'triangle'); } vy *= -0.58; } else vy = 0; }
        const v = Math.hypot(vx, vz), slow = vy ? 0 : 0.62 + 0.08 * v, k = v ? Math.max(0, v - slow * dt) / v : 0;
        vx *= k; vz *= k;
        if (Math.hypot(vx, vz) < 0.03 && !vy) vx = vz = 0;
        let nx = x + vx * dt, nz = z + vz * dt;
        // Nets, fence, basket and bench.
        if (z * nz < 0 && Math.abs(Math.abs(nx) - APART) < POST && q < fy + 0.88) { nz = z; vz *= -0.18; vx *= 0.7; }
        if (Math.abs(nx) > X - 0.05) { nx = x; vx *= -0.4; } if (Math.abs(nz) > Z - 0.05) { nz = z; vz *= -0.4; }
        if (Math.abs(nx) < 0.22 && Math.abs(nz - bz) < 0.92 && q < by + 0.4) { nx = x; nz = z; vx *= -0.3; vz *= -0.3; }
        P3[o] = nx; P3[o + 1] = q; P3[o + 2] = nz; V[o] = vx; V[o + 1] = vy; V[o + 2] = vz;
        put(i);
      }
      if (moved) bm.instanceMatrix.needsUpdate = true;
    }, pt = (x: number, z: number): [number, number] => { const [a, , b] = B.world(x, 0, z); return [a, b]; };

    const tip = () => {
      t = 0; pock = 16;
      audio.play('step-metal', 1.4);
      key.visible = false;
      stand.y1 = -1e3; // lying down it stops nobody
      take(g, 'hamlin', ...mid);
    };
    return B.built({ extra: [hop, bm], update(dt, dist) {
      if (!theirs && (ask -= dt) < 0) { ask = 1; if (laid()) { g.sites.drop('hunt-hamlin'); return; } }
      if (dist > 70 || !dt) return;
      if (t >= 0 && t < 1.2) {
        t += dt;
        const k = Math.min(1, t / 0.42), a = t < 0.42 ? k * k : 1 - 0.09 * Math.abs(Math.sin((t - 0.42) * 9)) * Math.max(0, 1 - (t - 0.42) / 0.7);
        hop.rotation.z = -1.68 * a;
        if (t > 0.24 && !out) {
          out = true;
          audio.hiss(900, 0.7, 0.1, 0.5);
          for (let i = 0; i < BALLS; i++) { const f = (i / (BALLS - 1) - 0.5) * 2.3 + (Math.random() - 0.5) * 0.35, v = 1.1 + Math.random() * 3.6; P3[i * 3] += 0.32; P3[i * 3 + 1] -= 0.08; V[i * 3] = Math.cos(f) * v; V[i * 3 + 2] = Math.sin(f) * v; V[i * 3 + 1] = Math.random() * 1.3; }
        }
      }
      if (out && dist < 45) roll(Math.min(dt, 0.05));
      if (t >= 0 || found(g, 'hamlin')) return;
      const P = g.player, d = Math.hypot(P.x - wx, P.z - wz);
      lure.update(dt, d);
      if (d < 2.1 && Math.abs(P.y - y) < 1.5 && g.garage.walking && !g.act) g.prompts.offer({ label: 'Look through the balls', dist: d - 1.5, act: tip }); // before the racket at the net beside it
    } });
  } });

  const [lx, , lz] = new Builder(AT.x, 0, AT.z, AT.a).world(0.5, 0, 4.4);
  g.locals.add({
    id: 'dana', name: 'Dana', job: 'tennis coach', x: lx, z: lz, yaw: 1.9, does: 'juggle', hours: [7, 23], folk: { skin: 0x704327, hair: 0x1f1a19, top: 0x4f6f86, low: 0x2f3338, accent: 0xb9bcb4, wear: WEAR.cap | WEAR.longHair },
    lines: [
      (q) => (found(q, 'hamlin') ? 'You are going to pick those up, right?' : 'That basket has been here all week. It goes clink when I move it. Tennis balls do not clink.'),
      'There is a boxing gym in the field house. My students go there when I bring up their backhand.',
      (q) => (q.stage.conditions.snowCover > 0.25 ? 'Nobody has booked the court today. I have a theory about why.' : q.stage.conditions.rain > 0.1 ? 'Court is wet. So we work on complaining.' : 'Two courts, four students, one backhand between them.'),
      (q) => (found(q, 'hamlin') ? 'It was a key? I would have thrown it out with the flat ones.' : 'Go ahead, look through it. I counted thirty balls and one thing that is not a ball.'),
      'The river is three blocks west. That is where the good serves go.',
    ],
  });
}
