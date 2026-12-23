import * as THREE from 'three';
import { key } from '../../core/input';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { C } from '../../world/classes';
import { audio, clamp, cos, D, Hold, hypot, type Kit, type Play, lag, max, min, mix, PI, seeded, sin, SWEPT, turnTo, type V3, yawTo } from './kit';
import { fling, pick, riseOf, STEP, step, type Shore, type Stone } from './skip';

/** A pile of flat stones. The player stands at x, z and throws toward `a` (0 east, a quarter turn north). */
interface Pile { id: string; x: number; z: number; a: number; /** Which side the pile lies on. */ side: 1 | -1; /** How far behind the thrower it lies, on a steep bank high enough to be seen. */ back?: number; /** A little cairn beside the pile that can be seen from the path: toward the water, to the right, size. */ cairn: [number, number, number]; log?: boolean }
export const PILES: Pile[] = [
  { id: 'beach', x: 1855.4, z: 158.7, a: 38 * D, side: 1, cairn: [0.1, 1.1, 1], log: true },
  { id: 'rocks', x: 1363.2, z: -2150.9, a: 16 * D, side: -1, cairn: [-1.2, -0.3, 1] },
  { id: 'lagoon', x: 1588.7, z: -100.1, a: 8 * D, side: 1, cairn: [-1.2, 0.3, 1] },
  { id: 'river', x: -2788.5, z: -1533.3, a: 238 * D, side: -1, back: 1.4, cairn: [-0.9, 0.2, 1.4] },
];
const PERIOD = 1.1, COLORS = [0x8f9498, 0x7b7f84, 0xa39a8c, 0x6c7278, 0x9a8f83];
const strength = (t: number) => 0.5 - 0.5 * cos((PI * t) / PERIOD);

const N = 24;
/** Thin rings that widen on the water. */
class Rings {
  readonly mesh: THREE.Mesh;
  private at = new Float32Array(N * 4); private age = new Float32Array(N * 3); private next = 0; private live = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(this.at, 4)); g.setAttribute('age', new THREE.InstancedBufferAttribute(this.age, 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uNight: U.uNight },
      vertexShader: 'attribute vec4 at; attribute vec3 age; varying vec2 q; varying vec2 k; void main() { float f = clamp(age.x / age.y, 0.0, 1.0); q = position.xz; k = vec2(f, age.z); gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + vec3(position.x, 0.0, position.z) * at.w * (0.12 + 0.88 * sqrt(f)), 1.0); if (age.y <= 0.0 || age.x >= age.y) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `uniform float uNight; varying vec2 q; varying vec2 k; void main() { float d = length(q), w = 0.05 + fwidth(d) * 1.5, r = smoothstep(w, 0.0, abs(d - 0.9)) + 0.7 * smoothstep(w, 0.0, abs(d - 0.62)) * step(0.12, k.x) + 0.45 * smoothstep(w, 0.0, abs(d - 0.36)) * step(0.3, k.x); float a = r * (1.0 - k.x) * k.y; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.93, 0.97, 0.98) * (1.0 - 0.7 * uNight), min(1.0, a));
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false;
  }
  add(x: number, y: number, z: number, size: number, life: number, alpha = 0.9) { const i = this.next; this.next = (i + 1) % N; this.at.set([x, y, z, size], i * 4); this.age.set([0, life, alpha], i * 3); this.live = max(this.live, life); this.mesh.visible = true; this.send(); }
  update(dt: number) { if (this.live <= 0) { this.mesh.visible = false; return; } this.live -= dt; for (let i = 0; i < N; i++) this.age[i * 3] += dt; this.send(); }
  private send() { for (const n of ['at', 'age']) (this.mesh.geometry.getAttribute(n) as THREE.BufferAttribute).needsUpdate = true; }
}

/** Side-arm throw. `back` 0..1 draws the arm back, `go` 0..1 brings it through. */
function throwPose(back: number, go: number): { pose: Pose; hand: V3 } {
  const k = back * (1 - go), hand: V3 = [mix(mix(0.24, -0.34, k), 0.42, go), mix(mix(0.98, 1.02, k), 0.92, go), mix(mix(0.3, 0.6, k), -0.05, go)];
  return { hand, pose: { hip: [0.06 * go - 0.05 * k, HIP - 0.06 - 0.08 * k - 0.04 * go, 0], lean: 0.16 + 0.12 * k + 0.12 * go, twist: -0.75 * k + 0.7 * go, look: 0.02, hands: [hand, [0.24 * k - 0.1 * go + 0.05, 1.0 + 0.1 * k, -0.33]], bend: [[-0.4, -0.7, 0.7], [-0.8, -0.6, -0.5]], feet: [[-0.14 - 0.1 * k, ANKLE + 0.05 * go, 0.14], [0.2 + 0.06 * k, ANKLE, -0.12]], toe: [-0.5 * go, 0] } };
}

/** Flat stones at the water, to throw one after the other. */
export function stones(g: Game, kit: Kit) {
  const W = g.world, P = g.player, rings = new Rings();
  g.stage.scene.add(rings.mesh);
  g.games.add({ id: 'skips', name: 'Skipping stones', say: (n) => `${n} ${n === 1 ? 'skip' : 'skips'}`, x: PILES[2].x, z: PILES[2].z, look: [PILES[2].x + 9.9, PILES[2].z - 1.4] });
  for (const p of PILES) g.sites.add({ id: `stones:${p.id}`, x: p.x, z: p.z, r: 90, build: () => build(p) });
  /** Middle of the pile: beside the thrower and a step back from the water. */
  const heap = (p: Pile): [number, number] => { const c = cos(p.a), s = sin(p.a), f = -(p.back ?? 0.55), r = 0.95 * p.side; return [p.x + f * c + r * s, p.z - f * s + r * c]; };

  g.each.push((dt) => {
    rings.update(dt);
    if (g.act || !g.input.active || !g.garage.walking || P.swimming) return;
    for (const p of PILES) {
      const [x, z] = heap(p), d = hypot(P.x - x, P.z - z);
      if (d < 1.8 && g.sites.live.has(`stones:${p.id}`)) g.prompts.offer({ label: 'Skip a stone', dist: d, act: () => play(p) });
    }
  });

  function build(p: Pile): Built {
    const [x, z] = heap(p), y = W.surface(x, z).y, B = new Builder(x, y, z, p.a), G = B.draw, rnd = seeded(Math.abs(Math.round(p.x * 3)) + 5);
    const ground = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return W.surface(X, Z).y - y; };
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.34 * Math.sqrt(i / 26), u = cos(a) * r, v = sin(a) * r, s = 0.05 + rnd() * 0.045, h = max(0, 0.13 - r * 0.42) * (0.6 + rnd() * 0.5); G.at(u, ground(u, v) + h, v, rnd() * 6); G.ball(0, 0.014, 0, s, 0.017 + rnd() * 0.01, s * (0.75 + rnd() * 0.2), 7, COLORS[i % 5]); }
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = 0.45 + rnd() * 0.5, u = cos(a) * r, v = sin(a) * r, s = 0.035 + rnd() * 0.04; G.at(u, ground(u, v), v, rnd() * 6); G.ball(0, 0.01, 0, s, 0.015, s * 0.8, 6, COLORS[(i * 2) % 5]); }
    { const [u, v, k] = p.cairn, w = 0.15 * k; let h = -0.01; G.at(u, min(...[[w, 0], [-w, 0], [0, w], [0, -w]].map(([a, b]) => ground(u + a, v + b))), v, 0.7); for (const [r, t] of [[0.17, 0.05], [0.145, 0.045], [0.125, 0.05], [0.095, 0.035], [0.08, 0.04], [0.045, 0.035]]) { G.ball((rnd() - 0.5) * 0.035, h + t * k, (rnd() - 0.5) * 0.035, r * k, t * k, r * k * (0.78 + rnd() * 0.2), 8, COLORS[Math.floor(rnd() * 5)]); h += t * k * 1.8; } }
    if (p.log) { G.at(0, 0, 0, 0); const q = (u: number, v: number, r: number): V3 => [u, ground(u, v) + r * 0.7, v]; G.tube([q(-1.1, -0.9, 0.16), q(-1.05, 0, 0.18), q(-1.2, 0.95, 0.13)], [0.15, 0.17, 0.11], 9, 0xb7aa94); G.tube([q(-1.05, 0.2, 0.2), [-0.8, ground(-0.8, 0.3) + 0.42, 0.42]], [0.05, 0.02], 6, 0xa89b85); B.block([[-1.28, -0.95], [-0.92, -0.95], [-0.98, 1], [-1.34, 1]], -0.2, 0.28); }
    const q = B.built();
    q.root!.traverse((o) => { if (o instanceof THREE.Mesh) o.material = SWEPT; }); // with snow on them only their rims would show
    return q;
  }

  function play(p: Pile) {
    const hold = new Hold(kit), mid = p.a - PI / 2, HOW = ['Hold Space to draw back, let go to throw', 'Hold Throw, let go. The stick sets the angle'] as const;
    let phase: 'aim' | 'swing' | 'fly' | 'end' = 'aim', lean = 0.52, power = 0, mark = -1, swing = 0, wait = 0, acc = 0, best = 0, thrown = 0, called = false, stone: Stone | null = null, shore: Shore = { hand: 1, rough: 0, reach: 0 }, dir = mid, eyes = true, watch = 0, look = COLORS[0], from: V3 = [0, 0, 0], sank: V3 | null = null, last = '', tip = kit.how('skips', ...HOW);
    let thrownAt = 0, flat = 1;
    /** The stone in the hand and in the air: a flat one is wider and thinner. */
    const show = (x: number, y: number, z: number, r = 0.042) => kit.dots.put(14, x, y, z, { s: r * Math.sqrt(flat), sy: 0.42 / flat, color: look });
    P.yaw = mid; P.pitch = -0.06;
    kit.room((x, z) => hypot(x - p.x, z - p.z) - 1.2);
    const y = () => W.surface(p.x, p.z).y, wet = (x: number, z: number) => { const s = W.surface(x, z); return s.water && W.floor(x, z, s.y + 1.6).kind === 'water'; };
    /** The hand wavers while the arm is back, so the moment decides the angle as well. */
    const tilt = () => clamp(lean + (hold.on ? 0.11 * sin((hold.t * 2 * PI) / 1.7) * min(1, hold.t * 1.6) : 0));
    const survey = (yaw: number): Shore => {
      const fx = -sin(yaw), fz = -cos(yaw), Y = y();
      let d = 0.5;
      while (d < 9 && !wet(p.x + fx * d, p.z + fz * d)) d += 0.25;
      if (d >= 9) return { hand: 0.8, rough: 0, reach: 0 };
      const start = d, s = W.surface(p.x + fx * d, p.z + fz * d);
      while (d < 130 && wet(p.x + fx * d, p.z + fz * d)) d += 0.5;
      const m = min(d, start + 16), ox = p.x + fx * m, oz = p.z + fz * m, sp = hypot(...g.stage.conditions.wind), waves = U.uWaves.value;
      // The same measure of the waves that the water is drawn with.
      const amp = s.cls === C.LAKE ? (waves < 0 ? clamp(0.25 + sp * 0.09, 0.25, 1.1) : clamp(0.28 + waves * 0.16, 0.28, 1.15)) * mix(0.42, 1, W.open(ox, oz)) : 0.16 + sp * 0.02;
      return { hand: Y - s.y + 0.92, rough: clamp((amp - 0.1) * 0.95), reach: d - 0.6 };
    };
    const where = (s: Stone): V3 => [from[0] - sin(dir) * s.x, from[1] - shore.hand + s.y, from[2] - cos(dir) * s.x];
    const hand = (k: number, go: number): V3 => kit.near(p.x, y(), p.z, P.yaw, throwPose(k, go).hand);
    /** What to change next time, if anything. */
    const advice = (n: number, l: number, v: number) => (n > 5 ? '' : v < 0.45 ? 'More speed' : l > 0.47 ? 'Flatter goes farther' : l < 0.26 ? 'Too flat, the edge dug in' : v < 0.62 ? 'More speed' : v > 0.95 ? 'All out, it wobbles' : shore.rough > 0.25 ? 'The waves took it' : '');
    const record = () => { if (best > (g.games.best('skips') ?? 0) || !called) { called = true; g.games.result('skips', best); } };
    const drop = (what: 'hop' | 'plop') => {
      const s = stone!, [x, h, z] = where(s), L = 0.25 + 0.75 * audio.near(x, z, 90), k = 1.075 ** min(s.hops, 16);
      if (what === 'hop') {
        rings.add(x, h + 0.02, z, 0.55 + s.vx * 0.045, 1.9);
        audio.tone(250 * k, 0.15 * L, 0.08, 'sine', 0, 0.002, 470 * k); audio.hiss(2100, 0.8, 0.10 * L, 0.05, 0, 0.001);
        for (let i = 0; i < 5; i++) g.fx.add(x, h + 0.04, z, -sin(dir) * s.vx * 0.12 + (Math.random() - 0.5), 0.9 + Math.random() * 0.8, -cos(dir) * s.vx * 0.12 + (Math.random() - 0.5), 0.35, 0.05, 0xf2fafc, 0.7, 0, 8);
        kit.word(String(s.hops), x, h + 0.35 + s.x * 0.012, z, 0.9, 'skips');
      } else {
        rings.add(x, h + 0.02, z, 1.1, 2.4); rings.add(x, h + 0.02, z, 0.6, 1.5, 0.7);
        audio.tone(330, 0.16 * L, 0.16, 'sine', 0.02, 0.004, 120); audio.hiss(900, 0.6, 0.16 * L, 0.16);
        g.fx.burst(x, h + 0.05, z, 8, 0.6, { color: 0xf2fafc, size: 0.07, life: 0.45, up: 1.8 });
        sank = [x, h, z];
      }
    };
    const a: Play = {
      title: 'Skipping stones', keys: [], why: g.hud.how('Leave the stones first with E', 'Leave the stones first'),
      peek: () => ({ phase, best, thrown, hops: stone?.hops ?? 0, x: stone?.x ?? 0, lean, shore }),
      update: (dt) => {
        const I = g.input;
        a.note = tip || (phase === 'aim' && (flat > 1.3 ? 'A really flat one' : flat < 0.72 ? 'A lumpy one' : '')) || last || 'Flat and fast';
        a.keys = [key('Space', 'Space', 'Throw'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', 'Angle')])];
        if (kit.viewKey()) eyes = !eyes;
        if (I.hit('KeyE')) { I.eat('KeyE'); if (best) record(); kit.stop(); return; }
        kit.aim(dt, mid, 38 * D, 0.7); P.pitch = clamp(P.pitch, -0.45, 0.4);
        if (phase === 'aim' && !hold.on) lean = clamp(lean + kit.lean() * 0.55 * dt);
        if (phase === 'aim') {
          const e = hold.step(dt);
          power = hold.on ? strength(hold.t) : 0;
          if (e === 'tap') tip = g.hud.how(...HOW);
          if (e === 'up') { const l = tilt(); thrownAt = l; power = strength(hold.take()); mark = power; phase = 'swing'; swing = 0; tip = ''; dir = P.yaw; shore = survey(dir); stone = fling(power, l, shore, Math.random, flat); }
        } else if (phase === 'swing') {
          swing += dt;
          if (swing > 0.12) { phase = 'fly'; from = hand(power, 0.8); shore.hand = max(0.5, from[1] - (y() + 0.92 - shore.hand)); stone!.y = shore.hand; acc = 0; thrown++; audio.hiss(1500, 0.7, 0.08 + 0.12 * power, 0.13, 0, 0.02, 'bandpass', 600); }
        } else if (phase === 'fly') {
          swing += dt; acc += dt;
          while (acc >= STEP && !stone!.done) { acc -= STEP; const w = step(stone!, shore); if (w) drop(w); }
          if (stone!.done) {
            phase = 'end'; wait = 0;
            const n = stone!.hops, was = g.games.best('skips') ?? 0;
            best = max(best, n);
            const tell = advice(n, thrownAt, power);
            last = `${n} ${n === 1 ? 'skip' : 'skips'}${best > n ? `, best ${best}` : ''}${tell ? `. ${tell}` : ''}`;
            if (n) kit.word(`${n} ${n === 1 ? 'skip' : 'skips'}`, sank![0], sank![1] + 0.5 + stone!.x * 0.03, sank![2], 1.8, 'skips');
            if (n > was) { record(); if (was) audio.play('ching', 0.6); }
          }
        } else if ((wait += dt) > 1.25 || (wait > 0.5 && I.hit('Space'))) { phase = 'aim'; flat = pick(); look = COLORS[Math.floor(Math.random() * 5)]; audio.play('click', 0.7); hold.take(); hold.step(dt); }

        kit.feet(p.x, p.z);
        const cam = g.stage.camera;
        if (phase === 'aim') {
          const [x, h, z] = hand(power, 0), v = 11, up = riseOf(tilt());
          kit.line((k) => { const t = k * 0.24, l = v * cos(up) * t; return [x - sin(P.yaw) * l, h + v * sin(up) * t - 4.9 * t * t, z - cos(P.yaw) * l]; }, 11, power, mark, 0.022);
          show(x, h, z);
        } else kit.noLine();
        if (phase === 'swing') show(...hand(power, clamp(swing / 0.12) * 0.8));
        if (phase === 'fly' && stone) { const [x, h, z] = where(stone), r = max(0.042, (hypot(x - cam.position.x, h - cam.position.y, z - cam.position.z) * 1.9 * Math.tan((cam.fov * D) / 2) * 2) / innerHeight); show(x, h + 0.012, z, r); }
        if (phase === 'end') kit.noBall();
      },
      view: (dt, cam) => {
        const on = stone && (phase === 'fly' || (phase === 'end' && wait < 0.9)) && swing > 0.2 ? 1 : 0;
        watch += (on - watch) * lag(on ? 3.4 : 5, dt);
        const s = stone ? where(stone) : [p.x, y(), p.z];
        g.stage.zoom = -g.settings.fov * watch * min(0.5, (stone?.x ?? 0) / 70); g.stage.lens();
        kit.behind(dt, cam, [p.x, y(), p.z], P.yaw, P.pitch, eyes ? mix(2.9, 0.55, watch) : 0.02, eyes ? mix(0.62, 0.4, watch) : 0, eyes ? mix(1.5, 1.62, watch) : 1.62, 9);
        if (stone && watch > 0.01) { const c = cam.position; cam.rotation.set(mix(P.pitch, Math.atan2(s[1] - c.y, hypot(s[0] - c.x, s[2] - c.z)) + 0.03, watch * 0.9), P.yaw + turnTo(P.yaw, yawTo(c.x, c.z, s[0], s[2])) * watch * 0.9, 0); }
        return true;
      },
      pose: (dt) => {
        // Out of the picture while the view moves past.
        g.avatar.root.visible = eyes && hypot(g.stage.camera.position.x - p.x, g.stage.camera.position.z - p.z) > 1.1;
        const go = phase === 'swing' ? clamp(swing / 0.12) : phase === 'fly' ? 1 - clamp((swing - 0.8) / 0.7) : 0;
        kit.figure(dt, p.x, y(), p.z, P.yaw, throwPose(phase === 'fly' ? 0 : power, go).pose);
      },
    };
    kit.start(a, () => { P.pitch = 0; });
  }
}
