import * as THREE from 'three';
import { audio } from '../core/audio';
import { since, stamp } from '../core/days';
import { sunAt } from '../core/sun';
import type { Game } from '../game/game';
import { clear, later } from '../game/news';
import { LAT, LON } from '../render/atmosphere';
import { U } from '../render/materials';
import { button, el } from '../ui/dom';
import { clink, pickUp, snap } from './bottle/act';
import { Flask, Glint, REST, shade, spark } from './bottle/glass';
import { dog } from './bottle/dog';
import { GIVEN, lakeHat } from './bottle/hat';
import { rim } from './bottle/rim';
import { across, ANSWER, HELLO, HELLO_LONG, Lamp, lamp, type Signal } from './bottle/light';
import { answers, sides } from './bottle/letters';
import { CARD, LAST, Mail, weigh } from './bottle/mail';
import { PAGE } from './bottle/paper';
import { findShore, type Post } from './bottle/shore';
import { Swash } from './bottle/swash';
import { stand } from './bottle/torch';
import { draw, Reader } from './bottle/view';
import { frozen } from './ice';
import { ease } from './shows/kit';

const { sin, cos, min, max, abs, hypot, atan2, exp, floor, round, PI } = Math, D = 180 / PI;
const SPOT = { x: 2146, z: 601 };
/** Where one can stand to be seen from the other side: north and south end of it, and how near the water. */
const REACH = { z0: 560, z1: 660, near: 6 };
/** Looking straight across, within this many radians. */
const AHEAD = 35 / D;

/** Message in a bottle. Somebody of nine and three quarters on the other side of the lake writes, and the wind is the mail. */
export function bottle(g: Game) {
  const W = g.world, P = g.player, mail = new Mail(g), reader = new Reader(g), home = new THREE.Group();
  const counts = () => g.store.data.counts;

  // -------------------------------------------------------------- journal --
  const sky = () => { const c = g.stage.conditions, s = sunAt(c.time, LAT, LON).elevation * D; return { night: s < -9, dusk: s < -5, far: clear(g) }; };
  const now = () => {
    if (mail.out) return mail.words;
    if (mail.planned) { const s = sky(); return s.dusk && !s.far ? 'Stand at the water on a clear night and look straight across. Not tonight. It has to be clear all the way across.' : s.night ? 'It is dark, and clear all the way across. Stand at the water and look straight across.' : 'Stand at the water on a clear night and look straight across.'; }
    return mail.read >= mail.n ? `The bottle is on North Avenue Beach. Letter ${mail.n} has not been answered.` : `There is a letter at the water's edge on North Avenue Beach.`;
  };
  const quest = {
    id: 'bottle', name: 'Message in a bottle', xp: 300, x: 2143, z: SPOT.z, look: [2160, SPOT.z] as [number, number],
    get what() { return g.quests.has('bottle') ? (mail.here === CARD ? `Something glints at the water's edge on North Avenue Beach.` : 'Winnie moved to Ohio. On clear nights somebody at the big dune still blinks back.') : 'A bottle keeps washing up on North Avenue Beach. There is a letter in it.'; },
    get steps() { return [now()]; },
    count: () => (g.quests.has('bottle') || !mail.read ? '' : `Letter ${min(LAST, mail.read)} of ${LAST}`),
  };
  g.quests.add(quest);
  lakeHat();
  g.news.add({ id: 'bottle', ad: 'KETCHUP BOTTLE, empty, gladly returned. Bridgman, Mich.', head: `LIGHT SEEN OVER LAKE. WITNESS: 'IT WAVED.'` });

  // Every letter that was opened can be read again.
  const pages = () => { const n = mail.read, l = Array.from({ length: n }, (_, i) => i + 1); if (counts()['bottle:card']) l.push(CARD); return l; };
  g.pages.add({ id: 'letters', title: 'Letters from Winnie', into: 'quests', when: () => mail.read > 0, count: () => (counts()['bottle:card'] ? `${LAST} and a postcard` : `${mail.read} of ${LAST}`), build: () => {
    const box = el('div', 'letters');
    for (const n of pages()) for (const [i, s] of sides(n, mail).entries()) {
      const e = document.createElement('canvas'), k = s.tall ?? PAGE.h / PAGE.w, w = 260, c = e.getContext('2d');
      e.width = w; e.height = round(w * k);
      if (c) { c.scale(w / PAGE.w, w / PAGE.w); draw(s, c); }
      const b = button('', () => over(n, i), 'letter'); b.append(e, el('span', '', n === CARD ? (i ? 'Postcard, back' : 'Postcard') : i ? `Letter ${n}, page ${i + 1}` : `Letter ${n}`)); b.setAttribute('aria-label', s.say);
      box.append(b);
    }
    return box;
  } });
  /** One page large, over the menu. */
  const over = (n: number, i: number) => {
    const s = sides(n, mail)[i], k = s.tall ?? PAGE.h / PAGE.w, w = round(min(innerWidth - 16, (innerHeight - 24) / k, 720)), wide = max(w, min(innerWidth - 16, 420)), px = min(3, devicePixelRatio || 1), e = document.createElement('canvas'), c = e.getContext('2d');
    e.width = round(wide * px); e.height = round(wide * k * px); e.style.width = `${wide}px`;
    if (c) { c.scale(e.width / PAGE.w, e.width / PAGE.w); draw(s, c); }
    const box = el('div', 'letterover', e); box.tabIndex = 0; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', s.say);
    const off = (ev?: Event) => { ev?.stopPropagation(); ev?.preventDefault(); box.remove(); removeEventListener('keydown', keys, true); }, keys = (ev: KeyboardEvent) => { if (['Escape', 'KeyE', 'KeyJ', 'Enter', 'Space', 'Backspace'].includes(ev.code)) off(ev); };
    box.addEventListener('click', off); addEventListener('keydown', keys, true);
    document.body.append(box); box.focus();
  };

  // ------------------------------------------------------------ the water --
  let post: Post | null = null, checked = 0;
  /** Distance to the water's edge from here, up to 6 m. */
  const toWater = () => { for (let r = 0; r <= REACH.near; r += 1) for (let i = 0; i < (r ? 12 : 1); i++) { const a = (i / 12) * 2 * PI; if (W.surface(P.x + cos(a) * r, P.z + sin(a) * r).water) return r; } return Infinity; };
  const icy = () => frozen(g.stage.conditions.time);
  W.clearing([[SPOT.x - 14, SPOT.z - 6], [SPOT.x + 14, SPOT.z - 6], [SPOT.x + 14, SPOT.z + 6], [SPOT.x - 14, SPOT.z + 6]], { trees: true, furniture: true, cars: true });

  // ----------------------------------------------------------- the bottle --
  /** How it is about: on the sand, held, on its way out or in, stuck upright in the sand once the plan is known, or nowhere. */
  let state: 'none' | 'lie' | 'hand' | 'out' | 'in' | 'stand' = 'none', flask: Flask | null = null, second: Flask | null = null, glint: Glint | null = null, light: Lamp | null = null;
  /** The dark spot under each of the two bottles. */
  let dark: THREE.Mesh[] = [];
  const under = (i: number, x: number, y: number, z: number, wide: number, long: number, yaw = 0) => { const m = dark[i]; m.visible = true; m.position.set(x, y + 0.008, z); m.scale.set(wide, 1, long); m.rotation.y = yaw; };
  let swash: Swash | null = null, along = 0.35, speed = 0, roll = 0, tick = 3.9, sight = -1, drift = { x: 0, z: 0, t: 0, a: 0, from: [0, 0] as [number, number] };
  const build = () => {
    flask = new Flask(); glint = new Glint(); light = new Lamp(); glint.mesh.name = 'bottle-glint';
    dark = [shade(0.62), shade(0.62)]; for (const m of dark) m.visible = false;
    home.name = 'bottle'; home.add(flask.root, light.root, ...dark); g.stage.scene.add(home, glint.mesh);
    state = 'none'; checked = 0;
    return { root: new THREE.Group(), update: (dt: number) => update(dt), dispose: () => { stopShow(); for (const o of [flask, second, glint, light, swash]) o?.dispose(); for (const m of dark) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } home.clear(); dark = []; home.removeFromParent(); flask = second = null; swash = null; glint = null; light = null; state = 'none'; } };
  };
  /** Bring the bottle to where the mail says it is. */
  const settle = () => {
    if (!flask || !post) return;
    const n = mail.here, done = g.quests.has('bottle');
    if (!swash === !icy()) { swash?.dispose(); swash = null; if (!icy() && post) { swash = new Swash(W, post); home.add(swash.mesh); } }
    if (state === 'hand' || state === 'out' || state === 'in') return;
    const want = n ? 'lie' : mail.planned ? 'stand' : 'none';
    if (second && !counts()['bottle:card']) { second.dispose(); second = null; }
    if (want === 'stand' && counts()['bottle:card'] && !second && done) { second = new Flask(true); home.add(second.root); second.free = 1; second.page.visible = false; second.body.rotation.y = 2.5; }
    if (second) { const p = post!, f = second, x = p.x - p.out[0] * 1.35 - p.out[1] * 0.17, z = p.z - p.out[1] * 1.35 + p.out[0] * 0.17; const y = W.floor(x, z, 5).y; f.root.position.set(x, y + 0.045, z); f.root.rotation.set(0.05, 1, -0.06); under(1, x, y, z, 0.15, 0.15); }
    if (want === state) return;
    state = want;
    flask.root.visible = want !== 'none';
    flask.uncork(0); flask.page.visible = want === 'lie';
    if (want === 'stand') { const p = post!, x = p.x - p.out[0] * 1.35, z = p.z - p.out[1] * 1.35; const y = W.floor(x, z, 5).y; flask.root.position.set(x, y + 0.05, z); flask.root.rotation.set(-0.07, 0, 0.05); flask.free = 1; along = 0; under(0, x, y, z, 0.15, 0.15); }
    if (want === 'lie') { along = 0.3; speed = 0; flask.free = 0; }
  };
  /** How high the waves are, 0 to 1, as the water is drawn. */
  const waves = () => min(1, U.uWaves.value < 0 ? 0.15 + hypot(...g.stage.conditions.wind) * 0.07 : 0.1 + U.uWaves.value * 0.2);
  /** Lying at the edge of the water: lifted by the swash, carried up, rolled back, and left behind. */
  const lie = (dt: number) => {
    const f = flask!, p = post!, s = swash, dir = atan2(p.out[1], p.out[0]);
    if (s) {
      const deep = s.at - along;
      if (deep > -0.03) { const was = speed; speed += (s.speed * 0.8 - speed) * (1 - exp(-(2.2 + 9 * max(0, deep)) * dt)); if (abs(speed - was) > 0.01 && abs(speed) > 0.1) near(0.55 + min(0.45, abs(speed))); } else speed *= exp(-7 * dt);
      const a = along; along = min(0.72, max(0.10, along + speed * dt)); if (along !== a) roll -= (along - a) / 0.033;
      if (along <= 0.1 || along >= 0.72) speed = 0;
    } else along = 0.25;
    const X = p.x - p.out[0] * along, Z = p.z - p.out[1] * along, y = W.floor(X, Z, 5).y, float = s ? max(0, min(0.035, (s.at - along) * 0.09)) : 0;
    f.root.position.set(X, y + 0.030 + float, Z);
    const a = -dir + PI / 2 + 0.28 + 0.35 * sin(roll * 0.21);
    f.root.rotation.set(0, 0, 0); f.root.rotateY(a); f.root.rotateX(PI / 2 + REST - float * 3);
    under(0, X + sin(a) * 0.05, y, Z + cos(a) * 0.05, 0.13, 0.46, a); dark[0].visible = !!s && float < 0.012; // in snow and ice it lies in a hollow of its own
    f.body.rotation.y = roll + 0.6; f.floor = y; f.free = 0;
  };
  let clinked = 0;
  const near = (v: number) => { const t = U.uTime.value; if (t - clinked < 1.4 || !g.claims.calls('beach', 'bottle')) return; clinked = t; const p = flask!.root.position; clink(p.x, p.z, v); };
  /** Afloat: out until it is gone, or in until it lies there. */
  const swim = (dt: number) => {
    const f = flask!, p = post!, q = drift, w = g.stage.conditions.wind, wn = hypot(...w) || 1;
    q.t += dt;
    const amp = U.uWaves.value < 0 ? min(1, 0.25 + wn * 0.09) : min(1.15, 0.28 + U.uWaves.value * 0.16), T = 20;
    if (state === 'out') {
      const s = q.t / T, d = 2.4 * q.t * (0.5 + 0.5 * s); // it gathers way
      const x = q.from[0] + p.out[0] * d + (w[0] / wn) * q.t * 0.12, z = q.from[1] + p.out[1] * d + (w[1] / wn) * q.t * 0.12;
      place(f, x, z, amp, q.t);
      f.root.scale.setScalar((1 + 0.9 * min(1, max(0, (hypot(P.x - x, P.z - z) - 4) / 20))) * min(1, max(0.05, (1 - s) / 0.14)));
      if (s >= 1) { f.root.scale.setScalar(1); state = 'none'; f.root.visible = false; settle(); }
    } else {
      const L = 26, s = min(1, q.t / 14), e = s * s * (3 - 2 * s), d = L * (1 - e);
      place(f, p.x + p.out[0] * d, p.z + p.out[1] * d, amp * (0.3 + 0.7 * (1 - s)), q.t);
      if (s >= 1) { state = 'none'; f.root.rotation.set(0, 0, 0); settle(); }
    }
    if (q.t > q.a) { q.a = q.t + 0.8 + Math.random(); const y = W.surface(f.root.position.x, f.root.position.z); if (y.water) g.fx.foam.add(f.root.position.x, y.y + 0.02, f.root.position.z, 0.2, 1.8, 0.3, 0.35); }
  };
  /** Neck up, belly down, and rocking. */
  const place = (f: Flask, x: number, z: number, amp: number, t: number) => {
    const s = W.surface(x, z), y = s.water ? s.y : s.y - 0.02;
    f.root.position.set(x, y + 0.02 + amp * (0.045 * sin(t * 1.9 + x) + 0.022 * sin(t * 3.3 + z)), z);
    f.root.rotation.set(0.95 + 0.18 * sin(t * 1.4 + 1) + 0.1 * sin(t * 2.9), t * 0.22, 0.2 * sin(t * 1.7), 'YXZ'); f.body.rotation.y = 0.6; f.free = 0.3; f.floor = y;
  };

  // --------------------------------------------------------- the last night --
  let show: { s: Signal; t: number; first: boolean; mine: number; way: number } | null = null, flashes: number[] = [], lit = false;
  /** The way to look for somebody who wants to see her, as a yaw. */
  const facing = () => -across(P.x, P.z) - PI / 2;
  const stopShow = () => { show = null; light?.show(0, 0, 0, g.stage.camera.position, 1); g.ambience.hush = 0; document.body.classList.remove('hushed'); };
  /** Three times with the flashlight, then wait. The first time it is what the whole week was for. With `by` the player has done it by hand. */
  const blink = (by = false) => {
    const first = !g.quests.has('bottle'), me = { s: first ? ANSWER : Math.random() < 0.35 ? HELLO_LONG : HELLO, t: by ? 0 : -2.55, first, mine: by ? 3 : 0, way: across(P.x, P.z) };
    if (g.act) g.leaveAct();
    show = me; flashes = [];
    if (first) document.body.classList.add('hushed');
    // The arm comes up, and sinks once she has answered.
    const up = () => (by ? 0 : ease(me.t, -2.55, -2.05) * (1 - ease(me.t, 3.4, 4.6)));
    g.act = stand(g, { yaw: facing(), up, still: first, over: () => show !== me, leave: () => { if (me.first && me.t > me.s.end) win(); else stopShow(); }, cancel: () => { if (show !== me) return; if (me.first && me.t > me.s.end) win(); else stopShow(); } });
  };
  const win = () => {
    if (g.quests.has('bottle')) return;
    const d = g.store.data; d.quests.bottle = Date.now(); mail.end(); stamp(g.store, 'bottle:blinked'); g.store.touch();
    stopShow();
    g.hud.announce('Message in a bottle', '54 miles');
    after = 6;
  };
  let after = 0;
  const night = (dt: number) => {
    // The lamp the player holds: three times on and off, by the button or by hand.
    const on = g.garage.lit;
    if (on !== lit) { lit = on; if (!on && !show && !g.act && mail.planned) { const t = U.uTime.value; flashes = [...flashes, t].filter((q) => t - q < 7); if (flashes.length >= 3 && watching(1.2)) blink(true); } }
    if (!show) return;
    const s = show, was = s.t; s.t += dt;
    if (s.mine < 3) { // on, off, on, off, on, off
      for (let i = 0; i < 3; i++) { const a = -1.95 + i * 0.62; if (was <= a && s.t > a) { g.garage.lamp(true); snap(); } if (was <= a + 0.33 && s.t > a + 0.33) { g.garage.lamp(false); snap(0.7); s.mine = i + 1; } }
      if (s.mine >= 3) s.t = max(0, s.t);
      return;
    }
    g.ambience.hush = s.first ? min(1, max(g.ambience.hush, s.t / 1.5)) : 0;
    const [k, side] = lamp(s.s, s.t);
    light!.show(k, s.way, side, g.stage.camera.position, g.stage.renderer.domElement.height || 720, g.stage.renderer.getPixelRatio?.() || 1);
    if (s.t > s.s.end + (s.first ? 6 : 0.5)) { if (s.first) win(); else { stopShow(); stamp(g.store, 'bottle:blinked'); } }
  };
  /** At the water, by night, where one can see far, looking across. */
  const watching = (wide = 1) => { const s = sky(), a = facing(); return s.night && s.far && abs(P.z - (REACH.z0 + REACH.z1) / 2) < ((REACH.z1 - REACH.z0) / 2) * wide && abs(atan2(sin(P.yaw - a), cos(P.yaw - a))) < AHEAD * wide && toWater() <= REACH.near; };

  // ------------------------------------------------------------ every frame --
  let told = 0, started = 0, hello = false;
  const update = (dt: number) => {
    if (!flask) return;
    if ((checked -= dt) <= 0) { checked = 4; const p = post && W.isReady(SPOT.x, SPOT.z, 30) && W.surface(post.x + post.out[0], post.z + post.out[1]).water && !W.surface(post.x - post.out[0], post.z - post.out[1]).water ? post : findShore(W, SPOT.x, SPOT.z); if (p && (!post || hypot(p.x - post.x, p.z - post.z) > 0.3)) { post = p; swash?.dispose(); swash = null; if (state === 'lie' || state === 'stand') state = 'none'; } settle(); }
    if (!post) return;
    swash?.update(dt, waves());
    if (state === 'lie') lie(dt); else if (state === 'out' || state === 'in') swim(dt);
    if (state !== 'lie' && state !== 'stand') dark[0].visible = false; if (!second) dark[1].visible = false;
    if (state !== 'hand' && flask.root.visible) flask.update(dt); if (second) second.update(dt);
    const p = flask.root.position, c = g.stage.camera.position, was = tick, calls = state === 'lie' && !g.act && g.claims.calls('beach', 'bottle');
    // Seen from the path, the crest of the sand hides the bottle by half a metre: from that far the flash stands above it. `sight` is by how much, below 0 one sees nothing.
    if (calls) { tick += dt; if (floor(was / 4) !== floor(tick / 4)) { const free = (h: number) => !W.hidden(c.x, c.y, c.z, p.x, p.y + h, p.z); sight = free(0.08) ? 0.02 : hypot(c.x - p.x, c.z - p.z) > 40 && free(0.7) ? 0.7 : -1; } }
    glint!.show(p.x, p.y + sight, p.z, calls && sight > 0 ? spark(tick) * (hypot(c.x - p.x, c.z - p.z) < 5 ? 0.25 : 1) : 0, g.stage.renderer.domElement.height || 720);
    night(dt);
    offer(dt);
  };
  /** The pages are drawn while somebody walks the last steps to the bottle, picks it up and pulls the cork. */
  const ahead = (dt: number) => { const n = mail.here; if (n) reader.prepare(n, () => { const l = sides(n, mail); return [l, l.length === 1 && answers(n, g).length > 0]; }, dt); };
  const offer = (dt: number) => {
    if (g.act || !g.garage.walking || P.swimming || !post) return;
    const p = flask!.root.position, d = hypot(P.x - p.x, P.z - p.z);
    if (state === 'lie' && d < 5) ahead(dt); else if (d > 12) reader.forget();
    if (state === 'lie' && d < 1.9) { g.prompts.offer({ label: 'Pick up the bottle', dist: d * 0.4, act: () => { state = 'hand'; if (pickUp({ g, mail, flask: flask!, reader, sides: (n) => sides(n, mail), answers: (n) => answers(n, g), ahead, spot: () => post!, water, thrown, put: () => { state = 'none'; settle(); }, splash, gift: (n) => n === LAST && !counts()[GIVEN], given })) return; state = 'none'; settle(); } }); return; }
    if (!mail.planned || show || P.z < REACH.z0 || P.z > REACH.z1 || !(toWater() <= REACH.near)) return;
    const s = sky();
    if (s.night && s.far) { if (watching()) g.prompts.offer({ label: g.quests.has('bottle') ? 'Blink' : 'Blink three times', dist: 1.6, act: () => blink() }); }
    else if (!g.quests.has('bottle') && d < 5) g.prompts.offer({ label: 'Look across the lake', dist: 1.8, act: () => { void wish(); } });
  };
  const wish = async () => {
    const s = sky();
    if (s.dusk && s.far && !s.night) { g.hud.say('Almost. It has to be really dark.'); return; }
    await later(g, '', s.dusk ? 'Not tonight. It has to be clear all the way across.' : 'It has to be dark, and clear all the way across.', { night: true, clear: true });
  };
  const water = (x: number, z: number) => { const s = W.surface(x, z); return s.water && W.floor(x, z, 0.4).kind === 'water' ? s.y : null; };
  const thrown = (n: number) => { state = 'hand'; told = n; };
  const splash = (x: number, y: number, z: number) => {
    const L = 0.3 + 0.7 * audio.near(x, z, 70);
    audio.play('splash', 0.7 * L); audio.tone(180, 0.10 * L, 0.18, 'sine', 0.05, 0.01, 90);
    g.fx.burst(x, y + 0.05, z, 16, 1.6, { color: 0xf2fafc, size: 0.11, life: 0.7, up: 3.4 });
    for (const [s, l] of [[0.25, 1.1], [0.5, 1.7], [0.8, 2.3]]) g.fx.foam.add(x, y + 0.02, z, s, l, s * 0.7, 0.6);
    state = 'out'; flask!.root.position.set(x, y, z); flask!.free = 0.3;
    drift = { x, z, t: 0, a: 0.8, from: [x, z] };
    wind = 1.5;
  };
  let wind = 0;
  /** The last letter brings a hat along. Whoever wears none puts it on. */
  const given = () => { const l = g.store.data.look; counts()[GIVEN] = 1; if (l.hat === 'none') { l.hat = 'lake'; g.avatar.dress(l); } g.store.touch(); gifted = true; };
  let gifted = false;

  g.each.push((dt) => {
    if (!(dt > 0)) return;
    if (wind > 0 && (wind -= dt) <= 0) g.hud.say(weigh(mail.wind, g.settings.weather !== 'live'), 6);
    if (after > 0 && (after -= dt) <= 0) g.progress.gain(quest.xp, 'Message in a bottle');
    // On the last night the lamps on the buoys go dark, so that there is one light on the horizon and not a dozen. Here, since the site may be gone.
    { const want = show?.first && show.mine >= 3 ? 1 : 0, u = U.uStill; if (u.value !== want) u.value = abs(want - u.value) < 0.004 ? want : u.value + (want - u.value) * min(1, dt * 2.2); }
    if (gifted && !g.act) { gifted = false; g.hud.say(`New in Look: Lake hat.${g.hud.how(' Press L.', '')}`, 7); }
    if (!g.settled || !g.input.active) return;
    started += dt;
    mail.update(dt);
    // News of the mail: once per letter, a few seconds into the session, and never in the middle of something.
    if (!mail.told && !g.act && !g.tutorial.running && started > 6 && mail.here && mail.here !== told) {
      const h = hypot(P.x - SPOT.x, P.z - SPOT.z);
      if (mail.here > 1 && h > 40) g.hud.say(`Something glints at the water's edge on North Avenue Beach.${mail.n === 2 && since(g.store, 'bottle:look') < 1.5 ? ' It found a current.' : ''}`, 7);
      if (mail.here > 1 || h < 200) mail.tell();
    }
    if (!g.quests.has('bottle')) return;
    // She does not wait to be asked any more: once a night, when somebody stands there.
    if (!hello && !show && !g.act && flask && since(g.store, 'bottle:blinked') > 10 && hypot(P.x - SPOT.x, P.z - SPOT.z) < 60 && watching(1.4)) { hello = true; show = { s: HELLO_LONG, t: -1.5, first: false, mine: 3, way: across(P.x, P.z) }; }
  });
  mail.onCome = (_n, now) => {
    told = 0;
    if (!flask) return;
    // Whoever is close sees it come in.
    if (now && state === 'none' && post && hypot(P.x - post.x, P.z - post.z) < 90) { state = 'in'; drift = { x: 0, z: 0, t: 0, a: 1, from: [0, 0] }; flask.root.visible = true; flask.page.visible = true; flask.uncork(0); } else settle();
  };

  g.sites.add({ id: 'bottle', x: SPOT.x, z: SPOT.z, r: 230, build });
  g.sites.add({ id: 'bottle-ice', x: SPOT.x, z: SPOT.z, r: 230, build: () => { const p = icy() ? post ?? findShore(W, SPOT.x, SPOT.z) : null; return p ? rim(g, p) : {}; } });
  dog(g, () => mail.here === 3);
  // The ice comes and goes with the season.
  let ice = false, look = 0;
  g.each.push((dt) => { if ((look -= dt) > 0) return; look = 1; const i = icy(); if (i !== ice) { ice = i; g.sites.drop('bottle-ice'); if (state === 'lie' || state === 'stand') state = 'none'; checked = 0; } });
}
