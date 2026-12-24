import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { talk, type Voice } from '../../core/murmur';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Act, Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { skins } from './body';
import { Pack, type Lion } from './lion';
import { BEAT, LAST, STRAYS, type XZ } from './plan';
import { ork } from './voice';

const { sin, cos, PI, min, max, hypot, random, floor } = Math;
/** Middle of the pool; the rocks of the choir hug its north rim and look out at whoever stands at the rail. */
const C: XZ = [1294.5, -166.6], R = [11.45, 9.85], UP = [0.42, 1.12], STEP = 1.02;
/** Where one stands to listen, and where Inez does. */
export const RAIL: XZ = [1294.5, -184], ASIDE: XZ = [1289.9, -184.4];
const INEZ: Voice = { hz: 178, quick: 0.95 };
/** The place behind number n: east to west, which is left to right from the rail; eight in front, nine behind. */
export function place(n: number) { const back = n > 8 ? 1 : 0, i = back ? n - 9 - 4 : n - 1 - 3.5, r = R[back], t = (-i * STEP) / r; return { x: C[0] + r * sin(t), z: C[1] - r * cos(t), a: PI / 2 - t, t, r, back }; }

/** A number between 0 and 1 that is always the same, and how far one of the rocks reaches out under its brass plate. */
const rnd = (i: number) => { const v = sin(i * 127.1) * 43758.5; return v - floor(v); }, front = (i: number, back: number) => R[back] + 0.9 + (rnd(i * 7 + 1 + back * 90) - 0.5) * 0.16;

/** The song as they sing it: [beat, number]. */
const SONG = STRAYS.map((s) => [s.on, s.n] as const);
/** What the others hum on two and three, by bars of three beats: who has a note of the chord. */
const CHORDS = [[12, 13, 17], [12, 6, 17], [7, 11, 13], [7, 4, 11], [5, 13, 12], [5, 6, 17], [7, 11, 4], [7, 13, 11], [5, 10, 14]];
/** At home their coats are dry. */
const dry = (n: number) => ({ look: { ...STRAYS[n - 1].look, wet: false }, midi: STRAYS[n - 1].midi });
/** Heard and seen by the suite. */
export const choirs: Choir[] = [];

export class Choir {
  private pack: Pack | null = null; private lions = new Map<number, Lion>(); private level = 0; private y = [0, 0];
  /** Seconds in the song, or null while nobody sings; how long a beat is, and what comes next. */
  t: number | null = null; private beat = BEAT; private i = 0; private bar = 0; private full = false; private wait = 1.5; /** They stopped, and look out at the lake. */ private gaze = 0;
  /** The concert: seconds since one began to listen. */ show: number | null = null; private act: Act | null = null; private cue = 0; private snore = 3; private due: [number, Lion][] = [];

  constructor(readonly g: Game, readonly home: () => number[], private done: () => void) {
    choirs.push(this);
    g.sites.add({ id: 'seventeen-home', x: C[0], z: C[1] - 10, r: 150, build: () => this.build() });
    // Their skins are drawn one at a time while somebody is on the way.
    let i = 0; g.each.push(() => { if (i < 34 && hypot(g.player.x - C[0], g.player.z - C[1]) < 520 && i++ % 2 === 0) skins(dry(i / 2 + 0.5).look); });
  }
  /** Somebody has come home, or everything begins again. */
  changed() { if (this.g.sites.live.has('seventeen-home')) this.g.sites.drop('seventeen-home'); }
  get ready() { return this.home().length === STRAYS.length && !this.g.quests.has('seventeen'); }
  get singing() { return this.t !== null; }

  private build(): Built {
    const g = this.g, root = new THREE.Group(), at = new THREE.Group(), S = new Shape(), L = this.level = g.world.surface(C[0], C[1] - 10).y, home = this.home(); at.position.set(C[0], 0, C[1]); root.add(at);
    this.y = UP.map((u) => L + u); this.rocks(S, L);
    // Brass numbers, one for each.
    const plate = new THREE.PlaneGeometry(0.3, 0.2).rotateY(PI / 2), sheet = paint(17 * 96, 64, (c, w, h) => { c.fillStyle = '#c39a45'; c.fillRect(0, 0, w, h); c.font = `700 52px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 17; i++) { c.strokeStyle = '#8b6a2a'; c.lineWidth = 3; c.strokeRect(i * 96 + 5, 5, 86, h - 10); c.fillStyle = '#3a2a10'; c.fillText(String(i + 1), i * 96 + 48, h * 0.55); } }), all: number[] = [], uvs: number[] = [], nrm: number[] = [], idx: number[] = [];
    for (let n = 1; n <= 17; n++) { const p = place(n), r = front(p.back ? n - 9 : n - 1, p.back) + (p.back ? 0.065 : 0.15), y = this.y[p.back] - 0.14, base = all.length / 3, m = new THREE.Matrix4().makeRotationY(p.a).multiply(new THREE.Matrix4().makeRotationZ(p.back ? 0.2 : 0.75)).setPosition(sin(p.t) * r, y, -cos(p.t) * r), v = new THREE.Vector3(); for (let i = 0; i < 4; i++) { v.fromBufferAttribute(plate.attributes.position, i).applyMatrix4(m); all.push(v.x, v.y, v.z); uvs.push((n - 1 + plate.attributes.uv.getX(i)) / 17, plate.attributes.uv.getY(i)); nrm.push(cos(p.a), 0, -sin(p.a)); } idx.push(...[0, 2, 1, 2, 3, 1].map((i) => base + i)); }
    plate.dispose(); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(all, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); G.setIndex(idx); const brass: THREE.Mesh = panel(sheet, 1, 1, 0.12); brass.geometry.dispose(); brass.geometry = G; at.add(brass, solid(S)); this.board(at);
    this.lions.clear(); this.pack = home.length ? new Pack(g, home.map(dry), C[0], L, C[1] - 10, 30) : null;
    if (this.pack) { root.add(this.pack.herd.mesh); home.forEach((n, i) => { const p = place(n), l = this.pack!.all[i]; l.put(p.x, this.y[p.back], p.z, p.a); l.hold(n % 3 ? 'proud' : 'stand', 3); l.pose(0.01); this.lions.set(n, l); }); }
    this.t = null; this.wait = 1.2; this.gaze = 0; this.due = [];
    return { root, update: (dt) => this.update(dt), dispose: () => { this.pack?.dispose(); this.pack = null; this.lions.clear(); this.t = null; } };
  }
  /** Two steps of sandstone, broken along the edges, wet where the water reaches. */
  private rocks(S: Shape, L: number) {
    const tone = [0xc9a47c, 0xbf976f, 0xd1ad85, 0xc49d74];
    for (const back of [0, 1]) {
      const n = back ? 9 : 8, r = R[back], r0 = back ? r - 1.25 : r - 0.72, top = L + UP[back], w = STEP / r;
      for (let i = 0; i < n; i++) {
        const m = -(i - (n - 1) / 2) * w, h = w * (0.5 + 0.02 * rnd(i + back * 20)), edge = (t: number, q: number, y: number) => [sin(t) * q, y, -cos(t) * q], a = m + h, b = m - h, j = (k: number) => (rnd(i * 7 + k + back * 90) - 0.5) * 0.16, y = top - 0.03 * rnd(i + 5), out = front(i, back), c = tone[(i * 3 + back) % 4], wet = 0x7d7058;
        const A = edge(a, r0 + j(3), y), B = edge(b, r0 + j(4), y), D = edge(b + 0.01 * j(6), out, y - 0.02), F = edge(a, out + j(5) * 0.4, y - 0.02), low = (p: number[], k: number, yy: number) => [p[0] * k, yy, p[2] * k];
        S.quad(A, B, D, F, c, M.ROCK, true); const D1 = low(D, 1.02, L + 0.14), F1 = low(F, 1.022, L + 0.14), D2 = low(D, 1.04, L - 0.6), F2 = low(F, 1.045, L - 0.6); S.quad(F1, D1, D, F, tone[(i + 1) % 4], M.ROCK, true); S.quad(F2, D2, D1, F1, wet, M.ROCK, true);
        const A2 = low(A, 0.98, L - 0.6), B2 = low(B, 0.98, L - 0.6); S.quad(A2, B2, B, A, c, M.ROCK, true); for (const [p, q, p2, q2] of i === 0 ? [[A, F, A2, F2]] : i === n - 1 ? [[B, D, B2, D2]] : []) S.quad(p2, q2, q, p, c, M.ROCK, true);
      }
      for (const e of [-1, 1]) { const t = e * ((n / 2) * w + 0.05); S.ball(sin(t) * (r + 0.1), L + 0.1, -cos(t) * (r + 0.1), 0.55, UP[back] * 0.8, 0.8, 8, tone[back], M.ROCK); }
    }
  }
  /** The slate at the rail: how many are out. */
  private board(at: THREE.Group) {
    const x = 1297.6, z = -183.1, y = this.g.world.surface(x, z).y, S = new Shape(), n = this.home().length; S.at(x - C[0], y, z - C[1], PI / 2 + 0.25); for (const s of [-0.27, 0.27]) { S.beam([0.02, 0, s], [-0.12, 1.12, s], 0.035, 0x8a6a45); S.beam([-0.4, 0, s], [-0.12, 1.1, s], 0.03, 0x7a5c3a); } S.box(-0.07, 0.72, 0, 0.03, 0.74, 0.6, 0x8a6a45); at.add(solid(S));
    const p = panel(paint(220, 280, (c, w, h) => { c.fillStyle = '#2b3330'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const t = (s: string, yy: number, size: number, col: string) => { c.fillStyle = col; c.font = `600 ${size}px ${DISPLAY}`; c.fillText(s, w / 2, yy); }; t('SEA LIONS', 42, 38, '#e9e4d4'); t('HOME', 96, 26, '#a9c7b4'); t(String(n), 132, 52, '#e9e4d4'); t('OUT', 188, 26, '#e0a58f'); t(String(17 - n), 224, 52, '#e9e4d4'); t(n < 17 ? 'Do not ask about the latch' : 'New latch', 264, 17, '#b9b4a4'); }), 0.54, 0.68);
    p.position.set(x - C[0], y, z - C[1]); p.rotation.y = PI / 2 + 0.25; p.translateX(-0.052); p.translateY(0.72); at.add(p);
  }

  /** Once through, with a rest for everybody who is missing. */
  sing(full = false) { this.t = 0; this.i = 0; this.bar = 0; this.full = full; this.beat = full ? 0.45 : BEAT; this.gaze = 0; }

  private update(dt: number) {
    const { g } = this, P = g.player; if (!(dt > 0)) { this.offer(hypot(P.x - RAIL[0], P.z - RAIL[1])); return; } const near = hypot(P.x - RAIL[0], P.z - RAIL[1]), night = U.uNight.value > 0.6, awake = !night || this.show !== null || this.t !== null || this.gaze > 0 || this.ready;
    if (this.pack) {
      let i = 0; for (const [n, l] of this.lions) {
        const b = l.body; i++; if (!awake) { l.hold('lie', 1.6); b.sleeps = true; b.eye = 0; b.eyeUp = 0; b.tilt = 0; continue; } b.sleeps = false; l.hold(this.t !== null || this.gaze > 0 || this.ready ? 'proud' : n % 3 ? 'proud' : 'stand', 3);
        if (this.gaze > 0) { b.eye = -l.a; b.eyeUp = 0.05; b.tilt = 0; } // to the lake
        else if (this.t !== null) { const k = this.t / this.beat; b.eye = 0.12 * sin((k * PI) / 3 + n); b.eyeUp = 0.08; b.tilt = this.full ? 0.16 * sin((k * PI) / 3) : 0; }
        else if ((this.ready || near < 12) && sin(this.wait * 0.4 + n * 1.7) > (this.ready ? -0.9 : 0.1)) l.watchPlayer(); else l.idle();
      }
      if (this.t !== null) this.on(dt); else if (this.gaze > 0) this.gaze -= dt;
      else if (!this.ready && !g.act && g.input.active) { this.wait -= dt; if (near < 26 && awake && this.wait < 0) { this.wait = 70; this.sing(); } else if (near > 60) this.wait = min(this.wait, 1.2); }
      if (!awake && (this.snore -= dt) < 0 && near < 40) { this.snore = 1.6 + random() * 2.4; const l = [...this.lions.values()]; l[floor(random() * l.length)]?.snore(); }
      for (const q of this.due) if ((q[0] -= dt) < 0) q[1].bark({ level: 0.7 }); if (this.due.length) this.due = this.due.filter((q) => q[0] >= 0);
      this.pack.update(dt);
    }
    this.offer(near);
  }
  private offer(near: number) {
    const { g } = this; if (g.act || !g.garage.walking || !this.lions.size || this.t !== null) return;
    if (this.ready) { if (near < 7) g.prompts.offer({ label: 'Listen', dist: 0.1, act: () => this.listen() }); }
    else if (near < 2.6) g.prompts.offer({ label: this.lions.size > 1 ? 'Ask them to sing' : 'Ask for a song', dist: near * 0.4 + 0.3, act: () => { this.wait = 70; this.sing(); } });
  }
  private on(dt: number) {
    const t0 = this.t!, t = (this.t = t0 + dt), B = this.beat, lead = this.full ? 6 : 0, near = this.full ? 1 : audio.near(C[0], C[1] - 11, 80); if (near > 0.15) audio.own(); // no other music while they sing
    // The concert has two bars of waltz in front, and the others keep it going underneath.
    if (this.full) while (this.bar < (lead + 28) && t >= this.bar * B) { const k = this.bar++, bar = floor((k - lead) / 3), c = CHORDS[max(0, bar)] ?? CHORDS[0]; if (k % 3 === 0) { audio.hiss(210, 0.9, 0.34, 0.1, 0, 0.003, 'lowpass'); audio.tone(98, 0.1, 0.12, 'sine', 0, 0.003, 70); } else if (k < lead + 27) for (const n of c.slice(0, 2)) { const l = this.lions.get(n); if (l && !SONG.some(([on, m]) => m === n && Math.abs(on + lead - k) < 3)) { l.body.bark(0.1, 0.45); ork(l.midi, 0.24, { long: 0.07, size: l.look.size, clean: 0.8, side: (l.x - C[0]) / -9 }); } } }
    while (this.i < SONG.length && t >= (SONG[this.i][0] + lead) * B) { const [, n] = SONG[this.i++], l = this.lions.get(n), s = STRAYS[n - 1]; if (l) l.bark({ long: min(1.5, s.beats * B * 0.82), clean: this.full ? 0.7 : 0.6, level: this.full ? 1 : 0.8, reach: 80, side: ((l.x - C[0]) / -9) * 0.7 }); }
    if (t < (lead + LAST.on) * B - 0.02) return;
    // Here the next note would be. All of them draw breath for it.
    this.t = null; this.gaze = this.full ? 7.5 : this.lions.size > 7 ? 3.2 : 0;
    if (this.g.quests.has('eighteen')) ork(LAST.midi, 0.09 * max(near, 0.3), { long: 0.9, size: 1.02, clean: 0.6, far: 600, side: -0.7, at: 0.05 });
  }

  /** The concert. One stands at the rail; nothing is asked of anybody. */
  private listen() {
    const { g } = this, P = g.player, y = g.world.surface(RAIL[0], RAIL[1]).y; let heard = false; this.show = 0; this.cue = 0; P.place(RAIL[0], RAIL[1] - 0.6, PI); P.pitch = 0;
    const cues: [number, () => void][] = [[0.6, () => { talk(g, 'Inez', 'All seventeen. Give them a second.', INEZ, ASIDE); }], [3.6, () => this.sing(true)], [3.6 + 34 * 0.45 + 4, () => { talk(g, 'Inez', 'They always stop there. I have had people in to look at it.', INEZ, ASIDE); heard = true; }]], end = 3.6 + 34 * 0.45 + 9;
    const over = () => { if (this.act === null) return; this.act = null; this.show = null; this.t = null; this.gaze = min(this.gaze, 1); this.wait = 60; if (heard) this.done(); };
    const eye = new THREE.Vector3(), to = new THREE.Vector3(C[0], this.level + 1.35, C[1] - 11);
    this.act = g.act = {
      title: 'Party of seventeen', keys: [key('KeyE', 'E', 'Leave')], music: 'none',
      update: (dt) => { const t = (this.show! += dt); audio.own(); while (this.cue < cues.length && t >= cues[this.cue][0]) cues[this.cue++][1](); P.vx = P.vz = 0; if (g.input.hit('KeyE') || t > end) { g.input.eat('KeyE'); g.act = null; over(); } },
      view: (_dt, cam) => { const t = this.show ?? 0, wide = 5.3 / Math.tan(Math.atan(Math.tan((cam.fov * PI) / 360) * cam.aspect)), d = max(6, min(17, wide)) + 1.4 * (1 - min(1, t / 9)), sway = 0.6 * sin(t * 0.12 - 1), gz = this.gaze > 0 ? min(1, (7.5 - this.gaze) / 2.5) : 0; eye.set(C[0] + sway - gz * 0.8, y + 2.05 + 0.05 * d + gz * 0.3, C[1] - 11 - d); cam.position.copy(eye); cam.lookAt(to.x + gz * 1.2, to.y, to.z); return 'all'; },
      pose: (dt) => { g.avatar.update(dt, 'stand', 0); }, cancel: over,
    };
  }
  /** They heard somebody bark. */
  answer() { if (this.t === null && !this.due.length) for (const l of [...this.lions.values()].sort(() => random() - 0.5).slice(0, 3)) this.due.push([0.5 + this.due.length * 0.45, l]); return this.lions.size > 0; }
  /** For the suite: the numbers that are drawn on the rocks. */
  get singers() { return [...this.lions.keys()]; }
}
