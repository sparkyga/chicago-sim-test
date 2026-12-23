import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { found, Lure, sweptMesh, take } from './keys';

/** On the sand 10 m from the running path, 200 m short of the beach house. */
export const CHEST = { x: 2007.8, z: 572.9, a: -2.55 };
const SAND = 0xf0ddab, WOOD = [0x8a5a34, 0x7d5030, 0x92633b, 0x845633], IRON = 0x4d4a47, BRASS = 0xc79f45, D = 0.56, W = 0.94, H = 0.4, DIG = 3;

/** The open box: planks, iron bands, handles and what little is in it. Bottom at y = 0, front toward +x. */
function body() {
  const S = new Shape(), t = 0.035, h = H / 3;
  for (let i = 0; i < 3; i++) {
    const y = h * (i + 0.5), k = h - 0.006;
    S.box(D / 2 - t / 2, y, 0, t, k, W, WOOD[i]); S.box(-D / 2 + t / 2, y, 0, t, k, W, WOOD[i + 1]);
    for (const s of [1, -1]) S.box(0, y, s * (W / 2 - t / 2), D - 2 * t, k, t, WOOD[(i + 2) % 4]);
  }
  S.box(0, H / 2, 0, D - 2 * t + 0.004, H - 0.03, W - 2 * t + 0.004, 0x3a2618, 0, 'tb');
  for (const x of [1, -1]) {
    for (const z of [-0.3, 0.3]) { S.box(x * (D / 2 + 0.005), H / 2, z, 0.014, H + 0.004, 0.055, IRON); for (const y of [0.07, 0.2, 0.33]) S.ball(x * (D / 2 + 0.013), y, z, 0.009, 0.011, 0.011, 6, 0x8a857d, M.GLOSS); }
    for (const z of [1, -1]) { S.box(x * (D / 2 + 0.004), H / 2, z * (W / 2 - 0.022), 0.014, H + 0.004, 0.05, IRON); S.box(x * (D / 2 - 0.022), H / 2, z * (W / 2 + 0.004), 0.05, H + 0.004, 0.014, IRON); }
    S.box(x * (D / 2 + 0.003), H - 0.02, 0, 0.016, 0.045, W + 0.016, IRON); S.box(0, H - 0.02, x * (W / 2 + 0.003), D, 0.045, 0.016, IRON);
    // A handle on each end.
    S.box(0, 0.25, x * (W / 2 + 0.008), 0.17, 0.05, 0.016, IRON);
    S.tube(Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI + (i / 8) * Math.PI) * 0.068, 0.245 + Math.sin(Math.PI + (i / 8) * Math.PI) * 0.08, x * (W / 2 + 0.03 + 0.012 * Math.sin((i / 8) * Math.PI))]), Array(9).fill(0.01), 6, 0x6b6762, M.GLOSS);
  }
  S.box(D / 2 + 0.012, H - 0.075, 0, 0.018, 0.14, 0.13, BRASS, M.GLOSS); S.box(D / 2 + 0.022, H - 0.085, 0, 0.004, 0.045, 0.012, 0x17130e); S.ball(D / 2 + 0.021, H - 0.062, 0, 0.004, 0.012, 0.012, 7, 0x17130e);
  S.box(0, 0.222, 0, D - 2 * t, 0.02, W - 2 * t, 0xb9975f, 0, 'bfklr'); S.ball(-0.03, 0.2, -0.09, 0.2, 0.075, 0.28, 12, 0xcdaa6e, 0, 0.3, 1);
  for (const [x, z, y, q] of [[0.15, -0.2, 0.236, 0.2], [0.12, 0.24, 0.236, 1], [0.17, 0.1, 0.236, 2], [-0.12, 0.28, 0.236, 0], [0.09, 0.07, 0.243, 1], [-0.04, -0.06, 0.277, 0]]) { S.cyl(x, z, y, y + 0.007, 0.022, 0.022, 10, 0xd9a531, M.GLOSS); S.cyl(x + 0.012 * q, z + 0.03, y + 0.005, y + 0.012, 0.022, 0.022, 10, 0xc2902a, M.GLOSS); }
  return S;
}

/** Rounded lid, hinged at the origin and reaching D toward +x. */
function lid() {
  const S = new Shape(), n = 9, R = D / 2 + 0.006, top = 0.2, w = W / 2 + 0.006, p = (i: number, k: number) => { const a = Math.PI * (1 - i / n); return [R - 0.006 + Math.cos(a) * (R - k), Math.sin(a) * (top - k) + 0.012]; };
  for (let i = 0; i < n; i++) {
    const [ax, ay] = p(i, 0), [bx, by] = p(i + 1, 0), [cx, cy] = p(i, 0.028), [dx, dy] = p(i + 1, 0.028), c = WOOD[(i * 3) % 4];
    S.quad([ax, ay, w], [bx, by, w], [bx, by, -w], [ax, ay, -w], c); S.quad([dx, dy, w], [cx, cy, w], [cx, cy, -w], [dx, dy, -w], 0x4a3020);
    for (const s of [1, -1]) S.quad([ax, 0.012, s * w], [bx, 0.012, s * w], [bx, by, s * w], [ax, ay, s * w], WOOD[1], 0, true);
    const [ex, ey] = p(i, -0.01), [fx, fy] = p(i + 1, -0.01);
    for (const z of [-0.3, 0.3, 0.445, -0.445]) {
      const h = 0.028; S.quad([ex, ey, z + h], [fx, fy, z + h], [fx, fy, z - h], [ex, ey, z - h], IRON); S.quad([ax, ay, z + h], [bx, by, z + h], [fx, fy, z + h], [ex, ey, z + h], IRON); S.quad([bx, by, z - h], [ax, ay, z - h], [ex, ey, z - h], [fx, fy, z - h], IRON);
      if (i % 2) S.ball((ex + fx) / 2, (ey + fy) / 2, z, 0.011, 0.011, 0.011, 6, 0x8a857d, M.GLOSS);
    }
  }
  S.box(D + 0.004, 0.03, 0, 0.016, 0.05, W + 0.02, IRON); S.box(D + 0.016, 0.0, 0, 0.02, 0.1, 0.07, BRASS, M.GLOSS);
  return S;
}

/** Stuck upright: the blade reaches 16 cm below the origin. */
function shovel() {
  const S = new Shape(), steel = 0x747c82, wood = 0xb98f5c;
  S.tube([[0, 0.16, 0], [0, 0.6, 0], [0, 1.0, 0]], [0.017, 0.0165, 0.0165], 8, wood);
  S.tube([[0, 0.08, 0], [0, 0.26, 0]], [0.022, 0.02], 8, steel, M.GLOSS);
  S.tube([[0, 0.99, 0], [0, 1.03, 0.035], [0, 1.1, 0.055]], [0.013, 0.012, 0.012], 6, 0x2d3236); S.tube([[0, 0.99, 0], [0, 1.03, -0.035], [0, 1.1, -0.055]], [0.013, 0.012, 0.012], 6, 0x2d3236); S.tube([[0, 1.1, 0.062], [0, 1.1, -0.062]], [0.0165, 0.0165], 8, wood);
  const at = (i: number, y: number) => { const z = (i / 3) * 0.115; return [0.035 * (z / 0.115) ** 2 - 0.012, y, z]; };
  for (let i = -3; i < 3; i++) {
    const e = (k: number) => (Math.abs(k) === 3 ? -0.06 : Math.abs(k) === 2 ? -0.12 : -0.16), q = [at(i, 0.12), at(i, e(i)), at(i + 1, e(i + 1)), at(i + 1, 0.12)];
    S.quad(q[0], q[1], q[2], q[3], steel, M.GLOSS, true);
  }
  S.box(0.0, 0.125, 0, 0.05, 0.012, 0.22, steel, M.GLOSS);
  return S;
}

export function beach(g: Game) {
  const { x, z, a } = CHEST;
  g.sites.add({ id: 'hunt-beach', x, z, r: 150, build() {
    const W3 = g.world, y = W3.surface(x, z).y, B = new Builder(x, y, z, a), h = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return W3.surface(X, Z).y - y; };
    let open = found(g, 'beach'), dug = open ? 1 : 0, since = open ? 9 : -1, beat = 0, bend = 0;

    // Sand banked up around the box, and the heap that grows while digging.
    B.draw.ball(-0.05, -0.4, 0.02, 1.85, 0.55, 2.0, 28, SAND, 0, 0.62, 1); B.draw.ball(-0.55, -0.4, 0.35, 1.5, 0.58, 1.45, 24, SAND, 0, 0.6, 1);
    const heap = new THREE.Group(), HS = new Shape(); HS.ball(0, -0.3, 0, 0.95, 0.6, 0.85, 22, 0xead5a1, 0, 0.45, 1); HS.ball(0.3, -0.28, 0.26, 0.85, 0.47, 0.75, 20, 0xead5a1, 0, 0.5, 1); heap.add(solid(HS));
    { const [u, v] = [0.35, -1.2]; heap.position.set(u, h(u, v) - 0.02, v); }

    const box = new THREE.Group(), cap = new THREE.Group();
    box.add(solid(body()), cap); cap.add(solid(lid())); cap.position.set(-D / 2, H - 0.004, 0);
    box.rotation.set(0.1, 0.05, -0.07);

    // Two boards painted red. Whoever put them there keeps them clear of snow.
    const X = new Shape(), cx = 1.5, cz = 1.28;
    for (const [q, l, lift] of [[0.86, 1.86, 0.045], [-0.7, 1.78, 0.078]]) {
      const ux = Math.cos(q), uz = Math.sin(q), e = (k: number, s: number, up: number) => { const u = cx + ux * k - uz * s, v = cz + uz * k + ux * s; return [u, h(cx + ux * k, cz + uz * k) + up, v]; };
      for (let i = 0; i < 4; i++) {
        const k0 = -l / 2 + (l * i) / 4, k1 = k0 + l / 4, w = 0.083, c = [0xc9301f, 0xc12c1c, 0xd03a26, 0xbd2d1e][i];
        X.quad(e(k0, w, lift), e(k1, w, lift), e(k1, -w, lift), e(k0, -w, lift), c); X.quad(e(k0, w, -0.05), e(k1, w, -0.05), e(k1, w, lift), e(k0, w, lift), 0x8e2116); X.quad(e(k1, -w, -0.05), e(k0, -w, -0.05), e(k0, -w, lift), e(k1, -w, lift), 0x8e2116);
      }
      for (const s of [1, -1]) { const k = (s * l) / 2, w = 0.083; X.quad(e(k, s * -w, -0.05), e(k, s * w, -0.05), e(k, s * w, lift), e(k, s * -w, lift), 0xb98a5e, 0, true); for (const o of [0.045, -0.04]) { const n = e(k - s * 0.07, o, lift + 0.002); X.ball(n[0], n[1], n[2], 0.011, 0.005, 0.011, 6, 0x3b3835); } }
    }

    const dig = new THREE.Group(), stuck = new THREE.Vector3(0.72, h(0.72, -0.92) - 0.055, -0.92);
    dig.add(solid(shovel())); dig.position.copy(stuck); dig.rotation.set(-0.13, 0.5, 0.16, 'YXZ');

    B.block([[D / 2 + 0.03, W / 2 + 0.03], [D / 2 + 0.03, -W / 2 - 0.03], [-D / 2 - 0.12, -W / 2 - 0.03], [-D / 2 - 0.12, W / 2 + 0.03]], -0.4, 0.6);
    const lure = new Lure(g, x, y + 0.45, z, 0.5), mouth = B.world(0.05, 0.32, 0);
    const pose = () => {
      const e = dug * dug * (3 - 2 * dug);
      box.position.set(0, -0.2 + 0.13 * e, 0);
      heap.visible = e > 0.02;
      heap.scale.set(0.35 + 0.65 * e, 0.1 + 0.9 * e, 0.35 + 0.65 * e);
      const k = since < 0 ? 0 : Math.min(1, since / 1.15), s = 1 - (1 - k) ** 3;
      cap.rotation.z = 1.86 * s + (k > 0 && k < 1 ? Math.sin(since * 26) * 0.02 * (1 - k) : 0);
    };
    pose();

    return B.built({ extra: [heap, box, sweptMesh(X), dig], update(dt, dist) {
      if (dist > 60 && since > 3) return;
      if (since >= 0) { if (since < 3) { since += dt; pose(); } }
      if (open) { if (bend > 0) { bend = Math.max(0, bend - dt * 3); swing(); } return; }
      lure.update(dt, dist);
      const P = g.player, d = Math.hypot(P.x - x, P.z - z), here = d < 2.5 && Math.abs(P.y - y) < 1.5 && g.garage.walking && !g.act;
      if (here) g.prompts.offer({ label: 'Dig', dist: d, hold: DIG, act: () => {
        if (open) return;
        open = true; dug = 1; since = 0;
        audio.play('creak'); audio.play('mount', 0.8);
        g.fx.burst(mouth[0], mouth[1], mouth[2], 16, 1.5, { color: [0xffd98a, 0xfff2c4, SAND], alpha: 0.7, life: 0.9, size: 0.1, up: 2.2, fall: 4 });
        take(g, 'beach', mouth[0], mouth[1], mouth[2]);
      } });
      // The prompt keeps the time; the sand follows it, and slides back when the player lets go.
      const at = here && g.prompts.current?.label === 'Dig' ? g.prompts.progress : 0;
      if (at > 0) {
        dug = Math.max(dug, at);
        bend = Math.min(1, bend + dt * 6);
        if ((beat -= dt) <= 0) {
          beat = 0.43;
          audio.play('dig');
          const [sx, sy, sz] = B.world(0.75, 0.12, -0.2), snow = g.stage.conditions.snowCover > 0.3;
          g.fx.burst(sx, sy, sz, 14, 2.1, { color: snow ? [0xf2f6fa, 0xe2e9f0, 0xe0c890] : [0xe6cf98, 0xd9bf86, 0xf0ddab], alpha: 0.95, life: 0.75, size: 0.085, up: 3.4, fall: 11 });
        }
      } else if (dug > 0) { dug = Math.max(0, dug - dt * 0.9); bend = Math.max(0, bend - dt * 3); beat = 0; }
      if (at > 0 || dug > 0 || bend > 0) { pose(); swing(); }
    } });

    /** The shovel works beside the chest while the key is held, then goes back to standing in the sand. */
    function swing() {
      const s = bend * bend * (3 - 2 * bend), q = Math.sin((1 - beat / 0.43) * Math.PI) * s;
      dig.position.set(stuck.x + (0.62 - stuck.x) * s, stuck.y + 0.3 * q, stuck.z + (-0.12 - stuck.z) * s);
      dig.rotation.set(-0.13 * (1 - s), 0.5 - 0.35 * s, 0.16 - 0.42 * s - 0.5 * q, 'YXZ');
    }
  } });

  // Someone who has been over all this sand before.
  g.locals.add({
    id: 'gene', name: 'Gene', job: 'beachcomber', x: 1988.6, z: 559.8, yaw: 2.2, folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x6f7f86, low: 0x8a7a5e, accent: 0x5d6b57, wear: WEAR.cap | WEAR.vest },
    lines: [
      (q) => (found(q, 'beach') ? 'So that is what was under the red X. I walked past it for a week.' : 'Eleven bottle caps, one earring. The machine goes wild over there by the red X, but I left my shovel in it and my back went home.'),
      'All this sand was brought in. The city built the beach out into the lake around 1940.',
      (q) => (found(q, 'beach') ? 'An old key, you say? Keys come in threes. Ask anyone who has lost them.' : 'Somebody painted that X. You do not paint an X on a bottle cap.'),
      'In January I have the whole beach to myself. Me and the gulls. They do not share either.',
      'Never found gold. Found a set of teeth once. He was very happy to get them back.',
    ],
  });
  detector(g);
}

/** Gene's metal detector, held low in the left hand, turning with him. */
function detector(g: Game) {
  const l = g.locals.list.find((q) => q.id === 'gene')!;
  g.sites.add({ id: 'hunt-gene', x: l.x, z: l.z, r: 80, build() {
    const S = new Shape(), grey = 0x3a4045, z = -0.25;
    S.tube([[-0.16, 1.06, z], [0.06, 0.87, z], [0.98, 0.1, z]], [0.013, 0.013, 0.011], 7, grey); S.tube([[0.07, 0.86, z], [0.03, 0.97, z]], [0.015, 0.015], 6, 0x1d2023);
    S.box(-0.12, 1.06, z, 0.09, 0.035, 0.09, 0x1d2023); S.box(0.2, 0.79, z, 0.12, 0.07, 0.075, 0xd9a33a); S.box(0.212, 0.829, z, 0.07, 0.006, 0.05, 0x2f4a3c, M.LIT);
    S.tube(Array.from({ length: 17 }, (_, i) => [1.0 + Math.cos(i * 0.3927) * 0.15, 0.065, z + Math.sin(i * 0.3927) * 0.13]), Array(17).fill(0.017), 6, 0x24282b, 0, false); S.tube([[0.87, 0.07, z], [1.13, 0.07, z]], [0.012, 0.012], 5, 0x24282b); S.tube([[1.0, 0.07, z - 0.11], [1.0, 0.07, z + 0.11]], [0.012, 0.012], 5, 0x24282b);
    const m = solid(S), root = new THREE.Group();
    root.add(m);
    return { root, update() { const p = g.locals.figure(l); root.visible = !!p; if (p) { root.position.set(p.x, p.y, p.z); root.rotation.y = p.yaw + Math.PI / 2; } } };
  } });
}
