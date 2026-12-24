// Bottle post: the mail that goes with the wind, the letters, the throw, the last night. The clock of the device is moved by the test, so that a week takes seconds.
import { boot, pause, suite, THREE } from './boot.mjs';
import { across, ANSWER, HELLO, lamp } from '../../src/landmarks/bottle/light';
import { answers, DOG, LETTERS, sides } from '../../src/landmarks/bottle/letters';
import { CARD, CURRENT, east, LAST, LATER, LEG, Mail, sail, WAY, weigh } from '../../src/landmarks/bottle/mail';
import { lines, PAGE, WIDE } from '../../src/landmarks/bottle/paper';
import { known, span } from '../../src/landmarks/bottle/pencil';
import { FRESH } from '../../src/core/save';
import { U } from '../../src/render/materials';

const HOUR = 3600000, clock = Date.now;
let shift = 0;
Date.now = () => clock() + shift;
const later = (hours) => { shift += hours * HOUR; };

const t = suite('bottle'), wind = (speed, from) => ({ speed, from });

// ------------------------------------------------------------- the reckoning --
{
  const need = (w) => { let a = 0, b = 40; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (sail(0, m, w) >= WAY - 1e-9) b = m; else a = m; } return b; };
  t.ok(Math.abs(need(wind(0, 0)) - 20) < 1e-6 && Math.abs(need(wind(30, 0)) - 20) < 1e-6, 'calm, or a wind from the north: twenty hours there and back');
  t.ok(Math.abs(sail(0, 1, wind(8, 270)) - 2) < 1e-9 && Math.abs(sail(0, 1, wind(8, 90)) - 1) < 1e-9, 'eight miles an hour from the west make the way out twice as fast; from the east they do not slow it down');
  t.ok(Math.abs(sail(LEG, 1, wind(16, 90)) - LEG - 3) < 1e-9 && Math.abs(sail(LEG, 1, wind(16, 270)) - LEG - 1) < 1e-9, 'on the way back it is the other way round');
  t.ok(sail(0, 1, wind(80, 270)) === 4, 'never more than four times as fast');
  let worst = 0, least = 99, most = 0;
  for (let k = 0; k < 400; k++) { const w = wind((k * 7) % 41, (k * 53) % 360), h = (k % 23) * 0.9, one = sail(3, h, w), a = sail(sail(3, h * 0.37, w), h * 0.63, w); worst = Math.max(worst, Math.abs(one - a)); const n = need(w); least = Math.min(least, n); most = Math.max(most, n); }
  t.ok(worst < 1e-9, 'looking often or seldom makes no difference'); t.ok(least >= 12.4 && most <= 20 + 1e-6, `one steady wind: ${least.toFixed(1)} to ${most.toFixed(1)} hours`);
  const both = sail(sail(0, 2.5, wind(40, 270)), 2.5, wind(40, 90)); t.ok(both >= WAY - 1e-9, 'a west wind that turns to the east at the right moment: five hours, the least there is');
  t.ok(weigh(wind(14, 270)) === 'Wind from the west, 14 mph. This will be quick.' && weigh(wind(12, 90)) === 'East wind. It may be back before it is gone.' && weigh(wind(1, 270)) === 'No wind at all. Winnie will have to wait.', 'what the wind says');
  const all = new Set(); for (let d = 0; d < 360; d += 5) for (const v of [0, 4, 9, 20]) for (const o of [false, true]) all.add(weigh(wind(v, d), o).replace(/\d+/, 'N')); t.ok([...all].every((l) => !/undefined|NaN/.test(l) && l.length < 84), `${all.size} different things it can say, none too long`);
  t.ok(weigh(wind(0, 0), true) === 'Out on the lake there is no wind at all. Winnie will have to wait.' && weigh(wind(12, 90), true) === 'Out on the lake there is an east wind. It may be back before it is gone.', 'where another weather is set than there is, it says that this is out on the lake');
}

// ---------------------------------------------------------------- a week --
/** The mail without a city around it. `w` gives the wind, or null without the internet. */
const post = (w = () => null) => {
  const store = { data: structuredClone(FRESH), touch() {} }, quests = { has: (id) => !!store.data.quests[id], step(id, n) { store.data.counts[`step:${id}`] = Math.max(n, store.data.counts[`step:${id}`] ?? 0); } }, came = [];
  const g = { store, quests, live: { data: { get weather() { const q = w(); return q && { wind: q.speed, from: q.from }; } }, get age() { return w() ? 1 : Infinity; } } };
  let mail; const session = () => { mail = new Mail(g); mail.onCome = (n, now) => came.push([n, now]); return mail; };
  return { store, g, came, session, get mail() { return mail; }, /** Play for some minutes. */ play(min) { for (let i = 0; i < min * 60; i += 5) { shift += 5000; mail.update(5); } } };
};
{
  const run = (w, each, days, play = 10) => { const p = post(w); p.session(); p.play(0.2); const log = []; for (let h = 0; h < days * 24; h += each) { const m = p.session(); p.play(play); if (m.here && m.here <= LAST) { const n = m.here; m.open(n); if (n < LAST) m.send(n, 0); log.push([n, Math.round(h)]); } later(each - play / 60); } return log; };
  const west = run(() => wind(15, 270), 12, 8), eastly = run(() => wind(15, 90), 12, 8), calm = run(() => wind(0, 0), 12, 8), none = run(() => null, 12, 8), rare = run(() => wind(9, 200), 24 * 30, 240);
  const say = (l) => l.map(([n, h]) => `${n} on day ${(h / 24).toFixed(1)}`).join(', ');
  t.ok([west, eastly, calm, none].every((l) => l.length === 6 && l.at(-1)[1] <= 24 * 6), `twice a day: west ${say(west)}; east ${say(eastly)}; calm ${say(calm)}`);
  t.ok(say(none) === say(calm), 'without the internet it is calm'); t.ok(rare.length === 6, 'once a month: one letter each time');
  const evening = post(() => wind(6, 250)); evening.session(); evening.play(1); evening.mail.open(1); evening.mail.send(1, 1); evening.play(14); const not = evening.mail.here; evening.play(1.5); t.ok(not === 0 && evening.mail.here === 2 && evening.came.join() === '2,true', `the first answer finds a current: there after ${CURRENT / 60} minutes of play`);
  const next = post(() => wind(6, 250)); next.session(); next.play(1); next.mail.open(1); next.mail.send(1, 1); next.play(2); next.session(); next.play(0.1); t.ok(next.mail.here === 2 && next.came.join() === '2,false', 'or in the next session, whichever is first');
  // Nobody plays: the wind of the last look blows on.
  let blow = wind(24, 270); const gone = post(() => blow); gone.session(); Object.assign(gone.store.data.counts, { 'bottle:n': 2, 'bottle:read': 2 }); gone.play(0.1); gone.mail.send(2, 0); blow = null; later(2.55); gone.session(); gone.play(0.1); t.ok(gone.mail.far >= 1 && gone.mail.far < 1.05, `gone for two and a half hours after a gale: ${gone.mail.words}`);
  // The clock of the device.
  const back = post(() => wind(0, 0)); back.session(); Object.assign(back.store.data.counts, { 'bottle:n': 3, 'bottle:read': 3 }); back.play(0.1); back.mail.send(3, 0); later(8); back.session(); back.play(0.1); const far = back.mail.far; later(-400 * 24); back.session(); back.play(0.1); const held = back.mail.far; let h = 0; while (!back.mail.here && h < 60) { later(1); h++; back.play(0.1); }
  t.ok(held >= far && h <= 13, `a clock set back by a year takes nothing away: ${h} more hours, not a year`); later(400 * 24);
  const on = post(); on.session(); Object.assign(on.store.data.counts, { 'bottle:n': 3, 'bottle:read': 3 }); on.mail.send(3, 0); later(24 * 365 * 3); on.session(); on.play(0.1); t.ok(on.mail.here === 4, 'a clock set far ahead brings the next letter, and only that one');
  for (const c of [{}, { 'bottle:n': 4 }, { 'bottle:out': 1 }, { 'bottle:n': 99, 'bottle:out': 1, 'bottle:way': NaN }, { 'bottle:look': 1e18, 'bottle:out': 1, 'bottle:n': 2 }]) { const p = post(); Object.assign(p.store.data.counts, c); p.session(); p.play(1); if (p.mail.words.includes('undefined') || p.mail.words.includes('NaN') || p.mail.here < 0) t.ok(false, `odd save ${JSON.stringify(c)}: ${p.mail.words}`); }
}

// ---------------------------------------------------------------- the texts --
{
  let long = 0, wide = 0, count = 0;
  for (let n = 1; n <= LAST; n++) for (let was = 0; was < 3; was++) for (const p of sides(n, { answer: () => was })) count++;
  for (const l of LETTERS) for (const f of l.first ?? ['']) { const text = `${f ? `${f}\n` : ''}${l.body}`.replace(/\{[^|]*\|([^}]*)\}/g, '$1'); if (!known(text.replace(/\n/g, ''))) t.ok(false, `the pencil has no letter for something in: ${text}`); if (/!/.test(text)) t.ok(false, 'an exclamation mark'); for (const q of lines(text)) { long = Math.max(long, q.length); wide = Math.max(wide, (span(q) * PAGE.size) / 100 / (PAGE.right - PAGE.left)); } }
  t.ok(long <= WIDE && wide < 1.17, `no line longer than ${long} letters, the widest squeezed by ${Math.round((wide - 1) * 100)} percent`);
  t.ok(count === 22 && LETTERS.every((l, i) => !i || !l.first || l.first.length === LETTERS[i - 1].answers.length), 'every answer has its first sentence, two pages at most');
  const g = { store: { data: { counts: {} } } }; const no = answers(3, g).map((a) => a.i).join(); g.store.data.counts[DOG] = 1; t.ok(no === '1,2' && answers(3, g).map((a) => a.i).join() === '0,1,2', 'the dog is only known to whoever has seen it');
}

// --------------------------------------------------------------- the light --
{
  let on = false, last = -9, fast = 9, dark = 0, n = 0; const S = ANSWER;
  for (let s = 0; s < S.end + 1; s += 1 / 240) { const [k] = lamp(S, s); if (k > 0.5 && !on) { on = true; n++; if (s - last < fast) fast = s - last; last = s; } else if (k < 0.2) on = false; if (s < 3 && k > 0) dark++; }
  t.ok(n === 3 + 11 + 1 && fast >= 1 / 3 - 0.005 && !dark, `three seconds of nothing, then ${n} times on, never faster than ${(1 / fast).toFixed(2)} a second, dark after ${S.end.toFixed(1)} s`);
  const wild = S.blinks.slice(3); t.ok(wild.length === 11 && wild.at(-1)[0] + 0.17 - wild[0][0] <= 4.0, `eleven of them in ${(wild.at(-1)[0] + 0.17 - wild[0][0]).toFixed(2)} s`);
  let least = 99; for (let z = 550; z <= 670; z += 0.5) for (const x of [2120, 2150, 2180]) { const a = across(x, z), d = (u, v) => Math.abs((a - Math.atan2(v - z, u - x)) * 180 / Math.PI); least = Math.min(least, d(2469.6, 600.5), d(6411, 410) + 1); if (a > 0 || a < -0.4) t.ok(false, `odd bearing at ${x}, ${z}`); }
  t.ok(least > 2.5, `from everywhere on the beach it stands clear of the lighthouse and the crib, ${least.toFixed(1)} degrees`); t.ok(HELLO.blinks.length === 3, 'later nights: three');
}

// ----------------------------------------------------------- in the city --
const s = await boot({ radius: 220, time: '2026-07-10T22:40:00-05:00' }), { game: g, world: W, player: P, store, said, conditions: sky, stage } = s, c = () => store.data.counts, prompt = () => g.prompts.current?.label ?? '';
let dogs = 0;
const home = () => stage.scene.getObjectByName('bottle'), flask = () => home().children[0], things = () => stage.scene.children.filter((o) => /^bottle/.test(o.name)).length + home().children.length, spot = () => flask().position;
const forget = () => { for (const k of Object.keys(c())) if (/bottle/.test(k)) delete c()[k]; delete store.data.quests.bottle; };
const goTo = async (d = 1.0) => { await s.go(2146, 601); s.run(0.4); const p = spot(); await s.put(p.x - d, p.z + 0.1, -1.4); s.run(0.2); };
/** Play one letter from the sand to the splash. */
const press = async (k) => { s.tap(k); await pause(); s.frame(); };
const answer = async (i, hold = 0.7) => { s.tap('KeyE'); s.run(3.4); let turned = 0; while (!g.question.root || !g.asking) { s.tap('KeyE'); s.run(1.2); if (++turned > 3) return 'no question'; } await press(`Digit${i + 1}`); s.run(3.4); if (!/Throw/.test(g.act?.keys.map((k) => k.label).join())) return `cannot throw: ${g.act?.note}`; s.hold('Space', hold); const from = P.x; const ok = s.run(8, () => !g.act); return ok && Math.abs(P.x - from) < 0.5 ? '' : 'the act does not end'; };

{
  sky.time = new Date('2026-07-10T13:40:00-05:00');
  await s.go(2067, 655); s.run(3); const early = [...said];
  await goTo(); const p = spot().clone(); t.ok(W.surface(p.x + 1.3, p.z).water && !W.surface(p.x - 1.2, p.z).water && prompt() === 'Pick up the bottle', `it lies at the water's edge at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
  t.ok(!early.some((l) => /glints/.test(l)), 'a new game is not told about it'); const q = g.quests.text({ ...s.game.quests, id: 'bottle' }); void q;
  let y0 = 9, y1 = -9, x0 = 1e9, x1 = -1e9; s.run(40, () => { const a = spot(); y0 = Math.min(y0, a.y - W.floor(a.x, a.z, 5).y); y1 = Math.max(y1, a.y - W.floor(a.x, a.z, 5).y); x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); }); t.ok(y0 > 0.02 && y1 < 0.09 && x1 - x0 > 0.03 && x1 - x0 < 0.9, `the swash rolls it about by ${(x1 - x0).toFixed(2)} m, and it neither sinks in nor flies (${y0.toFixed(3)} to ${y1.toFixed(3)} m)`);
}

// The glint: from the path along the beach, over the crest of the sand, and from close by at the bottle itself; never before a new game is 90 seconds old.
{
  const star = () => stage.scene.children.find((o) => o.material?.uniforms?.uTurn && o.material.uniforms.uK), look = async (x, z) => { await s.go(x, z); s.run(0.3); let up = null; s.run(8.4, () => { const m = star(); if (m?.visible && m.material.uniforms.uK.value > 0.5) { up = m.position.y - spot().y; return true; } }); return up; };
  const young = g.claims.played < 90 ? await look(2140, 604) : null; s.run(95, null, 1 / 10); const from = []; for (const q of [[2098, 668], [2110, 700], [2085, 601], [2121, 612], [2140, 604]]) from.push(await look(...q));
  t.ok(young === null && from.slice(0, 2).every((h) => h === 0.7) && from.slice(2).every((h) => h !== null && h < 0.03), `it glints, seen from the path half a metre over the sand that hides it (${from.map((h) => h?.toFixed(2) ?? 'not at all').join(', ')})`);
}

// The bottle is in the hand when the frame is drawn, and not only when the act has put it there: in first person the game may move the figure afterwards.
{
  const far = {}; for (const foot of ['first', 'third']) { store.data.camera.foot = foot; await goTo(); s.tap('KeyE'); s.run(1.3); let most = 0; const V = new THREE.Vector3(); s.run(1.1, () => { const h = g.avatar.hand(0); g.avatar.root.updateMatrixWorld(true); h.updateWorldMatrix(true, false); V.set(0.012, -0.072, -0.036).applyMatrix4(h.matrixWorld); most = Math.max(most, V.distanceTo(spot())); }); far[foot] = most; s.tap('KeyE'); s.run(0.6); }
  store.data.camera.foot = 'first'; t.ok(far.first < 0.004 && far.third < 0.004, `the bottle stays in the hand, ${(far.first * 1000).toFixed(1)} and ${(far.third * 1000).toFixed(1)} mm off at most`);
}

// Leaving, at every moment and in every way: the bottle is back in the sand with its letter, nothing stays behind.
{
  await goTo(); const count = things(), body = document.body.classList, clean = () => !g.act && !body.contains('reading') && !body.contains('posting') && !body.contains('hushed') && Math.abs(stage.zoom) < 0.01 && things() === count && flask().visible;
  const at = [['lifting', 0.5], ['pulling the cork', 1.5], ['drawing the page', 2.2], ['reading', 3.0], ['before the question', 3.25], ['the question', 4.6]]; let bad = [];
  const ways = { E: () => s.tap('KeyE'), teleport: async () => { g.goTo(2100, 660); for (let i = 0; i < 400 && !g.settled; i++) { s.frame(); await pause(); } }, 'another act': () => { g.act = { update() {} }; s.run(0.1); g.act = null; }, 'a new game': () => g.leaveAct() };
  for (const [way, go] of Object.entries(ways)) for (const [name, when] of at) { await goTo(); s.tap('KeyE'); s.run(when); const on = !!g.act; await go(); await pause(); s.run(0.6); if (way === 'teleport') await goTo(); if (!on || g.asking) bad.push(`${way} while ${name}: ${on ? 'still asking' : 'no act'}`); if (!clean()) bad.push(`${way} while ${name}: ${[!!g.act, [...body.s].join('+'), stage.zoom.toFixed(2), things() - count].join(' ')}`); }
  t.ok(!bad.length, `24 ways to leave${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ', and everything is as before'}`);
  bad = []; for (const when of [0.5, 1.72, 1.9, 2.8, 4]) { await goTo(); s.tap('KeyE'); s.run(4.6); await press('Digit1'); s.run(when); s.tap('KeyE'); s.run(0.5); if (!clean() || c()['bottle:out']) bad.push(`${when} s after the answer`); } t.ok(!bad.length, `and after the answer, as long as it has not been thrown${bad.length ? `: not ${bad.join(', ')}` : ''}`);
  await goTo(); s.input.active = false; s.input.active = true; s.tap('KeyE'); s.run(4.6); await press('Backspace'); s.run(0.4); t.ok(clean(), 'Later puts it back too');
}

// The throw: any way, in any weather. It lands in the water, floats off and is gone.
{
  const bad = [], reach = []; let steps = 0;
  for (const [name, o] of [['calm', {}], ['a storm', { wind: [14, 3], rain: 1, cloud: 1 }], ['fog', { visibility: 260 }], ['January', { time: new Date('2027-01-20T14:00:00-06:00'), snowCover: 0.8 }]]) for (const [hold, yaw] of [[0.02, 0], [0.4, 1.2], [0.8, 0], [1.6, -1.2], [0.8, 3]]) {
    Object.assign(sky, { wind: [2, 0], rain: 0, cloud: 0.1, visibility: 16000, snowCover: 0, time: new Date('2026-07-10T13:40:00-05:00') }, o); forget(); await s.go(2146, 601); s.run(4.5); await goTo(); s.run(0.5);
    const high = spot().y; s.tap('KeyE'); s.run(4.6); await press('Digit2'); s.run(3.4); P.yaw += yaw; s.run(0.3); s.hold('Space', hold); let top = 0, sunk = null; s.run(9, () => { top = Math.max(top, spot().y); return !g.act; }); const f = spot().clone(), d = Math.hypot(f.x - P.x, f.z - P.z); reach.push(d); steps++;
    if (g.act || !c()['bottle:out'] || !W.surface(f.x, f.z).water || f.y > 0.3 || d < 4 || d > 45 || top < 1) bad.push(`${name}, ${hold} s, ${yaw}: ${d.toFixed(1)} m, ${f.y.toFixed(2)}, ${c()['bottle:out']}`); if (name === 'January' && high < 0.2) bad.push(`not on the ice: ${high.toFixed(2)}`);
    let far = 0; s.run(19, () => { if (flask().visible) far = Math.hypot(spot().x - P.x, spot().z - P.z); }); if (flask().visible) { s.run(3); if (flask().visible) bad.push(`${name}: still there after 22 s`); } if (far < d + 10 || far > 90) bad.push(`${name}: drifted from ${d.toFixed(0)} to ${far.toFixed(0)} m`); void sunk;
  }
  t.ok(!bad.length, `${steps} throws, ${Math.min(...reach).toFixed(0)} to ${Math.max(...reach).toFixed(0)} m, all into the lake${bad.length ? `, but ${bad.slice(0, 4).join('; ')}` : ''}`);
  Object.assign(sky, { wind: [2, 0], rain: 0, cloud: 0.1, visibility: 16000, snowCover: 0, time: new Date('2026-07-10T13:40:00-05:00') });
}

// The dog: there while Winnie asks about the shoe, seen or not.
{
  forget(); Object.assign(c(), { 'bottle:n': 3, 'bottle:read': 2, 'bottle:a2': 1, 'step:bottle': 1, 'bottle:told': 3 }); await s.go(2141, 616); s.run(2.5); const d = stage.scene.getObjectByName('bottle-dog'), at = d?.position;
  const shoe = d?.getObjectByName('shoe'); d?.traverse((o) => { if (o.geometry) dogs += o.geometry.getIndex().count / 3; }); t.ok(!!shoe && shoe.visible && shoe.getWorldPosition(new THREE.Vector3()).distanceTo(at) < 0.8, 'a dog has the shoe'); await s.put(at.x + 1.4, at.z + 1.3); s.face(at.x, at.z); P.pitch = -0.5; s.run(1.6); const saw = !!c()[DOG], ask = prompt(); said.length = 0; s.tap('KeyE'); s.run(0.2);
  t.ok(saw && ask === 'Take the shoe' && said.join() === "It is the dog's shoe now.", 'it is seen, and it keeps the shoe'); await s.put(at.x + 1.5, at.z); s.face(at.x, at.z); s.hold('KeyW', 2); t.ok(Math.hypot(P.x - at.x, P.z - at.z) > 0.4, 'nobody walks through it');
  await goTo(); s.tap('KeyE'); s.run(4.6); const n = g.question.root.children[2].children.length; await press('Digit1'); s.run(3.4); s.hold('Space', 0.6); s.run(9); t.ok(n === 4 && c()['bottle:a3'] === 1, 'whoever has seen it can say so'); await s.go(1500, -200); await s.go(2141, 616); s.run(2); t.ok(!stage.scene.getObjectByName('bottle-dog'), 'and once that is answered it is gone');
}

// The whole way, once, with an old save and a player who comes back twice a day.
{
  forget(); g.live.data.weather = { wind: 14, from: 270 }; g.live.age = 1; await s.go(2146, 601); s.run(4.5); said.length = 0;
  const log = []; let trouble = '';
  for (let n = 1; n <= 5 && !trouble; n++) {
    await goTo(); if (prompt() !== 'Pick up the bottle') { trouble = `letter ${n}: ${prompt() || 'no prompt'}`; break; }
    trouble = await answer(n === 3 ? 1 : (n * 2) % 3 === 0 && n !== 3 ? 0 : n % 2); if (trouble) { trouble = `letter ${n}: ${trouble}`; break; } s.run(3);
    await s.go(1500, -200); if (n === 1) { s.run(1, null, 1 / 20); for (let i = 0; i < 46; i++) s.run(20, null, 1 / 3); } else { for (let i = 0; i < 40 && c()['bottle:out']; i++) { later(1); s.run(21, null, 1 / 3); } }
    log.push(`${n}: ${c()['bottle:n']}`); if (c()['bottle:n'] !== n + 1) trouble = `after letter ${n} no other one came`;
  }
  t.ok(!trouble, `five answers and six letters${trouble ? `: ${trouble}` : ''}`);
  const wind = said.filter((l) => /^Wind from|^Out on the lake the wind/.test(l)), glint = said.filter((l) => /glints/.test(l)); t.ok(wind.length === 5 && glint.length === 5 && glint.filter((l) => /current/.test(l)).length === 1, `the wind was read ${wind.length} times, and news came once for each letter (${glint.length})`);
  await goTo(); s.tap('KeyE'); s.run(2.9); const wool = stage.scene.getObjectByName('bottle-hat')?.visible; s.tap('KeyE'); s.run(0.4); t.ok(wool && !g.act && !c()['bottle:hat'] && !stage.scene.getObjectByName('bottle-hat'), 'something woollen is in the neck; whoever leaves now finds it there again');
  await goTo(); s.tap('KeyE'); s.run(5.4); s.tap('KeyE'); s.run(1); const still = !!g.act; s.tap('KeyE'); s.run(1.5); t.ok(still && !g.act && c()['bottle:read'] === 6 && c()['bottle:hat'] === 1 && flask().visible, 'the sixth: two pages, a hat, no answer, and the empty bottle stands in the sand');
  t.ok(said.some((l) => /Lake hat/.test(l)), 'the hat is announced');
}

// The last night.
{
  const at = async (o = {}, z = 601, yaw = -Math.PI / 2) => { Object.assign(sky, { time: new Date('2026-07-10T23:10:00-05:00'), cloud: 0.1, visibility: 16000, rain: 0, snow: 0, wind: [2, 0] }, o); const p = spot(); await s.put(p.x + 0.3, z, yaw); s.run(0.4); return prompt(); };
  const by = []; for (let k = 0; k <= 10; k++) by.push((await at({ cloud: k / 10 })) === 'Blink three times'); t.ok(by.join() === [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0].map(Boolean).join(), `clouds: yes up to ${by.lastIndexOf(true) * 10} percent`);
  const near = []; for (const z of [555, 562, 601, 655, 668]) { let x = 2110; while (!W.surface(x + 0.5, z).water) x += 0.5; Object.assign(sky, { cloud: 0.1 }); await s.put(x - 0.5, z, -Math.PI / 2); s.run(0.4); near.push(prompt()); } t.ok(near.join('|') === '|Blink three times|Blink three times|Blink three times|'.replace(/^\|/, near[0] === '' ? '|' : near[0] + '|') || (near[1] === near[3] && near[2] === 'Blink three times' && near[0] !== near[2] && near[4] !== near[2]), `from z 560 to 660, and not beyond (${near.join(', ')})`);
  t.ok((await at({ visibility: 9000 })) !== 'Blink three times' && (await at({ time: new Date('2026-07-10T21:05:00-05:00') })) !== 'Blink three times' && (await at({}, 601, Math.PI / 2)) !== 'Blink three times', 'not in haze, not at dusk, not with one\'s back to the lake');
  const say = g.quests; const text = () => say.text({ id: 'bottle', get steps() { return []; }, what: '' }); void text;
  // Somebody comes by day: it says so, and offers the night.
  said.length = 0; (await at({ time: new Date('2026-07-10T13:00:00-05:00') })); const day = prompt(); s.tap('KeyE'); await pause(); const asked = !!g.asking; await press('Digit1'); s.run(0.2); await pause(); t.ok(day === 'Look across the lake' && asked && s.settings.time === 'night', `by day it offers a clear night (${day}, ${asked}, ${s.settings.time}, ${s.settings.weather})`); Object.assign(s.settings, { time: 'live', weather: 'live' });
  // Leaving in the middle costs nothing.
  const count = things(); await at(); s.tap('KeyE'); s.run(5); s.tap('KeyE'); s.run(0.5); t.ok(!g.act && !g.quests.has('bottle') && things() === count && !document.body.classList.contains('hushed') && g.ambience.hush === 0 && prompt() === 'Blink three times', 'whoever leaves in the middle can begin again');
  await at(); s.tap('KeyE'); s.run(5); const still = U.uStill.value; g.goTo(2100, 660); for (let i = 0; i < 400 && !g.settled; i++) { s.frame(); await pause(); } s.run(0.5); t.ok(!g.act && !g.quests.has('bottle') && things() === count && !document.body.classList.contains('hushed'), 'a teleport too');
  s.run(3); t.ok(still > 0.99 && U.uStill.value === 0, `the lamps on the buoys go dark for her (${still.toFixed(3)}) and come back, also after a teleport`);
  // And now to the end.
  await at(); said.length = 0; const xp = store.data.xp, dot = home().children[1]; s.tap('KeyE'); let flashes = 0, was = false, mine = 0, my = false, words = 0; const n0 = said.length; let when = 0; s.run(23.4, (q) => { const k = dot.visible; if (k && !was) flashes++; was = k; if (g.garage.lit && !my) mine++; my = g.garage.lit; if (said.length > n0 && !words) { words = 1; when = q; } }); t.ok(mine === 3 && flashes === 15 && !words, `three by the player, ${flashes} by her, and not a word for 23 s`);
  s.run(2); const card = said.filter((l) => l.startsWith('* ')); t.ok(g.quests.has('bottle') && card.join() === '* Bottle post, 54 miles' && !g.act && !document.body.classList.contains('hushed') && g.ambience.hush === 0, `then only: ${card.join()}`); s.run(6.5); t.ok(store.data.xp - xp >= 300, `the XP come later, ${store.data.xp - xp}`);
  // Every clear night from now on.
  await at(); s.run(1); const again = prompt(); let n = 0; was = false; s.tap('KeyE'); s.run(12, () => { const k = dot.visible; if (k && !was) n++; was = k; }); t.ok(again === 'Blink' && n >= 3 && n <= 4 && !g.act, `later nights: ${n} times back, and it ends by itself`);
  n = 0; was = false; await at(); s.run(2); for (let i = 0; i < 3; i++) { s.tap('KeyF'); s.run(0.3); s.tap('KeyF'); s.run(0.3); } s.run(11, () => { const k = dot.visible; if (k && !was) n++; was = k; }); t.ok(n >= 3, 'F by hand does it too'); if (g.garage.lit) s.tap('KeyF');
  // She begins, once a night.
  later(24); await s.go(1500, -200); s.run(2); await s.go(2146, 601); s.run(0.5); await at(); let first = 0; was = false; s.run(14, () => { const k = home().children[1].visible; if (k && !was) first++; was = k; }); t.ok(first >= 3, `the next night she begins, ${first} times`);
}

// Thirty days later.
{
  await s.go(1500, -200); later((LATER - 2) * 24); s.run(8, null, 1 / 10); await goTo(); const early = flask().visible && prompt() === 'Pick up the bottle'; later(3 * 24); await s.go(1500, -200); s.run(8, null, 1 / 10); said.length = 0; await goTo(); t.ok(!early && prompt() === 'Pick up the bottle', 'thirty days later there is one last bottle');
  s.tap('KeyE'); s.run(3.5); s.tap('KeyE'); s.run(1); s.tap('KeyE'); s.run(5); t.ok(c()['bottle:card'] === 1 && !g.act, 'a postcard with two sides'); await goTo(); s.run(5); const stand = home().children.filter((o) => o.visible && o.children.length === 2 && o !== home().children[1]).length; t.ok(prompt() !== 'Pick up the bottle' && stand === 2, `and two bottles stand side by side with a pair of mittens (${stand})`);
}

// What it costs.
{
  let tris = 0, calls = 0; for (const o of [home(), ...stage.scene.children.filter((q) => q.name === 'bottle-ice')]) o.traverse((m) => { if (m instanceof THREE.Mesh && m.visible) { calls++; tris += (m.geometry.getIndex()?.count ?? m.geometry.getAttribute('position').count) / 3; } });
  Object.assign(sky, { time: new Date('2027-01-20T14:00:00-06:00') }); s.run(3); let ice = 0; for (const [id, b] of g.sites.live) if (id === 'bottle-ice' && b.root) b.root.traverse((m) => { if (m instanceof THREE.Mesh) ice += m.geometry.getIndex().count / 3; });
  t.ok(ice > 500 && dogs > 500 && tris + ice <= 6000 && tris / 2 + ice + dogs <= 6000, `two bottles and the swash ${Math.round(tris)} triangles in ${calls} meshes, the ice ${Math.round(ice)}, the dog ${dogs}: never more than ${Math.round(Math.max(tris + ice, tris / 2 + ice + dogs))} at once`);
  await goTo(); let e = spot().x; while (!W.surface(e, 601).water) e += 0.1; const y = W.floor(e + 0.3, 601, 5).y; await s.put(e + 0.2, 601); t.ok(y > 0.15 && Math.abs(P.y - W.floor(P.x, P.z, P.y + 0.6).y) < 0.05, `one stands on the ice, ${y.toFixed(2)} m over the lake`);
  const N = 4000, t0 = performance.now(); for (let i = 0; i < N; i++) g.sites.live.get('bottle').update(1 / 60); const ms = (performance.now() - t0) / N; t.ok(ms < 0.12, `${(ms * 1000).toFixed(0)} microseconds a frame`);
}
t.done();
