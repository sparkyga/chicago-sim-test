// The gesture wheel on a keyboard: hold T and push the mouse, or tap T and press a number.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('gestures'), { b, p, errs } = await open({ settings: { viewRadius: 320, shadows: false } }), run = (f, a) => p.evaluate(f, a);
  let r = await run(() => { const o = {}; sim.input.set('KeyT', true); sim.advance(0.1); o.open = sim.game.wheel.on; const yaw = sim.player.yaw; sim.input.turn(0, -60); sim.advance(0.05); o.pick = document.querySelector('.hub').textContent; o.still = sim.player.yaw === yaw && sim.player.pitch < 0.2; sim.input.set('KeyT', false); sim.advance(0.1); o.id = sim.game.emote?.e.id; o.closed = !sim.game.wheel.on; o.third = !sim.game.first; o.seen = sim.game.avatar.root.visible; return o; });
  t.ok(r.open && r.pick === 'Wave' && r.still && r.id === 'wave' && r.closed, `hold T, push up, let go: ${r.pick}. The view does not turn meanwhile`);
  t.ok(r.third && r.seen, 'the view steps back so the player can see it');
  t.ok(await run(() => { sim.advance(4); return !sim.game.emote && sim.game.first; }), 'it ends by itself and the view goes back');
  r = await run(() => { tap('KeyT'); sim.advance(0.2); const on = sim.game.wheel.on; tap('Digit5'); sim.advance(1); const id = sim.game.emote?.e.id, bike = sim.garage.current; sim.advance(6); const goes = !!sim.game.emote; hold(['KeyW'], 0.3); return { on, id, bike: !!bike, goes, stop: !sim.game.emote }; });
  t.ok(r.on && r.id === 'dance' && !r.bike && r.goes && r.stop, 'tap T, press 5: dancing goes on until the player walks, and no vehicle appears');
  r = await run(() => { sim.advance(0.5); said(); tap('KeyT'); tap('Digit9'); const s = said(), e = sim.game.emote; sim.store.data.xp = 700; tap('KeyT'); tap('Digit9'); return { s, e: !!e, now: sim.game.emote?.e.id }; });
  t.ok(/600 XP/.test(r.s) && !r.e && r.now === 'fly', `a locked one says what it needs ("${r.s}") and works once earned`);
  r = await run(() => { hold(['KeyW'], 0.2); tap('KeyT'); tap('Backspace'); const closed = !sim.game.wheel.on; sim.garage.summon('bike'); sim.advance(0.3); said(); tap('KeyT'); tap('Digit1'); const s = said(); return { closed, s, e: !!sim.game.emote, riding: sim.garage.riding }; });
  t.ok(r.closed && /Get off first/.test(r.s) && !r.e && r.riding, 'Backspace closes the wheel, and riding comes first');
  r = await run(() => { sim.garage.leave(true); sim.advance(0.5); let got = ''; sim.game.onEmote.push((id) => { got = id; }); sim.game.gesture(5); sim.advance(1); const y = sim.stage.camera.position.y - sim.player.y; sim.menu.open('map'); sim.menu.close(); sim.advance(0.1); sim.game.goTo(sim.player.x + 5, sim.player.z); const gone = !sim.game.emote; return { got, y, gone }; });
  t.ok(r.got === 'sit' && r.gone, 'others are told about a gesture, and a teleport ends it');
  t.end(errs);
  await b.close();
})();
