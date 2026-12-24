// Films one shot of the trailer, picture by picture. The world stands still between two pictures, so the film is smooth on any
// machine, however long a picture takes. Sounds are written down with their time and made afterwards (sound.cjs).
//   node trailer/rig.cjs <shot id ...> [--size 1920x1080] [--every n] [--from s] [--to s] [--out dir] [--sheet] [--text | --clean]
// --every 6 takes every sixth picture, for a quick look. --sheet puts the pictures of a shot on one page. Both draw captions and key caps
// (layer.cjs) into the picture. A full take is clean, and the film gets its words afterwards (text.cjs), unless --text says otherwise.
// Length, caption, keys and fades of a shot come from the plan, cut.json.
// The dev server is URL, or http://localhost:5173/.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { css, LAYER } = require('./layer.cjs');
const FPS = 30, HERE = __dirname, TAIL = 10; // pictures more than the cut needs, so that it can move by a beat's half or so
/** A phone held sideways: its screen in pixels, and pixels a point. */
const PHONE = { size: [1624, 750], k: 2 };
/** What the plan (cut.json) says about a shot comes before what its own file says: length, caption, keys, chapter, fades. */
const planned = (S) => { const c = JSON.parse(fs.readFileSync(path.join(HERE, 'cut.json'), 'utf8')).find((e) => e.shot === S.id); if (!c) return S; const { seconds, caption, keys, chapter, hud, phone, fadeIn, fadeOut, chapterPlate, from = 0 } = c; return { ...S, seconds: from + seconds, tail: TAIL / FPS, caption, keys, chapter, hud: S.hud ?? hud, phone, fadeIn, fadeOut, chapterPlate }; };

/** Runs in the page before anything else: a clock that only moves with the pictures. */
const CLOCK = (base) => {
  const now = performance.now.bind(performance), set = window.setTimeout.bind(window), clear = window.clearTimeout.bind(window), RealDate = Date;
  const V = (window.V = { on: false, t: 0, t0: 0, q: [], id: 1e9, base });
  performance.now = () => (V.on ? V.t : now());
  window.setTimeout = (f, d = 0, ...a) => { if (!V.on || !(d >= 50) || typeof f !== 'function') return set(f, d, ...a); const id = ++V.id; V.q.push({ id, at: V.t + d, f: () => f(...a) }); return id; };
  window.clearTimeout = (id) => { const i = V.q.findIndex((e) => e.id === id); if (i >= 0) V.q.splice(i, 1); else clear(id); };
  const wall = () => V.base + (V.on ? V.t - V.t0 : 0);
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(wall()); } static now() { return wall(); } };
  V.start = () => { V.t = V.t0 = now(); V.on = true; };
  /** Move on by dt seconds: timers, then everything the style sheet moves. */
  V.tick = (dt) => {
    V.t += dt * 1000;
    for (let due; (due = V.q.filter((e) => e.at <= V.t).sort((a, b) => a.at - b.at)[0]); ) { V.q.splice(V.q.indexOf(due), 1); due.f(); }
    for (const a of document.getAnimations()) { a.pause(); a.my = (a.my ?? 0) + dt * 1000; const end = a.effect?.getComputedTiming().endTime ?? Infinity; if (a.my >= end && Number.isFinite(end)) a.finish(); else a.currentTime = a.my; }
  };
};

/** Runs in the page once the game is there. */
const KIT = () => {
  const { player: P, world: W, game: G, stage, input: I, audio } = sim, C = stage.camera, R = (window.R = { log: [], f: 0, cam: null });
  const nap = (ms) => new Promise((r) => { const c = new MessageChannel(); if (ms) { const t = V.on; V.on = false; setTimeout(r, ms); V.on = t; } else { c.port1.onmessage = r; c.port2.postMessage(0); } });
  /** Wait until the city within `r` metres of the player is complete, hand-built places included. */
  R.ready = async (r = sim.settings.viewRadius) => { for (let i = 0; i < 6000; i++) { if (W.isReady(P.x, P.z, r) && G.sites.ready(P.x, P.z) && !W.pending) return; W.update(P.x, P.z); G.sites.update(0, P.x, P.z); await nap(W.pending ? 4 : 0); } throw new Error('the city did not finish loading'); };
  /** Put the player somewhere and let the place settle. */
  R.go = async (x, z, yaw = 0, pitch = 0) => { await sim.teleport(x, z, yaw, pitch); await R.ready(); sim.advance(0.4, 1 / 30); await R.ready(); };
  /** Hold these keys from now on, and no others. */
  R.keys = (...k) => { for (const c of R.held ?? []) if (!k.includes(c)) I.set(c, false); for (const c of k) if (!(R.held ?? []).includes(c)) I.set(c, true); R.held = k; };
  R.tap = (k) => { I.set(k, true); (R.up ??= []).push(k); };
  // Easing, and points along a line of [time, value ...].
  R.ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  R.at = (keys, t, smooth = true) => { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = (t - a[0]) / (b[0] - a[0]), e = smooth ? R.ease(k) : k; return a.slice(1).map((v, j) => v + (b[j + 1] - v) * e); } return keys[keys.length - 1].slice(1); };
  /** The camera at one point looking at another. */
  R.look = (from, to, fov = 50, roll = 0) => {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    C.position.set(...from); C.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), roll); if (C.fov !== fov || C.view) { C.fov = fov; C.clearViewOffset(); C.updateProjectionMatrix(); }
    G.rooms.update(C.position); stage.air.sheltered = !!G.rooms.at(...from);
  };
  R.hud = (on) => { for (const e of document.querySelectorAll('body > *:not(#app):not(.film)')) e.style.visibility = on ? '' : 'hidden'; };
  // Everything that makes a sound, with its time.
  const last = (R.loops = {}); // what the running sounds are set to, those from before the first picture too
  Object.defineProperty(audio, 'on', { get: () => true });
  for (const f of ['play', 'tone', 'hiss']) audio[f] = (...a) => { R.log.push([R.f, f, a, audio.pan || 0]); };
  audio.loop = (n, l, p = 1) => { const o = last[n]; if (!o || Math.abs(o[0] - l) > 0.004 || Math.abs(o[1] - p) > 0.01) { last[n] = [l, p]; R.log.push([R.f, 'loop', [n, +l.toFixed(3), +p.toFixed(3)], 0]); } };
  audio.start = audio.hush = audio.sleep = () => {};
  /** Which keys are down, with the picture in which they went down or up: [picture, code, 1 or 0]. The key caps follow it. */
  R.press = []; R.down = new Set();
  const note = (c, on) => { if (on === R.down.has(c)) return; if (on) R.down.add(c); else R.down.delete(c); R.press.push([R.f, c, on ? 1 : 0]); };
  const set0 = I.set.bind(I), turn0 = I.turn.bind(I); let turned = 0;
  I.set = (c, on, ...a) => { note(c, !!on); return set0(c, on, ...a); };
  I.turn = (x, y) => { turned += Math.abs(x) + Math.abs(y); return turn0(x, y); };
  /** The thumb stick stands for W A S D, the hands of the shot for the mouse. */
  R.hands = () => { const [x, y] = I.stick; if (R.stick || x || y) { note('KeyW', y > 0.2); note('KeyS', y < -0.2); note('KeyA', x < -0.25); note('KeyD', x > 0.25); R.stick = !!(x || y); } note('Mouse', turned > 1.5); turned = 0; };
  R.write = (t, S) => { FILM.film.style.visibility = R.text ? '' : 'hidden'; if (R.text) FILM.write(t, S, R.press); else FILM.film.replaceChildren(); if (S.fingers) { FILM.film.style.visibility = ''; for (const [x, y] of S.fingers(t) ?? []) FILM.thumb(x, y); } };
  /** One picture. */
  R.step = async (t, dt, S) => {
    V.tick(dt);
    S.frame?.(t, dt);
    R.hands();
    if (S.fly) { S.camera(t, dt); const [x, z] = W.clampToPlay(C.position.x, C.position.z); Object.assign(P, { x, z, y: W.surface(x, z).y, vx: 0, vy: 0, vz: 0 }); } // the city loads around the player, who comes along unseen
    await R.ready(S.near ?? undefined);
    sim.advance(dt, dt);
    for (const k of R.up ?? []) I.set(k, false); R.up = [];
    if (S.camera) S.camera(t, dt);
    if (S.fly || S.alone) G.avatar.root.visible = false;
    stage.render(dt, C.position.y - W.surface(C.position.x, C.position.z).y);
    R.write(t, S);
    R.f++;
  };
};

async function film(S, o) {
  const [w, h] = S.phone ? PHONE.size : o.size, dir = path.join(o.out, S.id), N = Math.round((S.seconds + (S.tail ?? 0)) * FPS), k = S.phone ? PHONE.k : w / 1280, url = process.env.URL || 'http://localhost:5173/';
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    // A window of 1280 points, drawn as finely as the film is, so that the interface has the size it has on a laptop.
    const ctx = await b.newContext({ viewport: { width: Math.round(w / k), height: Math.round(h / k) }, deviceScaleFactor: k, ...(S.phone ? { isMobile: true, hasTouch: true } : {}) }), p = await ctx.newPage(), errs = [];
    p.setDefaultTimeout(600000);
    p.on('pageerror', (e) => errs.push(e.stack || e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text().slice(0, 400)); });
    await ctx.route((u) => !['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http'), (r) => r.abort());
    const when = new Date(S.date ?? '2026-06-20T17:00:00-05:00').getTime();
    await p.addInitScript(CLOCK, when);
    const settings = { time: 'live', weather: 'live', season: 'live', auto: false, shadows: true, renderScale: 1, viewRadius: 760, life: 1, hints: false, ...(S.settings ?? {}) }, save = { v: 1, tutorial: true, xp: 1240, ...(S.save ?? {}) };
    await p.addInitScript(([s, q]) => { localStorage.setItem('chicago-sim.settings', JSON.stringify(s)); localStorage.setItem('chicago-sim.save', JSON.stringify(q)); }, [settings, save]);
    await p.goto(url); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 600000 });
    await p.evaluate((live) => { sim.paused = true; sim.live.data = { at: Date.now(), weather: { text: 'Mostly clear', kind: 'clear', temp: 76, feels: 77, cloud: 0.18, rain: 0, snow: 0, depth: 0, visibility: 16000, wind: 9, gust: 12, from: 140, source: 'x', ...live }, aqi: 41, waves: 0.6, cubs: null, seen: [Date.now(), Date.now(), Date.now()] }; sim.live.update = () => {}; sim.play(); sim.advance(0.1); }, S.weather ?? {});
    await p.evaluate(LAYER, css); await p.evaluate(KIT); await p.evaluate((on) => { R.text = on; }, o.text);
    await p.evaluate(`window.SHOT = (${source(S)})`);
    await p.evaluate(async () => { const S = window.SHOT; R.hud(!!S.hud); if (S.setup) await S.setup(); await R.ready(); R.log.length = 0; R.hud(!!S.hud); V.base += 1500; sim.advance(1 / 30, 1 / 30); R.log.length = R.f = 0; R.press = [...R.down].map((c) => [0, c, 1]); for (const n in R.loops) if (R.loops[n][0] > 0.001) R.log.push([0, 'loop', [n, ...R.loops[n].map((v) => +v.toFixed(3))], 0]); V.start(); });
    const from = Math.round((o.from ?? 0) * FPS), to = Math.min(N, Math.round((o.to ?? S.seconds + (S.tail ?? 0)) * FPS)), t0 = Date.now(), bare = !S.hud && !S.phone && !o.text && !S.page; let shots = 0;
    // Nothing but the city in the picture: take it from the canvas itself and spare the browser from putting a page together. Three times as fast.
    // With the interface: the city from the canvas, the interface alone as a second picture, and the two put together at the end. A screenshot of both at once gets slower with every picture.
    const two = !bare && !o.text && !S.phone; if (bare || two) await p.evaluate(() => { sim.stage.renderer.domElement.style.visibility = 'hidden'; document.head.append(Object.assign(document.createElement('style'), { textContent: 'html, body { background: transparent !important; }' })); });
    for (let f = 0; f < to; f++) {
      const show = f >= from && (f - from) % o.every === 0;
      if (!show) { await p.evaluate(async ([t, dt]) => { const S = window.SHOT, d = sim.stage.render; sim.stage.render = () => {}; try { await R.step(t, dt, S); } finally { sim.stage.render = d; } }, [f / FPS, 1 / FPS]); continue; }
      const file = path.join(dir, `${String(f).padStart(5, '0')}.jpg`);
      if (bare || two) { fs.writeFileSync(file, Buffer.from(await p.evaluate(async ([t, dt, q]) => { await R.step(t, dt, window.SHOT); return sim.stage.renderer.domElement.toDataURL('image/jpeg', q).slice(23); }, [f / FPS, 1 / FPS, two ? 0.98 : 0.95]), 'base64')); if (two) await p.screenshot({ path: file.replace('.jpg', '.png'), type: 'png', omitBackground: true }); }
      else { await p.evaluate(async ([t, dt]) => R.step(t, dt, window.SHOT), [f / FPS, 1 / FPS]); await p.screenshot({ path: file, type: 'jpeg', quality: 95 }); }
      shots++;
      if (shots % 30 === 0) console.log(`${S.id}: ${f + 1} of ${N}, ${((Date.now() - t0) / 1000 / shots).toFixed(2)} s a picture`);
    }
    fs.writeFileSync(path.join(dir, 'sound.json'), JSON.stringify(await p.evaluate(() => R.log))); fs.writeFileSync(path.join(dir, 'keys.json'), JSON.stringify(await p.evaluate(() => R.press)));
    if (two) { const r = require('child_process').spawnSync(path.join(HERE, '../.venv/bin/python'), ['-c', `
import glob, sys
from PIL import Image
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    j = f[:-4] + '.jpg'; a = Image.open(j).convert('RGBA'); a.alpha_composite(Image.open(f).convert('RGBA')); a.convert('RGB').save(j, quality=95)
`, dir], { stdio: 'inherit' }); if (r.status) throw new Error('the interface was not put on the pictures'); for (const f of fs.readdirSync(dir)) if (f.endsWith('.png')) fs.rmSync(path.join(dir, f)); }
    console.log(`${S.id}: ${shots} pictures, ${((Date.now() - t0) / 1000 / Math.max(1, shots)).toFixed(2)} s each${errs.length ? `\n${[...new Set(errs)].slice(0, 5).join('\n')}` : ''}`);
    if (o.sheet) await sheet(b, dir, S.id);
  } finally { await b.close(); }
}
/** The shot as text, functions included, to hand it to the page. */
const source = (S) => `{${Object.entries(S).map(([k, v]) => (typeof v === 'function' ? (/^(async\s+)?(function|\(|[\w$]+\s*=>)/.test(v.toString()) ? `${k}: ${v}` : v.toString()) : `${JSON.stringify(k)}: ${JSON.stringify(v)}`)).join(',\n')}}`;
async function sheet(b, dir, id) {
  const L = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort(), cols = Math.min(4, L.length), q = await b.newPage({ viewport: { width: cols * 480, height: Math.ceil(L.length / cols) * 270 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},480px);font:600 14px sans-serif}div{position:relative}img{display:block;width:480px;height:270px}span{position:absolute;left:0;top:0;background:#000b;color:#fff;padding:1px 6px}</style>${L.map((f) => `<div><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}"><span>${(parseInt(f) / FPS).toFixed(1)} s</span></div>`).join('')}`);
  await q.screenshot({ path: `${dir}.jpg`, type: 'jpeg', quality: 88 }); console.log(`${dir}.jpg`);
}

exports.FPS = FPS; exports.PHONE = PHONE; exports.planned = planned;
exports.shots = () => fs.readdirSync(path.join(HERE, 'shots')).filter((f) => f.endsWith('.cjs')).flatMap((f) => require(path.join(HERE, 'shots', f)));
if (require.main === module) (async () => {
  const a = process.argv.slice(2), ids = [], o = { size: [1920, 1080], every: 1, out: path.join(HERE, 'out') };
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (k === '--sheet') o.sheet = true; else if (k === '--text') o.text = true; else if (k === '--clean') o.text = false; else if (k === '--size') o.size = a[++i].split('x').map(Number); else if (k === '--out') o.out = path.resolve(a[++i]); else if (k.startsWith('--')) o[k.slice(2)] = Number(a[++i]); else ids.push(k); }
  const all = exports.shots();
  for (const id of ids) { const S = all.find((s) => s.id === id); if (!S) { console.log(`no shot called ${id}. There are: ${all.map((s) => s.id).join(', ')}`); process.exitCode = 1; continue; } await film(planned(S), { ...o, text: o.text ?? (o.sheet || o.every > 1) }); }
})();
