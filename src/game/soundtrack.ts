import { audio } from '../core/audio';
import { chicago, chicagoHour, sunDay } from '../core/clock';
import { Deck, Jukebox, SONGS, type Doing, type Player, type Scene, type Song, type Tags } from '../core/music';
import { el } from '../ui/dom';
import { empty, part, rows, type Row } from '../ui/kit';
import type { Game } from './game';

/** Streets with something going on, by the names on their signs. */
const LIVELY = /\b(Clark|Belmont|Milwaukee|Halsted|North|Division|Damen|Lincoln|Armitage|Fullerton|Broadway|Addison|Southport|Wells|Chicago|Ashland|Diversey)\b/, WRIGLEY: [number, number] = [-520, -3120];
const PLAYING = /hoops|tennis|batting|bags|stones|golf|milking|swing|locks|target/i, ANGLING = /fish|smelt|hole of your own/i;
/** Seconds the music steps back for these sounds. */
const LOUD: Record<string, number> = { fanfare: 2.4, level: 1.6, found: 1.2, organ: 1.8, cheer: 2.6, thunder: 2.5 };
/** Vehicles one can hardly hear a song beside: a boat at full speed is at -29 LUFS. */
const LOUDLY = new Set(['engine', 'jet', 'rotor', 'hover', 'hum', 'prop']);
const HOUR = 3600000, one = (v: number) => Math.max(0, Math.min(1, v));

/** Hours as the light has them. Neighbours overlap. */
export function hourTags(t: Date): Tags {
  const { rise, set } = sunDay(t), h = (t.getTime() - rise) / HOUR, left = (set - t.getTime()) / HOUR, o: Tags = {}, c = chicagoHour(t);
  if (h > -1 && h < 1.6) o.dawn = 1;
  if (h > 1 && left > 1.2) o.day = 1;
  if (left < 1.8 && left > -0.6) o.gold = 1;
  if ((left < -0.4 || h < -0.8) && (c > 12 || c < 1.5)) o.night = 1;
  if (c >= 0.5 && c < 12 && h < -0.7) { o.late = 1; o.night ??= 0.4; }
  return o;
}

/** Season, and the few days that are something of their own. */
export function dayTags(t: Date, snowing: boolean): Tags {
  const [m, d] = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' }).format(t).split('/').map(Number), o: Tags = {};
  o[m < 3 || m === 12 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn'] = 1;
  if ((m === 12 && d > 5) || (m === 1 && d < 3) || (m === 11 && d > 24)) o.holidays = 1;
  if (snowing && (m === 11 || m === 12)) o.firstsnow = 1;
  if ((m === 3 && d > 25) || (m === 4 && d < 11)) o.opening = 1;
  return o;
}

/** Five church clocks that agree once, 77 seconds into their song. Begun at this moment they do it at midnight, on the two nights on which people wait for it. */
const EVE = 'nearly-midnight', MEET = 77;
/** When that is next, in milliseconds. */
export function eve(now: number): number {
  const y = new Date(now - 6 * HOUR).getUTCFullYear(), l = [25, 32].map((d) => +chicago(y, 12, d) - MEET * 1000);
  return l.find((t) => t > now - 1000) ?? +chicago(y + 1, 12, 25) - MEET * 1000;
}

const WHERE: Record<string, string> = { lake: 'by the lake', park: 'in the park', home: 'among the houses', busy: 'in a busy street', river: 'by the river', rail: 'on the L', air: 'high up in the air', water: 'on the water' };
const WHEN: Record<string, string> = { dawn: 'at dawn', day: 'by day', gold: 'before sunset', night: 'at night', late: 'long after midnight', rain: 'in the rain', snow: 'when it snows', storm: 'in a thunderstorm', fog: 'in fog', heat: 'on a very hot day', holidays: 'around the holidays', firstsnow: 'in the first snow', opening: 'around opening day', spring: 'in spring', summer: 'in summer', autumn: 'in the fall', winter: 'in winter' };
const DOING: Record<string, string> = { race: 'in a race', fish: 'while fishing', game: 'in the middle of a game' };
/** Where one may hear a song: a hint for those that were not heard yet. */
export function hint(s: Song): string {
  if (s.disc) return 'On a record, somewhere in the city';
  const top = (t?: Tags) => (t ? Object.keys(t).reduce((a, b) => (t[b] > t[a] ? b : a)) : ''), only = Object.keys(s.doing ?? {});
  const special = s.sky && !s.sky.clear && !s.sky.cloud ? top(s.sky) : top(s.days), hour = top(s.hour);
  const l = [only.length === 1 ? DOING[only[0]] : '', WHERE[top(s.where)], WHEN[special], special && hour === 'day' ? '' : WHEN[hour], (s.after ?? 0) >= 40 ? 'after a long time outside' : ''].filter(Boolean).slice(0, 3).join(', ');
  return l ? l[0].toUpperCase() + l.slice(1) : 'Anywhere, some day';
}

/** The soundtrack in the game: looks at where one is, and has the settings and the page in the journal. */
export class Soundtrack {
  readonly songs = SONGS;
  readonly box: Jukebox;
  readonly deck: Player & Partial<Deck>;
  /** Always there and mostly empty, so that screen readers notice what is written into it. */
  private sign = el('div', 'song'); private signT = 0;
  /** Asked before anything else what one is doing: whoever runs something that is not an act pushes a question here. */
  readonly ask: (() => Doing | null | undefined)[] = [];
  /** The walls one was between when the song began. */
  private from = false;
  /** The real time, whatever the game shows. */
  clock = () => Date.now();
  private date = 0;

  constructor(private g: Game, deck?: Player, rnd?: () => number) {
    const real = deck ? null : new Deck(import.meta.env.BASE_URL, () => this.box.on && !this.box.mute);
    this.deck = deck ?? real!;
    this.box = new Jukebox(SONGS, this.deck, (s) => this.found(s.id), rnd);
    this.box.onStart = () => { this.from = this.indoors; this.signT = 0; this.sign.replaceChildren(); g.pages.refresh('music'); };
    this.box.onSound = (s) => { if (g.settings.musicTitle) this.title(s); };
    this.box.onEnd = () => g.pages.refresh('music');
    this.box.onHeard = (s) => { if (!this.found(s.id)) this.keep(s.id); g.pages.refresh('music'); };
    this.sign.setAttribute('role', 'status');
    g.hud.low.prepend(this.sign);
    audio.onPlay.push((n) => { if (LOUD[n]) this.deck.duck?.(LOUD[n]); });
    const line = g.hud.line.bind(g.hud);
    g.hud.line = (who: string, t: string, seconds = 4) => { this.deck.duck?.(Math.min(6, seconds)); line(who, t, seconds); };
    // At the usual settings a calm song lies about 7 dB above one's own footsteps and 12 above birds and far traffic (measured: -35, -42 and -47 LUFS).
    const set = () => {
      const s = g.settings, B = this.box;
      if (B.on && !s.music) B.chosen = false; // off means off, also for one that was picked by hand
      B.on = s.music && !this.thrifty; B.mute = !(s.musicVolume > 0 && s.volume > 0);
      if (B.on && !B.mute) this.deck.unlock?.();
      if (B.often !== s.musicOften) { B.often = s.musicOften; B.wait = B.now ? B.wait : -1; }
      this.deck.volume = s.musicVolume ** 2 * s.volume;
    };
    set(); g.onSettings.push(set);
    g.each.push((dt) => this.update(dt));
    this.pages();
  }

  /** The device asks to save data. Then only what somebody picks in the journal is loaded. */
  private get thrifty() { return (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true; }

  /** Records that have to be found in the city, for whoever puts them there. */
  get discs(): Song[] { return SONGS.filter((s) => s.disc); }
  /** Heard once, or its record was found: it can be played on purpose. */
  found(id: string) { return !!this.g.store.data.counts[`song:${id}`]; }
  private keep(id: string) { this.g.store.data.counts[`song:${id}`] = 1; this.g.store.touch(); }
  /** A record was found. Gives false if it was known already. Plays it, unless music is off or it is heard somewhere else already (`play` false). */
  unlock(id: string, play = true) {
    if (this.found(id) || !SONGS.some((s) => s.id === id)) return false;
    this.keep(id);
    if (play && this.g.settings.music) this.box.play(id);
    this.g.pages.refresh('music');
    return true;
  }

  private get train() { return this.g.act?.why === 'You are on a train'; }
  /** Between walls. The car of an L train does not count: songs about it are heard in it. */
  private get indoors() { const r = this.g.inside; return !!r && r.keep < 0.5 && !this.train; }

  /** Where one is, as the songs name it. */
  scene(): Scene {
    const g = this.g, P = g.player, q = g.stage.conditions, G = g.garage, W = g.world, a = g.ambience.around(P.x, P.z), where: Tags = {}, up = P.y - W.surface(P.x, P.z).y, act = g.act;
    const train = this.train, wet = !act && !G.flying && (G.def?.kind === 'water' && G.riding || P.swimming);
    if (G.flying && up > 25) { where.air = 1; where.lake = 0.3 * a.lake; }
    else if (wet) { where.water = 1; where.river = a.river; where.lake = 0.6 * a.lake; }
    else if (train) where.rail = 1;
    else {
      const name = g.explore.street >= 0 ? g.atlas.label(g.explore.street, P.x, P.z).name : '', busy = one((LIVELY.test(name) ? 0.8 : 0) + Math.max(0, 1 - Math.hypot(P.x - WRIGLEY[0], P.z - WRIGLEY[1]) / 450) * 0.8);
      where.lake = one(a.lake * 1.5 - 0.2); where.park = one(a.park * 1.3 - 0.15) * (1 - 0.4 * where.lake);
      where.river = Math.max(a.river, 0.7 * a.fast);
      const town = one(1 - 0.9 * where.lake - 0.8 * where.park);
      where.busy = town * Math.max(busy, 0.4 * a.fast); where.home = town * (1 - 0.8 * busy) * (1 - 0.6 * a.fast);
    }
    const sky: Tags = q.rain > 0.12 ? { [q.thunder || q.rain > 0.75 ? 'storm' : 'rain']: 1, rain: q.thunder ? 0.7 : 1 } : q.snow > 0.1 ? { snow: 1 } : q.visibility < 2500 ? { fog: 1 } : q.cloud > 0.6 ? { cloud: 1 } : { clear: 1 };
    const month = q.time.getUTCMonth() + 1, hour = hourTags(q.time);
    if (sky.clear && month > 5 && month < 9 && hour.day && (g.live.data.weather?.temp ?? 0) >= 86) sky.heat = 1;
    return { where, hour, sky, days: dayTags(q.time, q.snow > 0.1), doing: this.doing() };
  }

  /** What one is busy with. An act may say so itself with `music`. */
  private doing(): Doing {
    const g = this.g, act = g.act, r = (g as { races?: { on?: { state?: string } | null } }).races?.on;
    if (r && r.state !== 'over') return 'race';
    for (const f of this.ask) { const d = f(); if (d) return d; }
    if (act?.music && act.music !== 'none') return act.music;
    if (act) return ANGLING.test(`${act.title} ${act.game}`) ? 'fish' : this.train ? 'ride' : act.game || PLAYING.test(`${act.title} ${act.why}`) ? 'game' : 'walk';
    return g.garage.riding && !g.garage.walking && Math.hypot(g.player.vx, g.player.vz) > 3 ? 'ride' : 'walk';
  }

  private update(dt: number) {
    if (this.signT > 0 && (this.signT -= dt) <= 0.4) { this.sign.firstElementChild?.classList.add('out'); if (this.signT <= 0) this.sign.replaceChildren(); }
    if (!(dt > 0) || !(this.deck instanceof Deck ? audio.ready : true) || document.hidden) return;
    const own = audio.owned || this.g.act?.music === 'none';
    this.midnight(own);
    this.box.update(dt, () => this.scene(), own);
    const G = this.g.garage;
    this.deck.update?.(this.indoors && !this.from && !this.box.chosen, G.riding && LOUDLY.has(G.def?.sound ?? ''));
  }

  /** Nobody else begins a song in the five minutes before, and what still plays fades. Only where the game shows the real night, and never in a race. */
  private midnight(own: boolean) {
    const { settings: s } = this.g, B = this.box, now = this.clock();
    if (now > this.date + 1500) this.date = eve(now);
    const left = (this.date - now) / 1000;
    B.hold = left < 300 && s.time === 'live' && s.season === 'live' && !own && this.doing() !== 'race';
    if (!B.hold) return;
    if (left < 2.5) B.clear(2.2);
    if (left <= 0) { B.cue(EVE); B.hold = false; this.date = eve(now + 5000); }
  }

  private title(s: Song) { this.sign.replaceChildren(el('span', '', `♪ ${s.title}`)); this.signT = 6; }

  private pages() {
    const g = this.g, B = this.box;
    g.options.add({ id: 'music', title: 'Music', build: (k) => el('div', '',
      k.toggle('music', 'Music', this.thrifty ? 'Your device saves data, so only songs you pick in the journal are loaded' : ''),
      ...(g.settings.music ? [
        k.slide('musicVolume', 'Music volume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, 'Goes with the main volume'),
        k.pick('musicOften', 'How often', [['rare', 'Now and then'], ['often', 'Often'], ['always', 'Always']], 'With a while of only the city in between'),
        k.toggle('musicTitle', 'Show title', 'For a few seconds when a song begins')] : [])) });
    g.pages.add({ id: 'music', title: 'Music', count: () => `${SONGS.filter((s) => this.found(s.id)).length} of ${SONGS.length}`, build: (d) => {
      const now = B.now, go = (f: () => unknown) => () => { this.deck.unlock?.(); f(); d.again(); }, acts = (s: Song): Row['acts'] => (s === now ? [['Stop', go(() => B.stop(this.scene()))]] : [['Play', go(() => B.play(s.id))]]);
      const len = (s: Song) => `${Math.floor(s.seconds / 60)}:${String(Math.round(s.seconds % 60)).padStart(2, '0')}`, known = SONGS.filter((s) => this.found(s.id) && s !== now), rest = SONGS.filter((s) => !this.found(s.id) && s !== now);
      const off = !g.settings.music && el('p', 'fine', 'Music is off. Songs you pick here still play.');
      return el('div', '', off || null,
        part('Now', now ? rows({ name: now.title, text: now.line, side: len(now), acts: [['Next', go(() => B.next(this.scene()))], ...acts(now)!] }) : empty(g.settings.music ? 'Only the city. The next song comes by itself.' : 'Only the city.')),
        known.length ? part('Heard', rows(...known.map((s) => ({ name: s.title, text: s.line, side: len(s), acts: acts(s) })))) : null,
        rest.length ? part('Not yet', rows(...rest.map((s) => ({ name: '???', text: hint(s) })))) : null);
    } });
  }
}
