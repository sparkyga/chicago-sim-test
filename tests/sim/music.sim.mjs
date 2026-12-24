// The soundtrack: which song comes when, how much music and how much silence there is, what stops a song. No sound is made.
import { boot, dice, suite } from './boot.mjs';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fit, Jukebox, SONGS } from '../../src/core/music';
import { dayTags, hint, hourTags, Soundtrack } from '../../src/game/soundtrack';
import { chicago } from '../../src/core/clock';

const t = suite('music'), root = process.env.SIM_ROOT;
/** A player that makes no sound: songs last as long as they say. */
class Fake { s = null; at = 0; over = false; log = []; volume = 1; tick(dt) { if (this.s && (this.at += dt) >= this.s.seconds) this.over = true; } play(s) { this.s = s; this.at = 0; this.over = false; this.log.push(s.id); } stop(sec) { this.log.push(`stop ${sec}`); this.s = null; this.at = 0; this.over = false; } }
const at = (o = {}) => ({ where: {}, hour: { day: 1 }, sky: { clear: 1 }, days: { summer: 1 }, doing: 'walk', ...o });

// ------------------------------------------------- the songs themselves --
const KNOWN = { where: 'lake park home busy river rail air water', hour: 'dawn day gold night late', sky: 'clear cloud rain snow storm fog heat', days: 'spring summer autumn winter holidays firstsnow opening', doing: 'walk ride fish game race' };
const odd = SONGS.flatMap((s) => Object.entries(KNOWN).flatMap(([k, l]) => Object.keys(s[k] ?? {}).filter((n) => !l.split(' ').includes(n)).map((n) => `${s.id}: ${n}`)));
t.ok(SONGS.length >= 2 && !odd.length && SONGS.every((s) => s.title && s.seconds > 60 && s.seconds < 340), `${SONGS.length} songs with places and hours the game knows${odd.length ? `: ${odd}` : ''}`);
const files = readdirSync(`${root}/public/music`), size = files.reduce((n, f) => n + statSync(`${root}/public/music/${f}`).size, 0) / 1e6;
t.ok(SONGS.every((s) => files.includes(`${s.id}.mp3`)) && files.length === SONGS.length && size < 72 && files.every((f) => readFileSync(`${root}/public/music/${f}`).subarray(0, 3).toString() === 'ID3'), `each has its file, none is left over, ${size.toFixed(1)} MB in all`);

// -------------------------------------------------------------- choosing --
const song = (id, o = {}) => ({ id, title: id, seconds: 180, ...o });
t.ok(fit(song('a', { where: { lake: 1 } }), at({ where: { lake: 0.9 } }), 5) > 2 && fit(song('a', { where: { lake: 1 } }), at({ where: { home: 1 } }), 5) === 0 && fit(song('a'), at(), 5) === 1, 'the right place makes a song likelier, the wrong one keeps it out, none named does not matter');
t.ok(fit(song('a', { hour: { night: 1 } }), at(), 5, true) === 0 && fit(song('a', { where: { rail: 1 } }), at(), 5, true) > 0, 'when nothing fits the place is forgiven, the hour is not');
t.ok(!fit(song('a', { after: 60 }), at(), 59) && fit(song('a', { after: 60 }), at(), 61) > 0, 'some come only after an hour');
t.ok(fit(song('a', { early: true }), at(), 5) > fit(song('a', { early: true }), at(), 45), 'the friendly ones come early');
t.ok(!fit(song('a', { doing: { race: 1 } }), at(), 5) && !fit(song('a'), at({ doing: 'race' }), 5) && fit(song('a', { doing: { race: 1 }, where: { water: 1 } }), at({ doing: 'race' }), 5) > 0, 'races have their own songs, and only races');

const by = Object.fromEntries(SONGS.map((s) => [s.id, hint(s)]));
t.ok(by['first-light'] === 'By the lake, at dawn' && by['late-train'] === 'On the L, at night' && by['lake-effect'] === 'When it snows' && by['full-ahead'] === 'In a race, on the water' && hint(song('d', { disc: true })).startsWith('On a record'), `the journal says where to listen: ${Object.values(by).join('; ')}`);

/** A library as large as the real one will be, and a day in the city. */
const lib = [];
for (const w of ['lake', 'park', 'home', 'busy', 'river']) for (const h of [{ day: 1, dawn: 0.5 }, { night: 1, gold: 0.5 }]) lib.push(song(`${w}-${Object.keys(h)[0]}`, { where: { [w]: 1 }, hour: h }));
lib.push(song('any1'), song('any2'), song('any3'), song('late', { hour: { late: 1 } }), song('rain', { sky: { rain: 1 } }), song('snow', { sky: { snow: 1 } }), song('air', { where: { air: 1 } }), song('water', { where: { water: 1 } }), song('rail', { where: { rail: 1 } }), song('race', { doing: { race: 1 } }), song('race2', { doing: { race: 1 } }), song('long', { after: 60 }), song('odd', { rare: 0.1 }), song('disc', { disc: true }));
const play = (hours, scene, o = {}) => {
  const f = new Fake(), B = new Jukebox(lib, f, (s) => !!o.found?.includes(s.id), dice(o.seed ?? 7)), gaps = [], starts = [];
  Object.assign(B, o.set ?? {});
  let quiet = 0, music = 0;
  B.onStart = (s) => { gaps.push(quiet); starts.push(s.id); quiet = 0; };
  for (let i = 0; i < hours * 3600 * 4; i++) { const h = i / 14400; f.tick(0.25); B.update(0.25, () => scene(h), o.mine?.(h) ?? false); if (B.now) music += 0.25; else quiet += 0.25; }
  return { B, f, gaps, starts, share: music / (hours * 3600), first: gaps[0] };
};
const PLACES = ['lake', 'park', 'home', 'busy', 'river'], roam = (h) => at({ where: { [PLACES[Math.floor(h * 6) % 5]]: 1 }, hour: h % 24 < 12 ? { day: 1 } : { night: 1 } });
const day = play(24, roam), near = (l, n) => l.every((s, i) => !l.slice(Math.max(0, i - n), i).includes(s));
t.ok(day.first >= 60 && day.first <= 135, `nothing in the first minute (${day.first.toFixed(0)} s)`);
t.ok(near(day.starts, 8), `never one of the last eight again, in ${day.starts.length} songs of a day`);
t.ok(day.gaps.slice(1).every((s) => s >= 55 && s < 520) && day.share > 0.35 && day.share < 0.65, `music for ${(day.share * 100).toFixed(0)} % of the time, quiet for ${Math.min(...day.gaps.slice(1)).toFixed(0)} to ${Math.max(...day.gaps).toFixed(0)} s in between`);
const night = day.starts.slice(day.starts.length / 2);
t.ok(!day.starts.some((s) => /^(race|disc|rain|snow|late)/.test(s)) && day.starts.slice(0, 5).every((s) => !/night/.test(s)) && night.some((s) => /night/.test(s)), 'no races, no rain, no records that were not found, night songs at night');
t.ok(day.starts.filter((s) => s === 'odd').length < day.starts.filter((s) => s === 'any1').length, 'a rare one is rare');
{ // Two hours at a place where only three songs fit: never silent for good, never one of the last two.
  const own = [song('n1', { hour: { night: 1 } }), song('n2', { hour: { night: 1 } }), song('n3', { hour: { night: 1 } }), song('d1', { hour: { day: 1 } })], f = new Fake(), B = new Jukebox(own, f, () => true, dice(5)), l = []; let quiet = 0, most = 0;
  B.onStart = (s) => l.push(s.id);
  for (let i = 0; i < 4 * 7200; i++) { f.tick(0.25); B.update(0.25, () => at({ hour: { night: 1 } })); if (B.now) quiet = 0; else most = Math.max(most, quiet += 0.25); }
  t.ok(l.length > 9 && near(l, 2) && !l.includes('d1') && most < 780, `where only three songs fit they come round after a longer silence (${l.length} in two hours, ${Math.round(most)} s quiet at most)`);
}
const few = play(24, roam, { set: { often: 'rare' } }), much = play(6, roam, { set: { often: 'always' } });
t.ok(few.share < day.share - 0.1 && much.share > 0.9, `now and then ${(few.share * 100).toFixed(0)} %, always ${(much.share * 100).toFixed(0)} %`);
t.ok(play(3, roam, { set: { on: false } }).starts.length === 0, 'off is off');
t.ok(play(24, roam, { found: ['disc'] }).starts.includes('disc'), 'a record that was found joins in');
{ // A race begins two minutes into a song and lasts four minutes.
  const r = play(0.5, (h) => at({ where: { water: 1 }, doing: h > 0.12 && h < 0.18 ? 'race' : 'walk' }), { set: { often: 'always' } }), i = r.f.log.findIndex((s) => /^race/.test(s));
  t.ok(i > 0 && /^stop/.test(r.f.log[i - 1]) && r.starts.filter((s) => /^race/.test(s)).length >= 1 && /^stop/.test(r.f.log[r.f.log.findLastIndex((s) => /^race/.test(s)) + 1]), `a race cuts in and its song leaves with it (${r.f.log.join(', ')})`);
  const w = play(0.4, () => at({ where: { lake: 1 } }), { set: { often: 'always' }, mine: (h) => h > 0.02 && h < 0.1 });
  const k = w.f.log.findIndex((s) => /^stop/.test(s)); t.ok(k > 0 && w.starts.length > k, `a hall with music of its own is left alone (${w.f.log.slice(0, 4).join(', ')})`);
  const moved = play(0.09, (h) => at({ where: h < 0.03 ? { lake: 1 } : { rail: 1 }, hour: h < 0.03 ? { day: 1 } : { night: 1 } }), { set: { often: 'always' } }); t.ok(!moved.f.log.some((s) => /^stop/.test(s)), 'otherwise a song may play to its end, wherever one goes');
}

// --------------------------------------------------------------- the day --
const H = (h, m = 0) => Object.keys(hourTags(chicago(2026, 6, 21, h, m))).sort().join('+');
t.ok(H(5, 0) === 'dawn' && H(13) === 'day' && /gold/.test(H(19, 50)) && H(22, 30) === 'night' && /late/.test(H(2, 30)) && H(4) !== '', `hours of a June day: 5:00 ${H(5)}, 13:00 ${H(13)}, 19:50 ${H(19, 50)}, 22:30 ${H(22, 30)}, 2:30 ${H(2, 30)}, 4:00 ${H(4)}`);
let blank = 0; for (const m of [1, 4, 6, 9, 12]) for (let h = 0; h < 24; h++) for (const q of [0, 30]) if (!Object.keys(hourTags(chicago(2026, m, 15, h, q))).length) blank++;
t.ok(!blank, 'every half hour of the year has a name');
t.ok(dayTags(chicago(2026, 12, 24, 12), true).holidays && dayTags(chicago(2026, 12, 24, 12), true).firstsnow && dayTags(chicago(2026, 4, 2, 12), false).opening && !dayTags(chicago(2026, 7, 2, 12), false).holidays, 'holidays, first snow, opening day');

// ---------------------------------------------------------- in the city --
const s = await boot({ radius: 200, time: '2026-06-21T14:00:00-05:00' }), G = s.game, f = new Fake(), M = new Soundtrack(G, f, dice(3));
const top = (o) => Object.entries(o.where).sort((a, b) => b[1] - a[1])[0][0], seen = {};
for (const [name, x, z] of [['lake', 2150, 640], ['park', 1400, -400], ['home', -900, -900], ['busy', -520, -3040]]) { await s.go(x, z); s.run(0.5); const q = M.scene(); seen[name] = `${top(q)} ${JSON.stringify(Object.fromEntries(Object.entries(q.where).map(([k, v]) => [k, +v.toFixed(2)])))}`; }
t.ok(Object.entries(seen).every(([k, v]) => v.startsWith(k)), `places are told apart: ${Object.entries(seen).map(([k, v]) => `${k} -> ${v}`).join('; ')}`);
s.conditions.rain = 0.5; t.ok(M.scene().sky.rain === 1 && !M.scene().sky.clear, 'rain is rain'); s.conditions.rain = 0;
G.act = { title: 'Fishing', update() {} }; const fish = M.scene().doing; G.act = { title: 'Shooting hoops', update() {} }; const hoops = M.scene().doing; G.act = { title: 'Boat', music: 'race', update() {} }; const race = M.scene().doing; G.act = null;
t.ok(fish === 'fish' && hoops === 'game' && race === 'race' && M.scene().doing === 'walk', 'fishing, games and races are noticed');
let ducked = 0; f.duck = (n) => { ducked = n; }; G.hud.line('Rosa', 'Hello.'); t.ok(ducked > 1, 'it steps back while somebody speaks');
M.box.play(SONGS[0].id); s.run(1); f.at = 25; s.run(1);
t.ok(M.found(SONGS[0].id) && G.pages.get('music').count() === `1 of ${SONGS.length}`, 'a song that was heard is kept');
t.ok(!M.unlock(SONGS[0].id) && !M.unlock('nothing') && M.unlock(SONGS[1].id) && M.box.now.id === SONGS[1].id, 'a record can be found once, and plays');
{ const was = M.box.now, s = M.box.next(M.scene()); t.ok(s && s !== was && M.box.now === s, 'Next always finds another one'); }
const desk = { again() {}, show() {}, close() {}, toggle: () => null, slide: () => null, pick: () => null, line: () => null }; G.pages.get('music').build(desk); G.options.get('music').build(desk);
G.settings.music = false; G.applySettings(); M.box.stop(M.scene()); s.run(200, null, 0.5); t.ok(!M.box.now, 'no music when it is switched off'); G.settings.music = true; G.applySettings();
// A real walk with the songs there are now, none heard yet: nothing breaks and something plays.
{ let n = 0; M.box.recent = []; const was = M.box.onStart; M.box.onStart = (q) => { n++; was(q); }; for (let i = 0; i < 2400; i++) { f.tick(1); M.box.update(1, () => M.scene()); } t.ok(n > 0, `${n} of the ${SONGS.length} real songs in 40 minutes beside Wrigley Field`); }
t.done();
