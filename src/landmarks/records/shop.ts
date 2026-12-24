import * as THREE from 'three';
import { DOING, drift, Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { M, PANE, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import type { Built } from '../../game/sites';
import { geometry } from '../../render/models';
import { WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { dice, Face, Prints, rod, tone, words } from '../shows/kit';
import type { Book } from './book';
import { type Looks, type Piece, pressing, SLEEVE, title } from './disc';
import { SPOTS } from './spots';
import { plays } from './things';

/** Maxine's shop on Belmont. Long ago somebody built a storefront onto the front of an old apartment house, all of seven feet deep, as many streets here have them: there is room for the records and for one person, and that is Maxine.
 *  Its frame: +x out to the street, +z to the west, y is the floor. On its front, u runs from the left to the right as one sees it from the sidewalk. */
const { x: X0, z: Z0, w: W, deep: D, h: H } = SPOTS.shop, { sin, cos, PI, min, max } = Math;
export const shopAt = (g: Game) => new Builder(X0, g.world.surface(X0, Z0 + D - 0.3).y + 0.07, Z0, -PI / 2);
/** Where something is that stands at u on the front. */
const at = (u: number) => W / 2 - u;
/** The window: from, to, sill and head. */
export const WIN = { u0: 0.35, u1: 4.45, v0: 0.62, v1: 2.62 }, DOOR = { u0: 4.85, u1: 5.72, v1: 2.2 };
/** Stands: two rows of four, the lower one in front. */
export const STAND = (n: number) => { const i = n - 1, r = i > 3 ? 0 : 1; return { u: 0.72 + (i % 4) * 0.655, v: r ? 1.13 : 0.72, x: r ? D - 0.62 : D - 0.33 }; };
/** Maxine, her counter, and the clock on the wall behind her. */
export const MAX = { x: 0.68, u: 3.92 }, COUNTER = { x0: 1.12, x1: 1.62, u0: 3.28, u1: 4.6, v: 0.94 }, CLOCK = { x: 0.22, u: 3.17, v: 2.02 };
/** The middle of the platter on the counter. */
const PLATE = { x: 1.40, u: 3.66, v: COUNTER.v + 0.115 };
const PAINT = 0x274a43, TRIM = 0xd9a441, WOOD = 0x8a5a34, DARK = 0x1d211f, CREAM = 0xefe4cb;
/** A frame that stands up and faces the street, leaning back by `tip`. */
const facing = (x: number, v: number, u: number, tip = 0, turn = 0) => { const Y = new THREE.Vector3(cos(tip), sin(tip), 0), Z = new THREE.Vector3(sin(tip), -cos(tip), 0), X = new THREE.Vector3(0, 0, -1), m = new THREE.Matrix4().makeBasis(X, Y, Z); if (turn) m.multiply(new THREE.Matrix4().makeRotationY(turn)); return m.setPosition(x, v, at(u)); };

/** What the finale has hold of. */
export interface Scene { looks: Looks; platter: Looks; plate: THREE.Object3D; clock: THREE.Object3D; hands: THREE.Group; watch: THREE.Object3D; y: number }
export class Shop {
  scene: Scene | null = null;
  /** The clock is off its nail: 0 it hangs, 1 it is in Maxine's hands, 2 there is a watch on the nail. */
  clock: 0 | 1 | 2 = 0;
  constructor(private g: Game, private book: Book, private spins: () => boolean) {}

  build(): Built {
    const { g, book } = this, B = shopAt(g), S = B.draw, F = new Face(S, D, 0, W / 2, 0, -1), back = new Face(S, 0.2, 0, W / 2, 0, -1), r = dice(1986), art = new Prints(1024, 1024), pane = new Shape(), G = new Face(pane, D, 0, W / 2, 0, -1);
    const down = -0.75, done = g.quests.has('records');
    // ---- the shell
    F.rect(0, down, W, 0.02, 0.01, 0x8d8577, M.STONE);
    F.wall(0, 0.02, W, 2.86, 0, [{ u0: WIN.u0, u1: WIN.u1, v0: WIN.v0, v1: WIN.v1 }, { u0: DOOR.u0, u1: DOOR.u1, v0: 0.02, v1: DOOR.v1 }], PAINT, M.BOARDS, 0.13, tone(PAINT, 0.8), 0);
    for (const s of [1, -1]) { const z = (s * W) / 2; S.quad([s > 0 ? 0 : D, down, z], [s > 0 ? D : 0, down, z], [s > 0 ? D : 0, H, z], [s > 0 ? 0 : D, H, z], 0x9a5c46, M.BRICK); S.quad([s > 0 ? D : 0, 0, z - s * 0.12], [s > 0 ? 0 : D, 0, z - s * 0.12], [s > 0 ? 0 : D, 2.86, z - s * 0.12], [s > 0 ? D : 0, 2.86, z - s * 0.12], 0xc9b48c); }
    F.bar(-0.05, 2.86, W + 0.05, 3.42, -0.12, 0.09, tone(PAINT, 0.75), 0, ''); F.bar(-0.12, 3.42, W + 0.12, H, -0.2, 0.22, TRIM, 0, ''); F.bar(-0.02, 2.80, W + 0.02, 2.88, 0, 0.12, TRIM);
    S.quad([0, H - 0.06, W / 2], [D, H - 0.06, W / 2], [D, H - 0.06, -W / 2], [0, H - 0.06, -W / 2], 0x57534d, M.CONCRETE);
    for (const [a, b] of [[0.0, 0.24], [4.55, 4.75], [W - 0.32, W]] as const) { F.bar(a, 0.02, b, 2.80, 0, 0.07, tone(PAINT, 1.12)); F.bar(a - 0.02, 0.02, b + 0.02, 0.26, 0, 0.1, tone(PAINT, 0.8)); F.bar(a - 0.02, 2.62, b + 0.02, 2.80, 0, 0.1, TRIM); }
    for (const [a, b] of [[0.45, 2.3], [2.5, 4.35]] as const) { F.bar(a, 0.12, b, 0.5, 0, 0.03, tone(PAINT, 1.25), 0); F.bar(a + 0.08, 0.2, b - 0.08, 0.42, 0.02, 0.045, tone(PAINT, 0.95)); }
    F.bar(WIN.u0 - 0.04, WIN.v0 - 0.07, WIN.u1 + 0.04, WIN.v0, -0.1, 0.13, TRIM);
    for (const u of [WIN.u0, WIN.u1 - 0.05]) F.bar(u, WIN.v0, u + 0.05, WIN.v1, -0.1, -0.02, DARK); F.bar(WIN.u0, WIN.v1 - 0.05, WIN.u1, WIN.v1, -0.1, -0.02, DARK); F.bar(3.14, WIN.v0, 3.18, WIN.v1, -0.1, -0.03, DARK);
    G.rect(WIN.u0, WIN.v0, WIN.u1, WIN.v1, -0.06, 0xffffff);
    // ---- the door: shut, and it says why
    F.bar(DOOR.u0, 0.02, DOOR.u1, 0.72, -0.12, -0.07, tone(TRIM, 0.85), M.BOARDS); for (const [a, b, c, d] of [[DOOR.u0, 0.72, DOOR.u0 + 0.11, DOOR.v1], [DOOR.u1 - 0.11, 0.72, DOOR.u1, DOOR.v1], [DOOR.u0, DOOR.v1 - 0.12, DOOR.u1, DOOR.v1]]) F.bar(a, b, c, d, -0.12, -0.07, tone(TRIM, 0.85));
    G.rect(DOOR.u0 + 0.11, 0.72, DOOR.u1 - 0.11, DOOR.v1 - 0.12, -0.09, 0xffffff); rod(S, [F.p(DOOR.u0 + 0.06, 0.92, 0), F.p(DOOR.u0 + 0.06, 1.24, 0)], 0.013, 0xb98a3a, M.METAL, 6); for (const v of [0.93, 1.23]) rod(S, [F.p(DOOR.u0 + 0.06, v, 0), F.p(DOOR.u0 + 0.06, v, -0.08)], 0.01, 0xb98a3a, M.METAL, 5);
    // ---- inside: a floor, a wall full of records, more records
    S.quad([0.05, 0.02, W / 2 - 0.1], [D - 0.1, 0.02, W / 2 - 0.1], [D - 0.1, 0.02, -W / 2 + 0.1], [0.05, 0.02, -W / 2 + 0.1], 0x9a7448, M.PLANKS); S.quad([0.05, 2.8, -W / 2 + 0.1], [D - 0.1, 2.8, -W / 2 + 0.1], [D - 0.1, 2.8, W / 2 - 0.1], [0.05, 2.8, W / 2 - 0.1], 0xe5d8bc);
    B.floors.quad(B.world(0.1, 0.02, W / 2 - 0.1), B.world(D - 0.15, 0.02, W / 2 - 0.1), B.world(D - 0.15, 0.02, -W / 2 + 0.1), B.world(0.1, 0.02, -W / 2 + 0.1), 0.1);
    back.rect(0.1, 0.02, W - 0.1, 2.8, 0, 0xc9b48c);
    const SP = [0xb4453a, 0x3d6a86, 0xe3c98a, 0x4a7a5a, 0xdd8b4a, 0x6a4a72, 0xefe4cb, 0x2b2f38, 0xc97b8a, 0x8aa0a8, 0x7a5a3a, 0xd9b23f];
    const shelf = (u0: number, u1: number, v: number, x: number) => { back.bar(u0 - 0.03, v - 0.03, u1 + 0.03, v, 0, x + 0.02, WOOD, 0, 'b'); for (let u = u0; u < u1 - 0.02;) { const w = 0.012 + r() * 0.02, h = 0.30 + r() * 0.018; if (r() < 0.94) back.bar(u, v, min(u1, u + w), v + h, 0, x - r() * 0.03, SP[Math.floor(r() * SP.length)], 0, 'b'); u += w + 0.002; } };
    for (const v of [0.12, 0.5, 0.88, 1.26, 1.64, 2.02, 2.4]) shelf(0.22, 2.74, v, 0.3); for (const v of [1.64, 2.02, 2.4]) shelf(4.52, 5.98, v, 0.3); for (const v of [0.12, 0.5, 0.88, 1.26]) shelf(4.75, 5.98, v, 0.3);
    for (const u of [0.18, 1.46, 2.74, 4.48, 5.98]) back.bar(u, 0.02, u + 0.04, 2.76, 0, 0.32, WOOD);
    // Counter, till, record player.
    { const q = COUNTER, z0 = at(q.u1), z1 = at(q.u0), cz = (z0 + z1) / 2, w = z1 - z0; S.box((q.x0 + q.x1) / 2, q.v / 2 - 0.02, cz, q.x1 - q.x0 - 0.05, q.v - 0.04, w, tone(WOOD, 0.8), M.BOARDS, 'b'); S.box((q.x0 + q.x1) / 2, q.v - 0.02, cz, q.x1 - q.x0 + 0.04, 0.04, w + 0.06, WOOD);
      S.box(PLATE.x - 0.02, q.v + 0.05, at(PLATE.u) - 0.03, 0.36, 0.1, 0.46, 0x5b3a22, M.GLOSS); S.cyl(PLATE.x, at(PLATE.u), q.v + 0.1, q.v + 0.112, 0.152, 0.152, 26, 0xb9bcbf, M.METAL);
      rod(S, [[PLATE.x - 0.13, q.v + 0.1, at(PLATE.u) - 0.21], [PLATE.x - 0.13, q.v + 0.145, at(PLATE.u) - 0.21], [PLATE.x + 0.035, q.v + 0.137, at(PLATE.u) - 0.125], [PLATE.x + 0.06, q.v + 0.125, at(PLATE.u) - 0.105]], 0.006, 0xd5d8da, M.METAL, 5);
      S.box(q.x0 + 0.24, q.v + 0.09, at(4.33), 0.3, 0.18, 0.34, 0x3a3f42, M.GLOSS); S.box(q.x0 + 0.18, q.v + 0.24, at(4.33), 0.12, 0.14, 0.32, 0x3a3f42, M.GLOSS); S.box(q.x0 + 0.245, q.v + 0.25, at(4.33), 0.01, 0.06, 0.2, 0xf4e9c4, M.LIT); }
    // Two steps with eight little easels.
    for (const [x, v, wide] of [[D - 0.33, 0.72, 0.36], [D - 0.62, 1.13, 0.3]] as const) { S.box(x, v - 0.02, at(1.76), wide, 0.03, 2.78, WOOD); S.box(x + wide / 2 - 0.01, v - 0.05, at(1.76), 0.02, 0.1, 2.78, tone(WOOD, 1.2)); if (v > 1) S.box(x - 0.1, v / 2 + 0.1, at(1.76), 0.06, v - 0.4, 2.7, tone(WOOD, 0.6), M.BOARDS); }
    const list: Piece[] = [];
    for (let n = 1; n < 9; n++) {
      const q = STAND(n), z = at(q.u); for (const s of [1, -1]) { rod(S, [[q.x + 0.06, q.v + 0.03, z + s * 0.08], [q.x + 0.05, q.v, z + s * 0.08], [q.x - 0.07, q.v, z + s * 0.08], [q.x - 0.13, q.v + 0.24, z + s * 0.05]], 0.0045, 0xc9a24a, M.METAL, 4); }
      if (!book.has(n)) continue;
      const tip = 0.17, h = q.v + 0.008 + (SLEEVE / 2) * cos(tip); list.push({ n, what: 'sleeve', at: facing(q.x + 0.01, h, q.u, tip) });
      if (n < 8) list.push({ n, what: 'record', at: facing(q.x - 0.004, h, q.u + 0.155, tip, 0.35 * sin(n * 2.3)), spin: true });
    }
    // ---- words
    const sheet = (w: number, h: number, bg: string, rows: [string, number, string?][], edge = '') => art.paint(w, h, (c) => { c.fillStyle = bg; c.fillRect(-4, -4, w + 8, h + 8); if (edge) { c.strokeStyle = edge; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); } const sum = rows.reduce((a, q) => a + q[1], 0), pad = h * 0.1, k = (h - 2 * pad) / sum; let y = pad; for (const [t, s, ink] of rows) { words(c, t, w / 2, y + (s * k) / 2, w * 0.88, s * k * 0.98, ink ?? '#1f1b18', 800); y += s * k; } });
    art.on(F, art.paint(1000, 96, (c, w, h) => { c.fillStyle = '#20403a'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'MAXINE\u2019S RECORDS', w / 2, h / 2, w * 0.9, h * 0.98, '#e9b84f', 900); }), 0.35, 2.92, W - 0.35, 3.37, 0.1);
    art.on(F, done ? sheet(330, 250, '#f7efd9', [['ALL EIGHT ARE BACK.', 1.2, '#a5281d'], ['THANK YOU.', 1.2], ['REQUESTS: ASK', 0.8]], '#a5281d') : sheet(330, 250, '#f7efd9', [['WANTED', 1.7, '#a5281d'], ['MY OLD RECORDS.', 1.05], ['SOME OF THEM HAVE', 0.72], ['FOUND OTHER WORK.', 0.72]], '#a5281d'), 0.52, 1.80, 1.50, 2.54, -0.075);
    art.on(F, sheet(190, 130, '#f7efd9', [['FULL', 1.6, '#a5281d'], ['OCCUPANCY: 1', 0.9]]), DOOR.u0 + 0.2, 1.28, DOOR.u1 - 0.2, 1.62, -0.066);
    art.on(F, sheet(200, 46, '#274a43', [['614', 1, '#e9b84f']]), DOOR.u0 + 0.22, DOOR.v1 + 0.02, DOOR.u1 - 0.22, DOOR.v1 + 0.14, 0.008);
    for (let n = 1; n < 9; n++) { const q = STAND(n), on = book.has(n), f = new Face(S, q.x + (n > 4 ? 0.182 : 0.152), 0, W / 2, 0, -1), k = art.paint(190, 34, (c, w, h) => { c.fillStyle = on ? '#f7efd9' : '#d8c9a4'; c.fillRect(-4, -4, w + 8, h + 8); words(c, on ? title(n).toUpperCase() : 'OUT', w / 2, h / 2, w * 0.9, h * 0.9, on ? '#1f1b18' : 'rgba(60,40,20,0.55)', 800); }); art.on(f, k, q.u - 0.19, q.v - 0.088, q.u + 0.29, q.v - 0.012, 0.004); }
    // ---- the loudspeaker over the door, and one lamp
    { const u = (DOOR.u0 + DOOR.u1) / 2, v0 = 2.36, v1 = 2.76; F.bar(u - 0.3, v0, u + 0.3, v1, 0.05, 0.32, 0x7a4c28, M.GLOSS, ''); F.bar(u - 0.27, v0 + 0.03, u + 0.27, v1 - 0.03, 0.3, 0.326, 0xc7b083, M.FABRIC); F.ring(u, (v0 + v1) / 2, 0.115, 0.135, 0.326, 0.338, 0x7a4c28, M.GLOSS, 0, 1, 24); F.ring(u, (v0 + v1) / 2, 0, 0.03, 0.326, 0.334, 0x4a3a2a, 0, 0, 1, 12); for (const s of [-0.27, 0.24]) F.bar(u + s, v0 - 0.05, u + s + 0.03, v0, 0.04, 0.24, DARK); }
    rod(S, [F.p(2.4, 3.46, 0.1), F.p(2.4, 3.72, 0.3), F.p(2.4, 3.70, 0.62), F.p(2.4, 3.56, 0.72)], 0.016, DARK, 0, 6); { const [x, y, z] = F.p(2.4, 3.4, 0.72); S.cyl(x, z, y, y + 0.16, 0.19, 0.05, 14, PAINT); S.ball(x, y + 0.02, z, 0.06, 0.05, 0.06, 8, 0xffe6b0, M.LAMP); }
    // ---- the clock. One that knows what a record is may look twice.
    const mark = this.clock === 0; let clock: THREE.Object3D = new THREE.Group();
    const hands = new THREE.Group(), T = new Shape();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, l = i % 3 ? 0.006 : 0.014, k = 0.134; T.quad([0.008, sin(a) * (k - l) - cos(a) * 0.0036, -cos(a) * (k - l) - sin(a) * 0.0036], [0.008, sin(a) * k - cos(a) * 0.0036, -cos(a) * k - sin(a) * 0.0036], [0.008, sin(a) * k + cos(a) * 0.0036, -cos(a) * k + sin(a) * 0.0036], [0.008, sin(a) * (k - l) + cos(a) * 0.0036, -cos(a) * (k - l) + sin(a) * 0.0036], CREAM, 0, true); }
    const ticks = solid(T), needle = (l: number, w: number, x: number, h: number) => { const N = new Shape(); N.quad([x, -0.018, w], [x, -0.018, -w], [x, l, -w * 0.5], [x, l, w * 0.5], h, 0, true); const m = solid(N); m.castShadow = false; hands.add(m); return m; };
    needle(0.078, 0.0085, 0.013, CREAM); needle(0.118, 0.0065, 0.016, CREAM); needle(0.12, 0.0015, 0.019, 0xd8432f); const face = pressing([{ n: 8, what: 'record', at: facing(0, 0, 0).setPosition(0, 0, 0), blank: true }]).mesh; face.castShadow = false; clock.add(face, ticks, hands); clock.position.set(CLOCK.x + 0.012, CLOCK.v, at(CLOCK.u)); clock.visible = mark;
    S.ball(CLOCK.x - 0.005, CLOCK.v, at(CLOCK.u), 0.012, 0.004, 0.004, 5, 0x8a8f92, M.METAL);
    const V = new Shape(); V.tube([[0.02, 0, 0], [0.028, -0.03, 0.017], [0.026, -0.10, 0.02], [0.02, -0.17, 0.0], [0.026, -0.10, -0.02], [0.028, -0.03, -0.017], [0.02, 0, 0]], [0.004, 0.005, 0.006, 0.006, 0.006, 0.005, 0.004], 5, 0x5a3322); V.cylZ(0.03, -0.17, 0, 0.02, 0.006, 12, 0xc9a24a, M.METAL); const watch = solid(V); watch.position.set(CLOCK.x, CLOCK.v, at(CLOCK.u)); watch.visible = this.clock === 2;
    // ---- all of it
    const wall = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1);
    wall(D - 0.2, -W / 2, D + 0.02, W / 2, down, H); wall(0, W / 2 - 0.14, D, W / 2, down, H); wall(0, -W / 2, D, -W / 2 + 0.14, down, H); wall(-0.02, -W / 2, D, W / 2, 2.84, H); wall(-0.02, -W / 2, D, W / 2, down, 0.01);
    wall(D - 0.8, at(3.16), D - 0.2, at(0.3), 0, 1.4); wall(COUNTER.x0, at(COUNTER.u1), COUNTER.x1, at(COUNTER.u0), 0, COUNTER.v); B.block([[-0.02, -W / 2 - 0.12], [D + 0.22, -W / 2 - 0.12], [D + 0.22, W / 2 + 0.12], [-0.02, W / 2 + 0.12]], 3.42, H);
    B.post(MAX.x, at(MAX.u), 0.27, 0, 1.8); B.solids.posts.at(-1)!.soft = false; // nobody gets in there, but if somebody does they do not walk through her
    const window = pressing(list.length ? list : [{ n: 1, what: 'sleeve', at: new THREE.Matrix4().makeScale(0, 0, 0) }]), see = new THREE.Mesh(geometry(pane.done()), PANE); see.renderOrder = 3;
    const spare = pressing([{ n: 8, what: 'record', at: new THREE.Matrix4().makeTranslation(PLATE.x, PLATE.v, at(PLATE.u)), spin: true }]); spare.mesh.visible = this.clock === 2;
    const [rx, , rz] = B.world(D / 2, 0, 0), extra: THREE.Object3D[] = [art.mesh(0.25), see, window.mesh, clock, watch, spare.mesh];
    const seen: Scene = (this.scene = { looks: window.looks, platter: spare.looks, plate: spare.mesh, clock, hands, watch, y: B.y });
    let far = 0;
    return B.built({
      extra, rooms: [{ x: rx, z: rz, a: -PI / 2, hx: D / 2 - 0.08, hz: W / 2 - 0.08, y0: B.y - 0.05, y1: B.y + 2.82, color: 0xffdca4, level: 0.72, keep: 0.42 }],
      update: (dt, dist) => {
        if (dist > 70) return;
        if ((far -= dt) < 0 && clock.visible) { far = 0.25; const h = chicagoHour(g.truth.time), s = (g.truth.time.getTime() / 1000) % 60; [(h / 12) % 1, h % 1, Math.floor(s) / 60].forEach((k, i) => { hands.children[i].rotation.x = k * PI * 2; }); }
        if (this.spins()) { seen.platter.uTurn.value -= dt * 3.4907; if (g.quests.has('records')) seen.looks.uTurn.value -= dt * 3.4907; }
      },
      dispose: () => { if (this.scene === seen) this.scene = null; },
    });
  }
}

/** Maxine keeps herself busy: she turns records in the light, writes something down, leans on the counter, and looks at the clock. */
const K = new Sketch();
export function maxine(g: Game, lines: Local['lines'], then: Local['then'], dances: () => boolean, busy: () => boolean): Local {
  const B = shopAt(g), [x, y, z] = B.world(MAX.x, 0.02, at(MAX.u));
  const l: Local = {
    id: 'maxine', name: 'Maxine', job: 'record dealer', x, z, y, yaw: PI, mode: 'stand', scale: 0.98,
    folk: { skin: 0x8a5636, hair: 0xd9d6cf, top: 0xa8472f, low: 0x3b3f52, accent: 0xd9a441, wear: WEAR.longHair | WEAR.vest },
    lines, then,
  };
  // What she does, in turns of about ten seconds. To the clock it is up and to her right.
  l.pose = (t) => {
    K.rest(); const p = K.p, turn = Math.floor(t / 11), w = ((t % 11) + 11) % 11, k = min(1, w / 0.7, (11 - w) / 0.7), what = [0, 1, 0, 2, 3, 1][((turn % 6) + 6) % 6];
    if (dances()) { DOING.dance(K, t, 0.021, 0); return p; }
    DOING.stand(K, t, 0.021, 0);
    if (what === 0) { K.hands(0.36, 0.98, 0.24).palm(0, 0, -1, 0).palm(1, 0, -1, 0); p.lean = 0.16; p.grip[0] = p.grip[1] = 0.1; p.face = 0.35 * drift(t * 0.5, 0.2); } else if (what === 1) { const n = 0.03 * sin(t * 7) * max(0, sin(t * 0.9)); K.hand(0, 0.36 + n, 1.03 + n * 0.3, 0.05).hand(1, 0.36, 0.99, -0.2).palm(1, 0, -1, 0).tips(0, 0.6, -0.8, -0.3); p.lean = 0.2; p.look = 0.55; p.grip[0] = 0.7; } else if (what === 2) { const c = 0.8 + 0.2 * sin(t * 1.3); K.hands(0.36, 1.3 + 0.02 * c, 0.15).palm(0, 0, 0.1, -1).palm(1, 0, 0.1, 1); p.look = 0.2; p.tilt = 0.16 * sin(t * 1.1); p.grip[0] = p.grip[1] = 0.35; } else { p.face = -1.15 * k; p.twist = -0.5 * k; p.look = -0.32 * k; K.hand(1, 0.2, 0.95, -0.22); } // the clock again
    return p;
  };
  plays(g, l, busy); g.locals.add(l);
  return l;
}
/** What she sounds like, and the ticking of her clock. */
export const VOICE = { hz: 172, quick: 0.92, rough: 0.12 };
export const tick = (x: number, z: number, v = 1) => { const n = audio.near(x, z, 9) * v; if (n > 0.01) { audio.tone(1900, 0.012 * n, 0.02, 'triangle', 0, 0.001, 1300); audio.hiss(3000, 3, 0.03 * n, 0.01, 0, 0.001); } };
