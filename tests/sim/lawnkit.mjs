// What the suites about bags and stones share: made-up players on the real code, traces a game may not leave, hands that press everything.
import { boot, dice, pause } from './boot.mjs';

export const pick = (r, q) => { const s = [...r].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
export async function field(o = {}) {
  const s = await boot({ radius: 200, ...o, save: { xp: 5000, ...(o.save ?? {}) }, settings: { life: 0, ...(o.settings ?? {}) } }), g = s.game, I = s.input, rnd = dice(Number(process.env.SIM_SEED ?? 11));
  const k = {
    s, g, I, P: s.player, W: s.world, S: () => s.store.data, rnd, gauss: () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd()),
    peek: () => g.act?.peek?.() ?? null, label: () => g.prompts.current?.label ?? '',
    /** Frames of the game alone, without city, figures and pictures: a hundred times faster. */
    frame(dt = 1 / 60) { g.act?.update(dt); I.endFrame(); },
    press(code, dt = 1 / 60) { I.set(code, true); k.frame(dt); I.set(code, false); k.frame(dt); },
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
  const begin = async (l, u = -5.6, w = 1.1, n = 1) => { P.place(...at(l, u, w), 0); s.run(0.25); if (!/^(Play|Throw)/.test(label())) return false; s.tap('KeyE'); await pause(2); if (!g.act) { s.tap(`Digit${n}`); await pause(2); } s.frame(); return !!g.act; };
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
    I.set('Space', true); frame(dt); let c = 0; while (c + dt * 1.5 < hold) { frame(dt); c += dt; }
    P.yaw -= (w - peek().ring.w) / 1.43; I.set('Space', false); frame(dt); return true;
  };
  const again = (dt = 1 / 60) => { for (let c = 0; c < 0.8; c += dt) frame(dt); press('Space', dt); };
  return { begin, toss, again, moving };
}
export const PEOPLE = { beginner: [75, 7], casual: [45, 4.8], good: [28, 3], expert: [18, 2] }, wise = (n) => n !== 'beginner', PERFECT = [0.001, 0.001];
