// Clothes that modules bring along, and the news about them: into the lists, onto the figure, announced when the quest is done.
import { boot, suite } from './boot.mjs';
import { dress } from '../../src/anim/body';
import { bottom, brought, hair, hat, SCALP, tee } from '../../src/anim/wardrobe';
import { EMOTES } from '../../src/game/emotes';
import { BOTTOMS, HAIR, HATS, TOPS } from '../../src/game/looks';

const t = suite('wardrobe'), s = await boot({ radius: 120 }), { game: G, store, said } = s, plain = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none' };
/** Corners, how high the figure reaches, and whether it is all in one piece. */
const made = (l) => { const { geometry: g, print } = dress({ ...plain, ...l }), P = g.getAttribute('position').array; let top = 0, ok = P.length > 0; for (let i = 0; i < P.length; i += 3) { top = Math.max(top, P[i + 1]); if (!Number.isFinite(P[i] + P[i + 1] + P[i + 2])) ok = false; } return { n: P.length / 3, top, ok, map: print?.map }; };

const n0 = [HATS, TOPS, BOTTOMS, HAIR].map((l) => l.length), on = [];
const cone = (S, head) => { on.push(head); S.cyl(0, 0, 0.2, 0.6, 0.12, 0.01, 12, 0xffffff); };
hat({ id: 'kit-cone', name: 'Cone', color: 1, need: { quest: 'dibs', text: '???' } }, cone); hat({ id: 'kit-ring', name: 'Ring', color: 1 }, cone, { hair: 'over' }); hat({ id: 'kit-ring', name: 'Better ring', color: 1 }, cone, { hair: 'over' });
hair({ id: 'kit-tuft', name: 'Tuft', color: 0 }, (S, c) => S.ball(0, 0.4, 0, 0.1, 0.1, 0.1, 8, c), { on: { x: 0, y: 0.3, ahead: 0.2, up: 0.2, side: 0.2 } });
bottom({ id: 'kit-boots', name: 'Boots', color: 0x334455, need: { quest: 'dibs', text: '???' } }, { cut: 'short', boots: 0x7a4a2c }); bottom({ id: 'kit-plain', name: 'Plain', color: 0x334455 });
let drawn = 0; const again = tee({ id: 'kit-tee', name: 'Counting tee', color: 0xffffff, need: { quest: 'dibs' } }, () => { drawn++; });
t.ok([HATS, TOPS, BOTTOMS, HAIR].map((l, i) => l.length - n0[i]).join() === '2,1,2,1' && HATS.find((i) => i.id === 'kit-ring').name === 'Better ring', 'they are in the lists of the Look tab, the same id again replaces the item');

const bare = made({}), cap = made({ hat: 'cap' }), under = made({ hat: 'kit-cone' }), over = made({ hat: 'kit-ring' }), tuft = made({ hair: 'kit-tuft' }), curly = made({ hair: 'curly', hat: 'kit-ring' });
t.ok(under.ok && under.top > bare.top + 0.2 && over.top === under.top && over.n > under.n, `a hat is on the head: ${bare.top.toFixed(2)} m, with it ${under.top.toFixed(2)}; what is worn over the hair leaves all of it (${over.n - under.n} corners more)`);
t.ok(on[0] === SCALP.short && on[1] === SCALP.short && on.at(-1) === SCALP.curly && curly.ok, 'and it knows what it sits on');
{ const k = on.length, x = made({ hair: 'kit-tuft', hat: 'kit-ring' }), y = made({ hair: 'kit-tuft', hat: 'cap' }); t.ok(tuft.top > 1.9 && on[k].up === 0.2 && x.ok && y.top < tuft.top - 0.1 && Math.abs(y.n - cap.n) < 400, `hair of one's own: ${tuft.top.toFixed(2)} m high, gone below a cap`); }
const shorts = made({ bottom: 'shorts' }), boots = made({ bottom: 'kit-boots' }), long = made({ bottom: 'kit-plain' }), jeans = made({});
t.ok(boots.ok && boots.n > shorts.n && long.n === jeans.n, `bottoms: long as jeans, short with boots (${boots.n - shorts.n} corners for these)`);
const print = made({ top: 'kit-tee' }), first = drawn, print2 = made({ top: 'kit-tee' }), kept = drawn, v = print.map.version; again(); t.ok(first === 1 && kept === 1 && print2.map === print.map && drawn === 2 && print.map.version > v && !!made({ top: 'flag' }).map && !made({}).map, 'the picture on a shirt is painted once, and again when asked');
t.ok(brought({ ...plain, hat: 'kit-ring' }) && brought({ ...plain, top: 'kit-tee' }) && !brought({ ...plain, hat: 'cap', top: 'bags', bottom: 'waders', hair: 'curly' }) && made({ hat: 'gone', top: 'gone', bottom: 'gone', hair: 'gone' }).ok, 'something from a module that is not there any more: the figure wears the first of the list');

EMOTES.push({ ...EMOTES[0], id: 'kit-a', name: 'Argyle', need: { quest: 'dibs', hush: true } }, { ...EMOTES[0], id: 'kit-b', name: 'Curtsy', need: { quest: 'dibs', text: 'x' } });
const quiet = G.choices().map((c) => c.e.name); said.length = 0; G.quests.complete('dibs'); const now = G.choices();
t.ok(said.some((l) => /^New in Look: Dibs tee, Counting tee, Boots, Cone\./.test(l)) && said.some((l) => /^New gesture: Argyle, Curtsy\./.test(l)), `done: "${said.filter((l) => /^New/.test(l)).join('" "')}"`);
t.ok(!quiet.includes('Argyle') && quiet.at(-1) === 'Curtsy' && now.find((c) => c.e.name === 'Argyle').locked === null && now.findIndex((c) => c.e.name === 'Argyle') < now.findIndex((c) => c.locked !== null) && now.findIndex((c) => c.e.name === 'Curtsy') < now.findIndex((c) => c.locked !== null) && now.slice(now.findIndex((c) => c.locked !== null)).every((c) => c.locked !== null), 'on the wheel the quiet one appears, and the others move up from the locked ones');
said.length = 0; store.data.best.hoops = 12; G.progress.check(); t.ok(said.some((l) => /New in Look: Headband/.test(l)), 'what a best result unlocks is told as before');
t.done();
