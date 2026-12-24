// The photo booth on Damen Avenue: every answer in every order, getting out at every flash, strips over days, another look between strips. The pictures themselves are looked at in a browser.
import { boot, pause, suite } from './boot.mjs';
import { unpackSave, packSave, FRESH } from '../../src/core/save';
import { PLACES } from '../../src/game/places';
import { QUESTS } from '../../src/game/quests';
import { booths } from '../../src/landmarks/booth';
import { BOX, builder, FRAME, SPOT, STOOL } from '../../src/landmarks/booth/plan';
import { cardsAt, END, keep, pack, reply, saysOf, unpack, visits } from '../../src/landmarks/booth/rules';
import { gus, headOf } from '../../src/landmarks/booth/gus';
import { ACTS, GUS, you } from '../../src/landmarks/booth/studio';

const t = suite('booth'), s = await boot({ radius: 200, time: '2026-10-02T15:00:00-05:00' }), { game: G, player: P, store, input } = s, D = booths.at(-1), C = () => store.data.counts, B0 = builder(s.world.surface(SPOT.x + 0.45, SPOT.z).y);
const label = () => G.prompts.current?.label ?? '', stand = async (x, z) => { const [X, , Z] = B0.world(x, 0, z); await s.put(X, Z, Math.PI / 2); s.run(0.4); };
const fresh = () => { G.act?.cancel?.(); G.act = null; store.data.strips = []; for (const k of Object.keys(C())) if (/booth/.test(k)) delete C()[k]; delete store.data.quests.booth; s.run(0.1); };

// ---------------------------------------------------------------- the rules
{
  const ends = new Set(), most = []; let n = 0; const go = (at, path) => { if (at === END) { n++; ends.add(path.at(-1)); most.push(path.length); t.last = path; return; } const c = cardsAt(at, 2026), k = Math.max(1, c.length); for (let i = 0; i < k; i++) { const r = reply(at, i); if (!r.him || r.at <= at) throw new Error(`stuck at ${at}`); go(r.at, [...path, r.him]); } }; go(0, []);
  t.ok(n === 3 * 2 * 3 * 2 && [...ends].join() === 'rush' && Math.min(...most) === 6 && Math.max(...most) === 7, `${n} ways through it, all of them end with "OK. NO RUSH." after ${Math.min(...most)} or ${Math.max(...most)} strips`);
  t.ok(cardsAt(3, 2031)[0] === '2031' && cardsAt(4).at(-1) === '2016' && !cardsAt(0).length && !cardsAt(1).length && !cardsAt(END).length, 'the year is the real one, and there is cardboard only for as long as somebody asks');
  t.ok(['who', 'year0', 'year1', 'year2', 'cubs', 'when', 'then', 'rush'].every((h) => saysOf(h) && !/GUS/i.test(saysOf(h))) && !saysOf('oh') && !saysOf('lap') && !saysOf('wave'), 'nobody says his name');
  const one = { n: 3, look: { ...store.data.look }, acts: ['still', 'idea', 'cheer', 'still'], card: 'NOT YET', him: 'then' }, two = unpack(pack(one)); t.ok(two && pack(two) === pack(one) && Object.keys(two.look).every((k) => two.look[k] === one.look[k]) && [null, '', ';;;;', '1;a;b;c;d', 'x'].every((q) => unpack(q) === null), `a strip is ${pack(one).length} letters of text and comes back whole`);
  let l = []; for (let i = 1; i <= 40; i++) l = keep(l, { ...one, n: i, him: i <= 6 ? 'cubs' : '' }); t.ok(l.length === 12 && l.filter((q) => unpack(q).him).length === 6, `after 40 strips ${l.length} are kept, all with him among them`); t.ok([12, 24, 36].every(visits) && ![0, 1, 11, 13].some(visits), 'once in twelve he happens to be there');
}
{ // what the lens gets: every pose of both, no corner lost
  const bad = []; for (const k of Object.keys(GUS)) for (const q of gus(GUS[k]())) if (q.P.some((v) => !Number.isFinite(v) || Math.abs(v) > 3) || q.N.length !== q.P.length) bad.push(k); for (const a of ACTS) { const g = you(store.data.look, a.id, null, 3, 0.25); let r = g.next(), n = 0; while (!r.done) { n++; r = g.next(); } if (!(r.value.reduce((x, y) => x + y, 0) > 500)) bad.push(a.id); } t.ok(!bad.length, `${Object.keys(GUS).length} faces of his, ${ACTS.length} gestures${bad.length ? `: ${bad}` : ''}`);
  t.ok(headOf(GUS.oh().mien, true).length > 3, 'a head of its own');
}

// --------------------------------------------------------------- the place
{
  const p = PLACES.find((q) => q.id === 'rainbo'); t.ok(/There is a photo booth by the door\./.test(p.what ?? p.text ?? JSON.stringify(p)) && !/album/i.test(JSON.stringify(p)), 'the club says only that there is a booth');
  await stand(BOX.deep + 0.7, STOOL.z); const a = label(); await stand(BOX.deep + 0.7, FRAME.z); const b = label(); t.ok(a === 'Sit down' && b === 'Look at the frame', `"${a}", "${b}"`);
  const [x0] = B0.local(P.x, P.y, P.z); P.yaw = Math.PI / 2; s.hold(['KeyW'], 1.5); const [x1] = B0.local(P.x, P.y, P.z); t.ok(x0 > x1 && x1 > BOX.deep + 0.2, `nobody walks into it (${(x1 - BOX.deep).toFixed(2)} m)`);
  await stand(3.2, 0); const free = []; for (const [k, yaw] of [['north', 0], ['south', Math.PI]]) { await stand(2.2, 0); const z = P.z; P.yaw = yaw; s.hold(['KeyW'], 1.5); free.push(`${k} ${Math.abs(P.z - z) > 3.5}`); } t.ok(free.join() === 'north true,south true', 'and one gets by on the sidewalk');
  let tri = 0; for (const [id, b2] of G.sites.live) if (id === 'booth') b2.root.traverse((o) => { if (o.isMesh) tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); t.ok(tri > 500 && tri < 12000, `${tri} triangles`);
}

// ------------------------------------------------------------- one strip
const flashes = () => D.strip?.acts.length;
/** Sit down and let it happen; `card` picks one, `out` gets out in that phase: [phase, shot]. */
const sit = async (card = 0, out = null, now = true) => {
  await stand(BOX.deep + 0.7, STOOL.z); if (label() !== 'Sit down') return `no seat: ${label()}`; s.tap('KeyE'); let T = 0, done = -1;
  for (let i = 0; i < 60 * 30 && G.act; i++) {
    if (out && D.phase === out[0] && D.shot === out[1] && D.t > 0.2) { s.tap('KeyE'); break; }
    if (D.phase === 'strip') break;
    if (D.phase === 'shot' && D.t > 0.2 && now && done !== D.shot) { done = D.shot; if (D.shot === 3) for (let k = 0; k < card; k++) s.tap('KeyD'); s.tap('Space'); }
    s.frame(1 / 30); T += 1 / 30;
  }
  return T;
};
{
  fresh(); const T = await sit(0, null, false); t.ok(D.phase === 'strip' && T > 14 && T < 24 && D.strips.length === 1 && D.strips[0].him === 'oh', `left alone it takes ${T.toFixed(0)} s, and there is one strip`); t.ok(G.quests.hinted(QUESTS.find((q) => q.id === 'booth')) && D.story === 1, 'the journal has its hint');
  s.run(5); t.ok(Math.abs(D.at - 3) < 0.02, 'the eye comes to rest on the fourth picture'); s.tap('KeyA'); s.run(1); t.ok(Math.abs(D.at - 2) < 0.02, 'and goes back up when asked'); s.tap('KeyE'); s.run(0.4); t.ok(!G.act && !D.pane.on && Math.abs(P.eyeY - P.y - 1.66) < 0.02 && Math.abs(s.stage.camera.fov - s.settings.fov) < 1, `put away: everything as before (${(P.eyeY - P.y).toFixed(2)} m, ${s.stage.camera.fov.toFixed(1)} of ${s.settings.fov})`);
}
{ // getting out at every flash
  fresh(); const bad = []; for (const o of [['in', 0], ['shot', 0], ['after', 0], ['shot', 1], ['after', 1], ['shot', 2], ['after', 2], ['shot', 3]]) { await sit(0, o); s.run(0.4); if (G.act || D.phase || D.story || D.strips.length || D.waiting || D.pane.on) bad.push(o.join(' ')); } t.ok(!bad.length, `out before the fourth flash is over: no strip, no step of the story${bad.length ? `: ${bad}` : ''}`);
  await sit(0, ['work', 3]); s.run(0.4); t.ok(!G.act && D.waiting && D.story === 1 && D.strips.length === 1, 'out after it: the strip is there all the same'); await stand(BOX.deep + 0.7, -0.76); const l = label(); s.tap('KeyE'); s.run(0.3); t.ok(l === 'Take the strip' && D.phase === 'strip' && !D.waiting, `"${l}"`); s.tap('KeyE'); s.run(0.3);
  await sit(0, ['shot', 1]); G.act?.cancel?.(); await sit(0, null); await s.go(-459, -3018); s.run(0.3); t.ok(!G.act && !D.pane.on && Math.hypot(P.x + 459, P.z + 3018) < 8, 'a teleport ends it, too');
}
{ // all the way, on different days, in different clothes
  for (const path of [[0, 0, 0, 0, 2, 0], [0, 0, 2, 1, 0, 0, 1], [0, 0, 1, 0, 1, 0, 0]]) {
    fresh(); const looks = ['red', 'navy', 'green', 'black', 'white', 'hoodie', 'red'], him = []; let k = 0;
    for (const c of path) { store.data.look = { ...store.data.look, top: looks[k++], hat: k === path.length ? 'cap' : 'none' }; await sit(c); him.push(D.strips.at(-1).him); if (k < path.length) { s.run(0.6); s.tap('KeyE'); s.run(0.2); if (G.act) him.push('still busy'); store.data = structuredClone(store.data); } }
    const l = D.strips, tops = l.map((q) => q.look.top); t.ok(D.story === END && l.length === path.length && him.at(-1) === 'rush' && him.includes('lap') && tops.join() === looks.slice(0, path.length).join(), `${him.join(', ')}; every strip in the clothes of its day`);
    s.run(4.5, null, 1 / 30); t.ok(!G.act.keys.some((q) => q.code === 'Space') && !G.quests.has('booth'), 'after the last word there is no "Again"'); s.tap('KeyE'); s.run(1); t.ok(D.phase === 'frame', 'one steps out and stands in front of the frame'); const xp = store.data.xp; s.run(19, null, 1 / 30); t.ok(G.quests.has('booth') && store.data.xp - xp === 108 && D.gap?.hat === 'cap', `the regulars, ${store.data.xp - xp} XP`); s.tap('KeyE'); s.run(0.3); t.ok(!G.act, 'and off');
  }
}
{ // left in front of the frame, and come back for it
  fresh(); for (const c of [0, 0, 0, 0, 2, 0]) { await sit(c); s.run(0.3); if (D.story < END) s.tap('KeyE'); } s.tap('KeyE'); s.run(1); s.tap('KeyE'); s.run(0.4); const no = G.quests.has('booth'); await stand(BOX.deep + 0.7, FRAME.z); s.tap('KeyE'); s.run(0.5); for (let i = 0; i < 3; i++) { s.tap('KeyD'); s.run(0.2); } s.run(3.2); t.ok(!no && G.quests.has('booth'), 'whoever left too early finds it there another day'); s.tap('KeyE'); s.run(0.2);
}
{ // afterwards
  const him = []; for (const n of [0, 5, 10, 11, 12, 23]) { C()['booth:since'] = n; await sit(0); him.push(D.strips.at(-1).him); s.tap('KeyE'); s.run(0.1); } t.ok(him.join() === ',,,wave,,wave', 'a booth like any other, but for every twelfth strip'); t.ok(D.strips.length < 24, `${D.strips.length} strips kept`);
  await stand(BOX.deep + 0.7, FRAME.z); s.tap('KeyE'); s.run(0.4); s.tap('Space'); s.run(0.4); t.ok(D.phase === 'strip', 'the last strip can be looked at from the frame'); s.tap('KeyE'); s.run(0.2);
}
{
  const code = await packSave(store.data), back = await unpackSave(code); t.ok(back && back.strips.join('|') === store.data.strips.join('|'), 'strips go along in a save'); const old = structuredClone(FRESH); delete old.strips; const o = await unpackSave(await packSave(old)); t.ok(Array.isArray(o?.strips) && !o.strips.length, 'and an old save has none');
  store.data.strips = ['broken', ...store.data.strips.slice(-1)]; C()['booth:slot'] = 1; await stand(BOX.deep + 0.7, -0.76); s.tap('KeyE'); s.run(0.3); s.tap('KeyE'); s.run(0.2); store.data.strips = []; C()['booth:slot'] = 1; await stand(BOX.deep + 0.7, -0.76); s.run(0.2); s.tap('KeyE'); s.run(0.3); if (G.act) s.tap('KeyE'); s.run(0.2); t.ok(!G.act, 'a damaged list does no harm');
}
void [flashes, input, pause];
t.done();
