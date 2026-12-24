import * as THREE from 'three';
import { audio } from '../core/audio';
import { talk } from '../core/murmur';
import { hat } from '../anim/wardrobe';
import type { Game } from '../game/game';
import { dark } from '../game/news';
import { QUESTS } from '../game/quests';
import { seen } from '../game/seen';
import { U } from '../render/materials';
import { majorHat, plate } from './parade/extras';
import { Band, GIL, LONG } from './parade/band';
import { Joiners } from './parade/joiners';
import { PACE, tempo } from './parade/march';
import { Pearl, SEAT } from './parade/pearl';
import { PLAYED, WALKING } from './parade/score';
import { spot, straight, thread, under } from './parade/trail';
import * as W from './parade/words';
import type { Fauna } from './animals';
import type { StreetLife } from './street/life';
import { redLeft } from './street/net';

const { hypot, abs, min, max, sin, cos, atan2, exp, PI } = Math, wrap = (a: number) => atan2(sin(a), cos(a));
const ID = 'parade', HAT = 'major';
/** The corner of Fullerton and Stockton, at the curb, looking east; and the crossing in front of it. */
const CORNER = { x: 1153.6, z: -611.75, yaw: -PI / 2 + 0.095 };
/** Metres between the drum major and the first rank. */
const GAP = 2.3;
interface Post { x: number; z: number; yaw: number; sign: number }
type State = 'none' | 'stand' | 'follow' | 'lake' | 'home' | 'bow';

/** Eighteen musicians have waited at a green light since 1987, because nobody goes first. Whoever walks in front of them is the drum major. */
export function parade(g: Game) { const p = new Parade(g); g.each.push((dt) => p.update(dt)); Object.assign(g, { parade: p }); }

export class Parade {
  band: Band | null = null; tail: Joiners | null = null; private from = 0; state: State = 'none';
  /** Where they wait: at the corner, or at some other light. */
  post: Post = { ...CORNER, sign: -1 };
  readonly pearl: Pearl;
  private t = 0; private armed = 0; private green = false; private foot = 0; private going = false; private still = 0; private red = -1; private fast = 0; private told = 0; private lost = false; private blocked = 0; private asking = false; private last: [number, number, number] | null = null; private v = 0;
  /** Lines that are still to be said: when, who and what. */
  private lines: { at: number; who: 0 | 1; text: string }[] = [];
  private asked = 0; private heard = 0; private cue = 0; private tuba = 0; private dir: number[] = []; private plate: THREE.Group | null = null;
  private summon = 0; private aim = spot(); private closing = 0; private ringed = false; private ringS = 0; private scaleT = 0;
  constructor(private g: Game) {
    this.pearl = new Pearl(g); const self = this;
    g.quests.add({ id: ID, name: 'After you', xp: 250, x: 1157, z: -613, look: [CORNER.x, CORNER.z], what: 'A brass band is waiting at the light at Fullerton and Stockton. Nobody goes first.', get steps() { return [self.state === 'follow' || self.state === 'lake' ? 'They follow you. They are expected at the lake at three.' : 'The band is at its light at Fullerton and Stockton again, and expected at the lake at three. Somebody has to go first.']; }, done: 'The band got to the lake. It still does not cross a street by itself.' });
    g.quests.add({ id: 'perpetual', name: 'Perpetual motion', secret: true, xp: 50, what: 'Walked the band in a ring until it met its own last rank, and stepped out of it.', hint: 'They go exactly where you go.' });
    g.news.add({ id: ID, ad: 'BAND, 18 pieces, seeks somebody who will go first.', head: () => `CONCERT BEGINS. ${W.years(new Date())} YEARS LATE.` });
    hat({ id: HAT, name: 'Drum major’s hat', color: 0xf7f4ea, need: { quest: ID, text: 'Go first' } }, majorHat, { hair: 'under' });
    g.onEmote.push((id) => { if (id === 'clap') this.clapped(); });
  }
  private get street(): StreetLife | null { return (this.g as Game & { street?: StreetLife }).street ?? null; }
  private get guests() { return (this.g as Game & { animals?: Fauna }).animals?.guests; }
  private untail() { const G = this.guests, i = G && this.tail ? G.indexOf(this.tail) : -1; if (i >= 0) G!.splice(i, 1); this.tail?.leave(); this.tail = null; }
  get done() { return this.g.quests.has(ID); }
  /** Can the light that they wait at be crossed now? */
  private walk(cross: number, need = 2) { const N = this.street?.net; if (!N || cross < 0) return true; return redLeft(U.uTime.value, N.over[cross]) > need; }
  /** The crossing with lights that a place lies on, for somebody who goes along it. */
  private near: number[] = [];
  private crossing = (x: number, z: number, tx: number, tz: number) => {
    const N = this.street?.net; if (!N) return -1; this.near.length = 0; N.walksNear(x, z, 10, this.near);
    for (const w of this.near) { if (N.wk[w] !== 2) continue; const L = N.line(w), ax = L.x[0], az = L.z[0], ex = L.x[L.n - 1] - ax, ez = L.z[L.n - 1] - az, l = hypot(ex, ez) || 1, t = ((x - ax) * ex + (z - az) * ez) / l, o = abs((x - ax) * ez - (z - az) * ex) / l; if (t > 0.2 && t < l - 0.2 && o < 3.2 && abs(tx * ex + tz * ez) / l > 0.6) return w; }
    return -1;
  };

  private say(who: 0 | 1, text: string) { const b = this.band, p = who ? this.pearl.who : b?.men[GIL].p; return p ? talk(this.g, who ? 'Pearl' : 'Gil', text, who ? W.PEARL : W.GIL, [p.x, p.z]) : 0; }

  /** Somewhere in the city, at a place and looking a way. */
  private make(p: Post) {
    const { g } = this; if (!this.band) { this.band = new Band(g.world, g.stage.scene, g.input.touch, this.crossing); this.street?.guests.push(this.band.solid); }
    this.band.hide(false); this.band.form(p.x, p.z, p.yaw); this.post = p; this.enter('stand');
  }
  private enter(s: State) {
    const b = this.band; this.state = s; this.t = 0; this.armed = 0; this.still = 0; this.red = -1; this.going = false; this.fast = 0; this.blocked = 0; this.v = 0; this.closing = 0; this.foot = 0; this.scaleT = 0;
    if (b && s !== 'follow') { b.mark = 0; b.face = 0; b.bow = 0; b.ready = false; }
    if (s !== 'follow') { this.free(); this.last = null; }
  }
  /** The player walks as they like again. */
  private free() { const { g } = this; g.player.keeps = null; g.beat = null; }
  private clear() {
    const b = this.band; this.free(); this.lines.length = 0; if (!b) { this.state = 'none'; return; }
    const G = this.street?.guests; if (G) { const i = G.indexOf(b.solid); if (i >= 0) G.splice(i, 1); } this.untail(); b.dispose(); this.band = null; this.state = 'none';
  }

  update(dt: number) {
    const { g } = this, P = g.player;
    if (!g.settled) { if (this.state !== 'none') { const lead = this.state === 'follow' || this.state === 'lake'; this.lost ||= lead && !this.done; this.clear(); } this.post = { ...CORNER, sign: -1 }; this.pin(); this.pearl.leave(); if (this.wide) this.wide = g.rig.back = g.rig.up = 0; return; }
    this.scenery(); this.frameView(dt);
    if (dt <= 0) { if (this.band) this.band.update(0, 0, this.band.march.bpm, g.stage.camera.position); return; }
    this.t += dt; this.speak(dt);
    if (this.state === 'none') { this.look(dt); return; }
    const b = this.band!, from = this.state === 'follow' ? 0 : hypot(P.x - b.men[GIL].p.x, P.z - b.men[GIL].p.z);
    b.lamps = dark(g); b.march.frozen = g.stage.conditions.snowCover > 0.22; b.yields = g.garage.walking && this.state !== 'lake' ? P : null;
    if (this.state === 'stand') { if (from > (this.done ? 90 : 230)) { this.clear(); return; } this.standing(dt); }
    else if (this.state === 'follow') this.following(dt); else if (this.state === 'lake') this.concert(dt); else if (this.state === 'home') this.leaving(dt); else this.bowing(dt);
    const c = this.band; if (c && this.tail) this.tail.follow(dt, this.state === 'follow' ? c.head - this.from : 0, (x, y, z) => !seen(g, x, y, z, 0.8)); if (c) this.listen();
  }
  /** From behind one looks over the hats of the band at oneself. */
  private wide = 0;
  private frameView(dt: number) { const { g } = this, on = !!g.player.keeps && g.garage.walking && !g.act && !this.band?.ring; if (!on && !this.wide) return; this.wide = max(0, min(1, this.wide + (on ? 0.5 : -0.9) * dt)); const k = this.wide * this.wide * (3 - 2 * this.wide); g.rig.back = 7.6 * k; g.rig.up = (this.band?.lamps ? 3.1 : 1.75) * k; /* the lanterns would hide the player */ }
  /** The band exists while somebody is near enough to see it. */
  private look(dt: number) {
    const { g } = this, P = g.player; if (!this.street?.net) return;
    if (!this.done) { if (hypot(P.x - this.post.x, P.z - this.post.z) < 180 && g.world.isReady(this.post.x, this.post.z, 20)) this.make(this.post); return; }
    // Whoever wears the hat and stands at a red light has them behind.
    if (g.store.data.look.hat !== HAT || g.act || !g.garage.walking || !P.grounded || hypot(P.vx, P.vz) > 0.2) { this.summon = 0; return; }
    if ((this.summon += dt) < 5) return; this.summon = 3.5; const N = this.street.net; this.near.length = 0; N.walksNear(P.x, P.z, 12, this.near);
    for (const w of this.near) { if (N.wk[w] !== 2 || this.walk(w, 0)) continue; const L = N.line(w); for (const e of [0, L.n - 1]) if (hypot(L.x[e] - P.x, L.z[e] - P.z) < 6) { this.behind(w); return; } }
  }
  /** Behind the player, where there is room and nobody looks. */
  private behind(w: number) {
    const { g } = this, P = g.player, L = this.street!.net!.line(w), far = hypot(L.x[0] - P.x, L.z[0] - P.z) > hypot(L.x[L.n - 1] - P.x, L.z[L.n - 1] - P.z) ? 0 : L.n - 1, to = atan2(-(L.x[far] - P.x), -(L.z[far] - P.z));
    for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
      const yaw = to + a, fx = -sin(yaw), fz = -cos(yaw), x = P.x - fx * GAP, z = P.z - fz * GAP, way = straight(g.world, P.x, P.y, P.z, P.x - fx * (GAP + LONG + 0.8), P.y, P.z - fz * (GAP + LONG + 0.8)); if (!way) continue;
      this.make({ x, z, yaw, sign: w }); if (this.band!.men.some((m) => seen(g, m.p.x, m.p.y + 1, m.p.z, 0.4))) { this.clear(); continue; }
      this.begin(); this.band!.march.tap(0.8); return;
    }
  }

  // ------------------------------------------------------- nobody goes first --
  private standing(dt: number) {
    const { g } = this, P = g.player, b = this.band!, m = b.march; if (this.post.sign < 0) this.post.sign = this.crossing(this.post.x - sin(this.post.yaw) * 5, this.post.z - cos(this.post.yaw) * 5, -sin(this.post.yaw), -cos(this.post.yaw));
    const go = this.walk(this.post.sign, 0) && this.post.sign >= 0;
    // It turns green: every left foot comes up, stays a moment, and goes down again.
    if (go && !this.green && this.t > 1) { this.foot = 0.001; const near = hypot(P.x - this.post.x, P.z - this.post.z); if (near < 40) { m.roll(3, 0.35); } }
    this.green = go;
    if (this.foot) { this.foot += dt; const u = 0.125 + this.foot * 0.2; for (const q of b.men) { q.beat.at = u; } b.mark = u < 0.56 ? 0.2 : 0; m.b = 2 * u - 1; if (u > 0.62) { this.foot = 0; b.mark = 0; m.b = 0; } }
    if (this.foot) m.bpm = 24; else if (m.bpm < 100) m.bpm = 130;
    b.face = this.foot > 3 && this.foot < 6 ? 0.5 : 0;
    b.update(dt, 0, this.foot ? 24 : 130, g.stage.camera.position);
    if (this.ringed) return;
    // In front of them, looking away: that is all it takes.
    const a = b.trail.at(b.head, this.aim), dx = P.x - a.x, dz = P.z - a.z, f = dx * a.tx + dz * a.tz, s = -dx * a.tz + dz * a.tx, ahead = f > 0.6 && f < 5.5 && abs(s) < 2.4 && abs(P.y - a.y) < 1, away = abs(wrap(P.yaw - atan2(-a.tx, -a.tz))) < 1.15, slow = hypot(P.vx, P.vz) < 0.4;
    if (this.armed > 2 && ahead && !slow && P.grounded && g.garage.walking && !g.act) { this.begin(); return; }
    if (ahead && away && g.garage.walking && !g.act) { if (slow) this.armed += dt; if (this.armed > 2 && this.armed < 9) { this.armed = 9; m.tap(0.9); b.look = -0.03; } } else if (!ahead) this.armed = 0;
    // Gil.
    const G = b.men[GIL].p, d = hypot(P.x - G.x, P.z - G.z); if (this.lost && d < 14) { this.lost = false; this.say(0, W.LOST); }
    if (d < 3.4 && !g.act && g.garage.walking && this.armed < 1 && !this.lines.length) g.prompts.offer({ label: 'Ask', dist: d * 0.6, act: () => { const l = W.ASKED[min(this.asked, W.ASKED.length - 1)]; if (!this.done) g.quests.step(ID, 1); this.asked = this.asked >= W.ASKED.length - 1 ? 1 : this.asked + 1; this.tell(...l.map((x) => [0, x] as const)); } });
  }
  /** Lines one after the other. */
  private tell(...l: (readonly [0 | 1, string])[]) { let at = 0; this.lines = l.map(([who, text]) => { const q = { at, who, text }; at += max(2.4, 1.2 + 0.055 * text.length) + 0.5; return q; }); this.cue = 0; return at; }
  private speak(dt: number) { this.cue += dt; while (this.lines.length && this.cue >= this.lines[0].at) { const l = this.lines.shift()!; this.say(l.who, l.text); } }

  // ------------------------------------------------------------------- walk --
  private begin() {
    const { g } = this, P = g.player, b = this.band!; const a = b.trail.at(b.head, spot()); b.trail.cut(b.head);
    for (const q of straight(g.world, a.x, a.y, a.z, P.x, P.y, P.z) ?? [[P.x, P.y, P.z] as [number, number, number]]) b.trail.add(...q);
    if (!this.tail) { this.tail = new Joiners(g.world, b); this.guests?.push(this.tail); this.from = b.head; }
    this.enter('follow'); this.last = [P.x, P.y, P.z]; b.march.bpm = 130; b.look = 0.03; if (!this.done) g.quests.step(ID, 1); this.lines.length = 0; this.heard = 0; this.away = this.homeward = false;
  }
  private following(dt: number) {
    const { g } = this, P = g.player, b = this.band!, m = b.march, T = b.trail, L = this.last!;
    if (b.ring) { this.circle(dt); return; }
    const v = hypot(P.vx, P.vz), rides = g.garage.riding && !g.garage.walking, wet = P.swimming, y = wet ? under(g.world, P.x, P.z, P.y) : P.y;
    // The path is what the player walks on.
    const step = hypot(P.x - L[0], P.z - L[2]);
    if (P.climb) this.leapt = true;
    if (step >= 0.4 && (P.grounded || wet) && !P.climb) { T.add(P.x, y, P.z, this.leapt || step > 2.2); this.last = [P.x, y, P.z]; this.leapt = false; }
    const reach = hypot(P.x - T.p[T.p.length - 1].x, P.z - T.p[T.p.length - 1].z), h = T.at(b.head, this.aim), away = hypot(P.x - h.x, P.z - h.z);
    // Lights: they stop at a red one, whoever has gone ahead.
    let stop = Infinity, red = -1; { const p = T.p; for (let i = T.find(b.head, h.i) + 1; i < p.length && p[i].s < b.head + 7; i++) if (p[i].cross >= 0 && p[i].cross !== p[i - 1].cross && p[i].s > b.head + 0.1) { if (!this.walk(p[i].cross, this.red >= 0 ? 5 : 3)) { stop = p[i].s - 0.55; red = p[i].cross; } break; } }
    // And for a car that stands in the way; not for ever, if it waits for them as well.
    { const d = this.car(b, h.i); this.patience = d < Infinity ? this.patience + dt : max(0, this.patience - 2 * dt); if (this.patience > 12) this.patience = 30; if (d < Infinity && this.patience < 12) stop = min(stop, b.head + d - 1); }
    const gap = T.gapAfter(b.head, h.i) - 0.35, goal = T.end + reach - GAP, limit = min(goal, stop, gap), left = limit - b.head;
    if (!this.going && left > (stop < goal || gap < goal ? 0.35 : 0.75) && (Math.floor(m.b) !== this.count || !this.heard)) this.going = true; this.count = Math.floor(m.b); if (this.going && left < 0.06) this.going = false;
    const want = this.going ? min(3.9, sqrt(max(0, 2 * 2.2 * left)), max(0.7, min(v, 3.7)) + max(0, goal - b.head) * 0.7) : 0;
    this.v += max(-6 * dt, min((this.v < 1.6 ? 5 : 1.5) * dt, want - this.v)); if (!this.going) this.v = 0; this.v = min(this.v, max(0, left) / dt);
    T.wide += (0.95 + 0.42 * max(0, this.v - PACE) - T.wide) * min(1, 2 * dt);
    this.still = this.going ? 0 : this.still + dt;
    // Music: it goes as their feet go. A roll, and off.
    if (this.going) { if (!this.heard) { this.heard = 1; m.b = floor2(m.b) - 1.99; m.quiet(); m.roll(2, 0.9); m.go('play', 2, true, WALKING, this.done ? 24 : 0); } else m.go('play', 2); } else if (red >= 0 && left < 0.5) m.go('wait', 1); else if (this.still > 0.3 && m.mode === 'play') m.go('mark', 2);
    const waits = !this.going && red >= 0 && left < 0.5;
    b.mark = this.going || waits ? 0 : 0.15; this.glance(waits ? m.b : -1); if (waits && this.red < 0) this.red = m.b; if (!waits) this.red = -1;
    const pace = tempo(max(this.v, this.going ? 1.6 : PACE)), quick = m.bpm > 150; m.lag += ((quick ? 0.42 : 0) - m.lag) * (1 - exp(-(quick ? 0.25 : 0.7) * dt));
    b.update(dt, this.v, pace, g.stage.camera.position); T.drop(b.head - LONG - 60);
    // The player keeps their pace, and their feet the beat.
    const near = away < 12 && g.garage.walking && !g.act; P.keeps = near ? [PACE, 3.6] : null; g.beat = near && this.going && v > 0.6 ? this.beatOf(m.b, m.bpm) : null;
    // Nobody practices as long as there is hope.
    if (this.still > 10 && m.mode === 'mark' && m.practice < 0 && !waits) { m.practice = Math.ceil(m.b / 4) * 4; this.scaleT = 0; } if (m.practice >= 0 && (this.scaleT += dt) > 17) m.practice = -1;
    // Too fast, or gone.
    this.fast = (rides && v > 5) || v > 5.6 ? this.fast + dt : max(0, this.fast - dt); this.blocked = gap < goal - 0.5 && left < 0.4 ? this.blocked + dt : 0;
    if (this.blocked > 0.6) this.around();
    if (this.fast > 1.2 || away > (waits ? 110 : 70) || this.blocked > 45) { this.say(0, this.blocked > 45 ? W.WALL : W.FAST); this.giveUp(); return; }
    if (!this.done) { const S = SEAT, d = hypot(P.x - S.x, P.z - S.z); if (d < 15 && hypot(h.x - S.x, h.z - S.z) < 24 && this.pearl.who) { this.arrive(); return; } }
    this.meet(P.x, P.z, h.i);
    if (this.still > 1.6 && v < 0.2 && away < 6 && !waits && !g.act) g.prompts.offer({ label: this.done ? 'Let them go' : 'Send them home', dist: 3.4, act: () => { if (this.done) this.enter('bow'); else { this.say(0, W.BACK); this.enter('stand'); this.homeward = true; b.march.quiet(); } } });
  }
  private patience = 0; private ahead = spot();
  /** Metres to the next car, or something else that moves about, across the way of any of the three files; infinity if there is none within a few steps. */
  private car(b: Band, near: number) {
    const K = this.g.world.collision, h = this.aim; if (!K.moving.some((q) => q.maxX - q.minX + q.maxZ - q.minZ > 3.5 && h.x > q.minX - 4 && h.x < q.maxX + 4 && h.z > q.minZ - 4 && h.z < q.maxZ + 4)) return Infinity;
    this.ahead.i = near; for (const d of [0.5, 1, 1.5, 2, 2.5, 3]) { if (b.head + d > b.trail.end) break; const a = b.trail.at(b.head + d, this.ahead); for (const o of [0, a.r, -a.l]) { const x = a.x - a.tz * o, z = a.z + a.tx * o; for (const q of K.moving) if (q.maxX - q.minX + q.maxZ - q.minZ > 3.5 && x > q.minX - 0.4 && x < q.maxX + 0.4 && z > q.minZ - 0.4 && z < q.maxZ + 0.4 && K.tight(x, z, a.y + 0.5, a.y + 1.6, 0.35)) return d; } }
    return Infinity;
  }
  private leapt = false; private count = 0; private homeward = false; private pulse = { at: 0, rate: 1, mark: 0 };
  private beatOf(b: number, bpm: number) { this.pulse.at = (b + 1) / 2; this.pulse.rate = bpm / 120; return this.pulse; }
  /** Left, right, and left again, all at once. */
  private glance(b: number) { const B = this.band!; if (b < 0) { B.face = 0; return; } const u = (b - (this.red < 0 ? b : this.red)) % 16; B.face = u < 1 ? 0 : u < 2.5 ? 1 : u < 4.5 ? -1 : u < 6.5 ? 1 : 0; }
  /** The player has come down again on the other side of what nobody walks through: is there a way round? */
  private around() {
    const { g } = this, P = g.player, b = this.band!; if (!P.grounded || this.asking) return; const a = b.trail.at(b.head, spot()), way = hypot(P.x - a.x, P.z - a.z) < 45 ? straight(g.world, a.x, a.y, a.z, P.x, P.y, P.z) : null;
    const take = (l: [number, number, number][]) => { b.trail.cut(b.head); for (const q of l) b.trail.add(...q); this.last = [P.x, P.y, P.z]; this.blocked = 0; };
    if (way) { take(way); return; } if (this.blocked < 2.5 || (this.blocked % 4) > dtOf) return;
    // Streets and paths know one, if there is any.
    this.asking = true; g.finder.router.ask('foot', [a.x, a.z], [P.x, P.z], (l) => {
      this.asking = false; if (!l || this.band !== b || this.state !== 'follow' || this.blocked <= 0) return; const out = thread(g.world, a.x, a.y, a.z, [...l.slice(1), [P.x, P.z]]);
      if (out && out.length > 1 && abs(out[out.length - 1][1] - P.y) < 1.2) take(out);
    }, 'parade');
  }
  /** They stay behind, and wait at the next light. */
  private giveUp() { const b = this.band!; b.march.quiet(); this.enter('stand'); if (this.done) { this.enter('bow'); return; } this.homeward = false; this.away = true; }
  private away = false;
  /** While nobody looks, whoever was left behind goes where they wait: at the nearest light, or at their corner. */
  private move(dt: number) {
    if (!this.away && !this.homeward) return; void dt; const { g } = this, b = this.band!, P = g.player, [x, z] = b.middle; if (hypot(P.x - x, P.z - z) < 25 || b.men.some((m) => m.i % 4 === 0 && seen(g, m.p.x, m.p.y + 1, m.p.z, 0.8))) return;
    const N = this.street?.net, best = { d: 400, p: null as Post | null }; if (this.away && N) { this.near.length = 0; N.walksNear(x, z, 260, this.near); for (const w of new Set(this.near)) { if (N.wk[w] !== 2) continue; const L = N.line(w); for (const e of [0, 1]) { const i = e ? L.n - 1 : 0, j = e ? 0 : L.n - 1, d = hypot(L.x[i] - x, L.z[i] - z), yaw = atan2(-(L.x[j] - L.x[i]), -(L.z[j] - L.z[i])), px = L.x[i] + sin(yaw) * 1.4, pz = L.z[i] + cos(yaw) * 1.4; if (d < best.d && hypot(P.x - px, P.z - pz) > 25 && g.world.isReady(px, pz, 12) && straight(g.world, px, g.world.surface(px, pz).y, pz, px + sin(yaw) * (LONG + 1), g.world.surface(px, pz).y, pz + cos(yaw) * (LONG + 1))) { best.d = d; best.p = { x: px, z: pz, yaw, sign: w }; } } } }
    const p = best.p ?? { ...CORNER, sign: -1 }; this.away = this.homeward = false; this.post = p; this.pin(); if (hypot(P.x - p.x, P.z - p.z) < 220 && g.world.isReady(p.x, p.z, 12)) this.make(p); else this.clear();
  }
  /** The pin of the quest is where they stand. */
  private pin() { const q = QUESTS.find((e) => e.id === ID); if (q) { q.x = this.post.x - sin(this.post.yaw) * 3.4; q.z = this.post.z - cos(this.post.yaw) * 3.4; q.look = [this.post.x, this.post.z]; } }

  // ------------------------------------------------------- perpetual motion --
  /** Has the player come round to the last rank? And stepped out? */
  private meet(x: number, z: number, near: number) {
    void near; const b = this.band!, T = b.trail, tail = b.head - LONG, r = T.nearest(x, z, max(T.start, tail - 16), tail + 0.5), on = r.d < 1.15 && T.end - r.s > 14 && this.going;
    if (on) { const a = T.at(r.s, spot()), P = this.g.player, v = hypot(P.vx, P.vz) || 1; if ((P.vx * a.tx + P.vz * a.tz) / v > 0.55) { this.closing = min(3, this.closing + 1 / 60); this.ringS = r.s; this.ringEnd = T.end; if (this.closing > 0.45) this.g.quests.hint('perpetual'); } } else if (this.closing > 0.45 && r.d > 1.9 && r.d < 6 && T.end - this.ringEnd < 6) this.shut(); else if (r.d > 6 || T.end - this.ringEnd >= 6) this.closing = 0;
  }
  private ringEnd = 0;
  private shut() {
    const { g } = this, b = this.band!, T = b.trail, s0 = this.ringS; T.cut(this.ringEnd); const e = T.p[T.p.length - 1], a = T.at(s0, spot()), d = hypot(a.x - e.x, a.z - e.z), n = Math.ceil(d / 0.4);
    for (let i = 1; i <= n; i++) T.add(e.x + ((a.x - e.x) * i) / n, e.y + ((a.y - e.y) * i) / n, e.z + ((a.z - e.z) * i) / n);
    // A copy of the ring before and after, so that the way ahead is smooth at the seam.
    const L = T.end - s0, copy = T.p.filter((q) => q.s > s0 && q.s <= s0 + L); for (let k = 0; k < 2; k++) for (const q of copy) T.add(q.x, q.y, q.z); b.close(s0 + L * 0.5, L);
    this.closing = 0; this.free(); this.ringed = true; g.quests.complete('perpetual');
  }
  private circle(dt: number) { const { g } = this, b = this.band!, P = g.player, [x, z] = b.middle; this.v += (1.75 - this.v) * min(1, 2 * dt); b.mark = 0; b.face = 0; b.update(dt, this.v, tempo(this.v), g.stage.camera.position); if (hypot(P.x - x, P.z - z) > 230) { this.ringed = false; this.clear(); } }

  private clapped() {
    const b = this.band; if (!b) return; const P = this.g.player, [x, z] = b.middle; if (hypot(P.x - x, P.z - z) > 30) return;
    if (this.ringed) { this.ringed = false; const s = b.head, T = b.trail, L = b.ring; b.ring = 0; T.cut(s); void L; b.march.quiet(); this.enter('stand'); this.homeward = !this.done; if (this.done) this.enter('bow'); return; }
    if (this.done && this.state === 'follow') this.enter('bow');
  }

  // --------------------------------------------------------------- the lake --
  private n = 0; private phase = 0;
  private arrive() {
    const b = this.band!; this.enter('lake'); b.march.go('silent', 2); this.phase = 0; this.n = W.years(new Date()); this.pearl.watch({ x: SEAT.x + 6, y: this.pearl.who!.y + 1.3, z: SEAT.z });
    // A half circle in two rows, the big ones behind; each goes to the nearest place that is left.
    const row = [[0, 1, 2, 9, 10, 11, 12, 14], [3, 4, 5, 6, 7, 8, 13, 15, 16, 17]];
    row.forEach((who, k) => { const R = k ? 7.1 : 5.7, n = who.length, spots = who.map((_, i) => { const a = ((i / (n - 1)) * 2 - 1) * (k ? 1.12 : 1.02); return { x: SEAT.x + cos(a) * R, z: SEAT.z + sin(a) * R, yaw: PI / 2 - a }; }).sort((p, q) => p.z - q.z), men = who.map((i) => b.men[i]).sort((p, q) => p.p.z - q.p.z); men.forEach((m, i) => { const s = spots[i]; b.send(m, s.x, s.z, atan2(-(SEAT.x - s.x), -(SEAT.z - s.z))); }); });
    this.tail?.listen(SEAT.x, SEAT.z, SEAT.yaw); const n = this.n; this.script([[1.6, 0, 'Is that the lake? They said it was big.'], [5.6, 1, `You are ${W.inWords(n)} years late.`], [9.0, 0, 'There was a light.'], [12.0, 1, 'Sit up straight and play.']]);
  }
  private script(l: [number, 0 | 1, string][]) { this.lines = l.map(([at, who, text]) => ({ at, who, text })); this.cue = 0; }
  private concert(dt: number) {
    const { g } = this, b = this.band!, m = b.march, P = g.player; const far = hypot(P.x - SEAT.x, P.z - SEAT.z); if (far > 90 && this.phase < 3) { this.lost = true; this.post = { ...CORNER, sign: -1 }; this.clear(); this.pearl.watch(null); return; }
    const there = b.men.every((q) => q.there); b.step = this.phase !== 0;
    if (this.phase === 0 && there && this.t > 15) { this.phase = 1; this.t = 0; b.ready = true; m.bpm = 120; m.b = 0; }
    else if (this.phase === 1 && this.t > 1.2) { this.phase = 2; this.t = 0; m.go('play', 4, true, PLAYED); }
    else if (this.phase === 2 && m.over) { this.phase = 3; this.t = 0; b.ready = false; this.pearl.clap(true); audio.play('clap', 0.7); }
    else if (this.phase === 3) { b.bow = this.t > 0.9 && this.t < 2.8 ? 1 : 0; if (this.t < 5) { this.cue2 -= dt; if (this.cue2 < 0) { this.cue2 = 0.48; audio.play('clap', 0.5 * audio.near(SEAT.x, SEAT.z, 30)); } } if (this.t > 5.2) { this.phase = 4; this.pearl.clap(false); this.pearl.watch(null); this.say(1, W.AFTER(this.n)[0]); } }
    else if (this.phase === 4 && this.t > 9.5) { this.pearl.go(); g.quests.complete(ID); b.bow = 0; this.scatter(); return; }
    b.update(dt, 0, 120, g.stage.camera.position); b.look = this.phase === 2 ? 0.05 : 0.02;
  }
  private cue2 = 0;
  /** Home, each in a direction of their own, still playing. */
  private scatter() { const b = this.band!; this.enter('home'); b.step = false; this.dir = b.men.map((m) => 0.15 + ((m.i * 0.618) % 1) * 2.75); this.tuba = 0; b.march.go('play', 4, true, WALKING, 56); for (const m of b.men) m.goal = null; this.gone.clear(); }
  private gone = new Set<number>(); private probe = 0;
  private leaving(dt: number) {
    const { g } = this, b = this.band!, P = g.player, m = b.march; this.probe -= dt; const look = this.probe < 0; if (look) this.probe = 0.35; const was = this.tuba; this.tuba += dt;
    for (const q of b.men) {
      if (q.p.hidden) continue; if (this.t < 0.4 + q.i * 0.35) { q.goal ??= { x: q.p.x, z: q.p.z, yaw: q.p.yaw, pace: 1.3 }; continue; }
      if (look || !q.goal || q.there) { // on the way they go, or a little beside it where something is in it
        let a = this.dir[q.i], ok: [number, number] | null = null; const y = q.p.y, d = 3; for (const e of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9]) { const u = q.p.x - sin(a + e) * d, w = q.p.z - cos(a + e) * d; if (!g.world.surface(u, w).water && straight(g.world, q.p.x, y, q.p.z, u, y, w)) { ok = [u, w]; if (abs(e) > 1) this.dir[q.i] += e * 0.5; break; } } a = this.dir[q.i];
        if (ok) { q.goal = { x: ok[0], z: ok[1], yaw: q.p.yaw, pace: 1.15 + 0.25 * ((q.i * 0.37) % 1) }; q.there = false; }
      }
      const d = hypot(q.p.x - P.x, q.p.z - P.z); if (this.t > 14 && (d > 150 || (d > 45 && look && !seen(g, q.p.x, q.p.y + 1, q.p.z, 0.9)))) { q.p.hidden = true; if (q.kind === 'tuba') q.p.hidden = true; }
    }
    // The tubas are heard longest, with the tune, when the rest of them has gone round a corner.
    if (this.t > 34 && m.mode === 'play') m.go('silent', 4); if (this.t > 36) m.lonely(this.tuba, was);
    b.update(dt, 0, 116, g.stage.camera.position); if (this.t > 125 || (this.t > 40 && hypot(P.x - SEAT.x, P.z - SEAT.z) > 400)) this.clear();
  }
  /** They bow, and stay where they are until one looks away. */
  private bowing(dt: number) { const { g } = this, b = this.band!; if (this.t < dt * 1.5) b.march.go('silent', 1); b.bow = this.t > 0.5 && this.t < 2.4 ? 1 : 0; b.update(dt, 0, 130, g.stage.camera.position); if (this.t > 3.4 && !b.men.some((m) => seen(g, m.p.x, m.p.y + 1, m.p.z, 0.8))) { this.clear(); this.summon = -4; } }

  private listen() {
    const { g } = this, P = g.player, b = this.band!; if (this.state === 'stand') this.move(0); const c = this.band; if (!c) return;
    const roof = this.state === 'follow' && (this.probeRoof -= 1) < 0 ? ((this.probeRoof = 20), (this.roof = g.world.ceiling(P.x, P.z, P.y + 2.2) < P.y + 14 ? 1 : 0)) : this.roof, k = c.hear(P.x, P.z, P.yaw, roof, this.state === 'home' ? 170 : 95); if (k > 0.02 && c.march.mode !== 'silent') audio.own(); void b;
  }
  private roof = 0; private probeRoof = 0;

  /** Pearl and the plate on the post, for whoever is near. */
  private scenery() {
    const { g } = this, P = g.player, d = hypot(P.x - SEAT.x, P.z - SEAT.z);
    if (!this.done || this.state === 'home' || this.state === 'lake') { if (d < 160 && !this.pearl.here && !this.done && g.world.isReady(SEAT.x, SEAT.z, 10)) this.pearl.come(); if (d > 200) this.pearl.leave(); } else if (this.pearl.here && d > 60) this.pearl.leave();
    if (this.pearl.here && d < 3 && !this.done && this.state !== 'lake' && g.garage.walking && !g.act) g.prompts.offer({ label: 'Say hello', dist: d * 0.6, act: () => { this.say(1, W.WAITING[this.told++ % W.WAITING.length]); } });
    if (this.pearl.gone && this.pearl.here && this.pearl.who && !seen(g, this.pearl.who.x, this.pearl.who.y + 1, this.pearl.who.z, 0.8)) this.pearl.leave();
    // Nobody walks through her and her chair.
    if (this.pearl.sits && d < 0.68 && abs(P.y - this.pearl.y) < 1.2 && !g.act) { const k = 0.68 / max(0.05, d), u = d < 0.05 ? 1 : (P.x - SEAT.x) * k, w = d < 0.05 ? 0 : (P.z - SEAT.z) * k; P.x = SEAT.x + u; P.z = SEAT.z + w; }
    const c = hypot(P.x - CORNER.x, P.z - CORNER.z); if (this.done && c < 90 && !this.plate) { g.stage.scene.add((this.plate = plate(g.world, CORNER.x + 1.1, CORNER.z + 1.9))); } else if (this.plate && c > 120) { this.plate.removeFromParent(); this.plate.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.plate = null; }
  }
}
const dtOf = 1 / 50, sqrt = Math.sqrt, floor2 = (b: number) => Math.floor(b / 2) * 2 + 2;
