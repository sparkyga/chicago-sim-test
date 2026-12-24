// The ninth on the lakefront without a browser: from the path to the tee on foot, whole holes with the keys, made-up players on the real ground, slow and fast screens, interruptions, random keys.
import { boot, dice, pause, suite } from './boot.mjs';
import { Bag, CLUBS, fly, holdFor, power, TEE, YARD } from '../../src/landmarks/lawn/drive';
import { NINTH } from '../../src/landmarks/lawn/ninth';
import { ball, hit, play, speed } from '../../src/landmarks/lawn/putt';
import { card } from '../../src/ui/card';

const t = suite('nine'), s = await boot({ radius: 420, save: { xp: 5000 }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 5)), C = card(g), D = Math.hypot, [px, pz] = NINTH.pin;
Math.random = dice(Number(process.env.SIM_SEED ?? 5) + 1); // the luck of the game is the same in every run
const peek = () => g.act?.peek?.() ?? null, label = () => g.prompts.current?.label ?? '', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), frames = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) s.frame(dt); }, until = (f, limit = 30, dt = 1 / 60) => { let n = 0; while (n * dt < limit && !f()) { s.frame(dt); n++; } return n * dt; };
const traces = () => [g.act && 'a game', ...stage.scene.children.filter((o) => /^(lawn-(swing|yards|golfball|putt|line|ball)|trail)$/.test(o.name) && o.visible).map((o) => o.name), Math.abs(stage.zoom) > 0.3 && 'zoom', C.on && 'a card', g.avatar.root.getObjectByName('lawn-club') && 'a club', g.avatar.root.getObjectByName('lawn-putter') && 'a putter', document.body.classList.contains('playing') && 'an empty screen'].filter(Boolean).join();
const walk = (x, z, near = 0.4, stop) => { for (let i = 0; i < 1500 && D(x - P.x, z - P.z) > near && !stop?.test(label()); i++) { s.face(x, z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame(); };
const swing = (p, late = 0, dt = 1 / 60) => { I.set('Space', true); frames(Math.max(1, Math.round(holdFor(p) / dt)), dt); I.set('Space', false); frames(1, dt); if (late === null) return; frames(Math.round((0.34 + late) / dt) - 1, dt); I.set('Space', true); frames(1, dt); I.set('Space', false); };
/** How somebody who knows wind and ground would hit it from here, and how the putt breaks. */
const think = () => {
  const q = peek(), bag = new Bag(0), i = CLUBS.findIndex((c) => c.id === q.club), F = { ...NINTH.ground(W), wind: q.wind }, dx = px - q.ball[0], dz = pz - q.ball[2], d = D(dx, dz), ux = dx / d, uz = dz / d, lie = { name: '', keep: q.keep, hard: q.hard }, far = q.yards > q.full * 1.02; let p = Math.min(1, q.yards / q.full), yaw = q.yaw;
  for (let k = 0; k < 6; k++) { const b = fly(bag.strike(i, p, 0, [...q.ball], yaw, lie, () => 0.5), F), a = (b.x - q.ball[0]) * ux + (b.z - q.ball[2]) * uz, r = (b.x - q.ball[0]) * -uz + (b.z - q.ball[2]) * ux; if (!far) p = clamp(p * (1 + ((d - a) / d) * 0.9), 0.15, 1.05); yaw += Math.atan2(r, Math.max(a, 5)) * 0.95; }
  return { p, yaw };
};
const green = NINTH.green(W), roll = (x, z, dir, f) => { const c = { ...ball(x, z), y: NINTH.top(W, x, z) }; hit(c, dir, f); play(green, c, 0); return c; };
const read = () => { const q = peek(), d0 = Math.atan2(pz - q.z, px - q.x); let best = null; for (let f = 4; f <= 81; f += 3) for (let i = 0; i < 25; i++) { const dir = d0 + (i / 12 - 1) * 0.4, c = roll(q.x, q.z, dir, f / 81), v = c.state === 'in' ? f * 0.001 : 1 + D(c.x - px, c.z - pz); if (!best || v < best[0]) best = [v, dir, f]; } return { yaw: -best[1] - Math.PI / 2, frames: best[2] }; };
const tee = async (skip = true) => { if (g.act) { g.act.cancel?.(); g.act = null; } await s.put(NINTH.from[0] - 0.4, NINTH.from[1] - 0.7, 0); for (let i = 0; i < 400 && !g.sites.live.has('ninth'); i++) { s.frame(); await pause(); } s.run(0.3); s.tap('KeyE'); if (skip) { s.tap('Space'); s.run(0.3); } return peek()?.game === 'ninth'; };
/** Play on to the card. */
const hole = (waits = []) => { for (let n = 0; n < 14 && peek() && peek().phase !== 'card'; n++) { until(() => /aim|putt|card/.test(peek()?.phase ?? 'card'), 14); s.run(0.15); const q = peek(); if (!q || q.phase === 'card') break; if (q.phase === 'putt') { const k = read(); P.yaw = k.yaw; s.hold('Space', (k.frames - 0.5) / 60); s.run(0.4); } else { const k = think(); P.yaw = k.yaw; s.run(0.05); swing(k.p); s.run(0.05); waits.push(until(() => !/fly|told/.test(peek()?.phase), 14)); } } until(() => peek()?.phase === 'card', 9); return peek(); };

// ------------------------------------------------------------------------ with the keys --
{
  const [x, z] = NINTH.along(-9, -3); await s.put(x, z, 0); for (let i = 0; i < 400 && !g.sites.live.has('ninth'); i++) { s.frame(); await pause(); } s.run(0.3); walk(...NINTH.from, 0.4, /ninth/); const say = label(); s.tap('KeyE'); const look = until(() => peek().phase !== 'look', 5), at = D(P.x - NINTH.from[0], P.z - NINTH.from[1]);
  const waits = [], got = []; let q = hole(waits); got.push(q?.strokes); const first = { strokes: q?.strokes, big: C.on?.big, putts: q?.putts, xp: S.counts['medal:ninth'] };
  for (let r = 0; r < 3; r++) { s.run(0.7); s.tap('Space'); s.run(0.1); if (peek()?.phase !== 'look') break; s.tap('Space'); s.run(0.2); q = hole(waits); got.push(q?.strokes); }
  t.ok(say === 'The ninth, 323 yards' && look > 2 && look < 2.6 && at < 1.6 && got.length === 4 && Math.max(...got) <= 5 && Math.min(...got) >= 2 && first.big === String(first.strokes), `from the path to the tee on foot, "${say}", ${look.toFixed(1)} s over the hole, then ${got.join(', ')} strokes for somebody who reads wind and green`);
  t.ok(Math.max(...waits) < 6.2, `from each stroke to the next ball ${Math.min(...waits).toFixed(1)} to ${Math.max(...waits).toFixed(1)} s`);
  t.ok(S.best.ninth === Math.min(...got) && S.counts['rounds:ninth'] === 4 && S.counts['medal:ninth'] === g.games.medal('ninth', Math.min(...got)), `fewer is better, every hole counts once: best ${S.best.ninth}, medal ${S.counts['medal:ninth']}`);
  s.run(0.7); s.tap('KeyE'); s.run(0.5); t.ok(!traces() && D(P.x - px, P.z - pz) < 20, `E ends it on the green ${traces()}`);
}
{ // Somebody who never taps and never looks: nine strokes at most, then it is over.
  await tee(); let n = 0; for (; n < 30 && peek() && peek().phase !== 'card'; n++) { until(() => /aim|putt|card/.test(peek()?.phase ?? 'card'), 14); if (peek()?.phase === 'putt') { P.yaw += 2.2; s.hold('Space', 0.5); s.run(0.5); } else if (peek()?.phase === 'aim') { P.yaw = peek().yaw + 0.6; swing(0.35, null); s.run(0.4); s.tap('Space'); s.run(0.2); s.tap('Space'); } }
  const q = peek(); t.ok(q?.phase === 'card' && q.strokes === 10, `after nine strokes without the cup the ball is picked up: ${q?.strokes}`); s.run(0.7); s.tap('KeyE'); s.run(0.4);
}

// -------------------------------------------------------- made-up players on the real ground --
{
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd()), bag = new Bag(0), F = NINTH.ground(W), pace = (d) => { let lo = 0, hi = 1; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (speed(m) < Math.sqrt(2 * 0.56 * (d + 0.4))) lo = m; else hi = m; } return (lo + hi) / 2; };
  /** Hand in thousandths of a second, letting go and tapping, then the putter: direction, and share of the pace. */
  const PEOPLE = { beginner: [70, 75, 0.05, 0.16], casual: [42, 48, 0.03, 0.1], good: [26, 30, 0.018, 0.06], expert: [16, 18, 0.01, 0.035] }, mean = {}, say = [], under = {};
  for (const [n, [a, b, da, dv]] of Object.entries(PEOPLE)) {
    const all = []; for (let r = 0; r < 26; r++) { let [x, z] = NINTH.from, st = 0, lie = TEE; for (;;) { const d = D(px - x, pz - z), yd = d / YARD; if (st >= 9) { st = 10; break; }
      if (st && NINTH.near(d, lie)) { let best = null; const d0 = Math.atan2(pz - z, px - x), f0 = pace(d); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 4; j++) { const f = clamp(f0 * (1 + j * 0.14), 0.02, 1), c = roll(x, z, d0 + i * 0.09, f), v = c.state === 'in' ? 0 : D(c.x - px, c.z - pz); if (!best || v < best[0]) best = [v, d0 + i * 0.09, f]; } const c = roll(x, z, best[1] + gauss() * da, clamp(best[2] * (1 + gauss() * dv), 0.02, 1)); st++; if (c.state === 'in') break; [x, z] = [c.x, c.z]; lie = NINTH.lieAt(W, x, z); continue; }
      const most = NINTH.bagFor(lie); let i = 0; while (i < most && bag.full(i) * lie.keep < yd * 0.99) i++; const p = clamp(yd / (bag.full(i) * lie.keep), 0.15, st ? 1.05 : 1), yaw = Math.atan2(x - px, z - pz) + gauss() * 0.008, c = fly(bag.strike(i, power(Math.max(0.12, holdFor(p) + (gauss() * a) / 1000)), (gauss() * b) / 1000, [x, NINTH.top(W, x, z) + 0.04, z], yaw, lie, rnd), F); st++; [x, z] = [c.x, c.z]; lie = NINTH.lieAt(W, x, z); } all.push(st); }
    mean[n] = all.reduce((q, v) => q + v, 0) / all.length; under[n] = all.filter((v) => v <= 3).length / all.length; say.push(`${n} ${mean[n].toFixed(1)}`);
  }
  t.ok(Object.entries({ beginner: 5.5, casual: 4.6, good: 4.2, expert: 4 }).every(([k, v]) => Math.abs(mean[k] / v - 1) < 0.15), `${say.join(', ')} strokes (the plan: 5.5, 4.6, 4.2, 4.0); three or fewer: ${Object.entries(under).map(([k, v]) => `${k} ${Math.round(v * 100)} %`).join(', ')}`);
  const lies = new Set(); for (let d = -5; d < 330; d += 2) for (let o = -30; o <= 30; o += 3) lies.add(NINTH.lieAt(W, ...NINTH.along(d, o)).name); t.ok(['Fairway', 'Green', 'Bunker', 'Path', 'Rough'].every((n) => lies.has(n)), `the map knows ${[...lies].join(', ').toLowerCase()} here`);
}
{ // The same drive at 30, 60 and 144 pictures a second.
  const end = async (fps) => { await tee(); const r = Math.random; Math.random = () => 0.5; swing(1, 0, 1 / fps); until(() => peek().phase === 'told', 9, 1 / fps); Math.random = r; const q = peek().ball; g.act.cancel?.(); g.act = null; s.run(0.1); return q; };
  const a = await end(30), b = await end(60), c = await end(144), d = Math.max(D(a[0] - b[0], a[2] - b[2]), D(c[0] - b[0], c[2] - b[2])); t.ok(d < 6, `a full drive with 30, 60 and 144 pictures a second ends within ${d.toFixed(1)} m`);
}

// ------------------------------------------------------- interruptions and somebody who presses it all --
{
  const bad = [], stages = { look: async () => { await tee(false); s.run(0.8); }, aim: async () => { await tee(); }, back: async () => { await tee(); I.set('Space', true); s.run(0.6); }, fly: async () => { await tee(); swing(0.9); s.run(0.8); }, told: async () => { await tee(); swing(0.9); until(() => peek().phase === 'told', 9); }, putt: async () => { await tee(); for (let i = 0; i < 7 && peek().phase !== 'putt'; i++) { const k = think(); P.yaw = k.yaw; s.run(0.05); swing(k.p); until(() => /aim|putt|card/.test(peek()?.phase), 14); s.run(0.2); } }, roll: async () => { await stages.putt(); s.hold('Space', 0.5); s.run(0.5); } };
  for (const [a, f] of Object.entries(stages)) for (const b of ['E', 'menu', 'away']) { await f(); const was = peek()?.phase; if (!was) { bad.push(`${a} does not come up`); continue; } if (b === 'E') s.tap('KeyE'); else if (b === 'away') await s.go(1500, 300); else { I.active = false; I.clear(); s.run(0.8); I.active = true; } I.set('Space', false); s.run(1); if (b === 'menu') { if (!g.act) bad.push(`a menu at ${a} ends it`); until(() => /aim|putt|card/.test(peek()?.phase ?? 'card'), 14); s.run(0.4); s.tap('KeyE'); s.run(0.6); } if (traces()) bad.push(`${b} at ${a} leaves ${traces()}`); if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) bad.push(`${b} at ${a}: inside something`); if (b === 'away') { await s.put(...NINTH.from, 0); s.run(0.2); } }
  t.ok(!bad.length, `E, a menu and a teleport at seven moments: nothing is left behind${bad.length ? `: ${bad.slice(0, 5).join('; ')}` : ''}`);
  const wild = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'Backspace', 'KeyE'], cam = stage.camera; let clock = 0, games = 0;
  while (clock < 60 && wild.length < 5) { if (!(await tee())) { wild.push('did not start'); break; } games++; let phase = '', since = clock; const go = (n) => { for (let i = 0; i < n && g.act; i++) { s.frame(); clock += 1 / 60; if (![P.x, P.y, P.z, P.yaw, ...cam.position.toArray(), cam.rotation.x].every(Number.isFinite)) wild.push('not a number'); if (cam.position.y < W.surface(cam.position.x, cam.position.z).y) wild.push('the camera is under the ground'); } };
    while (g.act && clock < 60 && wild.length < 5) { const r = rnd(); if (r < 0.6) { I.set('Space', true); go(rnd() < 0.3 ? 2 : 10 + rnd() * 70); I.set('Space', false); if (rnd() < 0.6) { go(17 + rnd() * 8); s.tap('Space'); } } else if (r < 0.75) { const k = K[Math.floor(rnd() * K.length)]; I.set(k, true); go(rnd() * 40); I.set(k, false); } else if (r < 0.78) s.tap(once[Math.floor(rnd() * once.length)]); else if (r < 0.8) { I.active = false; s.run(rnd()); I.active = true; } else go(rnd() * 70); clock += 0.03; const q = peek(); if (!q) break; if (q.phase !== phase || /aim|putt|card/.test(q.phase)) { phase = q.phase; since = clock; } else if (clock - since > 14) { wild.push(`${phase} for ever`); break; } }
    for (let i = 0; i < 3 && g.act; i++) { s.run(0.4); s.tap('KeyE'); } s.run(0.8); if (traces()) wild.push(`leaves ${traces()}`); }
  t.ok(!wild.length, `${games} games with random hands on the keys, ${clock.toFixed(0)} s${wild.length ? `: ${[...new Set(wild)].join('; ')}` : ''}`);
}
t.done();
