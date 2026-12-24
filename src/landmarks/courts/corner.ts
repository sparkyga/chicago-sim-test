import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { folk, type Folk, type Person } from '../../render/people';
import type { Post } from '../../world/collision';
import { cold } from '../street/cold';
import { Fleet } from '../trains/fleet';
import { Crates } from './crates';
import type { Court, Group } from './data';
import { Goat } from './goat';
import type { Hoops, Parts, Yard } from './hoops';
import { quake } from './look';
import { jacket, nook, type Nook, type Words } from './nook';
import { LAY, on, PARKS, spot, type Park } from './parks';
import { AFAR, CRATES, Rack, RACK } from './rack';
import { beaten, Regular, REGULARS } from './regulars';
import { Shooter, type Skill } from './shooter';

const { hypot, max, min, PI, sin, random } = Math;
/** Whoever is on a loaded court right now, by their id. */
const HERE = new Map<string, Regular>(), LOCALS = new Map<string, Local>();
/** Make the six regulars known, so that the journal can count them. Their figures come with the courts. */
export function meet(g: Game, groups: Group[]) {
  for (const w of REGULARS) {
    const p = PARKS.find((q) => q.id === w.park)!, [x, z] = spot(p, groups[p.id].courts[p.court], 'ball');
    const l: Local = { id: `hoops-${w.id}`, name: w.name, job: w.job, x, z, yaw: 0, folk: w.folk, scale: w.size, lines: w.lines, when: () => HERE.has(w.id), then: () => { const r = HERE.get(w.id); if (r) r.asked = 15; }, led: (q, _dt, doing) => { const r = HERE.get(w.id); if (!r) return; r.talks = doing; r.wear(q); q.folk = r.clothes; } };
    LOCALS.set(w.id, l); g.locals.add(l);
  }
}

/** What a yard needs for one of the six courts: balls for whoever plays there, a jacket for the bench, and the crates. */
export const needs = (p: Park): { balls: number; extra: Parts } => ({ balls: 1 + (p.others?.length ?? 0), extra: { parts: [jacket(REGULARS.find((w) => w.park === p.id)!.folk.top), ...(p.crates ? [...AFAR, ...RACK.parts] : [])], shades: p.crates ? RACK.shades.map(([i, f]) => [i + 1 + CRATES, f]) : [] } });
/** The bench, the board and the fences of a park. */
export const setting = (g: Game, p: Park, q: Group) => nook(g, p, q.courts[p.court], () => said(g, p));
/** What its board says. */
function said(g: Game, p: Park): Words {
  const best = g.games.best('crates'), n = beaten(g), name = REGULARS.find((w) => w.park === p.id)!.name;
  return p.crates ? { title: 'FIVE CRATES', plain: ['25 balls, 45 seconds', 'Flag ball counts two'], best: best ? `Best ${best}` : '30 at most' } : { title: 'LOW RIM', plain: ['8 feet. Dunks allowed.', `Goat: ask ${name}`], best: n ? `${n} of 6 beaten` : '' };
}

/** How they play whom nobody knows by name. */
const PLAIN: Skill = { size: 1, base: 0.5, slope: 0.07, own: 'jump', likes: [['jump', 5, 2.6, 5.6], ['hook', 1, 2.2, 3.6], ['layup', 2, 5, 6.5]] };
const UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), AT = { x: 0, y: 0, z: 0 };

/** What goes on beside one of the six courts: the bench, the board and the crates, whoever plays there every day, and games against them and the clock. */
export class Corner {
  readonly court: Court;
  readonly rack: Rack | null;
  readonly crates: Crates | null = null;
  readonly goat: Goat;
  /** Who plays here every day. */
  readonly regular: Regular;
  /** Others, on the courts beside it: nobody one could talk to, they are busy. */
  private others: { s: Shooter; q: Person | null; plain: Folk; warm: Folk }[] = [];
  /** How much a train makes everything tremble, 0 to 1. */
  rumble = 0;
  private posts: Post[] = [];
  private solid = false; private hour = 0; private words = ''; private cheer = 20; private loud = false; private jacket: number;

  constructor(private H: Hoops, readonly yard: Yard, readonly park: Park, readonly nook: Nook) {
    const c = (this.court = yard.group.courts[park.court]), h = c.hoops[park.hoop], who = REGULARS.find((w) => w.park === park.id)!;
    this.regular = new Regular(H, yard, yard.courts.length, c, h, who, LOCALS.get(who.id)!);
    HERE.set(who.id, this.regular); yard.crew.push(this.regular);
    yard.cast.mesh.userData.corner = this; // for the tests
    (park.others ?? []).forEach((i, k) => {
      const o = yard.group.courts[i], s = new Shooter(H, yard, yard.courts.length + 1 + k, o, o.hoops[k % o.hoops.length], { ...PLAIN, size: 0.96 + 0.09 * k }), [x, z] = s.place(3, 5);
      let a = 0.37 + k * 0.29; const rnd = () => (a = (a * 7.13 + 0.291) % 1), plain = folk(rnd); a = 0.37 + k * 0.29;
      s.put(x, z, 0); s.toward(s.hoop.x, s.hoop.z); s.run(s.practise()); yard.crew.push(s);
      this.others.push({ s, q: null, plain, warm: { ...folk(rnd, { cold: true }), skin: plain.skin, hair: plain.hair } });
    });
    this.goat = new Goat(H, yard, h, c, park.court, this.regular);
    yard.ground.walls = nook.walls;
    this.jacket = 2 + yard.balls.length;
    this.rack = park.crates ? new Rack(H, yard, this.jacket + 1 + CRATES) : null;
    if (!this.rack) return;
    // In a row beside the bench, out of the way.
    this.posts = this.row().map((q) => ({ x: q.x, z: q.z, r: 0.33, y0: q.y - 0.3, y1: q.y + 0.75 }));
    this.crates = new Crates(H, yard, h, c, this.rack, () => this.home(), { name: who.name, crates: (n) => who.crates[n < 10 ? 0 : n < 16 ? 1 : n < 22 ? 2 : 3] }, () => this.aside(), () => this.regular.begin());
    this.home();
  }
  private row() {
    const { park: p, court: c } = this, [u, v] = LAY.bench(p, c), turn = c.a + (p.side > 0 ? PI / 2 : -PI / 2);
    return Array.from({ length: CRATES }, (_, i) => { const [x, z] = c.world(...on(p, u + 1.55 + i * 0.62, v + (i % 2) * 0.05)); return { x, y: this.H.g.world.floor(x, z, c.y(0, 0) + 0.7).y, z, a: turn + 0.13 * sin(i * 7.7) }; });
  }
  /** The crates stand where they always stand. */
  home() { this.rack?.set(this.row()); this.fixed(true); }
  private fixed(yes: boolean) { if (yes === this.solid || !this.posts.length) return; this.solid = yes; const s = { prisms: [], segs: [], posts: this.posts }; if (yes) this.H.g.world.collision.add(s); else this.H.g.world.collision.remove(s); }

  /** Set the crates out and begin. */
  play() { const { H, crates } = this; if (!crates) return; H.enter(this.yard); H.round = crates; crates.begin(); }
  /** While the crates are out, the regular stands at the edge and watches. */
  private aside() {
    this.fixed(false);
    const { park: p, court: c, regular: r, H } = this, P = H.g.player, [u, v] = LAY.bench(p, c), [x, z] = c.world(...on(p, u - 0.6, v - 1.5));
    r.put(x, z, 0); r.toward(P.x, P.z);
    r.run(r.rest(x, z, () => ({ x: P.x, y: P.y + 1.5, z: P.z })));
  }

  update(dt: number, near: boolean) {
    const { H, park: p, court: c, regular: r, yard: y } = this, g = H.g, P = g.player, far = hypot(c.x - P.x, c.z - P.z);
    this.shake(near);
    this.crowd(dt, far);
    for (const o of this.others) {
      const on = near && far < 90 + c.l;
      if (on && !o.q) o.q = g.locals.extra({ x: o.s.x, y: o.s.y, z: o.s.z, folk: o.plain }); else if (!on && o.q) { g.locals.dismiss(o.q); o.q = null; }
      if (o.q) o.s.wear(o.q);
    }
    if (!near) return;
    if (this.rack) { const [x, z] = spot(p, c, 'bench'), simple = !g.act && hypot(x - P.x, z - P.z) > (y.simple ? 21 : 24); if (simple !== !!y.simple) { y.simple = simple ? this.jacket + CRATES : 0; this.rack.afar(simple); } }
    if ((this.hour -= dt) <= 0) {
      this.hour = 1;
      // In winter the jacket is on, not on the bench. And the board knows the best result.
      const warm = cold(g), [jx, jy, jz, ja] = this.nook.peg, words = JSON.stringify(said(g, p));
      if (warm) y.cast.hide(this.jacket); else y.cast.put(this.jacket, jx, jy, jz, Q.setFromAxisAngle(UP, ja));
      for (const o of this.others) if (o.q) o.q.folk = warm ? o.warm : o.plain;
      if (words !== this.words) { this.words = words; this.nook.redraw(); }
    }
    if (g.act || !g.settled || !g.garage.walking || P.swimming) return;
    if (r.asked > 0) { const d = hypot(r.x - P.x, r.z - P.z); if (d < 3.4) g.prompts.offer({ label: `Play Goat with ${r.who.name}`, dist: d, act: () => { r.asked = 0; this.goat.begin(); } }); }
    if (!this.crates) return;
    const [x, z] = spot(p, c, 'board'), d = hypot(x - P.x, z - P.z);
    if (d < 2.4) g.prompts.offer({ label: 'Set out five crates', dist: d, act: () => this.play() });
  }

  /** The L runs past Clybourn Park. While a train goes by, the baskets tremble. */
  private shake(near: boolean) {
    if (!this.park.train) return;
    const { court: c } = this, fleet = (this.H.g as unknown as { trains?: { fleet: Fleet } }).trains?.fleet;
    let k = 0;
    if (near && fleet) for (const tr of fleet.around(c.x, c.z, 50)) for (let i = 0; i < tr.cars; i++) { tr.line.at(Fleet.carAt(tr, i), AT); k = max(k, min(1, max(0, (52 - hypot(AT.x - c.x, AT.z - c.z)) / 16)) * min(1, tr.v / 5)); }
    this.rumble += (k - this.rumble) * 0.12;
    if (this.rumble < 0.004) this.rumble = 0;
    if (near) quake(c.x, c.z, this.rumble, 40);
  }
  /** Four blocks from the ballpark: on game days one hears them, now and then all at once. */
  private crowd(dt: number, far: number) {
    if (!this.park.ballpark) return;
    const { g } = this.H, on = far < 40 && !!g.live.data.cubs?.text.endsWith('live');
    if (on !== this.loud) { this.loud = on; if (!on) audio.loop('crowd', 0); }
    if (!on) return;
    audio.loop('crowd', 0.012, 0.75);
    if ((this.cheer -= dt) > 0) return;
    this.cheer = 25 + 50 * random();
    audio.hiss(620, 0.5, 0.045, 2.6, 0, 0.7, 'bandpass', 900); audio.hiss(1300, 0.7, 0.016, 2.1, 0.2, 0.6);
  }
  dispose() {
    HERE.delete(this.regular.who.id); this.regular.dispose();
    for (const o of this.others) { o.s.dispose(); if (o.q) this.H.g.locals.dismiss(o.q); }
    if (this.loud) audio.loop('crowd', 0);
    if (this.park.train) quake(1e6, 0, 0, 1);
    this.fixed(false); this.nook.dispose();
  }
}
