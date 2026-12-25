import * as THREE from 'three';
import './table/table.css';
import { audio } from '../core/audio';
import { pick, SKIN } from '../game/looks';
import { chicagoHour } from '../core/clock';
import { M, solid } from '../game/art';
import { Builder } from '../game/builder';
import type { Game } from '../game/game';
import { free } from '../game/sites';
import { el } from '../ui/dom';
import type { Ladder } from '../player/climb';
import type { Room } from '../render/rooms';
import { U } from '../render/materials';
import { C } from '../world/classes';
import { Shape } from '../world/build/shape';
import { crown, FOOT } from './exteriors/robeyfar';
import { ease, Prints, words } from './shows/kit';
import { Blocks, board, Falling, ground, pin, rails, Threads, trees } from './table/city';
import { draw, line } from './table/cards';
import { L, moves, simple } from './table/light';
import { boom, Dust, tock } from './table/noise';
import { MOST, Out } from './table/out';
import { Reach } from './table/reach';
import { fingertip } from './table/finger';
import { Glow } from './table/glow';
import { carve, outside, thing, THINGS, toy, type Id } from './table/things';
import { Visitor } from './table/visitor';
import { AXIS, BX, BZ, DECK, DOOR, FLOOR, GALLERY, GLASS, HIGH, INNER, LIFT, R, RIM, RUNG, RY, SCALE, side, STREET, TABLE, TALL, TINY, TURN, onTable } from './table/plan';
import { BULB, CHAIR, DESK, furnished, inward, lampShape, LENS, magnify, pane, setClock, SHELF, slot, swing, type Furnished } from './table/room';

type XZ = [number, number];
const A = new THREE.Vector3(), HOURS = ['morning', 'noon', 'sunset', 'night'] as const;
const { cos, sin, PI, hypot, min, max } = Math;

/** Back in ten minutes: a room in the lantern of The Robey, and the city on a table. */
export class Lantern {
  /** The room, its floor in the origin. Seen from outside it is TINY. */
  readonly room = new THREE.Group();
  /** What stands around the lantern and is not there for whoever is in it. */
  readonly around = new THREE.Group();
  readonly map = { value: null as THREE.Texture | null };
  inside = false;
  things!: Furnished; lamp!: THREE.Mesh; blocks!: Blocks; threads!: Threads; private falling2!: Falling; private pin!: THREE.Mesh;
  private slow: Generator<void> | null = null; private built = false; private stored = false; private ajar = 0.55; want = 0.55; private clockT = 0; readonly crown: THREE.Mesh;
  readonly card: THREE.CanvasTexture;
  /** What hangs over the city: hands. */
  readonly sky = new THREE.Group();
  readonly glow = new Glow(); readonly out: Out; readonly reach = new Reach(this); readonly dust = new Dust(); readonly visitor: Visitor;
  /** The small things, wherever they are, and the one in the player's hand. */
  readonly toys = new Map<Id, THREE.Mesh>(); carry: Id | null = null; last: Id | null = null; bigHeld: THREE.Mesh | null = null;
  /** How much darker it is while somebody reaches, how close a finger is to the tiny lantern, and how the room trembles. */
  dark = 0; tipped = 0; shake = 0; private tip: THREE.Mesh | null = null; private falling: { id: Id; x: number; z: number; a: number; t: number } | null = null; private text = '';
  private walls = new Builder(AXIS[0], FLOOR, AXIS[1], 0); private light: Room = { x: AXIS[0], z: AXIS[1], a: 0, hx: INNER, hz: INNER, y0: FLOOR - 0.1, y1: FLOOR + HIGH + 1.6, color: 0xffd9a0, level: 0.4, keep: 0.45 };

  constructor(readonly g: Game) {
    this.out = new Out(g); this.visitor = new Visitor(this); this.sky.add(this.out.root, this.dust.mesh);
    const e = document.createElement('canvas'); e.width = 384; e.height = 256; this.card = new THREE.CanvasTexture(e); this.card.colorSpace = THREE.SRGBColorSpace; this.card.anisotropy = 8;
    const S = new Shape(); S.at(...FOOT, 0); crown(S, true); this.crown = solid(S); this.around.add(this.crown, this.glow.root);
    this.room.position.set(AXIS[0], FLOOR, AXIS[1]); this.room.scale.setScalar(TINY);
    // Walls, floor and furniture for whoever is inside. They only exist then: outside there is a lantern of a meter.
    const B = this.walls, oct = (r: number): XZ[] => Array.from({ length: 8 }, (_, i) => [cos(TURN + (i * PI) / 4) * r, sin(TURN + (i * PI) / 4) * r]), o = oct(R - 0.02);
    B.floors.poly(oct(R + 0.6).map(([x, z]) => [AXIS[0] + x, AXIS[1] + z]), FLOOR, 0.4, C.BOARDWALK);
    for (let i = 0; i < 8; i++) { const p = o[i], q = o[(i + 1) % 8], out = (k: XZ): XZ => [k[0] * 1.16, k[1] * 1.16]; B.block([p, q, out(q), out(p)], -0.5, HIGH + 2.5); }
    B.block(oct(R + 0.3), HIGH + 0.3, HIGH + 1.4);
    B.block([[-BX - RIM, -BZ - RIM], [BX + RIM, -BZ - RIM], [BX + RIM, BZ + RIM], [-BX - RIM, BZ + RIM]], 0, TABLE + 0.5);
    const box = (i: number, d: number, u: number, deep: number, w: number, h: number) => { const f = (a: number, b: number): XZ => { const p = pane(i, u + b * w / 2, 0, d + a * deep / 2); return [p[0], p[2]]; }; B.block([f(-1, -1), f(1, -1), f(1, 1), f(-1, 1)], 0, h); };
    box(DESK.i, DESK.d, 0, 0.62, 1.5, 1.3); box(SHELF.i, SHELF.d, 0, 0.36, SHELF.w, 1.4); B.post(CHAIR.x, CHAIR.z, 0.26, 0, 1.3);
  }

  /** Close enough for the room to be made, a few milliseconds in every frame. */
  private *make(): Generator<void> {
    const g = this.g, lite = g.world.lite || g.hud.touch; simple(lite);
    this.things = furnished(this.card); const T = this.things; yield;
    this.lamp = lampShape(); T.group.add(this.lamp); moves(this.lamp, T.group); this.room.add(T.group); yield;
    this.blocks = new Blocks(g, lite); this.room.add(this.blocks.mesh);
    const it = ground(g, lite); for (;;) { const r = it.next(); if (r.done) { this.map.value = r.value; break; } yield; }
    this.room.add(board(this.map)); yield;
    const tr = trees(g, lite); for (;;) { const r = tr.next(); if (r.done) { this.room.add(r.value); break; } yield; }
    const F = (g as unknown as { trains?: { fleet: never; lines: never[] } }).trains; if (F) this.room.add(rails(F.lines)); this.threads = new Threads(() => F); this.falling2 = new Falling(lite ? 500 : 1400); this.pin = pin(); this.room.add(this.threads.mesh, this.falling2.mesh, moves(this.pin, this.room)); yield;
    for (const t of THINGS) { const it = carve(t.id); for (;;) { const r = it.next(); if (r.done) { const m = toy(r.value); m.scale.setScalar(1 / SCALE); this.toys.set(t.id, m); this.room.add(moves(m, this.room)); break; } yield; } }
    this.tip = fingertip(pick(SKIN, g.store.data.look.skin).color); this.room.add(this.tip); this.layout(); this.write(); yield;
  }
  get ready() { return this.built && this.blocks.done; }

  get held() { return this.carry ? this.toys.get(this.carry)! : null; }
  /** Every small thing in its place: on the shelf, or where it stands in the city. */
  layout() {
    THINGS.forEach((t, i) => {
      const m = this.toys.get(t.id), p = this.out.get(t.id) ?? (this.falling?.id === t.id ? this.falling : null); if (!m || this.carry === t.id) return;
      if (p) { const [x, z] = onTable(p.x, p.z); m.scale.setScalar(1 / SCALE); m.position.set(x, TABLE + this.blocks.roof(p.x, p.z, t.foot) * TALL, z); m.rotation.y = p.a; } else { const [x, y, z] = slot(i), k = magnify(t); m.scale.setScalar(k); m.position.set(x, y + LENS.y - (t.high / 2) * k, z); m.rotation.y = inward(SHELF.i) + PI / 2 - 0.35; }
    });
  }
  /** Let go of something over a point of the city. A second later it is there. */
  drop(id: Id, x: number, z: number, a: number) { tock(); this.last = id; this.falling = { id, x: Math.round(x / 4) * 4, z: Math.round(z / 4) * 4, a, t: 0.92 }; this.carry = null; this.layout(); }
  lift(id: Id) { this.last = id; this.out.take(id); audio.tone(300, 0.08, 0.05, 'triangle', 0, 0.002, 520); this.arm(id); }
  /** The large one in the large hand. */
  arm(id: Id | null) { if (this.bigHeld) { this.sky.remove(this.bigHeld); this.bigHeld = null; } if (id) { const it = carve(id); let r = it.next(); while (!r.done) r = it.next(); this.bigHeld = outside(r.value); this.sky.add(this.bigHeld); } }
  private land() {
    const f = this.falling!, g = this.g, c = g.store.data.counts; this.falling = null; const wet = !thing(f.id).floats && this.out.offshore(f.x, f.z), p = this.out.put(f.id, f.x, f.z, f.a, this.blocks?.roof(f.x, f.z, thing(f.id).foot) ?? 0); this.out.hurry(); this.arm(null); if (this.built) this.layout();
    const d = hypot(f.x - g.player.x, f.z - g.player.z); boom(d, this.inside ? 1 : 0); this.dust.go(p.x, max(p.y, 0), p.z, thing(f.id).foot * 1.25); this.shake = this.inside ? 1 : 0;
    c['table.boom'] = (c['table.boom'] ?? 0) + 1; c['table.last'] = THINGS.findIndex((t) => t.id === f.id) + 1; if (wet) c[`table.wet.${f.id}`] = 1; else delete c[`table.wet.${f.id}`]; g.store.touch(); g.quests.step('table', 2);
    if (wet) g.hud.say('That does not float. It will be back on the shelf.', 4);
  }
  /** A new card for every visit. */
  write(count = false) { const g = this.g, l = line(g, this.out, count); this.text = l; const c = (this.card.image as HTMLCanvasElement).getContext('2d')!; draw(c, l); this.card.needsUpdate = true; }

  update(dt: number, d: number) {
    const g = this.g; this.out.update(dt); this.dust.update(dt); this.visitor.update(dt); this.shake = max(0, this.shake - dt * 0.55);
    if (this.falling && (this.falling.t -= dt) <= 0) this.land();
    if (!this.built && d < 90) { this.slow ??= this.make(); const t0 = performance.now(); do { if (this.slow!.next().done) { this.built = true; this.slow = null; this.place(0); this.home(); this.place(this.tour!); } } while (!this.built && performance.now() - t0 < 4); }
    { const c = g.stage.camera.position; this.glow.update(dt, hypot(c.x - AXIS[0], c.y - FLOOR, c.z - AXIS[1]), !this.inside); }
    if (!this.built) return;
    this.blocks.update();
    this.room.visible = this.inside || d < 90;
    // Far away the graphics chip gets its memory back. three.js loads it again when the room is next in sight.
    if (this.room.visible) this.stored = true; else if (this.stored && d > 500) { this.stored = false; this.map.value?.dispose(); this.room.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose(); }); }
    if (!this.room.visible) return;
    this.shine(dt); if (!this.reach.on) this.travel(dt);
    if (this.carry && !this.reach.on) { const h = g.avatar.hand(0), m = this.held!; g.avatar.carrying = { hands: [[0.34, 1.12, 0.16], null] }; A.set(0.012, -0.10, -0.03).applyMatrix4(h.matrixWorld).sub(this.room.position); m.scale.setScalar(1 / SCALE); m.position.copy(A); m.rotation.y = g.player.yaw; }
    if (this.inside || d < 30) this.threads.update(dt);
    { const c = g.stage.conditions; this.falling2.update(c.snow, c.rain); const v = g.garage.riding ? null : g.garage.current; this.pin.visible = !!v; if (v) { const [x, z] = onTable(v.x, v.z); this.pin.position.set(max(-BX, min(BX, x)), TABLE, max(-BZ, min(BZ, z))); } }
    // Whoever has gone by map, by vehicle or through a wall is not in it any more.
    if (this.inside && !g.act && (hypot(g.player.x - AXIS[0], g.player.z - AXIS[1]) > R + 0.6 || g.player.y < FLOOR - 1 || g.player.y > FLOOR + HIGH)) { this.swap(false); const P = g.player; if (P.y > FLOOR + HIGH) { P.y = g.world.floor(P.x, P.z, RY + 2).y; P.eyeY = P.y + 1.66; P.vy = 0; g.rig.cut(); } /* R puts one on top of what is not there any more */ return; }
    this.ajar += (this.want - this.ajar) * (1 - Math.exp(-4 * dt)); swing(this.things.door, this.ajar); this.things.steam.visible = this.inside;
    if ((this.clockT -= dt) < 0) { this.clockT = 5; setClock(this.things.face, chicagoHour(g.stage.conditions.time) - 1 / 6); }
  }

  /** Where the lamp stands on its rail: 0 to 1 once around the table, from the south-west corner on. */
  spot = 0;
  place(k: number) {
    const x = BX + RIM + 0.055, z = BZ + RIM + 0.055, l = [2 * x, 2 * z, 2 * x, 2 * z], sum = 4 * (x + z); let s = (((k % 1) + 1) % 1) * sum, i = 0; while (s > l[i]) { s -= l[i]; i = (i + 1) % 4; }
    const [px, pz, a] = i === 0 ? [-x + s, z, -PI / 2] : i === 1 ? [x, z - s, 0] : i === 2 ? [x - s, -z, PI / 2] : [-x, -z + s, PI];
    this.spot = k; this.lamp.position.set(px, TABLE - 0.03, pz); this.lamp.rotation.y = a;
    L.uLamp.value.set(px + cos(a) * BULB[0], TABLE - 0.03 + BULB[1], pz - sin(a) * BULB[0], L.uLamp.value.w);
  }

  private pace = 0; private tour: number | null = null;
  /** Which hour the lamp stands for: 0 morning, 1 noon, 2 evening, 3 night. It is at home at a corner of the table, where nobody needs to stand to reach over it: south-east, south-west,
   *  north-west and north-east, as the sun goes. */
  private get hour() { const g = this.g, h = chicagoHour(g.stage.conditions.time); return g.settings.time === 'live' ? (h < 4 || h > 20.5 ? 3 : h < 11 ? 0 : h < 16.5 ? 1 : 2) : HOURS.indexOf(g.settings.time); }
  /** Send it to the corner of an hour, `on` always forwards. */
  private send(i: number, on: boolean) { const X = BX + RIM + 0.055, Z = BZ + RIM + 0.055, at = [X, 0, 2 * X + Z, X + Z][i] / (2 * (X + Z)); let d = at - this.spot; d -= on ? Math.ceil(d) : Math.round(d); this.tour = this.spot + d; }
  home() { this.send(this.hour, false); }
  /** Push it on to the next corner: the sun outside goes with it. */
  push() {
    const g = this.g, i = (this.hour + 1) % 4; this.send(i, true);
    g.outdoors({ time: HOURS[i] }); g.store.data.counts['table.lamp'] = 1; g.store.touch(); audio.play('mount', 0.6); g.hud.say(`${['Morning', 'Noon', 'Evening', 'Night'][i]}, by the lamp. ${g.hud.how('N goes back to Chicago time.', 'Menu, then Settings goes back to Chicago time.')}`, 5);
  }
  private travel(dt: number) { if (this.tour === null) return; const d = this.tour - this.spot; this.pace += (max(-0.16, min(0.16, d * 2.2)) - this.pace) * (1 - Math.exp(-4 * dt)); this.place(this.spot + this.pace * dt); if (Math.abs(d) < 0.002) { this.tour = null; this.pace = 0; } }
  /** The lamp comes along on its rail to where somebody works. */
  follow(dt: number, x: number, z: number) {
    this.tour = null;
    const X = BX + RIM + 0.055, Z = BZ + RIM + 0.055, sum = 4 * (X + Z), to = [[Z - z, x + X], [X - x, 2 * X + Z - z], [z + Z, 2 * X + 2 * Z + X - x], [x + X, 4 * X + 2 * Z + z + Z]].reduce((a, b) => (b[0] < a[0] ? b : a))[1] / sum; let d = to - this.spot; d -= Math.round(d);
    this.pace += (max(-0.11, min(0.11, d * 1.6)) - this.pace) * (1 - Math.exp(-3 * dt)); if (Math.abs(this.pace) > 1e-5) this.place(this.spot + this.pace * dt);
  }
  dim = 1;
  private shine(dt: number) {
    this.dim += ((1 - 0.34 * this.dark) * (1 - 0.86 * this.tipped) - this.dim) * (1 - Math.exp(-5 * dt)); if (this.tip) { this.tip.visible = this.tipped > 0.01; (this.tip.material as THREE.ShaderMaterial).uniforms.uClose.value = this.tipped; }
    const n = U.uNight.value, day = 1 - n, c = this.g.stage.conditions.cloud ?? 0;
    L.uSky.value.copy(U.uSkyMid.value).multiplyScalar(0.55 * day + 0.10); L.uSky.value.r += 0.014 * n; L.uSky.value.g += 0.017 * n; L.uSky.value.b += 0.03 * n; L.uSky.value.multiplyScalar((0.5 + 0.5 * this.dim) * (1 - 0.45 * n * this.dark));
    L.uSunC.value.copy(U.uSunCol.value).multiplyScalar(1.15 * day * (1 - 0.85 * c) * max(0, min(1, U.uSunDir.value.y * 6)) * this.dim); L.uLamp.value.w = (0.62 + 0.30 * n) * (1 - this.dark * (0.12 + 0.82 * n)) * (1 - 0.8 * this.tipped);
    this.light.level = 0.2 + 0.28 * n;
  }

  /** In through the little door, or out of it. The lens goes up to the lantern until its panes fill the picture. In that moment the room becomes as large as it is for whoever is in it:
   *  nobody sees it, because everything close by keeps its place in the picture, and the city is too far away to tell. */
  go(on: boolean) {
    const g = this.g, P = g.player, cam = g.stage.camera, [dx, dz] = side(DOOR), O = this.room.position, long = on ? 3.3 : 2.1, turn = on ? 2.05 : 0.95, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // The way in metres of the room: from where the lens is, along the axis of the door, to the eyes of somebody who has just come in.
    const at = V(dx * 2.15, 1.62, dz * 2.15), gate = V(dx * 5.4, 1.9, dz * 5.4), mid = V(dx * 9, 3.0, dz * 9), k = on ? TINY : 1, from = cam.position.clone().sub(O).divideScalar(k), start = cam.quaternion.clone(), a = V(0, 0, 0), b = V(0, 0, 0), look = V(0, 0, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const out = V(dx * 1.55 / TINY, (GALLERY.y + 1.66 - GLASS.y0) / TINY, dz * 1.55 / TINY), way = on ? [from, mid, gate, at] : [from, at, gate, out];
    let t = 0, over = false; P.vx = P.vz = 0; audio.play('creak', 0.5);
    const land = (full: boolean) => { if (over) return; over = true; this.want = 0.55; if (!full) this.swap(false); };
    g.act = {
      title: on ? 'Department of Small Things' : '', keys: [], music: 'none', pose: () => { g.avatar.root.visible = false; },
      update: (dt) => {
        t = min(long, t + dt); this.want = 1; P.vx = P.vy = P.vz = 0;
        if (t >= turn && this.inside !== on) { this.swap(on); if (on) this.stand(P, dx * 2.15, dz * 2.15, FLOOR, Math.atan2(dx, dz)); else this.stand(P, dx * 1.55, dz * 1.55, RY + GALLERY.y, Math.atan2(-dx, -dz)); }
        if (t >= long) { g.act = null; land(true); g.rig.cut(); audio.play('door', 0.25); if (on) this.entered(); }
      },
      view: (_dt, c) => {
        // A smooth way through the four points; `turn` is when it passes the gate.
        const u = t < turn ? ease(t, 0, turn) * 2 : 2 + ease(t, turn, long), i = min(2, Math.floor(u)), f = u - i, p = way[Math.max(0, i - 1)], r = way[i], s = way[i + 1], w = way[min(3, i + 2)];
        for (const e of ['x', 'y', 'z'] as const) a[e] = r[e] + 0.5 * f * (s[e] - p[e] + f * (2 * p[e] - 5 * r[e] + 4 * s[e] - w[e] + f * (3 * (r[e] - s[e]) + w[e] - p[e])));
        const n = on ? ease(t, 0, 1.1) : ease(t, 0, 0.8); look.set(on ? 0 : dx * 40, on ? 1.0 + 0.62 * ease(t, turn, long) : 1.7, on ? 0 : dz * 40); if (on) look.addScaledVector(b.set(-dx * 6, 0, -dz * 6), ease(t, turn, long));
        c.position.copy(a).multiplyScalar(this.inside ? 1 : TINY).add(O); q.setFromRotationMatrix(m.lookAt(a, look, b.set(0, 1, 0))); c.quaternion.copy(start).slerp(q, n);
        return 'all';
      },
      cancel: () => land(false),
    };
  }
  /** Put the player somewhere in the frame of the lantern. */
  private stand(P: Game['player'], x: number, z: number, y: number, yaw: number) { P.place(AXIS[0] + x, AXIS[1] + z, yaw); P.y = y; P.eyeY = y + 1.66; P.pitch = 0; P.grounded = true; }
  private entered() { const g = this.g, c = g.store.data.counts; for (const t of THINGS) if (c[`table.wet.${t.id}`]) { delete c[`table.wet.${t.id}`]; this.out.take(t.id); } c['table.visits'] = (c['table.visits'] ?? 0) + 1; g.store.touch(); this.layout(); g.quests.step('table', 1); g.hud.line('Card on a string', this.text); }
  /** What one can do in the room. */
  offer() {
    const g = this.g, P = g.player, u = P.x - AXIS[0], v = P.z - AXIS[1], [c, s] = side(SHELF.i), deep = INNER - SHELF.d - 0.18 - (u * c + v * s), l = -u * s + v * c;
    // The lamp only for whoever looks at it: the shelf and the table are close by.
    { const k = this.lamp.position, x = k.x - u, z = k.z - v, d = hypot(x, z); if (this.tour === null && !this.carry && d < 0.95 && (-sin(P.yaw) * x - cos(P.yaw) * z) / (d || 1) > 0.88) { g.prompts.offer({ label: 'Push the lamp on', dist: 0.1, act: () => this.push() }); return; } }
    if (deep > -0.1 && deep < 0.95 && Math.abs(l) < SHELF.w / 2 + 0.2) {
      if (this.carry) { const id = this.carry; g.prompts.offer({ label: `Put ${thing(id).a} back`, dist: deep, act: () => { this.carry = null; g.avatar.carrying = null; this.layout(); tock(); } }); return; }
      let best = -1, bd = 0.42; THINGS.forEach((t, i) => { const d = Math.abs((i - 2.5) * 0.3 - l); if (!this.out.has(t.id) && this.falling?.id !== t.id && d < bd) { bd = d; best = i; } });
      if (best >= 0) { const t = THINGS[best]; g.prompts.offer({ label: `Take ${t.a}`, dist: deep, act: () => { if (this.out.list.length >= MOST) { g.hud.say('Three are out already. Fetch one back first.', 3); audio.play('nope'); return; } this.carry = t.id; this.last = t.id; audio.play('pop', 0.4); } }); return; }
    }
    const x = max(0, Math.abs(u) - BX - RIM), z = max(0, Math.abs(v) - BZ - RIM), d = hypot(x, z); if (d < 0.85) g.prompts.offer({ label: this.carry ? `Hold ${thing(this.carry).a} over the city` : 'Reach over the table', dist: d, act: () => { g.avatar.carrying = null; this.arm(this.carry); this.reach.start(); } });
  }
  /** Out of it at once, without a way: a teleport, or the ground was unloaded. */
  leave() { if (this.inside) this.swap(false); }

  /** The room takes the place of the lantern, or the other way round. */
  swap(on: boolean) {
    if (on === this.inside) return;
    const W = this.g.world, B = this.walls; this.inside = on; if (on) this.write(true); else { if (this.carry) { this.carry = null; this.g.avatar.carrying = null; this.layout(); } this.tipped = 0; }
    this.room.scale.setScalar(on ? 1 : TINY); this.around.visible = !on;
    if (on) { W.collision.add(B.solids); W.walks.add(B.floors); this.g.rooms.add(this.light); } else { W.collision.remove(B.solids); W.walks.remove(B.floors); this.g.rooms.remove(this.light); }
  }
}

/** For the suites. */
export let lantern: Lantern;
export function table(g: Game) {
  const T = (lantern = new Lantern(g)), P = g.player, [ax, az] = AXIS, [dx, dz] = side(DOOR), IRON = 0x3c4644, { y, r0, r1 } = GALLERY, ladder: Ladder = { x: ax + dx * RUNG, z: az + dz * RUNG, y0: RY + DECK, y1: RY + y, yaw: Math.atan2(dx, dz) };
  Object.assign(g, { table: T });
  /** Where something of it stands, as people would say it. */
  const street = (p: { x: number; z: number }) => { const l = g.atlas.near(p.x, p.z, 400)[0]; return l ? `on ${g.atlas.label(l.s, p.x, p.z).name.replace(/^[NSEW] /, '')}` : 'out on the lake'; };
  g.quests.add({ id: 'table', name: 'Back in ten minutes', xp: 400, x: STREET[0], z: STREET[1] + 1, look: [STREET[0], STREET[1] - 3], what: 'Somebody works late in the lantern on top of The Robey. Go up and see.',
    get steps() { const p = T.out.list[T.out.list.length - 1]; return ['The Department of Small Things. The city is on the table. Touch nothing.', p ? `Something large now stands ${street(p)}. Go and look at it from the street.` : 'The city is on the table in the lantern of The Robey, and the shelf is open.']; }, done: 'The shelf in the lantern of The Robey is still open. The city has not complained.' });
  g.news.add({ id: 'table', ad: 'DEPT. OF SMALL THINGS will be back in ten minutes.', head: () => { const p = T.out.list[T.out.list.length - 1]; if (!p) return 'CITY REPORTS NOTHING UNUSUAL ON ITS ROOFS'; return `${thing(p.id).caps}, ${Math.round((thing(p.id).high * 3.281) / 10) * 10} FEET, APPEARS ${street(p).toUpperCase()}. RESIDENTS CALM.`; } });
  g.sites.add({ id: 'table', x: ax, z: az, r: 'chunk', build() {
    const B = new Builder(ax, RY, az, 0), S = B.draw, n = 24, p = (i: number, r: number, h: number) => { const a = TURN + (i / n) * 2 * PI; return [cos(a) * r, h, sin(a) * r]; }, face = Math.atan2(dz, dx), gap = (i: number) => Math.abs(Math.sin((TURN + (i / n) * 2 * PI - face) / 2)) < 0.145;
    // The gallery: iron grating around the foot of the lantern, on brackets, with a railing that is open where the ladder comes up.
    for (let i = 0; i < n; i++) {
      S.quad(p(i, r1, y - 0.09), p(i, r1, y + 0.02), p(i + 1, r1, y + 0.02), p(i + 1, r1, y - 0.09), IRON, M.GLOSS, true); if (i % 3 === 0) S.beam(p(i, r1 - 0.06, y - 0.05), p(i, 1.45, y - 1.5), 0.05, IRON);
      const q = [p(i, r0 - 0.25, y), p(i + 1, r0 - 0.25, y), p(i + 1, r1, y), p(i, r1, y)].map((v) => B.world(v[0], v[1], v[2])); B.floors.quad(q[0], q[1], q[2], q[3], 0.1, C.DECK);
      if (gap(i + 0.5)) continue;
      const a = p(i, r1 - 0.03, y), b = p(i + 1, r1 - 0.03, y); for (const h of [1.02, 0.55]) S.beam([a[0], y + h, a[2]], [b[0], y + h, b[2]], 0.035, IRON); if (i % 2 === 0 || gap(i - 0.5)) S.beam(a, [a[0], y + 1.02, a[2]], 0.04, IRON); if (gap(i + 1.5)) S.beam(b, [b[0], y + 1.02, b[2]], 0.04, IRON); B.fence(a[0], a[2], b[0], b[2], y - 0.3, y + 1.02);
    }
    // Bars with gaps between them: from the street the light of the lantern comes through.
    for (let i = 0; i < 96; i++) { const a = (i / 96) * 2 * PI, c = cos(a), q = sin(a); S.beam([c * r0, y - 0.02, q * r0], [c * r1, y - 0.02, q * r1], 0.028, IRON); } for (const r of [r0 + 0.02, 1.3, 1.62]) for (let i = 0; i < n; i++) { const a = p(i, r, y - 0.03), b = p(i + 1, r, y - 0.03); S.beam(a, b, 0.032, IRON); }
    // The ladder, in a cage of hoops: eleven metres up from the terrace.
    const at = (u: number, h: number, v: number) => [dx * (RUNG + u) - dz * v, h, dz * (RUNG + u) + dx * v];
    for (const v of [0.21, -0.21]) { S.beam(at(0.16, DECK, v), at(0.16, y + 0.9, v), 0.05, IRON); S.beam(at(0.16, y + 0.9, v), at(-0.28, y + 0.9, v), 0.05, IRON); for (let h = DECK + 1; h < y; h += 2.4) S.beam(at(0.16, h, v), at(h < 49 ? -0.1 : h < 53 ? -0.75 : -0.3, h, v), 0.04, IRON); }
    for (let h = y - 0.12; h > DECK; h -= 0.3) S.beam(at(0.16, h, -0.21), at(0.16, h, 0.21), 0.033, IRON);
    const hoop = (k: number): [number, number] => { const a = (k / 10) * PI; return [0.16 + sin(a) * 0.72, cos(a) * 0.4]; };
    for (let h = DECK + 2.6; h < y + 0.9; h += 1.05) for (let k = 0; k < 10; k++) { const [u, v] = hoop(k), [u1, v1] = hoop(k + 1); S.beam(at(u, h, v), at(u1, h, v1), 0.03, IRON); } for (const k of [2, 4, 6, 8]) { const [u, v] = hoop(k); S.beam(at(u, DECK + 2.6, v), at(u, y + 0.75, v), 0.022, IRON); }
    // A brass plate beside the way in from the street, among those of the hotel.
    const sign = new Prints(512, 160), pl = sign.paint(496, 144, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#caa257'); q.addColorStop(0.45, '#f1dc9c'); q.addColorStop(1, '#b38a3f'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.strokeStyle = '#5b421a'; c.lineWidth = 4; c.strokeRect(7, 7, w - 14, h - 14); words(c, 'DEPARTMENT OF SMALL THINGS', w / 2, h * 0.38, w * 0.86, h * 0.3, '#3a2810', 800); words(c, 'ALL THE WAY UP, THEN A LADDER', w / 2, h * 0.7, w * 0.7, h * 0.2, '#3a2810', 700); }), sx = STREET[0] - ax + 2.62, sz = 1046.65 + 0.31 - az;
    sign.quad(pl, [sx, 1.42, sz], [sx + 0.62, 1.42, sz], [sx + 0.62, 1.6, sz], [sx, 1.6, sz]);
    g.ladders.put(ladder);
    const root = B.built({ extra: [sign.mesh(0.12)], dispose: () => { g.ladders.take(ladder); T.leave(); } }); T.around.add(root.root!); root.root = undefined;
    return { ...root, dispose: () => { root.dispose!(); for (const o of [...T.around.children]) if (o !== T.crown && o !== T.glow.root) { T.around.remove(o); free(o); } } };
  } });
  const all = new THREE.Group(); all.add(T.around, T.room); g.stage.scene.add(all, T.sky); all.visible = false;

  const lift = (to: [number, number, number], h: number) => {
    let t = 0, gone = false; const veil = el('div', 'liftveil'); document.body.append(veil); requestAnimationFrame(() => veil.classList.add('on')); audio.play('door', 0.6);
    const off = () => { veil.classList.remove('on'); setTimeout(() => veil.remove(), 700); };
    g.act = { title: 'Elevator', keys: [], music: 'none', update: (dt) => {
      const was = t; t += dt; P.vx = P.vz = 0;
      if (was < 0.5 && t >= 0.5) audio.tone(58, 0.10, 1.5, 'sine', 0, 0.3, 74);
      if (!gone && t > 1.9) { gone = true; g.act = null; off(); audio.play('chime', 0.7); g.arrive(to[0], to[1], to[2], 0, h); g.settled = true; }
    }, pose: (dt) => { g.avatar.root.position.set(P.x, P.y, P.z); g.avatar.update(dt, 'stand', 0); }, cancel: off };
  };
  g.each.push((dt) => {
    const d = hypot(P.x - ax, P.z - az), live = g.sites.live.has('table'); all.visible = d < 1500 && (live || T.inside);
    T.update(dt, hypot(d, P.y - FLOOR));
    if (g.act || !g.garage.walking || P.climb || d > 40) return;
    const near = (x: number, z: number, h: number) => (Math.abs(P.y - h) < 1.2 ? hypot(P.x - x, P.z - z) : 99);
    let q = near(STREET[0], STREET[1] - 0.8, RY); if (q < 2.2) g.prompts.offer({ label: 'Elevator to the roof', dist: q, act: () => lift(LIFT, RY + DECK) });
    q = near(LIFT[0] - 0.8, LIFT[1], RY + DECK); if (q < 1.6) g.prompts.offer({ label: 'Elevator to the street', dist: q, act: () => lift([STREET[0], STREET[1], PI], g.world.surface(STREET[0], STREET[1]).y) });
    if (T.inside) { q = near(ax + dx * INNER, az + dz * INNER, FLOOR); if (q < 1.15) g.prompts.offer({ label: 'Go out', dist: q, act: () => T.go(false) }); T.offer(); return; }
    q = near(ax + dx * 1.2, az + dz * 1.2, RY + y); if (q < 1.1 && T.ready) g.prompts.offer({ label: 'Go in', dist: q, act: () => T.go(true) });
  });
}
