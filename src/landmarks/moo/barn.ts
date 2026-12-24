import * as THREE from 'three';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { key } from '../../core/input';
import { reading, utter } from '../../core/murmur';
import type { Act, Game } from '../../game/game';
import { pick, TOPS } from '../../game/looks';
import { el, show, text } from '../../ui/dom';
import { BEFORE } from '../ruth/play';
import { sit } from '../shows/kit';
import { hum, LENGTH } from './hum';
import './moo.css';
import { noise, scramble } from './noise';
import { at, DAIRY, SEAT } from './plan';
import { type Sight, SIGHTS, type Stage, VIEW } from './stage';
import { AGAIN, BETWEEN, CAST, END, ENOUGH, EVE, FIRST, type Guest, KNOWN, NIGHT, type Step, TALKS, type Who } from './talk';

export const ID = 'moo';
/** Seconds of the lids on their way down and up, and of the dark before anybody dares to speak. */
const DOWN = 0.34, UP = 0.13, HUSH = 2.5;
const { min, max } = Math;
type Item = Step | { mark: () => void } | { hum: true };

/** One sits on a bale. As long as one looks, nothing happens. */
export class Barn {
  stage: Stage | null = null;
  /** Somebody sits there. */ on = false;
  /** The player wants them shut, and how far they are: 0 open, 1 shut. */ shut = false; lid = 0;
  /** Everything said so far, for the suite: [who, line]. `cut` marks what was broken off. */ log: { who: Who; say: string; cut?: boolean }[] = [];
  /** Seconds in the dark, or since the eyes were opened. */ t = 0; humming = 0;
  private queue: Item[] = []; private wait = 0; private line: { who: Who; say: string; stop: () => void; t: number; long: number } | null = null;
  /** What goes on in the dark at the moment, so what is seen when it ends. */ sight: Sight | null = null; private played = new Set<number>(); private after: 'talk' | 'between' | 'end' | 'hum' | 'rest' = 'talk';
  /** Talks heard while sitting here, and how often the eyes were shut. */ private heard = 0; private times = 0; private told = false; private evening = false;
  private still = 0; private glow = 0; private lit = false; private stopHum: (() => void) | null = null; private cutAt = 0; private aim = { yaw: 0, pitch: 0, fov: 60 }; private act: Act | null = null; private shown: Sight | 'row' = 'row'; private blinkAt = -1;
  private lids = el('div', 'lids'); private up = el('i', 'up'); private low = el('i', 'low'); private fire = el('u', ''); private says = el('div', 'lidsay'); private box = el('div', ''); private who = el('small', ''); private words = el('span', '');

  constructor(private g: Game) {
    this.lids.append(this.up, this.low, this.fire); this.box.append(this.who, this.words); this.says.append(this.box); this.says.setAttribute('aria-live', 'polite'); this.lids.hidden = this.says.hidden = true; g.hud.root.prepend(this.lids); g.hud.root.append(this.says);
  }
  private get n() { return this.g.store.data.counts; }
  /** Before the end, one only knows voices. */
  private name(w: Who) { return this.g.quests.has(ID) || this.told ? CAST[w].name : CAST[w].unseen; }
  private guest(): Guest { const d = this.g.store.data; return { shirt: shirt(pick(TOPS, d.look.top).name), hers: (BEFORE + (this.n['ruth:won'] ?? 0)).toLocaleString('en-US'), beaten: this.g.quests.has('ruth') }; }

  // ------------------------------------------------------------------ to sit --
  begin() {
    const { g } = this, P = g.player; if (g.act || !this.stage || !g.claims.take('farm', ID)) return;
    const [x, y, z] = at(SEAT.x, 0, SEAT.z - 0.12);
    this.on = true; this.shut = false; this.lid = 0; this.t = 0; this.heard = this.times = 0; this.told = this.evening = false; this.sight = null; this.played.clear(); this.queue = []; this.line = null; this.shown = 'row'; this.blinkAt = -1; this.look('row', true); this.after = 'talk'; this.humming = 0;
    this.act = sit(g, { x, y, z, yaw: DAIRY.yaw(0, -1), h: 0.42, title: 'On a bale', leave: 'Get up', keys: [key('Space', 'Space', g.hud.touch ? 'Close your eyes' : 'Hold to close your eyes')], update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), done: () => this.leave() });
    this.act.music = 'none'; this.act.own = 'own'; P.yaw = this.aim.yaw; P.pitch = this.aim.pitch; show(this.lids, true); document.body.classList.add('onbale'); this.draw();
  }
  private leave() {
    if (!this.on) return; const { g } = this; this.on = false; this.shut = false; this.act = null; this.cut(); this.quiet(); this.lid = 0; this.queue = []; show(this.lids, false); show(this.says, false); document.body.classList.remove('onbale'); g.stage.lens();
    if (this.told) this.finish(); if (this.stage && this.stage.now !== 'row') this.stage.be('row');
  }
  private finish() { const { g } = this; if (!g.quests.has(ID)) g.quests.complete(ID); }
  private quiet() { this.stopHum?.(); this.stopHum = null; this.humming = 0; }

  // ------------------------------------------------------------------- frames --
  private update(dt: number) {
    const { g } = this, I = g.input; if (dt <= 0) return;
    // A key is held; on a phone the button stays until it is touched again.
    if (g.hud.touch) { if (I.hit('Space')) this.want(!this.shut); } else this.want(I.held('Space'));
    if (this.act) this.act.keys = [key('Space', 'Space', this.shut ? (g.hud.touch ? 'Open your eyes' : 'Let go to look') : g.hud.touch ? 'Close your eyes' : 'Hold to close your eyes'), key('KeyE', 'E', 'Get up')];
    this.lid = this.shut ? min(1, this.lid + dt / DOWN) : max(0, this.lid - dt / UP); this.t += dt;
    if (this.shut) this.dark(dt); else this.bright();
    this.glow += ((this.shut && this.lit ? 1 : 0) - this.glow) * min(1, dt * (this.lit ? 0.9 : 6)); this.draw();
  }
  private want(shut: boolean) {
    if (shut === this.shut) return; this.shut = shut; this.t = 0;
    if (shut) { this.times++; this.still = 0; this.queue = []; this.wait = HUSH; this.played.clear(); this.blinkAt = -1; show(this.says, false); this.line = null; this.after = 'talk'; noise('straw'); this.prelude(); } else this.open();
  }

  // -------------------------------------------------------------- in the dark --
  private get eve() { const t = this.g.stage.conditions.time, d = new Date(t.getTime() - 5 * 3600000), [m, k] = DATE.format(d).split('/').map(Number); return m === 12 && k === 24 && (chicagoHour(t) >= 22 || chicagoHour(t) < 5); }
  private prelude() {
    if (this.eve && !this.evening) { this.queue.push(...EVE); }
    if (this.told) { this.after = 'hum'; this.queue.push({ rest: 1.5 }); return; }
    if (this.times > 1 && this.next() >= 4) this.after = 'between'; // it rings, or it is very quiet: that comes before any talk
    this.queue.push(...(this.g.quests.has(ID) && this.times === 1 ? KNOWN : this.times === 1 ? FIRST : AGAIN));
  }
  /** What comes next: a talk, something one would like to see, a talk, and at last the end. */
  private more() {
    const { n } = this, Q = this.queue, done = this.g.quests.has(ID);
    if (this.after === 'talk' && (done ? this.heard >= ENOUGH : (n['moo:heard'] ?? 0) >= ENOUGH)) this.after = done ? 'hum' : 'end';
    switch (this.after) {
      case 'talk': { const i = n['moo:next'] ?? 0; Q.push(...TALKS[i % TALKS.length].steps(this.guest()), { mark: () => { n['moo:next'] = i + 1; n['moo:heard'] = (n['moo:heard'] ?? 0) + 1; this.heard++; this.g.store.touch(); } }, { rest: 2.2 }); this.after = 'between'; return; }
      case 'between': {
        this.after = 'talk'; if (!done && (n['moo:heard'] ?? 0) >= ENOUGH) return; const i = this.next(); if (i < 0) return;
        Q.push({ mark: () => { this.sight = SIGHTS[i]; this.played.add(i); } }, ...BETWEEN[i], { mark: () => { if (this.sight === 'phone' || this.sight === 'empty') this.sight = null; } }, { rest: 1.0 }); return;
      }
      case 'end': this.after = 'hum'; Q.push({ mark: () => { this.sight = 'friends'; } }, ...END(this.guest()).flatMap((s): Item[] => ('say' in s && s.say.startsWith('But then') ? [s, { mark: () => { this.told = true; } }] : [s]))); return;
      case 'hum': this.after = 'rest'; Q.push({ hum: true }, ...NIGHT); return;
      case 'rest': Q.push({ rest: 30 }); return;
    }
  }
  /** The first thing not seen yet; once all have been, one after the other. */
  private next() { const m = this.n['moo:seen'] ?? 0, l = SIGHTS.map((_, i) => i).filter((i) => !this.played.has(i)), fresh = l.find((i) => !(m & (1 << i))); return fresh ?? (l.length ? l[(this.n['moo:next'] ?? 0) % l.length] : -1); }

  private dark(dt: number) {
    if (this.lid < 1 && this.t > 1) return;
    if (this.stopHum || this.humming > 0) audio.own();
    if (this.line) { this.line.t += dt; if (this.line.t > this.line.long && !this.says.hidden) show(this.says, false); }
    // Somebody moves in the straw now and then.
    if ((this.still -= dt) < 0) { this.still = 5 + Math.random() * 8; if (this.t > 3 && !this.humming) noise(Math.random() < 0.6 ? 'straw' : 'card'); }
    if (this.humming > 0 && (this.humming -= dt) <= 0) { this.humming = 0; this.stopHum = null; }
    for (let i = 0; (this.wait -= i ? 0 : dt) <= 0 && i < 9; i++) {
      if (!this.queue.length) this.more(); const s = this.queue.shift(); if (!s) { this.wait = 0.5; break; }
      if ('mark' in s) s.mark(); else if ('rest' in s) this.wait += s.rest; else if ('noise' in s) { noise(s.noise); if (s.noise === 'match') { this.lit = this.evening = true; } this.wait += 0.35; }
      else if ('hum' in s) { this.humming = LENGTH; this.stopHum = hum(0.65); this.wait += LENGTH + 0.6; show(this.says, false); } else { const long = this.say(s); this.wait += long + 0.28; }
    }
  }
  private say(s: Extract<Step, { say: string }>) {
    const c = CAST[s.who], long = reading(s.say), { stop } = utter(s.say, s.close ? { ...c.voice, rough: 0.05, quick: 0.8 } : c.voice, (s.level ?? 1) * (s.close ? 4.4 : 2.9) * (s.who === 'cow' ? 1.35 : 1), s.close ? 0.85 : c.pan);
    this.log.push({ who: s.who, say: s.say }); this.line = { who: s.who, say: s.say, stop, t: 0, long }; this.caption(this.name(s.who), s.say, s.close ? 0.9 : c.pan, false); return long;
  }
  private caption(who: string, say: string, pan: number, cut: boolean) { text(this.who, who); text(this.words, say); this.box.style.setProperty('--pan', String(pan)); this.says.classList.toggle('cut', cut); this.says.classList.remove('in'); void this.says.offsetWidth; this.says.classList.add('in'); show(this.says, true); }
  /** Mid-sentence, if there is one. */
  private cut() {
    const l = this.line; this.line = null; if (!l) return; l.stop(); const spoken = min(1, l.t / max(0.6, l.long - 1.0)); if (spoken >= 1 || l.t > l.long) { show(this.says, false); return; }
    const k = max(4, Math.round(l.say.length * spoken)), part = `${l.say.slice(0, k).replace(/[\s.,?!"]+$/, '')}…`; this.log[this.log.length - 1].cut = true; this.log[this.log.length - 1].say = part; this.caption('', part, 0, true); this.cutAt = 0.95;
  }

  // ------------------------------------------------------------ and everybody --
  private open() {
    const S = this.stage!, { n } = this; this.cut(); this.quiet(); this.lit = false;
    // Opened too soon: nobody has begun anything yet.
    const early = this.times > 0 && !this.log.length; let s: Sight | 'row' = this.told ? 'friends' : early ? 'row' : this.sight === 'friends' ? 'cards' : this.sight ?? SIGHTS[max(0, this.next())];
    if (s === 'phone' && !this.sight) s = 'cards'; // no telephone without having heard it ring
    if (s !== 'row' && s !== 'friends') { n['moo:seen'] = (n['moo:seen'] ?? 0) | (1 << SIGHTS.indexOf(s)); this.g.store.touch(); } this.sight = null; S.be(s); this.look(s, true);
  }
  private bright() {
    const S = this.stage!, v = VIEW[this.shown], { t } = this; S.eye = [SEAT.x, 1.16, SEAT.z];
    if (this.cutAt > 0 && t > this.cutAt) { this.cutAt = 0; show(this.says, false); }
    if (this.shown === 'row' && this.blinkAt < 0) return;
    if (this.shown === 'empty') { if (S.now === 'row') this.shown = 'row'; return; }
    // One has to blink sometimes. That is all they need.
    if (this.blinkAt < 0 && t > v.s) this.blinkAt = t;
    if (this.blinkAt >= 0) { const k = t - this.blinkAt; this.lid = k < 0.10 ? k / 0.10 : k < 0.30 ? 1 : max(0, 1 - (k - 0.30) / 0.12); if (k >= 0.10 && S.now !== 'row') { scramble(); S.be('row'); this.look('row', true); } if (k > 0.42 && S.now === 'row') { this.blinkAt = -1; if (this.told) { this.told = false; this.finish(); } } }
  }
  /** The pig has said it. */
  moo() { const c = CAST.pig; utter('Moo.', c.voice, 2.2, 0.15); if (this.on) { this.log.push({ who: 'pig', say: 'Moo.' }); this.caption('', 'Moo.', 0, true); this.cutAt = this.t + 1.7; } else this.g.hud.line('The pig', 'Moo.', 2.4); }

  // -------------------------------------------------------------------- eyes --
  /** Turn to something: the eyes open where it happens. */
  private look(s: Sight | 'row', now: boolean) {
    this.shown = s; const v = VIEW[s], { g } = this, P = g.player, dx = v.to[0] - SEAT.x, dz = v.to[2] - SEAT.z, d = Math.hypot(dx, dz), a = g.stage.camera.aspect || 1.6, tan = max(v.h / 2, v.w / 2 / a) / d;
    this.aim = { yaw: DAIRY.yaw(dx, dz), pitch: Math.atan2(v.to[1] - 1.16, d), fov: min(a < 1 ? 92 : 74, (2 * Math.atan(tan) * 180) / Math.PI) }; if (now) { P.yaw = this.aim.yaw; P.pitch = this.aim.pitch; }
  }
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const { g, aim } = this, P = g.player; if (Math.abs(cam.fov - aim.fov) > 0.05) { cam.fov += (aim.fov - cam.fov) * (this.lid > 0.5 || this.t < 0.1 ? 1 : min(1, dt * 6)); cam.updateProjectionMatrix(); }
    // One can look about, but not behind oneself.
    let w = (P.yaw - DAIRY.yaw(0, -1)) % (2 * Math.PI); if (w > Math.PI) w -= 2 * Math.PI; if (w < -Math.PI) w += 2 * Math.PI; P.yaw = DAIRY.yaw(0, -1) + min(1.5, max(-1.5, w)); P.pitch = min(0.7, max(-0.7, P.pitch));
    g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch); return g.under(dt, cam.position);
  }
  private draw() {
    const k = this.lid * this.lid * (3 - 2 * this.lid), y = `${((1 - k) * 104).toFixed(1)}%`; this.up.style.transform = `translateY(-${y})`; this.low.style.transform = `translateY(${y})`; this.fire.style.opacity = this.glow < 0.01 ? '0' : (this.glow * this.lid * (0.78 + 0.10 * Math.sin(this.t * 9.1) * Math.sin(this.t * 3.7) + 0.06 * Math.sin(this.t * 17))).toFixed(3);
  }
}
const DATE = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
/** "Red tee" as somebody without a dictionary would say it. */
const shirt = (name: string) => { const w = name.toLowerCase().replace(/\btee\b/, 'shirt'); return w === 'the 606 shirt' ? 'green shirt' : w; };
