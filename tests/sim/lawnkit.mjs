// What the suites about bags and stones share: made-up players on the real code, traces a game may not leave, hands that press everything.
import { boot, dice, pause } from './boot.mjs';

export const pick = (r, q) => { const s = [...r].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
export async function field(o = {}) {
  const s = await boot({ radius: 200, ...o, save: { xp: 5000, ...(o.save ?? {}) }, settings: { life: 0, ...(o.settings ?? {}) } }), g = s.game, I = s.input, rnd = dice(Number(process.env.SIM_SEED ?? 11));
  const k = {
    s, g, I, P: s.player, W: s.world, S: () => s.store.data, rnd, gauss: () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd()),
    peek: () => g.act?.peek?.() ?? null, label: () => g.prompts.current?.label ?? '',
    /** Frames of the game alone, without city, figures and pictures: a hundred times faster. */
    frame(dt = 1 / 60) { k.now += dt * 1000; I.clock(k.now, dt); g.act?.update(dt); I.endFrame(); },
    /** Milliseconds as events have them. People press between two frames: `I.set(code, on, at)`. */
    now: 1000,
    press(code, dt = 1 / 60) { I.set(code, true); k.frame(dt); I.set(code, false); k.frame(dt); },
    /** Stand somewhere, also on a boardwalk: `y` is the height of its boards. */
    stand(x, z, yaw = 0, y) { s.player.place(x, z, yaw); if (y !== undefined) { s.player.y = y; s.player.eyeY = y + 1.66; s.player.grounded = true; } },
    /** What a game may not leave behind. */
    traces: () => [g.act && 'a game', s.stage.scene.children.find((c) => c.name === 'lawn-dots')?.visible && 'dots', s.stage.scene.children.some((c) => c.name === 'lawn-marks') && 'marks', [...g.hud.root.children].some((e) => /sight|result/.test([...(e.className ? [e.className] : []), ...(e.classList?.s ?? [])].join()) && !e.hidden) && 'something on the screen', Math.abs(s.stage.zoom) > 0.3 && 'zoom', s.player.autoRun && 'auto-walk'].filter(Boolean).join(),
    async until(f, most = 30) { let t = 0; while (t < most && !f()) { s.frame(); t += 1 / 60; } await pause(); return t; },
  };
  return k;
}

/** Blocks of a suite, each by its number. SIM_ONLY=2,5 runs only some of them. */
export const only = (n) => !process.env.SIM_ONLY || process.env.SIM_ONLY.split(',').includes(String(n));

/** Playing bags: `begin` at a lane, `toss` one bag, `again` after a round. */
export function throwers(k, { at, T }) {
  const { s, g, I, P, peek, label, frame, press, gauss } = k;
  const begin = async (l, u = -5.6, w = 1.1, n = 1) => { if (!g.sites.live.has(`bags:${l.id}`)) { await s.put(...at(l, 0, 7), 0); s.run(0.3); } P.place(...at(l, u, w), 0); s.run(0.25); if (!/^(Play|Throw)/.test(label())) return false; s.tap('KeyE'); await pause(2); if (!g.act) { s.tap(`Digit${n}`); await pause(2); } s.frame(); return !!g.act; };
  const moving = (q) => q?.thrown.some((b) => /air|board|grass/.test(b.at));
  /** One throw by somebody whose hand is off by so many milliseconds and centimetres, who looks where everything lies before. Waiting is skipped, unless `calm` is how long this person
   *  takes to look, counted from the moment when it is possible to throw. False when there is nothing more to throw. */
  const toss = ([ms, cm], wise, dt = 1 / 60, calm = null) => {
    let q = peek(), n = 0;
    while (q && q.phase !== 'over' && (q.phase !== 'aim' || (calm === null && moving(q))) && n++ < 6000) { if (calm === null && /fly|them|count/.test(q.phase)) press('Space', dt); else frame(dt); q = peek(); }
    if (q?.phase !== 'aim') return false;
    for (let c = 0; c < (calm ?? 0) && peek().phase === 'aim'; c += dt) frame(dt);
    const [shot, u] = T.plan(q.thrown, true, wise);
    if (shot !== q.shot) press(shot === 'air' ? 'KeyW' : 'KeyS', dt);
    const hold = Math.max(0.3, T.RING.t0 + (u - T.RING.from) / T.RING.v + (gauss() * ms) / 1000), w = (gauss() * cm) / 100;
    const up = k.now + hold * 1000; I.set('Space', true, k.now); while (k.now + dt * 1000 < up) frame(dt);
    P.yaw -= (w - peek().ring.w) / 1.43; I.set('Space', false, up); frame(dt); return true;
  };
  const again = (dt = 1 / 60) => { for (let c = 0; c < 0.8; c += dt) frame(dt); press('Space', dt); };
  return { begin, toss, again, moving };
}
export const PEOPLE = { beginner: [75, 7], casual: [45, 4.8], good: [28, 3], expert: [18, 2] }, wise = (n) => n !== 'beginner', PERFECT = [0.001, 0.001];

/** Skipping stones: how hard these people throw and how far they are off, the same for the lean, and seconds they are off with the flick. */
export const HANDS = { beginner: [0.62, 0.2, 0.52, 0.13, 0.085], casual: [0.78, 0.12, 0.45, 0.08, 0.05], good: [0.88, 0.05, 0.37, 0.045, 0.03], expert: [0.89, 0.03, 0.36, 0.025, 0.017] };
export function skippers(k, { PILES, WHIP, FULL }) {
  const { s, g, I, W, peek, label, frame, press, gauss } = k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const begin = async (id) => { const p = PILES.find((q) => q.id === id); k.stand(p.x, p.z, p.a - Math.PI / 2, W.floor(p.x, p.z, (p.top ?? W.surface(p.x, p.z).y) + 1).y); s.run(0.25); if (!/^(Skip a stone|Throw stones)/.test(label())) return false; s.tap('KeyE'); await pause(2); s.frame(); return !!g.act; };
  /** Until the next stone may be thrown. Waiting is skipped. False at the end of a round. */
  const ready = (dt = 1 / 60, patient = false) => { let q = peek(), n = 0; while (q && q.phase !== 'over' && q.phase !== 'aim' && n++ < 9000) { if (!patient && n % 6 === 0 && /pick|end|last/.test(q.phase)) press('Space', dt); else frame(dt); q = peek(); } return q?.phase === 'aim'; };
  /** One throw as a person would do it. `o.lull` waits for calm water first; `o.lean`, `o.power`, `o.off` name a throw exactly. Gives how it ended. */
  const skip = ([hard, e, l, f, t], dt = 1 / 60, o = {}) => {
    if (!ready(dt, o.patient)) return null;
    const lean = clamp(o.lean ?? l + gauss() * f, 0.06, 0.84), power = clamp(o.power ?? hard + gauss() * e, 0.17, 1), off = o.off === undefined ? gauss() * t : o.off;
    for (let i = 0; i < 400 && Math.abs(peek().lean - lean) > 0.55 * dt; i++) { const c = peek().lean < lean ? 'KeyW' : 'KeyS'; I.set(c, true); frame(dt); I.set(c, false); }
    if (o.lull !== undefined) for (let c = 0; c < 10 && !(o.lull ? peek().calm < 0.6 : peek().calm > 1.4); c += dt) frame(dt);
    // The button goes down, up and down again between frames, whenever the hand does it.
    const up = k.now + (power >= 1 ? FULL + 0.1 : power * FULL) * 1000, tap = off === null ? Infinity : up + (WHIP + off) * 1000;
    I.set('Space', true, k.now); while (k.now + dt * 1000 < up) frame(dt); I.set('Space', false, up); frame(dt);
    let done = false; for (let n = 0; n < 90 / dt && /swing|fly/.test(peek().phase); n++) { if (!done && k.now + dt * 1000 >= tap) { I.set('Space', true, Math.max(tap, k.now)); frame(dt); I.set('Space', false, k.now); done = true; } else frame(dt); }
    return peek();
  };
  return { begin, ready, skip };
}
