import * as THREE from 'three';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { card, judge } from '../../ui/card';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import type { Hole } from './course';
import { Bag, CLUBS, fly, mild, TEE, YARD, type Field, type Lie, type Shot } from './drive';
import { Golfer, LONG } from './golfer';
import { clubbag, Line } from './golfmarks';
import { golf as sound } from './golfsounds';
import { cup } from './greens';
import { audio, Boards, clamp, clubShape, cos, D, ease, Hold, hypot, type Kit, lag, letters, max, min, mix, PI, type Play, sin, SWEPT, turnTo, type V3, yawTo } from './kit';
import { clubs, feet, Flags, teeOf, windFor } from './pins';
import { ball, hit, play as roll, R, step, STEP, trace, type Ball, type Heard, type P2 } from './putt';

/** The ninth of the course on the lakefront, 323 yards toward the clock tower, on the ground as it is mapped: full swings through grass and
 *  sand with the rules of drive.ts, and the last yards on the real green with the putter. */
const FROM: P2 = [536, -3847], PIN: P2 = [708, -3606], LONG_ = hypot(PIN[0] - FROM[0], PIN[1] - FROM[1]), DIR: P2 = [(PIN[0] - FROM[0]) / LONG_, (PIN[1] - FROM[1]) / LONG_], MID = { x: (FROM[0] + PIN[0]) / 2, z: (FROM[1] + PIN[1]) / 2 };
/** A point `d` metres down the hole and `o` to the right of the line to the flag. */
const along = (d: number, o = 0): P2 => [FROM[0] + DIR[0] * d - DIR[1] * o, FROM[1] + DIR[1] * d + DIR[0] * o];
const MOST = 9, RAYS = 64, LIFT = 0.04;
/** How far the green reaches from the flag, by direction. Measured on the map once it is there. */
let edge: Float32Array | null = null;
function measure(W: World) {
  const r = new Float32Array(RAYS); for (let i = 0; i < RAYS; i++) { const a = (i / RAYS) * PI * 2; let d = 1; while (d < 19 && W.surface(PIN[0] + cos(a) * d, PIN[1] + sin(a) * d).cls === C.PITCH) d += 0.25; r[i] = d - 0.3; }
  const soft = r.map((_, i) => (r[(i + RAYS - 1) % RAYS] + 2 * r[i] + r[(i + 1) % RAYS]) / 4); edge = soft;
}
const rim = (a: number) => { const q = ((((a / (PI * 2)) % 1) + 1) % 1) * RAYS, i = q | 0; return mix(edge![i % RAYS], edge![(i + 1) % RAYS], q - i); };
/** The tee is a mown square, so many metres before the ball, behind it and to each side. */
const BOX = [1.4, -1.9, 2.55] as const;
/** Whether a place is mown, and swept when it snows: the tee and the green. */
const mown = (x: number, z: number) => { const u = x - FROM[0], v = z - FROM[1], d = u * DIR[0] + v * DIR[1], a = x - PIN[0], b = z - PIN[1], l = hypot(a, b); return (d < BOX[0] && d > BOX[1] && Math.abs(v * DIR[0] - u * DIR[1]) < BOX[2]) || (!!edge && l < 19 && l < rim(Math.atan2(b, a)) + 0.1); };
/** How deep the snow lies. What is swept lies on top of it, like a carpet: a hole in the blanket is not to be had. */
const deep = () => (U.uDeep.value > 0.012 ? U.uDeep.value : 0);
/** Where a ball lies and shoes stand: on the grass, or on the snow. */
const top = (W: World, x: number, z: number) => bed(W, x, z) + (deep() ? (mown(x, z) ? deep() : W.snow(x, z)) : 0);
/** Height of the grass. The green is mown over the mapped ground. */
function bed(W: World, x: number, z: number) { const y = W.surface(x, z).y; if (!edge) return y; const dx = x - PIN[0], dz = z - PIN[1], d = hypot(dx, dz); if (d > 19) return y; return y + LIFT * clamp((rim(Math.atan2(dz, dx)) - d) / 0.5); }
const LIES: Record<string, Lie> = { fairway: { name: 'Fairway', keep: 1, hard: 1 }, green: { name: 'Green', keep: 1, hard: 1 }, bunker: { name: 'Bunker', keep: 0.75, hard: 2 }, path: { name: 'Path', keep: 0.95, hard: 1.3 }, rough: { name: 'Rough', keep: 0.88, hard: 1.6 } };
const lieAt = (W: World, x: number, z: number): Lie => { const c = W.surface(x, z).cls; if (hypot(x - PIN[0], z - PIN[1]) < 19 && edge && hypot(x - PIN[0], z - PIN[1]) < rim(Math.atan2(z - PIN[1], x - PIN[0]))) return LIES.green; return c === C.LAWN ? LIES.fairway : c === C.PITCH ? LIES.green : c === C.SAND ? LIES.bunker : c === C.PATH || c === C.TRAIL ? LIES.path : LIES.rough; };
/** The ground for a ball in the air: sand swallows it. */
const ground = (W: World): Field => ({ ground: (x, z) => top(W, x, z), wind: [0, 0], soft: (x, z) => (W.surface(x, z).cls === C.SAND ? 0 : 1) });
/** The same for a putt. */
const green = (W: World, h = top): Hole => ({ id: 0, name: 'The ninth', par: 4, hw: 9, tee: [0, 0], cup: PIN, h: (x: number, z: number) => h(W, x, z), walls: [], patches: [], kerbs: [], path: [[0, 0], PIN], x: 0, z: 0, a: 0 });
/** With the putter: on the green, and from the short grass right beside it. */
const near = (d: number, lie: Lie) => lie === LIES.green || (d < 8.5 && lie !== LIES.bunker);
/** Which clubs one may take here: up to the wood, in sand only the wedge. The driver stays in the bag, the trail along the lake is too close; with it this hole would be a birdie for everybody. */
const bagFor = (lie: Lie) => (lie === LIES.bunker ? 0 : 3);
export const NINTH = { from: FROM, pin: PIN, along, measure, top, lieAt, ground, green, near, bagFor, most: MOST };

const RISE = 1.35, strength = (t: number) => { const k = (t / RISE) % 2; return k < 1 ? k : 2 - k; }, LOOK = 2.4;

export function ninth(g: Game, kit: Kit) {
  const W = g.world, P = g.player, SITE = 'ninth', at0 = along(-5.5, -1.5);
  let flag: Flags | null = null, slopes: THREE.Object3D | null = null, line: Line | null = null, putter: THREE.Mesh | null = null;
  g.games.add({ id: 'ninth', name: 'The ninth', low: true, say: (n) => `323 yards in ${n}`, medals: [6, 5, 4], top: 3, x: at0[0], z: at0[1], look: FROM, spots: [{ name: 'Lakefront golf course', x: at0[0], z: at0[1], look: FROM }] });
  // A course is mown and raked: no beach grass in its bunkers, no prairie before a ball in the rough. The trees stay.
  W.clearing([along(-20, -55), along(LONG_ + 35, -55), along(LONG_ + 35, 55), along(-20, 55)], { trees: false, furniture: false, cars: false, plants: true });
  g.sites.add({ id: SITE, x: MID.x, z: MID.z, r: 235, build });
  g.each.push(() => {
    if (g.act || !g.input.active || !g.garage.walking || Math.abs(P.x - FROM[0]) > 4 || Math.abs(P.z - FROM[1]) > 4 || !g.sites.live.has(SITE)) return;
    const d = hypot(P.x - FROM[0], P.z - FROM[1]); if (d < 2.4) g.prompts.offer({ label: 'The ninth, 323 yards', dist: d, act: play });
  });

  function play() {
    if (!edge) measure(W);
    const T = teeOf(g, kit), sw = T.swing, me = sw.me, F: Field = { ...ground(W), wind: mild(g.stage.conditions.wind), touch: trunk }, G = green(W), pen = (line ??= (() => { const l = new Line(140, 'lawn-putt'); g.stage.scene.add(l.mesh); return l; })()), way = new Float32Array(140 * 3), hold = new Hold(kit), b: Ball = ball(...PIN);
    const HOW = ['Hold Space to swing back, let go, tap when the ring is closed', 'Hold Swing, let go, tap when the ring is closed'] as const;
    let phase: 'look' | 'aim' | 'fly' | 'told' | 'putt' | 'stroke' | 'roll' | 'end' | 'card' = 'look', at: V3 = [FROM[0], top(W, ...FROM) + 0.045, FROM[1]], lie = TEE, count = 0, putts = 0, longest = 0, left = LONG_, yaw = 0, was = 0, clock = 0, wait = 0, cut = false, jump = true, landed = false, spot: V3 = at, close = false, tip = kit.how('swing', ...HOW), told = '', best = 1e9;
    // With the putter: strength, seconds since it was let go, how far it swings through, where the ball came from, seconds down beside the cup.
    let high = false, s = 0, swing = 0, fall = 0.2, back = 0, acc = 0, beside: { t: number; x: number; z: number } | null = null, out = 0, sunk = 0;
    const own = () => (putter ??= (() => { const m = solid(clubShape('putter', LONG.putter)); m.name = 'lawn-putter'; return m; })());
    sw.bag = new Bag(0);

    /** Go on where the ball lies. */
    function next() {
      left = hypot(PIN[0] - at[0], PIN[1] - at[2]); yaw = yawTo(at[0], at[2], PIN[0], PIN[1]); P.yaw = yaw; P.pitch = 0; clock = wait = 0; cut = landed = false; jump = true; T.trail.clear(); sw.ready(); T.words.clear(); kit.cut();
      if (count && near(left, lie)) {
        phase = 'putt'; Object.assign(b, ball(at[0], at[2])); b.y = top(W, at[0], at[2]); b.state = 'rest'; P.pitch = high ? -0.95 : -0.27; hold.take(); beside = null; back = 0; me.take('putter', own()); flag?.light(-1); if (slopes) slopes.visible = true; sw.meter.hide(); return;
      }
      phase = 'aim'; sw.keep = lie.keep; const most = bagFor(lie); let i = 0; while (i < most && sw.bag.full(i) * lie.keep < (left / YARD) * 0.99) i++; sw.take(i); flag?.light(0); if (slopes) slopes.visible = false;
    }
    /** A trunk in the way. */
    function trunk(q: Shot) {
      if (q.y > W.surface(q.x, q.z).y + 9) return; const r = W.collision.resolve(q.x, q.z, q.y - 0.02, q.y + 0.02, 0.03, 0);
      if (!r.hx && !r.hz) return; const l = hypot(r.hx, r.hz) || 1, nx = r.hx / l, nz = r.hz / l, v = q.vx * nx + q.vz * nz; if (v >= 0) return;
      q.vx -= 1.4 * v * nx; q.vz -= 1.4 * v * nz; q.vx *= 0.55; q.vz *= 0.55; q.spin = 0; q.x = r.x; q.z = r.z; const L = 0.3 + 0.7 * audio.near(q.x, q.z, 160); audio.tone(330, 0.24 * L, 0.09, 'triangle', 0, 0.001, 210); audio.hiss(1500, 1.4, 0.2 * L, 0.04, 0, 0.001); kit.word('Tock', q.x, q.y + 0.6, q.z, 1.2);
    }
    const said = (n: number) => `${n} ${n === 1 ? 'stroke' : 'strokes'}`;
    /** Where did it end? */
    function count_() {
      const q = fly(sw.shot!, F), yards = Math.round(hypot(q.x - at[0], q.z - at[2]) / YARD), wet = W.surface(q.x, q.z).water || Math.abs((q.x - FROM[0]) * -DIR[1] + (q.z - FROM[1]) * DIR[0]) > 120; count++; phase = 'told'; wait = 0; longest = max(longest, yards);
      if (wet) { count++; told = 'Gone. Back to where it was, one more stroke'; T.words.at(0, 'Gone', q.x, q.y + 1.2, q.z, 1.2, 34); return; }
      at = [q.x, top(W, q.x, q.z) + R, q.z]; lie = lieAt(W, q.x, q.z); const d = hypot(PIN[0] - q.x, PIN[1] - q.z); best = min(best, d);
      told = d < 28 ? `${lie.name}, ${feet(d).toLowerCase()} to go` : `${yards} yards. ${lie.name}, ${Math.floor(d / YARD)} to go`; T.words.at(0, d < 28 ? feet(d) : `${yards} yards`, q.x, q.y + 0.9, q.z, 1.2, 34); if (d < 28 && lie === LIES.green) audio.play('ching', 0.6);
    }
    function end(n: number, word: string) { count = n; phase = 'end'; wait = 0; told = word; const y = top(W, ...PIN); kit.word(word, PIN[0], y + 0.8, PIN[1], 1.4); if (n < 4 && b.state === 'in') { audio.play('found', 0.8); g.fx.burst(PIN[0], y + 0.1, PIN[1], 18, 0.6, { color: [0xe4002b, 0x8fcbe8, 0xffffff], size: 0.014, life: 0.9, up: 1.4, fall: 3 }); } }
    function show() {
      phase = 'card'; wait = 0; pen.hide(); T.words.clear(); const r = judge(g, 'ninth', count); if (r.record) sound.best();
      card(g).show({ title: 'The ninth', big: String(count), unit: count === 4 ? 'par' : `${Math.abs(count - 4)} ${count < 4 ? 'under' : 'over'} par`, ...r, facts: [['Longest', `${longest} yards`], ['Putts', String(putts)]] }, Infinity);
    }
    const heard: Heard = (what, f) => { if (what === 'cup') sound.cup(1); else if (what === 'lip') sound.lip(1); void f; };
    const rest = () => { at = [b.x, top(W, b.x, b.z) + R, b.z]; lie = lieAt(W, b.x, b.z); beside = null; if (count >= MOST) end(MOST + 1, 'Picked up'); else next(); };

    const a: Play = {
      title: '', keys: [], game: 'ninth', music: 'game', why: g.hud.how('Finish the hole first, or leave with E', 'Finish the hole first, or tap Leave'),
      peek: () => ({ game: 'ninth', phase, strokes: count, putts, lie: lie.name, keep: lie.keep, hard: lie.hard, left, yards: left / YARD, club: CLUBS[sw.club].id, full: sw.full, swing: sw.phase, e: sw.e, cut, ball: at, x: phase === 'fly' || phase === 'told' ? sw.shot?.x : b.x, y: b.y, z: phase === 'fly' || phase === 'told' ? sw.shot?.z : b.z, state: /putt|stroke|roll|end|card/.test(phase) ? b.state : sw.shot?.state ?? 'rest', yaw, wind: F.wind }),
      update: (dt) => {
        const I = g.input, putting = phase === 'putt' || phase === 'stroke' || phase === 'roll';
        a.title = phase === 'card' ? 'The ninth' : phase === 'look' ? 'The ninth, 323 yards' : putting || phase === 'end' ? `Putt ${putts + (phase === 'putt' || phase === 'stroke' ? 1 : 0)}` : `${Math.floor(left / YARD)} yards, stroke ${count + (phase === 'aim' || phase === 'fly' ? 1 : 0)}`;
        a.note = phase === 'card' ? '' : phase === 'look' ? 'Toward the clock tower' : phase === 'told' || phase === 'end' ? told : phase === 'fly' ? sw.word : tip || (putting ? `${feet(left)}. ${said(count)} so far` : `${lie.name}. ${windFor(F.wind, yaw)}`);
        a.keys = phase === 'look' ? [key('Space', 'Space', 'Skip'), key('KeyE', 'E', 'Leave')] : phase === 'card' ? [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')] : [key('Space', 'Space', putting ? 'Putt' : phase === 'aim' ? 'Swing' : 'Next'), key('KeyE', 'E', 'Leave'), ...(phase === 'aim' || putting ? [key('KeyV', 'V', 'View')] : []), ...(phase !== 'aim' ? (g.hud.touch || !putting ? [] : [key('KeyA', 'A D', 'Aim')]) : g.hud.touch ? [key('KeyC', 'C', CLUBS[sw.club].name)] : [key('KeyA', 'A D', 'Aim'), key('KeyW', 'W S', CLUBS[sw.club].name)])];
        if (kit.viewKey()) { if (putting) { high = !high; P.pitch = high ? -0.95 : -0.27; } else T.view(); }
        if (I.hit('KeyE') && (phase !== 'card' || wait > 0.25)) { I.eat('KeyE'); kit.stop(phase === 'card'); return; }
        if (phase === 'card') { wait += dt; if (I.hit('Space')) { I.eat('Space'); if (wait > 0.6) { kit.stop(true); play(); } } return; }
        if (phase === 'look') { clock += dt; if (I.hit('Space') || clock > LOOK) { I.eat('Space'); next(); } }
        else if (phase === 'aim' || phase === 'fly' || phase === 'told') swingOn(dt);
        else puttOn(dt);
        if (phase === 'aim' || phase === 'fly' || phase === 'told' || phase === 'look') {
          const [fx, fz] = sw.stance(at[0], at[2], P.yaw); kit.feet(fx, fz, top(W, fx, fz));
          if (phase !== 'look') sw.signs(dt, at[0], at[1] + 0.02, at[2], P.yaw, phase === 'aim' && left / YARD < sw.full * 1.1 ? left / YARD : 0);
          if (phase === 'aim') T.words.at(1, `${Math.floor(left / YARD)}`, PIN[0], top(W, ...PIN) + 6, PIN[1], 0.4, 30);
          T.draw(at, phase === 'aim' || phase === 'look' ? null : sw.shot, true);
        }
        T.words.update(dt);
      },
      view: (dt, cam) => {
        const c = jump; jump = false;
        if (phase === 'look') { overfly(cam, clock / LOOK); jump = true; return true; }
        if (phase === 'aim' || phase === 'fly' || phase === 'told') { if (cut && sw.shot) { if (close) T.beyond(dt, cam, PIN[0], top(W, ...PIN), PIN[1], at0_, sw.shot, 12, c); else T.beyond(dt, cam, spot[0], spot[1], spot[2], at0_, sw.shot, 15, c); } else T.behind(dt, cam, at0_ = [...at], P.yaw, phase === 'aim' ? null : sw.shot, c); return true; }
        const y = top(W, b.x, b.z);
        if (beside) { const k = clamp(beside.t / 1.4), [cx, cz] = PIN, cy = top(W, cx, cz); cam.position.set(cx + beside.x * (0.62 + 0.1 * k) - beside.z * 0.16, cy + 0.18 + 0.05 * k, cz + beside.z * (0.62 + 0.1 * k) + beside.x * 0.16); const tx = mix(cx, b.x, b.state === 'in' ? 0 : 0.5), tz = mix(cz, b.z, b.state === 'in' ? 0 : 0.5); cam.rotation.set(Math.atan2(cy + 0.1 + 0.2 * k * (phase === 'end' ? 1 : 0) - cam.position.y, hypot(tx - cam.position.x, tz - cam.position.z)), yawTo(cam.position.x, cam.position.z, tx, tz), 0); T.zoom(52); return true; }
        T.zoom(0); kit.behind(dt, cam, [b.x, y, b.z], P.yaw, P.pitch, high ? 5.4 : mix(2.5, 3.6, clamp(left / 14)), 0.22, high ? 0.2 : 0.75, phase === 'roll' ? 9 : 6); return true;
      },
      pose: (dt) => {
        g.avatar.root.visible = phase !== 'look' || clock > LOOK * 0.55;
        if (phase === 'look' || phase === 'aim' || phase === 'fly' || phase === 'told') { const [fx, fz] = sw.stance(at0_[0], at0_[2], P.yaw), q = sw.shot; if (phase === 'look') return; sw.body(dt, fx, top(W, fx, fz), fz, P.yaw, at0_, q ? [PI / 2 + turnTo(P.yaw, yawTo(at0_[0], at0_[2], q.x, q.z)), -clamp(Math.atan2(q.y - at0_[1] - 1.4, hypot(q.x - at0_[0], q.z - at0_[2])), -0.2, 0.6)] : [PI / 2, 0]); return; }
        const C_ = g.stage.camera.position, f = P.yaw - PI / 2, [x, z] = you, y = P.y, aim = phase === 'putt' || phase === 'stroke', dx = b.x - x, dz = b.z - z, face = aim ? f : you[2], rolling = phase === 'roll' && swing - fall < 1.25;
        g.avatar.root.visible = hypot(C_.x - x, C_.z - z) > 1; you[2] = aim ? f : rolling ? you[2] : you[2] + turnTo(you[2], yawTo(x, z, b.x, b.z)) * lag(3, dt);
        if (aim) { me.ball[0] = -sin(f) * dx - cos(f) * dz; me.ball[1] = b.y + R - y; me.ball[2] = cos(f) * dx - sin(f) * dz; }
        me.look = [turnTo(face, yawTo(x, z, b.x, b.z)), clamp(Math.atan2(y + 1.55 - b.y, max(0.4, hypot(dx, dz))) * 0.6 - 0.05, 0, 0.6)]; me.hard = s; me.t = phase === 'putt' ? null : swing - fall;
        back += ((phase === 'putt' && hold.on ? Golfer.rock(s) * min(1, hold.t / 0.12) : phase === 'stroke' ? Golfer.rock(s) : 0) - back) * (phase === 'stroke' ? 0 : lag(22, dt)); me.back = back;
        me.show(dt, aim || rolling ? 'putt' : phase === 'end' || phase === 'card' ? (b.state === 'in' && count < 5 ? 'yes' : b.state === 'in' ? 'watch' : 'no') : 'watch', x, y, z, you[2], 0);
      },
    };
    /** Where the last full swing was made; the body stays there until the next one. */
    let at0_: V3 = at;
    const you: [number, number, number] = [0, 0, 0];

    function swingOn(dt: number) {
      const I = g.input;
      if (phase === 'aim') { clubs(g, kit, sw, true, (v) => { was = v; }, was, bagFor(lie)); if (sw.phase !== 'gone') kit.aim(dt, yaw, 1.1, 0.5); at0_ = at; }
      if (phase === 'aim' || (phase === 'fly' && sw.phase === 'gone')) { const e = sw.update(dt, at, P.yaw, F, lie); if (e === 'hit') { phase = 'fly'; clock = 0; tip = ''; } if (e === 'off' && !tip) tip = g.hud.how(...HOW); }
      if (phase === 'fly') {
        clock += dt; const q = sw.shot!;
        const look = () => { const r = fly({ ...q, land: null }, F, 14); spot = [r.land?.[0] ?? r.x, 0, r.land?.[1] ?? r.z]; spot[1] = top(W, spot[0], spot[2]); close = hypot(r.x - PIN[0], r.z - PIN[1]) < 32; return r.down || r.t; };
        if (!cut && clock > 1.5 && !sw.open) { const down = look(); cut = jump = true; sw.skip(max(0, down - 2 - q.t), F); T.trail.clear(); }
        if (q.land && !landed) { landed = true; if (W.surface(q.land[0], q.land[1]).cls === C.SAND) audio.hiss(900, 0.8, 0.3, 0.16, 0, 0.002, 'lowpass', 300); else sound.land(cut ? 0.9 : 0.3); }
        const hurry = clock > 0.35 && I.hit('Space') && !sw.open; if (q.state === 'rest' || clock > 5.1 || hurry) { I.eat('Space'); if (!cut) { look(); cut = jump = true; } count_(); if (hurry) wait = 0.3; }
      } else if (phase === 'told' && ((wait += dt) > 0.95 || (wait > 0.12 && I.hit('Space')))) { I.eat('Space'); if (count >= MOST) end(MOST + 1, 'Picked up'); else next(); }
    }
    function puttOn(dt: number) {
      const I = g.input;
      if (phase === 'putt') {
        kit.aim(dt, 0, 9, 0.8); P.pitch = clamp(P.pitch + kit.lean() * 0.5 * dt, -1.1, -0.05); const e = hold.step(dt, left < 1.2 ? 0 : 0.1); s = hold.on ? strength(hold.t) : 0;
        if (e === 'up') { s = strength(hold.take()); phase = 'stroke'; swing = I.late('Space'); fall = Golfer.fall(s); tip = ''; }
      } else if (phase === 'stroke') { if ((swing += dt) >= fall) { hit(b, -P.yaw - PI / 2, s); b.y = top(W, b.x, b.z); count++; putts++; phase = 'roll'; acc = swing - fall; swing = fall; sound.putt(s, 1); pen.hide(); } }
      else if (phase === 'roll') {
        const slow = beside && beside.t < 0.5 ? 0.35 : 1; swing += dt; acc += dt * slow; for (; acc >= STEP; acc -= STEP) step(G, b, 0, heard);
        if (swing - fall > 0.8 && I.hit('Space')) { I.eat('Space'); roll(G, b, 0, 12); } // nobody has to watch it to its end
        const cx = PIN[0] - b.x, cz = PIN[1] - b.z, d = hypot(cx, cz), v = hypot(b.vx, b.vz);
        if (beside) beside.t += dt; else if (b.state === 'roll' && d < 0.25 && v > 0.05 && v < 3 && b.vx * cx + b.vz * cz > 0 && left > 1) { beside = { t: 0, x: b.vx / v, z: b.vz / v }; kit.cut(); }
        if (beside && b.state !== 'in' && beside.t > 0.5 && d > 0.3) { beside = null; kit.cut(); }
        if (b.state === 'in') end(count, count < 4 ? ['', 'Hole in one', 'Eagle', 'Birdie'][count] : count === 4 ? 'Par' : `In ${count}`); else if (b.state !== 'roll' && b.state !== 'air' || b.run > 12) rest();
      } else if (phase === 'end') { sunk = min(1, sunk + dt * 4); swing += dt; if (beside) beside.t += dt; if ((wait += dt) > 1.2 || (wait > 0.35 && I.hit('Space'))) { I.eat('Space'); show(); return; } }
      if (phase !== 'putt' && phase !== 'stroke' && phase !== 'roll' && phase !== 'end') return;
      if (phase === 'putt' || phase === 'stroke') { const f = P.yaw - PI / 2; you[0] = b.x + sin(f) * 0.682 + cos(f) * 0.035; you[1] = b.z + cos(f) * 0.682 - sin(f) * 0.035; you[2] = f; }
      kit.feet(you[0], you[1], top(W, you[0], you[1]));
      if (phase === 'putt' || phase === 'stroke') { const n = trace(G, b.x, b.z, -P.yaw - PI / 2, max(0.035, s), way, 0); pen.lay(way, n, (x, z, o) => { o[0] = x; o[1] = top(W, x, z) + 0.016; o[2] = z; }, g.stage.camera.position); } else pen.hide();
      const y = top(W, b.x, b.z), c = g.stage.camera; if (b.state === 'in' && sunk >= 1) T.ball.hide(); else T.ball.put(b.x, y + R - (b.state === 'in' ? sunk * 0.09 : 0), b.z, max(R, hypot(b.x - c.position.x, y - c.position.y, b.z - c.position.z) * 0.0068 * Math.tan((c.fov * D) / 2)), 0xffffff, true);
      out = clamp(out + (left < 3 || beside || phase === 'end' ? dt : -dt) * 3); flag?.pull(0, out);
    }
    /** From the flag back to the tee, high enough to see the whole hole. */
    function overfly(cam: THREE.PerspectiveCamera, k: number) {
      const q = ease(clamp(k / 0.94)), d = mix(LONG_ - 9, -3.45, q), o = 0.12, h = 2.3 + 20 * sin(PI * clamp(q)) ** 1.3 * (0.35 + 0.65 * (1 - q)), [x, z] = along(d, mix(-3, o, q)), y = mix(top(W, ...PIN), at[1], q) + h, ty = top(W, ...PIN) + 1.4, far = hypot(PIN[0] - x, PIN[1] - z), look = Math.atan2(ty - y, far);
      cam.position.set(x, y, z); cam.rotation.set(mix(look, -0.32, ease(clamp((k - 0.72) / 0.28))), yawTo(x, z, PIN[0], PIN[1]), 0); T.zoom(50);
    }
    g.hud.entitle('The ninth', '323 yards toward the clock tower, par 4'); P.yaw = yawTo(...FROM, ...PIN); flag?.light(0);
    kit.room((x, z) => hypot(x - FROM[0], z - FROM[1]) - 1.6);
    kit.start(a, () => { T.end(); pen.hide(); flag?.light(-1); flag?.pull(0, 0); if (slopes) slopes.visible = false; card(g).close(); P.pitch = 0; if (me.holding === putter) me.take('putter', null); });
  }

  function build(): Built {
    measure(W);
    const BB = new Builder(MID.x, 0, MID.z, 0), S = BB.draw, art = new Boards(1024, 260), a = Math.atan2(-DIR[1], DIR[0]), q = (d: number, o: number): P2 => { const [x, z] = along(d, o); return [x - MID.x, z - MID.z]; }, y = (d: number, o: number) => W.surface(...along(d, o)).y;
    const here = (d: number, o: number) => { const [x, z] = q(d, o); S.at(x, y(d, o), z, a); };
    // ---- the tee: two markers, a bag, a bench, a board with the hole on it ----
    here(0, 0); here(-1.7, -2.3); clubbag(S); { const [x, z] = q(-1.8, -2.3); BB.post(x, z, 0.25, y(-1.8, -2.3), y(-1.8, -2.3) + 0.9); }
    here(-4.2, 3.4); for (const e of [-0.16, 0, 0.16]) S.box(e, 0.45, 0, 0.13, 0.045, 1.6, 0x9a7347, M.PLANKS); for (const s of [-0.62, 0.62]) S.box(0, 0.21, s, 0.42, 0.44, 0.07, 0x4b5358); { const c = [[-0.25, -0.8], [0.25, -0.8], [0.25, 0.8], [-0.25, 0.8]].map(([u, v]) => q(-4.2 + u, 3.4 + v)); BB.block(c, y(-4.2, 3.4), y(-4.2, 3.4) + 0.48); }
    {
      const plan = art.draw(1.5, 1.05, (c, w, h) => {
        c.fillStyle = '#1f4d38'; c.fillRect(0, 0, w, h); c.strokeStyle = '#efece2'; c.lineWidth = 4; c.strokeRect(7, 7, w - 14, h - 14);
        // The hole from above, as the map has it, tee on the left.
        const x0 = w * 0.04, w0 = w * 0.92, y0 = h * 0.5, h0 = h * 0.43, n = 170, m = 42; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [px, pz] = along(-14 + (i / n) * 330, -42 + (j / m) * 84), k = W.surface(px, pz).cls; c.fillStyle = k === C.LAWN ? '#79b456' : k === C.PITCH ? '#a6dc78' : k === C.SAND ? '#f0dba0' : k === C.PATH || k === C.TRAIL ? '#c9bfa8' : k === C.WOODS ? '#2f6a42' : '#4c8f4d'; c.fillRect(x0 + (i / n) * w0, y0 + (j / m) * h0, w0 / n + 1, h0 / m + 1); }
        const to = (d: number): [number, number] => [x0 + ((d + 14) / 330) * w0, y0 + h0 / 2]; c.strokeStyle = '#ffffffb0'; c.setLineDash([7, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(...to(0)); c.lineTo(...to(LONG_)); c.stroke(); c.setLineDash([]); for (const [d, r] of [[0, 5], [LONG_, 6]]) { c.fillStyle = d ? '#e4002b' : '#fff'; c.beginPath(); c.arc(...to(d), r, 0, 7); c.fill(); }
        letters(c, '9', w * 0.12, h * 0.26, w * 0.16, h * 0.38, '#f0c33c', 850); letters(c, '323 YARDS, PAR 4', w * 0.6, h * 0.18, w * 0.66, h * 0.17, '#efece2', 800); letters(c, 'No drivers, the path is close. The sand is meant that way.', w * 0.6, h * 0.36, w * 0.7, h * 0.085, '#efece2', 600);
      });
      const d = 1.4, o = 3.3, [x, z] = q(d, o), t = a + PI - 0.55, Y = y(d, o); S.at(x, Y, z, t); for (const s of [-0.62, 0.62]) S.box(0, 0.62, s, 0.07, 1.36, 0.07, 0x6b5a40); S.box(0, 1.05, 0, 0.05, 1.1, 1.56, 0x6b5a40); art.put(plan, x + cos(t) * 0.03, Y + 1.05, z - sin(t) * 0.03, t); BB.post(x, z, 0.35, Y, Y + 1.5);
    }
    // ---- masts along the hole ----
    for (const d of [18, 105, 190, 278]) { const o = 27; here(d, o); S.cyl(0, 0, -0.3, 9.4, 0.11, 0.07, 8, 0x4b5358); S.box(-0.1, 9.45, 0, 0.12, 0.12, 1.7, 0x4b5358); for (const s of [-0.6, 0, 0.6]) { S.box(-0.24, 9.4, s, 0.22, 0.3, 0.46, 0x3a4044); S.box(-0.36, 9.36, s, 0.02, 0.24, 0.4, 0xfff4d8, M.LAMP); } const [x, z] = q(d, o); BB.post(x, z, 0.14, y(d, o) - 0.3, y(d, o) + 9); }
    // ---- the green: mown in stripes, swept when it snows, with its cup and the slopes that one only sees with the putter in the hand ----
    const G = new Shape(), rings = 26, k0 = G.v, lay = (x: number, z: number, e = 0): V3 => [x - MID.x, bed(W, x, z) + e, z - MID.z];
    for (let i = 0; i <= rings; i++) for (let j = 0; j < RAYS; j++) {
      const t = (j / RAYS) * PI * 2, r = (i / rings) * edge![j], x = PIN[0] + cos(t) * r, z = PIN[1] + sin(t) * r, e = 0.4, nx = -(bed(W, x + e, z) - bed(W, x - e, z)) / (2 * e), nz = -(bed(W, x, z + e) - bed(W, x, z - e)) / (2 * e), l = hypot(nx, 1, nz), v = 0.5 + 0.5 * clamp(sin(((x * DIR[0] + z * DIR[1]) * PI) / 1.5) * 4, -1, 1), last = i === rings, mixed = (p: number, q_: number) => mix(p, q_, v);
      G.at0(lay(x, z, last ? -0.03 : 0), [nx / l, 1 / l, nz / l], (Math.round(mixed(0x5e, 0x6b)) << 16) | (Math.round(mixed(0xa0, 0xb0)) << 8) | Math.round(mixed(0x46, 0x4e)), M.MOWN);
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < RAYS; j++) { const u = k0 + i * RAYS + j, v = k0 + i * RAYS + ((j + 1) % RAYS), w = u + RAYS, x = v + RAYS; G.idx.push(u, x, w, u, v, x); }
    { // The tee, with its markers and the peg: it is swept and rises with the snow like the green.
      const nu = 11, nv = 16, k1 = G.v; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, z] = along(mix(BOX[1], BOX[0], i / nu), mix(-BOX[2], BOX[2], j / nv)), out = !i || !j || i === nu || j === nv; G.at0(lay(x, z, out ? -0.03 : 0.012), [0, 1, 0], (j >> 1) % 2 ? 0x6bb04e : 0x5ea046, M.MOWN); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = k1 + i * (nv + 1) + j, v = u + nv + 1; G.idx.push(u, v + 1, v, u, u + 1, v + 1); }
      for (const s of [-1, 1]) { const [x, z] = q(0.25, s * 2.1); G.at(x, y(0.25, s * 2.1), z, a); G.ball(0, 0.07, 0, 0.075, 0.07, 0.075, 10, 0x24478f, M.GLOSS); } const [x, z] = q(0, 0); G.at(x, y(0, 0), z, a); G.cyl(0, 0, 0, 0.034, 0.005, 0.011, 6, 0xe8d9b0);
    }
    G.at(-MID.x, 0, -MID.z, 0); cup(G, green(W, bed));
    const A = new Shape(); A.at(0, 0, 0); for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
      const x = PIN[0] + (i + (j % 2) / 2) * 1.05, z = PIN[1] + j * 0.92, r = hypot(x - PIN[0], z - PIN[1]); if (r < 0.7 || r > rim(Math.atan2(z - PIN[1], x - PIN[0])) - 0.7) continue; const e = 0.5, gx = (bed(W, x + e, z) - bed(W, x - e, z)) / (2 * e), gz = (bed(W, x, z + e) - bed(W, x, z - e)) / (2 * e), s = hypot(gx, gz); if (s < 0.015) continue;
      const ux = -gx / s, uz = -gz / s, l = 0.1 + min(0.16, s * 1.1), w = 0.1, p = (u: number, v: number) => lay(x + ux * u - uz * v, z + uz * u + ux * v, 0.012), t = 0.045; for (const m of [-1, 1]) { const c = [p(l, 0), p(l - t * 1.5, 0), p(-l * 0.3 - t * 1.5, m * w), p(-l * 0.3, m * w)]; if (m > 0) A.quad(c[0], c[1], c[2], c[3], 0xd9efc4, M.FABRIC); else A.quad(c[3], c[2], c[1], c[0], 0xd9efc4, M.FABRIC); }
    }
    const turf = new THREE.Mesh(geometry(G.done()), SWEPT), marks = new THREE.Mesh(geometry(A.done()), SWEPT), pole = new Flags([{ x: PIN[0], y: bed(W, ...PIN), z: PIN[1], color: 0xe4002b, size: 1 }], MID.x, MID.z, false); turf.receiveShadow = marks.receiveShadow = true; marks.visible = false; slopes = marks; flag = pole;
    // Evening light over the whole hole, from the masts.
    const light: Room = { x: MID.x, z: MID.z, a, hx: LONG_ / 2 + 22, hz: 36, y0: 1, y1: 40, level: 0, keep: 1, soft: 15, color: 0xeef3ff };
    return BB.built({ extra: [turf, marks, pole.mesh, art.mesh(0.4)], rooms: [light], update: (dt) => { light.level = 0.32 * U.uNight.value; turf.position.y = marks.position.y = pole.mesh.position.y = deep(); pole.update(dt, mild(g.stage.conditions.wind)); }, dispose: () => { if (flag === pole) flag = null; if (slopes === marks) slopes = null; } });
  }
}
