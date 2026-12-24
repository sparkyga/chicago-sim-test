import * as THREE from 'three';
import { audio } from '../core/audio';
import { key, type Key } from '../core/input';
import type { Look } from '../core/save';
import { decalMaterial } from '../render/materials';
import type { Act, Game } from '../game/game';
import { el } from '../ui/dom';
import { blank, carton, Darkroom, print } from './booth/darkroom';
import { box, type Parts } from './booth/box';
import { Frame, GROUP, HIS, SLIP, LABEL, WHO } from './booth/frame';
import { GH, group, GW } from './booth/group';
import { Pane } from './booth/pane';
import { BOX, builder, FRAME, SLOT, SPOT, STOOL } from './booth/plan';
import { cardsAt, END, keep, reply, type Strip, unpack, visits } from './booth/rules';
import { save } from './booth/save';
import { clack, click, hum, pop, rail, rise } from './booth/sounds';
import { ACTS, CARD, holding, LENS, seated } from './booth/studio';
import { E, ease } from './shows/kit';

const { min, max, exp, tan, atan, floor, PI } = Math;
const A = key('KeyA', 'A', 'Other way'), D = key('KeyD', 'D', 'Next'), SPACE = (l: string) => key('Space', 'Space', l), K = key('KeyK', 'K', 'Save');
/** Seconds from one flash to the next; longer when there is something to read. */
const WAIT = 3.7, READ = 6;
type Phase = 'in' | 'shot' | 'after' | 'work' | 'drop' | 'strip' | 'frame';
/** For the suites. */
export const booths: Booth[] = [];

/** A photo booth on Damen Avenue. It takes four pictures, and three of them are of you. */
export function booth(g: Game) {
  const b = new Booth(g), B0 = builder(), ring = (l: [number, number][]) => l.map(([x, z]) => { const p = B0.world(x, 0, z); return [p[0], p[2]] as [number, number]; });
  booths.push(b);
  const years = new Date().getFullYear() - 1936;
  g.quests.add({ id: 'booth', name: 'The fourth picture', secret: true, xp: 108, hint: 'Four for a quarter. Look at the last one.', what: `Met somebody in a photo booth on Damen Avenue, ${years === 90 ? 'ninety' : years} years apart.` });
  g.news.add({ id: 'booth', ad: 'PHOTOS, four for a quarter. Fourth one not guaranteed.', head: '1936 BET PAYS OFF. WINNER COULD NOT BE REACHED.' });
  g.world.clearing(ring([[-0.1, -2.2], [4.6, -2.2], [4.6, 2.2], [-0.1, 2.2]]), { trees: true, furniture: true, cars: false });
  g.world.clearing(ring([[1.5, -4.5], [8, -4.5], [8, 3.5], [1.5, 3.5]]), { trees: false, furniture: false, cars: true }); // or one sees a station wagon and not the sign
  g.sites.add({ id: 'booth', x: SPOT.x + 0.4, z: SPOT.z, r: 150, build: () => b.build() });
  g.pages.add({ id: 'strips', title: 'Strips from Damen Avenue', into: 'quests', when: () => b.strips.length > 0, count: () => String(b.strips.length), build: () => b.page(), leave: () => b.shut() });
  g.each.push((dt) => b.frame(dt));
}

export class Booth {
  readonly pane: Pane; readonly dark = new Darkroom(); private wall: Frame | null = null; private parts: Parts | null = null;
  private B = builder();
  phase: Phase | null = null;
  /** Seconds in this phase, and until the flash. */
  t = 0; left = 0; shot = 0; choice = 0;
  private burn = 0; private pulled = 0.5; private want = 0.5; private lamps = 0; private act: Act | null = null;
  /** The strip in the machine, and the paper it is printed on. */
  strip: Strip | null = null; paper: HTMLCanvasElement | null = null; private from: [number, number, number] = [0, 0, 0];
  private cards: { text: string; mesh: THREE.Mesh }[] = [];
  /** Where the eye is on the strip or in the frame: which one, and how it gets there. */
  at = 0; private seen = 0; private spot = 0; private eye = [0, 0, 1, 1]; private guided = false;
  constructor(private g: Game) { this.pane = new Pane(g); }

  private get C() { return this.g.store.data.counts; }
  /** How far the story is. */
  get story() { return this.C['booth:at'] ?? 0; }
  get strips(): Strip[] { return this.g.store.data.strips.map(unpack).filter((s): s is Strip => !!s); }
  get waiting() { return !!this.C['booth:slot']; }

  build() {
    const y = this.g.world.surface(SPOT.x + 0.45, SPOT.z).y, B = (this.B = builder(y)), p = box(B), wall = new Frame(this.dark), [cx, , cz] = B.world(BOX.deep / 2, 0, (BOX.wall + BOX.half) / 2);
    this.parts = p; this.wall = wall; wall.mesh.position.set(BOX.deep + 0.018, FRAME.y, FRAME.z); this.shown = null;
    return B.built({
      extra: [p.curtain, p.inside, p.strip, wall.mesh, ...p.signs], rooms: [{ x: cx, z: cz, a: SPOT.a, hx: BOX.deep / 2 - 0.004, hz: (BOX.half - BOX.wall) / 2 - 0.004, y0: y - 0.1, y1: y + BOX.high, color: 0xffe9c4, level: 0.95, keep: 0.1 }],
      update: (_dt: number, dist: number) => { if (dist < 20 && this.g.garage.walking) this.hang(); },
      dispose: () => { this.parts = null; this.wall = null; wall.map.dispose(); },
    });
  }
  private hung = false;
  /** Bring the frame up to date: somebody is near enough to look at it. */
  private hang() {
    const w = this.wall!; if (w === this.shown) return; this.shown = w; this.hung = false; w.develop(); this.known();
  }
  private shown: Frame | null = null;
  /** From the moment he has said the last word there is somebody in the gap, and in the last picture of his own strip. */
  private known() { if (this.story < END || !this.wall || this.hung) return; this.hung = true; const l = this.strips, a = l.find((s) => s.him === 'lap'), b = l.find((s) => s.him === 'rush'), me = this.g.store.data.look; this.wall.own({ look: a?.look ?? me, card: a?.card || '2016' }); this.wall.regulars(b?.look ?? me); }
  /** Who stands in the group picture now, for the suites. */
  get gap(): Look | null { return this.wall?.who ?? null; }

  // ------------------------------------------------------------- outside --
  frame(dt: number) {
    const { g, parts: p } = this, P = g.player; if (!p) { if (this.phase) this.leave(); return; }
    if (this.dark.busy) this.dark.run(this.phase === 'work' ? 13 : this.phase ? 6 : 3);
    // The curtain.
    if (dt > 0) { const w = this.phase && this.phase !== 'frame' && this.phase !== 'strip' ? this.want : 0.5; this.pulled += max(-dt / 0.55, min(dt / 0.55, w - this.pulled)); p.pull(ease(this.pulled, 0, 1)); }
    if (!this.phase) p.strip.visible = this.waiting && !!this.paper;
    if (g.act || !g.garage.walking) return;
    const [x, y, z] = this.B.local(P.x, P.y, P.z); if (Math.abs(y) > 0.9 || x < BOX.deep || x > 2.9 || Math.abs(z) > 2.4) return;
    if (this.waiting) { if (!this.paper) this.again(); g.prompts.offer({ label: 'Take the strip', dist: 0.2 + Math.hypot(x - BOX.deep, z - SLOT.z) * 0.5, act: () => this.take() }); }
    const seat = Math.hypot(x - BOX.deep, z - STOOL.z), wall = Math.hypot(x - BOX.deep, z - FRAME.z);
    if (seat < 1.6) g.prompts.offer({ label: 'Sit down', dist: seat, act: () => this.sit() });
    if (wall < 1.6) g.prompts.offer({ label: 'Look at the frame', dist: wall + 0.05, act: () => this.look(false) });
  }
  /** A strip that nobody took: print it once more. */
  private again() { const s = this.strips.at(-1); if (!s) { delete this.C['booth:slot']; return; } this.strip = s; this.fresh(); for (let i = 0; i < 4; i++) this.expose(i); }
  private fresh() { this.paper = blank(); this.tex(); }
  private tex() { const m = this.parts?.strip.material as ReturnType<typeof decalMaterial> | undefined; if (!m || !this.paper) return; m.map?.dispose(); const t = new THREE.CanvasTexture(this.paper); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.map = t; }
  private expose(i: number) { const c = this.paper?.getContext('2d'), s = this.strip!, self = this, paper = this.paper; if (!c) return; this.dark.add((function* () { yield* print(c as CanvasRenderingContext2D, { ...s, acts: [...s.acts] }, i); if (self.paper === paper) { const m = self.parts?.strip.material as { map?: THREE.Texture } | undefined; if (m?.map) m.map.needsUpdate = true; } })(), true); }

  // ------------------------------------------------------------ the stool --
  sit() {
    const { g } = this, n = (this.C['booth:n'] ?? 0) + 1;
    this.enter(); this.dark.drop();
    this.strip = { n, look: { ...g.store.data.look }, acts: ['still', 'still', 'still', 'still'], card: '', him: '' }; this.fresh();
    this.shot = 0; this.choice = (n * 3) % ACTS.length; this.burn = 0; this.want = 0; this.pulled = max(this.pulled, 0.6); this.lamps = 0;
    this.go('in'); this.pane.open(); this.pane.shade(1); rail(1);
    // Whoever is in the fourth picture without being asked can be printed now.
    if (this.story < 2) { this.strip.him = reply(this.story, 0).him; this.expose(3); }
    this.begin('Photo booth', this.keys());
  }
  private enter() { const P = this.g.player; if (this.act) return; this.from = [P.x, P.y, P.z]; }
  private begin(title: string, keys: Key[]) {
    const { g } = this, P = g.player; P.autoRun = false;
    const act: Act = { title, keys, game: 'booth', music: 'none', why: 'There is no room for that in here.', update: (dt) => this.update(dt), view: (_dt, cam) => this.view(cam), pose: (dt) => this.pose(dt), cancel: () => this.done() };
    this.act = null; if (g.act && g.act !== act) g.act.cancel?.(); this.act = act; g.act = act; // what lies on the stool in the meantime is nobody's business
  }
  private keys(): Key[] {
    if (this.phase === 'work' || this.phase === 'drop') return [E('Leave')];
    if (this.phase === 'strip') return [key('KeyA', 'A', 'Up'), key('KeyD', 'D', 'Down'), ...(this.story === END && !this.g.quests.has('booth') ? [] : [SPACE('Again')]), K, E('Put it away')];
    if (this.phase === 'frame') return [key('KeyA', 'A', 'Back'), D, ...(this.strips.length ? [SPACE('Your last strip')] : []), E('Leave')];
    return [A, D, SPACE('Now'), E('Get out')];
  }
  private go(p: Phase) { this.phase = p; this.t = 0; if (this.act) this.act.keys = this.keys(); }

  /** What there is to choose from right now, in words. */
  get options(): string[] { const c = this.shot === 3 ? this.cards.map((q) => q.text) : []; return c.length ? c : ACTS.map((a) => a.name); }
  private get carded() { return this.shot === 3 && this.cards.length > 0; }

  private update(dt: number) {
    const { g, pane } = this, I = g.input, P = g.player, [x, , z] = this.B.world(BOX.deep + 0.62, 0, STOOL.z); this.t += dt; P.vx = P.vy = P.vz = 0;
    P.x = x; P.z = z; P.y = g.world.floor(x, z, this.B.y + 0.4).y; P.grounded = true;
    if (I.hit('KeyE')) { I.eat('KeyE'); if (this.phase === 'strip' && this.story === END && !g.quests.has('booth')) { this.look(true); return; } this.leave(); return; }
    const by = (I.hit('KeyD') || I.hit('ArrowRight') ? 1 : 0) - (I.hit('KeyA') || I.hit('ArrowLeft') ? 1 : 0), now = I.hit('Space');
    this.burn *= exp(-dt * 5.2); if (this.burn < 0.01) this.burn = 0; pane.burn(min(1, this.burn));
    switch (this.phase) {
      case 'in': pane.shade(1 - ease(this.t, 0.5, 1.15)); this.show(0, 0); if (this.t > 1.2) this.ready(); break;
      case 'shot': {
        const n = this.options.length; if (by && n > 1) { this.choice = (this.choice + by + n) % n; audio.play('ui', 0.4); }
        this.left -= dt; if (now && this.left > 0.16) { this.left = 0.16; click(1.4); }
        const l = this.left < 0 ? 0 : min(4, floor(this.left / 0.95) + 1); if (l !== this.lamps) { if (l && l < 4) click(1); if (l === 1) rise(); this.lamps = l; }
        this.show(l > 3 ? 0 : l, 0); if (this.left <= 0) this.snap(); break;
      }
      case 'after': this.show(0, this.shot === 3 ? ease(this.t, 0.55, 0.95) : 0); if (this.t > (this.shot === 3 ? 1 : 0.62)) { if (this.shot === 3) { this.go('work'); pane.busy(); this.want = 1; rail(0.8); } else { this.shot++; this.ready(); } } break;
      case 'work': pane.shade(1 - ease(this.t, 0.05, 0.5)); hum(dt); if (this.t > 2.1 && (!this.dark.urgent || this.t > 25)) { this.go('drop'); } break;
      case 'drop': { const s = this.parts!.strip, f = min(1, this.t / 0.2); s.visible = true; s.position.y = SLOT.y + 0.17 * (1 - f * f) + (f === 1 ? 0.012 * Math.abs(Math.sin((this.t - 0.2) * 26)) * exp(-(this.t - 0.2) * 14) : 0); if (f === 1 && this.t - dt < 0.2) clack(); if (this.t > 0.95) this.take(); break; }
      case 'strip': {
        const him = !!this.strip?.him, S = this.t; let to: number;
        if (this.seen < 3) { const end = him ? 3.9 : 2.9; to = ease(S, 0.95, 1.25) + ease(S, 1.75, 2.05) + ease(S, him ? 2.95 : 2.55, end); this.at = to; if (S >= end) { this.seen = 3; this.spot = 3; } if (by) { this.seen = 3; this.spot = Math.round(this.at); } } 
        if (this.seen === 3) { if (by) { this.spot = max(0, min(3, this.spot + by)); } this.at += (this.spot - this.at) * (1 - exp(-10 * dt)); }
        if (this.paper) pane.strip(this.paper, this.at, ease(S, 0, 0.42));
        if (I.hit('KeyK')) { I.eat('KeyK'); void save(g, this.paper); }
        if (now && this.act?.keys?.some((k) => k.code === 'Space')) { I.eat('Space'); this.pane.close(); this.sit(); }
        break;
      }
      case 'frame': this.wander(dt, by, now); break;
    }
    this.hold();
  }
  private ready() {
    this.go('shot'); this.lamps = 0;
    if (this.shot === 3) { const l = cardsAt(this.story); if (l.length) { this.deal(l); this.choice = 0; } else this.choice = (this.choice + 3) % ACTS.length; } else if (this.shot) this.choice = (this.choice + 3) % ACTS.length;
    this.left = this.carded ? READ : WAIT;
  }
  private show(lamps: number, cloth: number) { const o = this.options; if (this.phase !== 'in') this.pane.shade(cloth); this.pane.now({ lamps, word: o[this.choice % o.length], choice: o.length > 1, shot: this.phase === 'after' ? this.shot + 1 : this.shot, cloth: this.phase === 'in' ? 1 - ease(this.t, 0.5, 1.15) : cloth }); }

  /** The flash. */
  private snap() {
    const s = this.strip!, { shot: i } = this; this.burn = 1.5; pop();
    if (i < 3) { s.acts[i] = ACTS[this.choice].id; this.expose(i); } else {
      if (this.carded) s.card = this.cards[this.choice].text; else s.acts[3] = ACTS[this.choice].id;
      const early = !!s.him; this.keep(this.carded ? this.choice : 0); if (!early) this.expose(3);
    }
    this.go('after');
  }
  /** From here on the strip exists, whether anybody waits for it or not. */
  private keep(card: number) {
    const { g, C } = this, s = this.strip!, was = this.story, r = reply(was, card); s.him = r.him;
    C['booth:n'] = s.n; C['booth:slot'] = 1;
    if (was < END) C['booth:at'] = r.at; else { const n = (C['booth:since'] ?? 0) + 1; C['booth:since'] = n; if (visits(n)) s.him = 'wave'; }
    g.store.data.strips = keep(g.store.data.strips, s); g.store.touch(); if (r.at === END) this.known();
  }
  /** The strip out of the slot and in front of one's eyes. */
  take() {
    if (!this.act) this.enter(); if (!this.strip || !this.paper) this.again();
    if (this.parts) this.parts.strip.visible = false; delete this.C['booth:slot']; this.g.store.touch(); this.g.quests.hint('booth');
    this.at = 0; this.seen = 0; this.spot = 0; audio.hiss(2400, 0.8, 0.05, 0.12); if (!this.act) { this.phase = 'strip'; this.pane.open(); this.begin('Photo booth', []); } this.go('strip');
  }

  // ------------------------------------------------------------ the frame --
  /** `guided`: step out, and there it is. The slip first, and then everybody. */
  look(guided: boolean) {
    this.enter(); this.pane.close(); hush(this.g, true); this.guided = guided; this.spot = 0; this.eye = [...STOPS[0]]; this.phase = 'frame'; if (this.wall) this.hang(); this.known(); this.seen = 0;
    if (!this.act) this.begin('Photo booth', []); this.go('frame'); if (guided) rail(0.5);
  }
  private wander(dt: number, by: number, now: boolean) {
    const { g } = this; if (by) { this.guided = false; this.spot = (this.spot + by + STOPS.length) % STOPS.length; audio.play('ui', 0.3); }
    if (this.guided) this.spot = this.t < 1.3 ? 0 : this.t < 7 ? 1 : this.t < 10.2 ? 2 : this.t < 13.2 ? 3 : 4;
    const to = STOPS[this.spot], k = 1 - exp(-dt * (this.guided ? (this.spot === 4 ? 1.1 : 2.1) : 5)); for (let i = 0; i < 4; i++) this.eye[i] += (to[i] - this.eye[i]) * k;
    this.seen = this.spot === 3 || this.spot === 4 ? this.seen + dt : 0;
    if (this.seen > (this.guided ? 6.6 : 2.5) && this.story === END && !g.quests.has('booth')) g.quests.complete('booth');
    if (now && this.strips.length) { g.input.eat('Space'); if (!this.paper || this.strip?.n !== this.strips.at(-1)!.n) this.again(); this.pane.open(); this.take(); }
  }

  // ------------------------------------------------------ figure and camera --
  /** The cardboard for the fourth picture, all pieces made at once. */
  private deal(l: string[]) { this.put(); this.cards = l.map((text) => { const t = new THREE.CanvasTexture(carton(text, undefined, true)); t.anisotropy = 4; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.254).rotateY(PI / 2), decalMaterial(t, 0)); mesh.position.set(CARD[0], CARD[1], CARD[2]); mesh.rotation.z = 0.1; mesh.visible = false; this.g.avatar.root.add(mesh); return { text, mesh }; }); }
  private hold() { const on = this.carded && (this.phase === 'shot' || this.phase === 'after'); this.cards.forEach((c, i) => { c.mesh.visible = on && i === this.choice; }); }
  private put() { for (const { mesh } of this.cards) { mesh.removeFromParent(); mesh.geometry.dispose(); const m = mesh.material as ReturnType<typeof decalMaterial>; m.map?.dispose(); m.dispose(); } this.cards = []; }
  private pose(dt: number) {
    const { g } = this, R = g.avatar.root, [x, y, z] = this.B.world(STOOL.x, BOX.foot, STOOL.z), p = this.carded ? holding(seated()) : this.phase === 'in' ? seated() : ACTS[this.choice % ACTS.length].pose(), s = Math.sin(this.t * 1.3) * 0.012;
    p.tilt = (p.tilt ?? 0) + s; R.visible = this.phase !== 'strip' && this.phase !== 'frame' && this.phase !== 'work' && this.phase !== 'drop'; R.position.set(x, y, z); R.rotation.set(0, PI / 2, 0); g.avatar.update(dt, 'ride', 0, { pose: p });
  }
  private view(cam: THREE.PerspectiveCamera): boolean | 'all' {
    const { B } = this, inside = this.phase === 'in' || this.phase === 'shot' || this.phase === 'after'; if (this.parts) this.parts.inside.visible = !inside;
    const set = (p: number[], q: number[], f: number) => { const a = B.world(p[0], p[1], p[2]), b = B.world(q[0], q[1], q[2]), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; cam.position.set(a[0], a[1], a[2]); cam.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0, 'YXZ'); if (Math.abs(cam.fov - f) > 1e-3) { cam.fov = f; cam.updateProjectionMatrix(); } };
    if (inside) { set([STOOL.x, BOX.foot + LENS.at[1], STOOL.z - LENS.at[0]], [STOOL.x, BOX.foot + LENS.to[1], STOOL.z], (2 * atan(tan(LENS.fov / 2) / this.pane.part) * 180) / PI); return true; }
    const tall = cam.aspect < 1, X = BOX.deep;
    if (this.phase === 'frame') { const [u, v, w, h] = this.eye, f = 46, k = 2 * tan((f * PI) / 360), d = max((h * 1.12) / k, (w * 1.08) / k / cam.aspect, 0.17), side = d * 0.05; set([X + 0.02 + d, FRAME.y + v + d * 0.03, FRAME.z - u - side], [X + 0.02, FRAME.y + v, FRAME.z - u], f); return 'all'; }
    set([X + (tall ? 0.95 : 0.72), SLOT.y + 0.16, SLOT.z + 0.24], [X, SLOT.y + 0.02, SLOT.z + 0.06], 50); return 'all';
  }

  // ------------------------------------------------------------- the end --
  leave() { const { g } = this; if (this.act && g.act === this.act) g.act = null; audio.play('mount', 0.4); rail(0.6); this.done(); }
  private done() {
    if (!this.phase) return; const { g } = this, P = g.player, looked = this.phase === 'frame' || this.phase === 'strip'; this.phase = null; this.act = null;
    this.put(); this.pane.close(); hush(g, false); this.dark.drop(); if (this.parts) this.parts.inside.visible = true; if (!this.waiting || this.dark.blind) { /* nothing left in the machine */ } else if (this.strip && !looked) this.paper = null; // printed anew when somebody comes back for it
    const [x, y, z] = this.from; P.x = x; P.y = y; P.z = z; P.eyeY = y + 1.66; P.vx = P.vy = P.vz = 0; const [bx, , bz] = this.B.world(BOX.deep / 2, 0, looked ? FRAME.z : 0); P.yaw = Math.atan2(-(bx - x), -(bz - z)); P.pitch = -0.1;
    g.avatar.root.visible = true; g.stage.lens(); g.rig.cut();
  }

  // ----------------------------------------------------------- the journal --
  private desk: { alive: boolean } | null = null;
  shut() { if (this.desk) this.desk.alive = false; this.desk = null; }
  page() {
    this.shut(); const desk = (this.desk = { alive: true }), room = new Darkroom(), box = el('div', 'stripbox'), done = this.g.quests.has('booth'), l = this.strips;
    if (done) { const e = document.createElement('canvas'), c = e.getContext('2d'); e.width = GW; e.height = GH; const who = l.find((s) => s.him === 'rush')?.look ?? this.g.store.data.look; if (c) room.add(group(c, who, 1)); const f = el('figure', 'wide', e, el('figcaption', '', 'The regulars, October 1936')); box.append(f); e.setAttribute('aria-label', 'Twenty-three people with hats, and you'); }
    for (const s of [...l].reverse()) { const e = blank(), c = e.getContext('2d'); if (c) for (let i = 0; i < 4; i++) room.add(print(c, s, i, 1)); e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', `Strip ${s.n}, save it`); e.title = 'Save'; e.style.cursor = 'pointer'; e.onclick = () => { void save(this.g, e); }; e.onkeydown = (ev) => { if (ev.code === 'Enter' || ev.code === 'Space') { ev.preventDefault(); void save(this.g, e); } }; box.append(el('figure', '', e, el('figcaption', '', `No. ${s.n}`))); }
    const run = () => { if (!desk.alive || (!box.isConnected && ++miss > 20)) return; room.run(12); if (room.busy) setTimeout(run, 8); }; let miss = 0; if (!room.blind) setTimeout(run, 30);
    return box;
  }
}

/** The frame fills the screen: signs and maps step aside. */
const hush = (g: Game, on: boolean) => { g.hud.root.classList.toggle('inbooth', on); };
/** Where the eye rests in the frame, in turn: all of it, the slip, the label, the regulars, one of them, and somebody's old strip. */
const pick = (s: readonly [number, number, number, number, number], k = 1.1): [number, number, number, number] => [s[0], s[1], s[2] * k, s[3] * k];
const STOPS: [number, number, number, number][] = [[0, 0, FRAME.w * 1.12, FRAME.h * 1.12], pick(SLIP), [LABEL[0], LABEL[1] + 0.03, LABEL[2] * 1.12, 0.1], pick(GROUP, 1.03), pick(WHO), pick(HIS, 1.12)];

