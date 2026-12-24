import { tee } from '../anim/wardrobe';
import { audio } from '../core/audio';
import { talk } from '../core/murmur';
import type { Game } from '../game/game';
import { el } from '../ui/dom';
import { rows } from '../ui/kit';
import { sparrows } from './records/birds';
import { Book } from './records/book';
import { title } from './records/disc';
import { drummer } from './records/drum';
import { juno } from './records/dog';
import { Finale } from './records/finale';
import { Glint } from './records/glint';
import { pool } from './records/pool';
import { table } from './records/table';
import { chimney } from './records/roof';
import { DOOR, maxine, MAX, Shop, shopAt, tick, VOICE } from './records/shop';
import { Speaker } from './records/speaker';
import { JOBS, SPOTS } from './records/spots';
import { pothole } from './records/street';

/** For the suites. */
export interface Records { book: Book; shop: Shop; speaker: Speaker; glint: Glint; finale: Finale }
export const made: Records[] = [];

const COUNT = ['None yet.', 'That makes one.', 'That makes two.', 'Three.', 'Four. That is a side.', 'Five.', 'Six.', 'Seven.', 'Eight.'];
/** What Maxine says about each one that has come back, the next time somebody comes by. */
const BACK = ['', 'There is a seed in the groove. It ticks. I am leaving it in.', 'Eleven years under a table. It is the only flat one I have.', 'You can hear the cars. Very faintly, on the left.', 'It smells of smoke. So did that evening.', 'Toothmarks, but only on side B. That dog has taste.', 'There is water in the quiet parts. It suits them.', 'On a stick? With a hole that size? Well. It fits.'];

/** Day jobs: Maxine lent out eight records for one evening in 1986, and they have found other work. */
export function records(g: Game) {
  const book = new Book(g), speaker = new Speaker(g, () => book.list.map((j) => JOBS[j.n - 1].song)), P = g.player, S = SPOTS.shop, B = shopAt(g), glint = new Glint(g);
  let finale: Finale;
  const shop = new Shop(g, book, () => !!speaker.now || finale.on), all = () => g.quests.has('records');
  if (book.has(8)) shop.clock = 2;
  const [px, , pz] = B.world(S.deep + 1.7, 0, S.w / 2 - 3.6);
  g.world.clearing([[S.x - 4.2, S.z - 0.2], [S.x + 4.2, S.z - 0.2], [S.x + 4.2, S.z + 7.6], [S.x - 4.2, S.z + 7.6]], { trees: true, furniture: true, cars: false, doors: true });
  g.world.clearing([[S.x - 4.2, S.z + 5], [S.x + 4.2, S.z + 5], [S.x + 4.2, S.z + 11], [S.x - 4.2, S.z + 11]], { trees: false, furniture: false, cars: true });
  g.world.lamp(S.x - 0.7, S.z + S.deep + 1.4, 5.5, 0.75);
  g.quests.add({
    id: 'records', name: 'Day jobs', xp: 150, x: px, z: pz, look: [px, S.z],
    get what() { const l = book.left; return !book.many && !book.get('met') ? 'A record shop on Belmont is looking for its records. Some of them have found other work.' : l.length === 1 && l[0].n === 8 ? 'Seven are back. Maxine says there were eight.' : `Maxine's records have found other work. Give each job to somebody else and take the record. Still out: ${l.filter((j) => j.n < 8).map((j) => j.job).join(' ')}`; },
    count: () => (book.many ? `${book.many} of 8` : ''), done: 'All eight records are back on Belmont. Maxine takes requests.',
  });
  g.news.add({ id: 'records', ad: 'WANTED: my old records. All is forgiven. 614 W Belmont.', head: () => 'CHIMNEY TAKES UP SMOKE RINGS' });

  tee({ id: 'blank', name: 'Blank label tee', color: 0x23282c, need: { quest: 'records', text: 'Day jobs' } }, (c, w, h) => {
    const x = w / 2, y = h / 2, r = w * 0.34, disc = (q: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
    disc(r, '#0b0c0d'); c.strokeStyle = '#3a4147'; c.lineWidth = 1.5; for (let q = r * 0.48; q < r * 0.96; q += r * 0.075) { c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); } disc(r * 0.4, '#f3ead2'); disc(r * 0.035, '#0b0c0d');
    c.fillStyle = '#8a7f6a'; for (const [v, k] of [[-0.2, 0.44], [0.13, 0.5], [0.22, 0.34]]) c.fillRect(x - r * k * 0.5, y + r * v, r * k, 2.5);
  });
  g.pages.add({
    id: 'records', title: 'Day jobs', into: 'finds', when: () => book.many > 0 || !!book.get('met'), count: () => `${book.many} of 8`,
    build: () => el('div', '', rows(...JOBS.map((j) => (book.has(j.n) ? { name: title(j.n), text: j.now, done: true, acts: [['Play', () => { g.music.deck.unlock?.(); g.music.box.play(j.song); g.pages.refresh('records'); }]] as [string, () => void][] } : { name: '???', text: j.n === 8 && book.many < 7 ? 'One has not been missed yet.' : `${j.job}${book.get(`heard:${j.n}`) ? ` ${j.where}, says Maxine.` : ''}${j.n === 7 && book.get('hubcap') ? ' You have a hubcap.' : ''}` })))),
  });

  const say = (line: string) => talk(g, 'Maxine', line, VOICE, [S.x, S.z + 1]);
  const lines = [() => { book.set('met'); const n = book.many; return n ? `${COUNT[n]} I lent them out for one evening. In 1986.` : 'I lent them out for one evening. In 1986.'; }, () => {
    const fresh = book.list.find((j) => j.n < 8 && !book.get(`told:${j.n}`));
    if (fresh) { book.set(`told:${fresh.n}`); return `${COUNT[book.many]} ${BACK[fresh.n]}`; }
    if (all()) return ['What time is it? I took the clock down.', 'They all came back. Nobody ever brings back a book.', 'I am thinking of lending them out again. For one evening.'][Math.floor(g.stage.conditions.time.getTime() / 60000) % 3];
    // People tell her things: the place of one more with every visit.
    const l = book.left.filter((j) => j.n < 8), j = l.find((q) => !book.get(`heard:${q.n}`)) ?? l[Math.floor(g.stage.conditions.time.getTime() / 47000) % Math.max(1, l.length)];
    if (!j) return 'Eight records. They did not come back, so they must have found work.';
    book.set(`heard:${j.n}`); g.pages.refresh('records'); return `${j.job} ${j.where}, I hear.`;
  }];
  const m = maxine(g, lines, () => { if (!g.act && all()) void request(); }, () => finale.dancing, () => finale.on);
  // Requests: whatever one has a song of.
  let page = 0;
  const request = async () => {
    const l = [...book.list].sort((a, b) => b.n - a.n), some = l.slice(page * 3, page * 3 + 3), more = l.length > 3, i = await g.ask('Maxine', 'Any requests?', [...some.map((j) => `Play ${title(j.n)}`), ...(more ? ['What else is there?'] : [])], 'Just looking');
    if (i === null) { page = 0; return; }
    if (i >= some.length) { page = (page + 1) % Math.ceil(l.length / 3); void request(); return; }
    page = 0;
    if (!g.settings.music) { g.hud.say('Music is off. It is in the settings.'); return; }
    speaker.play(some[i].song);
  };
  finale = new Finale(g, book, shop, speaker, m, say);
  book.onBack.push(() => { if (!finale.on && g.sites.live.has('records-shop')) g.sites.renew('records-shop'); });
  g.sites.add({ id: 'records-shop', x: S.x, z: S.z + 1, r: 'chunk', build: () => shop.build() });

  pothole(g, book, glint); drummer(g, book, glint); chimney(g, book, glint); sparrows(g, book, glint); juno(g, book, glint); pool(g, book, glint); table(g, book, glint);

  // Lorna watches that stump every morning.
  const lorna = g.locals.list.find((l) => l.id === 'lorna');
  if (lorna) lorna.lines = lorna.lines.map((l) => (q) => { if (book.has(1) && !book.get('lorna')) { book.set('lorna'); return 'You took their plate? They ate off it for years. They like the B side.'; } return typeof l === 'function' ? l(q) : l; });

  let beat = 0;
  g.each.push((dt) => {
    const d = Math.hypot(P.x - S.x, P.z - S.z - 1.5); glint.update(dt);
    speaker.update(dt, d, !!g.races.on || (!!g.act && !finale.on && g.act.music === 'none')); finale.update(dt);
    if (d > 40) return;
    if (dt > 0 && !finale.on && (beat += dt) > 1) { beat %= 1; if (shop.clock === 0) tick(S.x, S.z + 1); }
    if (g.act || !g.garage.walking) return;
    const [x, , z] = B.local(P.x, P.y, P.z), u = S.w / 2 - z, q = Math.hypot(x - S.deep - 0.5, u - MAX.u);
    if (book.many >= 7 && !book.has(8) && x > S.deep && q < 2.7) g.prompts.offer({ label: 'Count them with Maxine', dist: 0.1 + q * 0.3, act: () => finale.start() });
    else if (x > S.deep && Math.hypot(x - S.deep - 0.4, u - (DOOR.u0 + DOOR.u1) / 2) < 0.8) g.prompts.offer({ label: 'Knock', dist: 1.6, act: () => { for (const t of [0, 0.17, 0.34]) { audio.tone(210, 0.10, 0.05, 'sine', t, 0.002, 150); audio.hiss(900, 1, 0.12, 0.03, t, 0.001); } say('There is room for one in here. That is me.'); } });
  });
  const mine: Records = { book, shop, speaker, glint, finale }; made.push(mine); Object.assign(g, { records: mine }); // for tests and the console
}
