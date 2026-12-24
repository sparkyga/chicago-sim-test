import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { murmur, reading, type Voice } from '../../core/murmur';
import { Sketch } from '../../anim/modes';
import { solid } from '../../game/art';
import type { Act, Game } from '../../game/game';
import type { Person } from '../../render/people';
import type { Room } from '../../render/rooms';
import { card, judge } from '../../ui/card';
import { el, show, text } from '../../ui/dom';
import { Button, rumble, SLOW } from '../baseball/button';
import { Words } from '../baseball/cues';
import './rush/rush.css';
import { Band } from './rush/band';
import { calls, CRATE, RO, tongs } from './rush/crowd';
import { MEDALS } from './rush/leaves';
import { Chart, N, TUBS } from './rush/orders';
import { along, HUT, MID, STREET, TOP, TRACK } from './rush/place';
import { called, leaves, Scene } from './rush/scene';
import { BACK, BEATS, type Bar, Ear, type News, Shift } from './rush/shift';

/** The two o'clock rush: a night shift behind the counter of The Wieners Circle. Hot dogs go past seven tubs on the beat, and one button puts something on them. */
const VOICE: Voice = { hz: 178, quick: 1.55, rough: 0.25 };
const ID = 'rush';
const NEVER = Infinity;
/** Seconds from the last dog to the card. Another 0.6 later the button begins a new shift: whoever still presses in time with the music wants to read it. */
const CARD = 1.7;
/** Light that falls out of the open window onto those who wait, on top of the lamp over the ground in front of the hut. */
const SHINE = 0.34;
const GLOW: Room = (() => { const [x, , z] = HUT.world(2.0, 0, MID); return { x, z, a: HUT.a, hx: 2.6, hz: 3.4, y0: HUT.y - 1, y1: HUT.y + 3.4, color: 0xffe3b8, level: SHINE, keep: 1, soft: 1.7 }; })();

export class Rush {
  /** Somebody stands behind the counter. */
  on = false;
  /** Seconds since they put on the hat, without breaks. */
  T = 0;
  shift: Shift | null = null;
  scene: Scene | null = null;
  readonly band = new Band();
  /** What is known about this machine and whoever sits at it; it lasts as long as the page is open. */
  ear = new Ear();
  private button: Button; private words: Words;
  private says = el('div', 'rocalls'); private sayWho = el('b', '', 'Ro'); private sayText = el('span'); private sayRed = el('em', '', 'And ketchup.');
  private tip = el('div', 'rushtip'); private cap = el('div', 'rushkey'); private veil = el('div', 'rushveil');
  private act: Act | null = null;
  /** What Ro says now, until when; and which bar has been called. */
  private until = 0; private heard: Bar | null = null; private knocked = -1e9;
  private eyes: [number, number] = [0, 0];
  private first = false; private rights = 0; private stray = { t: -9, off: 0 };
  private ended = NEVER; private carded = false; private away = false; private silent = 0;
  private marks: number[] = []; private S = new Sketch(); private kidTold = false;
  /** For tests: fixed luck, and a clock that may stand still between two pictures. */
  rnd: () => number = Math.random; patient = false;
  private v = new THREE.Vector3();

  constructor(private g: Game, private ro: Person) {
    this.button = new Button(g, () => this.on, true); this.words = new Words(g, 2);
    this.says.append(this.sayWho, this.sayText, this.sayRed); for (const e of [this.says, this.tip, this.cap]) { e.hidden = true; g.hud.root.append(e); }
    document.body.append(this.veil);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.away = true; });
  }

  // --------------------------------------------------------------------- begin --
  begin() {
    const { g } = this;
    if (g.act || !this.scene) return;
    this.on = true; this.T = 0; this.eyes = [g.player.yaw, g.player.pitch]; this.first = !g.games.rounds(ID); this.away = false;
    g.player.autoRun = false;
    // A car in front of the window goes away: people stand there.
    g.garage.makeRoom((x, z) => { const [a, , b] = HUT.local(x, HUT.y, z); return Math.max(Math.abs(a - 2.2) - 2.2, Math.abs(b + 7.6) - 3.8); });
    this.act = g.act = { title: 'Night shift', keys: [], note: '', game: ID, music: 'none', update: (dt) => this.update(dt), view: (_dt, cam) => this.view(cam), cancel: () => this.leave() };
    document.body.classList.add('rush'); this.cut(170);
    this.hatch(true); g.rooms.add(GLOW);
    this.round(this.first ? 2.6 : 1.7);
    this.say('Finally. Wash your hands.', this.first ? 2.3 : 1.5, false);
  }
  /** Dark for so many milliseconds, instead of a picture that jumps. */
  private cut(ms: number) { this.veil.classList.add('on'); clearTimeout(this.dark); this.dark = window.setTimeout(() => this.veil.classList.remove('on'), ms); }
  private dark = 0;
  /** A new shift; the first call comes in `lead` seconds. */
  private round(lead: number) {
    const { g, T } = this, s = this.scene!, n = this.shift = new Shift(new Chart(this.rnd, this.first), this.ear, T + lead, this.first);
    card(g).close(); this.ended = NEVER; this.carded = false; this.heard = null; this.knocked = T; this.rights = 0; this.marks = []; this.until = this.quiet = this.silent = 0; this.stray.t = -9;
    s.tall = g.stage.camera.aspect < 1; s.crowd.tall = s.tall; s.begin(g.store.data.look); s.sign(!s.tall && !g.hud.touch); s.crowd.begin((i) => n.look(i).red === 'kid');
    this.place(); this.band.stop(); this.button.clear(); this.keys();
  }
  /** Ro stands outside with those who order, and calls through the window. */
  private place() { const [x, z] = RO(this.scene!.tall), [X, , Z] = HUT.world(x, 0, z), r = this.ro; r.x = X; r.y = HUT.y + STREET + CRATE; r.z = Z; r.yaw = HUT.yaw(-1, 0.12); r.mode = 'stand'; r.holds = [(this.tongs ??= solid(tongs())), null]; this.tongs.visible = true; }
  private tongs: THREE.Mesh | null = null;
  private keys() { const a = this.act; if (!a) return; a.keys = [key('Space', 'Space', this.shift!.over ? 'Again' : 'Drop it'), key('KeyE', 'E', 'Leave')]; }

  /** However it ends: a teleport, the menu, another act, E. What was served counts. */
  private leave() {
    if (!this.on) return;
    const { g } = this, s = this.shift;
    if (s && !this.carded && s.served) this.count(s);
    this.on = false; this.act = null; this.shift = null;
    this.band.stop(); this.words.clear(); card(g).close();
    for (const e of [this.says, this.tip, this.cap]) show(e, false);
    document.body.classList.remove('rush'); this.scene?.rest(); this.scene?.crowd.end(); this.hatch(false); g.rooms.remove(GLOW);
    this.ro.pose = null; this.ro.look = null; this.ro.holds = undefined; if (this.tongs) this.tongs.visible = false; this.home();
    [g.player.yaw, g.player.pitch] = this.eyes; g.stage.lens(); g.rig.cut(); this.cut(60);
  }
  /** Ro goes back to where she was. Set by the hut. */
  home: () => void = () => {};
  /** The pane of the order window is pushed up while somebody works. */
  private hatch(up: boolean) { const h = this.g.sites.live.get('wieners')?.root?.getObjectByName('hatch'); if (h) h.position.y = up ? 1.12 : 0; }

  // --------------------------------------------------------------------- frames --
  private get bars() { const s = this.shift!; return [s.was, s.now, s.then]; }

  private update(dt: number) {
    const { g } = this, s = this.shift!, S = this.scene!, I = g.input;
    if (I.hit('KeyE')) { I.eat('KeyE'); this.g.act = null; this.leave(); audio.play('mount', 0.5); return; }
    if (dt <= 0) return;
    [g.player.yaw, g.player.pitch] = this.eyes; // a mouse that moves turns nobody round
    if (this.away) { this.away = false; this.wait(); }
    this.T += dt;
    const T = this.T, pressed = this.button.read(dt), B = this.band;
    B.tick(T);
    if (B.lost && !this.patient) this.away = true;
    if (pressed !== null) { if (!s.over) s.press(T - pressed); else if (T > this.ended + CARD + 0.6) { this.first = false; this.cut(100); this.round(0.4); return; } }
    if (!s.over) s.to(T - (g.input.padded ? SLOW.pad : g.hud.touch ? SLOW.touch : SLOW.keys));
    for (const e of s.news.splice(0)) this.hear(e);
    if (!s.over) { this.calling(dt); B.plan(this.bars); }
    this.finish();
    this.marks = this.marks.filter((t) => t > T);
    const c = S.crowd, now = s.now, k = (T - now.at) / now.beat; c.mood.beat = k; c.mood.bob = Math.min(1, 0.35 + s.served / 14) * (s.over || this.silent > 0 ? 0 : 1); c.mood.clap += ((s.served >= 20 && !s.over && !this.silent ? 1 : 0) - c.mood.clap) * Math.min(1, dt * 5); c.mood.gasp += ((this.silent > 0 ? 1 : 0) - c.mood.gasp) * Math.min(1, dt * 9);
    this.silent = Math.max(0, this.silent - dt);
    // From thirty on the lights blink with the beat, never more than three times a second.
    { const q = ((k % 1) + 1) % 1, on = B.layers >= 3 && !s.over && !this.silent && (now.beat > 0.34 || Math.floor(k) % 2 === 0); GLOW.level = SHINE + (on ? 0.44 * Math.exp(-q * 5) : 0); S.blink(on && q > 0.5); }
    S.update(dt, T, this.bars); c.update(dt, T);
    this.sheRo(T); this.hint(T); this.words.update(dt);
    if (this.act) this.act.note = `${s.served} served${s.back ? `, ${Math.min(BACK, s.back)} sent back` : ''}`;
    if (T > this.until) show(this.says, false);
  }

  /** A menu, a locked phone or a call came between. */
  private wait() {
    const s = this.shift!, c = this.scene!.crowd, b = s.now, due = b.job && b.ok === null; if (s.over) return;
    this.band.fresh(); s.resume(this.T + 1.5);
    // A dog that was wrong already does not come again: whoever waited for it is gone.
    if (due && s.then && s.then.n > b.n) c.skip(s.look(b.n + 6).red === 'kid');
    c.drop(); this.heard = null; this.say('Wait.', 1.3, false);
  }
  /** The menu stops everything: `update` is not called then. */
  paused() { if (this.on) this.away = true; }

  /** In the hands: a controller shakes, and so do those phones that can. */
  private feel(q: number) { rumble(q); if (this.g.hud.touch) navigator.vibrate?.(q > 0.5 ? 60 : 9); }

  private hear(e: News) {
    const { T, band: B } = this, S = this.scene!, s = this.shift!;
    switch (e.what) {
      case 'put': S.put(e.bar, e.i, T); B.top(e.i, e.off, e.right); if (e.right) { this.rights++; this.feel(0.12); } else { S.wrong(T); this.note(`No ${TUBS[e.i]}`, e.i, e.bar); } break;
      case 'twice': S.nothing(T); audio.play('click', 0.5); break;
      case 'beside': { S.nothing(T); if (e.bar) { S.beside(e.at, T); B.beside(); this.stray = { t: T, off: e.at - Math.round(e.at) }; } break; }
      case 'missed': { B.missed(); S.wrong(T); const near = T - this.stray.t < e.bar.beat * 0.9; this.note(near ? (this.stray.off > 0 ? 'Too late' : 'Too early') : `${TUBS[e.i][0].toUpperCase()}${TUBS[e.i].slice(1)}?`, e.i, e.bar); break; }
      case 'red': S.touched(e.bar, T); if (e.right) B.top(3, 0, true); else { this.silent = 1.9; B.fresh(); B.hush = true; B.scratch(); S.wrong(T); this.feel(1); this.say('Not in this city.', 2, true); this.backs(e.bar, 2, T + 0.75, true); if (!s.over) S.crowd.quit(T + 1.35, 0.6, s.look(e.bar.n + 6).red === 'kid'); } break;
      case 'wrap': this.wrapped(e.bar, e.right); break;
      case 'join': B.layers = e.n >= 30 ? 3 : e.n >= 20 ? 2 : 1; break;
      case 'over': this.ended = T; this.keys(); break;
    }
    S.count(s.served);
  }

  private wrapped(b: Bar, right: boolean) {
    const { T, band: B } = this, S = this.scene!, s = this.shift!, t = b.at + 8.06 * b.beat;
    if (right) B.bell();
    if (b.job!.red === 'kid' && !this.kidTold) { this.kidTold = true; this.marks.push(NEVER); this.say('Under ten. It is legal.', 2.4, true); }
    S.crowd.take(t, b.beat, !right, s.over ? false : s.look(b.n + 6).red === 'kid');
    if (!right) this.backs(b, 1, t + 0.95 * b.beat, false);
    void T;
  }
  /** So many come back and stay on the sill for everybody to see. */
  private backs(b: Bar, n: number, t: number, thrown: boolean) {
    const s = this.shift!, S = this.scene!, was = s.back - n;
    for (let i = 0; i < n; i++) { const j = Math.min(BACK - 1, was + i), from: [number, number, number] = thrown ? [TRACK, TOP + 0.1, S.tall ? MID : along(4)] : S.crowd.hands(); S.returned(j, from, t + i * 0.28, t + i * 0.28 + 0.45 * b.beat, () => this.band.back()); }
  }

  /** What happens at a tub, in a word or two. */
  private note(t: string, i: number, b: Bar) { const S = this.scene!, [X, Y, Z] = HUT.world(TRACK + 0.05, TOP + 0.30, S.tall ? MID : along(i)); this.words.at(b.n % 2, t, X, Y, Z, 0.85, this.g.hud.touch ? 23 : 27); }

  // -------------------------------------------------------------------- the call --
  /** Ro calls what comes next: a line, a murmur, and the tune knocked on the sill. */
  private calling(_dt: number) {
    const { T, band: B } = this;
    for (const b of this.bars) if (b?.next) {
      if (this.heard !== b && T >= called(b, 0) - (b.job ? 0.25 : 0.35) * b.beat && T < called(b, 0) + 2 * b.beat) {
        this.heard = b; const o = b.next.order, known = this.g.store.data.counts, k = `rush:${o.line}`, n = known[k] ?? 0;
        // The long line the first times, then only what counts.
        if (n < 2) { known[k] = n + 1; this.g.store.touch(); }
        B.hush = false;
        const end = leaves({ ...b, at: b.at + b.beats * b.beat, beat: b.beat } as Bar) + 0.05;
        if (T >= this.quiet) { this.call(n < 2 && b.beat > 0.40 ? o.long : o.short, !!b.next.red, end); murmur(b.next.red ? `${o.short} And ketchup.` : o.short, VOICE, 0.8); }
      }
      // Knocks are planned ahead, as the music is.
      for (let i = 0; i < N; i++) { const t = called(b, i); if (t > this.knocked && t <= T + B.ahead) { this.knocked = t; if (b.next.order.line[i] === 'x') B.knock(i, t, b.job && b.n < 6 ? 0.6 : 1); } }
      const w = b.job ? b.at + (BEATS - 1) * b.beat : b.at + ((BEATS - 1) * b.beats * b.beat) / BEATS; if (w > this.knocked && w <= T + B.ahead) { this.knocked = w; if (b.job) B.wrap(w); else B.slap(w); }
    }
  }
  /** Until then something more important is on the screen. */
  private quiet = -1;
  private call(t: string, red: boolean, until: number) { this.line(t, red, false); this.until = until; }
  private say(t: string, seconds: number, keep: boolean) { this.line(t, false, true); this.until = this.T + Math.max(seconds, keep ? Math.min(2.6, reading(t)) : 0); if (keep) this.quiet = this.until; murmur(t, VOICE, 0.9); }
  private line(t: string, red: boolean, plain: boolean) { text(this.sayText, t); this.sayRed.hidden = !red; const c = this.says.classList; c.toggle('plain', plain); c.toggle('much', t.length + (red ? 13 : 0) > 27); c.remove('in'); void this.says.offsetWidth; c.add('in'); show(this.says, true); }

  private sheRo(T: number) {
    let ago = 9, until = 9, slap = false;
    for (const b of this.bars) if (b?.next) for (let i = 0; i <= N; i++) {
      if (i < N && b.next.order.line[i] !== 'x' || (i === N && b.job)) continue;
      const t = i < N ? called(b, i) : b.at + ((BEATS - 1) * b.beats * b.beat) / BEATS; if (t <= T) ago = Math.min(ago, T - t); else if (t - T < until) { until = t - T; slap = i === N; }
    }
    this.ro.pose = () => calls(this.S, this.T, ago, until, slap); this.ro.look = this.g.stage.camera.position;
  }

  // ------------------------------------------------------------------- the hint --
  /** The first dogs of the first shift: which key, and when. */
  private hint(T: number) {
    const { g } = this, s = this.shift!, on = this.first && this.rights < 8 && !s.over;
    show(this.tip, on && !s.now.job && T < s.now.at + s.now.beats * s.now.beat - s.now.beat); if (!on) { show(this.cap, false); return; }
    text(this.tip, g.hud.how('Space when the hot dog lands at a tub that was ordered.', 'Tap when the hot dog lands at a tub that was ordered.')); text(this.cap, g.hud.how('Space', 'Tap'));
    const b = s.now.job ? s.now : s.then!, u = (T - b.at) / b.beat, i = Math.min(N - 1, Math.max(0, Math.ceil(u - 0.32))), want = b.job!.order.line[i] === 'x' && b.put[i] === null && u > -1, S = this.scene!;
    show(this.cap, want); if (!want) return;
    // It comes down with the dog and is down when it lands.
    const [X, Y, Z] = HUT.world(TRACK - 0.19, TOP, S.tall ? MID : along(i)), v = this.v.set(X, Y, Z).project(g.stage.camera), up = Math.min(1, Math.abs(u - i) * 2);
    this.cap.style.transform = `translate(${(((v.x + 1) * innerWidth) / 2).toFixed(1)}px, ${(((1 - v.y) * innerHeight) / 2 + 6 - 20 * up).toFixed(1)}px) translate(-50%, 0) scale(${(up < 0.3 ? 1.12 : 1).toFixed(2)})`; this.cap.style.opacity = up < 0.35 ? '1' : '.72';
  }

  // --------------------------------------------------------------------- the end --
  private finish() {
    const s = this.shift!, { g, T } = this;
    if (!s.over || this.carded || T < this.ended + CARD) return;
    this.carded = true; this.band.close(); show(this.says, false); if (s.served >= MEDALS[2]) this.scene!.gift(T);
    const r = this.count(s), n = s.served, who = n >= MEDALS[2] ? undefined : 'Ro', says = n >= MEDALS[2] ? undefined : n >= MEDALS[1] ? 'Do not smile. You are on the clock.' : n >= MEDALS[0] ? 'I have seen worse. He owns a restaurant now.' : 'You dress a hot dog like it owes you money.';
    const facts: [string, string][] = [['Longest streak', `${s.best}`]]; if (s.ear) facts.push(['By ear', `${s.ear}`]); facts.push(['Ketchup touched', s.ketchup ? `${s.ketchup}` : 'No']);
    card(g).show({ title: 'Hot dogs served', big: `${n}`, ...r, facts, who, says }, 60);
  }
  /** Hand in the result. The quest, the sign on the street and the hat follow from it. */
  private count(s: Shift) {
    const { g } = this, d = g.store.data, was = d.best[ID] ?? 0; this.carded = true;
    const r = judge(g, ID, s.served); if (s.served > was) { d.counts['rush:ketchup'] = s.ketchup; g.store.touch(); this.scene?.record(); }
    if (s.served >= MEDALS[0]) g.quests.complete(ID);
    return r;
  }

  private view(cam: THREE.PerspectiveCamera) {
    const S = this.scene; if (!S || !this.shift) return false;
    const tall = cam.aspect < 1; if (tall !== S.tall) { S.tall = S.crowd.tall = tall; S.sign(!tall && !this.g.hud.touch); this.place(); S.crowd.drop(); S.kitchen.home(tall); }
    const l = S.lens(cam.aspect, this.T, this.bars), [X, Y, Z] = HUT.world(l.x, l.y, l.z);
    cam.position.set(X, Y, Z); cam.rotation.set(l.pitch, HUT.yaw(1, 0), 0); if (Math.abs(cam.fov - l.fov) > 0.01) { cam.fov = l.fov; cam.updateProjectionMatrix(); }
    return true;
  }
}
