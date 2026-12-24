// Live time, weather, air, waves and ball scores, with made-up answers instead of the real services.
const { open, suite } = require('./lib.cjs');

const meteo = (o) => ({ current: { time: '2026-04-10T15:00', interval: 900, temperature_2m: 41.3, apparent_temperature: 33.2, rain: 0, showers: 0, snowfall: 0, weather_code: 3, cloud_cover: 100, visibility: 12000, wind_speed_10m: 18.4, wind_direction_10m: 45, wind_gusts_10m: 30, ...o }, hourly: { time: ['2026-04-10T15:00'], snow_depth: [0] } });
const team = (id, name, score) => ({ team: { id, name }, score });
const game = (d, home, away, state = 'Final') => ({ gameDate: d, gameType: 'R', status: { abstractGameState: state }, teams: { home, away } });
const ball = { dates: [{ games: [game('2026-04-08T18:20:00Z', team(112, 'Chicago Cubs', 7), team(138, 'St. Louis Cardinals', 2)), game('2026-04-09T23:05:00Z', team(158, 'Milwaukee Brewers', 5), team(112, 'Chicago Cubs', 3))] }, { games: [game('2026-04-12T18:20:00Z', team(112, 'Chicago Cubs'), team(134, 'Pittsburgh Pirates'), 'Preview')] }] };

/** Answers by host; null means the service is down. */
const serve = (log, a) => (ctx) => ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), async (r) => {
  const u = new URL(r.request().url()), h = await r.request().allHeaders();
  log.push({ host: u.host, url: u.href, referer: h.referer, cookie: h.cookie });
  const q = a[u.host.split('.')[0]];
  return q ? r.fulfill({ json: q, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 503, body: 'down', headers: { 'access-control-allow-origin': '*' } });
});
const LIVE = { time: 'live', weather: 'live', season: 'live' };
const widget = (p) => p.evaluate(async () => { const t0 = performance.now(); while (!sim.live.tried && performance.now() - t0 < 8000) { sim.advance(0.1); await new Promise((r) => setTimeout(r, 30)); } sim.game.applySettings(); sim.advance(0.1); await new Promise((r) => setTimeout(r, 1100)); sim.advance(1.2); sim.draw(); const q = (s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : null; }; return { clock: q('.clock'), day: q('.day'), sun: q('.sunline'), temp: q('.temp'), sky: q('.skytext'), more: q('.more'), cubs: q('.cubs'), c: { ...sim.stage.conditions, time: +sim.stage.conditions.time }, night: (await import('/src/render/materials.ts')).U.uNight.value, flag: sim.live.data.cubs?.flag }; });

(async () => {
  const t = suite('live'), all = [];
  const at = (iso, tz) => async (ctx, p) => { await p.clock.setSystemTime(new Date(iso)); void tz; };
  const go = async (o, f) => { const r = await open({ w: 640, h: 360, settings: { ...LIVE, viewRadius: 320, shadows: false }, ...o }); await f(r.p, r); all.push(...r.errs.filter((e) => !/503/.test(e))); await r.b.close(); };

  // Rain on an April afternoon, on a computer that is set to Tokyo time.
  let log = [];
  await go({ device: { viewport: { width: 640, height: 360 }, timezoneId: 'Asia/Tokyo' }, before: async (ctx, p) => { await at('2026-04-10T15:07:00-05:00')(ctx, p); await serve(log, { api: meteo({ weather_code: 63, rain: 1.1 }), 'air-quality-api': { current: { us_aqi: 57.4 } }, 'marine-api': { current: { wave_height: 5.2 } }, statsapi: ball })(ctx); } }, async (p) => {
    const w = await widget(p);
    // The clock starts at 3:07 and runs on while the map loads, which takes over a minute on a busy machine.
    const past = await p.evaluate(() => (Date.now() - Date.parse('2026-04-10T15:07:00-05:00')) / 60000), [, h, m] = /^(\d+):(\d+) PM$/.exec(w.clock) ?? [], ran = h * 60 + +m - 187;
    t.ok(past >= 0 && past < 30 && ran <= past && ran > past - 1.2 && w.day === 'Fri, Apr 10', `shows Chicago time on a computer in Tokyo (${w.clock}, ${w.day})`);
    t.ok(/^Sets 7:2\d PM$/.test(w.sun), `knows the sunset (${w.sun})`);
    t.ok(w.temp === '41°' && w.sky === 'Rain, feels 33°' && /18 mph NE/.test(w.more) && /Air 57/.test(w.more) && /Waves 5 ft/.test(w.more), `shows the weather (${w.temp} ${w.sky}, ${w.more})`);
    t.ok(w.cubs === 'Cubs lost to Brewers 5–3, Apr 9' && w.flag === 'W', `last game and the flag after the last home game (${w.cubs}, ${w.flag})`);
    t.ok(w.c.rain > 0.3 && w.c.cloud === 1 && w.c.waves === 5.2 && w.c.wind[0] < 0 && w.c.wind[1] > 0 && w.night < 0.6, 'it rains, with a northeast wind and five-foot waves');
    const hosts = [...new Set(log.map((e) => e.host))].sort();
    t.ok(hosts.join() === 'air-quality-api.open-meteo.com,api.open-meteo.com,marine-api.open-meteo.com,statsapi.mlb.com', `asks only these: ${hosts.join(', ')}`);
    t.ok(log.every((e) => !e.referer && !e.cookie && !/lat|long/.test(e.url.replace(/latitude=41\.92&longitude=-87\.(65|55)/, ''))), 'sends only the coordinates of the city');
    const n = log.length;
    await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 });
    await p.waitForTimeout(400);
    t.ok(log.length === n && (await p.evaluate(() => sim.live.data.weather?.text)) === 'Rain', 'a reload soon after uses what it already has');
  });

  // The first service is down: the airport report steps in. December evening.
  log = [];
  await go({ before: async (ctx, p) => { await at('2026-12-21T16:52:00-06:00')(ctx, p); await serve(log, { api: null })(ctx); await ctx.route('https://api.weather.gov/**', (r) => { log.push({ host: 'api.weather.gov', url: r.request().url() }); return r.fulfill({ json: { properties: { temperature: { value: -6 }, windChill: { value: -12 }, windSpeed: { value: 24 }, windDirection: { value: 300 }, visibility: { value: 2400 }, textDescription: 'Light Snow', presentWeather: [{ intensity: 'light', weather: 'snow' }], cloudLayers: [{ amount: 'OVC' }], rawMessage: 'KMDW 212253Z 30013KT 1 1/2SM -SN OVC014 M06/M08 A2992 RMK AO2' } }, headers: { 'access-control-allow-origin': '*' } }); }); } }, async (p) => {
    const w = await widget(p);
    t.ok(w.temp === '21°' && /snow/i.test(w.sky) && w.c.snow > 0, `falls back to the airport report (${w.temp} ${w.sky})`);
    t.ok(w.night > 0.8 && /^Rises 7:1\d AM$/.test(w.sun), `it is night at ${w.clock} in December (${w.sun})`);
  });

  // Nothing answers.
  log = [];
  await go({ before: async (ctx, p) => { await at('2026-07-04T12:30:00-05:00')(ctx, p); await serve(log, {})(ctx); } }, async (p) => {
    const w = await widget(p);
    t.ok(w.sky === 'Weather is offline' && w.temp === null && w.clock === '12:30 PM' && w.c.rain === 0, `says so when nothing answers, and the clock still runs (${w.sky})`);
    const n = log.length; await p.evaluate(() => sim.advance(5)); await p.waitForTimeout(300);
    t.ok(log.length === n, 'waits before asking again');
  });
  t.end(all);
})();
