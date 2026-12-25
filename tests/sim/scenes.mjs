// Moments from the game with the player's figure in them, for film strips: strip.mjs scene:name.
// Each gets s from boot.mjs, brings the player into the moment, and may return { length: seconds, each(t, dt): runs before every frame, with(): more objects to draw }.
import { CHAIR } from '../../src/landmarks/wrigley/zero/chair';
import { SPOTS as REC } from '../../src/landmarks/records/spots';
import { at as onLane, LANES } from '../../src/landmarks/lawn/lanes';
import { HOLES, toWorld } from '../../src/landmarks/lawn/course';
import { RANGE } from '../../src/landmarks/lawn/range';
import { PILES } from '../../src/landmarks/lawn/stones';
import { CAROUSEL } from '../../src/landmarks/zoo/carousel';
import { AT as STAND } from '../../src/landmarks/wieners/stand';
import { CHAIRS, TOWELS } from '../../src/landmarks/beachhouse/sand';
import { BLOWN, SPOT as CURB } from '../../src/landmarks/jobs/dibs';
import { live as evening } from '../../src/landmarks/july';
import { SHIP } from '../../src/landmarks/beachhouse/plan';
import { STARS } from '../../src/landmarks/flag/map';
import { CHAIR as SHELL, CHAIRS as SHELLS, builder as laundry } from '../../src/landmarks/dryer/plan';
import { NOOKS } from '../../src/landmarks/plates/list';
import { playing as plays } from '../../src/landmarks/plates';
import { evenings } from '../../src/landmarks/cards';
import { builder as corner, MARK } from '../../src/landmarks/cards/plan';
import { CHAIRS as BENTWOOD } from '../../src/landmarks/cards/room';
import { builder as stool } from '../../src/landmarks/booth/plan';
import { doubles, MIDDLE } from '../../src/landmarks/double';
import { EMOTES } from '../../src/game/emotes';
import { at, DECK_Y, fromHome, TIERS } from '../../src/landmarks/wrigley/plan';
import { boardAt } from '../../src/landmarks/wrigley/outfield';
import { ahead } from '../../src/landmarks/baseball/plate';
import { diamond, FIELDS } from '../../src/landmarks/fields/plan';
import { BOOTH, builder, CONSOLE, floorAt, FRONT_Y, HOUSE, MID, seatAt } from '../../src/landmarks/musicbox/plan';
import { TAKEN } from '../../src/landmarks/musicbox/show';
import { house as cinema } from '../../src/landmarks/musicbox';
import { HIRE } from '../../src/landmarks/extra/lot';
import { ORDER, pack, VERSION } from '../../src/landmarks/extra/takes';
import { rowS, rowY } from '../../src/landmarks/wrigley/seats';
import { kind } from '../../src/landmarks/fishing/kinds';
import { LINCOLN, WAVELAND } from '../../src/landmarks/hawk/places';
import { U } from '../../src/render/materials';
import { Frame, YARDS } from '../../src/landmarks/strikeout/places';
import { PLACES as NETS } from '../../src/landmarks/volley/court';
import { HUT } from '../../src/landmarks/wieners/rush/place';
import { PLATFORM } from '../../src/landmarks/wrigley/plan';
import { dice, pause, THREE } from './boot.mjs';
import { BOXES } from '../../src/landmarks/echo/box';
import { BUNDLE } from '../../src/landmarks/echo/street';
import { ride as deliver } from './paperboy.mjs';
import { peek as clock13 } from '../../src/landmarks/thirteen';
import { HEADING as UPWARD, spot as onBacks } from '../../src/landmarks/thirteen/plan';
import { seat as fourteen } from '../../src/landmarks/arcade/fourteen';
import { ropes } from '../../src/landmarks/arcade/rope';
import { SLAPS } from '../../src/landmarks/arcade/rope/rules';
import { Hand, PLAYERS, random } from './volleybot.mjs';
import * as PLAYS from './plays.mjs';

/** On the paper round in Old Town, so many metres along. */
const papers = async (s, m) => { const c = s.store.data.counts; s.conditions.time = new Date('2026-10-06T07:20:00-05:00'); await s.go(1060, 690); c['echo:note'] = 1; c['echo:mail'] = 2; await take(s, 'Take the round', BUNDLE.x - 0.5, BUNDLE.z + 1.1, { r: 0.6 }); if (m) { deliver(s, { speed: 9, rnd: () => 0.5, each: (_t, R) => R.s >= m }); } s.run(0.1); };

/** On the stool of the photo booth, with the story this far; so many flashes. */
const booth = async (s, at, what = 'Sit down', z = 0.46) => { const c = s.store.data.counts, [x, , Z] = stool().world(1.6, 0, z); for (const k of Object.keys(c)) if (/booth/.test(k)) delete c[k]; delete s.store.data.quests.booth; Object.assign(c, { 'booth:at': at, 'booth:n': at }); await take(s, what, x, Z, { r: 1.2 }); };
const shots = (s, n) => { s.run(1.4); for (let i = 0; i < n; i++) { s.run(0.3); s.tap('Space'); s.run(i < 3 ? 0.95 : 1.4); } };
/** In the middle of Alta Vista Terrace at night, hand in hand. */
const doubled = async (s, boot = false) => { s.conditions.time = new Date('2026-07-10T23:10:00-05:00'); delete s.store.data.quests.double; if (boot) s.store.data.fish.junk.boot = 1; else delete s.store.data.fish.junk.boot; await fresh(s, MIDDLE.x, MIDDLE.z + 3, 0); s.run(1); s.hold(['KeyW'], 2); if (s.game.prompts.current?.label !== 'High five') throw new Error(`nobody there: ${s.game.prompts.current?.label}`); s.tap('KeyE'); s.run(0.1); };
/** Cleo asks two questions, and then the camera runs. */
async function hired(s) { s.store.data.film = ''; await take(s, 'Talk to Cleo', HIRE.x, HIRE.z, { r: 2.5 }); for (let i = 0; i < 2; i++) { for (let k = 0; k < 40 && s.game.question.root.hidden; k++) { s.run(0.1); await pause(); } s.tap('Digit1'); await pause(3); } s.run(0.1); }
/** Beside the plate of a ball field in a park. */
const onField = (id, s) => ahead(diamond(FIELDS.find((p) => p.id === id), s.world), -1.3, 1.4);
const OPEN = [1246, -1500, 3.2], keys = (s, list, on = true) => { for (const k of list) s.input.set(k, on); };
/** Sit down on one of the nine benches and stay for so many seconds. */
async function onPlate(s, id, t) { const n = NOOKS.find((q) => q.id === id); await fresh(s, n.x - Math.sin(n.yaw) * 0.95, n.z - Math.cos(n.yaw) * 0.95, n.yaw); /* a bench looks round twice a second */ s.run(4, () => s.game.prompts.current?.label === 'Sit down'); if (s.game.prompts.current?.label !== 'Sit down') throw new Error(`no seat at ${id}`); s.tap('KeyE'); s.run(8, () => !!plays.now, 1 / 30); s.run(t + 6, () => !plays.now || plays.now.t >= t, 1 / 30); if (!plays.now) throw new Error(`nothing comes by at ${id}`); return { length: 4 }; }
/** Third person, everything let go, nothing going on. */
export async function fresh(s, x, z, yaw = 0, y) {
  s.input.clear?.();
  if (s.game.act) s.tap('KeyE');
  s.game.act?.cancel?.(); s.game.act = null; s.game.emote = null; s.garage.forget(); s.player.autoRun = false;
  s.store.data.camera.foot = s.store.data.camera.ride = 'third';
  await s.put(x, z, yaw, y); s.run(0.4);
}
/** Eighteen boxes where the backs are: a strip draws no birds. */
const geese13 = () => { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: 0x8a7258 }); for (const b of clock13.flock.all) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.28), m); o.position.set(b.x, b.y + 0.305, b.z); o.rotation.y = b.a; g.add(o); } g.updateMatrixWorld(true); return g; };
/** On the bench at the clock tower after dark, until `until` says so. */
export const at13 = async (s, until) => {
  Object.assign(s.conditions, { time: new Date('2026-12-24T22:30:00-06:00') }); delete s.store.data.quests.thirteen; delete s.store.data.counts['thirteen:struck'];
  await s.go(709.6, -3533.2); await fresh(s, 710.3, -3533.1, 1.2); s.run(0.6); if (s.game.prompts.current?.label !== 'Sit down') throw new Error(`no bench: ${s.game.prompts.current?.label}`);
  s.tap('KeyE'); s.run(55, () => until(clock13)); if (!until(clock13)) throw new Error('the clock does not strike'); return clock13;
};
/** In the lantern of The Robey, at the table, with something from the shelf in the hand or nothing. */
const inLantern = async (s, carry = null) => {
  await s.go(-2337.8, 1049.5); const T = s.game.table, P = s.player; for (let i = 0; i < 900 && !T.ready; i++) { s.frame(); await pause(2); } if (!T.ready) throw new Error('no room in the lantern');
  s.game.act?.cancel?.(); s.game.act = null; T.swap(true); T.stand(P, -1.78, 0.1, 62.7, -Math.PI / 2); T.carry = carry; T.layout(); s.run(0.2); return T;
};
const atTable = async (s, carry) => { const T = await inLantern(s, carry); s.tap('KeyE'); if (s.game.act?.title !== 'The whole city') throw new Error(`no table: ${s.game.prompts.current?.label}`); s.run(1.4); return T; };
/** A fish wears a picture, and strips draw none: the same shape in one color. */
const plain = (o) => { if (!o?.visible) return null; const m = o.clone(); o.updateWorldMatrix(true, false); m.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.map = null; q.material.color.set(0x7f9ca8); q.material.side = 2; } }); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); return m; };
/** At the edge of a groyne with a rod in the hands. `prep` gets the angler and helpers; `each` runs before every frame. The strip is seen from where the feet were at its start. */
const angling = (length, prep, each) => async (s) => {
  await fresh(s, 1893.9, 214.5, -2.75); s.run(2.6); if (s.game.prompts.current?.label !== 'Fish here') throw new Error(`no fishing: ${s.game.prompts.current?.label}`);
  const F = s.game.fishing, P = s.player, L = s.store.data.fish, d = dice(5), hold = (on) => s.input.set('Space', on), until = (f, m = 20) => { for (let i = 0; i < m * 60 && !f(); i++) s.frame(); };
  L.got.five = 1; L.rod = 'spin'; L.tackle = 'bobber'; F.shoal.who = () => null; s.tap('KeyE'); s.run(1.6);
  const a = F.angler, h = { F, a, s, hold, until, d,
    cast(p = 0.6) { hold(true); until(() => a.phase === 'load' && a.power >= p, 3); hold(false); until(() => a.phase === 'wait' || a.phase === 'swim', 4); },
    hook(id, big = 1) { const q = kind(id); a.o.rnd = d; a.plan = { what: { kind: q, junk: null, len: q.len[1] * big, lb: q.lb * big ** 3 }, at: a.t + 0.3, nibbles: [], window: 2, again: false }; until(() => a.biting, 3); s.run(0.2); hold(true); until(() => a.phase === 'fight', 1); a.fish.slips = 1e9; },
    play() { const f = a.fish; if (!f) { hold(false); for (const k of ['KeyA', 'KeyD']) s.input.set(k, false); return; } hold(a.tension < a.limit * 0.84 && f.move.name !== 'jump'); s.input.set('KeyA', f.dir > 0); s.input.set('KeyD', f.dir < 0); },
    land() { a.fish.energy = 0; a.fish.stamina = 0.1; until(() => { h.play(); return a.phase === 'land'; }, 30); h.play(); } };
  prep?.(h);
  const at = { x: P.x, y: P.y, z: P.z, yaw: F.aim };
  return { length, at: () => at, with: () => [s.game.avatar.root, plain(F.fish), F.crate, F.fall?.o].filter((o) => o?.visible), each: (t, dt) => each?.(t, h, dt) };
};
/** On the ice, at the middle one of the open holes: `bites` brings somebody who takes the jig. For the strip this needs a winter: STRIP_TIME=2026-12-20T18:00:00-06:00. */
const icing = (length, prep, each) => async (s) => {
  s.conditions.time = new Date('2026-12-20T18:00:00-06:00'); await fresh(s, 1308.5, -1073.2, 0.1, 0.18); s.run(1.5); const F = s.game.fishing, H0 = F.ice.holes[1]; if (!H0) throw new Error('no ice');
  const at = { x: H0.x + Math.sin(H0.yaw) * 0.62, y: H0.y, z: H0.z + Math.cos(H0.yaw) * 0.62, yaw: H0.yaw }, until = (f, m = 20) => { for (let i = 0; i < m * 60 && !f(); i++) s.frame(); }, hold = (on) => s.input.set('Space', on), d = dice(5);
  const h = { F, s, hold, until, sit() { s.tap('KeyE'); until(() => F.down > 1.2, 6); }, bites(id, big = 1) { const q = kind(id), H = F.angler.hole; F.angler.o.rnd = d; H.marks = [{ d: 3, m: 1, t: 20, v: 0, what: { kind: q, junk: null, len: q.len[1] * big, lb: q.lb * big ** 3 } }]; H.y = 3; H.next = 90; until(() => H.bite, 2); s.run(0.25); hold(true); s.run(0.05); F.angler.fish.slips = 1e9; }, play() { const a = F.angler; hold(!!a?.fish && a.tension < a.limit * 0.84); } };
  prep?.(h);
  return { length, at: () => at, with: () => [s.game.avatar.root, plain(F.fish), F.fall?.o, ...s.game.sites.live.get('icefield').root.children.slice(0, 3)].filter((o) => o?.visible), each: (t) => each?.(t, h) };
};
/** Look around x, z for the place where something is on offer, and take it. */
/** In a window seat between two stations, with the glass fogged up and a game on it. */
async function atWindow(s) {
  const G = s.game, T = G.trains, P = s.player, F = T.fleet, l = T.lines[2], h = l.halts.findIndex((q) => q.id === 'belmont'), st = T.stations.find((q) => q.plan.id === 'belmont'), q = {}, k = s.store.data.counts;
  await fresh(s, ...st.world(...st.plan.door)); Object.assign(s.conditions, { snow: 0.3, snowCover: 0.9 }); for (const n of Object.keys(k)) if (n.startsWith('window:')) delete k[n];
  F.late.clear(); F.known.clear(); F.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; l.car(l.halts[h].s, q); P.x = q.x; P.z = q.z; s.stage.camera.position.set(P.x, 12, P.z); F.update(0);
  const tr = F.list.find((e) => e.line === l && e.halt === h); T.ride.board(tr, 3, 0, 0); for (const j of [2, 3]) T.crowd.vacate(tr, 3, j); T.ride.trip.x = -0.8; T.ride.trip.z = 0.9; s.tap('Space'); s.run(0.2);
  F.clock += l.halts[h].to + 6 - tr.t; s.run(12, null, 1 / 30);
}
/** Scenes in which the player stays free to go. */
export const FREE = new Set(['parade', 'parademark', 'paradetalk', 'paradelake', 'paradehome']);
/** In front of the band at its corner, and off with it. */
async function band(s, go = true) { const R = s.game.parade; await fresh(s, 1157, -611.4, -Math.PI / 2); delete s.store.data.quests.parade; s.run(0.5); if (!go) return; s.player.x = 1156.8; s.player.z = -611.4; s.player.yaw = -1.5; s.run(2.4); keys(s, ['KeyW']); s.run(5); if (R.state !== 'follow') throw new Error('they do not follow'); }
/** At the lake, with the band in its half circle. */
async function concert(s) { const R = s.game.parade; await fresh(s, 1650, -790); delete s.store.data.quests.parade; s.run(0.5); R.make({ x: 1652, z: -776, yaw: 3, sign: -1 }); s.run(0.2); R.begin(); s.player.x = 1654; s.player.z = -799; s.run(0.2); R.arrive(); }
export async function take(s, label, x, z, { r = 3, y, answer } = {}) {
  await fresh(s, x, z, 0, y);
  const P = s.player, offered = () => s.game.prompts.current?.label ?? '', seen = new Set();
  for (let q = 0; q <= r; q += 0.4) for (let i = 0; i < (q ? 12 : 1); i++) {
    const X = x + Math.cos(i * 0.5236) * q, Z = z + Math.sin(i * 0.5236) * q, f = s.world.floor(X, Z, (y ?? P.y) + 0.6);
    Object.assign(P, { x: X, z: Z, y: f.y, eyeY: f.y + 1.66, vx: 0, vy: 0, vz: 0, grounded: true }); s.run(0.05);
    seen.add(offered());
    if (!offered().startsWith(label)) continue;
    s.tap('KeyE'); await pause(5); s.run(0.05);
    if (answer) { s.tap(`Digit${answer}`); await pause(5); s.run(0.05); }
    return;
  }
  throw new Error(`Nobody offers "${label}" near ${x}, ${z}, only: ${[...seen].join(', ')}`);
}
/** Sitting there until second `at` of the show, with an answer to every question. */
const newport = async (s, at) => { s.store.data.quests.dibs = 1; await s.go(CURB.x, CURB.z + 2.4); s.run(1); await take(s, 'Sit down', CURB.x, CURB.z + 1.2, { r: 1.2 }); while (s.game.act && evening.evening.t < at) { s.run(0.5, null, 1 / 20); if (s.game.asking) { s.tap('Digit1'); await pause(3); } } };
/** Day jobs from the start, but with these records back already, and a hubcap. */
const jobs = async (s, ...n) => { const c = s.store.data.counts; for (const k of Object.keys(c)) if (k.startsWith('record:') || k === 'step:records') delete c[k]; delete s.store.data.quests.records; for (const k of ['hubcap', 'cap', ...n]) c[`record:${k}`] = 1; for (const id of [...s.game.sites.live.keys()]) if (id.startsWith('records')) s.game.sites.drop(id); };
const ride = (id, press, secs = 1.5, x, z) => async (s) => {
  await fresh(s, ...(x === undefined ? OPEN : [x, z, 0.4]));
  s.garage.summon(id); s.run(0.6); keys(s, press); s.run(secs);
  return { length: 1.2, with: () => (s.garage.current && s.garage.def.kind !== 'pack' ? [s.garage.current.model.root] : []) };
};
const LAKE = [2300, 300];
const seat = (row = 6) => { const T = TIERS[0]; return [...at(27.3, rowS(T, row) + 0.25), rowY(T, row, 27.3)]; };

/** Skipping stones at a pile. */
const skipping = (id, how) => async (s) => {
  const p = PILES.find((q) => q.id === id), peek = () => s.game.act.peek(), toss = (t) => s.input.set('Space', (t > 0.1 && t < 0.92) || (t > 1.11 && t < 1.15)), stones = { with: () => { const m = s.stage.scene.children.find((o) => o.name === 'lawn-stones'); if (!m) return []; m.userData.tints = Array(m.count).fill([176, 184, 192]); return [m]; } };
  await take(s, 'Skip a stone', p.x, p.z, { r: 3 });
  if (how === 'pick') return { ...stones, length: 1.8 };
  s.run(6, () => peek().phase === 'aim'); s.hold('KeyS', 0.28); s.run(0.3);
  if (how === 'turn') return { ...stones, length: 2.4, each(t) { s.input.set('KeyA', t < 1.1); s.input.set('KeyD', t > 1.3); } };
  if (how === 'away') { s.tap('KeyC'); return { ...stones, length: 1.4 }; }
  if (how === 'glad') { for (let t = 0; t < 1.3; t += 1 / 60) { toss(t); s.frame(); } s.run(9, () => peek().phase === 'end'); return { ...stones, length: 3.4 }; }
  return { ...stones, length: 3, each: toss };
};
/** A throw at the boards of a lane, by the player or by the regular, with all the bags. */
const tossing = (id, { air = false, them = false, answer = 1, more = 1.7 } = {}) => async (s) => {
  const l = LANES.find((q) => q.id === id), peek = () => s.game.act?.peek?.(), all = () => { const o = []; s.stage.scene.traverse((m) => { if (m.isInstancedMesh && m.geometry.attributes.tile) { m.userData.tints = Array.from({ length: 8 }, (_, i) => (i < 4 ? [207, 34, 57] : [63, 147, 198])); o.push(m); } }); return o; };
  for (const q of LANES) if (l.last && !q.last) s.store.data.counts[`bags:won:${q.id}`] = 1;
  await take(s, l.who ? 'Play bags' : 'Throw', ...onLane(l, -5.2, 0.8), { r: 2, answer }); s.run(0.5);
  if (air) { s.tap('KeyW'); s.run(0.1); }
  let folk = null; s.stage.scene.traverse((o) => { if (o.userData.people) folk = o; });
  const person = () => folk.userData.people.all.find((p) => Math.hypot(p.x - l.x, p.z - l.z) < 9);
  if (them) { s.hold(['Space'], 0.9); s.run(20, () => peek().phase === 'them' && !peek().thrown.some((b) => b.at === 'air' || b.at === 'board' || b.at === 'grass')); s.run(0.25); return { length: 2.6, at: person, with: () => [folk, ...all()] }; }
  return { length: 1.2 + more, each(t) { s.input.set('Space', t > 0.15 && t < 1.1); }, with: all };
};

/** Somebody who can be talked to, with what they hold: seen from their own place, a few steps away. */
const local = (id, seconds = 3) => async (s) => {
  const l = s.game.locals.list.find((q) => q.id === id); l.hours = undefined;
  await fresh(s, l.x - Math.sin(l.yaw) * 7, l.z - Math.cos(l.yaw) * 7); s.run(3);
  const q = s.game.locals.figure(l); if (!q) throw new Error(`${id} is not there`);
  return { length: seconds, at: () => q, with: () => [s.game.locals.people.root, ...[...s.game.sites.live].filter(([k]) => k === id).map(([, b]) => b.root)] };
};
/** Ballhawk: from the moment the ring shows under a ball that `want` likes until the second after. With `short` the figure stops that many metres before the spot and reaches; below 0 it is the throw back over the wall. */
const hawk = (want, short = 0, p = WAVELAND) => async (s) => {
  const H = s.game.hawk, K = ['KeyW', 'KeyS', 'KeyA', 'KeyD'], on = () => H.peek().round, seed = Math.random; Math.random = dice(41);
  await take(s, p.park ? 'Play center field' : 'Pick up the glove', p.chair[0] - 1, p.chair[1] - 1, { r: 2 });
  const drive = () => {
    const R = on(), E = H.peek().eye, m = R.me, S = R.grab?.spot, to = (R.phase === 'air' || R.phase === 'loose') && S && R.T > 1.8 ? [S.x, S.z] : R.phase === 'lull' ? p.start : null, press = [];
    if (to) { const dx = to[0] - m.x, dz = to[1] - m.z, d = Math.hypot(dx, dz), a = E.yaw + E.off, f = -dx * Math.sin(a) - dz * Math.cos(a), r = dx * Math.cos(a) - dz * Math.sin(a); if (d > Math.max(0.45, R.left > 0.33 ? short : 0)) { if (f > d * 0.38) press.push('KeyW'); if (f < -d * 0.38) press.push('KeyS'); if (r > d * 0.38) press.push('KeyD'); if (r < -d * 0.38) press.push('KeyA'); } }
    for (const k of K) s.input.set(k, press.includes(k)); s.input.set('Space', R.phase === 'throw' ? R.since > 0.7 && !R.flung && R.wind < 0.94 : !!short && R.phase === 'air' && R.left < 0.32 && R.left > 0.2 && want(R));
  };
  for (let i = 0; i < 9000 && !(short < 0 ? on().phase === 'throw' && on().since > 0.5 : on().phase === 'air' && !on().hit.dud && want(on()) && on().left < 1.9); i++) { drive(); s.frame(); }
  Math.random = seed; return { length: 3.3, each: drive };
};
/** Strikeout: from the moment that `until` likes; the button goes down and up as with somebody who has done it before. With `batter` the strip shows who bats. */
const strike = (until, length, batter) => async (s) => {
  const F = new Frame(YARDS[0]), S = s.game.strikeout, seed = Math.random; Math.random = dice(12); let i = 0;
  await take(s, 'Pitch to the box', F.x(14.9, 0.5), F.z(14.9, 0.5));
  const drive = () => { const d = S.peek().duel, p = d.phase; s.input.set('Space', p === 'set' ? d.t > 0.25 : p === 'wind' ? d.t < 0.94 : p === 'play' && d.play.spot ? d.coming < 0.02 && d.coming > -0.2 : p === 'over' && i % 90 === 0); };
  for (; i < 40000 && !until(S.peek().duel); i++) { drive(); s.frame(); }
  Math.random = seed; return { length, each: drive, ...(batter ? { at: () => S.peek().batters[0], with: () => [S.peek().live.people.root, s.stage.scene.children.find((o) => o.name === 'strikeout')] } : {}) };
};
/** Basketball: at `d` metres from a ring of court `id`, `deg` to the side, ball in hand. `H` is the game, and the ball is in the picture. */
const orange = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), new THREE.MeshLambertMaterial({ color: 0xd0692b }));
const HOOPS = { 21: [225.6, -168.8], 35: [1651.6, 447.9], 33: [951.4, 1959.2], 7: [-2648.3, -2836.9], 20: [-175.2, 766.1], 22: [-69.2, -3125.4] };
export async function court(s, id, d = 4.2, deg = 0, { hoop = 0, style } = {}) {
  await fresh(s, ...HOOPS[id]);
  let Y, H; for (const m of s.game.sites.live.get(`courts:${id}`).root.children) if (m.userData.yard) ({ yard: Y, hoops: H } = m.userData);
  const c = Y.courts[0], h = c.hoops[hoop], P = s.player, b = Y.balls[0], a = Math.atan2(h.dz, h.dx) + (deg * Math.PI) / 180;
  const stand = (x, z, yaw) => { const y = c.at(x, z); Object.assign(P, { x, z, y, eyeY: y + 1.66, vx: 0, vy: 0, vz: 0, yaw, pitch: 0.1, grounded: true }); };
  b.place(...Y.home[0]); b.still = true; s.game.emote = null;
  stand(b.x - 0.6, b.z + 0.2, 0); s.run(0.2); s.tap('KeyE'); s.run(0.4);
  if (s.game.act?.title !== 'Shooting hoops') throw new Error(`no ball at ${id}`);
  H.style = style ?? 'jump';
  const x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; stand(x, z, Math.atan2(x - h.x, z - h.z)); H.face = P.yaw; H.doll.was = ''; s.run(0.5);
  return { H, Y, c, h, stand, with: () => { const q = H.ball ?? b; orange.position.set(q.x, q.y, q.z); return [orange]; } };
}
/** One of the people who play at court `id` every day, a few steps away from the player. `get` waits for the moment, given who they are and what their body is doing. */
const regular = (id, get, length = 2.4, then) => async (s) => {
  await fresh(s, ...HOOPS[id]);
  let K; for (const m of s.game.sites.live.get(`courts:${id}`).root.children) if (m.userData.corner) K = m.userData.corner;
  const r = K.regular, c = r.court, P = s.player, [x, z] = c.world(c.l > 6 ? -6 : -c.l, c.w + 1.5); Object.assign(P, { x, z, y: s.world.floor(x, z, c.y(0, 0) + 1).y, vx: 0, vz: 0 }); P.yaw = Math.atan2(P.x - r.x, P.z - r.z);
  s.run(1); s.run(40, () => get(r)); then?.(r);
  const q = s.game.locals.figure(r.local); if (!q) throw new Error(`nobody at ${id}`);
  return { length, at: () => q, with: () => { orange.position.set(r.ball.x, r.ball.y, r.ball.z); return [s.game.locals.people.root, orange]; } };
};
/** Press Space at `from` and let go at the best moment of that kind of shot. */
const shot = (id, d, deg, rise, o, length = 2.2, keep = []) => async (s) => { const c = await court(s, id, d, deg, o); keys(s, keep); if (keep.length) s.run(o.run ?? 0.35); return { length, with: c.with, each(t) { s.input.set('Space', t > 0.1 && t < 0.1 + rise); if (t > 0.3) keys(s, keep, false); } }; };
/** Beach volleyball with somebody good at the keys, from shortly before the player's next touch of a kind. */
const volley = (kind, before = 0.9, length = 1.6) => async (s) => {
  const p = NETS[0], c = Math.cos(p.a), n = Math.sin(p.a); s.store.data.counts['volley:taught'] = 1;
  await take(s, 'Join in', p.x - 3.2 * c + 5.2 * n, p.z + 3.2 * n + 5.2 * c);
  const V = s.game.sites.live.get('volley:north').root.userData.volley, hand = new Hand(V, s.input, PLAYERS.good, random(6)), each = () => hand.step();
  s.run(120, () => { each(); const m = V.match, q = m.plan; return kind === 'serve' ? m.phase === 'toss' && m.serving.human : m.phase === 'rally' && q?.man.human && (q.kind === kind || q.move === kind) && q.at - m.t < before; });
  return { length, each };
};
/** Through the player's own eyes, looking down by `pitch`: use it with --sides camera. */
const eyes = (press, pitch, before) => async (s) => {
  await fresh(s, ...OPEN); s.store.data.camera.foot = s.store.data.camera.ride = 'first'; s.player.pitch = pitch;
  if (before) await before(s);
  keys(s, press); s.run(1); return { length: 1.1 };
};
/** On the L in first person, looking down: in a seat, or on the way through the car. */
const aboard = (sits) => async (s) => {
  const T = s.game.trains, st = T.stations.find((q) => q.plan.id === 'belmont'), l = T.lines[2], h = l.halts.findIndex((k) => k.id === 'belmont');
  await fresh(s, ...st.world(...st.plan.door)); s.run(0.5); s.store.data.camera.foot = 'first';
  T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; const [x, z] = st.world(0, 0); Object.assign(s.player, { x, z }); T.fleet.update(0);
  const tr = T.fleet.list.find((k) => k.line === l && k.halt === h); T.ride.board(tr, 3, sits ? 3.4 : 5, 0.2);
  s.run(0.2); if (sits) s.tap('Space'); s.run(45); s.player.pitch = -0.75; if (!sits) { const q = tr.line.car(T.fleet.constructor.carAt(tr, 3), {}); s.player.yaw = q.a + Math.PI / 2; keys(s, ['KeyW']); s.run(0.4); }
  return { length: sits ? 2 : 1.6 };
};
/** On the flatcar of a month, some seconds before a stop: E gets off there. `seat` is the one to take. */
const onFlatcar = (time, { stop = 'armitage', before = 9, seat = -1, x = 0, z = 0.9, length = 4, prep } = {}) => async (s) => {
  const T = s.game.trains, st = T.stations.find((q) => q.plan.id === stop), l = T.lines[1], n = l.halts.findIndex((k) => k.id === stop), a = l.halts[n - 1], q = {};
  s.conditions.time = new Date(time); await fresh(s, ...st.world(...st.plan.door)); for (let i = 0; i < 300 && !s.game.sites.live.has(`station:${stop}:near`); i++) { s.frame(); await pause(); } /* or the train waits outside */ const run = 4 * Math.ceil(Math.random() * 1e4), at = (t) => { T.fleet.clock = l.phase + run * T.HEADWAY + t; };
  at(a.from + 4); T.fleet.update(0); T.flat.update(0); const tr = T.fleet.list.find((k) => k.line === l && k.run === run); T.ride.board(tr, 2, x, z);
  at(l.halts[n].from - before); /* at once: on the way there the platform would be taken down again */ s.run(0.1); if (seat >= 0) T.ride.take(seat); prep?.(s, T); s.run(0.5);
  return { length, at: () => { l.car(T.fleet.constructor.carAt(tr, 2), q); return { x: s.player.x, y: s.player.y, z: s.player.z, yaw: q.a - Math.PI / 2 }; }, with: () => [s.game.avatar.root, T.flat.now.rig?.month.world].filter(Boolean) };
};
/** Both ends of a flight of stairs at a station: a step before it, looking along it. */
async function flight(s) {
  const st = s.game.trains.stations.find((q) => q.plan.stairs.some((f) => f.up.length === 1 && !f.moving)) ?? s.game.trains.stations[0], f = st.plan.stairs.find((q) => q.up.length === 1 && !q.moving).up[0], G = st.plan.floor ?? 0;
  const [ax, az] = st.world(f[0], f[1]), [bx, bz] = st.world(f[3], f[4]), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, yaw = Math.atan2(-ux, -uz);
  await s.put(ax - ux, az - uz, yaw); const y0 = s.world.surface(ax - ux, az - uz).y; void G;
  return [{ x: ax - ux * 1.2, z: az - uz * 1.2, y: y0, yaw }, { x: bx + ux * 0.9, z: bz + uz * 0.9, y: y0 + 8, yaw: yaw + Math.PI }];
}
async function rider(s, want, length = 6, aboard = true) {
  const T = s.game.trains, C = T.crowd, P = s.player, st = T.stations.find((q) => q.plan.id === 'belmont'), dt = 1 / 30; s.game.settings.life = 2;
  await s.go(...st.world(...st.plan.door)); s.run(1);
  const p = st.plan.plats[0], x = (p.from + p.to) / 2 + 9, [a, b] = st.span(p, x), [wx, wz] = st.world(x, (a + b) / 2); P.x = wx; P.z = wz; P.y = st.height(p, x, (a + b) / 2) + 0.05; s.run(1);
  if (aboard) { let tr; for (let i = 0; i < 12000 && !tr; i++) { s.frame(dt); tr = T.fleet.list.find((q) => q.halt >= 0 && q.halt < q.line.halts.length - 5 && q.open > 0.95 && q.line.halts[q.halt].id === 'belmont'); } T.ride.board(tr, 3, 3.55, 0); }
  let me = null;
  for (let i = 0; i < 9000 && !me; i++) { if (i % 20 === 0) await pause(1); s.frame(dt); for (const [k, c] of C.cast) if (C.people.acts.has(c.p) && (!aboard || i > 200) && want(C.walkers.find((w) => -w.who === k) ?? null, c.p)) { me = c.p; break; } }
  return { length, at: () => ({ x: me.x, y: me.y, z: me.z, yaw: me.yaw }), with: () => [C.people.root] };
}
async function guest(s, want, length = 8, sky = {}) {
  s.game.settings.life = 2;
  Object.assign(s.game.stage.conditions, sky); await s.go(1330, 60); for (let i = 0; i < 40; i++) { s.frame(1 / 30); await pause(5); } const G = s.game.zoo.guests; let me = null;
  for (let i = 0; i < 9000 && !me; i++) { if (i % 20 === 0) await pause(1); s.frame(1 / 30); Object.assign(s.game.stage.conditions, sky); if (i > 60) me = G.all.find((o) => G.people.acts.has(o.q) && want(o)) ?? null; if (!me && i % 200 === 199) { const o = G.all.find((q) => q.mate && !q.boss) ?? G.all[0]; if (o) { s.player.x = o.q.x + 3; s.player.z = o.q.z + 3; } } }
  if (!me) throw new Error('nobody does that'); s.player.x = me.q.x + 5; s.player.z = me.q.z + 5;
  return { length, at: () => ({ x: me.q.x, y: me.q.y, z: me.q.z, yaw: me.q.yaw }), with: () => [G.people.root], each: () => Object.assign(s.game.stage.conditions, sky) };
}
async function house(s, who, at, length) {
  if (at) await SCENES.cinema(s); else { await take(s, 'Buy a ticket', HOUSE.x + BOOTH.x, HOUSE.z + BOOTH.z, { y: HOUSE.y, r: 3 }).catch(() => {}); s.player.x = HOUSE.x + MID; s.player.z = HOUSE.z + 18; s.player.y = HOUSE.y + 0.4; await pause(20); s.run(1); await pause(20); s.run(2); }
  const B = builder(), [row, k] = TAKEN[Math.max(0, who)], q = seatAt(row, k), [x, y, z] = who < 0 ? B.world(CONSOLE.x, FRONT_Y, CONSOLE.z + 0.14) : B.world(q.x, floorAt(q.z), q.z - 0.04);
  if (at) s.run(at - 1.2);
  return { length, at: () => ({ x, y, z, yaw: B.yaw(0, 1) }), with: () => [s.stage.scene.getObjectByName('musicbox-crowd')] };
}
/** A full swing from a bay of the range, tapped in time. */
const teeing = (label, up) => async (s) => { const [x, z] = RANGE.out(RANGE.bays[up ? 12 : 4], RANGE.tee - 0.4, -0.35); await take(s, label, x, z, { r: 2, y: (up ? RANGE.deck : RANGE.floor) + 0.2 }); s.run(1.4); const on = (t, a, b) => t > a && t < b; return { length: 3, each(t) { s.input.set('Space', on(t, 0.2, 1.15) || on(t, 1.485, 1.52)); } }; };
/** Two ropes in Stanton Park: waiting in front of them. */
const atRopes = async (s, x = 402, z = 1584) => { await take(s, 'Jump in', x, z, { r: 2.5 }); const R = ropes.it; for (let i = 0; i < 900 && R.stage !== 'wait'; i++) s.frame(); s.run(1); R.button.fake = 0; return R; };
const press = (s) => { ropes.it.button.fake = 0; s.input.set('Space', true); s.frame(); s.input.set('Space', false); };
/** In with the near rope, and up to that number: every press this many seconds off. */
export async function rope(s, to = 0, off = 0) {
  const R = await atRopes(s); for (let i = 0; i < 400 && R.stage === 'wait'; i++) { const q = R.turn() / 2; if (Math.abs(q - Math.round(q)) < 0.012) press(s); else s.frame(); }
  if (to) hops(s, to, off); return R;
}
const hops = (s, to, off = 0, most = 9000) => { const R = ropes.it; for (let i = 0; i < most && (R.stage === 'in' || R.stage === 'jump'); i++) { const K = R.skip; if (K && K.address >= to) break; if (K && R.stage === 'jump' && !K.over && R.t + 1 / 60 >= SLAPS[K.i].t + off + 0.03) press(s); else s.frame(); if (i % 90 === 0) void 0; } };
const jumping = (s, off = 0) => () => { const R = ropes.it, K = R.skip; if (K && !K.over && R.stage === 'jump' && R.t + 1 / 60 >= SLAPS[K.i].t + off + 0.03) { R.button.fake = 0; s.input.set('Space', true); } else s.input.set('Space', false); };
const cords = () => { const R = ropes.it; return R.cords ? [R.cords.root] : []; };

/** At the line before the Cortland Street bridge: into the cab, and on, if wanted, to where `until` is true after waiting so long. */
function driving(wait, until) {
  return async (s) => {
    await fresh(s, -1238, 371); s.game.gap.known(); s.run(0.4); const D = s.game.gap.drive, [x, z] = D.car.forward(0.2, -1.7); await fresh(s, x, z); s.tap('KeyE'); await pause(); s.run(wait ? 1 : 0.05); if (!D.act) throw new Error('not in the cab');
    if (wait) { const there = until(); D.press(0); for (let i = 0; i < 4000 && !there(D); i++) { if (D.phase === 'wait' && D.T >= wait) D.press(0); s.frame(1 / 60); } }
    return { length: 2.4 };
  };
}
/** Toward something `h` metres high and `d` deep, and up onto it or across. The wall is made for the picture and stays, so film one of these at a time. */
const over = (h, d, run = 1.1, style = 0, side = 1) => async (s) => {
  await fresh(s, 1185, -1290, 0.4);
  const P = s.player, x = P.x, z = P.z, y = P.y, f = (a, b) => [x - Math.sin(0.4) * a + Math.cos(0.4) * b, z - Math.cos(0.4) * a - Math.sin(0.4) * b], c = [f(3, -2), f(3, 2), f(3 + d, 2), f(3 + d, -2)], X = c.map((q) => q[0]), Z = c.map((q) => q[1]), m = new THREE.Mesh(new THREE.BoxGeometry(d, h, 4), new THREE.MeshLambertMaterial({ color: 0xb08a78 })), [mx, mz] = f(3 + d / 2, 0);
  s.world.collision.add({ prisms: [{ minX: Math.min(...X), maxX: Math.max(...X), minZ: Math.min(...Z), maxZ: Math.max(...Z), z0: y - 1, z1: y + h, rings: [new Float32Array(c.flat())], style: -1 }], segs: [], posts: [] });
  m.position.set(mx, y + h / 2, mz); m.rotation.y = 0.4 + Math.PI / 2;
  keys(s, ['KeyW']); s.run(run); keys(s, ['Space']); for (let k = 0; !P.climb && k < 60; k++) s.frame(); keys(s, ['Space'], false); if (P.climb) Object.assign(P.climb, { style, side });
  return { length: (P.climb?.time ?? 0.9) + 0.3, with: () => [m] };
};
/** Swimming at an edge or a ladder until the hands are on it. */
const grab = (s) => { keys(s, ['KeyW']); for (let k = 0; !s.player.climb && k < 400; k++) s.frame(); };
/** Sit down in center field at night, and go on to second `at`. */
async function zero(s, at) { s.conditions.time = new Date('2026-06-21T23:00:00-05:00'); await take(s, 'Sit down', CHAIR.x + 0.6, CHAIR.z + 0.4, { r: 1.6 }); await pause(3); s.run(0.2); if (!s.game.act?.cues) throw new Error('nobody sits'); s.game.act.cues.skip(at); s.run(0.4); return { length: 3 }; }
export const SCENES = {
  /** Not in service: the sleigh in December, the rod in January, the air mattress in July, the triangle in October, dinner in November, the lawn in May, a wedding in June. */
  flatcar: onFlatcar('2026-12-10T19:00:00-06:00', { seat: 0 }), flatcarrod: onFlatcar('2026-01-20T19:00:00-06:00', { seat: 0 }), flatcarpool: onFlatcar('2026-07-01T21:00:00-05:00', { seat: 0 }),
  flatcarwedding: onFlatcar('2026-06-12T21:00:00-05:00', { seat: 0 }),
  flatcardinner: onFlatcar('2026-11-26T19:00:00-06:00', { seat: 0 }),
  flatcarnote: onFlatcar('2026-10-20T19:00:00-05:00', { seat: 0 }), flatcarlawn: onFlatcar('2026-05-04T21:00:00-05:00', { x: 0, z: 0 }),
  // double Dutch in Stanton Park, and somebody on the 14th floor
  async ropewait(s) { await atRopes(s); return { length: 2.5, with: cords }; },
  async ropein(s) { await rope(s); return { length: 1.3, with: cords, each: jumping(s) }; },
  async rope(s) { await rope(s, 1300); return { length: 1.3, with: cords, each: jumping(s) }; },
  async ropelate(s) { await rope(s, 1300, 0.09); return { length: 1.3, with: cords, each: jumping(s, 0.09) }; },
  async ropefast(s) { await rope(s, 4600); return { length: 0.8, with: cords, each: jumping(s) }; },
  async ropetrip(s) { await rope(s, 1500); s.run(0.45); return { length: 2.4, with: cords }; },
  async fourteen(s) { s.conditions.time = new Date('2026-06-21T23:30:00-05:00'); s.game.claims.answer('fourteen'); fourteen.it.rest = 0; await take(s, 'Blink back', 2067, 655, { r: 2 }).catch(() => {}); s.player.yaw = 2.72; s.player.pitch = 0.1; for (let i = 0; i < 900 && !s.game.act; i++) { if (s.game.prompts.current?.label === 'Blink back') s.tap('KeyE'); s.frame(); } return { length: 1.8 }; },
  // Somebody in a train or on a platform of the L: who holds on to a pole, sits, gets up for the stop, comes in and sits down; two who talk, somebody who waits, a bench.
  async riderhold(s) { return rider(s, (w, p) => p.led && !w); }, async ridersit(s) { return rider(s, (w, p) => p.mode === 'sit' && !w); }, async riderup(s) { return rider(s, (w) => w?.state === 'ride' && w.act === 'up' && w.at < 0.1, 5); }, async riderdown(s) { return rider(s, (w) => w?.state === 'ride' && w.seat >= 0 && !w.act && w.via.length > 1, 7); },
  async zoochat(s) { return guest(s, (o) => o.wait && !o.boss && o.act && o.mate?.act && o.long > 8, 9); }, async zoowalk(s) { return guest(s, (o) => !o.wait && !o.boss && o.mate && !o.mate.kid, 9); }, async zookid(s) { return guest(s, (o) => o.wait > 6 && o.mate?.kid && o.q.speed === 0, 9); }, async zoorain(s) { return guest(s, (o) => o.q.prop === 'paper' && !o.wait, 3, { rain: 0.8 }); },
  async waitchat(s) { return rider(s, (w) => w?.state === 'wait' && w.mate && w.over, 14, false); }, async waitbench(s) { return rider(s, (w) => w?.act === 'down', 3, false); }, async waitup(s) { return rider(s, (w) => w?.bench && w.act === 'up' && w.at < 0.1, 6, false); },
  /** On benches with a brass plate, in the middle of what comes by. */
  async benchgeese(s) { return onPlate(s, 'geese', 26); }, async benchrace(s) { return onPlate(s, 'race', 15); }, async benchbus(s) { return onPlate(s, 'bus', 12); }, async benchtrain(s) { return onPlate(s, 'train', 15); }, async benchtub(s) { return onPlate(s, 'moving', 30); },
  async benchhat(s) { return onPlate(s, 'hat', 6); }, async benchleash(s) { return onPlate(s, 'leash', 15); }, async benchbasket(s) { return onPlate(s, 'basket', 9.5); }, async benchmartha(s) { return onPlate(s, 'martha', 45); },
  /** In front of dryer No. 7, in the middle of the second turn of the film. */
  async dryer(s) { const [x, y, z] = laundry().world(SHELL.x - 0.7, 0, SHELLS[3]); await take(s, 'Sit down', x, z, { r: 1, y }); s.run(16, null, 1 / 30); return { length: 3 }; },
  /** At Leopold's table: he deals. Then he waits under his napkin; the note under another table; and the pack in the air on its way to the wall. */
  async cards(s, more = 0) { delete s.store.data.quests.cards; s.store.data.counts['cards:met'] = 1; const c = BENTWOOD[0], [x, y, z] = corner().world(c.x + 0.7, 0, c.z); await take(s, 'Sit down', x, z, { r: 1, y }); const K = evenings.at(-1).hands.trick; for (let i = 0; i < 2400 && K.shot !== 'table'; i++) s.frame(1 / 30); s.run(1.4 + more, null, 1 / 30); return { length: 3 }; },
  async cardscount(s) { await SCENES.cards(s); const K = evenings.at(-1).hands.trick; for (let i = 0; i < 2400 && K.state !== 'count'; i++) s.frame(1 / 30); return { length: 3 }; },
  async cardsnote(s) { s.store.data.quests.cards = 1; delete s.store.data.counts['cards:note']; const c = BENTWOOD.find((q) => q.table === 5), [x, y, z] = corner().world(c.x, 0, c.z + 0.6); await take(s, 'Sit down', x, z, { r: 1, y }); s.run(1.2); return { length: 2 }; },
  async cardsthrow(s) { s.store.data.quests.cards = 1; s.store.data.counts['cards:note'] = 1; const [x, y, z] = corner().world(MARK.x, 0, MARK.z); await take(s, 'Throw the pack', x, z, { r: 1, y }); s.run(0.4); return { length: 2.4, each(t) { s.input.set('Space', t > 0.2 && t < 0.85); } }; },
  /** Hired on the lot at Byron and Western: in the middle of the second scene. */
  async extra(s) { await hired(s); s.run(38, null, 1 / 30); return { length: 3 }; },
  /** In the Music Box, when the lights come on after one's own film. */
  async extrabow(s) { const B = builder(), look = { ...s.store.data.look }; s.store.data.film = pack({ v: VERSION, look, snow: 0, takes: ORDER.map((id) => ({ id, keys: '02' })) }); const [x, y, z] = B.world(MID, 0.4, 17); await fresh(s, x, z, 0, y); s.run(1.5); cinema.show.start(13, 13, cinema.guest.bill()); cinema.show.t = 25.2 + cinema.show.bill.length - 0.5; s.run(3); s.tap('KeyE'); return { length: 4 }; },
  /** The gesture of dryer No. 7: a sock on one hand that has a mind of its own. */
  async sock(s) { await fresh(s, 1246, -1500, 0.4); s.store.data.quests.dryer = 1; s.game.gesture(EMOTES.findIndex((e) => e.id === 'sock')); s.run(1 / 60); return { length: 8.2 }; },
  // Over a railing, up a step, up onto a wall, across a fence, out of the harbor onto a dock, up a ladder out of the river.
  vault: over(1, 0.1, 0.72), step: over(0.9, 3), pull: over(2.2, 3), over: over(2.2, 0.1), kong: over(1, 0.1, 0.72, 1), hurdle: over(0.7, 0.1, 0.72, 2), astride: over(1, 0.1, 1.1, 3), astrideleft: over(1, 0.1, 1.1, 3, -1), stepleft: over(0.9, 3, 1.1, 0, -1), pullknee: over(2.2, 3, 1.1, 1, -1), overleft: over(2.2, 0.1, 1.1, 0, -1),
  async out(s) { await fresh(s, 1240, -1311, 1.57); s.player.y = -1.3; grab(s); return { length: 1.4 }; },
async ladder(s) { let l; for (const [x, z] of [[-1500, -200], [-629, 920]]) { await fresh(s, x, z); if ((l = s.game.ladders.around(x, z).find((q) => q.y1 - q.y0 > 1.8 && s.world.surface(q.x + Math.sin(q.yaw) * 0.6, q.z + Math.cos(q.yaw) * 0.6).water))) break; } if (!l) throw new Error('no ladder left at the river here'); const P = s.player; await fresh(s, l.x, l.z); Object.assign(P, { x: l.x + Math.sin(l.yaw) * 0.6, z: l.z + Math.cos(l.yaw) * 0.6, y: -1.3, yaw: l.yaw }); grab(s); return { length: 4 }; },
  /** Carrying the lawn chair, seen from inside. */
  async eyescarry(s) { await take(s, 'Pick up the lawn chair', BLOWN.x, BLOWN.z); s.store.data.camera.foot = 'first'; s.player.pitch = -0.35; keys(s, ['KeyW']); s.run(0.5); return { length: 1 }; },
  async eyeswieners(s) { await SCENES.wieners(s); s.store.data.camera.foot = 'first'; s.player.pitch = -0.2; s.run(0.8); return { length: 1.5 }; },
  async putter(s) { await take(s, 'Take a putter', 1246.2, -1537.2, { r: 2 }); keys(s, ['KeyS']); s.run(0.8); return { length: 1 }; },
  /** The same things as below, in first person. */
  ...Object.fromEntries(['fish', 'bat', 'hoops', 'tennis', 'bags', 'putt', 'drive', 'skip', 'seat', 'loft', 'carousel', 'swing', 'slide', 'towel', 'guard', 'lounger', 'stool', 'helm', 'milk', 'hang', 'cinema'].map((id) => [`eyes${id}`, async (s) => { const r = await SCENES[id](s); if (id === 'fish') s.tap('KeyV'); s.store.data.camera.foot = s.store.data.camera.ride = 'first'; s.player.pitch = -0.8; s.run(0.1); return r; }])),
  eyestrain: aboard(true), eyestrainwalk: aboard(false),
  eyestand: eyes([], -0.95), eyeswalk: eyes(['KeyW'], -0.75), eyesrun: eyes(['KeyW', 'ShiftLeft'], -0.5), eyesdown: eyes(['KeyW'], -1.5), eyesaside: eyes(['KeyD'], -1.1), eyeslevel: eyes(['KeyW', 'ShiftLeft'], -0.05),
  eyesfly: eyes(['KeyW'], -0.9, async (s) => { s.garage.summon('jetpack'); s.run(0.4); keys(s, ['Space']); s.run(1.2); keys(s, ['Space'], false); }),
  ...Object.fromEntries(['bike', 'scooter', 'moped', 'jetski', 'boat', 'swan', 'hotdog', 'hover', 'goat'].map((id) => [`eyes${id}`, async (s) => { const wet = ['jetski', 'boat', 'swan'].includes(id); await fresh(s, ...(wet ? [...LAKE, 0.4] : OPEN)); s.store.data.camera.ride = 'first'; s.garage.summon(id); s.run(0.6); s.player.pitch = -0.45; keys(s, ['KeyW']); s.run(1); return { length: 1, with: () => [s.garage.current.model.root] }; }])),
  // on foot
  async idle(s) { await fresh(s, ...OPEN); s.run(1); return { length: 4 }; },
  async walk(s) { await fresh(s, ...OPEN); keys(s, ['KeyW']); s.run(1); return { length: 1 }; },
  async run(s) { await fresh(s, ...OPEN); keys(s, ['KeyW', 'ShiftLeft']); s.run(1); return { length: 0.8 }; },
  /** Gestures that go on while one walks. */
  async wavewalk(s) { await fresh(s, ...OPEN); keys(s, ['KeyW']); s.run(0.8); s.game.gesture(0); return { length: 3 }; },
  async cheerwalk(s) { await fresh(s, ...OPEN); s.game.gesture(3); s.run(0.8); keys(s, ['KeyW']); return { length: 3 }; },
  async start(s) { await fresh(s, ...OPEN); keys(s, ['KeyW']); return { length: 0.8 }; },
  async stop(s) { await fresh(s, ...OPEN); keys(s, ['KeyW']); s.run(1); keys(s, ['KeyW'], false); return { length: 0.8 }; },
  async sprintstop(s) { await fresh(s, ...OPEN); keys(s, ['KeyW', 'ShiftLeft']); s.run(1); keys(s, ['KeyW', 'ShiftLeft'], false); return { length: 0.9 }; },
  async about(s) { await fresh(s, ...OPEN); keys(s, ['KeyW']); s.run(1); keys(s, ['KeyW'], false); keys(s, ['KeyS']); return { length: 0.9 }; },
  async turn(s) { await fresh(s, ...OPEN); s.store.data.camera.foot = 'first'; s.run(0.3); return { length: 1.2, each: (t, dt) => { s.player.yaw += 1.9 * dt; } }; },
  async aside(s) { await fresh(s, ...OPEN); s.store.data.camera.foot = 'first'; keys(s, ['KeyD']); s.run(0.6); return { length: 1 }; },
  async backward(s) { await fresh(s, ...OPEN); s.store.data.camera.foot = 'first'; keys(s, ['KeyS']); s.run(0.6); return { length: 1 }; },
  async jump(s) { await fresh(s, ...OPEN); s.tap('Space'); return { length: 0.9 }; },
  async runjump(s) { await fresh(s, ...OPEN); keys(s, ['KeyW', 'ShiftLeft']); s.run(0.8); s.tap('Space'); return { length: 0.9 }; },
  /** Up and down the stairs of a station. */
  async stairs(s) { const [a] = await flight(s); await fresh(s, a.x, a.z, a.yaw, a.y + 0.3); keys(s, ['KeyW']); return { length: 2.4 }; },
  async downstairs(s) { const [, b] = await flight(s); await fresh(s, b.x, b.z, b.yaw, b.y + 0.3); keys(s, ['KeyW']); return { length: 2.4 }; },
  async drop(s) { await fresh(s, ...OPEN); s.player.y += 7; s.player.grounded = false; return { length: 1.4 }; },
  async swim(s) { await fresh(s, ...LAKE, 0.4); keys(s, ['KeyW']); s.run(1); return { length: 1.6 }; }, async crawl(s) { await fresh(s, ...LAKE, 0.4); keys(s, ['KeyW', 'ShiftLeft']); s.run(1.6); return { length: 1.6 }; }, async swimfaster(s) { await fresh(s, ...LAKE, 0.4); return { length: 5, each: (t) => keys(s, t < 2.4 ? ['KeyW'] : t < 4 ? ['KeyW', 'ShiftLeft'] : []) }; },
  async tread(s) { await fresh(s, ...LAKE, 0.4); s.run(1); return { length: 2 }; },
  async carrywalk(s) { await take(s, 'Pick up the lawn chair', BLOWN.x, BLOWN.z); keys(s, ['KeyW']); return { length: 2, each: (t) => keys(s, t < 1.4 ? ['KeyW'] : []) }; },
  async carry(s) { await take(s, 'Pick up the lawn chair', BLOWN.x, BLOWN.z); keys(s, ['KeyW']); s.run(0.5); return { length: 1 }; },
  // whole games, for minutes: plays.mjs
  ...PLAYS.same({ playhoops: PLAYS.playhoops(court), playtennis: PLAYS.playtennis(take), playvolley: PLAYS.playvolley(take), playhawk: PLAYS.playhawk(take), playpark: PLAYS.playhawk(take, LINCOLN), playstrike: PLAYS.playstrike(take), playbat: PLAYS.playbat(take), playnine: PLAYS.playbat(take, 3), playsixteen: PLAYS.playsoft(take), playhamlin: PLAYS.playsoft(take, 'hamlin'),
  playbags: PLAYS.playbags(take), playflags: PLAYS.playrange(take), playdrive: PLAYS.playrange(take, false), playskip: PLAYS.playskip(take), playfish: PLAYS.playfish(fresh) }),
  shotplain: PLAYS.shotway(court, 0, 0), shotkick: PLAYS.shotway(court, 1, 1), shotwide: PLAYS.shotway(court, 2, 2), waitakimbo: PLAYS.waiting(court), waitrub: PLAYS.waiting(court, 0, 1), waitknees: PLAYS.waiting(court, 1),
  missstumble: PLAYS.missing(take, 0, 2), misslook: PLAYS.missing(take, 0, 0), missknee: PLAYS.missing(take, 0, 1), misssit: PLAYS.missing(take, 0.16, 1),
  // at the net
  volleyserve: volley('serve'), volleypass: volley('bump'), volleyset: volley('set'), volleyhit: volley('hit', 1.1, 1.8), volleydig: volley('dig'),
  // riding
  bike: ride('bike', ['KeyW']), scooter: ride('scooter', ['KeyW']), moped: ride('moped', ['KeyW']), goat: ride('goat', ['KeyW']), hotdog: ride('hotdog', ['KeyW']), hover: ride('hover', ['KeyW']),
  boat: ride('boat', ['KeyW'], 1.5, ...LAKE), swan: ride('swan', ['KeyW'], 1.5, ...LAKE), jetski: ride('jetski', ['KeyW'], 1.5, ...LAKE),
  jetpack: ride('jetpack', ['Space', 'KeyW'], 1.6), async hang(s) { await ride('jetpack', ['Space'], 1.2)(s); keys(s, ['Space'], false); s.run(0.8); return { length: 2 }; },
  // games
  async bat(s) { await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2 }); const G = s.stage.scene.children.find((o) => o.name === 'ballgame').userData.batting; s.run(20, () => G.phase === 'pitch' && G.t > 0.12); return { length: 0.9, each(t) { s.input.set('Space', t > 0.18 && t < 0.3); } }; },
  /** The secret at home plate: after dark, for those who know the driving range. */
  async tee(s) { s.store.data.counts['rounds:drive'] = 1; const [x, z] = fromHome(2.1, 0); U.uNight.value = 1; try { await take(s, 'Tee it up', x + 0.3, z + 0.3, { r: 2 }); } finally { U.uNight.value = 0; } s.run(0.6); return { length: 2.4, each(t) { s.input.set('Space', (t > 0.2 && t < 1.15) || (t > 1.48 && t < 1.55)); }, with: () => s.stage.scene.children.filter((o) => o.name === 'lawn-club') }; },
  hawk: hawk((R) => R.n === 1), hawkfar: hawk((R) => R.n > 1 && Math.hypot(R.hit.spot.x - R.me.x, R.hit.spot.z - R.me.z) > 11), hawkdive: hawk((R) => R.n > 1, 2.0), hawkstretch: hawk((R) => R.n > 1, 1.6), hawkback: hawk(() => true, -1), hawkpark: hawk((R) => R.left > 1.2 && Math.hypot(R.hit.spot.x - R.me.x, R.hit.spot.z - R.me.z) < 6, 0, LINCOLN), hawkparkback: hawk(() => true, -1, LINCOLN),
  strikeout: strike((d) => d.phase === 'set' && d.t > 0.05, 3), strikefield: strike((d) => d.phase === 'play' && d.play.spot?.t > 0.8, 2), strikebat: strike((d) => d.phase === 'wind' && d.t > 0.5 && d.n > 1, 2.2, true), strikehit: strike((d) => d.phase === 'pitch' && d.pitch.hit, 1.6, true),
  /** The two longer games at the plate. They are only on offer after a first round of practice. */
  async derby(s) { s.store.data.counts['rounds:homer'] ??= 1; await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2, answer: 2 }); s.run(6); return { length: 2.4 }; },
  async nine(s) { s.store.data.counts['rounds:homer'] ??= 1; await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2, answer: 3 }); s.run(6); return { length: 2.4 }; },
  /** 16-inch in Lincoln Park: a good swing, and off to first base. */
  async sixteen(s) {
    await take(s, 'Bat an inning', ...onField('south', s), { r: 2 });
    const S = s.stage.scene.children.find((o) => o.name === 'softball').userData.softball, P = S.plate; S.button.fake = 0;
    for (let k = 0; k < 9 && S.phase !== 'play'; k++) { s.run(20, () => P.pitch && !P.gone && !P.asked); P.free = true; P.want.x = P.mark.x = P.pitch.r; P.want.y = P.mark.y = P.pitch.y - 0.03; s.run(3, () => P.t >= P.pitch?.time - 0.15); s.tap('Space'); S.button.fake = 0; s.run(6, () => S.phase !== 'pitch'); }
    s.run(0.6); return { length: 2 };
  },
  /** Ten outs under the floodlights of Hamlin Park. */
  async hamlin(s) { await take(s, 'Step up to the plate', ...onField('hamlin', s), { r: 2 }); s.run(7); return { length: 2.4 }; },
  async batwait(s) { await take(s, 'Step up to the plate', ...fromHome(-1.4, 1.3), { r: 2 }); s.run(1); return { length: 2.4 }; },
  hoops: shot(21, 4.2, 0, 0.7, {}), layup: shot(21, 5.4, 25, 0.82, { run: 0.75 }, 1.9, ['KeyW']), dunk: shot(7, 5.6, 0, 0.82, { run: 0.5 }, 2.1, ['KeyW', 'ShiftLeft']), under: shot(21, 4.2, 0, 0.97, { style: 'under' }, 2.4), hook: shot(21, 3, 30, 0.52, { style: 'hook' }, 1.9), backwards: shot(21, 3.5, 0, 0.82, { style: 'back' }, 3.4), short: shot(21, 5, 0, 0.6, {}, 2.6),
  async catch(s) { const c = await court(s, 21, 4.6, 0), { H } = c, b = H.ball; b.place(b.x + 3, b.y + 1.5, b.z + 2); H.back(0.9); return { length: 2.4, with: c.with, each(t) { s.input.set('Space', t > 0.6 && t < 0.9 + 0.54); } }; },
  /** After a basket: the ball comes back to somebody who just stands there. */
  async again(s) { const c = await court(s, 21, 4.6, 0), { H } = c; s.input.set('Space', true); s.run(0.695); s.input.set('Space', false); s.run(6, () => H.coming || H.state !== 'loose'); return { length: 2.4, with: c.with }; },
  async dribble(s) { const c = await court(s, 21, 11, 0); keys(s, ['KeyW']); s.run(0.9); return { length: 1.5, with: c.with }; },
  async dribblewalk(s) { const c = await court(s, 21, 9, 0); s.input.stick = [0, 0.4]; s.run(1.4); return { length: 1.9, with: c.with, each(t) { if (t > 1.85) s.input.stick = [0, 0]; } }; },
  async dribblerun(s) { const c = await court(s, 21, 14, 0); keys(s, ['KeyW', 'ShiftLeft']); s.run(0.7); return { length: 1.0, with: c.with }; },
  async dribblestand(s) { const c = await court(s, 21, 6, 0); s.run(0.6); return { length: 1.2, with: c.with }; },
  async cross(s) { const c = await court(s, 21, 11, 0); keys(s, ['KeyW']); s.run(0.9); return { length: 1.3, with: c.with, each(t, dt) { if (t > 0.1 && t < 0.6) s.player.yaw -= 3.4 * dt; } }; },
  async crates(s) { const c = await court(s, 35, 8, 0), { H } = c; s.tap('KeyE'); let K; for (const m of s.game.sites.live.get('courts:35').root.children) if (m.userData.corner) K = m.userData.corner; K.play(); s.run(4, () => K.crates.phase === 'hands'); return { length: 2.6, with: c.with, each() { s.input.set('Space', H.state === 'hands' || (H.state === 'load' && H.move.t < 0.69)); } }; },
  async cratesjog(s) { const c = await court(s, 35, 8, 0), { H } = c; s.tap('KeyE'); let K; for (const m of s.game.sites.live.get('courts:35').root.children) if (m.userData.corner) K = m.userData.corner; K.play(); const each = () => { s.input.set('Space', H.state === 'hands' || (H.state === 'load' && H.move.t < 0.69)); }; s.run(12, () => { each(); return K.crates.n === 5; }); return { length: 2.2, with: c.with, each }; },
  /** A game of Goat, at the moment when it is the player's turn. */
  async goat(s) { const c = await court(s, 21, 6, 0); let K; for (const m of s.game.sites.live.get('courts:21').root.children) if (m.userData.corner) K = m.userData.corner; K.goat.begin(); s.run(40, () => K.goat.phase === 'answer'); return { length: 2, with: c.with }; },
  /** Bending down for a ball on the ground, and picking one up on the way past. */
  async scoop(s) { const c = await court(s, 21, 6, 0); s.tap('KeyE'); s.run(1.4); const b = c.Y.balls[0], P = s.player; c.stand(b.x - 0.7, b.z, -Math.PI / 2); s.run(0.6); return { length: 1.1, with: () => { orange.position.set(b.x, b.y, b.z); return [orange]; }, each(t) { s.input.set('KeyE', t > 0.05 && t < 0.1); } }; },
  async dip(s) { const c = await court(s, 21, 9, 0), { H, h } = c, P = s.player, b = H.ball; H.state = 'loose'; H.t = 1; H.move = null; b.place(P.x - h.dx * 2.3 + 0.2, P.y + 0.12, P.z - h.dz * 2.3); b.still = true; keys(s, ['KeyW']); s.run(0.25); return { length: 1.1, with: c.with }; },
  regular: regular(21, (r) => r.swing && r.swing.t < 0.05),
  regularwalk: regular(35, (r) => r.has && r.v > 1.2),
  regularfetch: regular(21, (r) => !r.has && !r.swing, 2.6),
  regularscoop: regular(21, (r) => r.has && !r.swing, 1.9, (r) => { r.has = false; r.H.led.delete(r.ball); r.ball.place(r.x + 1.6, r.y + 0.12, r.z + 1.1); r.ball.still = true; r.run(r.fetch()); }),
  regularlayup: regular(7, (r) => r.has && r.v > 2.6, 2.4),
  regularback: regular(20, (r) => r.swing?.kind === 'back' && r.swing.t < 0.05),
  async hip(s) { const c = await court(s, 21, 5, 0); s.run(4); return { length: 1.6, with: c.with }; },
  async stopshoot(s) { const c = await court(s, 21, 7, 0); keys(s, ['KeyW']); s.run(0.6); return { length: 2, with: c.with, each(t) { if (t > 0.1) keys(s, ['KeyW'], false); s.input.set('Space', t > 0.12 && t < 0.82); } }; },
  async tennis(s) { await take(s, 'Play with Irene', 588.8, -3379, { r: 9, answer: 1 }); s.run(1.2); let on = 0; return { length: 1.6, each(t) { s.input.set('Space', t > 0.3 && !on++); } }; },
  // `bags`, `airmail`: the player's throw and what follows; `ray` to `mavis`: a regular's, seen from their own place
  bags: tossing('gallagher'), airmail: tossing('gallagher', { air: true }), bagsalone: tossing('beach', { answer: 2, more: 3 }), ...Object.fromEntries(LANES.map((l) => [l.who.name.toLowerCase(), tossing(l.id, { them: true })])),
  async putt(s) { await take(s, 'Take a putter', 1246.2, -1537.2, { r: 2 }); await take(s, 'Play hole 1', ...toWorld(HOLES[0], -0.75, 0), { r: 2 }); s.tap('Space'); s.run(1.6); return { length: 1.9, each(t) { s.input.set('Space', t > 0.2 && t < 0.8); } }; },
  // `drive`: from the lower deck, as far as it goes; `flags`: an iron from the upper tier. The second press is the tap at the ball.
  drive: teeing('Long drive, five balls', false), flags: teeing('Ten balls at the flags', true),
  // Day jobs: the record in the hands, the table, the dog, the pool, the drummer, the ladder, and Maxine who counts.
  async recordtake(s) { await jobs(s, 7); s.store.data.counts['record:birds'] = 1; await take(s, 'Take the record', REC.birds.x, REC.birds.z); return { length: 6.2 }; },
  async echotake(s) { await take(s, 'Take a paper', BOXES[0].x, BOXES[0].z + 1, { r: 1 }); s.run(0.2); return { length: 2 }; },
  async echoread(s) { await take(s, 'Take a paper', BOXES[0].x, BOXES[0].z + 1, { r: 1 }); s.run(1.6); return { length: 2 }; },
  async echostart(s) { await papers(s, 0); return { length: 3 }; },
  async echoride(s) { await papers(s, 230); return { length: 3, each(t) { s.input.set('KeyW', true); s.input.set('Mouse2', t > 0.5 && t < 0.6); s.input.set('Mouse0', t > 1.4 && t < 1.7); } }; },
  async echocard(s) { await papers(s, 1e4); s.run(0.6); return { length: 3 }; },
  async recordtable(s) { await jobs(s); await take(s, 'Take the record', REC.table.x + 0.6, REC.table.z - 1); s.run(2.4); return { length: 3, each(t) { s.input.set('KeyA', t > 0.6 && t < 1.4); s.input.set('KeyD', t > 2.2); } }; },
  async recordthrow(s) { await jobs(s); await fresh(s, REC.dog.x + 3, REC.dog.z + 5, 0.4); for (let i = 0; i < 1500 && s.game.prompts.current?.label !== 'Throw it'; i++) s.frame(); s.tap('KeyE'); s.run(0.4); return { length: 2.2, each(t) { s.input.set('Space', t > 0.1 && t < 0.9); } }; },
  async recordpool(s) { await jobs(s); await take(s, 'Sit down', REC.pool.x + 0.4, REC.pool.z); return { length: 3 }; },
  async recorddrum(s) { await jobs(s, 3); await take(s, 'Give Dez the hubcap', REC.drum.x + 1.9, REC.drum.z + 0.3); return { length: 3 }; },
  async recordladder(s) { await jobs(s); const q = REC.ladder; await fresh(s, q.x - q.nx * 0.9, q.z - q.nz * 0.9); for (let i = 0; i < 900 && s.game.prompts.current?.label !== 'Climb up'; i++) { s.frame(); await pause(2); } s.tap('KeyE'); s.run(0.6); return { length: 2 }; },
  async recordcount(s) { await jobs(s, 1, 2, 3, 4, 5, 6, 7); await take(s, 'Count them with Maxine', REC.shop.x + 0.5, REC.shop.z + REC.shop.deep + 1.2); return { length: 4 }; },
  /** A game with Ruth, the hen: her answer to a lamp. */
  async boothsit(s) { await booth(s, 0); s.run(3); return { length: 2 }; },
  async boothcard(s) { await booth(s, 4); shots(s, 3); s.run(1.2); return { length: 3 }; },
  async boothwork(s) { await booth(s, 2); shots(s, 4); s.run(1.6); return { length: 2 }; },
  async boothstrip(s) { await booth(s, 1); shots(s, 4); s.run(8); return { length: 2 }; },
  async boothframe(s) { await booth(s, 6, 'Look at the frame', -0.585); s.run(3); return { length: 2 }; },
  async doublefive(s) { await doubled(s); return { length: 1.9, with: () => [doubles.at(-1).him.root] }; },
  async doubleboot(s) { await doubled(s, true); s.run(1.6); return { length: 6.4, with: () => [doubles.at(-1).him.root] }; },
  async ruth(s) { s.conditions.time = new Date('2026-07-10T13:00:00-05:00'); await s.go(1340.8, 306.0); s.run(1.5); await take(s, 'Challenge Ruth', 1339.8, 307.2, { r: 2 }); s.run(5); s.tap('KeyD'); s.tap('Space'); return { length: 2 }; },
  /** On a bale in the dairy barn at night, eyes shut in the middle of a talk. */
  async moo(s) { s.conditions.time = new Date('2026-07-10T23:00:00-05:00'); await s.go(1358.3, 266.5); s.run(2); const f = 5.8; await fresh(s, 1358.2, 263.9, 0, f + 0.3); s.run(0.4); if (s.game.prompts.current?.label === 'Slide the door open') { s.tap('KeyE'); s.run(1.6); } await take(s, 'Sit down', 1357.6, 257.2, { y: f + 0.3 }); s.input.set('Space', true); s.run(6); return { length: 2 }; },
/** The concert of the seventeen sea lions, some seconds into the song; and the gesture that one gets for it. */
  /** On the step at Roscoe Street, in the middle of the dance, and when the cat comes. */
  /** Over the red stars: on the way up, and when the line has come. */
  async flagup(s, at = 8) { for (let i = 1; i <= 4; i++) s.store.data.counts[`flag:${i}`] = i; s.conditions.time = new Date('2026-06-22T00:30:00-05:00'); const { x, z } = STARS[3]; await take(s, s.store.data.quests.flag ? 'Look from above' : 'Stand in the middle', x, z, { r: 1, y: 40 }); s.run(at, null, 1 / 30); return { length: 4 }; },
  async flagtop(s) { return SCENES.flagup(s, 26); },
  async wedding(s) { Object.assign(s.store.data.counts, { 'ext:coin': 1, 'wedding:due': 0, 'wedding:read': 1, 'wedding:at': 0 }); delete s.store.data.quests.wedding; s.conditions.time = new Date('2026-06-21T23:30:00-05:00'); await take(s, 'Sit down on the step', -2227.0, -2591.7, { r: 1 }); s.game.wedding.t = 80; s.run(1, null, 1 / 30); return { length: 4 }; },
  async weddingcat(s) { await SCENES.wedding(s); s.game.wedding.t = 101; s.run(1, null, 1 / 30); return { length: 4 }; },
  async weddingcard(s) { Object.assign(s.store.data.counts, { 'ext:coin': 1, 'wedding:due': 0 }); delete s.store.data.counts['wedding:read']; delete s.store.data.quests.wedding; s.conditions.time = new Date('2026-06-21T23:30:00-05:00'); await take(s, 'Open the tiny envelope', -2229, -2589.6, { r: 1 }); return { length: 2 }; },
  async sealions(s) { for (let i = 1; i <= 17; i++) s.store.data.counts[`lion:${i}`] = 1; delete s.store.data.quests.seventeen; await s.go(1700, 1300); s.run(0.4); await s.go(1294.5, -184.2, Math.PI); s.run(0.4); if (s.game.prompts.current?.label !== 'Listen') throw new Error(`no concert: ${s.game.prompts.current?.label}`); s.tap('KeyE'); s.run(5); return { length: 4 }; },
  async ork(s) { await fresh(s, 1246, -1500, 0.4); s.store.data.quests.seventeen = 1; s.game.gesture(EMOTES.findIndex((e) => e.id === 'ork')); s.run(1 / 60); return { length: 2.4 }; },
  /** A postcard of 1909: in the hand; with the brown running over the street; and in the middle of the afternoon. */
  async postcard(s) { await fresh(s, 1411.5, 126.4, 1.33); const P = s.game.postcards; P.take(P.cards.find((c) => c.id === 'cafe')); s.run(1); return { length: 3 }; },
  async postcardspill(s) { await SCENES.postcard(s); Object.assign(s.player, { yaw: 1.33, pitch: 0 }); s.tap('Space'); s.run(1.6); return { length: 3 }; },
  async postcardday(s) { await SCENES.postcardspill(s); s.run(8, () => s.game.postcards.now?.phase === 'free'); s.run(2); return { length: 6 }; },
  /** In the lawn chair on Newport Avenue: as July goes out from it, over a burger among the twelve, and as January comes back. */
  async july(s) { await newport(s, 8.4); return { length: 4 }; },
  async julyeat(s) { await newport(s, 58); return { length: 6 }; },
  async julygo(s) { await newport(s, 132); return { length: 12 }; },
  async bottle(s) { await s.go(2146, 601); s.run(4.5); await take(s, 'Pick up the bottle', 2151, 601, { r: 2 }); return { length: 2.5 }; },
  /** The tower strikes, the geese are on their way; and the moment after the last stroke. */
  async thirteen(s) { await at13(s, (k) => k.clock > 25); return { length: 3 }; },
  async thirteenstill(s) { await at13(s, (k) => k.stage === 'met'); return { length: 3 }; },
  /** Up over the backs, and the winder at work. */
  async thirteengeese(s) { await at13(s, (k) => k.stage === 'out'); s.tap('KeyE'); s.run(1.4); const [x, z] = onBacks(1); s.player.place(x, z, UPWARD - Math.PI / 2); s.player.y = clock13.flock.base + 1.2; s.run(0.6); s.input.set('KeyW', true); s.run(0.35); return { length: 1.6, with: () => [s.game.avatar.root, clock13.flock.floors && geese13()] }; },
  /** The last night at the water, three times with the flashlight. Only for the suites: a strip has nothing to show here. */
  async bottleblink(s) { const c = s.conditions; Object.assign(c, { time: new Date('2026-07-10T23:10:00-05:00'), cloud: 0.1, visibility: 16000, rain: 0, wet: 0, wind: [2, 0] }); Object.assign(s.store.data.counts, { 'bottle:n': 6, 'bottle:read': 6, 'bottle:hat': 1 }); await s.go(2146, 601); s.run(4.5); await fresh(s, 2151.4, 601, -Math.PI / 2); s.run(0.4); const l = s.game.prompts.current?.label; if (l !== 'Blink three times') throw new Error(`no light at the water, only: ${l}`); s.tap('KeyE'); s.run(3.6); return { length: 2 }; },
  /** At the fogged window of the L: the finger draws a ring, then a line of its own. And reading the snowman's postcard. */
  async windowseat(s) { await atWindow(s); const W = s.game.trains.seat; s.tap('Digit1'); return { rail: true, length: 2.2, each(t) { if (t > 1.1) { W.fx = 0.9 + 0.2 * Math.cos(t * 6); W.fy = 0.35 + 0.1 * Math.sin(t * 6); } s.input.set('Mouse0', t > 1.2 && t < 2); } }; },
  async windowdraw(s) { await atWindow(s); const W = s.game.trains.seat; s.tap('Digit1'); s.run(5); s.tap('KeyF'); s.run(0.6); s.input.set('Mouse0', true); s.run(0.2, () => { W.fx += 0.01; }); return { rail: true, length: 1 }; },
  async snowcard(s) { const N = s.game.snowman, c = s.conditions, k = s.store.data.counts; c.snowCover = 0.9; k['snowman:stage'] = 2; k['snowman:looks'] = 2; await s.go(1560, 640); s.run(12); for (let i = 0; i < 9 && !(N.here && N.stage === 2); i++) s.run(1); await fresh(s, N.here.x + 1.2, N.here.z + 0.6); s.run(0.2); if (s.game.prompts.current?.label !== 'Take the postcard') throw new Error(`no postcard, only: ${s.game.prompts.current?.label}`); s.tap('KeyE'); s.run(0.4); return { length: 1.5 }; },
  /** In the cab at the Cortland Street bridge: getting in, in the air over the river, and in the river. */
  gap: driving(), gapair: driving(12, () => (D) => D.leap?.part === 'air' && D.leap.air > 0.2), gapwet: driving(18.5, () => (D) => D.phase === 'wet'),
  async bottlethrow(s) { await s.go(2146, 601); s.run(4.5); await take(s, 'Pick up the bottle', 2151, 601, { r: 2 }); s.run(4.7); s.tap('Digit1'); await pause(5); s.run(3.4); return { length: 2.4, each(t) { s.input.set('Space', t > 0.2 && t < 1.05); } }; },
// `skip`: the throw and what follows; `skippick`: down for a stone; `skipaway`: over the shoulder with it; `skipglad`: a good one, from the last hop on; `skipturn`: aiming to the left and to the right
  skip: skipping('lagoon'), skippick: skipping('lagoon', 'pick'), skipaway: skipping('lagoon', 'away'), skipglad: skipping('lagoon', 'glad'), skipturn: skipping('lagoon', 'turn'),
  async fish(s) { await fresh(s, 1640, 120, -Math.PI / 2); const P = s.player; for (let i = 0; i < 60 && !s.world.surface(P.x + 1.8, P.z).water; i++) s.hold(['KeyW'], 0.1); s.run(3, () => s.game.prompts.current?.label === 'Fish here'); if (s.game.prompts.current?.label !== 'Fish here') throw new Error(`no fishing at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}: ${s.game.prompts.current?.label}`); s.tap('KeyE'); s.run(1.5); return { length: 3, each(t) { s.input.set('Space', t > 0.3 && t < 1.2); } }; },
  fishcast: angling(3, null, (t, h) => h.hold(t > 0.2 && t < 1.3)),
  fishwait: angling(40, null, (t, h) => h.hold(t > 0.2 && t < 1.3)),
  fishsit: angling(6, (h) => { h.cast(); h.a.plan.at = h.a.t + 4.2; h.a.plan.nibbles = []; h.F.dull = 16; h.a.t = 3; h.a.plan.at = 7.4; }, (t, h) => h.hold(h.a.biting && h.a.t > h.a.plan.at + 0.3)),
  fishheavy: angling(7, (h) => { h.cast(0.8); h.hook('chinook'); }, (t, h) => h.play()),
  fishjump: angling(2.6, (h) => { h.cast(0.8); h.hook('coho', 1.2); h.until(() => { h.play(); return h.a.fish?.move.name === 'run'; }); }, (t, h) => { if (t > 0.9 && t < 0.92 && h.a.fish) h.a.fish.left = 0; h.a.o.rnd = t > 0.85 && t < 0.95 ? () => 0.1 : h.d; h.play(); }),
  fishland: angling(5.4, (h) => { h.cast(0.5); h.hook('coho', 1.1); h.land(); }, () => {}),
  fishhand: angling(5, (h) => { h.cast(0.5); h.hook('coho', 1.1); h.land(); h.s.run(2.4); }, (t, h) => { if (t > 0.1 && t < 0.13) h.s.tap('KeyC'); }),
  fishsmall: angling(5, (h) => { h.cast(0.4); h.hook('perch'); }, (t, h) => h.play()),
  fishround: angling(2.6, (h) => { h.s.store.data.fish.tackle = 'lure'; h.s.run(0.1); h.cast(0.4); const q = kind('pike'), w = h.a.swim; w.who = { what: { kind: q, junk: null, len: 26, lb: 4.2 }, taste: 'stop', keen: 0.1 }; w.at = 0; w.f = 0.7; w.d = 3.4; h.hold(true); h.until(() => h.a.phase === 'round', 5); h.hold(false); h.a.o.rnd = () => 0.2; }, (t, h) => { const k = h.a.phase === 'round' ? Math.floor(t / 0.3) % 2 : -1; h.s.input.set('KeyA', k === 0); h.s.input.set('KeyD', k === 1); if (h.a.fish) h.play(); }),
  icesit: icing(4, null, (t, h) => { h.s.input.set('KeyE', t > 0.1 && t < 0.2 && !h.F.angler); }),
  icejig: icing(2.4, (h) => h.sit(), (t, h) => h.hold([0.3, 1.2].some((k) => t > k && t < k + 0.06))),
  iceperch: icing(4.6, (h) => { h.sit(); h.bites('perch'); h.F.angler.fish.energy = 0; h.until(() => { h.play(); return h.F.angler.phase === 'land'; }); }, (t, h) => h.play()),
  icetrout: icing(4.6, (h) => { h.sit(); h.bites('brown'); h.F.angler.fish.energy = 0; h.until(() => { h.play(); return h.F.angler.phase === 'land'; }); }, (t, h) => h.play()),
  /** Half way through the ice with the hand auger. */
  async icedrill(s) { s.conditions.time = new Date('2026-12-20T18:00:00-06:00'); await fresh(s, 1290, -1069.5, -1.2, 0.18); s.run(1.5); s.tap('KeyE'); s.input.set('Space', true); s.run(1.4); s.input.set('Space', false); s.run(0.2); },
  /** A derby at the lake wall, the first line in the water. */
  async fishderby(s) { await fresh(s, 1578.5, -1096, -1.57); s.run(2.6); s.tap('KeyE'); s.run(1.6); s.input.set('Space', true); s.run(0.8); s.input.set('Space', false); s.run(2.5); },
  /** The smelt in April, the net on its way up. */
  async smelt(s) { s.conditions.time = new Date('2027-04-22T21:10:00-05:00'); await fresh(s, 1578.9, -1104, -1.57); s.run(1.6); s.tap('KeyE'); s.run(0.4); s.input.set('Space', true); s.run(0.6); s.input.set('Space', false); },
  /** A few seconds into the first laps, in a borrowed motorboat. */
  async race(s) { await fresh(s, 1500, 520); s.game.races.begin('oval', false); for (let i = 0; i < 4000 && s.game.races.on?.state !== 'run'; i++) { s.frame(1 / 30); if (i % 10 === 0) await pause(); } keys(s, ['KeyW']); s.run(2.5); return { length: 2 }; },
  /** In a lent seaplane, from the mechanic at the jetty: the first flight, down on the star, sixty seconds of tricks. */
  ...Object.fromEntries(['lesson', 'star', 'stunts'].map((id, i) => [id, async (s) => { const l = s.game.locals.list.find((q) => q.name === 'Lucille'); l.hours = undefined; await take(s, 'Talk to Lucille', l.x, l.z, { r: 3 }); for (let k = 0; k < 60 && !s.game.asking; k++) { s.run(0.2); await pause(2); } s.tap(`Digit${i + 1}`); for (let k = 0; k < 3000 && !s.game.act; k++) { s.frame(); if (k % 5 === 0) await pause(1); } keys(s, ['KeyW']); s.run(4); return { length: 2, with: () => [s.garage.current.model.root] }; }])),
  // people one can talk to
  lorna: local('lorna', 9), bruno: local('bruno'), paula: local('paula'), walt: local('walt'), casimir: local('casimir'), marta: local('marta'), vern: local('vern'),
  // seats and the like
  /** A bench at North Pond: from its front, from behind round its end, sitting, and up again. */
  async bench(s) { await fresh(s, 966.9, -1024.5, 1.2); s.run(0.6); s.tap('KeyE'); return { length: 2.6 }; },
  async benchback(s) { await fresh(s, 964.9, -1024.4, -1.5); s.run(0.6); s.tap('KeyE'); return { length: 3 }; },
  async benchsit(s) { await fresh(s, 967.0, -1024.2, 1.2); s.run(0.6); s.tap('KeyE'); s.run(4); return { length: 6, each: (t) => { s.player.yaw = -1.64 + 0.9 * Math.sin(t); } }; },
  async benchup(s) { await fresh(s, 967.0, -1024.2, 1.2); s.run(0.6); s.tap('KeyE'); s.run(4); s.tap('KeyE'); return { length: 1.5 }; },
  async benchwalk(s) { await fresh(s, 967.0, -1024.2, 1.2); s.run(0.6); s.tap('KeyE'); s.run(4); keys(s, ['KeyW']); return { length: 1.4 }; },
  async eyesbench(s) { await fresh(s, 967.0, -1024.2, 1.2); s.store.data.camera.foot = 'first'; s.run(0.6); s.tap('KeyE'); return { length: 3, each: (t) => { if (t > 2) s.player.pitch = -1; } }; },
  async seatdown(s) { const [x, z, y] = seat(); await take(s, 'Take a seat', x, z, { y: y + 0.3, r: 1.5 }); return { length: 1.2 }; },
  async seat(s) { const [x, z, y] = seat(); await take(s, 'Take a seat', x, z, { y: y + 0.3, r: 1.5 }); s.run(1.2); return { length: 2 }; },
  async loft(s) { const [x, z] = boardAt(3.7, -2.3); await take(s, 'Climb into the scoreboard', x, z, { y: DECK_Y + 0.3 }); s.run(1); return { length: 1.6 }; },
  async wieners(s) { const c = Math.cos(STAND.a), n = Math.sin(STAND.a), [x, z] = [1.4, -8]; await take(s, 'Order', STAND.x + x * c + z * n, STAND.z - x * n + z * c, { r: 2, answer: 3 }); for (let i = 0; i < 4 && !s.game.avatar.held; i++) { s.tap('Digit1'); await pause(5); s.run(0.1); } s.run(1); return { length: 2 }; },
  async swing(s) { await take(s, 'Sit on the swing', -1550.5, 662, { r: 2.5 }); keys(s, ['KeyW']); s.run(4); return { length: 2.4 }; },
  async slide(s) { const g = s.world.surface(-1551.4, 674.4).y; await take(s, 'Slide down', -1550.9, 674.4, { y: g + 2.2, r: 1.2 }); return { length: 2 }; },
  async towel(s) { const [x, z] = TOWELS[0]; await take(s, 'Sit on the towel', x, z); s.run(0.6); return { length: 1.5 }; },
  async guard(s) { const [x, z] = CHAIRS[0]; await take(s, 'Climb the lifeguard chair', x, z, { r: 2 }); s.run(0.6); return { length: 1.5 }; },
  async lounger(s) { await take(s, 'Lie back', SHIP.x, SHIP.z, { y: SHIP.y + 5.5, r: 30 }); s.run(0.6); return { length: 1.5 }; },
  async stool(s) { await take(s, 'Sit down', SHIP.x, SHIP.z, { y: SHIP.y + 5.5, r: 30 }); s.run(0.6); return { length: 1.5 }; },
  /** The lift of The Robey, the little door of its lantern, a hand over the city, and something it puts down there. */
  async tablelift(s) { await take(s, 'Elevator to the roof', -2337.8, 1048.4, { y: 6.2, r: 1.2 }); s.run(0.4); return { length: 1.2 }; },
  async tabledoor(s) { const T = await inLantern(s); T.swap(false); T.stand(s.player, -1.45, -0.5, 61.35, -1.2); s.run(0.2); s.tap('KeyE'); if (!s.game.act) throw new Error('no way in'); s.run(1.6); return { length: 1.6 }; },
  async tablereach(s) { await atTable(s, null); s.input.set('KeyW', true); s.run(1); s.input.set('KeyW', false); return { length: 3 }; },
  async tableput(s) { await atTable(s, 'duck'); s.input.set('KeyW', true); s.run(1.2); s.input.set('KeyW', false); s.run(0.3); s.tap('Space'); s.run(0.9); return { length: 1.4 }; },
  async helm(s) { await take(s, 'Take the wheel', SHIP.x + 29.5 * Math.cos(SHIP.a), SHIP.z - 29.5 * Math.sin(SHIP.a), { y: SHIP.y + 6, r: 4 }); keys(s, ['KeyA']); s.run(0.5); return { length: 2 }; },
  // The audience of the Music Box: two who came together, before the film, at a joke and at the end; and the organist.
  async audience(s) { return house(s, 0, 0, 8); }, async audiencejoke(s) { return house(s, 0, 40.0, 4); }, async audienceclap(s) { return house(s, 0, 19.6, 6); }, async corn(s) { return house(s, 2, 30, 6); }, async organist(s) { return house(s, -1, 9, 5); },
  async cinema(s) { await take(s, 'Buy a ticket', HOUSE.x + BOOTH.x, HOUSE.z + BOOTH.z, { y: HOUSE.y, r: 3 }).catch(() => { /* has one */ }); s.run(25); await pause(20); await take(s, 'Take a seat', HOUSE.x + MID, HOUSE.z + 18, { y: HOUSE.y, r: 2.5 }); s.run(1); return { length: 2 }; },
  async milk(s) { await fresh(s, 1358, 262); s.run(1); await take(s, 'Milk the cow', 1358.7, 252.6, { y: 6.1, r: 2.5 }); s.run(0.8); return { length: 1.6, each(t) { s.input.set('KeyA', t % 0.8 < 0.1); s.input.set('KeyD', t % 0.8 > 0.4 && t % 0.8 < 0.5); } }; },
  async carousel(s) { await take(s, 'Ride the', CAROUSEL.x, CAROUSEL.z, { y: CAROUSEL.y + 0.5, r: 8.5 }); s.run(2); return { length: 1.5 }; },
  // The band that waits at the light on Fullerton, on its way, in a ring, at the lake, and on its way home.
  async paradewait(s) { await band(s, false); return { length: 3 }; }, async parade(s) { await band(s); return { length: 3 }; }, async parademark(s) { await band(s); s.input.clear(); s.run(2.5); return { length: 3 }; },
  async paradetalk(s) { await concert(s); s.run(6); return { length: 3 }; },
  async paradelake(s) { await concert(s); s.run(22); return { length: 4 }; }, async paradehome(s) { await concert(s); for (let i = 0; i < 80 && s.game.parade.state !== 'home'; i++) s.run(1); s.run(4); return { length: 4 }; },
  // Begun and played for a moment, for the suites that break things off.
  /** The chair in center field: the blanket goes up; the years; the rain; the flag. */
  async zero(s) { return zero(s, 2.2); }, async zeroyears(s) { return zero(s, 55); }, async zerorain(s) { return zero(s, 78); }, async zeroflag(s) { return zero(s, 102); },
  async ninth(s) { await take(s, 'The ninth', 536, -3847, { r: 2 }); s.run(3); return { length: 2 }; },
  async upperdeck(s) { const [x, z] = at(PLATFORM.k, 0.5); await take(s, 'Ten balls at the flags', x, z, { y: PLATFORM.y + 0.1, r: 2 }); s.run(3); return { length: 2 }; },
  async nightshift(s) { s.conditions.time = new Date('2026-06-21T01:00:00-05:00'); const [x, , z] = HUT.world(1.35, 0, -8.95); await fresh(s, x, z); s.run(1); await take(s, 'Put on the paper hat', x, z, { r: 1.2 }); s.run(5); return { length: 2 }; },
};
