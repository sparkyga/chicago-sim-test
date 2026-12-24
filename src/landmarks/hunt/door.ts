import * as THREE from 'three';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { key } from '../../core/input';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { EMOTES } from '../../game/emotes';
import { SLOTS } from '../../game/looks';
import { TOP_XP } from '../../game/progress';
import { lambert, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { inPrism } from '../../world/collision';
import { SPOTS } from '../spots';
import { GoatActor } from './goat';
import { keyShape, keysHeld, sparks } from './keys';

/** Draws a plain piece of brick wall behind the door while nothing else stands there. The ballpark brings the real
 *  one, and this stays away by itself as soon as it does. Can be deleted, with `standIn`, once the ballpark is in. */
const STAND_IN = true;

/** Opening: half width, height at the sides and in the middle of the arch. */
const HW = 0.39, H0 = 1.0, H1 = 1.12, LEAF = 0.075, GREENS = [0x3c5f47, 0x365842, 0x41664c, 0x34543f, 0x3e624a, 0x385a44], IRON = 0x35332f, BRASS = 0xb08c44, STONE = 0xc9c0ac;
const LOCKS: [number, number][] = [[0.76, -0.245], [0.58, -0.245], [0.4, -0.245]];
const arch = (z: number) => H0 + (H1 - H0) * (1 - (z / HW) ** 2);

/** The room behind the door exists only in this shader, drawn on the opening. It has depth from every side and
 *  needs no hole in anybody's wall. */
const stall = { uGlow: { value: 0 } };
const inside = () => lambert({
  name: 'stall', uniforms: stall,
  vHead: 'varying vec3 vP;\nvarying vec3 vE;',
  vBegin: 'vP = position;\nvE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;',
  fHead: /* glsl */ `varying vec3 vP; varying vec3 vE; uniform float uGlow;
    const vec3 BULB = vec3(-0.85, 1.22, 0.06);
    vec3 straw(vec2 q) { float s = vnoise(q * vec2(38.0, 7.0)) * 0.6 + vnoise(q.yx * vec2(31.0, 9.0) + 7.0) * 0.4; return mix(vec3(0.30, 0.19, 0.06), vec3(0.78, 0.57, 0.22), s); }
    vec3 room(vec3 o, vec3 d) {
      float tx = (-1.9 - o.x) / min(d.x, -1e-4), ty = ((d.y > 0.0 ? 1.42 : 0.0) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), tz = ((d.z > 0.0 ? 0.74 : -0.6) - o.z) / (abs(d.z) < 1e-4 ? 1e-4 : d.z);
      float t = min(tx, min(ty, tz));
      vec3 p = o + d * t, n, c;
      if (t == tx) { // brick, with a framed ticket
        n = vec3(1.0, 0.0, 0.0);
        float r = floor(p.y / 0.075), u = p.z / 0.215 + r * 0.5;
        c = vec3(0.36, 0.15, 0.10) * (0.8 + 0.4 * h21(vec2(floor(u), r)));
        c = mix(c, vec3(0.34, 0.30, 0.26), max(step(fract(p.y / 0.075), 0.14), step(fract(u), 0.05)));
        vec2 f = abs(p.yz - vec2(0.80, 0.02)) - vec2(0.085, 0.17);
        float e = max(f.x, f.y);
        if (e < 0.022) c = vec3(0.16, 0.09, 0.05);
        if (e < 0.0) { vec2 q = p.yz - vec2(0.80, 0.02); c = vec3(0.82, 0.76, 0.60); if (q.y > 0.095) c = vec3(0.10, 0.18, 0.42); if (abs(q.y - 0.088) < 0.004 && fract(q.x * 60.0) < 0.6) c = vec3(0.3); if (q.y < 0.07 && q.y > -0.145 && abs(fract(q.x / 0.038) - 0.5) < 0.16 && abs(q.x) < 0.062) c = mix(c, vec3(0.16, 0.14, 0.13), step(0.3, vnoise(q.yx * vec2(90.0, 26.0)))); }
      } else if (t == ty) { n = vec3(0.0, -sign(d.y), 0.0); c = d.y > 0.0 ? vec3(0.16, 0.10, 0.065) * (0.7 + 0.5 * step(0.16, fract(p.x / 0.42))) : straw(p.xz); }
      else { n = vec3(0.0, 0.0, -sign(d.z)); float r = floor(p.y / 0.155); c = vec3(0.30, 0.19, 0.115) * (0.75 + 0.45 * h11(r + 3.0) + 0.2 * vnoise(vec2(p.x * 3.0, p.y * 60.0))) * (0.45 + 0.55 * step(0.06, fract(p.y / 0.155))); }
      // A bed of straw in the far corner.
      vec3 R = vec3(0.62, 0.24, 0.46), oc = (o - vec3(-1.38, -0.02, 0.26)) / R, dd = d / R;
      float A = dot(dd, dd), B = dot(oc, dd), D = B * B - A * (dot(oc, oc) - 1.0);
      if (D > 0.0) { float s = (-B - sqrt(D)) / A; if (s > 0.0 && s < t) { t = s; p = o + d * s; n = normalize((p - vec3(-1.38, -0.02, 0.26)) / (R * R)); c = straw(p.xz * 1.3 + p.y) * 1.1; } }
      vec3 L = BULB - p; float l = length(L);
      c *= vec3(1.0, 0.76, 0.48) * (0.10 + 1.5 * max(dot(n, L / l), 0.0) / (1.0 + 1.7 * l * l)) * (0.72 + 0.28 * smoothstep(0.0, 0.3, p.y + 0.12));
      float a = max(0.0, dot(BULB - o, d)); vec3 q = o + d * min(a, t) - BULB;
      return c + vec3(1.0, 0.78, 0.45) * (1.3 * exp(-dot(q, q) * 900.0) + 0.12 * exp(-dot(q, q) * 24.0));
    }`,
  color: `vec3 k = room(vP, normalize(vP - vE));
      vec2 m = vec2(vP.z / ${HW.toFixed(2)}, vP.y / ${H1.toFixed(2)} - 0.45);
      glow = mix(k, vec3(1.25, 1.02, 0.62) * (1.25 - 0.45 * dot(m, m)), uGlow);
      diffuseColor.rgb = vec3(0.0);`,
  glow: '',
});

/** The arched leaf: planks, straps, three locks. Hinged at the origin and reaching 2 * HW toward -z. */
function leaf() {
  const S = new Shape(), n = GREENS.length, w = (2 * HW - 0.012) / n, t = 0.042;
  for (let i = 0; i < n; i++) {
    const z0 = -0.006 - i * w, z1 = z0 - w + 0.005, y0 = 0.012, a = arch(z0 + HW) - 0.012, b = arch(z1 + HW) - 0.012, c = GREENS[i];
    S.quad([0, y0, z0], [0, y0, z1], [0, b, z1], [0, a, z0], c); S.quad([-t, y0, z1], [-t, y0, z0], [-t, a, z0], [-t, b, z1], 0x2c4636);
    S.quad([-t, y0, z0], [0, y0, z0], [0, a, z0], [-t, a, z0], c); S.quad([0, y0, z1], [-t, y0, z1], [-t, b, z1], [0, b, z1], 0x223529); S.quad([0, a, z0], [0, b, z1], [-t, b, z1], [-t, a, z0], c);
    // Chipped paint near the ground.
    S.box(0.0012, 0.03 + (i % 3) * 0.018, (z0 + z1) / 2 + 0.01, 0.002, 0.05 + (i % 2) * 0.04, w * 0.55, 0x6b5a45);
  }
  S.box(-t - 0.012, 0.24, -HW, 0.024, 0.1, 2 * HW - 0.08, 0x2f4a3a); S.box(-t - 0.012, 0.84, -HW, 0.024, 0.1, 2 * HW - 0.08, 0x2f4a3a);
  for (const y of [0.2, 0.9]) { // strap hinges that taper to a point
    S.quad([0.007, y - 0.026, 0], [0.007, y - 0.013, -0.56], [0.007, y + 0.013, -0.56], [0.007, y + 0.026, 0], IRON, M.GLOSS); S.quad([0.007, y - 0.013, -0.56], [0.007, y, -0.61], [0.007, y, -0.61], [0.007, y + 0.013, -0.56], IRON, M.GLOSS);
    S.quad([0, y + 0.026, 0], [0.007, y + 0.026, 0], [0.007, y + 0.013, -0.56], [0, y + 0.013, -0.56], IRON); S.quad([0.007, y - 0.026, 0], [0, y - 0.026, 0], [0, y - 0.013, -0.56], [0.007, y - 0.013, -0.56], IRON);
    S.tube([[0.008, y - 0.045, 0.0], [0.008, y + 0.045, 0.0]], [0.014, 0.014], 8, IRON, M.GLOSS); for (const z of [-0.1, -0.26, -0.42, -0.53]) S.ball(0.009, y, z, 0.007, 0.009, 0.009, 6, 0x5a5650, M.GLOSS);
  }
  for (const [y, z] of LOCKS) {
    const c = z - HW;
    S.tube([[0, y, c], [0.012, y, c]], [0.05, 0.046], 16, BRASS, M.GLOSS); S.tube([[0.012, y, c], [0.0165, y, c]], [0.036, 0.034], 16, 0x8c6c31, M.GLOSS);
    S.tube([[0.0165, y + 0.007, c], [0.0185, y + 0.007, c]], [0.0095, 0.0095], 10, 0x0d0b09); S.box(0.0175, y - 0.01, c, 0.002, 0.026, 0.0095, 0x0d0b09);
    for (const k of [1, -1]) S.ball(0.013, y, c + k * 0.041, 0.003, 0.004, 0.004, 5, 0x5c4a22, M.GLOSS);
  }
  return S;
}

/** "Will call": where a ticket waits for somebody. This one has waited for a while. */
const plate = () => panel(paint(512, 180, (c, w, h) => {
  const q = c.createLinearGradient(0, 0, w, h);
  q.addColorStop(0, '#b98f43'); q.addColorStop(0.45, '#d3ac5c'); q.addColorStop(0.7, '#a87f38'); q.addColorStop(1, '#bd9447');
  c.fillStyle = q; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#5d4419'; c.lineWidth = 5; c.strokeRect(13, 13, w - 26, h - 26);
  c.fillStyle = '#3f2d0f'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `800 82px ${DISPLAY}`; c.fillText('WILL CALL', w / 2, h * 0.42);
  c.font = `700 40px ${DISPLAY}`; c.fillText('SINCE 1945', w / 2, h * 0.76);
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${r() < 0.5 ? '255,235,180' : '60,42,14'},${0.08 + r() * 0.16})`; c.lineWidth = 0.6 + r() * 1.6; const x = r() * w, y = r() * h, l = 12 + r() * 60, a = r() * 0.9 - 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(70,96,70,${0.05 + r() * 0.13})`; c.beginPath(); c.ellipse(r() * w, r() < 0.5 ? r() * 24 : h - r() * 24, 5 + r() * 26, 3 + r() * 9, 0, 0, 7); c.fill(); }
  for (const [x, y] of [[27, 27], [w - 27, 27], [27, h - 27], [w - 27, h - 27]]) { c.fillStyle = '#6d5122'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = '#2f220b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y - 3); c.lineTo(x + 5, y + 3); c.stroke(); }
}), 0.4, 0.14);

export function door(g: Game) {
  const { x, z, yaw } = SPOTS.goatDoor, a = yaw + Math.PI / 2;
  // Nothing parked or planted in front of it.
  const ring = (B: Builder): [number, number][] => [[-1, -7], [6.2, -7], [6.2, 7], [-1, 7]].map(([u, v]) => { const [X, , Z] = B.world(u, 0, v); return [X, Z]; });
  g.world.clearing(ring(new Builder(x, 0, z, a)));

  g.sites.add({ id: 'hunt-door', x, z, r: 150, build() {
    const W = g.world, y = W.surface(...at2(x, z, a, 0.5)).y, B = new Builder(x, y, z, a), D = B.draw, h = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return W.surface(X, Z).y - y; };
    const S0 = 0.1, face = 0.13; // the sill lifts the door a little; the frame stands out from the wall
    const wall = () => [0.08, 0.16, 0.26].some((d) => W.collision.near(...at2(x, z, a, -d), 0.02).some((p) => !B.solids.prisms.includes(p) && p.z0 < y + 1 && p.z1 > y + 1.5 && inPrism(p, ...at2(x, z, a, -d)))), alone = STAND_IN && !wall();
    if (alone) standIn(B, h);

    // Stone frame: jambs of three blocks, a ring of wedge stones, a worn sill.
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const y0 = i ? S0 + 0.02 + (H0 / 3) * i : -0.25, y1 = S0 + 0.02 + (H0 / 3) * (i + 1), w = 0.17 + (i % 2) * 0.05, k = 0.004; D.box(face / 2, (y0 + y1) / 2, s * (HW + w / 2), face, y1 - y0 - k, w, [STONE, 0xbfb6a2, 0xc5bca8][i], M.CONCRETE, 'k'); }
    const n = 7, top = S0 + 0.02;
    for (let i = 0; i < n; i++) {
      const p = (k: number, out: number) => { const v = -HW - 0.0 + (2 * HW * k) / n, e = (v / HW) * 0.42; return [v + Math.sin(e) * out, top + arch(v) + Math.cos(e) * out]; };
      const g0 = 0.05 / n, [az, ay] = p(i + g0, 0), [bz, by] = p(i + 1 - g0, 0), key0 = i === 3 ? 0.27 : 0.2, [cz, cy] = p(i + 1 - g0, key0), [dz, dy] = p(i + g0, key0), f = i === 3 ? face + 0.03 : face, c = i % 2 ? 0xbfb6a2 : STONE;
      D.quad([f, ay, az], [f, dy, dz], [f, cy, cz], [f, by, bz], c, M.CONCRETE); D.quad([0, ay, az], [f, ay, az], [f, by, bz], [0, by, bz], 0x9a917e); D.quad([f, dy, dz], [0, dy, dz], [0, cy, cz], [f, cy, cz], c);
      D.quad([0, by, bz], [f, by, bz], [f, cy, cz], [0, cy, cz], 0xa69d89); D.quad([f, ay, az], [0, ay, az], [0, dy, dz], [f, dy, dz], 0xa69d89);
    }
    for (const s of [1, -1]) D.box(face / 2, top + H0 + 0.075, s * (HW + 0.15), face, 0.15, 0.14, 0xc5bca8, M.CONCRETE, 'k');
    D.box(0.17, S0 - 0.12, 0, 0.36, 0.28, 2 * HW + 0.46, 0xb6ad9a, M.CONCRETE); D.box(0.2, S0 + 0.0215, 0, 0.26, 0.003, 0.5, 0xa59c88);

    // The opening, and the light that falls out of it. It stands 5 cm out, in front of any base course the wall may have.
    const hole = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], m = 12;
    for (let i = 0; i <= m; i++) { const v = -HW + (2 * HW * i) / m; pos.push(0.055, top, v, 0.055, top + arch(v), v); if (i) { const q = i * 2; idx.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } }
    hole.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hole.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 ? 0 : 1)), 3)); hole.setIndex(idx);
    const mat = inside(); mat.userData.own = true;
    const room = new THREE.Mesh(hole, mat);
    const spillMat = new THREE.MeshBasicMaterial({ map: paint(64, 64, (c, w) => { const im = c.createImageData(w, w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const u = 1 - j / w, v = Math.abs((i / w) * 2 - 1), e = Math.max(0, 1 - v ** 2.4) * (1 - (1 - u)) ** 1.5; im.data.set([255, 214, 140, 255 * Math.max(0, e) * 0.9], (j * w + i) * 4); } c.putImageData(im, 0, 0); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    spillMat.map!.colorSpace = THREE.SRGBColorSpace;
    spillMat.userData.own = true;
    const spill = new THREE.Mesh(new THREE.BufferGeometry(), spillMat);
    { const p: number[] = [], uv: number[] = [], ix: number[] = []; for (let i = 0; i <= 5; i++) { const u = 0.36 + (i / 5) * 1.2, w = HW + 0.1 + (i / 5) * 0.62; p.push(u, h(u, -w) + 0.022, -w, u, h(u, w) + 0.022, w); uv.push(0, 1 - i / 5, 1, 1 - i / 5); if (i) { const q = i * 2; ix.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } } const e = spill.geometry; e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); e.setIndex(ix); }
    spill.renderOrder = 3;

    const wing = new THREE.Group(), tag = plate();
    wing.add(solid(leaf()), tag);
    wing.position.set(LEAF, top - 0.004, HW - 0.002);
    tag.position.set(0.004, 0.555, -HW + 0.115); tag.scale.setScalar(0.98);
    const keys = LOCKS.map(() => { const k = solid(keyShape()); k.visible = false; k.rotation.order = 'YXZ'; wing.add(k); return k; });
    B.block([[-0.05, -HW - 0.24], [face, -HW - 0.24], [face, HW + 0.24], [-0.05, HW + 0.24]], -0.3, top + H1 + 0.25);

    const goat = new GoatActor((u, v) => (u > 0.35 ? h(u, v) : Math.max(h(u, v), top - 0.02))), rest: [number, number] = [0.92, 1.95];
    B.post(rest[0], rest[1], 0.32, -0.3, 1.2);
    const body = B.solids.posts[B.solids.posts.length - 1], solidGoat = (on: boolean) => { body.y1 = on ? y + 1.2 : -1e3; };

    /** 0 shut, 1 folded back against the wall. */
    let open = g.store.data.door ? 1 : 0, here = false, hold = 0, chat = 6, patted = 0, home = true;
    const setDoor = (k: number, glow: number) => { open = k; const e = k * k * (3 - 2 * k); wing.rotation.y = -2.86 * e; room.visible = spill.visible = k > 0.001; stall.uGlow.value = glow; spillMat.opacity = (0.16 + 0.55 * U.uNight.value + 0.6 * glow) * Math.min(1, k * 1.6); };
    const inLocks = () => keys.forEach((k, i) => { const [ky, kz] = LOCKS[i]; k.visible = true; k.position.set(0.118, ky, kz - HW); k.rotation.set(0, Math.PI, 0); k.rotation.x = 1.45; });
    const place = (on: boolean) => { home = true; here = goat.o.visible = on; solidGoat(on); if (on) { [goat.x, goat.z] = rest; goat.y = h(goat.x, goat.z); goat.a = 0.5; goat.pose(0.01); } };
    /** It comes and goes by the hour, but never while the player is out riding it or close enough to see it vanish. */
    const wanted = () => g.store.data.door && g.garage.current?.def.id !== 'goat' && ((Math.floor(chicagoHour(g.stage.conditions.time)) * 7 + 3) % 10) < 6;
    if (open) inLocks();
    setDoor(open, 0);
    place(!!open && wanted());

    const inv = (X: number, Z: number): [number, number] => { const [u, , v] = B.local(X, 0, Z); return [u, v]; };
    const [dx, , dz] = B.world(0.2, 0, 0);

    return B.built({ extra: [room, spill, wing, goat.o], update(dt, dist) {
      if (dist > 80 || !dt) return;
      if (open === 1 && !scene) setDoor(1, Math.max(0, stall.uGlow.value - dt * 0.5));
      const P = g.player, d = Math.hypot(P.x - dx, P.z - dz), idle = g.garage.walking && !g.act && Math.abs(P.y - y) < 1.6;
      if (here && !scene) {
        const [u, v] = inv(P.x, P.z), q = Math.hypot(u - goat.x, v - goat.z);
        if (!home) { goat.y = h(goat.x, goat.z); if (goat.walk(dt, ...rest, 0.85)) { home = true; solidGoat(true); } } else if (q < 7) goat.look(dt, u, v); else goat.face(dt, 0.5, 1.2);
        if ((chat -= dt) < 0) { chat = 14 + Math.random() * 22; goat.bleat(); audio.play('bleat', 0.55 * audio.near(P.x + (goat.x - u), P.z + (goat.z - v), 30)); }
        patted = Math.max(0, patted - dt);
        if (idle && home && q < 1.7 && !patted) g.prompts.offer({ label: 'Pat the goat', dist: q, act: () => { patted = 1.6; chat = 9; goat.bleat(); audio.play('bleat', 0.8); } });
        goat.pose(dt);
      } else if (scene && here) goat.pose(dt);
      if (here && !scene && open === 1 && g.garage.current?.def.id === 'goat') { place(false); hold = 3; } // it cannot be in two places
      if ((hold -= dt) < 0) { hold = 3; if (alone && !scene && wall()) { g.sites.drop('hunt-door'); return; } if (!scene && open === 1 && (d > 45 || g.garage.current?.def.id === 'goat')) { const w = wanted(); if (w !== here) place(w); } }
      if (open || scene || d > 1.9 || !idle) return;
      const n = keysHeld(g);
      if (n < 3) g.prompts.offer({ label: 'Try the door', dist: d, act: () => { audio.play('step-metal'); audio.play('nope', 0.5); g.hud.say(`Three locks. You have ${n === 1 ? '1 key' : n ? `${n} keys` : 'no keys'}.`, 4); } });
      else g.prompts.offer({ label: 'Turn the three keys', dist: d, act: begin });
    }, dispose() { scene = null; goat.dispose(); } });

    /** Put everything where it will stay. */
    function settle() { setDoor(1, stall.uGlow.value); inLocks(); if (!here || goat.x < 0.6) place(true); else home = false; goat.duck = 0; hold = 60; scene = null; }

    function begin() {
      // On a phone held upright the camera stands further back, or the player would be outside the picture.
      const P = g.player, stand: [number, number] = [1.3, -1.75], [px, , pz] = B.world(stand[0], 0, stand[1]), cam0 = g.stage.camera.position.clone(), q0 = g.stage.camera.quaternion.clone(), tall = g.stage.camera.aspect < 0.9, side = new THREE.Vector3(...(tall ? B.world(5.2, 1.6, -3) : B.world(3.35, 1.4, -1.75))), aim = new THREE.Vector3(...(tall ? B.world(0.7, 0.85, -0.7) : B.world(0.35, 0.7, 0.12))), look = new THREE.Matrix4().lookAt(side, aim, new THREE.Vector3(0, 1, 0)), q1 = new THREE.Quaternion().setFromRotationMatrix(look);
      let t = 0, done = false, told = false, party = 0;
      scene = {};
      const from = B.local(P.x, P.y + 1.0, P.z), past = (k: number, dt: number) => t - dt < k && t >= k, turn = B.yaw(-stand[0] + 0.4, -stand[1] + 0.3);
      const won = () => {
        if (done) return;
        done = true;
        const d = g.store.data;
        d.door = true;
        g.progress.max();
        // Whatever XP would have brought is known now too, so it is not announced piece by piece later.
        for (const [slot, , items] of SLOTS) for (const it of items) if (it.need?.xp && !d.known.includes(`${slot}:${it.id}`)) d.known.push(`${slot}:${it.id}`);
        for (const e of EMOTES) if (e.need && !d.known.includes(`gesture:${e.id}`)) d.known.push(`gesture:${e.id}`);
        g.store.touch(); g.store.flush();
      }, tell = () => {
        if (told) return;
        told = true;
        g.hud.announce('Let in at last', 'He had a ticket the whole time', `${TOP_XP.toLocaleString('en-US')} XP. Every ride is unlocked.`);
        g.hud.say('The goat is in the garage, the goat tee in Look, and there are new gestures.', 9);
      };
      const end = () => { g.act = null; if (done) { settle(); tell(); } else { keys.forEach((k) => { k.visible = false; }); setDoor(0, 0); scene = null; } };
      g.act = {
        title: 'Three locks', keys: [key('KeyE', 'E', 'Skip')],
        update(dt) {
          t += dt;
          P.x = px; P.z = pz; P.y = W.floor(px, pz, y + 0.6).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = turn; P.pitch = -0.32;
          if (g.input.hit('KeyE') && t > 0.3) { g.input.eat('KeyE'); won(); end(); return; }
          keys.forEach((k, i) => {
            const s = t - 0.55 - i * 0.78, [ky, kz] = LOCKS[i];
            if (s < 0) return;
            const f = Math.min(1, s / 0.42), e = 1 - (1 - f) ** 3, r = Math.min(1, Math.max(0, (s - 0.46) / 0.2)), tx = 0.118 + (1 - Math.min(1, s / 0.46)) * 0.0, T = [LEAF, top - 0.004, HW - 0.002];
            k.visible = true;
            k.position.set((from[0] - T[0]) * (1 - e) + (tx + 0.1 * (1 - f)) * e, (from[1] - T[1]) * (1 - e) + ky * e, (from[2] - T[2]) * (1 - e) + (kz - HW) * e);
            k.rotation.set(1.45 * r * r * (3 - 2 * r) + (1 - e) * 2, Math.PI, 0);
            if (past(0.55 + i * 0.78 + 0.02, dt)) audio.tone(1200, 0.04, 0.12, 'sine', 0, 0.02, 1900);
            if (past(0.55 + i * 0.78 + 0.46, dt)) { audio.play('click', 1.6); audio.tone(150 + i * 26, 0.2, 0.13, 'square', 0.08, 0.004, 90); audio.play('step-metal', 0.8); const [X, Y, Z] = B.world(LEAF + 0.14, top + ky, kz); sparks(g).add(X, Y, Z, 0.42, 0.7); }
          });
          if (t > 2.75) won();
          if (past(2.95, dt)) { audio.play('creak', 1.4); audio.play('bump', 0.4); }
          const o = Math.min(1, Math.max(0, (t - 2.95) / 1.25));
          if (o > 0) setDoor(o, Math.min(1, o * 1.6) * (1 - 0.85 * Math.min(1, Math.max(0, (t - 5.6) / 1.6))));
          if (past(3.55, dt)) { audio.play('fanfare'); party = 0.6; }
          if (party > 0) { party -= dt; const [X, Y, Z] = B.world(0.45, 1.5, 0); for (let i = 0; i < 5; i++) { const c = [0x1d3f8f, 0xcc3433, 0xffffff, 0xf0b32e, 0x5fb8e2][Math.floor(Math.random() * 5)], [ux, , uz] = B.world(1.2 + Math.random() * 2.2, 0, (Math.random() - 0.5) * 4.4); g.fx.add(X, Y, Z, (ux - X) * 0.8, 1.2 + Math.random() * 2.3, (uz - Z) * 0.8, 2.4 + Math.random() * 1.2, 0.075 + Math.random() * 0.035, c, 0.95, 0, 2.3); } }
          if (past(4.1, dt)) { here = goat.o.visible = true; home = false; solidGoat(false); goat.x = -0.9; goat.z = 0; goat.y = top - 0.02; goat.a = 0; goat.duck = 1; goat.pose(0.3); }
          if (t > 4.1) {
            // Head down through the door, out onto the sidewalk, then a good look at whoever opened it.
            goat.duck = goat.x < 0.45 ? 1 : 0;
            if (goat.x < 0.97) goat.walk(dt, 1, 0.1, 0.95); else goat.look(dt, stand[0], stand[1]);
            goat.y += ((goat.x > 0.5 ? h(goat.x, goat.z) : top - 0.02) - goat.y) * Math.min(1, dt * 8);
          }
          if (past(7.0, dt)) { goat.bleat(); audio.play('bleat'); }
          if (past(7.5, dt)) tell();
          if (t > 9.6) end();
        },
        view(_dt, cam) {
          const k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k), b = Math.min(1, Math.max(0, (t - 8.9) / 0.7)), back = b * b * (3 - 2 * b);
          cam.position.lerpVectors(cam0, side, e); cam.quaternion.slerpQuaternions(q0, q1, e);
          if (back > 0) { cam.position.lerp(eye.set(P.x, P.eyeY, P.z), g.first ? back : 0); if (g.first) cam.quaternion.slerp(turnTo.setFromEuler(new THREE.Euler(P.pitch, P.yaw, 0, 'YXZ')), back); }
          return true;
        },
        pose(dt) { const R = g.avatar.root; R.position.set(P.x, P.y, P.z); R.rotation.set(0, turn + Math.PI / 2, 0); g.avatar.update(dt, 'stand', 0); R.visible = !(g.first && t > 9.2); },
        cancel() { if (done) { settle(); tell(); } else { keys.forEach((k) => { k.visible = false; }); setDoor(0, 0); scene = null; } },
      };
      const eye = new THREE.Vector3(), turnTo = new THREE.Quaternion();
    }
  } });
  let scene: object | null = null;
}

const at2 = (x: number, z: number, a: number, d: number): [number, number] => [x + Math.cos(a) * d, z - Math.sin(a) * d];

/** Plain brick for as long as there is no ballpark. */
function standIn(B: Builder, h: (u: number, v: number) => number) {
  const w = 7.5, D = B.draw;
  D.box(-0.2, 2.75, 0, 0.4, 6.5, 2 * w, 0xa4553d, M.BRICK, 'b'); D.box(-0.2, 6.08, 0, 0.56, 0.16, 2 * w + 0.16, 0xc9c0ac, M.CONCRETE); D.box(-0.19, 0.12, 0, 0.44, 0.9, 2 * w + 0.02, 0x9d978a, M.CONCRETE, 'b');
  B.block([[-0.4, -w], [0, -w], [0, w], [-0.4, w]], Math.min(h(0.2, -w), h(0.2, w)) - 0.5, 6.1);
}
