import * as THREE from 'three';
import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import { since, stamp } from '../core/days';
import { talk, type Voice } from '../core/murmur';
import { DISPLAY, M, paint, solid } from '../game/art';
import { Builder } from '../game/builder';
import type { Game } from '../game/game';
import { seen } from '../game/seen';
import { decalMaterial } from '../render/materials';
import { WEAR, type Folk, type Person } from '../render/people';
import { Shape } from '../world/build/shape';
import { ease } from './shows/kit';

/** It is only the South Side: a lever beside the gate of Engine Company 78, under thirty coats of paint. On September 22, 1959, at half past ten at night, the
 *  fire commissioner let every siren of the city howl for five minutes, because the team from the South Side had won the pennant. */
const ID = 'siren', WHERE = 'waveland';
/** The lever on the stone beside the red gate, and where somebody stands who pulls it. */
export const LEVER = { x: -539.21, z: -3238.09 };
/** Along the front steps, a little toward the street. */
const EAST = -1.80, FACE = -Math.PI / 2, ROOF = { x: -542.4, z: -3240.2, y: 17.2 };
/** Seconds after the lever gave: the ring of lights, the siren, the talk, and when they go in. */
export const TIME = { ring: 1.4, howl: 0.7, long: 14, ask: 18.2, tell: 21.4, still: 26.0, worse: 28.4, home: 31.6, sleep: 33.5, end: 50 } as const;
/** Lake View gets up at this speed, in metres a second. */
const RING = 90;
/** Night, as far as the fire department is concerned. */
export const open = (hour: number) => hour >= 22 || hour < 4;

/** Doors on Waveland Avenue: middle of the door on the wall, height of its sill, width; and whether the light is in the wall itself or behind an open floor. */
interface Door { x: number; z: number; sill: number; w: number; h: number; back?: number }
const DOORS: readonly Door[] = [{ x: -544.8, z: -3238.13, sill: 0.1, w: 0.92, h: 2.25 }, { x: -533.75, z: -3239.03, sill: 0.35, w: 0.84, h: 2.15 }, { x: -524.9, z: -3240.0, sill: 0.25, w: 1.0, h: 2.15 }, { x: -517.75, z: -3240.9, sill: 0.4, w: 1.15, h: 2.05, back: 1.86 }, { x: -504.7, z: -3239.08, sill: 0.2, w: 1.4, h: 2.3 }];
interface Sleeper { door: number; x: number; z: number; out: number; robe: number; low: number; skin: number; hair: number; wear?: number; scale?: number; brush?: boolean }
/** Seven of them. One has a toothbrush. */
const SLEEPERS: readonly Sleeper[] = [
  { door: 0, x: -543.0, z: -3234.6, out: 6.4, robe: 0xa8433a, low: 0xe6e0d0, skin: 0x9a6038, hair: 0x2c1f18, scale: 1.04 },
  { door: 1, x: -532.4, z: -3233.0, out: 7.2, robe: 0x5f7fae, low: 0xd6dde6, skin: 0xe3ad88, hair: 0xa9a7a3 },
  { door: 2, x: -526.4, z: -3234.9, out: 8.4, robe: 0xe2dccb, low: 0x8aa0b8, skin: 0xc78a5f, hair: 0x3a2a20, wear: WEAR.longHair, scale: 0.96 },
  { door: 2, x: -524.3, z: -3233.5, out: 9.5, robe: 0x7f9a76, low: 0xe6dcc6, skin: 0xf3cfb3, hair: 0x8a5a34, brush: true },
  { door: 3, x: -518.6, z: -3235.0, out: 9.9, robe: 0xc9a25c, low: 0x6b6f86, skin: 0x704327, hair: 0x1f1a19, scale: 1.02 },
  { door: 3, x: -516.4, z: -3233.8, out: 11.0, robe: 0xb68aa6, low: 0xe9e4d8, skin: 0xe3ad88, hair: 0xb9b4aa, wear: WEAR.longHair, scale: 0.93 },
  { door: 4, x: -506.2, z: -3234.3, out: 11.8, robe: 0x4d6b6a, low: 0xcfc8b4, skin: 0xc78a5f, hair: 0x55463b },
];
const ASKS: Voice = { hz: 168, quick: 0.95 }, TELLS: Voice = { hz: 205, quick: 1 }, KNOWS: Voice = { hz: 118, quick: 0.8, rough: 0.3 };

/** The siren: two hollow tones a fourth apart that climb out of the cellar and sink back into it, and the house fronts that give them back. */
export class Howl {
  private n: { a: OscillatorNode; b: OscillatorNode; knob: GainNode } | null = null;
  /** Hertz of the lower tone at second `t` of `long`. */
  static pitch(t: number, long: number) { const up = ease(t, 0, 5.4), down = ease(t, long - 6.6, long); return 60 * (460 / 60) ** (up * (1 - down)) + (up > 0.98 && down < 0.02 ? 5 * Math.sin(t * 2.2) : 0); }
  static loud(t: number, long: number) { return ease(t, 0, 2) * (1 - ease(t, long - 3.4, long)); }
  set(f: number, level: number) {
    const d = audio.on ? audio.desk : null; if (!d) { this.stop(); return; }
    const { c, out } = d;
    if (!this.n) {
      const a = c.createOscillator(), b = c.createOscillator(), low = c.createBiquadFilter(), knob = c.createGain(), wave = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.16, 0.42, 0.1, 0.2, 0.05, 0.1, 0.03]));
      a.setPeriodicWave(wave); b.setPeriodicWave(wave); low.type = 'lowpass'; low.frequency.value = 1500; low.Q.value = 0.5; knob.gain.value = 0; const h = c.createGain(); h.gain.value = 0.62; a.connect(low); b.connect(h).connect(low); low.connect(knob); knob.connect(out);
      for (const [s, l, side] of [[0.17, 0.34, -0.5], [0.39, 0.22, 0.6], [0.83, 0.13, -0.2]] as const) { const e = c.createDelay(1), q = c.createGain(), p = c.createStereoPanner(), dull = c.createBiquadFilter(); e.delayTime.value = s; q.gain.value = l; p.pan.value = side; dull.type = 'lowpass'; dull.frequency.value = 900; knob.connect(e).connect(dull).connect(q).connect(p).connect(out); }
      a.frequency.value = f; b.frequency.value = f * 4 / 3; a.start(); b.start(); this.n = { a, b, knob };
    }
    const { a, b, knob } = this.n, t = c.currentTime; a.frequency.setTargetAtTime(f, t, 0.03); b.frequency.setTargetAtTime(f * 4 / 3, t, 0.03); knob.gain.setTargetAtTime(level, t, 0.05);
  }
  stop() { const n = this.n, d = audio.desk; if (!n) return; this.n = null; if (!d) return; const t = d.c.currentTime; n.knob.gain.setTargetAtTime(0, t, 0.08); n.a.stop(t + 1.6); n.b.stop(t + 1.6); }
}

/** For the suites. */
export interface Siren { readonly t: number | null; readonly people: readonly Person[]; readonly again: boolean; readonly state: 'howl' | 'known' | null; stop(): void }
export const sirens: Siren[] = [];

export function siren(g: Game) {
  const P = g.player, howl = new Howl(), S = g.store;
  /** Seconds since the lever gave, or since it was pulled again in the same night. */
  let t: number | null = null, again: number | null = null, pull = 0, told = 0, people: (Person & { s?: Sleeper })[] = [], barks: [number, number, number, number][] = [], signed = false, gaze = 0;
  let site: { arm: THREE.Object3D; drum: THREE.Object3D; doors: THREE.Object3D[]; pane: THREE.Object3D; sign: THREE.CanvasTexture; brush: THREE.Object3D } | null = null;
  g.quests.add({ id: ID, name: 'It is only the South Side', secret: true, xp: 75, hint: 'There is a lever that says do not.', what: 'Woke up the North Side for a pennant.' });
  g.news.add({ id: ID, ad: 'WHOEVER PULLED IT: we were asleep.', head: 'SIREN AT NIGHT. NOT THE END. WORSE.', when: (d) => !!d.quests[ID] });

  const draw = (c: CanvasRenderingContext2D, w: number, h: number) => {
    // Enamel, painted over so often that the letters are soft, and one line that is newer than the rest.
    c.fillStyle = '#e3d6b4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8322a'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18);
    const line = (s: string, y: number, px: number, col: string, tilt = 0) => { c.save(); c.translate(w / 2, y); c.rotate(tilt); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${px}px ${DISPLAY}`; c.fillText(s, 0, px * 0.04, w * 0.84); c.restore(); }, more = g.quests.has(ID);
    line('SIREN.', h * (more ? 0.25 : 0.32), more ? 66 : 84, '#9c2b24'); line('DO NOT.', h * (more ? 0.52 : 0.70), more ? 66 : 84, '#9c2b24'); if (more) line('AGAIN.', h * 0.79, 62, '#1d2b3a', -0.035);
    c.fillStyle = 'rgba(120,96,60,0.16)'; for (let i = 0; i < 7; i++) c.fillRect((i * 53) % w, 0, 3, h * (0.3 + ((i * 37) % 60) / 100)); signed = more;
  };
  g.sites.add({ id: 'siren', x: LEVER.x, z: LEVER.z, r: 150, build() {
    const y = g.world.surface(LEVER.x, LEVER.z + 0.6).y, B = new Builder(LEVER.x, y, LEVER.z, FACE), D = B.draw, cream = 0xcdbd95, old = 0x9c3a30;
    D.box(0.05, 1.22, 0, 0.10, 0.44, 0.25, cream, M.STEEL); D.box(0.105, 1.22, 0, 0.012, 0.36, 0.17, 0xc2b088, M.STEEL); for (const [a, b] of [[0.17, 0.09], [0.17, -0.09], [-0.17, 0.09], [-0.17, -0.09]]) D.ball(0.105, 1.22 + a, b, 0.012, 0.014, 0.014, 6, 0xa8956c); D.beam([0.03, 1.0, 0], [0.03, 0.05, 0], 0.035, cream, M.STEEL); D.quad([0.113, 1.10, 0.05], [0.113, 1.10, -0.02], [0.113, 1.17, -0.03], [0.113, 1.16, 0.06], old);
    D.box(0.008, 1.72, 0, 0.016, 0.36, 0.46, 0x8c7a55);
    const t0 = paint(256, 200, draw), sm = decalMaterial(t0, 0.12); sm.userData.own = true; const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.344), sm); sign.position.set(0.022, 1.72, 0); sign.rotation.y = Math.PI / 2;
    // The handle: a knob as thick as a fist, up when nothing has happened yet.
    const L = new Shape(); L.cylZ(0, 0, 0, 0.035, 0.05, 10, 0xb7a67c, M.STEEL); L.beam([0, 0, 0], [0.03, 0.27, 0], 0.026, cream, M.STEEL); L.ball(0.034, 0.30, 0, 0.042, 0.052, 0.042, 10, old, M.GLOSS); const arm = solid(L); arm.position.set(0.135, 1.22, 0);
    // On the roof: a mast, and on it the siren, a drum full of slots under a tin hat.
    const top = new Builder(ROOF.x, ROOF.y, ROOF.z), T = top.draw; T.beam([0, 0, 0], [0, 2.15, 0], 0.13, 0x6f7a78, M.STEEL); for (const [a, b] of [[0.8, 0.6], [-0.8, 0.6], [0, -1]]) T.beam([a, 0, b], [0, 1.5, 0], 0.05, 0x6f7a78, M.STEEL); T.cyl(0, 0, 2.1, 2.22, 0.42, 0.42, 18, 0xb8b09a, M.STEEL); T.cyl(0, 0, 3.02, 3.34, 0.62, 0.1, 18, 0xb03a30, M.GLOSS); T.cyl(0, 0, 3.0, 3.03, 0.62, 0.62, 18, 0x8f2f27, M.GLOSS); T.cyl(0, 0, 2.2, 3.02, 0.2, 0.2, 12, 0x2f3533); top.post(0, 0, 0.3, 0, 3);
    const R = new Shape(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), c1 = Math.cos(a + 0.3), s1 = Math.sin(a + 0.3); R.quad([c * 0.36, 2.26, s * 0.36], [c1 * 0.40, 2.26, s1 * 0.40], [c1 * 0.40, 2.98, s1 * 0.40], [c * 0.36, 2.98, s * 0.36], i % 2 ? 0xc9c1aa : 0xb8b09a, M.STEEL, true); } const drum = solid(R);
    // Doors that stand open: light in the frame, and the leaf turned out of the way. They face south.
    const doors = DOORS.map((d) => { const s = new Shape(), z = d.back ? -d.back + 0.03 : 0.05; s.quad([-d.w / 2, 0, z], [d.w / 2, 0, z], [d.w / 2, d.h, z], [-d.w / 2, d.h, z], 0xecca8c, M.LIT); s.quad([-d.w / 2 + 0.05, d.h * 0.02, z + 0.004], [d.w / 2 - 0.05, d.h * 0.02, z + 0.004], [d.w / 2 - 0.05, d.h * 0.30, z + 0.004], [-d.w / 2 + 0.05, d.h * 0.30, z + 0.004], 0xc9a062, M.LIT); s.box(-d.w / 2 - 0.02, d.h / 2, z + d.w * 0.36, 0.05, d.h, d.w * 0.72, 0x6b3a2a, M.BOARDS); const m = solid(s, true), gy = g.world.surface(d.x, d.z + 2.2).y; m.position.set(d.x, gy + d.sill, d.z); m.visible = false; m.castShadow = false; return m; });
    // The one dark window over the gate.
    const w = new Shape(); w.quad([-0.44, 0, 0], [0.44, 0, 0], [0.44, 1.42, 0], [-0.44, 1.42, 0], 0xffe0a4, M.LIT); w.box(0, 0.71, 0.01, 0.9, 0.05, 0.02, 0x3a2a24); w.ball(0.12, 0.42, 0.012, 0.15, 0.17, 0.004, 12, 0x3a2d28); w.box(0.12, 0.13, 0.012, 0.46, 0.26, 0.006, 0x3a2d28); const pane = solid(w); pane.position.set(-540.98, 8.1 + 5.44, -3238.17); pane.visible = false; pane.castShadow = false;
    const b = new Shape(); b.beam([-0.045, -0.075, -0.03], [0.125, -0.075, -0.03], 0.011, 0x3fa0d8, M.GLOSS); b.box(0.112, -0.062, -0.03, 0.028, 0.016, 0.012, 0xf6f6f0); const brush = solid(b); brush.visible = false; brush.castShadow = false;
    const root = new THREE.Group(), low = B.built({ extra: [sign, arm] }), high = top.built({ extra: [drum] }); root.add(low.root!, high.root!, ...doors, pane, brush); site = { arm, drum, doors, pane, sign: t0, brush };
    root.traverse((o) => { o.castShadow = false; });
    return { root, solids: high.solids, update: (_, d) => { root.visible = d < 125; }, dispose: () => { if (site?.sign === t0) site = null; } };
  } });

  const busy = () => t !== null || again !== null;
  const go = () => {
    if (busy() || !g.claims.take(WHERE, ID)) return;
    audio.play('land', 0.5); audio.tone(210, 0.12, 0.18, 'triangle', 0, 0.002, 120); audio.hiss(1500, 0.8, 0.2, 0.07);
    if (since(S, 'siren:pull') < 10) { again = 0; told = 0; return; } // a siren has one breath a night
    stamp(S, 'siren:pull'); g.quests.hint(ID); t = 0; told = 0;
    barks = Array.from({ length: 17 }, (_, i): [number, number, number, number] => { const far = 14 + i * 26 + Math.random() * 22; return [TIME.ring + far / RING + 0.35 + Math.random() * 0.8, Math.max(0.05, 0.6 * (1 - far / 520)), Math.random() * 1.6 - 0.8, 0.8 + Math.random() * 0.5]; });
    barks.push(...barks.slice(0, 6).map(([s, l, a, f]): [number, number, number, number] => [s + 2.2 + Math.random() * 2.5, l * 0.8, a, f])); barks.sort((a, b) => a[0] - b[0]);
  };
  /** All of it away, wherever it is broken off. */
  const stop = () => {
    howl.stop(); for (const p of people) g.locals.dismiss(p); people = []; if (t !== null && g.lamps.ring > 0 && t < TIME.sleep) g.lamps.off(); t = again = null; g.claims.give(WHERE, ID);
    if (site) { for (const d of site.doors) d.visible = false; site.pane.visible = site.brush.visible = false; }
  };

  const bark = (l: number, side: number, f: number) => { audio.pan = side; for (let i = 0, n = 1 + Math.floor(Math.random() * 2.6); i < n; i++) { audio.tone(330 * f, 0.13 * l, 0.10, 'sawtooth', i * 0.26, 0.008, 190 * f, [620 * f, 1.1]); audio.hiss(700 * f, 0.9, 0.10 * l, 0.07, i * 0.26, 0.006); } audio.pan = 0; };
  const sky = { x: -520, y: 90, z: -3170 }, say = (i: number, who: string, line: string, v: Voice) => { const q = people[i]; if (q) talk(g, who, line, v, [q.x, q.z]); };
  /** Out of the door, look up; when it is all said, in again. */
  const move = (p: Person, s: Sleeper, dt: number, now: number) => {
    const d = DOORS[s.door], deep = (d.back ?? 0) + 0.45, a = { x: d.x, z: d.z - deep }, home = TIME.home + 0.5 * (s.out - 6), going = now > home, X = going ? a.x : s.x, Z = going ? a.z : s.z;
    // Straight out of the door first, then to where they stand, and the same way back.
    const gate = { x: d.x, z: d.z + 1.5 }, past = going ? p.z > gate.z + 0.25 : p.z < gate.z - 0.05, to = past ? gate : { x: X, z: Z }, dx = to.x - p.x, dz = to.z - p.z, l = Math.hypot(dx, dz), v = going ? 1.0 : 1.25;
    p.hidden = now < s.out || (going && Math.hypot(a.x - p.x, a.z - p.z) < 0.12);
    if (now >= s.out && !p.hidden && l > 0.06) { const k = Math.min(l, v * dt); p.x += (dx / l) * k; p.z += (dz / l) * k; p.mode = 'walk'; p.speed = v; const w = Math.atan2(-dx, -dz); p.yaw += Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)) * Math.min(1, 7 * dt); p.look = null; } else {
      p.mode = 'stand'; p.speed = 0; const up = now < TIME.ask - 0.4, i = people.indexOf(p), other = now < TIME.tell ? people[1] : now < TIME.worse ? people[2] : people[1];
      p.look = up || !other || other === p ? (up ? sky : { x: people[i === 1 ? 2 : 1].x, y: p.y + 1.6, z: people[i === 1 ? 2 : 1].z }) : { x: other.x, y: other.y + 1.6, z: other.z };
      const w = up ? Math.PI + 0.25 * Math.sin(i * 2.1) : Math.atan2(-(p.look.x - p.x), -(p.look.z - p.z)), q = Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)); if (Math.abs(q) > (up ? 0.1 : 0.9)) p.yaw += q * Math.min(1, 2.2 * dt);
    }
    const ground = g.world.surface(p.x, p.z).y, sill = g.world.surface(d.x, d.z + 2.2).y + d.sill; p.y = ground + (Math.max(ground, sill) - ground) * (1 - ease(p.z, d.z + 0.55, d.z + 1.35));
  };
  const arrive = () => { people = SLEEPERS.map((s, i) => { const d = DOORS[s.door], folk: Folk = { skin: s.skin, hair: s.hair, top: s.robe, low: s.low, accent: 0xd9d2c0, wear: WEAR.coat | (s.wear ?? 0) }; return g.locals.extra({ x: d.x, y: 0, z: d.z - (d.back ?? 0) - 0.45, yaw: Math.PI, mode: 'stand', scale: s.scale ?? 1, phase: i * 0.37 % 1, folk, hidden: true, lives: true }); }); };
  const swing = { w: 0 }, hold: NonNullable<Person['led']> = { hand: 0, at: () => [0.235 + swing.w * 0.6, 1.425, 0.13 + swing.w], bar: [-0.6, 0.38, -0.7] };
  /** A hand at the mouth, and what it holds. It stops when the siren does. */
  const brushing = (now: number) => {
    const i = SLEEPERS.findIndex((s) => s.brush), p = people[i], b = site?.brush; if (!b || !p) return;
    const on = !p.hidden, k = now < TIME.long + TIME.howl + 1.2 || now > TIME.home ? 1 : 0, w = 0.018 * Math.sin(now * 17) * k; swing.w = w; p.led = on ? hold : null; p.holds = [on ? b : null, null]; b.visible = on;
  };

  g.each.push((dt) => {
    if (dt <= 0) return;
    const d = Math.hypot(P.x - LEVER.x, P.z - LEVER.z);
    if (busy() && d > 260) { stop(); return; }
    if (busy() && !g.input.active) { howl.set(60, 0); return; } // a menu is open: nobody should miss a line
    if (site) {
      const want = busy() && (t ?? again)! < 2.2 ? 1 : 0; pull += Math.max(-dt * 0.5, Math.min(dt * 6, want - pull)); site.arm.rotation.z = -2.15 * ease(pull, 0, 1); // it creeps back up
      if (!busy() && signed !== g.quests.has(ID) && !seen(g, LEVER.x, 9.8, LEVER.z, 0.3)) { draw((site.sign.image as HTMLCanvasElement).getContext('2d')!, 256, 200); site.sign.needsUpdate = true; }
    }
    if (t !== null) {
      const a = t, now = (t += dt), at = (s: number) => a < s && now >= s, T = TIME;
      // The breath.
      const h = now - T.howl; if (h > 0 && h < T.long) { howl.set(Howl.pitch(h, T.long), 0.055 * Howl.loud(h, T.long) * (0.25 + 0.75 * audio.near(ROOF.x, ROOF.z, 320))); audio.own(); if (site) site.drum.rotation.y += dt * 0.055 * Howl.pitch(h, T.long); } else if (h >= T.long) howl.stop();
      // Whoever pulls it stands with their nose to the wall. The head turns to the street by itself, unless somebody is already looking around.
      if (a === 0) gaze = P.yaw; if (now < 3 && !g.act && Math.abs(P.yaw - gaze) < 1e-6 && Math.hypot(P.vx, P.vz) < 0.3) { P.yaw += Math.atan2(Math.sin(EAST - P.yaw), Math.cos(EAST - P.yaw)) * (ease(now, 0.9, 2.9) > 0 ? 1 - Math.exp(-3.2 * dt * ease(now, 0.9, 1.6)) : 0); gaze = P.yaw; }
      if (at(T.ring)) g.lamps.wake(LEVER.x, LEVER.z, RING);
      while (barks.length && barks[0][0] <= now) { const [, l, side, f] = barks.shift()!; bark(l, side, f); }
      if (at(5)) arrive(); people.forEach((p, i) => move(p, SLEEPERS[i], dt, now)); brushing(now);
      if (site) DOORS.forEach((_, i) => { const l = SLEEPERS.map((s, j) => [s, people[j]] as const).filter(([s]) => s.door === i), on = l.some(([s, p]) => p && now > s.out - 0.7 && (now < T.home || !p.hidden)); if (on !== site!.doors[i].visible) { site!.doors[i].visible = on; const v = audio.near(DOORS[i].x, DOORS[i].z, 45); audio.hiss(420, 0.8, 0.16 * v, 0.07); audio.tone(on ? 190 : 120, 0.05 * v, 0.09, 'triangle', 0, 0.003, 90); } });
      if (told === 0 && now >= T.ask) { told = 1; say(1, 'Blue bathrobe', 'Is it the Russians?', ASKS); }
      if (told === 1 && now >= T.tell) { told = 2; say(2, 'White bathrobe', 'No. It is the South Side. They won the pennant.', TELLS); }
      if (told === 2 && now >= T.worse) { told = 3; say(1, 'Blue bathrobe', 'That is worse.', ASKS); }
      if (at(T.home + 0.6) && !g.quests.has(ID)) g.quests.complete(ID);
      if (at(T.sleep)) g.lamps.sleep(12);
      if (now > T.end) stop();
    } else if (again !== null) {
      const a = again, now = (again += dt); if (site) site.pane.visible = now > 1.6 && now < 7.5;
      if (a < 0.7 && now >= 0.7) { audio.tone(60, 0.05, 0.9, 'triangle', 0, 0.2, 74); audio.tone(74, 0.04, 0.8, 'triangle', 0.9, 0.05, 48); }
      if (told === 0 && now > 3) { told = 1; talk(g, 'A window', 'We know.', KNOWS, [LEVER.x, LEVER.z]); }
      if (now > 8.5) stop();
    }
    if (d > 2.2 || g.act || busy() || !g.garage.walking || Math.abs(P.y - 8.1) > 1.6 || P.z < LEVER.z - 0.1 || !g.claims.free(WHERE, ID)) return;
    if (open(chicagoHour(g.stage.conditions.time))) g.prompts.offer({ label: 'Pull the lever', dist: d * 0.5, hold: 1, act: go });
    else g.prompts.offer({ label: 'Pull the lever', dist: d * 0.5, act: () => { g.quests.hint(ID); audio.tone(150, 0.08, 0.08, 'triangle', 0, 0.002, 110); audio.hiss(1100, 0.8, 0.1, 0.05); g.hud.say('Stuck, under thirty coats of paint. Steel shrinks a little at night.', 4); } });
  });
  sirens.push({ get t() { return t; }, get people() { return people; }, get again() { return again !== null; }, get state() { return t !== null ? 'howl' : again !== null ? 'known' : null; }, stop });
}
