// The soundtrack: which song comes when, how much music and how much silence there is, what stops a song. No sound is made.
import { boot, dice, suite } from './boot.mjs';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fit, Jukebox, SONGS } from '../../src/core/music';
import { dayTags, eve, hint, hourTags, Soundtrack } from '../../src/game/soundtrack';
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
t.ok(SONGS.every((s) => files.includes(`${s.id}.mp3`)) && files.length === SONGS.length && files.every((f) => readFileSync(`${root}/public/music/${f}`).subarray(0, 3).toString() === 'ID3'), 'each has its file, none is left over');
const most = Math.max(...files.map((f) => statSync(`${root}/public/music/${f}`).size)) / 1e6; // a player loads one song at a time, so what counts is the song; all together they only cost room
t.ok(size / files.length < 2.5 && most < 3.6 && size < 80, `${size.toFixed(1)} MB in all, ${(size / files.length).toFixed(2)} a song, ${most.toFixed(1)} the largest`);

// -------------------------------------------------------------- choosing --
const song = (id, o = {}) => ({ id, title: id, seconds: 180, ...o });
t.ok(fit(song('a', { where: { lake: 1 } }), at({ where: { lake: 0.9 } }), 5) > 2 && fit(song('a', { where: { lake: 1 } }), at({ where: { home: 1 } }), 5) === 0 && fit(song('a'), at(), 5) === 1, 'the right place makes a song likelier, the wrong one keeps it out, none named does not matter');
t.ok(fit(song('a', { hour: { night: 1 } }), at(), 5, 2) === 0 && fit(song('a', { where: { rail: 1 } }), at(), 5, 1) > 0, 'when nothing fits the place is forgiven, the hour is not');
{ const wet = at({ sky: { rain: 1 } }), fair = song('a', { sky: { clear: 1, cloud: 1 } }), rainy = song('b', { sky: { rain: 1 } }); t.ok(!fit(fair, wet, 5, 1) && fit(fair, wet, 5, 2) > 0 && !fit(rainy, at(), 5, 2), 'a song for fair weather may be heard in the rain if need be, one for the rain never in the sun'); }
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
{ // The songs there really are, six hours in one place: it never dries up, and no song twice in a row unless it is the only one.
  const long = (scene, often = 'often') => { const f = new Fake(), B = new Jukebox(SONGS, f, () => false, dice(11)), l = []; B.often = often; let quiet = 0, most = 0; B.onStart = (s) => l.push(s.id); for (let i = 0; i < 6 * 3600 * 2; i++) { f.tick(0.5); B.update(0.5, () => scene); if (B.now) quiet = 0; else most = Math.max(most, quiet += 0.5); } return { l, most, twice: l.filter((s, i) => s === l[i - 1]).length }; };
  const cases = { rain: at({ where: { home: 1 }, sky: { rain: 1 }, days: { autumn: 1 } }), snow: at({ where: { home: 1 }, sky: { snow: 1 }, days: { winter: 1 } }), night: at({ where: { busy: 1 }, hour: { night: 1 } }), late: at({ where: { home: 1 }, hour: { late: 1, night: 0.4 } }), fog: at({ where: { lake: 1 }, hour: { dawn: 1 }, sky: { fog: 1 } }), boat: at({ where: { water: 1 }, doing: 'ride' }), rail: at({ where: { rail: 1 }, doing: 'ride' }), fish: at({ where: { park: 1 }, doing: 'fish' }) };
  const got = Object.entries(cases).map(([n, c]) => [n, long(c)]), dry = got.filter(([, r]) => r.l.length < 22 || r.most > 900 || r.twice);
  t.ok(!dry.length, `six hours in one place never run dry: ${got.map(([n, r]) => `${n} ${r.l.length} songs, ${new Set(r.l).size} different, ${Math.round(r.most)} s quiet at most`).join('; ')}`);
  const a = long(cases.rain, 'always'); t.ok(!a.twice && new Set(a.l).size > 1, `with music always on, the rain does not play one song ${a.l.length} times (${new Set(a.l).size} different)`);
}
{ // Without a network: no titles, and a try a minute at most.
  const f = new Fake(), B = new Jukebox(lib, f, () => false, dice(2)); let tries = 0, titles = 0; B.often = 'always'; f.play = () => { tries++; f.at = 0; f.over = true; }; B.onSound = () => titles++;
  for (let i = 0; i < 4 * 600; i++) B.update(0.25, () => at()); t.ok(!titles && tries > 5 && tries < 12 && !B.recent.length, `offline nothing is announced and it does not hammer (${tries} tries in ten minutes)`);
}
{ // The slider at zero for a moment, and for longer. Off means off, also for a song that was picked. Stop in a race.
  const f = new Fake(), B = new Jukebox(lib, f, () => true, dice(3)); let ends = 0, rests = 0; B.often = 'always'; B.onEnd = () => ends++; f.rest = () => { rests++; f.s = null; f.over = false; };
  const run = (s, scene = () => at()) => { for (let i = 0; i < s * 4; i++) { f.tick(0.25); B.update(0.25, scene); } };
  run(20); const was = B.now; B.mute = true; run(1); B.mute = false; run(1); const kept = B.now === was; B.mute = true; run(12); const gone = !B.now; run(60); const still = !B.now; B.mute = false; run(8);
  t.ok(kept && gone && still && B.now, 'a volume slider dragged through zero does not end the song, zero for longer does, and it comes back');
  run(400); t.ok(rests > 0 && ends > rests, 'a song that is over is let go of, and the page hears of it');
  const race = () => at({ doing: 'race' }); run(6, race); const raced = /^race/.test(B.now?.id ?? ''); B.stop(race()); run(120, race); const quiet = !B.now; run(1); run(6, race); t.ok(raced && quiet && /^race/.test(B.now?.id ?? ''), 'Stop in a race lasts until that race is over');
}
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
{ // Whoever races for half an hour hears the songs for it in turn, without a wait between them.
  const f = new Fake(), B = new Jukebox(SONGS, f, () => false, dice(5)), l = []; let quiet = 0, most = 0; B.onStart = (q) => l.push(q.id);
  for (let i = 0; i < 3600; i++) { f.tick(0.5); B.update(0.5, () => at({ where: { water: 1 }, doing: 'race' })); quiet = B.now ? 0 : quiet + 0.5; most = Math.max(most, quiet); }
  const own = SONGS.filter((q) => q.doing?.race).length; t.ok(own > 1 && new Set(l).size === own && l.every((q, i) => q !== l[i - 1]) && most < 3, `half an hour of races: ${own} songs take turns, ${l.length} in all, ${most} s between them at most`);
}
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
G.act = { title: 'Fishing', update() {} }; const fish = M.scene().doing; G.act = { title: 'Derby', game: 'fishderby', update() {} }; const derby = M.scene().doing; G.act = { title: 'Shooting hoops', update() {} }; const hoops = M.scene().doing; G.act = { title: 'Boat', music: 'race', update() {} }; const race = M.scene().doing; G.act = null;
t.ok(fish === 'fish' && derby === 'fish' && hoops === 'game' && race === 'race' && M.scene().doing === 'walk', 'fishing, games and races are noticed');
let ducked = 0; f.duck = (n) => { ducked = n; }; G.hud.line('Rosa', 'Hello.'); t.ok(ducked > 1, 'it steps back while somebody speaks');
M.box.play(SONGS[0].id); s.run(1); f.at = 25; s.run(1);
t.ok(M.found(SONGS[0].id) && G.pages.get('music').count() === `1 of ${SONGS.length}`, 'a song that was heard is kept');
t.ok(!M.unlock(SONGS[0].id) && !M.unlock('nothing') && M.unlock(SONGS[1].id) && M.box.now.id === SONGS[1].id, 'a record can be found once, and plays');
{ const was = M.box.now, s = M.box.next(M.scene()); t.ok(s && s !== was && M.box.now === s, 'Next always finds another one'); }
{ // The soundtrack in the game: trains, timed runs, off, the title.
  const act = { title: 'Red Line', why: 'You are on a train', keys: [], update() {} }, inside = G.inside; let dull = null; f.update = (room) => { dull = room; }; f.at = 0;
  G.act = act; G.inside = { keep: 0.46 }; M.box.play(SONGS[0].id); M.box.chosen = false; M.from = false; s.run(0.2); const train = dull; G.act = null; G.inside = { keep: 0.1 }; M.update(0.1); const hall = dull; G.inside = inside; t.ok(train === false && hall === true, 'the L does not muffle the song that plays in it, a hall does');
  let on = 'race'; M.ask.push(() => on); const run = M.scene().doing; on = null; t.ok(run === 'race' && M.scene().doing === 'walk', 'a run against the clock counts as a race');
  const sign = M.sign; M.box.play(SONGS[2].id); f.at = 0; M.update(0.1); const early = sign.childElementCount ?? sign.children.length; f.at = 1; M.update(0.1); const shown = sign.children.length; t.ok(!early && shown === 1, 'the title waits for the first sound');
  G.settings.music = false; G.applySettings(); M.update(0.1); const off = !M.box.now; G.settings.music = true; G.applySettings(); t.ok(off, 'switching music off also ends a song that was picked by hand');
}
{ // A real race: its song comes with the flight over the start, goes on through a restart and the card at the end, and leaves with the race.
  const R = G.races, id = 'oval', calm = SONGS.find((q) => !q.doing?.race).id, land = async () => { for (let i = 0; i < 4000 && (!G.settled || !R.on); i++) { s.frame(); await new Promise((r) => setImmediate(r)); } };
  M.box.play(calm); M.box.chosen = false; s.run(0.2); f.log.length = 0; R.begin(id); await land(); s.run(6, () => M.box.now?.doing?.race);
  const r = R.on, first = M.box.now, fly = r.state; s.run(30, () => r.state === 'run'); s.run(3); r.again(); s.run(8); const again = r.state, same = M.box.now === first && f.log.filter((q) => q === first?.id).length === 1;
  s.run(8, () => r.state === 'run'); r.finish(70); s.run(6); const card = r.state === 'over' && M.box.now === first; R.leave(); s.run(2); const gone = !M.box.now && f.log.at(-1) === 'stop 4';
  t.ok(first?.doing?.race && fly === 'fly' && same && card && gone, `a real race: ${first?.title} comes with the ${fly === 'fly' ? 'flight over the start' : fly}, goes on through a restart (${again}) and the card, and leaves with the race (${f.log.join(', ')})`);
  for (let i = 0; i < 4000 && !G.settled; i++) { s.frame(); await new Promise((q) => setImmediate(q)); }
}
{ // Christmas Eve and New Year's Eve: five clocks that meet at midnight, if nothing is in the way.
  const M12 = (y, m, d) => +chicago(y, m, d) - 77000, n = Date.UTC(2026, 11, 24, 7), song = 'nearly-midnight', was = M.clock;
  t.ok(eve(n) === M12(2026, 12, 25) && eve(M12(2026, 12, 25) + 5000) === M12(2027, 1, 1) && eve(M12(2027, 1, 1) + 5000) === M12(2027, 12, 25) && eve(+chicago(2027, 1, 1) + 60000) === M12(2027, 12, 25), 'two nights a year have an appointment');
  /** From `from` seconds before midnight on, at ten frames a second. Gives what began, and how many seconds before midnight. */
  const night = (from, day, set = () => {}) => { const end = +chicago(2026, 12, day), log = []; let at = end - from * 1000; M.date = 0; M.clock = () => at; B.recent = []; B.now = null; B.chosen = false; f.s = null; f.over = false; B.wait = 5; B.often = 'always'; const on = B.onStart; B.onStart = (q) => { log.push([q.id, (end - at) / 1000]); on(q); }; set(); for (; at < end + 5000; at += 100) { f.tick(0.1); M.update(0.1); } B.onStart = on; return log; };
  const B = M.box, a = night(900, 25), late = a.filter(([id, s]) => s < 377 && id !== song), hit = a.find(([id]) => id === song && a.length), b = night(400, 26), c = night(200, 25, () => { B.play('late-train'); }), d = night(400, 25, () => { M.ask.push(() => 'race'); }); M.ask.pop();
  const e = night(400, 25, () => { G.settings.season = 'summer'; }); G.settings.season = 'live'; M.clock = was; B.stop(M.scene()); B.often = 'often';
  t.ok(Math.abs(hit?.[1] - 77) < 0.2 && B && !late.length && !b.some(([id, s]) => id === song && Math.abs(s - 77) < 1) && c.every(([id]) => id !== song) && d.every(([id]) => SONGS.find((q) => q.id === id).doing?.race) && !e.some(([id, s]) => id === song && Math.abs(s - 77) < 1), `it begins ${hit?.[1].toFixed(1)} s before midnight on December 24, not a day later, not over a song that was picked, not in a race and not in a summer that is only set (${a.map(([id, s]) => `${id} ${Math.round(s)}`).join(', ')})`);
}
const desk = { again() {}, show() {}, close() {}, toggle: () => null, slide: () => null, pick: () => null, line: () => null }; G.pages.get('music').build(desk); G.options.get('music').build(desk);
G.settings.music = false; G.applySettings(); M.box.stop(M.scene()); s.run(200, null, 0.5); t.ok(!M.box.now, 'no music when it is switched off'); G.settings.music = true; G.applySettings();
// A real walk with the songs there are now, none heard yet: nothing breaks and something plays.
{ let n = 0; M.box.recent = []; const was = M.box.onStart; M.box.onStart = (q) => { n++; was(q); }; for (let i = 0; i < 2400; i++) { f.tick(1); M.box.update(1, () => M.scene()); } t.ok(n > 0, `${n} of the ${SONGS.length} real songs in 40 minutes beside Wrigley Field`); }
t.done();
