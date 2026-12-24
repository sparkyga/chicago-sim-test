// The full swing without a browser: ten balls at the flags, five long drives, made-up players of different skill, slow and fast screens, interruptions, and somebody who presses everything.
import { boot, dice, pause, suite } from './boot.mjs';
import { Bag, CLUBS, fly, holdFor, mild, points, power, TEE, YARD } from '../../src/landmarks/lawn/drive';
import { RANGE } from '../../src/landmarks/lawn/range';
import { UPPER } from '../../src/landmarks/lawn/upperdeck';
import { at, locate, PLATFORM } from '../../src/landmarks/wrigley/plan';
import { card } from '../../src/ui/card';

const t = suite('swing'), s = await boot({ radius: 260, save: { xp: 5000, best: { drive: 257 } }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 5));
Math.random = dice(Number(process.env.SIM_SEED ?? 5) + 1); // the luck of the game is the same in every run
const peek = () => g.act?.peek?.() ?? null, label = () => g.prompts.current?.label ?? '', C = card(g), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.hypot;
const until = (f, limit = 30, dt = 1 / 60) => { let n = 0; while (n * dt < limit && !f()) { s.frame(dt); n++; } return n * dt; }, frames = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) s.frame(dt); };
const lit = () => { let v = 0; stage.scene.traverse((o) => { if (o.name === 'golf-flags') { const a = o.geometry.getAttribute('lit'); for (let i = 0; i < a.count; i++) v = Math.max(v, a.getX(i)); } }); return v > 0.05; };
/** What a game may not leave behind. */
const traces = () => [g.act && 'a game', ...stage.scene.children.filter((o) => /^(lawn-(swing|yards|golfball|line|ball)|trail)$/.test(o.name) && o.visible).map((o) => o.name), Math.abs(stage.zoom) > 0.3 && 'zoom', P.autoRun && 'auto-walk', C.on && 'a card', g.avatar.root.getObjectByName('lawn-club') && 'a club', lit() && 'a lit flag', document.body.classList.contains('playing') && 'an empty screen'].filter(Boolean).join();
const walk = (x, z, near = 0.4, stop) => { for (let i = 0; i < 1500 && D(x - P.x, z - P.z) > near && !stop?.test(label()); i++) { s.face(x, z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame(); return D(x - P.x, z - P.z); };
/** One swing with the keys: share of a full one, and seconds the tap is off (null: no tap). */
const swing = (p, late = 0, dt = 1 / 60) => { I.set('Space', true); frames(Math.max(1, Math.round(holdFor(p) / dt)), dt); I.set('Space', false); frames(1, dt); if (late === null) return; frames(Math.round((0.34 + late) / dt) - 1, dt); I.set('Space', true); frames(1, dt); I.set('Space', false); };
/** How somebody who knows the wind would hit this ball: tried in the head. */
const think = (q = peek()) => {
  const bag = new Bag(q.drop), i = CLUBS.findIndex((c) => c.id === q.club), F = { ground: (x, z) => W.surface(x, z).y, wind: q.wind }, dx = q.to.x - q.tee[0], dz = q.to.z - q.tee[2], d = D(dx, dz), ux = dx / d, uz = dz / d;
  let p = Math.min(1.05, q.yards / bag.full(i)), yaw = q.yaw;
  for (let k = 0; k < 6; k++) { const b = fly(bag.strike(i, p, 0, q.tee, yaw, TEE, () => 0.5), F), a = (b.x - q.tee[0]) * ux + (b.z - q.tee[2]) * uz, r = (b.x - q.tee[0]) * -uz + (b.z - q.tee[2]) * ux; p = clamp(p * (1 + ((d - a) / d) * 0.9), 0.2, 1.1); yaw += Math.atan2(r, d) * 0.95; }
  return { p, yaw };
};
/** To a bay from the back of the deck, on foot. */
const bay = async (i, up) => { const b = RANGE.bays[i], y = up ? RANGE.deck : RANGE.floor; if (g.act) { g.act.cancel?.(); g.act = null; } await s.put(...RANGE.out(b, -3.6, -0.3), 0, y + 0.3); for (let n = 0; n < 400 && !g.sites.live.has('range'); n++) { s.frame(); await pause(); } s.run(0.2); const left = walk(...RANGE.out(b, -1.4, -0.3), 0.3, up ? /flags/ : /drive/); return { b, left, label: label() }; };

// ------------------------------------------------------------- ten balls at the flags --
{
  const miss = [], waits = [], got = []; let feet = 0;
  for (const i of [3, 10, 20, 27]) {
    const r = await bay(i, true); if (r.label !== 'Ten balls at the flags') { miss.push(`bay ${i}: "${r.label}"`); continue; }
    s.tap('KeyE'); const seen = {};
    for (let n = 0; n < 10 && peek(); n++) {
      until(() => peek().phase === 'aim', 9); const q = peek(); seen[q.pin] = (seen[q.pin] ?? 0) + 1; s.run(0.2);
      const k = think(); P.yaw = k.yaw; s.run(0.1); const x = P.x, z = P.z; swing(k.p); s.run(0.04); feet = Math.max(feet, D(P.x - x, P.z - z));
      if (peek().phase !== 'fly') { miss.push(`ball ${n + 1} from bay ${i} is not hit: ${JSON.stringify(peek()).slice(0, 90)}`); break; }
      waits.push(until(() => peek()?.phase !== 'fly' && peek()?.phase !== 'told', 12)); if (peek().last < 0) miss.push('no points counted');
    }
    if (peek()?.phase !== 'card') { miss.push(`bay ${i}: no card, ${JSON.stringify(peek()).slice(0, 120)}`); continue; }
    if (Object.values(seen).join() !== '2,2,2,2,2') miss.push(`flags: ${JSON.stringify(seen)}`);
    got.push(peek().points); if (C.on?.big !== String(got.at(-1)) || C.on.boxes.length !== 10 || C.on.boxes.reduce((a, b) => a + b.n, 0) !== got.at(-1)) miss.push('the card says something else');
    s.run(0.7); s.tap('KeyE'); s.run(1.2); if (traces()) miss.push(`leaves ${traces()}`);
  }
  t.ok(!miss.length && Math.min(...got) >= 75 && feet < 0.02, `ten balls from four bays of the upper tier, on foot from the back of the deck: ${got.join(', ')} of 100 for somebody who reads the wind and taps in time${miss.length ? `; ${miss.slice(0, 4).join('; ')}` : ''}`);
  t.ok(Math.max(...waits) <= 6.05, `from hit to next ball ${Math.min(...waits).toFixed(1)} to ${Math.max(...waits).toFixed(1)} s without touching anything`);
  t.ok(S.best.pins === Math.max(...got) && S.counts['rounds:pins'] === got.length && S.counts['medal:pins'] === g.games.medal('pins', Math.max(...got)), `every round counts once: best ${S.best.pins}, ${S.counts['rounds:pins']} rounds, medal ${S.counts['medal:pins']}`);
}
{ // With nothing but Space.
  await bay(8, true); s.tap('KeyE'); let time = 0; const real = s.frame; s.frame = (dt) => { real(dt); time += dt ?? 1 / 60; };
  for (let n = 0; n < 10; n++) { until(() => peek().phase === 'aim', 9); swing(Math.min(1, peek().yards / peek().full), (rnd() - 0.5) * 0.08); s.run(0.45); s.tap('Space'); s.run(0.4); s.tap('Space'); }
  s.frame = real; const deaf = peek().phase === 'card'; s.tap('Space'); const still = peek().phase === 'card'; s.run(0.7); s.tap('Space'); s.run(0.1);
  t.ok(deaf && still && peek()?.phase === 'aim' && peek().left === 10 && time < 32, `somebody in a hurry hits ten balls in ${time.toFixed(0)} s; the card is deaf at first, then Space begins again`);
  s.tap('KeyE'); s.run(1); t.ok(!traces(), `E in the middle ends it ${traces()}`);
}

// ------------------------------------------------------------- the upper deck of the ballpark --
{
  const miss = [], got = [], waits = [], words = {}, [tx, , tz] = UPPER.tee, players = () => stage.scene.getObjectByName('ballplayers')?.visible, greens = () => { let v = null; stage.scene.traverse((o) => { if (o.name === 'golf-greens') v = o.visible; }); return v; };
  await s.put(...at(24.5, 19), 0, 16.2); s.run(0.4); const below = greens();
  for (const [k, o] of [[24.5, 16], [24.5, 11], [24.5, 6], [24.5, 3.2], [25.2, 3.2], [25.8, 3]]) walk(...at(k, o), 0.5);
  walk(tx, tz, 0.5, /flags/); const up = label();
  s.tap('KeyE'); s.run(0.2); const aside = players() === false;
  for (let n = 0; n < 10 && peek(); n++) { until(() => peek().phase === 'aim', 9); s.run(0.1); const k = think(); P.yaw = k.yaw; s.run(0.1); swing(k.p); s.run(0.04); waits.push(until(() => !/fly|told/.test(peek()?.phase), 12, 1 / 60)); }
  got.push(peek()?.points); const shown = greens(); s.run(0.7); s.tap('KeyE'); s.run(1.2); if (traces()) miss.push(`leaves ${traces()}`);
  t.ok(up === 'Ten balls at the flags' && peek() === null && got[0] >= 75 && Math.max(...waits) <= 6.05 && aside && shown && !below && players() === true && !miss.length, `from the gallery up the stairs to the upper deck, "${up}": ${got[0]} of 100, at most ${Math.max(...waits).toFixed(1)} s from ball to ball; the players make room and come back, greens only show from up there${miss.length ? `; ${miss}` : ''}`);
  // Too long: into the ivy, over the wall. Every ball ends somewhere. Three rounds, and more until one has been seen in the ivy.
  let balls = 0; for (let r = 0; r < 3 || (r < 12 && !words['Ground rule double']); r++) { P.place(tx, tz, 0); P.y = PLATFORM.y; s.run(0.3); s.tap('KeyE'); for (let n = 0; n < 10 && peek()?.game === 'pins'; n++) { until(() => peek().phase === 'aim', 9); for (let i = 0; i < 5 && peek().club !== ['hybrid', 'wood', 'driver'][(n + r) % 3]; i++) { s.hold('KeyW', 0.08); s.run(0.08); } P.yaw = peek().yaw + (rnd() - 0.5) * 0.5; swing(0.8 + rnd() * 0.3, (rnd() - 0.5) * 0.06); if (!until(() => peek().phase === 'told', 9)) miss.push('a ball that never ends'); balls++; const q = peek(); words[q.word.replace(/\d+ /, 'n ')] = (words[q.word.replace(/\d+ /, 'n ')] ?? 0) + 1; if (![q.x, q.y, q.z].every(Number.isFinite) || q.y < 4 || q.y > 60) miss.push(`a ball at ${q.y}`); } s.run(0.7); if (peek()?.phase === 'card') s.tap('KeyE'); s.run(0.5); if (g.act) { g.act.cancel?.(); g.act = null; } }
  t.ok(!miss.length && words['Ground rule double'] > 0 && words['A souvenir'] > 0, `${balls} balls hit too far end as ${Object.entries(words).map(([k, n]) => `${k} (${n})`).join(', ')}${miss.length ? `; ${miss.slice(0, 3)}` : ''}`);
  // Nobody gets down from there the short way.
  let fell = 0; for (let i = 0; i < 24; i++) { const [x, z] = at(26.5 + ((i % 4) - 1.5) * 0.2, 0.3 + (i % 3) * 0.7); P.x = x; P.z = z; P.y = PLATFORM.y + 0.05; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = i * 0.55; s.run(0.05); I.set('KeyW', true); I.set('ShiftLeft', true); s.run(0.25); if (i % 2) I.set('Space', true); s.run(1.2); for (const k of ['Space', 'KeyW', 'ShiftLeft']) I.set(k, false); s.run(0.7); if (P.y < PLATFORM.y - 0.2 && locate(P.x, P.z).s < 2.6) fell++; }
  t.ok(!fell, `running and jumping at the ropes in all directions, ${fell || 'nobody'} falls off the platform`);
}

{ // V is the other view of the game, not the one for walking.
  const near = () => { const q = peek().tee ?? RANGE.out(RANGE.bays[9], RANGE.tee, 0), c = stage.camera.position; return D(c.x - q[0], c.z - (q[2] ?? q[1])); }, foot = S.camera.foot, got = [];
  for (const up of [true, false]) { await bay(9, up); s.tap('KeyE'); s.run(1); const a = near(); s.tap('KeyV'); s.run(1.5); const b = near(); swing(0.8); s.run(0.1); const hit = peek().phase === 'fly'; s.tap('KeyE'); s.run(0.3); await bay(9, up); s.tap('KeyE'); s.run(1); const c = near(); s.tap('KeyV'); s.run(1.5); got.push([a, b, c, near(), hit]); s.tap('KeyE'); s.run(0.3); }
  t.ok(got.every(([a, b, c, d, hit]) => a - b > 0.8 && Math.abs(c - b) < 0.05 && Math.abs(d - a) < 0.05 && hit) && S.camera.foot === foot, `V goes from ${got[0][0].toFixed(1)} to ${got[0][1].toFixed(1)} m behind the ball, stays so for the next game and leaves the view for walking alone`);
}
{ // Behind every flag the camera stands on the grass and sees ball and flag.
  const bad = [], seen = new Set(), cam = stage.camera;
  const watch = (name) => { for (let n = 0; n < 10 && peek()?.game === 'pins'; n++) { until(() => peek().phase === 'aim', 9); const q = peek(); swing(Math.min(1.05, q.yards / q.full)); until(() => peek().cut, 4); s.run(0.3); const c = cam.position, f = q.to; if (seen.has(`${name}${q.pin}`)) { s.tap('Space'); s.run(0.3); s.tap('Space'); continue; } seen.add(`${name}${q.pin}`); let clear = !W.collision.blocked(c.x, c.z, c.y - 0.3, c.y + 0.3); for (let k = 0.1; k < 0.95 && clear; k += 0.05) clear = !W.collision.blocked(c.x + (f.x - c.x) * k, c.z + (f.z - c.z) * k, c.y + (f.y + 1.5 - c.y) * k - 0.1, c.y + (f.y + 1.5 - c.y) * k + 0.1); if (!clear || c.y < W.surface(c.x, c.z).y + 1 || D(c.x - f.x, c.z - f.z) > 16) bad.push(`${name} ${Math.round(q.yards)} yards`); } if (g.act) { g.act.cancel?.(); g.act = null; } s.run(0.2); };
  await s.put(UPPER.tee[0], UPPER.tee[2], 0, 22.4); s.run(0.4); s.tap('KeyE'); watch('ballpark'); await bay(12, true); s.tap('KeyE'); watch('range');
  t.ok(!bad.length && seen.size === 10, `behind all ${seen.size} flags the camera stands free and sees the flag${bad.length ? `; not at ${bad.join(', ')}` : ''}`);
}

// ------------------------------------------------------------------------- long drive --
{
  const miss = [], all = {}, old = S.best.drive;
  for (const [i, wind, p] of [[2, [0, 0], 1], [10, [11, 4], 1], [18, [0, 13], 1], [30, [-6, -9], 1], [14, [0, 0], 1.1]]) {
    s.conditions.wind = wind; const r = await bay(i, false); if (r.label !== 'Long drive, five balls') { miss.push(`bay ${i}: "${r.label}", ${r.left.toFixed(1)} m left at height ${P.y.toFixed(1)}`); continue; }
    s.tap('KeyE'); const l = [], waits = [];
    for (let n = 0; n < 5; n++) { until(() => peek().phase === 'aim', 9); s.run(0.1); swing(p); until(() => peek().phase === 'told', 9); l.push(peek().yards); waits.push(until(() => peek().phase !== 'told', 3)); }
    if (peek()?.phase !== 'card' || peek().longest !== Math.max(...l) || C.on?.big !== String(Math.max(...l))) miss.push(`bay ${i}: ${JSON.stringify(peek())?.slice(0, 150)}`);
    all[`${wind} ${p}`] = l; s.run(0.7); s.tap('KeyE'); s.run(0.6); if (traces()) miss.push(`leaves ${traces()}`);
  }
  s.conditions.wind = [2, -1];
  const full = Object.entries(all).filter(([k]) => k.endsWith(' 1')).flatMap(([, l]) => l), most = all['0,0 1.1'] ?? [];
  t.ok(!miss.length && Math.min(...full) > 225 && Math.max(...full) < 242 && Math.max(...full) - Math.min(...full) < 12 && Math.max(...most) > 251 && Math.max(...most) < 262, `clean drives from the lower deck go ${Math.min(...full)} to ${Math.max(...full)} yards in any wind and wherever the net stands, with all one has ${Math.max(...most)}${miss.length ? `; ${miss.slice(0, 3).join('; ')}` : ''}`);
  t.ok(S.best.drive === Math.max(old, ...full, ...most) && S.counts['rounds:drive'] === Object.keys(all).length, `the old record of ${old} yards stays until it is beaten: ${S.best.drive}, ${S.counts['rounds:drive']} rounds`);
}

// ----------------------------------------------------------- one swing, felt by the hand --
{
  const q = { hold: [], tap: [] };
  for (const [h, want] of [[0.475, 0.5], [0.95, 1], [1.05, 1.1], [1.3, 1]]) q.hold.push(Math.abs(power(h) - want));
  const bag = new Bag(0), F = { ground: () => 0, wind: [0, 0] }, far = (e, p = 1) => { const b = fly(bag.strike(3, p, e, [0, 0.05, 0], 0, TEE, () => 0.5), F); return [D(b.x, b.z) / YARD, b.x / YARD]; }, clean = far(0)[0];
  for (const e of [-0.02, -0.01, 0.01, 0.02]) q.tap.push(Math.abs(far(e)[0] - clean));
  const early = far(-0.06), late = far(0.06), none = far(null);
  t.ok(Math.max(...q.hold) < 0.01 && Math.max(...q.tap) < 0.5 && early[0] < clean * 0.97 && late[0] < clean * 0.97 && Math.sign(early[1]) === -Math.sign(late[1]) && Math.abs(early[1]) > 3 && none[0] < clean * 0.85, `a wood goes ${clean.toFixed(0)} yards when the tap is within 20 ms; 60 ms early ${early[0].toFixed(0)} and ${Math.abs(early[1]).toFixed(0)} to one side, late ${late[0].toFixed(0)} and ${Math.abs(late[1]).toFixed(0)} to the other, without a tap ${none[0].toFixed(0)}`);
}
{ // The same hands at 30, 60 and 144 pictures a second.
  const end = async (fps, late) => { await bay(12, false); s.tap('KeyE'); s.run(0.4); const r = Math.random; Math.random = () => 0.5; swing(1, late, 1 / fps); const sh = () => peek(); until(() => sh().phase === 'told', 9, 1 / fps); const y = sh().yards; Math.random = r; g.act.cancel?.(); g.act = null; s.run(0.1); return y; };
  const a = [], b = []; for (const f of [30, 60, 144]) { a.push(await end(f, 0)); b.push(await end(f, 0.1)); }
  t.ok(Math.max(...a) - Math.min(...a) <= 5 && Math.max(...b) - Math.min(...b) <= 14, `the same swing with 30, 60 and 144 pictures a second: ${a.join(', ')} yards, with a late tap ${b.join(', ')}`);
}

{ // Hands do not wait for a frame: they press, let go and tap whenever they want, and the swing takes them at their word.
  const end = async (fps, hold, off) => {
    await bay(12, false); s.tap('KeyE'); s.run(0.4); const dt = 1 / fps; let now = 1000; const frame = () => { now += dt * 1000; I.clock(now, dt); g.act.update(dt); I.endFrame(); };
    const down = now + 3.7, up = down + hold * 1000, tap = up + (0.34 + off) * 1000, when = [[down, true], [up, false], [tap, true], [tap + 60, false]], r = Math.random; Math.random = () => 0.5;
    for (let n = 0; n < 9 * fps && peek().phase !== 'told'; n++) { while (when.length && when[0][0] <= now + dt * 1000) { const [at, on] = when.shift(); I.set('Space', on, at); } frame(); }
    Math.random = r; const q = peek(), sw = [q.yards, q.e]; I.clear(); g.act.cancel?.(); g.act = null; s.run(0.1); return sw;
  };
  const say = [], bad = []; for (const [h, off] of [[0.95, 0], [0.6, 0], [0.95, -0.05], [0.95, 0.06]]) { const got = []; for (const f of [24, 30, 60, 75, 144]) got.push(await end(f, h, off)); const y = got.map((q) => q[0]), e = got.map((q) => Math.abs(q[1] - off) * 1000); if (Math.max(...y) - Math.min(...y) > 2 || Math.max(...e) > 0.6) bad.push(`${h} s, ${off}: ${y}, ${e.map((v) => v.toFixed(1))} ms`); say.push(Math.round(y[2])); }
  t.ok(!bad.length, `the same hands at 24, 30, 60, 75 and 144 pictures a second hit the same ball: ${say.join(', ')} yards, within 2, the tap exact to half a thousandth${bad.length ? `; not ${bad.join('; ')}` : ''}`);
}

// --------------------------------------------------------------------- made-up players --
{
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd()), PINS = [60, 90, 110, 160, 190], at = (r, q) => r[Math.min(r.length - 1, Math.floor(r.length * q))];
  /** How exactly they hold and tap, in thousandths of a second, and how much of the wind they allow for. */
  const PEOPLE = { beginner: [70, 75, 0.2], casual: [42, 48, 0.5], good: [26, 30, 0.8], expert: [16, 18, 0.95] };
  const bag = new Bag(3.7), said = [], med = {};
  for (const v of [0, 4]) for (const [n, [a, b, read]] of Object.entries(PEOPLE)) {
    const r = [];
    for (let k = 0; k < 50; k++) { let sum = 0; const q = rnd() * 6.28, F = { ground: () => 0, wind: [Math.cos(q) * v, Math.sin(q) * v] }; for (const yd of [...PINS, ...PINS]) { const i = bag.pick(yd), want = clamp(yd / bag.full(i), 0.2, 1.05), d = yd * YARD, ref = fly(bag.strike(i, want, 0, [0, 3.75, 0], 0, TEE, () => 0.5), F), h = holdFor(clamp(want * (1 + ((ref.z + d) * read) / d), 0.2, 1.1)) + (gauss() * a) / 1000, b1 = fly(bag.strike(i, power(h), (gauss() * b) / 1000, [0, 3.75, 0], Math.atan2(ref.x * read, d) + gauss() * 0.008, TEE, rnd), F); sum += points(D(b1.x, b1.z + d), d); } r.push(sum); }
    r.sort((x, y) => x - y); med[`${n}${v}`] = at(r, 0.5); said.push(`${n} ${at(r, 0.5)}`);
  }
  const ok = Object.entries({ beginner0: [32, 46], casual0: [54, 70], good0: [76, 92], expert0: [90, 100], beginner4: [27, 42], casual4: [48, 65], good4: [73, 90], expert4: [86, 100] }).filter(([k, [a, b]]) => med[k] < a || med[k] > b);
  t.ok(!ok.length, `ten balls: ${said.slice(0, 4).join(', ')} without wind, ${said.slice(4).join(', ')} in 4 m/s (the plan: 42, 62, 84, 95 and 32, 57, 81, 94)${ok.length ? `; off: ${ok.map(([k]) => k)}` : ''}`);
  const m = [mild([0, 0]), mild([3, 0]), mild([9, 12])].map(([x, z]) => D(x, z)); t.ok(m[0] === 0 && m[1] === 3 && Math.abs(m[2] - 4) < 1e-9, 'the wind on a golf ball is the real one, but never more than 4 m/s');
}

// ----------------------------------------------------- interruptions at every moment --
{
  const bad = [], stages = { aim: () => s.run(0.3), back: () => { I.set('Space', true); s.run(0.6); }, down: () => { I.set('Space', true); s.run(0.6); I.set('Space', false); s.run(0.15); }, fly: () => { swing(0.9); s.run(0.6); }, cut: () => { swing(0.9); s.run(1.9); }, told: () => { swing(0.9); until(() => peek().phase === 'told', 9); s.run(0.2); } };
  const breaks = { E: () => { s.tap('KeyE'); }, menu: () => { I.active = false; I.clear(); s.run(1); I.active = true; }, call: () => { I.clear(); for (let i = 0; i < 3; i++) s.frame(0.1); }, bike: () => { s.tap('KeyX'); s.tap('Digit1'); }, away: () => s.go(1500, 300) };
  let n = 0;
  for (const up of [true, false]) for (const [a, f] of Object.entries(stages)) for (const [b, h] of Object.entries(breaks)) {
    if (up !== (n % 2 === 0) && b !== 'E' && b !== 'away') { n++; continue; } n++;
    const r = await bay(4 + (n % 20), up); if (!r.label) { bad.push(`no way in after ${b}`); continue; }
    s.tap('KeyE'); s.run(0.1); f(); const left = peek()?.left; await h(); I.set('Space', false); s.run(1.2);
    if (b === 'E' || b === 'away') { if (traces()) bad.push(`${b} at ${a}: leaves ${traces()}`); } else if (!g.act) bad.push(`${b} at ${a} ends the game`); else { if ((a === 'aim' || a === 'back') && peek().left !== left) bad.push(`${b} at ${a} costs a ball`); until(() => peek()?.phase === 'aim', 12); if (peek()?.phase !== 'aim' || peek().swing !== 'ready') bad.push(`${b} at ${a}: ${JSON.stringify(peek())?.slice(0, 90)}`); s.tap('KeyE'); s.run(1); if (traces()) bad.push(`${b} at ${a}, then E: leaves ${traces()}`); }
    if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) bad.push(`${b} at ${a}: inside something`);
  }
  t.ok(!bad.length, `E, a menu, a call, a bike and a teleport at every moment of a ball: nothing is left behind, nobody is stuck, no ball is lost${bad.length ? `: ${bad.slice(0, 5).join('; ')}` : ''}`);
}

// ------------------------------------------------------------- somebody presses it all --
{
  const bad = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowUp'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'Backspace', 'KeyE'], cam = stage.camera;
  let secs = 0, games = 0;
  for (const up of [true, false, 'ballpark']) {
    for (let clock = 0; clock < 60;) {
      if (up === 'ballpark') { await s.put(UPPER.tee[0], UPPER.tee[2], 0, 22.4); s.run(0.3); } else await bay(5 + (games % 9) * 3, up); s.tap('KeyE'); if (!g.act) { bad.push('did not start'); break; }
      games++; let phase = '', since = clock;
      const step = (n) => { for (let i = 0; i < n && g.act; i++) { s.frame(); clock += 1 / 60; if (![P.x, P.y, P.z, P.yaw, ...cam.position.toArray(), cam.rotation.x].every(Number.isFinite)) bad.push('not a number'); if (cam.position.y < W.surface(cam.position.x, cam.position.z).y) bad.push('the camera is under the ground'); } };
      while (g.act && clock < 60 && bad.length < 9) {
        const r = rnd();
        if (r < 0.6) { I.set('Space', true); step(rnd() < 0.3 ? 2 : 10 + rnd() * 70); I.set('Space', false); if (rnd() < 0.6) { step(17 + rnd() * 8); s.tap('Space'); } } else if (r < 0.75) { const k = K[Math.floor(rnd() * K.length)]; I.set(k, true); step(rnd() * 40); I.set(k, false); } else if (r < 0.79) s.tap(once[Math.floor(rnd() * once.length)]); else if (r < 0.81) { I.active = false; s.run(rnd()); I.active = true; } else step(rnd() * 70);
        clock += 0.03; const q = peek(); if (!q) break;
        if (q.phase !== phase || q.phase === 'aim' || q.phase === 'card') { phase = q.phase; since = clock; } else if (clock - since > 9) { bad.push(`${phase} for ever, ${JSON.stringify(q).slice(0, 160)}`); break; }
      }
      secs += 0; for (let i = 0; i < 3 && g.act; i++) { s.run(0.4); s.tap('KeyE'); }
      s.run(1); if (traces()) bad.push(`leaves ${traces()}`);
      if (clock >= 60) secs += clock;
    }
  }
  t.ok(!bad.length && games >= 2, `${games} games with random hands on the keys, ${secs.toFixed(0)} s: nothing hangs, nothing is left over${bad.length ? `: ${[...new Set(bad)].slice(0, 5).join('; ')}` : ''}`);
}
t.done();
