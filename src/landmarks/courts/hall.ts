import * as THREE from 'three';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { M, PANE, PROP } from '../../game/art';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { U } from '../../render/materials';
import { WEAR } from '../../render/people';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { sit } from '../halls/sit';
import { Prints, roomy, Slow } from '../shows/kit';
import type { Group } from './data';
import { BENCHES, CLOCK, FOUNTAIN, HEATERS, inside } from './hall/inside';
import { Shades, SHELL, spots, VEIL } from './hall/light';
import { BELL, MACHINE, SEAT, SHEET, SMALL } from './hall/lobby';
import { outside } from './hall/outside';
import { builder, deck, DOOR, EAST, FENCE, group, HALL, IN, LOBBY, OUT, roof, WEST } from './hall/plan';
import { furnish } from './look';
import type { Place } from './tennis';

/** What the camera can see of the hall from where it is now. */
interface Eyes { /** The player is under this roof. */ in: boolean; /** A game is on, seen toward the east (1) or the west. */ play: 0 | 1 | -1; /** The same once the camera has gone out through wall or roof. */ cut: 0 | 1 | -1; shell: boolean; rooms: boolean }

/** Indoor courts at 2445 North Elston Avenue: three of them side by side, for the winter. `open` puts rackets, balls and a partner on them. */
export function hall(g: Game, open: (q: Group, p: Place) => { meshes: THREE.Mesh[]; close: () => void } | null) {
  const B0 = builder(), W = g.world, P = g.player, cam = g.stage.camera, q = group(), mid = q.courts[0];
  const at = (x: number, z: number): [number, number] => { const p = B0.world(x, 0, z); return [p[0], p[2]]; }, c = Math.cos(HALL.a), s = Math.sin(HALL.a);
  W.clearing(OUT.map(([x, z]) => at(x, z)), { buildings: true });
  // Room in front of the door, and trees that stand right at a wall or in the lettering.
  const away = (x0: number, z0: number, x1: number, z1: number, o = {}) => W.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => at(x, z)), { furniture: false, cars: false, ...o });
  away(18.9, -33, 22.7, -22.6, { cars: true }); away(18.9, 6.5, 20.4, 11); away(-17.5, -30.2, 1, -26.2); away(4.6, 32.4, 7, 34.8); away(-10, 23.6, -7, 26);
  // The crowns along Damen Avenue are cut back to the wall, or their branches would come through it.
  W.onChunk.push((k, on) => {
    if (!on || Math.abs(k.x0 + 128 - HALL.x) > 170 || Math.abs(k.z0 + 128 - HALL.z) > 170) return;
    for (let i = 0, T = k.trees; i < T.length; i += 16) {
      const x = (k.x0 + T[i + 12] - HALL.x) * c - (k.z0 + T[i + 14] - HALL.z) * s, z = (k.x0 + T[i + 12] - HALL.x) * s + (k.z0 + T[i + 14] - HALL.z) * c, r = Math.hypot(T[i], T[i + 2]) * 1.28, f = (x - 18.95) / r;
      if (x < 19 || x > 24 || z < -38 || z > 32 || f >= 1) continue;
      for (const e of [0, 2, 8, 10]) T[i + e] *= f;
      T[i + 5] *= (1 + f) / 2;
    }
  });

  const eyes: Eyes = { in: false, play: 0, cut: 0, shell: true, rooms: false };
  const covers = (x: number, y: number, z: number) => y > -0.6 && y < roof(x) - 0.1 && ((x > IN.x0 - 0.1 && x < IN.x1 + 0.2 && z > LOBBY.z1 && z < IN.z1 + 0.1) || (x > LOBBY.x0 - 0.1 && x < LOBBY.x1 + 0.2 && z > LOBBY.z0 - 0.1 && z <= LOBBY.z1));
  const look = () => {
    const px = (P.x - HALL.x) * c - (P.z - HALL.z) * s, pz = (P.x - HALL.x) * s + (P.z - HALL.z) * c, e = cam.position, cx = (e.x - HALL.x) * c - (e.z - HALL.z) * s, cz = (e.x - HALL.x) * s + (e.z - HALL.z) * c, eye = covers(cx, e.y - HALL.y, cz);
    eyes.in = covers(px, P.y - HALL.y, pz);
    eyes.play = eyes.in && g.act?.title === 'Tennis' ? (Math.sin(P.yaw - HALL.a) < 0 ? 1 : -1) : 0;
    eyes.cut = cx < WEST + 0.5 || cx > EAST - 0.5 || e.y - y > deck(cx) - 0.5 ? eyes.play : 0;
    // From the courts nothing of the street can be seen, and from the street only what is behind the door on Damen Avenue.
    eyes.shell = !eyes.play && !(eyes.in && eye && pz > -16 && cz > -16);
    // Somebody on the roof stands in the box of light of the courts, so it stays away for them too.
    eyes.rooms = eyes.in || eye || (cx > 18.7 && !(px < 19.4 && P.y - HALL.y > roof(px) - 0.2) && Math.hypot(cx - 18.8, cz - DOOR.z) < 75);
  };

  // Light: the hall, the lobby, and what the lamps under the canopy throw on the sidewalk.
  const box = (x0: number, x1: number, z0: number, z1: number, o: Omit<Room, 'x' | 'z' | 'a' | 'hx' | 'hz'>): Room => { const [x, z] = at((x0 + x1) / 2, (z0 + z1) / 2); return { x, z, a: HALL.a, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, ...o }; };
  const y = HALL.y, wall = (LOBBY.z1 + IN.z0) / 2, big = box(IN.x0 - 0.1, IN.x1 + 0.12, wall, IN.z1 + 0.12, { y0: y - 0.3, y1: y + 10.3, color: 0xfff5e4, level: 1.02, keep: 0 }), small = box(LOBBY.x0 - 0.1, LOBBY.x1 + 0.13, LOBBY.z0 - 0.1, wall, { y0: y - 0.3, y1: y + LOBBY.h + 0.1, color: 0xffeccd, level: 0.98, keep: 0 });
  const porch = box(17.2, 22.6, DOOR.z - 4.6, DOOR.z + 4.6, { y0: y - 1.4, y1: y + 3.9, color: 0xffdca6, level: 0, keep: 1, soft: 1.8 }), wide = big.hx, home = [big.x, small.x];

  // The outside, for as long as the map around it is there.
  g.sites.add({ id: 'hall', x: HALL.x, z: HALL.z, r: 'chunk', build() {
    const B = builder(), art = new Prints(1024, 976), blind = new Shape();
    roomy(B.draw, 16000);
    outside(B, art);
    // While nobody can see into the lobby there is only glass: dark by day, lit at night.
    for (const [a, b, lo] of [[DOOR.z - DOOR.half, DOOR.z + DOOR.half, 0], [-30.55, -29.35, 0.62], [-26.5, -25.98, 0.62]]) blind.quad([18.66, lo, b], [18.66, lo, a], [18.66, DOOR.h, a], [18.66, DOOR.h, b], 0x46565a, M.WINDOW);
    const shut = new THREE.Mesh(geometry(blind.done()), PROP), signs = art.mesh(0.42);
    const out = B.built({ extra: [signs, shut], rooms: [porch], update: () => {
      look();
      out.root!.visible = eyes.shell; shut.visible = !(eyes.rooms && inner);
      porch.level = 0.34 * U.uNight.value;
    } });
    (out.root!.children[0] as THREE.Mesh).material = SHELL;
    return out;
  } });

  let inner = false;
  const works = new Slow(function* () { const B = builder(), art = new Prints(1800, 1040), V = new Shape(), G = new Shape(), dark = new Shades(), cut = yield* inside(B, roomy(B.draw, 34000), roomy(B.thin, 4000), V, G, art, dark); return { B, art, V, G, dark, cut }; });
  g.sites.add({ id: 'courts:hall', x: HALL.x, z: HALL.z, r: 130, build() {
    const { B, art, V, G, dark, cut } = works.take(), l = furnish(q), prints = art.mesh(), glass = new THREE.Mesh(geometry(G.done()), PANE), veil = new THREE.Mesh(geometry(V.done()), VEIL), shade = dark.mesh(), feet = spots(2), doors = new Doors(), hands = new Hands();
    glass.renderOrder = 4; veil.renderOrder = 5; veil.receiveShadow = true;
    const house = B.group(prints, glass, veil, shade, feet, ...doors.meshes, hands.mesh), main = house.children[0] as THREE.Mesh, rally = open(q, { floor: 'fast', hall: true, fence: FENCE }), root = new THREE.Group();
    root.add(house, l.near, l.nets!, ...(rally?.meshes ?? []));
    // No sun comes in here, so nothing has to be drawn a second time for its shadow.
    root.traverse((o) => { o.castShadow = false; });
    B.solids.prisms.push(...l.solids.prisms); B.solids.segs.push(...l.solids.segs); B.solids.posts.push(...l.solids.posts); B.floors.tri.push(...l.floors.tri);
    const mate = rally?.meshes.find((m) => m.userData.court)?.userData.court.mate as { x: number; z: number } | undefined, m4 = new THREE.Matrix4();
    const range = (m: THREE.Mesh, k: { lo: number; west: number; east: number; hi: number; all: number }) => { const tall = cam.aspect < 1, a = eyes.cut > 0 ? k.west : eyes.cut < 0 && tall ? 0 : k.lo, b = eyes.cut < 0 ? k.east : eyes.cut > 0 && tall ? k.all : k.hi; m.geometry.setDrawRange(a, b - a); };
    const put = (i: number, x: number, z: number, on: boolean) => { const u = (x - HALL.x) * c - (z - HALL.z) * s, v = (x - HALL.x) * s + (z - HALL.z) * c; feet.setMatrixAt(i, m4.makeScale(on ? 0.5 : 0, 1, on ? 0.5 : 0).setPosition(u, 0.016 + i * 0.001, v)); };
    inner = true;
    return {
      root, solids: B.solids, floors: B.floors, rooms: [big, small],
      update: (dt) => {
        root.visible = eyes.rooms;
        // Only the three nearest rooms are lit. These two step aside while nobody can see them, and the hall grows over the place where the camera stands during a game.
        big.x = home[0] + (eyes.rooms ? 0 : 9e4); small.x = home[1] + (eyes.rooms && !eyes.play ? 0 : 9e4); big.hx = eyes.play ? 29 : wide; big.y1 = y + (eyes.play ? 27 : 10.3);
        if (!eyes.rooms) return;
        range(main, cut.S); range(veil, cut.V); range(shade, cut.dark); prints.geometry.setDrawRange(0, eyes.cut < 0 ? 6 : Infinity); // the clock was painted first
        doors.update(dt, g, eyes); hands.update(g);
        // A soft shadow under whoever stands there.
        put(0, P.x, P.z, eyes.in && Math.abs(P.y - y) < 0.7); put(1, mate?.x ?? 0, mate?.z ?? 0, !!mate);
        feet.instanceMatrix.needsUpdate = true;
        hum(dt, g, at);
      },
      dispose: () => { inner = false; rally?.close(); feet.dispose(); },
    };
  } });

  // Dev waits beside the net of the middle court, on the side away from the racket.
  const [dx, dz] = mid.world(1.6, -mid.side * (mid.w - 0.6));
  g.locals.add({
    id: 'dev', name: 'Dev', job: 'night nurse', x: dx, z: dz, y, yaw: mid.yaw(1) + 0.9, hours: [6, 24], when: () => g.sites.live.has('courts:hall'), // not before there is a floor
    folk: { skin: 0x8a5a3a, hair: 0x1f1a19, top: 0x4f8f93, low: 0x3f7478, accent: 0xd9dcd6, wear: WEAR.longHair }, scale: 1.02,
    lines: [
      'Twelve hours on my feet, and then I come here to run. Do not look for the logic.',
      'Fast floor. Take the racket back early, or you will meet the curtain.',
      () => (U.uSnow.value > 0.15 ? 'Snow outside. In here it has been the same dry evening since 1946.' : 'Nice out there? I would not know. I work nights and play indoors.'),
      'The lamps hum in B flat. After a ward full of beeping, that is silence.',
    ],
  });

  // Small things to do: benches, the bell, the sheet, the machine.
  const seats = [...BENCHES, SEAT].map((b) => { const [x, z] = at(b.x, b.z); return { x, y, z, yaw: B0.yaw(b.dx, b.dz) }; }), near = (p: readonly number[], x: number, z: number) => Math.hypot(p[0] - x, p[2] - z);
  let rung = 0, drunk = 0;
  g.each.push(() => {
    if (!inner) { const d = Math.hypot(P.x - HALL.x, P.z - HALL.z); if (d < 240) works.step(2.5); else if (d > 320) works.drop(); }
    if (!inner || !eyes.in || g.act || !g.garage.walking || Math.abs(P.y - y) > 0.7) return;
    const x = (P.x - HALL.x) * c - (P.z - HALL.z) * s, z = (P.x - HALL.x) * s + (P.z - HALL.z) * c;
    let b: (typeof seats)[number] | null = null, bd = 1.25;
    for (const o of seats) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; b = o; } }
    if (b) { const o = b; g.prompts.offer({ label: 'Sit down', dist: bd + 0.3, act: () => sit(g, o) }); }
    const d0 = Math.hypot(FOUNTAIN[0] - x, FOUNTAIN[2] - z);
    if (d0 < 1.2) g.prompts.offer({ label: 'Drink', dist: d0, act: () => { audio.hiss(1900, 0.7, 0.07, 1.3, 0, 0.1); audio.tone(420, 0.03, 0.12, 'sine', 0.5, 0.01, 640); g.hud.say('Cold, and it tastes a little of pipe. Free since 1946.'); } });
    if (z > LOBBY.z1) return;
    const d1 = near(BELL, x, z), d2 = near(SHEET, x, z), d3 = near(MACHINE, x, z);
    if (d1 < 1.3) g.prompts.offer({ label: 'Ring the bell', dist: d1, act: () => { audio.tone(2093, 0.16, 1.4); audio.tone(4186, 0.05, 0.7); g.hud.say(['Nobody comes. The courts are open anyway.', 'Still nobody. It is a good bell, though.', 'The sign says once.'][Math.min(2, rung++)]); } });
    if (d2 < 1.5) g.prompts.offer({ label: 'Read the sheet', dist: d2, act: () => { audio.play('click', 0.5); g.hud.line('Sign-up sheet', 'Court 2, every hour until midnight, always the same handwriting: Dev.', 5.5); } });
    if (d3 < 1.3) g.prompts.offer({ label: 'Get a drink', dist: d3, act: () => { audio.play('ching', 0.5); audio.hiss(240, 0.8, 0.3, 0.16, 0.55, 0.004, 'lowpass'); audio.tone(170, 0.12, 0.1, 'triangle', 0.56, 0.002, 90); g.hud.say(['Cold, sweet, and a color that is not found in nature.', 'The machine keeps the change. It has kept it since 1988.', 'You are now very well hydrated.'][drunk++ % 3]); } });
  });
}

/** Two glass doors that swing inward when somebody comes near. */
class Doors {
  readonly meshes: THREE.InstancedMesh[];
  private open = 0; private to = 0; private m = new THREE.Matrix4();
  constructor() {
    const S = new Shape(), w = DOOR.half - 0.075, h = DOOR.h - 0.09, t = 0.045, f = 0x2f5445;
    S.box(0.05, h / 2, 0, 0.1, h, t, f); S.box(w - 0.045, h / 2, 0, 0.09, h, t, f); S.box(w / 2, 0.13, 0, w - 0.19, 0.24, t, f); S.box(w / 2, h - 0.05, 0, w - 0.19, 0.1, t, f);
    for (const e of [-1, 1]) { S.beam([0.12, 1.02, e * 0.06], [w - 0.1, 1.02, e * 0.06], 0.03, 0xc3c8c6, M.GLOSS); for (const x of [0.12, w - 0.1]) S.beam([x, 1.02, 0], [x, 1.02, e * 0.06], 0.025, 0xc3c8c6); }
    const pane = new THREE.PlaneGeometry(w - 0.19, h - 0.33); pane.translate(w / 2, h / 2 + 0.07, 0);
    this.meshes = [new THREE.InstancedMesh(geometry(S.done()), PROP, 2), new THREE.InstancedMesh(pane, PANE, 2)];
    this.meshes[1].renderOrder = 4;
    for (const m of this.meshes) m.frustumCulled = false;
    this.set();
  }
  private set() {
    const a = this.open * 1.68;
    for (const [i, s] of [[0, 1], [1, -1]]) { this.m.makeRotationY(-s * (Math.PI / 2 + a)).setPosition(18.69, 0.02, DOOR.z - s * (DOOR.half - 0.07)); for (const q of this.meshes) q.setMatrixAt(i, this.m); }
    for (const q of this.meshes) q.instanceMatrix.needsUpdate = true;
  }
  update(dt: number, g: Game, eyes: Eyes) {
    for (const m of this.meshes) m.visible = !eyes.play;
    const P = g.player, p = Math.hypot(P.x - DX, P.z - DZ), near = p < 3.2 && Math.abs(P.y - HALL.y) < 2 ? 1 : 0;
    if (near !== this.to) { this.to = near; if (p < 6) { audio.hiss(near ? 620 : 420, 0.7, 0.07, 0.35, 0, 0.08); if (!near) audio.tone(120, 0.05, 0.08, 'triangle', 0.75, 0.002, 80); } }
    if (this.open === this.to || dt <= 0) return;
    const v = this.to ? 3.6 : 1.15;
    this.open = this.to > this.open ? Math.min(1, this.open + dt * v) : Math.max(0, this.open - dt * v);
    this.set();
  }
}
const [DX, , DZ] = builder().world(18.7, 0, DOOR.z);

/** Hands of both clocks, moved once a minute. */
class Hands {
  readonly mesh: THREE.Mesh;
  private at = -1; private p = new THREE.BufferAttribute(new Float32Array(48), 3);
  constructor() {
    const n = new Float32Array(48), c = new Uint8Array(64), idx: number[] = [];
    for (let i = 0; i < 4; i++) { idx.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4)); for (let k = 0; k < 4; k++) { n[(i * 4 + k) * 3 + (i < 2 ? 2 : 0)] = 1; c.set([0x1f, 0x2f, 0x2a, 0], (i * 4 + k) * 4); } }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', this.p); G.setAttribute('normal', new THREE.BufferAttribute(n, 3)); G.setAttribute('pcol', new THREE.BufferAttribute(c, 4, true)); G.setIndex(idx);
    this.mesh = new THREE.Mesh(G, PROP); this.mesh.frustumCulled = false;
  }
  update(g: Game) {
    const h = chicagoHour(g.stage.conditions.time), m = Math.floor(h * 60);
    if (m === this.at) return;
    this.at = m;
    [CLOCK, SMALL].forEach((k, i) => [[(h % 12) / 12, 0.5, 0.055], [h % 1, 0.78, 0.036]].forEach(([t, l, w], j) => {
      const a = t * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), o = (i * 2 + j) * 4;
      // On the north wall of the hall right is east, on the west wall of the lobby right is north.
      [[-0.18, -w], [-0.18, w], [l, w * 0.5], [l, -w * 0.5]].forEach(([u, v], e) => { const x = (u * s + v * c) * k.r, y = (u * c - v * s) * k.r; if (i) this.p.setXYZ(o + e, SMALL.x + 0.02 + j * 0.008, k.y + y, SMALL.z - x); else this.p.setXYZ(o + e, k.x + x, k.y + y, IN.z0 + 0.07 + j * 0.01); });
    }));
    this.p.needsUpdate = true;
  }
}

/** Gas heaters: a low, soft note that comes and goes. */
let left = 0;
function hum(dt: number, g: Game, at: (x: number, z: number) => [number, number]) {
  if (dt <= 0 || (left -= dt) > 0 || !audio.on) return;
  left = 1.9;
  let n = 0;
  for (const h of HEATERS) { const [x, z] = at(h[0], h[2]); n = Math.max(n, audio.near(x, z, 15)); }
  if (n < 0.01 || g.act) return;
  audio.tone(58.3, 0.05 * n, 1.8, 'triangle', 0, 1.1); audio.tone(116.5, 0.014 * n, 1.8, 'sine', 0, 1.1); audio.hiss(210, 0.6, 0.05 * n, 1.8, 0, 1.1, 'lowpass');
}
