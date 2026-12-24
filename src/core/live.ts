import { CLEAR, type Conditions } from '../render/atmosphere';
import type { Settings } from './settings';

/** Weather as the sky and the corner widget need it. */
export interface Weather {
  text: string; kind: 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';
  temp: number; feels: number;
  cloud: number; rain: number; snow: number;
  /** Lying snow in inches, or null when the source does not say. */
  depth: number | null;
  /** Metres. */
  visibility: number;
  /** Miles per hour, and the compass bearing it blows from. */
  wind: number; gust: number; from: number;
  source: string;
}
export interface Cubs { text: string; /** Flag over the scoreboard after the last home game. */ flag: 'W' | 'L' | null; /** When the home game of these hours starts, if there is one. */ home?: number }
export interface LiveData { at: number; weather: Weather | null; aqi: number | null; waves: number | null; cubs: Cubs | null; /** When air, waves and scores last came through. */ seen: [number, number, number] }

const KEY = 'chicago-sim.live', EVERY = 12 * 60000, AT = 'latitude=41.92&longitude=-87.65';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

async function json(url: string): Promise<any> {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer', credentials: 'omit' });
  if (!r.ok) throw new Error(`${new URL(url).host}: HTTP ${r.status}`);
  return r.json();
}

/** WMO weather codes. */
function code(c: number): [string, Weather['kind']] {
  if (c === 0) return ['Clear', 'clear'];
  if (c === 1) return ['Mostly clear', 'clear'];
  if (c === 2) return ['Partly cloudy', 'partly'];
  if (c === 3) return ['Cloudy', 'cloudy'];
  if (c === 45 || c === 48) return ['Fog', 'fog'];
  if (c >= 51 && c <= 55) return ['Drizzle', 'rain'];
  if (c === 56 || c === 57 || c === 66 || c === 67) return ['Freezing rain', 'rain'];
  if (c === 61 || c === 80) return ['Light rain', 'rain'];
  if (c === 63 || c === 81) return ['Rain', 'rain'];
  if (c === 65 || c === 82) return ['Heavy rain', 'rain'];
  if (c === 71 || c === 85 || c === 77) return ['Light snow', 'snow'];
  if (c === 73) return ['Snow', 'snow'];
  if (c === 75 || c === 86) return ['Heavy snow', 'snow'];
  if (c >= 95) return ['Thunderstorm', 'storm'];
  return ['Cloudy', 'cloudy'];
}

export function fromOpenMeteo(j: any): Weather {
  const c = j.current, k = num(c?.weather_code), t = num(c?.temperature_2m);
  if (k === null || t === null) throw new Error('Open-Meteo: no current weather');
  const [text, kind] = code(k), h = j.hourly?.time?.indexOf?.(`${String(c.time).slice(0, 13)}:00`) ?? -1, d = num(j.hourly?.snow_depth?.[h]);
  const per = 3600 / (num(c.interval) ?? 900), rain = ((num(c.rain) ?? 0) + (num(c.showers) ?? 0)) * per, snow = (num(c.snowfall) ?? 0) * per;
  const heavy = /Heavy/.test(text) ? 0.85 : /Light|Drizzle/.test(text) ? 0.25 : 0.5;
  return {
    text, kind, temp: t, feels: num(c.apparent_temperature) ?? t, cloud: clamp((num(c.cloud_cover) ?? 50) / 100),
    rain: kind === 'rain' || kind === 'storm' ? clamp(Math.max(heavy, Math.sqrt(rain / 10))) : 0, snow: kind === 'snow' ? clamp(Math.max(heavy, 0.2 + snow / 3)) : 0,
    depth: d === null ? null : d * 39.37, visibility: Math.min((num(c.visibility) ?? 16000) * (kind === 'fog' ? 0.6 : 1), kind === 'fog' ? 900 : 40000),
    wind: num(c.wind_speed_10m) ?? 0, gust: num(c.wind_gusts_10m) ?? 0, from: num(c.wind_direction_10m) ?? 0, source: 'Open-Meteo',
  };
}

/** Latest airport report, used when Open-Meteo does not answer. */
export function fromNws(j: any): Weather {
  const p = j.properties, c = num(p?.temperature?.value);
  if (c === null) throw new Error('NWS: no temperature');
  const f = (v: number) => v * 1.8 + 32, raw = ` ${p.rawMessage ?? ''} `, body = raw.split(' RMK ')[0];
  const amt = Math.max(0, ...(p.cloudLayers ?? []).map((l: any) => ({ CLR: 0, SKC: 0, FEW: 0.2, SCT: 0.42, BKN: 0.75, OVC: 1, VV: 1 } as Record<string, number>)[l.amount] ?? 0));
  const wx = (p.presentWeather ?? []).map((w: any) => `${w.intensity ?? ''} ${w.weather ?? ''}`).join(' ') + ' ' + (p.textDescription ?? '');
  const force = / \+/.test(body) || /heavy/i.test(wx) ? 0.9 : / -/.test(body) || /light/i.test(wx) ? 0.28 : 0.55, vis = num(p.visibility?.value) ?? 16000;
  const kind: Weather['kind'] = /thunder/i.test(wx) ? 'storm' : /snow|ice pellets|sleet/i.test(wx) ? 'snow' : /rain|drizzle|showers/i.test(wx) ? 'rain' : /fog|mist/i.test(wx) && vis < 3000 ? 'fog' : amt > 0.7 ? 'cloudy' : amt > 0.3 ? 'partly' : 'clear';
  const text = String(p.textDescription || { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm' }[kind]);
  const wind = (num(p.windSpeed?.value) ?? 0) * 0.621371;
  return {
    text: text.charAt(0).toUpperCase() + text.slice(1).toLowerCase(), kind, temp: f(c), feels: f(num(p.windChill?.value) ?? num(p.heatIndex?.value) ?? c), cloud: kind === 'rain' || kind === 'snow' || kind === 'storm' ? Math.max(0.9, amt) : amt,
    rain: kind === 'rain' || kind === 'storm' ? force : 0, snow: kind === 'snow' ? force : 0, depth: null, visibility: vis,
    wind, gust: (num(p.windGust?.value) ?? 0) * 0.621371, from: num(p.windDirection?.value) ?? 0, source: 'National Weather Service',
  };
}

/** Counts calendar days in Chicago. */
const dayNumber = (t: Date) => { const [m, d, y] = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' }).format(t).split('/').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const NICK: Record<string, string> = { 'Arizona Diamondbacks': 'D-backs' };
const nick = (n: string) => NICK[n] ?? n.replace(/^(Chicago|New York|Los Angeles|San Francisco|San Diego|St\. Louis|Kansas City|Tampa Bay|Boston|Toronto|Baltimore|Cleveland|Detroit|Minnesota|Houston|Seattle|Texas|Atlanta|Miami|Philadelphia|Washington|Milwaukee|Cincinnati|Pittsburgh|Colorado) /, '');
/** Last result, next game, and the flag that would fly after the last home game. */
export function cubsFrom(j: any, now: Date): Cubs | null {
  const games = (j.dates ?? []).flatMap((d: any) => d.games ?? []).filter((g: any) => g.gameType !== 'S' && g.gameType !== 'E');
  const day = (t: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Chicago' }).format(new Date(t));
  const done = games.filter((g: any) => g.status?.abstractGameState === 'Final' && typeof g.teams?.home?.score === 'number' && g.teams.home.score !== g.teams.away.score);
  const live = games.find((g: any) => g.status?.abstractGameState === 'Live');
  const side = (g: any) => (g.teams.home.team.id === 112 ? [g.teams.home, g.teams.away, true] : [g.teams.away, g.teams.home, false]) as [any, any, boolean];
  const last = done[done.length - 1], home = done.filter((g: any) => side(g)[2]).pop();
  const flag = home ? (side(home)[0].score > side(home)[1].score ? 'W' : 'L') : null;
  const near = games.find((g: any) => side(g)[2] && Math.abs(new Date(g.gameDate).getTime() - now.getTime()) < 6 * 3600000), today = near ? { home: new Date(near.gameDate).getTime() } : {};
  if (live) { const [a, b] = side(live); return { text: `Cubs ${a.score ?? 0}, ${nick(b.team.name)} ${b.score ?? 0}, live`, flag, ...today }; }
  if (last && now.getTime() - new Date(last.gameDate).getTime() < 9 * 86400000) { const [a, b] = side(last); return { text: `Cubs ${a.score > b.score ? 'beat' : 'lost to'} ${nick(b.team.name)} ${Math.max(a.score, b.score)}–${Math.min(a.score, b.score)}, ${day(last.gameDate)}`, flag, ...today }; }
  const next = games.find((g: any) => new Date(g.gameDate) > now && g.gameType === 'R');
  if (next) { const [, b, h] = side(next), n = dayNumber(new Date(next.gameDate)) - dayNumber(now); return { text: `Cubs ${h ? 'vs' : 'at'} ${nick(b.team.name)} ${n < 1 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`}`, flag, ...today }; }
  return last ? { text: `Cubs ${side(last)[0].score > side(last)[1].score ? 'won' : 'lost'} the last one, ${day(last.gameDate)}`, flag } : null;
}

const ymd = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Live Chicago data. Sends nothing but the city's coordinates. */
export class Live {
  data: LiveData = { at: 0, weather: null, aqi: null, waves: null, cubs: null, seen: [0, 0, 0] };
  /** True once a first attempt has finished. */
  tried = false;
  private busy = false;
  private next = 0;
  private wait = 60000;

  constructor() {
    try {
      const q = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (q && typeof q.at === 'number' && Date.now() - q.at < 3 * 3600000 && q.at <= Date.now()) { this.data = { ...this.data, ...q, seen: Array.isArray(q.seen) ? q.seen : [q.at, q.at, q.at] }; this.next = q.at + EVERY; this.tried = true; }
    } catch { /* fetch again */ }
  }

  /** Minutes since the last good update. */
  get age() { return this.data.at ? (Date.now() - this.data.at) / 60000 : Infinity; }

  /** Call often; it fetches only when the data is old. */
  tick() { if (!this.busy && !document.hidden && Date.now() > this.next) void this.refresh(); }

  async refresh() {
    this.busy = true;
    const now = Date.now(), d = this.data;
    const meteo = `https://api.open-meteo.com/v1/forecast?${AT}&current=temperature_2m,apparent_temperature,rain,showers,snowfall,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=snow_depth&forecast_days=1&timezone=America%2FChicago&temperature_unit=fahrenheit&wind_speed_unit=mph`;
    const [w, a, v, c] = await Promise.all([
      json(meteo).then(fromOpenMeteo).catch(() => json('https://api.weather.gov/stations/KMDW/observations/latest').then(fromNws)).catch(() => null),
      json(`https://air-quality-api.open-meteo.com/v1/air-quality?${AT}&current=us_aqi`).then((j) => num(j.current?.us_aqi)).catch(() => null),
      json('https://marine-api.open-meteo.com/v1/marine?latitude=41.92&longitude=-87.55&current=wave_height&length_unit=imperial').then((j) => num(j.current?.wave_height)).catch(() => null),
      json(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=112&startDate=${ymd(now - 100 * 86400000)}&endDate=${ymd(now + 125 * 86400000)}&fields=dates,date,games,gameDate,gameType,status,abstractGameState,teams,home,away,score,team,id,name`).then((j) => cubsFrom(j, new Date(now))).catch(() => null),
    ]);
    if (w) { d.weather = w; d.at = now; }
    // A value whose service has stopped answering is dropped after a while: old news would look current.
    const H = 3600000, old = (i: number, h: number) => now - d.seen[i] > h * H;
    if (a !== null) { d.aqi = Math.round(a); d.seen[0] = now; } else if (old(0, 3)) d.aqi = null;
    if (v !== null) { d.waves = v; d.seen[1] = now; } else if (old(1, 3)) d.waves = null;
    if (c) { d.cubs = c; d.seen[2] = now; } else if (old(2, d.cubs?.text.endsWith('live') ? 0.4 : 12)) d.cubs = null;
    this.wait = w ? EVERY : Math.min(EVERY, this.wait * 2);
    this.next = now + this.wait;
    this.tried = true;
    this.busy = false;
    if (w) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ }
  }
}

const MANUAL: Record<string, Partial<Weather> & { snowCover?: number; wet?: number }> = {
  clear: { kind: 'clear', cloud: 0.12, wind: 6 }, cloudy: { kind: 'cloudy', cloud: 0.95, wind: 10 }, rain: { kind: 'rain', cloud: 1, rain: 0.65, wind: 12, visibility: 7000, wet: 1 },
  storm: { kind: 'storm', cloud: 1, rain: 1, wind: 26, visibility: 4500, wet: 1 }, snow: { kind: 'snow', cloud: 1, snow: 0.7, wind: 9, visibility: 3000, snowCover: 0.9 }, fog: { kind: 'fog', cloud: 0.85, wind: 2, visibility: 260 },
};

/** What the sky, water and streets should look like. */
export function conditions(time: Date, w: Weather | null, waves: number | null, s: Pick<Settings, 'weather'>): Conditions {
  const m = MANUAL[s.weather], q = m ? { ...(w ?? {}), rain: 0, snow: 0, visibility: 16000, depth: 0, from: 240, ...m } : w;
  if (!q) return { ...CLEAR, time };
  const mps = (q.wind ?? 5) * 0.44704, to = (((q.from ?? 240) + 180) * Math.PI) / 180, rain = q.rain ?? 0, snow = q.snow ?? 0;
  return {
    time, cloud: q.cloud ?? 0.2, rain, snow, visibility: q.visibility ?? 16000, thunder: q.kind === 'storm',
    snowCover: m?.snowCover ?? (q.depth !== null && q.depth !== undefined ? clamp(q.depth / 1.6) : clamp(snow * 1.2, 0, 0.7)), wet: m?.wet ?? (rain > 0 ? 1 : snow > 0 ? 0.35 : 0),
    snowDepth: m || q.depth === null || q.depth === undefined ? undefined : q.depth * 0.0254,
    wind: [Math.sin(to) * mps, -Math.cos(to) * mps], waves: m ? undefined : waves ?? undefined,
  };
}
