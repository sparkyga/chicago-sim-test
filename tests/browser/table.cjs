// The lantern of The Robey in a real renderer: every shader of the room, the hand, the things and the visitor, and the buttons on a phone.
const { open, suite } = require('./lib.cjs');
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' };

(async () => {
  const t = suite('table'), save = { tutorial: true, xp: 99999, door: true };
  const up = async (p) => p.evaluate(async () => {
    const G = sim.game, T = G.table; await sim.teleport(-2280, 1062, 0, 0);
    for (let i = 0; i < 500 && !(T.ready && G.sites.live.has('table')); i++) { G.player.x = -2341; G.player.z = 1041; G.player.y = 50.1; G.player.vy = 0; sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 10)); }
    T.stand(G.player, -1.45, -0.5, 61.35, -1.2); sim.advance(0.3); sim.draw(); return [T.ready, G.prompts.current?.label];
  });
  const { b, p, errs } = await open({ w: 960, h: 540, settings: { time: 'sunset', weather: 'snow' }, save });
  let r = await up(p); t.ok(r[0] && r[1] === 'Go in', `the lantern is made: ${r[1]}`);
  r = await p.evaluate(() => { const G = sim.game, T = G.table, seen = []; tap('KeyE'); for (let i = 0; i < 12; i++) { sim.advance(0.29); sim.draw(); seen.push(T.inside); } return [T.inside, !G.act, said()]; });
  t.ok(r[0] && r[1] && /touch nothing/.test(r[2]), `one goes in: ${r[2]}`);
  r = await p.evaluate(() => {
    const G = sim.game, T = G.table; T.stand(G.player, 0.067, 2.09, 62.7, 2.8); sim.advance(0.2); sim.draw(); tap('KeyE'); T.stand(G.player, -1.78, 0.1, 62.7, -1.6); sim.advance(0.2); sim.draw(); tap('KeyE'); sim.advance(2.3); sim.draw(); const over = G.act?.note; sim.advance(2.8); sim.draw();
    const looks = T.reach.window, big = T.reach.hand.big.visible; sim.advance(3.5); tap('Space'); sim.advance(1); sim.draw(); sim.advance(1.4); sim.draw(); const pixel = sim.stage.renderer.info.render.calls; return { over, looks, big, out: T.out.list.length, pixel };
  });
  t.ok(r.over && r.looks && r.big, `a hand over ${r.over}, and once the lens looks out by itself`); t.ok(r.out === 1, 'the duck is put down');
  r = await p.evaluate(() => { const G = sim.game, T = G.table; tap('KeyV'); sim.advance(1); T.reach.x = (-2325.8 + 250) / 2500; T.reach.z = (1044 + 725) / 2500; sim.advance(3.5); sim.draw(); const f = T.tipped; tap('KeyE'); sim.advance(0.3); sim.draw(); T.visitor.begin(T.out.list[0]); T.swap(false); T.stand(G.player, -1.45, -0.5, 61.35, 1.2); for (let i = 0; i < 6; i++) { sim.advance(1); sim.draw(); } return [f, T.visitor.t]; });
  t.ok(r[0] > 0.9, 'a finger fills the panes'); t.ok(r[1] > 5, 'somebody else reaches down, too');
  await b.close();
  // On a phone every key of the act is a button, and none lies over another.
  const q = await open({ device: PHONE, settings: { time: 'night' }, save: { ...save, counts: { 'table.seen': 1 } } }); await up(q.p);
  r = await q.p.evaluate(() => {
    const G = sim.game, T = G.table; T.swap(true); T.stand(G.player, -1.78, 0.1, 62.7, -1.6); T.carry = 'boot'; T.layout(); sim.advance(0.3); tap('KeyE'); sim.advance(1.5); sim.draw();
    const l = [...document.querySelectorAll('button')].filter((e) => e.offsetParent && /Put down|Window|Step back/.test(e.textContent)).map((e) => { const o = e.getBoundingClientRect(); return { t: e.textContent.trim(), x: o.left, y: o.top, r: o.right, b: o.bottom }; });
    const clash = l.some((a, i) => l.some((c, j) => j > i && a.x < c.r - 1 && c.x < a.r - 1 && a.y < c.b - 1 && c.y < a.b - 1)); return { names: l.map((e) => e.t), clash, small: l.some((e) => e.r - e.x < 44 || e.b - e.y < 44), tri: T.blocks.triangles };
  });
  t.ok(r.names.length === 3 && !r.clash && !r.small, `buttons on a phone: ${r.names.join(', ')}`); t.ok(r.tri < 50000, `${r.tri} triangles of houses there`);
  await q.b.close();
  t.end([...errs, ...q.errs]);
})();
