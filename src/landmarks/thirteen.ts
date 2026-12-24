import * as THREE from 'three';
import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import { since, stamp } from '../core/days';
import { sunAt } from '../core/sun';
import { always, type Game } from '../game/game';
import { seen } from '../game/seen';
import { LAT, LON } from '../render/atmosphere';
import type { Room } from '../render/rooms';
import { sitting } from './benches';
import { Ansel, SURPRISED, TAKE, TIP, UP, WIND } from './thirteen/ansel';
import { leaf } from './thirteen/door';
import { Flock, key } from './thirteen/flock';
import { Hang } from './thirteen/hang';
import { Minute } from './thirteen/minute';
import { along, at, BENCHES, DOOR, END, EVERY, GAP, GEESE, HALF, HEADING, ID, LAST, LIFT, line, NEXT, RISE, SIT, spot, STROKES, TEN, THROAT, TOP, TOWER, WAY } from './thirteen/plan';
import { hinge, honk, stroke, throat, tick, wake, wind } from './thirteen/sound';
import { go, stands, stop } from './thirteen/still';

const { min, max, hypot, floor, abs, PI } = Math;
const HOOO = ['Hooooo.', 'Hoooooo.', 'Hooooooo.', 'Hoooo.'];
/** How far one may walk while the world stands, and hours until the clock does it again for somebody who has seen it all. */
const FAR = 250, AGAIN = 0.2;

/** What has happened since the thirteenth stroke. */
type Stage = 'out' | 'met' | 'seek' | 'has' | 'winds' | 'sit' | 'after';

/** For the suites and the film strips: how it stands. */
export const peek = { flock: null as Flock | null, ansel: null as Ansel | null, hang: null as Hang | null, minute: null as Minute | null, clock: -1, count: 0, stage: null as Stage | null };

/** At night the clock by the golf course strikes once too often, and the whole city stands still except the player. */
export function thirteen(g: Game) {
  const P = g.player, W = g.world, hang = new Hang(g), minute = new Minute(g, hang);
  g.quests.add({ id: ID, name: 'Thirteen', secret: true, xp: 300, hint: 'The clock tower counts wrong after dark.', what: 'Heard the clock strike thirteen and helped to wind it.', get steps() { return show ? ['The clock struck thirteen, and everything stopped.', "The winder's key is in the beak of a gull."] : Array(2).fill('The clock struck thirteen and went on. Sit down below the tower after dark, and wait.'); } });
  g.news.add({ id: ID, ad: 'WANTED: tall person, for a minute.', head: 'NIGHT ONE MINUTE LONGER THAN USUAL. NOBODY NOTICES.' });
  g.ambience.onBell = (x, z) => { if (x === TOWER.x && hypot(P.x - x, P.z - z) < 60) g.quests.hint(ID); };

  let flock: Flock | null = null, ansel: Ansel | null = null, mine: THREE.Object3D | null = null;
  /** Seconds since the clock began, -1 while it does not, and how many strokes there have been. `seat`: somebody sits and counts. */
  let clock = -1, count = 0, seat = false, lifted = -1;
  let show: { s: Stage; t: number; said: number; flew: boolean; open: number; shut: boolean; turns: number; near: number; sat: number; told: number } | null = null;
  const root = new THREE.Group(); root.name = 'thirteen';
  /** What falls out of the door, as far as he goes, and what the four lit dials leave on the backs of the geese. */
  const warm: Room = { x: 721.4, z: -3541.6, a: Math.atan2(-0.677, -0.736), hx: 7.6, hz: 2.3, y0: 0, y1: 0, color: 0xffbe78, level: 0, soft: 2.1, keep: 1 };
  const cool: Room = { x: spot(END / 2 + 0.4)[0], z: spot(END / 2 + 0.4)[1], a: HEADING, hx: END / 2 + 2.6, hz: 2.4, y0: 0, y1: 0, color: 0xc4d6ff, level: 0, soft: 2, keep: 1 };
  let dark = false, look = 0, hour = -1, stepped = -1, hushed = 0, push = 0, loose = false, mild = 0;

  g.sites.add({ id: ID, x: 706, z: -3528, r: 210, soft: true, build() {
    flock = new Flock(g); root.add(flock.root); flock.root.visible = false; mine = key(); mine.visible = false; g.stage.scene.add(root);
    return { root: new THREE.Group(), dispose: () => { free(); flock?.dispose(); flock = null; mine = null; root.removeFromParent(); } };
  } });

  const bench = () => { const s = sitting(g); return s && BENCHES.some(([x, z]) => hypot(s.x - x, s.z - z) < 1.2) ? s : null; };
  const has = () => !!show && show.s === 'has';
  /** Everything as it was, whatever has happened. The step in the journal stays. */
  const free = () => {
    clock = -1; count = 0;
    if (show) {
      g.ambience.hush = minute.left > 0 ? 1 : 0;
      const done = show.s === 'after'; show = null;
      drop(); ansel?.dispose(); ansel = null; leaf.set(0); light(0); if (g.settled) hang.end(); else hang.dispose(); if (minute.left <= 0 && stands(g)) go(g);
      if (done) finish(); else if (flock) { flock.settle(); flock.root.visible = false; }
    }
  };
  const drop = () => { if (mine?.parent) { g.avatar.hold(null); mine.removeFromParent(); mine.visible = false; } };
  const finish = () => { if (!g.quests.has(ID)) g.quests.complete(ID); };
  let lit = false;
  const light = (k: number) => {
    const on = k > 0.01; if (on !== lit) { lit = on; if (on) { const y = W.surface(...at(1.5, 0)).y; warm.y0 = y - 1.4; warm.y1 = y + 4.2; cool.y0 = flock!.base + 1.75; cool.y1 = flock!.base + 14; g.rooms.add(warm, cool); } else g.rooms.remove(warm, cool); }
    warm.level = 0.5 * k; cool.level = 0.34 * min(1, 2 * k);
  };

  // ------------------------------------------------------------- the strokes --
  const begin = (sits: boolean) => { if (!flock) return; clock = 0; count = 0; lifted = -1; seat = sits; if (flock.part !== 'lawn') flock.settle(); throat(); };
  const strike = (dt: number) => {
    const F = flock!; clock += dt; audio.own();
    if (seat ? !bench() : !g.garage.walking || hypot(P.x - TOWER.x, P.z - TOWER.z) > 130 || !!g.act) { if (LAST - clock < 7) F.go('off'); clock = -1; return; } // whoever has taken off already does not come down again
    // Behind the player's back somebody has had enough of the noise.
    const lifts = floor((clock - (LAST - 6.2)) / 0.45); if (lifts >= 0 && lifts < 12 && lifts !== lifted) { lifted = lifts; const b = F.all[GEESE - 1 - lifts], L = audio.near(b.x, b.z, 95), dx = b.x - P.x, dz = b.z - P.z, d = hypot(dx, dz) || 1; audio.pan = max(-0.8, min(0.8, (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d)); if (lifts % 3 !== 2) audio.play('honk', 0.28 * L); for (let i = 0; i < 6; i++) audio.hiss(700 + 90 * (i % 3), 0.9, 0.09 * L, 0.05, i * 0.1, 0.006); audio.pan = 0; }
    while (count < STROKES && clock >= THROAT + count * EVERY) { count++; stroke(count === STROKES); if (count === STROKES) { still(); return; } }
  };
  const still = () => {
    clock = -1;
    if (!stop(g)) { flock?.go('off'); return; }
    flock!.go('still'); hang.begin(); stamp(g.store, 'thirteen:struck'); g.quests.step(ID, 1);
    ansel = new Ansel(g, key()); ansel.he.hidden = true; root.add(ansel.people.root); stepped = -1; push = 0; loose = false;
    show = { s: 'out', t: 0, said: 0, flew: false, open: 0, shut: false, turns: 0, near: 0, sat: 0, told: -99 };
  };

  // -------------------------------------------------------------- the winder --
  const OUTSIDE: [number, number][] = [at(1.25, -0.5), [721.4, -3541.6], [716.9, -3537.3]], BACK: [number, number][] = [[721.4, -3541.6], at(1.5, 1.2), at(0.72, 1.20)], IN: [number, number][] = [at(1.25, 0.3), at(0.62, -0.5)];
  const play = (dt: number) => {
    const q = show!, A = ansel!, d = hypot(P.x - A.x, P.z - A.z); q.t += dt; audio.own(); if (q.s !== 'after') g.ambience.hush = 1;
    const next = (s: Stage) => { q.s = s; q.t = 0; q.said = 0; }, say = (n: number, t: number, l: string, also?: () => void) => { if (q.said === n && q.t >= t) { q.said++; also?.(); q.t = 0; q.told = 0; A.say(l); } };
    // The door
    const wants = q.shut ? 0 : q.s === 'out' && q.t < 2.2 ? 0 : 1;
    if (wants !== q.open) { if (q.open === 0 || q.open === 1) hinge(DOOR.x, DOOR.z, !wants); q.open = max(0, min(1, q.open + (wants ? dt / 1.3 : -dt / 1.1))); const e = q.open * q.open * (3 - 2 * q.open); leaf.set(e); light(e); }
    q.told += dt;
    switch (q.s) {
      case 'out':
        if (q.open > 0.75 && A.he.hidden) { A.he.hidden = false; A.walk(OUTSIDE); }
        glance(dt, DOOR.x - 4, DOOR.z + 3.6, q.t > 1.9 && q.t < 5);
        // He sees somebody who moves, wherever on his way that is.
        if (!A.he.hidden && d < 13 && (!A.busy || d < 9) && q.t > 4) { A.walk([]); A.look(P); next('met'); }
        if (!A.he.hidden && !A.busy) A.drip(dt);
        break;
      case 'met':
        say(0, 0.5, 'Oh. You heard that one. Nobody is supposed to hear that one.', () => A.do(SURPRISED));
        say(1, 5.0, 'You cannot wind a clock that is running. So once a night I stop it. And the rest, to be on the safe side.');
        if (q.said === 2 && q.t >= 6.9) { q.said++; q.t = 0; A.look(spotKey()); }
        say(3, 0.7, 'My key is up there.', () => { A.do(UP); g.quests.step(ID, 2); });
        if (q.said === 4 && q.t > 4.2) { A.look(P); next('seek'); }
        break;
      case 'seek':
        A.drip(dt); if (d > 6) q.near = 0; else q.near += dt;
        if (q.near > 14 && q.told > 26) { q.told = 0; A.look(spotKey()); A.do(UP); A.say(q.said++ % 2 ? 'My key is up there.' : 'The geese will not mind. They do not know yet.'); } else if (q.told > 4.3) A.look(P);
        break;
      case 'has': A.look(P); break;
      case 'winds':
        if (q.turns === 0 && q.t > 1.9 && q.said === 0) { q.said = 1; if (q.flew) A.say('I had a system.'); }
        if (q.said === 1 && q.t > (q.flew ? 4.4 : 2.4)) { q.said = 2; A.look(null); A.walk(BACK, () => { q.said = 3; q.t = 0; A.look({ x: DOOR.x + DOOR.out[1] * 1.33 - DOOR.out[0] * 2, z: DOOR.z - DOOR.out[0] * 1.33 - DOOR.out[1] * 2 }); }); }
        if (q.said === 3 && q.t > 1.1) { q.said = 4; q.t = 0; A.do(WIND); shaft(true); }
        if (q.said === 4) { const n = floor(q.t / WIND.length); if (n >= q.turns && q.turns < 8) wind(A.x, A.z, q.turns++); turnKey(q.t); if (q.t > 8 * WIND.length - 0.18) { q.said = 5; q.t = 0; A.do(null); shaft(false); A.look(P); } }
        if (q.said === 5 && q.t > 1.0) { A.say(seat ? 'Go and sit where you sat. People get confused otherwise.' : 'Now go and sit down. People get confused otherwise.'); A.walk(IN, () => A.look(P)); next('sit'); }
        break;
      case 'sit': {
        const b = bench(); q.sat = b && b.seconds > 1.3 ? q.sat + dt : 0;
        if (d < 9 && q.told > 30 && !A.busy) { q.told = 0; A.say('On the bench. It is only for a moment.'); }
        if (q.sat > 0.5 && !A.busy) { tick(1); next('after'); q.sat = 0; if (stands(g)) go(g); wake(); hang.end(); g.ambience.hush = 0; flock!.go('look'); }
        break;
      }
      case 'after':
        glance(dt, 720, -3540, q.t < 3 && q.t > 0.4);
        if (q.said === 0 && q.t > 3.35) { q.said = 1; flock?.snap(flock.gull.x, flock.gull.z); }
        if (q.said === 1 && q.t > 4.4) { q.said = 2; g.hud.line('Geese', 'Honk?'); for (let i = 0; i < 5; i++) { const b = flock?.all[(i * 5) % GEESE]; if (b) late.push([0.13 * i, () => audio.play('honk', 0.3 * audio.near(b.x, b.z, 90))]); } }
        if (q.said === 2 && q.t > 8.2) { q.said = 3; A.do(TIP); }
        if (q.said === 3 && q.t > 9.7) { q.said = 4; A.say('That was a minute. You may have one of your own.'); }
        if (q.said === 4 && q.t > 13) { q.said = 5; A.walk([at(0.05, -0.5)], () => { A.he.hidden = true; }); q.shut = true; }
        if (q.said === 5 && q.t > 15.6) { stamp(g.store, 'thirteen:struck'); finish(); show = null; drop(); A.dispose(); ansel = null; leaf.set(0); light(0); }
        break;
    }
  };
  /** Whoever sits there and does not look anywhere in particular looks where something happens. */
  const glance = (dt: number, x: number, z: number, now: boolean) => {
    if (abs(P.yaw - yaw) > 1e-4) calm = 0; else calm += dt; yaw = P.yaw;
    if (!now || calm < 1.2 || !bench()) return; const d = Math.atan2(P.x - x, P.z - z) - P.yaw, w = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += max(-0.9 * dt, min(0.9 * dt, w * (1 - Math.exp(-2.4 * dt)))); yaw = P.yaw;
  };
  let calm = 9, yaw = 0;
  const late: [number, () => void][] = [];
  const spotKey = () => { const [x, z] = spot(END + 0.3); return { x, z }; };
  // The key: in the beak, in the player's hand, in his, in the shaft.
  const take = (flew: boolean) => { if (!show || !flock) return; flock.take(); show.flew = flew; show.s = 'has'; show.t = 0; if (mine && !flew) { mine.visible = true; mine.position.set(0, -0.075, 0); mine.rotation.set(0, 0, 0); g.avatar.hold(mine); } audio.tone(2349, 0.05, 0.7, 'sine', 0, 0.002); audio.tone(3951, 0.02, 0.4, 'sine', 0.01, 0.002); };
  const give = () => { if (!show || !ansel) return; drop(); show.s = 'winds'; show.t = 0; show.said = 0; show.turns = 0; ansel.look(P); ansel.do(TAKE); late.push([0.6, () => ansel?.carry(true)]); };
  const shaft = (on: boolean) => { if (!ansel) return; ansel.shaft(on, root); };
  const turnKey = (t: number) => { ansel?.turn(t); };

  // --------------------------------------------------- the way over the backs --
  const height = (s: number) => flock!.base + LIFT + RISE * (s + NEXT / 2 - (s > along(TEN) - NEXT / 2 - 0.01 ? GAP : 0)) / NEXT;
  const EDGE = along(TEN - 1) + NEXT / 2;
  /** Holds whoever walks there on the backs, unless they really want to get off. */
  const rails = (dt: number) => {
    if (!flock || flock.part !== 'still' || !g.garage.walking) { stepped = -1; return; }
    const [s, o] = line(P.x, P.z), gap = s > EDGE && s < along(TEN) - NEXT / 2, over = s > -NEXT / 2 && s < END + 0.1 && abs(o) < HALF + 0.1 && !gap, on = over && P.grounded && abs(P.y - height(s)) < 0.4 && P.y > W.surface(P.x, P.z).y + 0.22;
    if (!on) { if (P.grounded) { stepped = -1; loose = false; } mild = max(0, mild - dt); return; }
    const v = P.vx * WAY[0] + P.vz * WAY[1], w = -P.vx * WAY[1] + P.vz * WAY[0], fast = hypot(v, w), most = 0.2, side = abs(o) > most && w * o > 0 && abs(w) > 1.2 && abs(w) > 0.62 * fast;
    push = side ? push + dt : max(0, push - 2 * dt); if (push > 0.4) loose = true;
    let S = s, O = o; if (!loose && abs(o) > most) O = most * Math.sign(o);
    // At the last back, and before the jump, walking on is no reason to fall.
    if (!loose && s > TOP) S = TOP;
    if (!loose && s > EDGE - 0.1 && s < EDGE + 0.05 && v > 0) { mild += dt; if (mild < 0.9) S = EDGE - 0.1; } else mild = max(0, mild - dt);
    if (S !== s || O !== o) [P.x, P.z] = spot(S, O);
    const i = s > EDGE ? TEN + floor((s - along(TEN) + NEXT / 2) / NEXT) : floor((s + NEXT / 2) / NEXT);
    if (i !== stepped && i >= 0 && i < GEESE) { stepped = i; flock.tread(i); hushed++; honk(i); if (hushed % 4 === 1) g.hud.line('Goose', HOOO[floor(hushed / 4) % HOOO.length]); }
  };

  // ------------------------------------------------------------- every picture --
  const every = (dt: number) => {
    if (!(dt > 0)) return;
    step(dt); peek.flock = flock; peek.ansel = ansel; peek.hang = hang; peek.minute = minute; peek.clock = clock; peek.count = count; peek.stage = show?.s ?? null;
  };
  const step = (dt: number) => {
    for (let i = 0; i < late.length; i++) if ((late[i][0] -= dt) <= 0) late.splice(i--, 1)[0][1]();
    minute.update(dt); hang.update(dt);
    if (!g.settled && !hang.on) hang.dispose();
    if (!flock) return;
    if (!g.settled) { if (show || clock >= 0) free(); return; }
    const away = hypot(P.x - 706, P.z + 3528);
    if ((look -= dt) <= 0) {
      look = 0.5; const T = g.stage.conditions.time; dark = sunAt(T, LAT, LON).elevation * 180 / PI < -6;
      const h = chicagoHour(g.truth.time), was = hour; hour = h;
      if (dark && was > 23.5 && h < 0.1 && clock < 0 && !show && minute.left <= 0 && !g.act && g.garage.walking && hypot(P.x - TOWER.x, P.z - TOWER.z) < 100) begin(false);
      if (!show && clock < 0) {
        // They are there after dark, and come and go while nobody looks.
        const [x, z] = spot(-10), y = flock.base; const show_ = dark && (flock.part === 'lawn' || (flock.part === 'gone' && since(g.store, 'thirteen:struck') > AGAIN));
        if (flock.part === 'lawn' ? flock.root.visible !== show_ : show_) if (away > 90 || !seen(g, x, y + 0.5, z, 7)) { if (show_ && flock.part === 'gone') flock.settle(); flock.root.visible = show_; }
      }
    }
    const b = bench();
    if (b && !dark && b.seconds > 2) g.quests.hint(ID);
    if (b && dark && b.seconds > SIT && clock < 0 && !show && minute.left <= 0 && !g.asks && (!g.quests.has(ID) || since(g.store, 'thirteen:struck') > AGAIN)) begin(true);
    if (clock >= 0) strike(dt);
    if (show) {
      if (show.s !== 'after' && (!stands(g) || away > FAR || g.races.on || (g.act && g.act.title !== 'Bench'))) { free(); return; }
      rails(dt); play(dt);
    }
    if (show && ansel) {
      ansel.update(dt); const A = ansel, d = hypot(P.x - A.x, P.z - A.z);
      if ((show.s === 'met' || show.s === 'seek' || show.s === 'out') && flock.held) {
        const [x, z] = spot(TOP + 0.1), y = flock.gull.y1 + 0.2, l = hypot(P.x - x, P.z - z), up = abs(P.y + 1.66 - y);
        if (g.garage.walking && !g.garage.riding && l < 1.1 && up < 0.9) { if (!g.act) g.prompts.offer({ label: 'Take the key', dist: l * 0.5, act: () => take(false) }); } else if (g.garage.riding && l < 3.4 && abs(P.y + 1 - y) < 3) take(true);
      }
      if (has() && d < 2.3 && !g.act && abs(P.y - A.he.y) < 1.2 && g.garage.walking) g.prompts.offer({ label: 'Give back the key', dist: d * 0.4, act: give });
    }
    if (flock && (flock.root.visible || show || clock >= 0)) { const live = !stands(g) || minute.left <= 0; if (live) flock.update(dt, clock >= 0 ? LAST - clock : Infinity, clock > 0.6); }
  };
  g.each.push(always(every));
}
