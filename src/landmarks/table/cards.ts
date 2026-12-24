import type { Game } from '../../game/game';
import type { Out } from './out';
import { THINGS, type Id } from './things';

const AFTER: Partial<Record<Id, string>> = { dog: 'No ketchup near the model.', boot: 'So that is where the left one went.', ball: 'That was a home run in nine neighborhoods.', queen: 'Queen takes city.', umbrella: 'It was not even raining. Thank you.', duck: 'The duck can stay. People give directions by it.' };
const QUIET = ['Back in ten minutes. If it has been ten minutes, back in ten minutes.', 'Gone for glue. Back in ten minutes.', 'The tea is mine. Back in ten minutes.', 'Please do not lean on Uptown.', 'Dusted Lake View. Sorry about the wind.'];
const street = (g: Game, x: number, z: number) => { const l = g.atlas.near(x, z, 400)[0]; return l ? g.atlas.label(l.s, x, z).name.replace(/^[NSEW] /, '').replace(/ Ave$/, ' Avenue').replace(/ St$/, ' Street').replace(/ Rd$/, ' Road').replace(/ Blvd$/, ' Boulevard').replace(/ Dr$/, ' Drive') : null; };

/** What the card on the door says today. Whoever writes it has seen what was done, and is never there. `count`: somebody is coming in now, the next one gets another. */
export function line(g: Game, out: Out, count: boolean): string {
  const c = g.store.data.counts, visits = c['table.visits'] ?? 0, id = (s: string) => `table.said.${[...s].reduce((h, q) => (h * 31 + q.charCodeAt(0)) % 99991, 7)}`, say = (s: string) => { if (count) c[id(s)] = 1; return s; }, fresh = (s: string) => !c[id(s)];
  if (!visits) return 'Back in ten minutes. Please touch nothing.';
  const last = THINGS[(c['table.last'] ?? 0) - 1], p = last && out.get(last.id);
  if (c['table.lamp'] && fresh('It was noon when I left.')) return say('It was noon when I left.');
  if (out.list.length >= 3 && fresh('I am going to need a bigger ten minutes.')) return say('I am going to need a bigger ten minutes.');
  if (last && !p && c[`table.wet.${last.id}`]) return `Found ${last.a} on the beach. It is on the shelf. It is wet.`;
  if (p) {
    const s = street(g, p.x, p.z), who = s ? `Who put a ${last.name.toLowerCase()} on ${s}?` : `There is a ${last.name.toLowerCase()} on the lake.`; if (visits === 1 || fresh(who)) return say(who);
    if (g.quests.has('table') && fresh(`I moved ${last.a} a little. It was crooked.`)) return say(`I moved ${last.a} a little. It was crooked.`);
    const a = AFTER[last.id]!; if (fresh(a)) return say(a);
  }
  return QUIET[visits % QUIET.length];
}

/** Paper, a hole for the string, and a hand that writes small. */
export function draw(c: CanvasRenderingContext2D, text: string) {
  const W = c.canvas.width, H = c.canvas.height; c.fillStyle = '#f3e8cd'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b9a477'; c.lineWidth = 4; c.strokeRect(9, 9, W - 18, H - 18); c.fillStyle = '#4a3a22'; for (const x of [W * 0.2, W * 0.8]) { c.beginPath(); c.arc(x, 22, 6, 0, 7); c.fill(); }
  c.fillStyle = '#2a2f45'; c.textAlign = 'center'; c.textBaseline = 'middle'; let size = 44; const wrap = () => { c.font = `italic 600 ${size}px Georgia, serif`; const out: string[] = []; let l = ''; for (const w of text.split(' ')) { const t = l ? `${l} ${w}` : w; if (l && c.measureText(t).width > W - 64) { out.push(l); l = w; } else l = t; } out.push(l); return out; };
  let l = wrap(); while (l.length * size * 1.2 > H - 60 && size > 20) { size -= 3; l = wrap(); } l.forEach((s, i) => c.fillText(s, W / 2, H / 2 + 8 + (i - (l.length - 1) / 2) * size * 1.2));
}
