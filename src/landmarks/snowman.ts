import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Game } from '../game/game';
import type { Vehicle } from '../game/vehicles';
import { lambert } from '../render/materials';
import { button, el } from '../ui/dom';
import { C } from '../world/classes';
import { aboard, across, fits, onto } from './snowman/along';
import { Body, dented, towel } from './snowman/body';
import { card, paintCard } from './snowman/cards';
import { around, Crumbs, FAR, plain, shore, shows, type Spot, stands } from './snowman/follow';
import { read } from './snowman/read';
import type { Trip } from './trains/ride';
import type { Crowd } from './trains/crowd';
import type { Fleet } from './trains/fleet';

const { sin, atan2, hypot, min, max, abs, exp, PI, random } = Math;
/** Two lawns beside one path each. At whichever end somebody first walks past, there is a snowman, and a little later there is one at the other end. */
const PAIRS: [[number, number], [number, number]][] = [
  [[1265, 117], [1239, 31]], [[399, -128], [447, -198]], [[828, -2669], [866, -2600]], [[1115, -1708], [1122, -1798]], [[2035, 1105], [2069, 1023]], [[-2579, 654], [-2667, 663]], [[-2884, -159], [-2888, -247]],
];
/** What it is up to. Kept in the save. */
const HERE = 0, THERE = 1, COMES = 2, ALONG = 3, BEACH = 4, TOWEL = 5;
/** Only where nobody lies on a towel in summer either: the middle of the beach would leave one standing there. */
const SEA = 'It would like to see North Avenue Beach, the quiet end of it, by the water.';
/** How far behind it stays, in metres: at the first look, at the second, at the third with something in its hands, and after that. */
const POLITE = [12, 9.6, 3.1, 7.5];
interface Rails { ride: { trip: Trip | null }; crowd: Crowd; fleet: Fleet }

/** Wish you were here. A snowman that would like to see the beach. It never moves while one can see it, and it never does anything else either. */
export function snowman(g: Game) {
  const W = g.world, P = g.player, n = () => g.store.data.counts, num = (k: string) => { const v = n()[`snowman:${k}`]; return Number.isFinite(v) ? v : 0; }, put = (k: string, v: number) => { n()[`snowman:${k}`] = v; g.store.touch(); };
  const quest = { id: 'snowman', name: 'Wish you were here', secret: true, xp: 200, get hint() { return num('stage') >= ALONG ? SEA : 'That was not there before.'; }, what: 'Took somebody to the beach.', steps: [SEA] };
  g.quests.add(quest); dented();
  g.news.add({ id: 'snowman', ad: 'SNOWMAN seeks ride to lake.', head: 'SWIMSUIT SEASON OPENS EARLY FOR ONE.' });
  g.pages.add({ id: 'snowcards', title: 'From somebody with a dented hat', into: 'quests', when: () => num('card') > 0, count: () => (num('card') > 1 ? 'Two postcards' : 'One postcard'), build: () => {
    const box = el('div', 'letters');
    for (let k = 1; k <= min(2, num('card')); k++) for (const back of [false, true]) { const e = paintCard(k as 1 | 2, back, 0.4), b = button('', () => { const o = el('div', 'letterover', paintCard(k as 1 | 2, back, 1)); (o.firstChild as HTMLCanvasElement).style.width = 'min(94vw, 720px, 126vh)'; o.addEventListener('click', () => o.remove()); document.body.append(o); }, 'letter'); b.append(e, el('span', '', back ? 'The back' : k === 1 ? 'North Avenue Beach' : 'The lake')); box.append(b); }
    return box;
  } });

  // -------------------------------------------------------- the snowman itself --
  let body: Body | null = null, twin: Body | null = null, trail: Trail | null = null, sheet: THREE.Object3D | null = null, sheetAs = '';
  const make = () => { const b = new Body(card(1)); b.root.matrixAutoUpdate = false; b.root.visible = false; g.stage.scene.add(b.root); return b; };
  /** Where it is, and where the second one is as long as there are two. */
  let here: (Spot & { yaw: number; k: number }) | null = null, there: (Spot & { yaw: number }) | null = null, pair = -1;
  /** What it sits on, if not on its own snow: a vehicle, or a seat of the L. */
  let on: Vehicle | null = null, seat = -1, trip: Trip | null = null, sat = -2;
  const crumbs = new Crumbs(), M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), K = new THREE.Vector3();
  const set = (b: Body, s: Spot, yaw: number, k = 1) => { b.root.matrix.compose(V.set(s.x, s.y, s.z), Qt.setFromAxisAngle(UP, yaw + PI / 2), K.setScalar(k)); b.root.matrixWorldNeedsUpdate = true; b.root.visible = true; };
  const facing = (s: Spot) => atan2(s.x - P.x, s.z - P.z);
  const stage = () => num('stage');
  /** It is somewhere else now. Nobody saw how. */
  const goes = (s: Spot, o: { yaw?: number; k?: number; as?: 'stand' | 'card'; trail?: boolean } = {}) => {
    const was = here; body ??= make(); perch = null; here = { ...s, yaw: o.yaw ?? facing(s), k: o.k ?? 1 }; on = null; seat = -1;
    body.look(o.as ?? 'stand'); set(body, here, here.yaw, here.k); fresh = true; stood = 0; put('x', here.x); put('z', here.z);
    if (o.trail !== false && was) { trail ??= new Trail(g); trail.lay(was, here); } else trail?.hide();
  };
  const hide = () => { here = null; on = perch = null; seat = -1; if (body) body.root.visible = false; trail?.hide(); };

  let look = 0, unseen = 9, fresh = false, stood = 0, tick = 0, lost = 0, search = 0, moved = 0, last = [0, 0], shuffle = 0, going = 0, gazed = 0, passing = -1, still = 0, said = 0, done = 0, melt = 0;
  const hello = (first: boolean) => { g.hud.line('', first ? 'It says nothing. It is a snowman.' : 'It says nothing. It looks familiar.', 3.4); audio.play('step-snow', 0.25); };
  /** The noise it makes: something heavy and round, pushed through snow in short goes. */
  const krrsh = (level: number) => { const L = level * (0.85 + random() * 0.3); audio.hiss(520 + random() * 120, 0.7, 0.42 * L, 0.24, 0, 0.09, 'bandpass', 900); audio.hiss(1500 + random() * 300, 1.1, 0.17 * L, 0.22, 0.03, 0.10, 'bandpass', 2300); audio.hiss(170, 0.8, 0.3 * L, 0.10, 0.24, 0.02, 'lowpass'); };

  const snowy = () => g.stage.conditions.snowCover > 0.35;
  /** On foot in the open and nothing else going on. In shows, games and races it stays outside and waits. */
  const free = () => !g.act && !g.races.on && g.garage.walking && !P.swimming && !(g.inside && g.inside.keep < 0.9) && W.isReady(P.x, P.z, 24);

  // ------------------------------------------------------------------- before --
  /** Two ends of a path. */
  const first = (dt: number) => {
    let best = -1, near = 150; PAIRS.forEach((p, i) => { const d = min(...p.map(([x, z]) => hypot(x - P.x, z - P.z))); if (d < near) { near = d; best = i; } });
    if (best < 0) { if (here && !shows(g, here)) hide(); return; }
    if (stage() === HERE) {
      if (pair !== best || !here) {
        if (here && shows(g, here)) return;
        const e = PAIRS[best].map(([x, z]) => hypot(x - P.x, z - P.z)), i = e[0] <= e[1] ? 0 : 1, [x, z] = PAIRS[best][i], s = lawn(x, z); if (!s || (cut <= 0 && shows(g, s))) return;
        goes(s, { yaw: toward(x, z, best), trail: false }); pair = best; end = i;
      }
      if (here && plain(g, here, 15)) { if ((look += dt) > 0.6) meet(); } else look = 0;
      return;
    }
    // Two of them now, for as long as nobody can have a look at both. The first one goes once it is out of sight.
    if (pair < 0) { pair = min(PAIRS.length - 1, num('pair')); end = num('end') ? 1 : 0; }
    if (!there && pair === best) { const [x, z] = PAIRS[pair][1 - end], s = lawn(x, z); if (s && (cut > 0 || !shows(g, s))) { there = { ...s, yaw: toward(x, z, pair) }; twin ??= make(); twin.look('stand'); set(twin, there, there.yaw); } }
    if (here && hypot(here.x - P.x, here.z - P.z) > 18 && !shows(g, here)) hide();
    if (there && plain(g, there, 24)) { if ((look += dt) > 0.5) familiar(); } else look = 0;
    const [ax, az] = PAIRS[pair][end], [bx, bz] = PAIRS[pair][1 - end];
    if (hypot(ax - P.x, az - P.z) > 105 && hypot(bx - P.x, bz - P.z) > 60) familiar(); // they went another way. So does it
  };
  let end = 0;
  /** Just after a jump there is no picture of before: whatever is there has always been there. */
  let cut = 1;
  const lawn = (x: number, z: number): Spot | null => { if (!W.isReady(x, z, 12)) return null; for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) { const y0 = W.floor(x + a, z + b, 1e3).y, y = stands(g, x + a, z + b, y0); if (y !== null) return { x: x + a, y, z: z + b }; } return null; };
  /** It looks along the path, to where its own other end is, and a little to the side. */
  const toward = (x: number, z: number, i: number) => { const o = PAIRS[i].find(([a, b]) => a !== x || b !== z)!; return atan2(x - o[0], z - o[1]) + 0.45; };
  const meet = () => { put('stage', THERE); put('pair', pair); put('end', end); look = 0; };
  const familiar = () => {
    if (there && twin) { const b = body; body = twin; twin = b; here = { ...there, k: 1 }; there = null; if (twin) twin.root.visible = false; put('x', here.x); put('z', here.z); }
    put('stage', COMES); put('looks', 0); g.quests.hint('snowman'); look = 0; fresh = false; unseen = 0; moved = 0; trail?.hide();
  };

  // ------------------------------------------------------------------ behind one --
  const polite = () => { const s = stage(); if (s >= ALONG) return POLITE[3]; const l = min(2, num('looks')); return l === 2 && !g.first ? 5.4 : POLITE[l]; }; // the lens stands behind the player too
  const follow = (dt: number, visible: boolean) => {
    const card = stage() === COMES && num('looks') >= 2;
    // Somebody turned round and saw it.
    if (here && plain(g, here, 26)) look += dt; else look = 0;
    if (visible) { stood += dt; if (fresh && look > 0.35 && unseen > 0) { fresh = false; moved = 0; if (stage() === COMES && num('looks') < 2) put('looks', num('looks') + 1); } } else if (!visible) unseen = dt;
    if (visible || (tick -= dt) > 0) return; tick = 0.16;
    if (!free() || !P.grounded) return;
    if (here && !fresh && moved < 7) return; // after a look one has to go on a little first
    const d = polite(), away = here ? hypot(here.x - P.x, here.z - P.z) : 1e9;
    if (away < d * 1.12) return;
    const s = crumbs.behind(g, d); if (!s) return;
    if (away < 1e8 && hypot(s.x - P.x, s.z - P.z) > away - 0.7) return;
    goes(s, { as: card ? 'card' : 'stand', k: here?.k ?? 1, trail: away < 60 });
  };
  /** After a jump, a ride it could not come along on, or a week: ten seconds, and it is there, a little melted. */
  const rejoin = (dt: number) => {
    const far = !here || hypot(here.x - P.x, here.z - P.z) > 70;
    if (!far || !free() || !P.grounded) { lost = 0; return; }
    if ((lost += dt) < 10) return;
    if ((search -= dt) > 0) return; search = 0.4;
    const s = crumbs.behind(g, 13, 24) ?? around(g, 12, 24); if (!s) return;
    lost = 0; goes(s, { k: 0.93, trail: false, as: stage() === COMES && num('looks') >= 2 ? 'card' : 'stand' });
  };
  /** One hears it as long as one walks and half a second longer. */
  const hear = (dt: number) => {
    const v = hypot(P.vx, P.vz), close = here && !on && seat < 0 && hypot(here.x - P.x, here.z - P.z) < 24;
    going = v > 0.8 && close && free() ? 0.5 : going - dt;
    if (going <= 0 || !close) { shuffle = 0.3; return; }
    if ((shuffle -= dt) <= 0) { shuffle = 0.60 + random() * 0.08; krrsh(stage() >= ALONG ? 0.42 : 0.55); }
  };

  // ------------------------------------------------------------- rides and the L --
  /** What it sat on was put away: it stands where that was. */
  const down = () => { perch = null; const e = body!.root.matrix.elements, x = e[12], z = e[14], y = stands(g, x, z, W.floor(x, z, e[13] + 0.6).y); if (y !== null) goes({ x, y, z }, { trail: false }); else hide(); };
  /** The parked vehicle it still sits on, although it would get off as soon as nobody looks. */
  let perch: Vehicle | null = null;
  /** Whoever watches their own back all the way gives it no chance to get on. Then it stands beside the road, far ahead, and one goes past it. */
  let rode = 0;
  const wait = () => {
    const v = hypot(P.vx, P.vz); if (v < 3 || rode < 150) return false;
    const ux = P.vx / v, uz = P.vz / v; for (const f of [72, 80, 90]) for (const o of [4, -4, 6, -6, 8, -8, 11, -11]) { const x = P.x + ux * f - uz * o, z = P.z + uz * f + ux * o; if (!W.isReady(x, z, 8)) continue; const y = stands(g, x, z, W.surface(x, z).y); if (y === null) continue; rode = 0; goes({ x, y, z }, { trail: false }); return true; }
    return false;
  };
  const ride = () => {
    if (g.races.on) { if (on) hide(); return true; }
    const G = g.garage, v = G.current, T = (g as unknown as { trains?: Rails }).trains, t = T?.ride.trip ?? null;
    if (on) {
      if (on !== v || on.leaving) { on = null; down(); return false; }
      const e = onto(on, body!.root.matrix).elements; body!.root.matrixWorldNeedsUpdate = true; here = { x: e[12], y: e[13], z: e[14], yaw: 0, k: 1 };
      if (!G.riding && free() && moved > 6) return false; // parked: it gets off when nobody looks
      return true;
    }
    if (v && G.riding && !G.walking && !g.act && fits(v)) {
      // On something that has just come out of nothing it may sit from the beginning. Otherwise it gets on while nobody looks.
      if (here && shows(g, here)) return true;
      if (v.age > 0.4 && wait()) return true;
      if (v.age > 0.4) { const e = onto(v, M).elements; if (shows(g, { x: e[12], y: e[13] - 0.2, z: e[14] })) return true; }
      on = v; rode = 0; perch = null; seat = -1; body ??= make(); body.look('ride', { carrot: v.def.id !== 'goat' }); body.root.visible = true; onto(v, body.root.matrix); body.root.matrixWorldNeedsUpdate = true; trail?.hide(); return true;
    }
    if (t && T) {
      if (trip !== t) { trip = t; sat = -2; seat = -1; }
      if (t.seat !== sat) { // the view jumps to the seat, and there it is, across the aisle
        const down = t.seat >= 0 && !(t as { deck?: unknown }).deck /* the open car has other seats */; sat = t.seat;
        if (down && seat < 0) { const j = across(t.seat); T.crowd.vacate(t.tr, t.car, j); if (j % 16 < 10) T.crowd.vacate(t.tr, t.car, j ^ 1); seat = j; body ??= make(); body.look('ride', { ticket: true }); body.root.visible = true; trail?.hide(); }
      }
      if (seat >= 0) { const e = aboard(t, seat, T.fleet.clock, body!.root.matrix).elements; body!.root.matrixWorldNeedsUpdate = true; here = { x: e[12], y: e[13], z: e[14], yaw: 0, k: 1 }; } else if (here && !shows(g, here)) hide();
      return true;
    }
    if (trip) { trip = null; if (seat >= 0) hide(); crumbs.clear(); lost = 0; }
    return false;
  };

  // ------------------------------------------------------------------- the beach --
  /** On the sand at the quiet end, close to the water. */
  const quiet = () => { if (P.z < 215 || P.z > 520 || W.classAt(P.x, P.z) !== C.SAND) return false; for (let x = P.x; x < P.x + 26; x += 1) if (W.surface(x, P.z).water) return true; return false; };
  const beach = (dt: number, visible: boolean) => {
    if (passing >= 0) { // the noise comes from behind, goes past, and stops ahead
      const was = passing; passing += dt; const step = 0.42; still = min(0.6, still + dt * 0.5); g.ambience.hush = max(still, g.ambience.hush);
      if (Math.floor(was / step) !== Math.floor(passing / step) && passing < 3.4) krrsh(0.25 + 0.85 * exp(-(((passing - 1.6) / 0.8) ** 2)));
      if (passing > 3.8 && (tick -= dt) <= 0) { tick = 0.12; const s = !here || !shows(g, here) ? shore(g, true) : null; if (s && (!here || !shows(g, here))) { goes(s, { yaw: s.yaw, trail: true }); passing = -1; gazed = 0; unseen = 0; } }
      return;
    }
    if (!here) { if (free()) { passing = 0; } return; }
    if (here && hypot(here.x - P.x, here.z - P.z) > 60 && !visible) { put('stage', ALONG); return; } // they went on. It comes along
    if (visible && plain(g, here, 40)) { gazed += dt; unseen = 0; } else if (!visible) { unseen += dt; if (gazed > 1.3 && unseen > 0.9) lies(); }
  };
  const lies = () => { const s = here!; put('stage', TOWEL); put('yaw', Math.round(s.yaw * 1000)); body!.look('lie'); spread(); set(body!, here!, here!.yaw); look = 0; done = 0; trail?.hide(); };
  /** The towel, and whoever lies on it, or what is left when the snow is gone. */
  const spread = () => {
    const as = snowy() ? 'snow' : 'spring', yaw = num('yaw') / 1000; if (!here || sheetAs === as) return;
    if (sheet) { sheet.removeFromParent(); (sheet as THREE.Mesh).geometry.dispose(); } sheetAs = as;
    sheet = towel({ shades: as === 'spring', carrot: as === 'spring' }); sheet.position.set(here.x, here.y, here.z); sheet.rotation.y = yaw + PI / 2; if (as === 'spring') { const c = card(2); c.position.set(0.42, 0.055, -0.14); c.rotation.set(0.5, 0, PI / 2 - 0.03, 'YXZ'); sheet.add(c); } g.stage.scene.add(sheet);
  };
  const holiday = (dt: number, visible: boolean) => {
    if (!here) { const x = num('x'), z = num('z'); if (hypot(x - P.x, z - P.z) > 130 || !W.isReady(x, z, 16)) return; const y = W.floor(x, z, 1e3).y + W.snow(x, z) * 0.75; here = { x, y, z, yaw: num('yaw') / 1000, k: 1 }; body ??= make(); body.look('lie'); set(body, here, here.yaw); sheetAs = ''; }
    const d = hypot(here.x - P.x, here.z - P.z); if (d > 170) { hide(); if (sheet) { sheet.removeFromParent(); sheetAs = ''; } return; }
    if ((sheetAs === 'snow') !== snowy() && !visible || !sheetAs) { sheetAs = ''; spread(); } body!.root.visible = sheetAs === 'snow';
    if (!g.quests.has('snowman')) { if (visible && plain(g, here, 40)) done += dt; if (done > 2.4) g.quests.complete('snowman'); }
    if (sheetAs === 'spring' && d < 2 && !g.act && g.garage.walking) g.prompts.offer({ label: 'Read the postcard', dist: d, act: () => read(g, 2, () => { put('card', 2); }) });
  };

  // ----------------------------------------------------------------- every frame --
  /** Thaw: smaller, then it sits down and waits for the next snow. */
  const thaw = (visible: boolean, dt: number) => {
    if (!here || on || seat >= 0) { if (!on && seat < 0) return; if (!visible) { on = null; seat = -1; hide(); } return; }
    if (visible) return; melt += dt;
    if (melt > 1 && here.k > 0.72) { here.k -= 0.12; melt = 0; set(body!, here, here.yaw, here.k); } else if (melt > 1 && !heap) { heap = true; body!.look('heap'); const y = stands(g, here.x, here.z, here.y); if (y !== null) here.y = y; set(body!, here, here.yaw); trail?.hide(); }
  };
  let heap = false;
  const back = () => { const x = num('x'), z = num('z'); if (!x || here || hypot(x - P.x, z - P.z) > 60 || !W.isReady(x, z, 16)) return; const s = lawn(x, z); if (!s || shows(g, s)) return; const snow = snowy(); body ??= make(); here = { ...s, yaw: facing(s), k: snow ? 1 : 0.7 }; body.look(snow ? 'stand' : 'heap'); heap = !snow; set(body, here, here.yaw); fresh = true; };

  g.each.push((dt) => {
    if (!(dt > 0) || !g.settled || !g.input.active) return;
    const s = stage(), snow = snowy(), d = hypot(P.x - last[0], P.z - last[1]); last = [P.x, P.z];
    cut -= dt; if (d > 25) { cut = 0.7; crumbs.clear(); if (here && !on && s >= COMES && s < TOWEL && hypot(here.x - P.x, here.z - P.z) > FAR) hide(); passing = -1; } else if (d < 3) moved += d; if (d < 25) rode += d;
    if (free() && P.grounded) crumbs.add(P.x, P.y, P.z);
    if (still > 0 && s !== BEACH) { still = max(0, still - dt); g.ambience.hush = still; }
    if (s === HERE && !snow) { if (here && !shows(g, here)) hide(); return; }
    const visible = !!here && !!body?.root.visible && shows(g, here);
    if (passing < 0 && still > 0) { still = max(0, still - dt * 0.4); g.ambience.hush = still; }
    // Gone from the beach in the middle of it: another time.
    if (s === BEACH && !(here && passing < 0) && (P.x < 1780 || P.z < 180 || P.z > 560 || g.act)) { passing = -1; put('stage', ALONG); return; }
    // Nobody walks through it.
    if (here && !on && !perch && seat < 0 && s < TOWEL && g.garage.walking && !P.climb && body?.root.visible && abs(P.y - here.y) < 1.2) { const e = hypot(P.x - here.x, P.z - here.z); if (e < 0.62 && e > 0.01) { P.x = here.x + ((P.x - here.x) / e) * 0.62; P.z = here.z + ((P.z - here.z) / e) * 0.62; } }
    if (s === TOWEL) { holiday(dt, visible); return; }
    if (s <= THERE) { if (!snow) { if (here && !shows(g, here)) hide(); if (there && !shows(g, there)) { there = null; twin!.root.visible = false; } return; } if (s === THERE || (tick -= dt) <= 0) { if (s === HERE) tick = 0.05; first(s === HERE ? 0.05 + dt : dt); } greet(); return; }
    if (!snow) { thaw(visible, dt); back(); return; }
    if (heap && here && !visible) { heap = false; body!.look('stand'); here.k = 1; set(body!, here, here.yaw); } else if (heap) return;
    if (here && here.k < 0.999 && here.k > 0.9 && !visible && !on && seat < 0) here.k = min(1, here.k + dt * 0.02);
    if (s >= ALONG && ride()) return;
    if (s === BEACH) { beach(dt, visible); return; }
    if (on && !visible) { perch = on; on = null; } // off the parked bike, and after them
    if (on) return;
    if (perch && perch !== g.garage.current) down();
    hear(dt); follow(dt, visible); rejoin(dt); offer();
    if (s === ALONG && free() && P.grounded && here && !visible && hypot(here.x - P.x, here.z - P.z) < 30 && quiet()) { put('stage', BEACH); passing = 0; tick = 0; }
  });
  const greet = () => { if (g.act || !g.garage.walking) return; for (const [q, f] of [[here, true], [there, false]] as const) { if (!q) continue; const d = hypot(q.x - P.x, q.z - P.z); if (d < 2.3) g.prompts.offer({ label: 'Say hello', dist: d, act: () => { hello(f); if (f && stage() === HERE) meet(); else if (!f) familiar(); } }); } };
  const offer = () => {
    if (!here || g.act || !g.garage.walking) return; const d = hypot(here.x - P.x, here.z - P.z);
    if (stage() === COMES && num('looks') >= 2 && d < 2.6) g.prompts.offer({ label: 'Take the postcard', dist: d, act: () => { put('card', max(1, num('card'))); body!.look('stand'); read(g, 1, () => { if (stage() < ALONG) put('stage', ALONG); g.quests.hint('snowman'); fresh = false; moved = 0; }); } });
    else if (stage() === COMES && num('looks') < 2 && d < 2.2 && said < 2) g.prompts.offer({ label: 'Say hello', dist: d, act: () => { said++; hello(false); } });
  };
  Object.assign(g, { snowman: { get here() { return here; }, get there() { return there; }, get on() { return on; }, get perch() { return perch; }, get seat() { return seat; }, get body() { return body; }, get stage() { return stage(); }, get passing() { return passing; }, get heap() { return heap; }, PAIRS, crumbs, set: put } });
}

/** The groove it has left: from where it was to where it stands, for as long as somebody looks at it. */
class Trail {
  private mesh: THREE.Mesh; private pos: THREE.BufferAttribute;
  constructor(private g: Game) {
    const N = 20, geo = new THREE.BufferGeometry(), uv: number[] = [], idx: number[] = [], nrm: number[] = []; this.pos = new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3);
    for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); nrm.push(0, 1, 0, 0, 1, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    geo.setAttribute('position', this.pos); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = lambert({ name: 'snowtrail', vHead: 'varying vec2 vQ;', vBegin: 'vQ = uv;', fHead: 'varying vec2 vQ;', color: `float e = abs(vQ.y * 2.0 - 1.0), ripple = 0.5 + 0.5 * sin(vQ.x * 62.0 + 2.0 * e * e); float rim = smoothstep(0.62, 0.80, e) * (1.0 - smoothstep(0.84, 1.0, e)), deep = 1.0 - smoothstep(0.55, 0.80, e);
      diffuseColor = vec4(mix(vec3(0.50, 0.57, 0.68), vec3(1.0), rim), (deep * (0.34 + 0.26 * ripple) + rim * 0.7) * smoothstep(0.0, 0.25, vQ.x) * uSnow);` }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 });
    m.userData.own = true; this.mesh = new THREE.Mesh(geo, m); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.name = 'snowman-trail'; g.stage.scene.add(this.mesh);
  }
  hide() { this.mesh.visible = false; }
  lay(a: Spot, b: Spot & { yaw?: number }) {
    const W = this.g.world, d = hypot(a.x - b.x, a.z - b.z) || 1, l = min(9, d), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, A = this.pos.array as Float32Array, N = 20, side = random() * 1.2 - 0.6;
    for (let i = 0; i <= N; i++) { const t = i / N, s = (1 - t) * l, bend = sin(t * PI) * side, x = b.x - ux * s - uz * bend, z = b.z - uz * s + ux * bend, w = 0.40; for (const k of [0, 1]) { const X = x - uz * w * (k ? 1 : -1), Z = z + ux * w * (k ? 1 : -1), y = W.floor(X, Z, b.y + 1).y + W.snow(X, Z) + 0.012, o = (i * 2 + k) * 3; A[o] = X; A[o + 1] = abs(y - b.y) > 1.2 ? b.y : y; A[o + 2] = Z; } }
    this.pos.needsUpdate = true; this.mesh.visible = true;
  }
}
