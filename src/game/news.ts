import type { Save } from '../core/save';
import { sunAt } from '../core/sun';
import { LAT, LON } from '../render/atmosphere';
import type { Game } from './game';

/** Something the paper writes about. */
export interface News {
  /** The quest or small game it is about. */
  id: string;
  /** One line in the small ads, while that is not done. */
  ad: string;
  /** The headline afterwards, also as a function of the save. */
  head: string | ((d: Save) => string);
  /** Left out while this says no. */
  when?: (d: Save) => boolean;
}

/** What the paper could write. Only a list: whoever prints the paper chooses from it. */
export class Paper {
  readonly list: News[] = [];
  /** Call when the module registers. The same id again replaces it. */
  add(...n: News[]) { for (const e of n) { const i = this.list.findIndex((o) => o.id === e.id); if (i < 0) this.list.push(e); else this.list[i] = e; } }
}

const DEG = 180 / Math.PI;
/** Is it dark outside, so that lamps are what one sees by? By the sun of the world, which the settings may have moved. */
export const dark = (g: Game) => sunAt(g.stage.conditions.time, LAT, LON).elevation * DEG < -5;
/** Does snow lie? */
export const snowy = (g: Game) => g.stage.conditions.snowCover > 0.22;
/** Can one see far: few clouds, no haze, nothing falling? */
export const clear = (g: Game) => { const c = g.stage.conditions; return c.cloud < 0.6 && c.visibility > 12900 && c.rain < 0.05 && c.snow < 0.05; };

/** What it takes. `say` words the button, such as 'Make it evening'. */
export interface Need { night?: true; snow?: true; clear?: true; say?: string }

/** A few frames from now, when sky and lamps have followed. */
const soon = (g: Game) => new Promise<void>((done) => { let n = 3; const f = () => { if (--n) return; done(); queueMicrotask(() => { g.each.splice(g.each.indexOf(f), 1); }); }; g.each.push(f); });

/** Something is open but needs the dark, snow or a clear sky: say so and ask. True when it is so, at once or because the player wanted it, and then it is
 *  so by the time this comes back; false when they will come some other time. The change goes into the settings, as with N, and a notice says how to get
 *  back. Secrets never use it: nobody may learn that way that there is something to see at night. */
export async function later(g: Game, who: string, line: string, need: Need): Promise<boolean> {
  const night = !!need.night && !dark(g), sky = need.snow && !snowy(g) ? 'snow' : need.clear && !clear(g) ? 'clear' : null, { hud } = g;
  if (!night && !sky) return true;
  const say = need.say ?? (night ? `Make it ${sky === 'snow' ? 'a snowy night' : sky ? 'a clear night' : 'night'}` : sky === 'snow' ? 'Let it snow' : 'Clear the sky');
  if ((await g.ask(who, line, [say], 'I will come back')) !== 0) return false;
  if (sky) g.lent = { now: sky, was: g.lent?.was ?? g.settings.weather };
  g.outdoors({ ...(night ? { time: 'night' } : {}), ...(sky ? { weather: sky } : {}) });
  const what = night ? `${sky === 'snow' ? 'A snowy night' : sky ? 'A clear night' : 'Night now'}.` : sky === 'snow' ? 'Snow now.' : 'A clear sky now.';
  hud.say(`${what} ${night ? hud.how('N goes back to Chicago time.', 'Menu, then Settings goes back to Chicago time.') : hud.how('N takes it away again.', 'Menu, then Settings takes it away again.')}`, 5);
  await soon(g);
  return true;
}
