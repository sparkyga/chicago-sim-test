import * as THREE from 'three';
import { hat } from '../../anim/wardrobe';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import type { Crowd } from './crowd';
import { Bulbs, deck, EDGE_X, EDGE_Z, Gates, RAIL, rides, RIDES, strings, type Bulb } from './flat/deck';
import { december, listen } from './flat/december';
import { january } from './flat/january';
import { july } from './flat/july';
import { may } from './flat/may';
import { november } from './flat/november';
import { october } from './flat/october';
import type { Month, Scene } from './flat/month';
import { Panes } from './flat/panes';
import { Fleet, matrix, sway, type Train } from './fleet';
import { FLOOR, HEADWAY, type Pose } from './line';
import type { Deck, Ride } from './ride';
import type { Station } from './station';

/** The train that is not in service: every fourth one of the Brown Line to the Loop, from five in the afternoon until eleven. Its third car has no walls and no roof, and what is on it changes every month. */
const ROUTE = 1, EVERY = 4, CAR = 2, FROM = 17, TILL = 23, DIVERSEY = { x: -259.4, z: -1388 };
/** Metres from the camera within which the car is built, up to which it is drawn whole, and seconds the lamps need to go out at the last stop. */
const BUILT = 420, NEAR = 330, DARK = 10;
export const MONTHS: Record<number, (g: Game) => Month> = { 12: december, 1: january, 7: july, 10: october, 5: may, 11: november };
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Chicago' });
/** The month whose scene is shown: this one, or the nearest before it that has one. */
export function monthOf(time: Date) { let m = Number(MONTH.format(time)); while (!MONTHS[m]) m = ((m + 10) % 12) + 1; return m; }
const HEADS: Record<number, string> = { 12: 'SIX REINDEER FAIL INSPECTION. PLYWOOD.', 1: 'TROUT LANDED AT ARMITAGE.', 7: 'LIFEGUARD ON DUTY OVER SHEFFIELD AVENUE.', 10: 'ELEVEN CHAIRS FOUND ON TRAIN. STILL WARM.', 5: 'MAN MOWS TRAIN.', 11: 'POTATOES PASSED AT ARMITAGE.', 6: 'WEDDING NOT IN SERVICE. BOTH SAY YES.' };

/** Everything the one car near the camera is made of. */
interface Rig { month: Month; group: THREE.Group; gates: Gates; bulbs: Bulbs }

export class Flatcar {
  private rig: Rig | null = null;
  private s: Scene;
  private room: Room = { x: 1e6, z: 1e6, a: 0, hx: 15, hz: 12, y0: 0, y1: 0, color: 0xffd9a0, level: 0, soft: 8.5, keep: 1 };
  private far: { root: THREE.Group; bulbs: Bulbs }[] = [];
  private hour = 0; private look = 0; private month = 12;
  private key = -1; private v = 0; private called = ''; private swing = 0; private swung = 0;
  private panes: Panes; private rung = false;
  /** The run the player is on keeps its car, whatever the clock says meanwhile. */
  private kept = -1;

  constructor(private g: Game, private fleet: Fleet, private stations: Station[], private ride: Ride, private crowd: Crowd) {
    const l = fleet.lines[ROUTE], self = this;
    this.panes = new Panes(g);
    this.s = { g, fleet, tr: null!, q: { x: 0, y: 0, z: 0, a: 0, p: 0 }, m: new THREE.Matrix4(), curve: 0, push: 0, halt: null, last: '', next: '', since: 0, until: 0, stood: -1, gone: -999, trip: null, me: { x: 0, y: -99, z: 0 }, out: 0, sit: (n) => ride.take(n) };
    this.clock();
    // By the hour at which it left: whoever sees it, sees it to the end of its run.
    l.flat = (run, t) => { const h = this.hour - t / 3600; return (((run % EVERY) + EVERY) % EVERY === 0 && h >= FROM && h < TILL) || run === this.kept ? CAR : -1; };
    const M = () => this.rig!.month, on = () => { this.s.trip = this.ride.trip; return this.s; };
    const D: Deck = {
      title: 'Not in service',
      free: (x, z) => Math.abs(x) < EDGE_X && Math.abs(z) < EDGE_Z && (!this.rig || M().free(x, z)),
      get seats() { return self.rig?.month.seats ?? []; }, get sits() { return self.rig?.month.sits; }, get holds() { return self.rig?.month.holds; },
      does: () => (this.rig ? M().does(on()) : null), step: (dt) => { if (this.rig) M().step?.(dt, on()); }, pose: (dt) => (this.rig && M().pose?.(dt, on())) || this.lean(dt),
      seated: (n) => { if (this.rig) M().seated?.(n, on()); },
      left: (id, last) => { if (last) this.done(); if (this.rig) M().left?.(on(), id, last); },
    };
    ride.deck = D; listen((on, dt) => { this.rung = on; this.hail(on, dt); });
    g.rooms.add(this.room);
    const home = stations.find((q) => q.plan.id === 'diversey')!;
    g.quests.add({
      id: 'flatcar', name: 'Not in service', xp: 100, x: DIVERSEY.x, z: DIVERSEY.z, look: home.world(...home.plan.look),
      what: 'Some evenings the board at the Brown Line says NOT IN SERVICE. It stops anyway.', steps: ['Ride it to Sedgwick.'],
      count: () => { const n = this.seen(); return n ? `${n} of ${Object.keys(MONTHS).length} months` : ''; },
    });
    g.news.add({ id: 'flatcar', ad: 'RIDERS WANTED for train that is not in service.', head: () => HEADS[this.month] });
    hat({ id: 'conductor', name: 'Conductor cap', color: 0x7a1f2b, need: { count: 'flatcar:cap', text: 'Ride what is not in service in two different months' } }, cap);
  }

  private still = 0;
  /** Whoever stands at the railing and looks out puts both hands on it. */
  private lean(dt: number) {
    const t = this.ride.trip!, { q } = this.s, { avatar: A } = this.g, [f, r] = this.g.input.move(), side = Math.sign(t.z) || 1;
    if (t.seat >= 0 || t.tr.halt >= 0 || Math.hypot(f, r) > 0.1 || Math.abs(t.z) < 0.9 || Math.abs(Math.abs(t.x) - 3.55) < 0.7) { this.still = 0; return false; }
    // The railing in the frame of the figure, which has been put in its place already. More than a third of a turn away from it nobody leans.
    const a = (t.outside ? t.inYaw : this.g.player.yaw) + Math.PI / 2 - q.a, c = Math.cos(a), n = Math.sin(a), out = 1.31 * side - t.z; if (-n * side < 0.72) { this.still = 0; return false; }
    if ((this.still += dt) < 0.7) return false;
    const hand = (k: number): [number, number, number] => { const x = k * side * 0.25, z = out; return [x * c - z * n, RAIL + 0.065, x * n + z * c]; }, b = 0.012 * Math.sin(this.fleet.clock * 1.3), bar: [number, number, number] = [-c * side, 0, -n * side];
    A.update(dt, 'ride', 0, { pose: { hip: [-0.05, 0.885, b], lean: 0.2, hands: [hand(-1), hand(1)], bar: [bar, bar], grip: [0.7, 0.7], feet: [[-0.02, 0.075, 0.12], [-0.12, 0.075, -0.12]], look: 0.02 } });
    return true;
  }

  private seen() { const c = this.g.store.data.counts; return Object.keys(MONTHS).filter((m) => c[`flatcar:${m}`]).length; }
  private clock() { const t = this.g.stage.conditions.time; this.hour = chicagoHour(t); this.month = monthOf(t); }
  /** Seen to the last stop. */
  private done() {
    const { g } = this, c = g.store.data.counts, k = `flatcar:${this.rig?.month.id ?? this.month}`;
    if (c[k]) return;
    c[k] = 1; g.store.touch();
    if (!g.quests.has('flatcar')) g.quests.complete('flatcar'); else g.progress.gain(40, 'Another month on the flatcar');
    if (this.seen() >= 2 && !c['flatcar:cap']) { c['flatcar:cap'] = 1; g.store.touch(); g.hud.announce('Conductor cap', 'A new hat in the Look tab'); }
  }

  /** The train of the evening that is nearest to the camera. */
  private nearest() { let b: Train | null = null; for (const tr of this.fleet.list) if (tr.flat >= 0 && (!b || tr === this.ride.trip?.tr || (tr.near < b.near && b !== this.ride.trip?.tr))) b = tr; return b; }

  /** After the trains have moved and before the crowd. */
  update(dt: number) {
    const { g, s, fleet, ride } = this;
    if ((this.look -= dt) <= 0) { this.look = 0.5; this.clock(); }
    const trip = ride.trip?.deck ? ride.trip : null, tr = this.nearest();
    this.kept = trip ? trip.tr.run : -1;
    this.offer();
    this.distant(tr);
    if (!tr || (tr.near > BUILT && !trip)) { if (this.rig && (!tr || tr.near > BUILT + 80)) this.drop(); this.room.level = 0; this.crowd.hail = null; if (!this.rig) { this.panes.update(dt, null, 0, false); return; } }
    if (!tr) return;
    if (this.rig && this.rig.month.id !== this.month) { const at = trip; this.drop(); if (at) { at.seat = -1; } }
    const rig = (this.rig ??= this.make()), L = tr.line, q = s.q, was = q.a, fresh = tr.key !== this.key;
    L.car(Fleet.carAt(tr, tr.flat), q);
    const roll = sway(tr, tr.flat, fleet.clock);
    matrix(s.m.elements, 0, q, roll);
    rig.group.matrix.copy(s.m); rig.group.matrixWorldNeedsUpdate = true;
    rig.group.visible = tr.near < NEAR + 90 && Fleet.carAt(tr, tr.flat) < L.till && Fleet.carAt(tr, tr.flat) > L.from;
    // The turn of the track, and how hard that throws everything to the right.
    if (fresh) { this.key = tr.key; this.v = tr.v; s.curve = s.push = this.swing = this.swung = 0; } else if (dt > 0) {
      const turn = Math.atan2(Math.sin(q.a - was), Math.cos(q.a - was)) / dt, k = 1 - Math.exp(-dt / 0.4);
      s.curve += (Math.max(-2.2, Math.min(2.2, turn * tr.v)) - s.curve) * k; s.push += (Math.max(-2, Math.min(2, (tr.v - this.v) / dt)) - s.push) * k; this.v = tr.v;
      const h = Math.min(dt, 0.05); this.swung += ((s.curve * 0.075 + 0.02 * Math.sin(fleet.clock * 2.1) * Math.min(1, tr.v / 9) - this.swing) * 22 - 1.6 * this.swung) * h; this.swing += this.swung * h;
    }
    const n = L.next(tr.t), H = L.halts, end = H[H.length - 1], before = tr.halt >= 0 ? tr.halt - 1 : (n < 0 ? H.length : n) - 1;
    s.tr = tr; s.trip = trip; s.halt = tr.halt >= 0 ? H[tr.halt].id : null; s.last = H[before]?.id ?? ''; s.next = H[tr.halt >= 0 ? tr.halt : n]?.id ?? '';
    s.since = tr.t - (H[before]?.to ?? 0); s.until = n >= 0 && tr.halt < 0 ? H[n].from - tr.t : tr.halt >= 0 ? 0 : 999;
    s.stood = tr.halt >= 0 ? tr.t - H[tr.halt].from : -1; s.gone = tr.t - end.to;
    s.out = Math.max(0, Math.min(1, (tr.t - end.from - 3.5) / DARK));
    { const P = g.player, dx = P.x - q.x, dz = P.z - q.z, c = Math.cos(q.a), n2 = Math.sin(q.a); s.me.x = dx * c - dz * n2; s.me.z = dx * n2 + dz * c; s.me.y = P.y - q.y; }
    if (trip && !trip.deck!.free(trip.x, trip.z) && trip.seat < 0 && s.halt === null) { trip.x = 3.55; trip.z = 0; }
    rig.gates.set(tr.side > 0 ? tr.open : 0, tr.side < 0 ? tr.open : 0);
    const u = rig.bulbs.u; u.uH.value = g.stage.renderer.domElement.height || 800; u.uOut.value = s.out * 1.02; u.uSwing.value = this.swing;
    rig.month.update(dt, s);
    this.light(tr);
    this.panes.update(dt, s, U.uNight.value * (1 - s.out), !!trip, this.rung);
    this.voice(tr);
    if (trip) g.quests.step('flatcar', 1);
  }

  /** One soft light goes along with it, on the planks, on the walls beside it and on the street below. */
  private light(tr: Train) {
    const { room: R, s } = this, on = this.rig!.group.visible ? U.uNight.value * (1 - s.out) : 0;
    R.x = s.q.x; R.z = s.q.z; R.a = s.q.a; R.y0 = s.q.y - 9; R.y1 = s.q.y + 11; R.color = this.rig!.month.light;
    R.level = on * (0.36 + 0.03 * Math.sin(this.fleet.clock * 3.1) + 0.02 * Math.sin(this.fleet.clock * 7.3)) * (tr.near < 300 ? 1 : 0);
  }

  /** What the loudspeaker on the platform says when it stops. */
  private voice(tr: Train) {
    if (tr.halt < 0 || tr.open < 0.2 || this.ride.trip || tr.halt === tr.line.halts.length - 1) return;
    const k = `${tr.key}:${tr.halt}`, { me } = this.s; if (k === this.called) return;
    if (Math.abs(me.y - FLOOR) > 1.2 || Math.abs(me.z) > 9 || Math.abs(me.x) > 48) return;
    this.called = k; audio.tone(988, 0.08, 0.7); audio.tone(784, 0.08, 1, 'sine', 0.38);
    this.g.hud.line('Platform', 'This train is not in service. Please board.', 5);
  }

  /** At a board that counts the minutes: make it evening, or let the time pass until it comes. */
  private offer() {
    const { g, fleet } = this, P = g.player, L = fleet.lines[ROUTE];
    if (g.act || g.asks || !g.garage.walking) return;
    const open = this.hour >= FROM && this.hour < TILL;
    for (const st of this.stations) {
      if (Math.abs(st.plan.x - P.x) > 90 || Math.abs(st.plan.z - P.z) > 90) continue;
      const h = L.halts.findIndex((q) => q.id === st.plan.id); if (h < 0 || h === L.halts.length - 1) continue;
      let d = 1e9;
      for (const [i, p] of st.plan.plats.entries()) if (p.lo === ROUTE || p.hi === ROUTE) for (const b of st.counts[i] ?? []) { const [x, z] = st.world(b[0], b[1]); if (Math.abs(P.y - st.height(p, b[0], b[1])) < 1) d = Math.min(d, Math.hypot(P.x - x, P.z - z)); }
      if (st.plan.id === 'diversey' && !open) d = Math.min(d, Math.hypot(P.x - DIVERSEY.x, P.z - DIVERSEY.z) - 0.6);
      if (d > 2.4) continue;
      const wait = this.wait(h);
      if (!open) g.prompts.offer({ label: 'Read the board', dist: d + 0.5, act: () => { void this.evening(h); } });
      else if (wait > 75) g.prompts.offer({ label: `Wait ${Math.round((wait - 40) / 60) || 1} min for the one not in service`, dist: d + 0.5, act: () => { this.skip(h, 40); g.hud.say(`${Math.round((wait - 40) / 60) || 1} ${Math.round((wait - 40) / 60) > 1 ? 'minutes' : 'minute'} later`); } });
      return;
    }
  }
  /** Seconds until the next one stops at a stop of the line. */
  private wait(h: number) { const L = this.fleet.lines[ROUTE], T = this.fleet.clock - L.phase - L.halts[h].from, every = EVERY * HEADWAY; return every - (((T % every) + every) % every); }
  /** All trains go on by so much that it comes in `left` seconds. */
  private skip(h: number, left: number) { const w = this.wait(h); if (w > left) this.fleet.clock += w - left; }
  private async evening(h: number) {
    const { g } = this;
    if ((await g.ask('Board', 'Not in service comes after five.', ['Make it evening'], 'I will come back')) !== 0) return;
    g.outdoors({ time: 'night' }); this.look = 0; this.skip(h, 75);
    g.hud.say(`Evening now. ${g.hud.how('N goes back to Chicago time.', 'Menu, then Settings goes back to Chicago time.')}`, 5);
  }

  private make(): Rig {
    const { g } = this, month = MONTHS[this.month](g), group = new THREE.Group(), gates = new Gates(), bulbs = new Bulbs([...strings(), ...(month.bulbs ?? [])]);
    bulbs.tones(month.tones); bulbs.u.uWave.value = month.wave ?? 0.35;
    group.name = 'flatcar'; group.matrixAutoUpdate = false; group.add(rides(deck(month.hole)), gates.mesh, bulbs.points, month.root);
    g.stage.scene.add(group, month.world);
    return { month, group, gates, bulbs };
  }
  private drop() {
    const r = this.rig; if (!r) return; this.rig = null; this.key = -1;
    this.g.stage.scene.remove(r.group, r.month.world); r.month.dispose(); r.bulbs.dispose(); this.crowd.hail = null; this.room.level = 0; this.room.x = 1e6;
    r.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); if ((o.material as THREE.Material).userData.own) { (o.material as THREE.MeshLambertMaterial).map?.dispose(); (o.material as THREE.Material).dispose(); } if (o instanceof THREE.InstancedMesh) o.dispose(); } });
  }

  /** Those that are too far away for the car itself: a dark slab with a string of light. */
  private distant(near: Train | null) {
    let i = 0;
    for (const tr of this.fleet.list) {
      if (tr.flat < 0 || (tr === near && this.rig && tr.near < NEAR + 90) || i > 1) continue;
      const s = Fleet.carAt(tr, tr.flat); if (s < tr.line.from || s > tr.line.till) continue;
      const f = (this.far[i] ??= slab(this.g)), end = tr.line.halts[tr.line.halts.length - 1]; i++;
      tr.line.car(s, Q); matrix(f.root.matrix.elements, 0, Q, 0); f.root.matrixWorldNeedsUpdate = true; f.root.visible = true;
      f.bulbs.tones(this.rig?.month.tones ?? TONES); f.bulbs.u.uH.value = this.g.stage.renderer.domElement.height || 800; f.bulbs.u.uOut.value = Math.max(0, Math.min(1.02, (tr.t - end.from - 3.5) / DARK));
    }
    for (; i < this.far.length; i++) this.far[i].root.visible = false;
  }

  /** How loud wheels and wind are for somebody aboard. */
  get noise() { return this.rig?.month.noise ?? 1; }
  /** For the suites. */
  get now() { return { rig: this.rig, scene: this.s, month: this.month, room: this.room }; }
  /** The bell is rung: whoever waits at the next platform, or at this one, hears it. */
  hail(on: boolean, dt: number) { const { q } = this.s, h = this.crowd.hail; if (!on) { this.crowd.hail = null; return; } if (h) { h.x = q.x; h.y = q.y + 2.4; h.z = q.z; h.since += dt; } else this.crowd.hail = { x: q.x, y: q.y + 2.4, z: q.z, since: 0 }; }
}
const Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 }, TONES = [0xffc46a, 0xffc46a, 0xffb050, 0xffc46a, 0xffd48a];

function slab(g: Game) {
  const S = new Shape(), root = new THREE.Group(), l: Bulb[] = strings().filter((_, i) => i % 2 === 0), bulbs = new Bulbs(l);
  S.box(0, FLOOR - 0.05, 0, 14.2, 0.2, 2.7, 0x4a3b2c); S.box(0, 0.66, 0, 13.2, 0.5, 2, 0x2d3133, 0, 't');
  const m = new THREE.Mesh(geometry(S.done()), RIDES); m.frustumCulled = false;
  root.matrixAutoUpdate = false; root.add(m, bulbs.points); root.name = 'flatcar-far'; g.stage.scene.add(root);
  return { root, bulbs };
}

/** Dark red with a black peak, and a brass badge with nothing on it. */
function cap(S: Shape) {
  const X = -0.008, R = 0x7a1f2b;
  S.tube([[X, 0.15, 0], [X, 0.205, 0]], [[0.142, 0.133], [0.146, 0.137]], 18, 0x5a141f, M.FABRIC, false);
  S.tube([[X, 0.203, 0], [X + 0.01, 0.248, 0], [X + 0.012, 0.262, 0]], [[0.146, 0.137], [0.176, 0.166], [0.165, 0.155]], 18, R, M.FABRIC); S.tube([[X, 0.158, 0], [X, 0.166, 0]], [[0.1455, 0.1365], [0.146, 0.137]], 18, 0xc9a24a, M.METAL, false);
  for (let i = 0; i < 8; i++) { const p = (k: number, r: number, y: number) => { const a = -1.05 + (k / 8) * 2.1; return [X + Math.cos(a) * r * 1.04, y - 0.03 * (r > 0.17 ? Math.cos(a) : 0), Math.sin(a) * r * 0.94]; }; S.quad(p(i, 0.139, 0.157), p(i, 0.205, 0.15), p(i + 1, 0.205, 0.15), p(i + 1, 0.139, 0.157), 0x17181a, M.GLOSS, true); }
  S.ball(0.142, 0.212, 0, 0.012, 0.024, 0.02, 10, 0xe0b650, M.METAL);
}
