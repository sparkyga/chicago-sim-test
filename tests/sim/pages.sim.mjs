// Sections of the journal and blocks of the settings that modules add, marks on the maps, hints for secret quests. No menu is needed for that.
import { boot, suite } from './boot.mjs';
import { QUESTS } from '../../src/game/quests';
import { kit, options } from '../../src/ui/options';
import { journal } from '../../src/ui/journal';
import { share } from '../../src/ui/kit';

const t = suite('pages'), s = await boot({ radius: 160 }), G = s.game, D = s.store.data, el = (id) => () => Object.assign(document.createElement('div'), { id });

// Order, replacing, leaving out, putting into another section.
journal(G); options(G);
G.pages.all = G.pages.all.filter((p) => p.into !== 'finds'); // the finds of the game itself: here one sees what happens with none, and with the first
const usual = G.pages.list.map((p) => p.id);
G.pages.add({ id: 'races', title: 'Races', build: el('a'), count: () => '1 of 8' }, { id: 'music', title: 'Music', build: el('b') }, { id: 'odd', title: 'Odd one', build: el('c') });
const l = G.pages.list.map((p) => p.id);
t.ok(usual[0] === 'overview' && !usual.includes('finds') && l.indexOf('races') === l.indexOf('games') + 1 && l.indexOf('music') > l.indexOf('fishing') && l.at(-1) === 'odd', `added sections find their place: ${l.join(', ')}`);
G.pages.add({ id: 'odd', title: 'Other', build: el('d') });
t.ok(G.pages.list.filter((p) => p.id === 'odd').length === 1 && G.pages.get('odd').title === 'Other', 'the same id again replaces it');
G.pages.add({ id: 'cards', title: 'Postcards', into: 'finds', build: el('e') }, { id: 'vinyl', title: 'Records', into: 'finds', order: 1, build: el('f') });
t.ok(G.pages.list.some((p) => p.id === 'finds') && !G.pages.list.some((p) => p.id === 'cards') && G.pages.parts('finds').map((p) => p.id).join() === 'vinyl,cards', 'Finds appears with the first thing that goes into it');
let open = ''; G.pages.onOpen = (id) => { open = id; }; G.pages.open('races');
t.ok(open === 'races', 'a board in the world can open the journal at a section');

// Every section and every block can be made, on a new save and on one that has seen a lot.
let again = 0; const desk = { again: () => { again++; }, show() {}, close() {} }, all = () => { const bad = []; for (const p of [...G.pages.list, ...G.pages.parts('places'), ...G.pages.parts('finds')]) try { p.count?.(); p.now?.(); if (!p.build(desk)) bad.push(p.id); } catch (e) { bad.push(`${p.id}: ${e.message}`); } for (const o of G.options.list) try { if (!o.build(kit(G, desk))) bad.push(o.id); } catch (e) { bad.push(`${o.id}: ${e.message}`); } return bad; };
let bad = all();
t.ok(!bad.length, `${G.pages.list.length} sections and ${G.options.list.length} blocks on a new save${bad.length ? `: ${bad.join('; ')}` : ''}`);
G.games.add({ id: 'pageTest', name: 'Test game', say: (n) => `${n} points`, medals: [10, 20, 30], spots: [{ name: 'Here', x: 0, z: 0 }, { name: 'There', x: 500, z: 0 }] });
G.games.result('pageTest', 21); D.hoods.push('Lake View'); D.places.push('wrigley'); D.quests.hotdog = 1; D.quests.movie = Date.now(); D.counts['met:rosa'] = 1; D.fish.kinds.perch = { n: 1, len: 8, lb: 0.4, at: 1 };
bad = all();
t.ok(!bad.length && G.games.medal('pageTest') === 2, `and later on, with a silver medal${bad.length ? `: ${bad.join('; ')}` : ''}`);

// Medals are paid once each, whether one comes at a time or several at once, and the dark one is not talked about before.
{ const low = { id: 'pageLow', name: 'Low game', low: true, say: (n) => `in ${n}`, medals: [24, 20, 16], top: 12 }, xp = (n) => { const a = D.xp; G.games.result('pageLow', n); return D.xp - a; }; G.games.add(low);
  D.best.pageLow = 23; // from before there were medals
  const paid = [30, 26, 19, 19, 11, 11].map(xp), text = () => { const e = G.pages.get('games').build(desk), all = (n) => (typeof n === 'string' ? [n] : [n.textContent ?? '', ...(n.children ?? []).flatMap(all)]); return all(e).join(' '); };
  t.ok(paid.join() === '50,0,60,0,190,0' && G.games.medal('pageLow') === 4 && G.games.medal('pageLow', 14) === 3 && /1 skyline/.test(text()), `medals pay once: ${paid.join(', ')} XP, the dark one is counted when somebody has it`); }

// A module whose questions fail loses its own section, not the journal. The errors go to the console, which is what this check wants.
{ const log = console.error; let n = 0; console.error = () => { n++; }; const was = G.pages.list.length; G.pages.add({ id: 'broken', title: 'Broken', build: el('g'), when: () => { throw new Error('when'); } }); const l = G.pages.list.length; G.pages.add({ id: 'broken', title: 'Broken', build: el('g'), now: () => { throw new Error('now'); } }); const busy = G.pages.asks(G.pages.get('broken'), 'now', false); G.pages.add({ id: 'broken', title: 'Broken', build: el('g'), when: () => false }); console.error = log;
  t.ok(l === was && busy === false && n >= 2, 'a section that fails when it is asked is left out, the others stay'); }

// A setting that a module changes: saved, told to the game and to whoever listens.
let heard = null; G.onSettings.push((q) => { heard = q.volume; });
const row = kit(G, desk).pick('volume', 'Volume', [[0.2, 'Low'], [0.9, 'High']]), b = row.children[1].children[1]; b.onclick();
t.ok(s.settings.volume === 0.9 && heard === 0.9 && again === 1 && JSON.parse(localStorage.getItem('chicago-sim.settings')).volume === 0.9, 'a button of a block changes the setting, keeps it and tells the modules');

// Secrets and stages.
G.quests.add({ id: 'pageSecret', name: 'Hidden', what: 'Found.', xp: 10, secret: true, hint: 'Somewhere warm.' }, { id: 'pageMute', name: 'Quiet', what: 'Found.', xp: 10, secret: true }, { id: 'pageSteps', name: 'Three steps', what: 'Begin.', steps: ['One.', 'Two.', 'Three.'], xp: 10 });
const q = (id) => QUESTS.find((e) => e.id === id), cold = G.quests.hinted(q('pageSecret')); G.quests.hint('pageSecret'); G.quests.hint('pageMute');
t.ok(!cold && G.quests.text(q('pageSecret')) === '???' && G.quests.hinted(q('pageSecret')) && !G.quests.hinted(q('pageMute')) && D.counts['hint:pageSecret'] === 1, 'a secret keeps its name to itself; its hint shows once the player has come close');
G.quests.add({ id: 'pageStage', name: 'Hidden too', what: 'Was done.', done: 'Is done.', xp: 10, secret: true, hint: 'Look there.', steps: ['Now go there.'] }); const st = q('pageStage'), c0 = G.quests.clue(st); G.quests.hint('pageStage'); const c1 = G.quests.clue(st); G.quests.step('pageStage'); const c2 = G.quests.clue(st), hid = G.quests.text(st); D.quests.pageStage = 1;
t.ok(c0 === '' && c1 === 'Look there.' && c2 === 'Now go there.' && hid === '???' && G.quests.text(st) === 'Is done.' && G.quests.clue(q('pageMute')) === '', 'a secret that has begun says below the ??? what comes next, and once it is done what is true then');
const b0 = G.quests.begun(q('pageSteps')); G.quests.step('pageSteps'); G.quests.step('pageSteps'); G.quests.step('pageSteps', 1);
t.ok(!b0 && G.quests.begun(q('pageSteps')) && G.quests.text(q('pageSteps')) === 'Two.' && !G.quests.begun(q('hotdog')), 'a quest with steps has begun with the first one and never goes back');
t.ok(share('3 of 10') === 0.3 && share('1,200 of 2,400 found') === 0.5 && share('soon') === null && share('Step 2 of 4') === 0.5 && share('Bronze at 50 of 100') === null, 'numbers in words become a bar, a goal does not');
t.done();
