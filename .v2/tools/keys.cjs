// real keyboard events in page: AZERTY / QWERTZ, and the Meta case
const { open } = require(process.cwd() + '/tests/browser/lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const r = await p.evaluate(() => {
    const ev = (t, code, key, o = {}) => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent(t, { code, key, bubbles: true, cancelable: true, ...o })), out = {};
    const press = (c, k) => { ev('keydown', c, k); sim.advance(0.1); ev('keyup', c, k); sim.advance(0.05); };
    press('Semicolon', 'm'); out.frM = sim.menu.isOpen && sim.menu.tab; if (sim.menu.isOpen) { press('Semicolon', 'm'); } out.frMclosed = !sim.menu.isOpen; if (sim.menu.isOpen) sim.menu.close();
    const x = sim.player.x, z = sim.player.z; ev('keydown', 'KeyW', 'z'); sim.advance(1); ev('keyup', 'KeyW', 'z'); out.walk = Math.hypot(sim.player.x - x, sim.player.z - z); sim.advance(1); out.stop = Math.hypot(sim.player.vx, sim.player.vz);
    ev('keydown', 'KeyA', 'q'); ev('keyup', 'KeyA', 'q');
    out.hint = document.querySelector('.hintline').textContent;
    sim.menu.open('help'); out.help = document.querySelector('.pane.help dl').textContent; sim.menu.close();
    ev('keydown', 'KeyW', 'z'); sim.advance(0.5); ev('keydown', 'MetaLeft', 'Meta'); ev('keyup', 'MetaLeft', 'Meta'); sim.advance(1); out.meta = Math.hypot(sim.player.vx, sim.player.vz);
    return out;
  });
  console.log(r, errs); await b.close();
})();
