import * as THREE from 'three';
import { Burden } from '../../anim/burden';
import { audio } from '../../core/audio';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import { free } from '../../game/sites';
import type { V3 } from '../../anim/rig';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Post } from '../../world/collision';
import { sweptMesh } from '../hunt/keys';
import { runs, wrap, type Status } from './run';

/** The space on Newport Avenue, 7.5 m between two parked cars, and where the wind left the chair. */
export const SPOT = { x: -1044.35, z: -2708.35, a: 0.02 }, BLOWN = { x: -979.6, z: -2699.3 };
/** The heaps of shoveled snow around the space: gone while it is July there (see july.ts). */
export const HEAPS = { away: false };
const ID = 'dibs', NAME = 'Dibs', FT = 3.28084;

/** Hands on the armrests while it is carried. */
const LOAD: { hands: [V3, V3]; bar: [V3, V3] } = { hands: [[0.42, 1.02, 0.27], [0.42, 1.02, -0.27]], bar: [[1, -0.05, 0], [1, -0.05, 0]] };

/** Folding lawn chair: aluminium tube and plastic webbing. Faces +x, feet at y = 0. */
export function chair() {
  const S = new Shape(), T = new Shape(), tube = 0xc6ccd0, w = 0.27, L = (p: number[][], r = 0.0125) => S.tube(p, p.map(() => r), 7, tube, M.GLOSS);
  for (const s of [w, -w]) {
    L([[0.3, 0.012, s], [0.27, 0.1, s], [-0.19, 0.6, s]]); L([[-0.3, 0.012, s], [-0.27, 0.09, s], [0.21, 0.585, s]]);
    L([[0.2, 0.41, s * 0.93], [-0.16, 0.375, s * 0.93]]); L([[-0.13, 0.36, s * 0.93], [-0.24, 0.68, s * 0.93], [-0.32, 0.93, s * 0.93]]);
    S.tube([[0.26, 0.615, s], [0.1, 0.62, s], [-0.25, 0.612, s]], [[0.022, 0.011], [0.026, 0.012], [0.02, 0.011]], 8, 0xf1efe8);
    S.ball(0.3, 0.012, s, 0.018, 0.014, 0.018, 6, 0x2c3236); S.ball(-0.3, 0.012, s, 0.018, 0.014, 0.018, 6, 0x2c3236);
  }
  L([[0.283, 0.06, w], [0.283, 0.06, -w]]); L([[-0.285, 0.055, w], [-0.285, 0.055, -w]]); L([[0.2, 0.41, w * 0.93], [0.2, 0.41, -w * 0.93]]); L([[-0.32, 0.93, w * 0.93], [-0.32, 0.93, -w * 0.93]]); L([[-0.14, 0.375, w * 0.93], [-0.14, 0.375, -w * 0.93]]);
  // Woven webbing, green and white: strips along and across, over and under.
  const weave = (at: (u: number, v: number, k: number) => number[], nu: number, nv: number) => {
    const C = [0x3a9457, 0xf2f0e6];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = (i + 0.06) / nu, u1 = (i + 0.94) / nu, v0 = (j + 0.06) / nv, v1 = (j + 0.94) / nv, over = (i + j) % 2, e = 0.0035; T.quad(at(i / nu, v0, over ? e : -e), at(i / nu, v1, over ? e : -e), at((i + 1) / nu, v1, over ? e : -e), at((i + 1) / nu, v0, over ? e : -e), C[j % 2 ? 0 : 1], M.FABRIC); T.quad(at(u0, j / nv, over ? -e : e), at(u0, (j + 1) / nv, over ? -e : e), at(u1, (j + 1) / nv, over ? -e : e), at(u1, j / nv, over ? -e : e), C[i % 2 ? 1 : 0], M.FABRIC); }
  };
  weave((u, v, k) => [0.2 - u * 0.33, 0.412 - u * 0.034 - 0.018 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + k, (v - 0.5) * 2 * w * 0.93], 5, 6);
  weave((u, v, k) => { const y = 0.42 + u * 0.5; return [-0.147 - (y - 0.4) * 0.325 - 0.016 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + k, y, (v - 0.5) * 2 * w * 0.93]; }, 7, 6);
  const g = new THREE.Group();
  g.add(solid(S), solid(T, true));
  return g;
}

export function dibs(g: Game) {
  const W = g.world, R = runs(g);
  // No car in it, so the space is really there.
  W.clearing([[SPOT.x - 1.6, SPOT.z - 1.3], [SPOT.x + 1.6, SPOT.z - 1.3], [SPOT.x + 1.6, SPOT.z + 1.3], [SPOT.x - 1.6, SPOT.z + 1.3]], { trees: false, furniture: false });

  /** Where the chair is: blown away, in the player's hands, put down somewhere, or back where it belongs. */
  let state: 'blown' | 'held' | 'left' | 'home' = g.quests.has(ID) ? 'home' : 'blown', o: THREE.Group | null = null, spotLive = false;
  const at = new THREE.Vector3(), turn = { a: 0, tip: 0 };
  const heavy = new Burden();
  let rattle = 2, warned = 0, sway = 0;
  /** Keeps people from walking through it. Moves with it, and is gone while it is carried. */
  let body: Post | null = null;
  const solidAt = (on: boolean) => {
    if (body) W.collision.remove({ prisms: [], segs: [], posts: [body] });
    body = on ? { x: at.x, z: at.z, r: 0.24, y0: at.y - 0.3, y1: at.y + 0.85 } : null;
    if (body) W.collision.add({ prisms: [], segs: [], posts: [body] });
  };
  const show = () => { if (!o) { o = chair(); o.rotation.order = 'YXZ'; g.stage.scene.add(o); } };
  const hide = () => { if (o) { o.removeFromParent(); free(o); o = null; } solidAt(false); };
  const drop = () => { if (state !== 'held') return; g.avatar.carrying = null; g.claims.give('newport', ID); };
  /** Free to use the chair: on foot, and nothing else is going on in the street. */
  const able = () => g.garage.walking && !g.act && g.claims.free('newport', ID);
  const reset = () => { drop(); if (state !== 'home') state = 'blown'; solidAt(false); };

  g.sites.add({ id: 'job-dibs', x: SPOT.x, z: SPOT.z, r: 150, build() {
    const y = W.surface(SPOT.x, SPOT.z).y, B = new Builder(SPOT.x, y, SPOT.z, SPOT.a), D = B.draw, h = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return W.surface(X, Z).y - y; };
    // What is left of the claim: a milk crate against the curb, and a note on cardboard.
    const cx = 1.95, cz = -0.62, cy = h(cx, cz), blue = 0x3c6ea5, q = 0.165;
    for (const [sx, sz, lx, lz] of [[0, q, 2 * q, 0.014], [0, -q, 2 * q, 0.014], [q, 0, 0.014, 2 * q], [-q, 0, 0.014, 2 * q]] as const) { for (const [yy, hh] of [[0.02, 0.04], [0.14, 0.05], [0.262, 0.035]]) D.box(cx + sx, cy + yy, cz + sz, lx, hh, lz, blue); for (const k of [-1, -0.33, 0.33, 1]) D.box(cx + sx + (lz < 0.02 ? k * (q - 0.01) : 0), cy + 0.14, cz + sz + (lx < 0.02 ? k * (q - 0.01) : 0), lx < 0.02 ? 0.014 : 0.022, 0.28, lz < 0.02 ? 0.014 : 0.022, blue); }
    D.box(cx, cy + 0.275, cz, 2 * q, 0.012, 2 * q, 0x35628f);
    const note = panel(paint(400, 300, (c, w, k) => {
      c.fillStyle = '#c39a66'; c.fillRect(0, 0, w, k); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '225,190,140'},${0.03 + r() * 0.07})`; c.fillRect(r() * w, 0, 1 + r() * 5, k); }
      c.fillStyle = '#1c1a18'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const L: [string, number, number, number][] = [['DIBS', 62, 92, -0.03], ['MY CHAIR BLEW AWAY', 138, 42, 0.012], ['PUT IT BACK. THANK YOU', 252, 34, -0.015]];
      for (const [t, yy, f, a] of L) { c.save(); c.translate(w / 2, yy); c.rotate(a); c.font = `850 ${f}px ${DISPLAY}`; c.fillText(t, 0, 0, w - 34); c.restore(); }
      c.strokeStyle = '#1c1a18'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(120, 198); c.quadraticCurveTo(200, 190, 282, 197); c.moveTo(250, 176); c.lineTo(284, 197); c.lineTo(252, 220); c.stroke();
    }), 0.52, 0.39), card = new THREE.Group();
    note.position.x = 0.004;
    const back = new Shape(); back.box(-0.002, 0, 0, 0.007, 0.39, 0.52, 0xb48a58); card.add(note, solid(back));
    card.position.set(cx - 0.02, cy + 0.205, cz + q + 0.075); card.rotation.set(0, -Math.PI / 2, 0.24, 'YXZ');
    B.post(cx, cz, 0.2, cy - 0.3, cy + 0.7);

    // Snow shoveled out of the way, and the bare asphalt it left. Only there when snow is.
    const snow = new THREE.Group(), SS = new Shape(), white = 0xe9eef4;
    for (const [u, v, a, b, c, n] of [[-3.42, -0.1, 0.62, 0.42, 1.25, 14], [-3.2, -1.1, 0.95, 0.55, 0.6, 14], [3.4, 0.05, 0.6, 0.4, 1.2, 14], [3.15, -1.05, 0.9, 0.6, 0.55, 14], [-1.2, -1.35, 1.7, 0.42, 0.42, 16], [1.0, -1.42, 1.5, 0.5, 0.45, 16], [-3.05, 1.35, 0.8, 0.36, 0.5, 12], [3.0, 1.4, 0.75, 0.4, 0.5, 12]]) SS.ball(u, h(u, v) - b * 0.28, v, a, b, c, n, white, 0, 0.05, 1);
    snow.add(solid(SS));
    const bare = new Shape(), N = 7; for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const p = (a: number, b: number) => { const e = a === 0 || a === N ? 0.12 * Math.sin(b * 5) : 0, u = -3 + (6 * a) / N + e, v = -0.98 + b * 1.02 + 0.09 * Math.sin(a * 1.7 + b); return [u, h(u, v) + 0.018, v]; }; bare.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), [0x55575f, 0x595b63, 0x52545c][(i + j) % 3]); }
    snow.add(sweptMesh(bare));

    let look = 0, lies = false;
    spotLive = true;
    return B.built({ extra: [card, snow], update(dt, dist) {
      if ((look -= dt) < 0) { look = 0.7; lies = g.stage.conditions.snowCover > 0.22; }
      snow.visible = lies && !HEAPS.away;
      if (dist > 60) return;
      const P = g.player, d = Math.hypot(P.x - SPOT.x, P.z - SPOT.z), [nx, , nz] = B.world(cx, 0, cz), dn = Math.hypot(P.x - nx, P.z - nz), idle = able();
      if (state === 'held' && d < 2.9 && idle) g.prompts.offer({ label: 'Put the chair down', dist: 0.2, act: () => {
        drop();
        state = 'home'; at.set(SPOT.x - 0.1, W.surface(SPOT.x - 0.1, SPOT.z).y, SPOT.z); turn.a = -Math.PI / 2 + 0.12; turn.tip = 0;
        // Step back out of the way of what was just put down.
        if (Math.hypot(P.x - at.x, P.z - at.z) < 0.75) P.z = at.z + 0.8;
        solidAt(true);
        audio.play('step-metal', 1.3); audio.play('land', 0.4);
        if (R.current?.id === ID) R.stop();
        g.hud.say(g.stage.conditions.snowCover > 0.22 ? 'Order is restored. Nobody will touch that spot until April.' : 'There is no snow. Dibs all the same.', 6);
        g.quests.complete(ID);
      } });
      else if (state !== 'home' && state !== 'held' && dn < 1.9 && idle) g.prompts.offer({ label: 'Read the note', dist: dn + 0.3, act: () => { g.hud.say('"My chair blew away. Put it back. Thank you." The arrow points east.', 5); search(); } });
      else if (state === 'home' && d < 1.8 && idle) g.prompts.offer({ label: 'Move the chair', dist: d + 0.3, act: () => { audio.play('nope'); g.hud.say(['You would not. This is Chicago.', 'Somewhere a curtain moves. You let go of the chair.'][warned++ % 2], 4); } });
    }, dispose() { spotLive = false; } });
  } });

  /** Shows what to do next, for as long as it is being done. */
  function search() {
    if (R.current?.id === ID) return;
    let t = 0;
    R.start({ id: ID, name: NAME, tick(dt): Status | null {
      const P = g.player, held = state === 'held', X = held ? SPOT.x : at.x, Z = held ? SPOT.z : at.z, d = Math.hypot(P.x - X, P.z - Z);
      t += dt;
      if (state === 'home' || Math.hypot(P.x - SPOT.x, P.z - SPOT.z) > 260) return null;
      return held ? { left: `${Math.round((d * FT) / 10) * 10} ft to the empty space`, turn: wrap(P.yaw - Math.atan2(P.x - X, P.z - Z)), p: 1 - Math.min(1, d / 62) } : { left: state === 'left' ? 'Pick the chair up again' : 'Find the lawn chair', p: 0,
        // Whoever does not find it in half a minute gets an arrow.
        hint: state !== 'blown' ? undefined : t < 9 ? 'It blew down the street, to the east.' : t > 30 ? 'Something rattles over there' : undefined, turn: state === 'left' || t > 30 ? wrap(P.yaw - Math.atan2(P.x - X, P.z - Z)) : undefined };
    } }, true);
  }

  g.each.push((dt) => {
    const P = g.player, near = Math.abs(P.x + 1008) < 260 && Math.abs(P.z + 2704) < 220;
    if (!near) { if (o) { if (state === 'held') g.hud.say('The wind took the chair again. It is back on Newport Avenue.', 5); reset(); hide(); } return; }
    if (!g.settled) { reset(); return; }
    if (!W.isReady(BLOWN.x, BLOWN.z, 12)) return;
    show();
    const c = o!;
    if (state === 'blown') { at.set(BLOWN.x, W.surface(BLOWN.x, BLOWN.z).y, BLOWN.z); turn.a = 0.7; turn.tip = 1; }
    if (state === 'home' && at.x !== SPOT.x - 0.1) { at.set(SPOT.x - 0.1, W.surface(SPOT.x - 0.1, SPOT.z).y, SPOT.z); turn.a = -Math.PI / 2 + 0.12; turn.tip = 0; }
    if (!body && state !== 'held' && at.lengthSq()) solidAt(true);
    if (c.parent !== (state === 'held' ? g.avatar.root : g.stage.scene)) (state === 'held' ? g.avatar.root : g.stage.scene).add(c);
    if (state !== 'held') {
      sway += dt;
      const gust = state === 'blown' ? Math.max(0, Math.sin(sway * 1.1) - 0.55) * 0.09 * Math.sin(sway * 20) : 0;
      c.position.copy(at); c.rotation.set(0, turn.a, 0);
      // On its back against the tree, one leg in the air.
      if (turn.tip) { c.position.y += 0.3; c.rotation.set(-1.32 + gust, turn.a, 0.22); }
    }
    if (!g.input.active) return;
    const idle = g.garage.walking && !g.act, d = Math.hypot(P.x - at.x, P.z - at.z);
    if (state === 'held') {
      if (!idle || P.swimming) { put(false); return; }
      carry(dt, c);
      if (!(spotLive && Math.hypot(P.x - SPOT.x, P.z - SPOT.z) < 2.9)) g.prompts.offer({ label: 'Put the chair down', dist: 6, act: () => put(true) });
      return;
    }
    if (state === 'home') return;
    if (state === 'blown' && (rattle -= dt) < 0) { rattle = 2.5 + Math.random() * 3.5; const v = audio.near(at.x, at.z, 26); if (v > 0.01) for (let i = 0; i < 3; i++) audio.tone(1500 + Math.random() * 900, 0.05 * v, 0.07, 'triangle', i * 0.09 + Math.random() * 0.03); }
    if (able() && d < 2.1 && Math.abs(P.y - at.y) < 1.5) g.prompts.offer({ label: 'Pick up the lawn chair', dist: d, act: () => {
      if (!g.claims.take('newport', ID)) return;
      state = 'held';
      solidAt(false);
      g.avatar.carrying = LOAD;
      audio.play('step-metal');
      if (R.current?.id !== ID) search();
      g.hud.say(spotLive ? 'It belongs in the empty space up the street, by the note.' : 'It belongs in an empty parking space up the street.', 5);
    } });
  });

  /** Set it on the ground, a step ahead if there is room. */
  function put(ask: boolean) {
    const P = g.player;
    drop();
    state = 'left';
    let x = P.x - Math.sin(P.yaw) * 0.85, z = P.z - Math.cos(P.yaw) * 0.85;
    const f = W.floor(x, z, P.y + 1);
    if (!ask || W.collision.blocked(x, z, f.y + 0.1, f.y + 0.9) || f.kind === 'water' || Math.abs(f.y - P.y) > 0.8) [x, z] = [P.x, P.z];
    at.set(x, W.floor(x, z, P.y + 0.6).y, z); turn.a = P.yaw - Math.PI / 2; turn.tip = 0;
    if (W.surface(x, z).water) state = 'blown'; else solidAt(true);
    audio.play('step-metal', 0.8);
  }

  /** By both armrests, its back away from the body. */
  function carry(dt: number, c: THREE.Group) {
    // Chair and hands go with the steps.
    const [x, y, z] = heavy.update(dt, g.avatar.body, 0.5);
    for (const i of [0, 1] as const) { const h = LOAD.hands[i]; h[0] = 0.42 + x; h[1] = 1.02 + y; h[2] = (i ? -0.27 : 0.27) + z; }
    c.position.set(0.48 + x, 0.4 + y, z); c.rotation.set(0.5 * z, Math.PI, 0.06 - 0.8 * y);
  }
}
