import type { Game } from '../../game/game';

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Chicago' });

/** The weather report, when the sky follows it. */
export const report = (g: Game) => (g.settings.weather === 'live' && g.settings.season === 'live' && g.live.age < 180 ? g.live.data.weather : null);
export const month = (g: Game) => Number(MONTH.format(g.stage.conditions.time));

/** Do people wear coats? By the thermometer if there is one, else by the month and the snow. */
export function cold(g: Game) {
  const w = report(g), m = month(g), C = g.stage.conditions;
  return w ? w.temp < 48 : m < 4 || m > 10 || C.snow > 0 || C.snowCover > 0.2;
}
