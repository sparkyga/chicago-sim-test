import * as THREE from 'three';
import { move } from '../../anim/moves';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { ANKLE, type Pose } from '../../game/avatar';
import type { Act, Game } from '../../game/game';
import { decalMaterial, U } from '../../render/materials';
import { C } from '../../world/classes';
import { ease, E, VIEW } from '../shows/kit';
import type { Flask } from './glass';
import { loose } from './hat';
import type { Post } from './shore';
import { CARD, LAST, type Mail } from './mail';
import { NOTE, type Reader, type Side } from './view';

const { sin, cos, min, max, hypot, atan2, exp, PI } = Math;
type V3 = [number, number, number];
const lag = (k: number, dt: number) => 1 - exp(-k * dt), turnTo = (a: number, b: number) => atan2(sin(b - a), cos(b - a));

// ---------------------------------------------------------------- the noises --
/** Glass on pebbles. It dies away more slowly than other things do, or one would not hear it over the surf from 30 metres. */
export const clink = (x: number, z: number, v = 1) => { const L = 1.5 * Math.sqrt(audio.near(x, z, 44)) * v, k = 0.94 + Math.random() * 0.12; if (L < 0.004) return; for (const [f, l, d] of [[2310, 0.055, 0.22], [3905, 0.040, 0.15], [6120, 0.018, 0.09]] as const) audio.tone(f * k, l * L, d, 'sine', 0, 0.001); audio.hiss(3400, 2.2, 0.05 * L, 0.018, 0, 0.001); };
const rustle = (v = 1) => { for (let i = 0; i < 6; i++) audio.hiss(2400 + Math.random() * 3800, 0.9, (0.05 + Math.random() * 0.07) * v, 0.035 + Math.random() * 0.06, i * 0.075 + Math.random() * 0.05, 0.008); };
const pull = () => { for (let i = 0; i < 5; i++) audio.tone(520 + i * 46 + Math.random() * 30, 0.028, 0.035, 'triangle', i * 0.045, 0.006, 560 + i * 60); audio.tone(300, 0.115, 0.09, 'sine', 0.27, 0.003, 720); audio.hiss(900, 0.8, 0.085, 0.05, 0.27, 0.002); };
/** The switch of a flashlight. */
export const snap = (v = 1) => { audio.hiss(2300, 1.1, 0.34 * v, 0.010, 0, 0.001); audio.tone(980, 0.05 * v, 0.016, 'square', 0.001, 0.001, 620); };
const stopper = () => { audio.tone(210, 0.12, 0.07, 'sine', 0, 0.003, 150); audio.hiss(700, 1.2, 0.10, 0.05, 0, 0.004); };
/** A pencil that writes so many letters. */
const jot = (n: number, long: number) => { for (let i = 0; i < n; i++) audio.hiss(3300 + Math.random() * 1700, 1.7, 0.042 + Math.random() * 0.036, 0.045 + Math.random() * 0.05, (i / n) * long + Math.random() * 0.02, 0.012, 'bandpass', 2600 + Math.random() * 1400); };

// ------------------------------------------------------------------ the body --
/** Overarm, as one throws a bottle that should not break. t = 0 is where it leaves the hand. */
const lob = move([
  { t: -0.95, hip: [0, 0.9, 0], cl: 4, R: [0.34, 1.26, 0.13], L: [0.31, 1.22, -0.12], rf: [-0.02, 0.12, -14], lf: [0.12, -0.12, 6], barR: [0.1, 1, 0.1], gR: 0.62, look: [0, 4] },
  { t: -0.36, hip: [-0.12, 0.86, 0.02], hy: -34, cy: -52, cl: -6, cs: 5, R: [-0.36, 1.50, 0.36], L: [0.42, 1.36, -0.20], rf: [-0.26, 0.16, -62], lf: [0.27, -0.10, 2], eR: [-0.5, -0.4, 0.7], barR: [-0.35, 0.9, 0.1], look: [0, 12] },
  { t: -0.12, hip: [0.03, 0.85, 0], hy: -6, cy: -20, cl: 5, R: [-0.17, 1.68, 0.38], L: [0.30, 1.12, -0.32], barR: [-0.3, 1, 0.1], eR: [0.4, 0.1, 0.9], look: [0, 12] },
  { t: 0, hip: [0.13, 0.86, 0], hy: 8, cy: 12, cl: 13, R: [0.36, 1.84, 0.26], L: [0.06, 1.0, -0.34], rf: [-0.26, 0.16, -40, 38], barR: [0.5, 0.9, 0], look: [0, 10] },
  { t: 0.32, hip: [0.19, 0.86, 0], hy: 18, cy: 34, cl: 22, R: [0.48, 1.12, -0.02], L: [-0.14, 0.98, -0.30], rf: [-0.24, 0.16, -26, 55], gR: 0.2, barR: null, look: [0, 8] },
  { t: 0.95, hip: [0.12, 0.9, 0], cl: 3, R: [0.06, 0.88, 0.27], L: [0.05, 0.87, -0.27], rf: [0.02, 0.13, -8], gR: 0.25, look: [0, 6] },
]);
const START = 0.95, TOP = 0.36;
/** Seconds to go down for it and up again. */
const LIFT = 1.25;

/** The way of the left hand: at the cork, away with it, back for the roll of paper, up with that; and all of it the other way round. Seconds of a phase, and a place in front of the figure. */
type Way = [number, V3][];
const CORK: V3 = [0.490, 1.424, 0.044], AWAY: V3 = [0.45, 1.30, -0.17], UP: V3 = [0.525, 1.520, 0.050], HELP: V3 = [0.455, 1.20, 0.005];
const LEFT: Record<'cork' | 'gift' | 'draw' | 'stow' | 'ready', Way> = {
  cork: [[0, HELP], [0.16, CORK], [0.26, CORK], [0.40, [0.492, 1.480, 0.00]], [0.55, AWAY]],
  // Something woollen sits in the neck: out with it, look at it, away with it.
  gift: [[0, AWAY], [0.18, CORK], [0.30, CORK], [0.72, [0.56, 1.50, -0.02]], [1.95, [0.56, 1.49, -0.03]], [2.35, AWAY]],
  draw: [[0, AWAY], [0.18, CORK], [0.24, CORK], [0.55, UP], [0.70, UP]],
  stow: [[0, UP], [0.34, CORK], [0.46, AWAY], [0.62, [0.500, 1.478, 0.044]], [0.74, CORK], [0.90, HELP]],
  ready: [[0, HELP], [1, HELP]],
};
const PULLED = 0.29, IN = 0.70, SPAN = { cork: 0.55, gift: 2.35, draw: 0.70, stow: 0.92 };
const along = (w: Way, t: number): V3 => { let i = 0; while (i + 2 < w.length && t > w[i + 1][0]) i++; const [a, p] = w[i], [b, q] = w[i + 1], k = ease(t, a, b); return [0, 1, 2].map((e) => p[e] + (q[e] - p[e]) * k) as V3; };
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** The bottle in the right hand, an arm's length from the eyes. `down` 1 is where it lies, `left` where the other hand is, `paper` 1 holds a page by its sides. */
function holding(down: number, left: V3, paper: number): Pose {
  const k = 1 - down, page = paper > 0.5;
  return {
    hip: [-0.10 * down, 0.9 - 0.44 * down, 0], lean: 0.04 + 0.64 * down, twist: 0, look: 0.40 - 0.2 * down,
    hands: [mix3(mix3([0.50, 1.27, 0.10], [0.50, 0.15, 0.10], down), [0.47, 1.27, 0.15], paper), mix3(mix3(left, [0.47, 0.30, -0.10], down), [0.47, 1.27, -0.15], paper)],
    bar: page ? [null, null] : [[0.12 * k + 0.9 * down, 0.98 * k + 0.1, -0.10 * k - 0.4 * down], null],
    palm: page ? [[-0.1, 0.35, -1], [-0.1, 0.35, 1]] : [null, [0.1, -0.55 * k, 0.8]], tips: page ? [[0.75, 0.7, -0.1], [0.75, 0.7, 0.1]] : [null, [0.55, 0.15 - 0.6 * down, 0.75]],
    bend: [null, [0.05, -1, -0.45]], grip: [page ? 0.35 : 0.6, page ? 0.35 : 0.72],
    feet: [[-0.10 * down - 0.02, ANKLE + 0.05 * down, 0.12], [0.14 + 0.1 * down, ANKLE, -0.12]], toe: [-0.55 * down, 0],
  };
}

export interface Letterbox {
  g: Game; mail: Mail; flask: Flask; reader: Reader;
  /** The pages of a letter. */
  sides(n: number): Side[];
  /** What can be answered: words, and their number in the letter. */
  answers(n: number): { say: string; i: number }[];
  spot(): Post;
  /** Is there water to throw it into at this point, and how high is it there? */
  water(x: number, z: number): number | null;
  /** It has left the hand, or was put back. */
  /** Goes on drawing the pages. */
  ahead(dt: number): void;
  thrown(n: number): void; put(): void;
  splash(x: number, y: number, z: number): void;
  /** Is there something in the neck, before the letter? And it has been taken out. */
  gift(n: number): boolean; given(): void;
}

const Yaxis = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), Q0 = new THREE.Quaternion(), OWN = 1.045;

/** Pick up the bottle, read, answer, throw. One act from the sand to the splash. */
export function pickUp(o: Letterbox) {
  const { g, mail, flask: F, reader } = o, P = g.player, W = g.world, n = mail.here, at = o.spot(), base = atan2(-at.out[0], -at.out[1]);
  if (!n) return;
  let phase: 'lift' | 'cork' | 'gift' | 'draw' | 'read' | 'note' | 'stow' | 'ready' | 'swing' | 'fly' = 'lift', t = 0, over = false, answer = -1, hold = -1, power = 0, clock = -START, sunk = 0, asked = false, open = false, gifted = false;
  const from = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch }, stand = { x: at.x - at.out[0] * 0.62, z: at.z - at.out[1] * 0.62 }, lies = { p: F.root.position.clone(), q: F.root.quaternion.clone(), b: F.body.quaternion.clone() }, vel = new THREE.Vector3(), spinAxis = new THREE.Vector3(), neck: V3 = [0, 0, 0];
  const sides = o.sides(n), list = o.answers(n), go = (p: typeof phase) => { phase = p; t = 0; };
  let wool: THREE.Group | null = null, sheet: THREE.Mesh | null = null, pose: Pose = holding(0, HELP, 0), swinging = false, back = 0.13;
  P.vx = P.vz = P.vy = 0; P.autoRun = false;
  audio.play(W.floor(P.x, P.z, P.y + 0.6).cls === C.ICE ? 'step-ice' : 'step-sand', 0.7);

  const paper = () => { // the page in the hands of whoever is seen from behind
    const e = reader.picture;
    if (!e || sheet) return;
    const map = new THREE.CanvasTexture(e); map.colorSpace = THREE.SRGBColorSpace;
    sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.273), decalMaterial(map, 0, true)); sheet.castShadow = true; sheet.name = 'bottle-sheet'; g.stage.scene.add(sheet);
  };
  const clear = () => { if (sheet) { sheet.removeFromParent(); sheet.geometry.dispose(); (sheet.material as THREE.MeshLambertMaterial).map?.dispose(); (sheet.material as THREE.Material).dispose(); sheet = null; } };
  const clearWool = () => { if (wool) { wool.removeFromParent(); wool.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); wool = null; } };
  const stop = (put: boolean) => { if (over) return; over = true; if (open) { open = false; g.question.onPick(null); } reader.close(!put); clear(); clearWool(); document.body.classList.remove('posting'); g.stage.zoom = 0; g.stage.lens(); F.uncork(0); F.page.visible = true; F.page.position.set(0.004, -0.012, 0.003); F.page.rotation.z = -0.055; if (put) o.put(); };
  const leave = (put: boolean) => { stop(put); if (g.act === act) g.act = null; };
  /** Fold it up and put it back where it was. */
  const shut = () => { audio.play('mount', 0.4); rustle(0.6); leave(true); };

  const read = () => {
    mail.open(n); reader.open(sides, { dark: U.uNight.value > 0.6 && !(g.inside), asks: sides.length === 1 && list.length > 0, id: n }); rustle();
    reader.onTap = () => { if (phase === 'read' && !(reader.last && list.length)) next(); };
    go('read');
  };
  const next = () => {
    if (!reader.last) { reader.turn(); rustle(0.8); t = 0; return; }
    if (!list.length) shut();
  };
  const ask = () => {
    asked = open = true; reader.room(true);
    void g.ask('Write back', '', list.map((a) => a.say), 'Later').then((i) => {
      open = false;
      if (over || phase !== 'read') return;
      if (i === null) { shut(); return; }
      answer = list[i].i;
      reader.note(list[i].say);
      jot(max(5, Math.round(list[i].say.length * 0.9)), 1.1);
      go('note');
    });
  };

  const K = (code: string, name: string, label: string): Key => key(code, name, label);
  const act: Act = {
    title: 'Bottle post', music: 'none', keys: [], own: 'own', // `show` keeps the neck under the eyes, before the bottle goes into the hand
    update: (dt) => {
      const I = g.input;
      t += dt;
      if (phase === 'lift' || phase === 'cork' || phase === 'gift' || phase === 'draw') o.ahead(dt);
      // Step to the edge of the water and face it.
      const s = ease(phase === 'lift' ? t : 9, 0, 0.45);
      P.x = from.x + (stand.x - from.x) * s; P.z = from.z + (stand.z - from.z) * s; P.y = W.floor(P.x, P.z, P.y + 0.6).y; P.vx = P.vz = P.vy = 0; P.grounded = true;
      const down = phase === 'lift' ? sin(PI * min(1, t / LIFT)) : 0;
      P.eyeY = P.y + 1.66 - 0.42 * down * down;
      if (phase === 'lift') { P.yaw = from.yaw + turnTo(from.yaw, base) * ease(t, 0, 0.5); P.pitch = from.pitch + (-0.95 - from.pitch) * ease(t, 0, 0.45) + 0.62 * ease(t, 0.65, LIFT); }
      if (phase === 'lift') { act.keys = [E('Put it back')]; act.note = 'There is a letter in it'; if (t - dt < 0.52 && t >= 0.52) clink(P.x, P.z, 0.45); if (t > LIFT) { go('cork'); pull(); } } else if (phase === 'cork') { if (t > SPAN.cork) { if (o.gift(n)) { gifted = true; wool = loose(); g.stage.scene.add(wool); rustle(0.25); go('gift'); } else go('draw'); } } else if (phase === 'gift') { act.note = t > 0.5 ? 'A hat' : 'Something is in the neck'; if (t - dt < 0.34 && t >= 0.34) audio.tone(260, 0.10, 0.10, 'sine', 0, 0.01, 520); if (t > SPAN.gift) { o.given(); clearWool(); go('draw'); } } else if (phase === 'draw') { if (t > SPAN.draw) read(); } else if (phase === 'read') {
        const more = !reader.last;
        act.note = n === CARD ? 'A postcard' : `Letter ${n} of ${LAST}`;
        act.keys = more ? [E('Turn the page'), K('Backspace', 'Backspace', 'Put it back')] : list.length ? [E('Put it back')] : [E('Fold it up')];
        if (!more && list.length && !asked && t > 0.8) ask();
        if (t > 0.35 && I.hit('KeyE')) { I.eat('KeyE'); if (more || !list.length) next(); else shut(); return; }
        if (more && I.hit('Backspace')) { I.eat('Backspace'); shut(); return; }
        if (!reader.on) return;
      } else if (phase === 'note') { act.note = 'Your answer'; act.keys = [E('Put it back')]; if (t > NOTE) { reader.close(); rustle(0.7); reader.room(false); go('stow'); } } else if (phase === 'stow') { if (t - dt < IN && t >= IN) stopper(); if (t > SPAN.stow) go('ready'); } else if (phase === 'ready') {
        act.note = hold >= 0 ? 'Let go' : g.hud.how('Hold Space, let go to throw', 'Hold Throw, then let go');
        act.keys = [K('Space', 'Space', 'Throw'), E('Put it back'), VIEW];
        // Whoever aims past the lake is turned back to it.
        P.yaw += (max(-0.85, min(0.85, turnTo(base, P.yaw))) - turnTo(base, P.yaw)) * lag(9, dt); P.pitch = max(-0.5, min(0.35, P.pitch));
        if (hold < 0) { P.pitch += (0.02 - P.pitch) * lag(1.6, dt); if (I.hit('Space')) { I.eat('Space'); hold = 0; audio.hiss(760, 0.6, 0.05, 0.16, 0, 0.05, 'bandpass', 420); } } else {
          hold += dt; power = ease(hold, 0, 0.85);
          clock = -START + (START - TOP) * power;
          if (!I.held('Space')) { if (I.slipped('Space')) { hold = -1; power = 0; } else { go('swing'); audio.hiss(1300, 0.7, 0.08 + 0.1 * power, 0.2, 0.05, 0.03, 'bandpass', 520); } }
        }
      } else if (phase === 'swing') {
        act.keys = [VIEW]; act.note = '';
        clock = min(0, clock + dt * (clock < -TOP ? 2.4 : 1.15));
        if (clock >= 0) release();
      } else if (phase === 'fly') fly(dt);
      // Leaving is possible at any time until it is in the air.
      if (!over && !['read', 'swing', 'fly'].includes(phase) && (phase !== 'lift' || t > 0.1) && I.hit('KeyE')) { I.eat('KeyE'); shut(); }
    },
    pose: (dt) => { if (!over) show(dt); },
    cancel: () => stop(phase !== 'fly'),
  };

  /** From the hand out over the lake. However it was thrown, it lands in the water. */
  const release = () => {
    const y = P.y, h = 0.62 + 0.10 * power, dir = [-sin(P.yaw), -cos(P.yaw)];
    F.root.getWorldPosition(A);
    let v = 7.4 + 8.4 * power + Math.random() * 0.7;
    for (let i = 0; i < 24; i++, v += 0.6) { const vy = v * sin(h), T = (vy + Math.sqrt(vy * vy + 19.6 * (A.y - y + 0.6))) / 9.8, d = v * cos(h) * T, x = A.x + dir[0] * d, z = A.z + dir[1] * d; if ([0, 1.5, 3].every((q) => o.water(x + dir[0] * q, z + dir[1] * q) !== null) && o.water(x - dir[0], z - dir[1]) !== null) break; }
    vel.set(dir[0] * v * cos(h), v * sin(h), dir[1] * v * cos(h)); spinAxis.set(-dir[1], 0, dir[0]).applyAxisAngle(Yaxis, 0.25);
    mail.send(n, answer); o.thrown(n);
    F.free = 1;
    go('fly');
  };
  const fly = (dt: number) => {
    act.keys = [VIEW]; clock += dt;
    if (!sunk) {
      const p = F.root.position, k = min(dt, 0.05);
      vel.y -= 9.8 * k; vel.multiplyScalar(1 - 0.05 * k); p.addScaledVector(vel, k);
      F.root.quaternion.premultiply(Q0.setFromAxisAngle(spinAxis, -8.5 * k)); F.update(dt);
      const y = o.water(p.x, p.z) ?? W.surface(p.x, p.z).y;
      if (p.y < y + 0.02 && vel.y < 0) { p.y = y; sunk = 0.001; o.splash(p.x, y, p.z); }
    } else if ((sunk += dt) > 1.9) { leave(false); return; }
    // The eyes go along. Seen from behind, the bottle would come down exactly behind the shoulder, so the view turns a little past it.
    const p = F.root.position, e = P.eyeY, d = hypot(p.x - P.x, p.z - P.z), k = lag(5, dt) * ease(t, 0.12, 0.5);
    P.yaw += turnTo(P.yaw, atan2(P.x - p.x, P.z - p.z) + (g.first ? 0 : 0.10)) * k; P.pitch += (max(-0.3, min(0.10, atan2(p.y - e, max(2, d)))) - P.pitch) * k * 0.7;
    F.root.scale.setScalar(1 + 0.9 * ease(d, 4, 24)); // or nobody could follow it
    g.stage.zoom = -g.settings.fov * (g.first ? 0.40 : 0.30) * ease(t, 0.5, 1.6) * (1 - ease(sunk, 1.3, 1.9)); g.stage.lens();
  };

  const held = () => phase === 'read' || phase === 'note';
  /** Body, bottle and page for this frame. */
  const show = (dt: number) => {
    const V = g.avatar, R = V.root, first = g.first;
    R.visible = true;
    const j = V.joint('neck', neck);
    back += (j[0] * OWN + 0.13 - back) * lag(6, dt);
    R.scale.setScalar(first ? OWN : 1); const b = first ? back : 0;
    R.position.set(P.x + sin(P.yaw) * b, P.y, P.z + cos(P.yaw) * b); R.rotation.set(0, P.yaw + PI / 2, 0);
    swinging = phase === 'ready' ? hold >= 0 : phase === 'swing' || phase === 'fly';
    if (swinging) V.update(dt, 'ride', 0, { motion: { motion: lob, t: max(0, clock + START) } });
    else {
      const down = phase === 'lift' ? sin(PI * min(1, t / LIFT)) ** 1.3 : 0, sides = held() ? 1 : phase === 'stow' ? 1 - ease(t, 0, 0.12) : 0;
      pose = holding(down, phase === 'lift' ? HELP : along(LEFT[phase === 'cork' || phase === 'gift' || phase === 'draw' || phase === 'stow' ? phase : 'ready'], t), sides);
      // The way to the bottle is walked, already on the way down: nobody slides there in a crouch.
      if (phase === 'lift' && t < 0.36 && hypot(stand.x - from.x, stand.z - from.z) > 0.15) { V.update(dt, 'stand', 0); V.adjust((p) => { p.hip[1] -= 0.24 * down; p.lean += 0.5 * down; }); }
      else V.update(dt, 'ride', 0, { pose, look: undefined });
    }
    R.updateMatrixWorld(true);
    if (phase === 'fly') { return; }
    // The bottle goes from the sand into the right hand; its neck points up, or wherever the arm swings it.
    const hand = V.hand(0);
    hand.updateWorldMatrix(true, false);
    A.set(0.012, -0.072, -0.036).applyMatrix4(hand.matrixWorld);
    if (swinging) B.set(0.95, 0.1, 0.15).transformDirection(hand.matrixWorld); else B.set(0.12, 0.98, -0.10).transformDirection(R.matrixWorld);
    Q0.setFromUnitVectors(Yaxis, B);
    const s = phase === 'lift' ? ease(t, 0.46, 0.80) : 1, r = F.root;
    // While the page is held with both hands, the bottle is under the arm.
    const rest = held() ? 1 : phase === 'stow' ? 1 - ease(t, 0, 0.14) : 0;
    if (rest) { B.set(0.22, 1.02, 0.34).applyMatrix4(R.matrixWorld); A.lerp(B, rest); }
    r.position.lerpVectors(lies.p, A, s); r.quaternion.slerpQuaternions(lies.q, Q0, s); F.body.quaternion.slerpQuaternions(lies.b, TURN, s);
    if (s > 0.5) F.free = 1;
    // The cork is in the neck or between the fingers, and in the palm while they have the paper.
    const out = phase === 'cork' ? ease(t, PULLED - 0.03, PULLED + 0.05) : phase === 'draw' || phase === 'gift' ? 1 : phase === 'stow' ? 1 - ease(t, 0.60, IN) : 0, q = V.hand(1);
    q.updateWorldMatrix(true, false); B.set(0.022, -0.100, 0.020).applyMatrix4(q.matrixWorld); F.body.updateWorldMatrix(true, false); F.body.worldToLocal(B);
    F.cork.visible = phase === 'gift' ? t < 0.10 : phase === 'draw' ? !gifted && t < 0.10 : phase === 'stow' ? t > 0.42 : !held();
    F.cork.position.set(B.x * out, (B.y - 0.146) * out, B.z * out); F.cork.rotation.set(0.5 * out, 0, 0.35 * out);
    // Wool comes out thin and long, and remembers what it was.
    if (wool) { const w = ease(t, 0.34, 0.86), z = 1 - w, bounce = 1 + 0.16 * sin(min(1, max(0, (t - 0.8) / 0.5)) * PI * 2) * (1 - ease(t, 0.8, 1.4)); wool.visible = t > 0.26; wool.scale.set((0.10 + 0.90 * w) * bounce, (0.75 + 0.25 * w + 0.5 * sin(w * PI)) / bounce, (0.10 + 0.90 * w) * bounce); wool.position.set(0.024, -0.104, 0.022).applyMatrix4(q.matrixWorld); B.set(0, -1, 0); wool.position.y -= 0.17 * wool.scale.y; wool.rotation.set(0, R.rotation.y - 0.5 + 0.5 * sin(t * 1.9) * w, 0.10 * sin(t * 3.1) * z); B.set(0.022, -0.100, 0.020).applyMatrix4(q.matrixWorld); F.body.worldToLocal(B); }
    // The rolled page goes up with the fingers, and down again with one more in it.
    const k = phase === 'draw' ? ease(t, 0.18, 0.26) : phase === 'stow' ? 1 - ease(t, 0.32, 0.40) : 0;
    F.page.visible = !held(); F.page.position.set(0.004 + (B.x - 0.004) * k * 0.7, -0.012 + max(0, B.y - 0.045) * k, 0.003 + (B.z - 0.003) * k * 0.7); F.page.rotation.z = -0.055 * (1 - k);
    F.update(dt);
    const seen = held() && !first && reader.on;
    if (seen) paper();
    if (sheet) { sheet.visible = seen; if (seen) { B.set(0.38, 1.33, 0).applyMatrix4(R.matrixWorld); sheet.position.copy(B); sheet.quaternion.setFromEuler(new THREE.Euler(-0.5, P.yaw + PI, 0, 'YXZ')); sheet.rotateY(PI); sheet.rotateX(-0.2); } }
  };
  g.act = act;
  document.body.classList.add('posting');
  return act;
}
/** So that the mitten hangs behind it. */
const TURN = new THREE.Quaternion().setFromAxisAngle(Yaxis, -0.35);
