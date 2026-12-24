// Nine benches with a brass plate: each show to its end, left in the middle, cut off by a teleport, by night, in snow and storm; nothing pops in or out in view
// and nothing stays behind. Then the quest, the journal, the plate of one's own and the save.
//   SIM_ONLY=hat,bus node tests/sim/run.mjs plates     only these      SIM_FULL=1 leaves every second instead of every few, takes minutes
import { boot, suite, work } from './boot.mjs';
import { NOOKS, OWN } from '../../src/landmarks/plates/list';
import { playing } from '../../src/landmarks/plates';
import { benchAt, manner, sitting } from '../../src/landmarks/benches';
import { HALTS } from '../../src/landmarks/street/closed';
import { seen } from '../../src/game/seen';
import { QUESTS } from '../../src/game/quests';
import { U } from '../../src/render/materials';

const t = suite('plates'), only = process.env.SIM_ONLY?.split(','), full = !!process.env.SIM_FULL, some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : '');
const s = await boot({ radius: 170, settings: { life: 1 } }), { game: G, world: W, player: P, stage, conditions: K, store, said } = s, list = NOOKS.filter((n) => !only || only.includes(n.id)), { sin, cos, hypot, abs } = Math, DT = 1 / 30, wrap = (a) => Math.atan2(sin(a), cos(a));
const cast = () => G.locals.people.all.filter((p) => p.keen), people = () => cast().length, guests = () => G.animals?.guests.length ?? 0, extra = () => stage.scene.children.filter((o) => /^bench-/.test(o.name)).length, buses = () => G.street?.visitors.length ?? 0;
const clean = () => [people() !== base[0] && `${people() - base[0]} people`, guests() !== base[1] && 'animals', extra() && 'things in the scene', buses() && 'a bus', HALTS.length && 'a barrier for cars', manner.upright && 'a straight back', U.uFlock.value.x > 0 && 'the shadow of a flock', document.querySelector?.('.brassplate') && 'a plate on the screen'].filter(Boolean);
let base = [0, 0];
const near = async (n) => { if (G.act) { G.leaveAct(); s.run(0.2, null, DT); } await s.put(n.x - sin(n.yaw) * 0.95, n.z - cos(n.yaw) * 0.95, n.yaw); P.pitch = -0.05; s.run(0.9, null, DT); base = [people(), guests()]; };
const sit = (n) => { for (let i = 0; i < 40 && G.prompts.current?.label !== 'Sit down'; i++) s.frame(DT); if (G.prompts.current?.label !== 'Sit down') return false; s.tap('KeyE'); s.run(9, () => !!playing.now, DT); return playing.now?.id === n.id; };
const until = (T) => s.run(140, () => !playing.now || playing.now.t >= T, DT);

// ------------------------------------------------------------------ to the end --
{
  const no = [], turned = [], pops = [], left = [], heavy = [], unseen = []; let ms = 0, slow = '';
  for (const n of list) {
    await near(n);
    const b = benchAt(n.x, n.z); if (!b || abs(wrap(b.yaw - n.yaw)) > 0.03) turned.push(n.id);
    if (!sit(n)) { no.push(`${n.id} (${G.prompts.current?.label ?? 'no prompt'})`); continue; }
    // Whoever comes into being or goes does so where nobody looks.
    const was = new Map(); let count = 0, frames = 0, busy = 0;
    while (playing.now) {
      const now = playing.now.t; busy += work(() => s.frame(DT)); frames++;
      if (!playing.now) break;
      const cam = stage.camera; if (!G.first) { /* through the eyes of whoever sits there */ cam.position.set(P.x, P.eyeY, P.z); cam.rotation.set(P.pitch, P.yaw, 0); cam.updateMatrixWorld(); }
      for (const p of cast()) { const on = !p.hidden, o = was.get(p) ?? false; if (on !== o) { was.set(p, on); const d = hypot(p.x - P.x, p.z - P.z); if (now > 0.05 && d < 80 && seen(G, p.x, p.y + 1, p.z, 0.6)) pops.push(`${n.id}: somebody ${on ? 'appears' : 'vanishes'} at ${now.toFixed(1)} s, ${d.toFixed(0)} m off`); } }
      if (now > 1) { let tri = 0, calls = 0; playing.now.stage.root.traverseVisible((o) => { if (!o.isMesh && !o.isSprite) return; calls++; if (o.name !== 'flock' && o.isMesh) tri += ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); if (tri > 20000 || calls > 12) count = Math.max(count, tri * 1 + calls * 1e-3); }
    }
    if (count) heavy.push(`${n.id} ${count.toFixed(3)}`);
    if (busy / frames > ms) { ms = busy / frames; slow = n.id; }
    if (!store.data.counts[`bench:${n.id}`]) unseen.push(n.id);
    if (!sitting(G)) left.push(`${n.id}: thrown off the bench`);
    const c = clean(); if (c.length) left.push(`${n.id}: ${c.join(', ')}`);
  }
  t.ok(!no.length, `one sits down on each of the ${list.length}, and it begins${some(no)}`);
  t.ok(!turned.length, `they face what comes by${some(turned)}`);
  t.ok(!unseen.length, `whoever stays has seen it${some(unseen)}`);
  t.ok(!pops.length, `nobody appears or vanishes in view${some(pops)}`);
  t.ok(!left.length, `at the end nothing is left, and one still sits there${some(left)}`);
  t.ok(!heavy.length, `at most 20,000 triangles and 12 draw calls each, without the flock${some(heavy)}`);
  t.ok(ms < 9, `a frame of the whole game takes ${ms.toFixed(1)} ms at most on average (${slow})`);
}
if (!only) {
  t.ok(s.said.some((l) => /sky used to do this/.test(l)), 'the ninth has one line, and no more');
  // ------------------------------------------------------------------- the quest --
  G.leaveAct(); s.run(8, null, DT);
  t.ok(G.quests.has('benches') && QUESTS.some((q) => q.id === 'benches'), 'after nine the quest is done');
}

// ---------------------------------------------------------------- in the middle --
{
  const bad = [], again = [], gave = [];
  for (const n of list) {
    const step = full ? 1 : 9; await near(n); if (!sit(n)) { bad.push(`${n.id} does not begin again`); continue; } const long = playing.now.play.length;
    for (let T = -3 + (NOOKS.indexOf(n) % 4); T < Math.min(long, 95); T += step) {
      for (const way of ['up', 'away']) {
        if (!full && way === 'up' && (T + 30) % 2 < 1) continue; // getting up takes the time of the whole show
        delete store.data.counts[`bench:${n.id}`]; await near(n); if (!sit(n)) { again.push(`${n.id} after ${T}`); continue; }
        until(T); const play = playing.now?.play; // when it counts is settled on the way: a basket is taken, or it is not
        if (way === 'up') { s.tap('KeyE'); s.run(2, () => !G.act, DT); if (G.act) bad.push(`${n.id} at ${T}: cannot get up`); s.run(130, () => !playing.now, DT); if (play && T < play.gift - 3 && store.data.counts[`bench:${n.id}`]) gave.push(`${n.id} at ${T}`); } else { G.goTo(-1880, -640); s.frame(DT); s.frame(DT); }
        const c = clean(); if (way === 'away' ? c.length && (P.x = -1880) : c.length) { s.frame(DT); const d = clean(); if (d.length) bad.push(`${n.id}, ${way} at ${T}: ${d.join(', ')}`); }
      }
    }
    store.data.counts[`bench:${n.id}`] = 1;
  }
  t.ok(!bad.length, `one can leave ${full ? 'every second' : 'now and then'}, on foot or by the map, and it goes on without one or is gone${some(bad)}`);
  t.ok(!again.length, `and it begins again the next time${some(again)}`);
  t.ok(!gave.length, `who leaves early has not seen it${some(gave)}`);
}

// -------------------------------------------------------------- night and weather --
{
  const calm = { ...K }, bad = [];
  for (const [name, o] of [['a snowy night', { time: new Date('2026-01-12T22:40:00-06:00'), snow: 0.8, snowCover: 0.9, cloud: 0.9, wind: [4, 1] }], ['a storm', { cloud: 1, rain: 1, wet: 1, wind: [15, 6] }]]) {
    Object.assign(K, calm, o);
    for (const n of list) { await near(n); if (!sit(n)) { bad.push(`${n.id} in ${name}: ${G.prompts.current?.label ?? 'no prompt'}`); continue; } const L = playing.now.play; s.run(130, () => !playing.now, DT); if (playing.now || L.gift > 1e8) bad.push(`${n.id} in ${name} does not end`); const c = clean(); if (c.length) bad.push(`${n.id} in ${name}: ${c.join(', ')}`); }
  }
  Object.assign(K, calm); t.ok(!bad.length, `all of it by night in the snow and in a storm${some(bad)}`);
}

// ------------------------------------------------------------------- the basket --
if (!only || only.includes('basket')) {
  const n = NOOKS.find((q) => q.id === 'basket'), keys = () => G.act?.keys?.map((k) => k.code).join() ?? '';
  await near(n); sit(n); until(9.6); const offered = keys().includes('KeyF'); s.tap('KeyF'); s.run(1, null, DT); const taken = !keys().includes('KeyF'), lamp = G.garage.lit; s.run(8, null, DT); const up = manner.upright; s.run(20, () => !playing.now, DT);
  t.ok(offered && taken && up > 0.9 && !playing.now && !lamp, `the basket: offered ${offered}, taken ${taken}, a straight back ${up.toFixed(1)}, and the flashlight stays off`);
}

// --------------------------------------------------------------- a plate of one's own --
if (!only) {
  const at = [1007.4, -857, -43 / 57.3], c = store.data.counts, codes = () => G.act?.keys?.map((k) => k.code).join() ?? '', b = { x: at[0], z: at[1], yaw: at[2] };
  const plain = async () => { await near(b); for (let i = 0; i < 40 && G.prompts.current?.label !== 'Sit down'; i++) s.frame(DT); s.tap('KeyE'); s.run(4, () => !!sitting(G), DT); s.run(0.3, null, DT); return !!sitting(G); };
  delete c['bench:hat']; const early = (await plain()) && !codes().includes('KeyF'); c['bench:hat'] = 1; s.run(0.2, null, DT); const may = codes().includes('KeyF');
  s.tap('KeyF'); s.run(0.3, null, DT); const asks = G.asks; s.tap('Digit4'); await new Promise((r) => setTimeout(r, 5)); s.run(0.2, null, DT); s.tap('Digit4'); await new Promise((r) => setTimeout(r, 5)); s.run(0.2, null, DT); s.tap('Digit2'); await new Promise((r) => setTimeout(r, 5)); s.run(0.5, null, DT);
  t.ok(early && may && asks && c['plate:n'] === 8, `after nine another bench may have a plate: not before ${early}, offered ${may}, asked ${asks}, number ${c['plate:n']} of ${OWN.length}`);
  t.ok(sitting(G) && !codes().includes('KeyF') && hypot(c['plate:x'] - at[0], c['plate:z'] - at[1]) < 0.7, 'it is there, and there is only one');
  s.tap('KeyE'); s.run(2, null, DT); await plain(); t.ok(!codes().includes('KeyF'), 'also the next time');
  const pin = G.marks.find((m) => m.id === 'plate').pins(); t.ok(pin.length === 1 && pin[0].name === 'Your bench', 'with a pin on the map');
  const page = G.pages.get('benches'); t.ok(page.when() && page.count() === '9 of 9' && !!page.build({ again() {}, show() {}, close() {} }), 'and the journal has the rubbings');
  G.leaveAct();
}
t.done();
