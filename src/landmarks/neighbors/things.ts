import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, sign, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { DOING, drift, Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';

/** What the neighbors hold or have beside them. */
const R = 95;

/** Put something into the frame of its owner's figure, +x forward and +z to the right. Hidden while the owner is away. */
function follow(g: Game, l: Local, o: THREE.Object3D) {
  const q = g.locals.figure(l);
  o.visible = !!q;
  if (q) { o.position.set(q.x, q.y, q.z); o.rotation.y = q.yaw + Math.PI / 2; o.scale.setScalar(q.scale); }
  return q;
}
/** A pose that is filled again for whoever needs one. */
const K = new Sketch();
const far = (g: Game, l: Local) => Math.hypot(g.player.x - l.x, g.player.z - l.z);

/** Binoculars: up for a while, down for a while, and down when someone comes close. */
export function glasses(g: Game, l: Local) {
  g.sites.add({ id: l.id, x: l.x, z: l.z, r: R, build() {
    const S = new Shape(), C = 0x25292b, root = new THREE.Group();
    for (const s of [1, -1]) { S.tube([[-0.045, 0, s * 0.036], [0.02, 0, s * 0.038], [0.095, 0, s * 0.043]], [0.021, 0.024, 0.034], 9, C); S.disc(0.098, 0, s * 0.043, 0.027, 9, 0x5a6f8a, M.GLASS); }
    S.box(0.012, 0.006, 0, 0.055, 0.024, 0.045, C);
    const band = new Shape(), m = solid(S);
    for (const s of [1, -1]) band.tube([[0.15, 1.24, s * 0.04], [0.135, 1.33, s * 0.07], [0.04, 1.435, s * 0.085]], [0.007, 0.007, 0.007], 5, 0x3a3128);
    const strap = solid(band);
    root.add(m, strap);
    let t = 6, k = 1, up = true;
    // Both hands around the tubes, elbows out, and quite still.
    const watching = (time: number) => { K.rest(); DOING.stand(K, time, 0.021, 0); const p = K.p; p.face = 0; p.look = -0.05; p.tilt = 0; p.lean = -0.01; p.hip[2] *= 0.4; for (const i of [0, 1] as const) { const s = i ? -1 : 1; K.hand(i, 0.205, 1.525, s * 0.085).bend(i, 0.05, -1, s * 0.75).palm(i, -0.35, 0.35, -s).tips(i, 0.3, 1, -s * 0.35); p.grip[i] = 0.6; } return p; };
    // Down on the strap, one hand still on them.
    const resting = (time: number) => { K.rest(); DOING.stand(K, time, 0.021, 0); const p = K.p; p.look = 0.02; p.face = 0.5 * drift(time * 0.6, 0.3); K.hand(0, 0.19, 1.14, 0.075).bend(0, -0.35, -1, 0.5).palm(0, -0.6, 0, -1).tips(0, 0.35, 0.75, -0.75); p.grip[0] = 0.55; return p; };
    return { root, update(dt) {
      const q = follow(g, l, root);
      if (!q || !dt) return;
      if ((t -= dt) < 0) { up = !up; t = up ? 8 + 6 * Math.random() : 3 + 3 * Math.random(); }
      if (far(g, l) < 5.5) { up = false; t = Math.max(t, 2.5); }
      l.mode = 'stand'; l.pose = up ? watching : resting;
      k += ((up && q.pose === watching ? 1 : 0) - k) * (1 - Math.exp(-9 * dt));
      m.position.set(0.165 + 0.012 * k, 1.21 + 0.38 * k, 0);
      m.rotation.z = -1.35 * (1 - k);
      strap.visible = k < 0.25;
    } };
  } });
}

/** Stone table with a board, two stools, and a game that nobody is winning. */
export function chesstable(g: Game, l: Local) {
  const x = l.x - 0.86, z = l.z;
  g.world.clearing([[x - 1.8, z - 1.6], [x + 1.8, z - 1.6], [x + 1.8, z + 1.6], [x - 1.8, z + 1.6]]);
  g.sites.add({ id: l.id, x, z, r: R + 60, build() {
    const y = g.world.surface(l.x, l.z).y, B = new Builder(x, y, z, 0), D = B.draw, stone = 0xbdb5a5;
    B.box(0, 0.26, 0, 0.34, 0.92, 0.34, 0xaaa292, M.CONCRETE, 'b'); B.box(0, 0.735, 0, 0.84, 0.09, 0.84, stone, M.CONCRETE);
    for (const s of [1, -1]) B.column(s * 0.86, 0, -0.3, 0.45, 0.2, 0xb1a999, M.CONCRETE);
    const u = 0.075, h = 0.805;
    D.box(0, h - 0.0125, 0, u * 8 + 0.05, 0.025, u * 8 + 0.05, 0x5b5348, 0, 'tb');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = (i - 4) * u, b = (j - 4) * u; D.quad([a, h, b + u], [a + u, h, b + u], [a + u, h, b], [a, h, b], (i + j) % 2 ? 0x5b5348 : 0xe9e2d0); }
    const edge = u * 4 + 0.025;
    for (const [a, b, c, d] of [[-edge, -edge, edge, -edge + 0.025], [-edge, edge - 0.025, edge, edge], [-edge, -edge + 0.025, -edge + 0.025, edge - 0.025], [edge - 0.025, -edge + 0.025, edge, edge - 0.025]]) D.quad([a, h, d], [c, h, d], [c, h, b], [a, h, b], 0x5b5348);
    // Column, row, height; black sits with Walt.
    const men: [number, number, number, boolean][] = [[0, 1, 0.045, false], [1, 2, 0.045, false], [0, 4, 0.085, false], [1, 5, 0.045, false], [0, 6, 0.06, false], [2, 3, 0.055, false], [7, 1, 0.06, true], [6, 2, 0.045, true], [7, 4, 0.085, true], [5, 5, 0.045, true], [6, 6, 0.045, true], [4, 4, 0.055, true]];
    for (const [i, j, t, black] of men) { const a = (i - 3.5) * u, b = (j - 3.5) * u, c = black ? 0x2b2622 : 0xf3eee0; D.cyl(a, b, h, h + 0.012, 0.024, 0.022, 9, c, 0, false); D.cyl(a, b, h + 0.012, h + t, 0.018, 0.009, 9, c, 0, false); D.ball(a, h + t + 0.008, b, 0.015, 0.016, 0.015, 7, c); }
    D.cyl(3.5 * u - 5 * u, 2.5 * u, h, h + 0.05, 0.02, 0.018, 9, 0xdfe6e6, M.GLOSS); D.cyl(-1.5 * u, 2.5 * u, h + 0.05, h + 0.066, 0.02, 0.013, 9, 0x9aa3a6, M.GLOSS); // the salt shaker
    return B.built();
  } });
}

/** Sixteen bars of a waltz: chord root and kind for each bar, then notes as [midi, beats]. */
const TUNE: [number, string, [number, number][]][] = [
  [45, 'm', [[76, 1.5], [74, 0.5], [72, 1]]], [45, 'm', [[71, 1], [69, 2]]], [50, 'm', [[77, 1.5], [76, 0.5], [74, 1]]], [50, 'm', [[72, 1], [74, 2]]],
  [52, '', [[76, 1], [75, 1], [76, 1]]], [52, '', [[80, 2], [76, 1]]], [52, '', [[74, 1], [72, 1], [71, 1]]], [45, 'm', [[69, 3]]],
  [48, '', [[79, 2], [76, 1]]], [48, '', [[79, 1], [81, 1], [79, 1]]], [43, '', [[77, 2], [74, 1]]], [43, '', [[77, 1], [79, 1], [77, 1]]],
  [45, 'm', [[76, 1.5], [74, 0.5], [72, 1]]], [52, '', [[74, 1.5], [72, 0.5], [71, 1]]], [52, '', [[69, 1], [71, 1], [68, 1]]], [45, 'm', [[69, 3]]],
];
const BEAT = 0.41, hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

/** An accordion that breathes with the tune, and its open case with some change. */
export function accordion(g: Game, l: Local) {
  g.sites.add({ id: l.id, x: l.x, z: l.z, r: R, build() {
    const y = g.world.surface(l.x, l.z).y, a = l.yaw + Math.PI / 2, B = new Builder(l.x, y, l.z, a), D = B.draw;
    // The case, beside him along the wall.
    const cx = 0.12, cz = 0.92;
    D.box(cx, 0.07, cz, 0.42, 0.12, 0.56, 0x33302d, 0, 't'); D.quad([cx - 0.19, 0.06, cz + 0.26], [cx + 0.19, 0.06, cz + 0.26], [cx + 0.19, 0.06, cz - 0.26], [cx - 0.19, 0.06, cz - 0.26], 0x7a2f35, M.FABRIC);
    for (const [px, pz, w, d] of [[-0.2, 0, 0.02, 0.56], [0.2, 0, 0.02, 0.56], [0, 0.27, 0.42, 0.02], [0, -0.27, 0.42, 0.02]]) D.box(cx + px, 0.125, cz + pz, w, 0.01, d, 0x33302d, 0, 'b');
    D.quad([cx - 0.21, 0.13, cz + 0.28], [cx - 0.21, 0.13, cz - 0.28], [cx - 0.3, 0.52, cz - 0.28], [cx - 0.3, 0.52, cz + 0.28], 0x33302d, 0, true);
    for (let i = 0; i < 9; i++) D.cyl(cx - 0.14 + ((i * 7) % 11) * 0.028, cz - 0.2 + ((i * 5) % 9) * 0.05, 0.06, 0.068, 0.014, 0.014, 7, i % 3 ? 0xb9bcbf : 0xb9803c, M.GLOSS);
    const box = new THREE.Group(), part = (f: (S: Shape) => void) => { const S = new Shape(); f(S); const m = solid(S); box.add(m); return m; };
    const red = 0x8d2b33, pearl = 0xe6e0d2;
    const right = part((S) => {
      S.box(0, 0, 0.055, 0.17, 0.36, 0.11, red, M.GLOSS); S.box(0.02, 0, 0.118, 0.1, 0.34, 0.016, pearl);
      for (let i = 0; i < 14; i++) S.box(0.04, -0.156 + i * 0.024, 0.13, 0.06, 0.012, 0.012, i % 7 === 1 || i % 7 === 3 || i % 7 === 5 ? 0x24272a : 0xf4f1e8);
      for (const s of [1, -1]) S.tube([[-0.09, 0.15, 0.055 - (s < 0 ? 0.24 : 0)], [-0.17, 0.27, 0.0 + s * 0.13 - 0.13 + 0.05], [-0.25, 0.3, s * 0.12 - 0.13 + 0.05]], [0.012, 0.012, 0.012], 5, 0x2b2622);
    });
    const left = part((S) => { S.box(0, 0, -0.045, 0.17, 0.36, 0.09, red, M.GLOSS); for (let i = 0; i < 12; i++) S.ball(-0.03 + (i % 3) * 0.035, -0.13 + Math.floor(i / 3) * 0.085, -0.092, 0.009, 0.009, 0.006, 5, pearl); });
    const bellows = part((S) => { for (let i = 0; i < 9; i++) { const k = i % 2 ? 0.93 : 1; S.box(0, 0, -0.5 + (i + 0.5) / 9, 0.16 * k, 0.35 * k, 1 / 9, i % 2 ? 0x25201e : 0x7a2f35, 0, i ? 'l' : ''); } });
    const root = B.group(box);
    B.post(cx, cz, 0.24, 0, 0.3);
    let bar = 0, wait = 1, open = 0.13, to = 0.13;
    // The hands go along with the bellows, the right one over the keys. He rocks a little with the tune.
    l.pose = (time) => {
      K.rest(); DOING.stand(K, time, 0.021, 0);
      const p = K.p, w = Math.sin((time * Math.PI) / (3 * BEAT)), keys = 0.012 * Math.sin(time * 9.3) * Math.sin(time * 2.1);
      p.hip[2] = 0.028 * w; p.hips[2] = -0.055 * w; p.chest[2] = 0.05 * w; p.tilt = 0.07 * w; p.face = 0.12 * w; p.look = 0.22 + 0.06 * Math.sin(time * 0.7); p.lean = -0.03;
      K.hand(0, 0.285, 1.13 + keys * 2, open / 2 + 0.185).bend(0, -0.35, -1, 0.85).palm(0, -0.25, 0, -1).tips(0, 0.55, 0.45 + keys * 8, -0.7); p.grip[0] = 0.4;
      K.hand(1, 0.235, 1.16, -open / 2 - 0.105).bend(1, -0.4, -1, -0.8).palm(1, 0, 0, 1).tips(1, 1, 0.12, 0.25); p.grip[1] = 0.3;
      return p;
    };
    root.remove(box);
    const both = new THREE.Group();
    both.add(root, box);
    return { root: both, solids: B.solids, update(dt) {
      const q = follow(g, l, box);
      if (!q) return;
      box.translateX(0.27 * q.scale); box.position.y += 1.15 * q.scale; // before his chest
      // Not while he talks, not for an empty street, and with a rest after each round.
      const d = far(g, l), on = q.mode === 'carry' && g.input.active;
      if ((wait -= dt) < 0) {
        wait += 3 * BEAT;
        if (!on || d > 34) { wait = 1.5; bar = 0; to = 0.12; } else if (bar >= TUNE.length) { bar = 0; wait = 11 + 6 * Math.random(); to = 0.12; } else { play(bar); to = bar % 2 ? 0.1 : 0.21; bar++; }
      }
      open += (to - open) * (1 - Math.exp(-1.7 * dt));
      right.position.z = open / 2; left.position.z = -open / 2; bellows.scale.z = open;
    } };
    function play(i: number) {
      const [root, kind, notes] = TUNE[i], v = audio.near(l.x, l.z, 34) * (g.inside ? 0.2 : 1);
      if (v <= 0) return;
      let at = 0.02;
      for (const [m, n] of notes) { const f = hz(m), t = n * BEAT; audio.tone(f, 0.024 * v, t * 1.25, 'triangle', at, 0.03); audio.tone(f * 1.005, 0.007 * v, t * 1.1, 'sawtooth', at, 0.04); at += t; }
      audio.tone(hz(root - (root > 47 ? 12 : 0)), 0.05 * v, BEAT * 1.3, 'triangle', 0.02, 0.02);
      for (const b of [1, 2]) for (const n of [0, kind === 'm' ? 3 : 4, 7]) audio.tone(hz(root + 12 + n), 0.011 * v, BEAT * 0.7, 'triangle', 0.02 + b * BEAT, 0.015);
    }
  } });
}

/** A small dog who was white once, on a leash. */
export function biscuit(g: Game, l: Local) {
  l.pose = (time) => { K.rest(); DOING.stand(K, time, 0.021, 0); K.hand(1, 0.13, 0.93 + 0.008 * Math.sin(time * 1.3), -0.25); K.p.grip[1] = 0.95; return K.p; }; // the leash
  g.sites.add({ id: l.id, x: l.x, z: l.z, r: R, build() {
    const x = l.x - 0.45, z = l.z + 1.15, y = g.world.surface(x, z).y, a = Math.PI - 0.35, B = new Builder(x, y, z, a), D = B.draw, fur = 0xcdb48c, dark = 0xa98f68;
    // Body, legs and collar, 0.36 m at the shoulder.
    D.tube([[-0.2, 0.27, 0], [-0.1, 0.285, 0], [0.06, 0.28, 0], [0.17, 0.31, 0], [0.22, 0.36, 0]], [0.06, 0.098, 0.105, 0.095, 0.062], 9, fur);
    for (const [px, s] of [[0.13, 1], [0.13, -1], [-0.15, 1], [-0.15, -1]]) { D.tube([[px, 0.25, s * 0.062], [px - (px < 0 ? 0.02 : 0), 0.12, s * 0.066], [px + 0.005, 0.02, s * 0.066]], [0.036, 0.024, 0.021], 6, fur); D.ball(px + 0.02, 0.02, s * 0.066, 0.034, 0.02, 0.024, 6, dark); }
    D.tube([[0.195, 0.335, 0], [0.225, 0.365, 0]], [0.072, 0.07], 9, 0xb5342c);
    const head = new Shape(), tail = new Shape();
    head.ball(0.02, 0.04, 0, 0.074, 0.068, 0.066, 9, fur); head.tube([[0.06, 0.03, 0], [0.13, 0.015, 0]], [0.04, 0.028], 7, fur); head.ball(0.14, 0.024, 0, 0.014, 0.012, 0.015, 6, 0x1f1a19);
    for (const s of [1, -1]) { head.ball(0.068, 0.062, s * 0.034, 0.008, 0.009, 0.008, 5, 0x1f1a19); head.tube([[0, 0.092, s * 0.045], [-0.008, 0.075, s * 0.075], [0.004, 0.02, s * 0.085]], [[0.02, 0.012], [0.03, 0.012], [0.014, 0.008]], 6, dark); }
    tail.tube([[0, 0, 0], [-0.05, 0.08, 0], [-0.045, 0.16, 0]], [0.026, 0.024, 0.01], 6, fur);
    const H = solid(head), T = solid(tail), leash = new THREE.Mesh(STRAP, solidMaterial());
    H.position.set(0.24, 0.41, 0); T.position.set(-0.21, 0.31, 0);
    const root = new THREE.Group();
    root.add(B.group(H, T), leash);
    B.post(0, 0, 0.24, 0, 0.45);
    const neck = B.world(0.2, 0.42, 0), from = new THREE.Vector3(), to = new THREE.Vector3(...neck), up = new THREE.Vector3(0, 1, 0);
    let t = 0, turn = 0, nod = 0;
    return { root, solids: B.solids, update(dt) {
      t += dt;
      const P = g.player, d = far(g, l), near = d < 7, q = g.locals.figure(l);
      root.visible = !!q;
      T.rotation.x = Math.sin(t * (near ? 13 : 5)) * (near ? 0.55 : 0.22);
      let k = near ? Math.atan2(P.x - x, P.z - z) - Math.PI / 2 - a : Math.sin(t * 0.31) * 0.7;
      k = ((k + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const f = 1 - Math.exp(-4 * dt);
      turn += (Math.max(-1.1, Math.min(1.1, k)) - turn) * f; nod += ((near ? 0.32 : 0.02) - nod) * f;
      H.rotation.set(0, turn, nod, 'YXZ');
      if (!q) return;
      g.locals.hand(l, 1, from);
      leash.position.addVectors(from, to).multiplyScalar(0.5);
      leash.scale.set(1, from.distanceTo(to), 1);
      leash.quaternion.setFromUnitVectors(up, from.sub(to).normalize());
    } };
  } });
}
const STRAP = new THREE.CylinderGeometry(0.008, 0.008, 1, 5);
let red: THREE.MeshLambertMaterial | null = null;
const solidMaterial = () => (red ??= new THREE.MeshLambertMaterial({ color: 0x9c3630 }));

/** A cart of books at a dollar each. */
export function bookcart(g: Game, l: Local) {
  // Beside her along the shop window, one and a half metres up the street.
  const a = l.yaw + Math.PI / 2, x = l.x - Math.sin(a) * 1.45, z = l.z - Math.cos(a) * 1.45;
  g.sites.add({ id: l.id, x, z, r: R, build() {
    const y = g.world.surface(x, z).y, B = new Builder(x, y, z, a), D = B.draw, wood = 0x8a6a45, W = 1.2;
    B.block([[-0.27, -W / 2], [0.27, -W / 2], [0.27, W / 2], [-0.27, W / 2]], 0, 1.15);
    for (const s of [1, -1]) { D.box(0, 0.62, s * (W / 2 - 0.02), 0.5, 0.94, 0.04, wood, M.BOARDS); for (const f of [1, -1]) D.wheel(f * 0.19, 0.08, s * (W / 2 - 0.09), 0.08, 0.03, 10, 0x24272a, 0x9aa3a6); }
    D.box(-0.235, 0.62, 0, 0.03, 0.9, W - 0.08, 0x76583a, M.BOARDS);
    const C = [0x7d3a34, 0x3d5a80, 0x4b6f63, 0xb99d6f, 0x55606a, 0xe0d8c4, 0x5b3a2e, 0x8c98a4, 0xa8713a, 0x34424e, 0x86794f, 0x6d4a50];
    for (const [k, sy] of [[0, 0.24], [1, 0.68]]) {
      D.box(0.01, sy, 0, 0.46, 0.03, W - 0.08, wood, M.BOARDS);
      for (let u = -W / 2 + 0.07, i = k * 5; ; i++) {
        const w = 0.022 + ((i * 7) % 5) * 0.0065, h = 0.2 + ((i * 11) % 7) * 0.016;
        if (u + w > W / 2 - 0.07) break;
        if (i % 9 !== 7) D.box(0.09 + ((i * 3) % 4) * 0.008, sy + 0.015 + h / 2, u + w / 2, 0.16, h, w - 0.003, C[(i * 5 + k) % C.length], 0, 'b');
        u += w;
      }
    }
    for (let i = 0; i < 5; i++) D.box(-0.04 + (i % 2) * 0.02, 1.105 + i * 0.03, 0.34, 0.24, 0.028, 0.17, C[(i * 3 + 2) % C.length]); // the ones that did not fit
    D.box(0, 1.08, 0, 0.5, 0.02, W, wood, M.BOARDS, 'b');
    const s = sign('ONE DOLLAR EACH', 0.72, 0.17, '#2b2622', '#efe6cf');
    s.position.set(0.06, 1.2, -0.16); D.box(0.045, 1.2, -0.16, 0.02, 0.19, 0.74, 0x3a3a34);
    return B.built({ extra: [s] });
  } });
}
