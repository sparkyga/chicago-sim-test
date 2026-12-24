// Whatever takes the player over (a game, a seat, a ride) is cut short in the ways a player does it. Afterwards everything has to be as before:
// on foot, on the ground, free to walk, the same view, nothing left on the screen, in the hands or in the scene. Used by the suites meet, flights and seats.
//   SIM_ONLY=bat,fish node tests/sim/run.mjs meet      only some of them; SIM_LOG=1 tells more
import { boot, pause, suite } from './boot.mjs';
import { SCENES } from './scenes.mjs';

export async function meet(title, all, radius = 200) {
  const part = process.env.SIM_ONLY ? process.env.SIM_ONLY.split(',') : all, t = suite(title);
  const s = await boot({ radius, save: { xp: 1e5, door: true, keys: ['beach', 'hamlin', 'walsh'] } }), { game: G, player: P, world: W, input, store, conditions } = s, scene = s.stage.scene;
  const HOME = [-1880, -640], calm = { ...conditions }, body = document.body.classList, log = (...a) => { if (process.env.SIM_LOG) console.log('     ', ...a); };
  const some = (l) => (l.length ? `: ${l.slice(0, 8).join('; ')}${l.length > 8 ? ` and ${l.length - 8} more` : ''}` : '');
  /** A quiet street, with everything loaded and built that is there. */
  const home = async () => { input.clear(); /* as the map does */ await s.go(...HOME); for (let i = 0; i < 400 && !(W.isReady(...HOME, 150) && G.sites.ready(P.x, P.z)); i++) { s.frame(); await pause(); } s.run(0.5); };
  const back = () => { for (const k of Object.keys(conditions)) delete conditions[k]; Object.assign(conditions, calm); };

  /** The ways to break off. Each one plays, then says what is wrong with it, if anything. */
  const WAYS = {
    /** The map and its teleport. */
    async teleport() { G.goTo(...HOME); await s.go(...HOME); },
    /** A menu for some seconds, and on. Then night falls and a storm comes. */
    async menu(a) {
      input.active = false; s.run(4); input.active = true; s.run(1.5);
      if (G.act && G.act !== a) return 'another thing runs after the menu';
      Object.assign(conditions, { cloud: 1, rain: 1, wet: 1, wind: [11, 5], time: new Date('2026-06-22T00:30:00-05:00') }); s.run(3); back(); s.run(1);
      return G.act && G.act !== a ? 'another thing runs after the storm' : null;
    },
    /** The bike is called. */
    async bike(a) {
      const n = s.said.length;
      s.tap('Digit1'); s.run(1);
      if (G.act && G.garage.def?.id === 'bike') return 'busy and on a bike at once';
      if (G.act === a && s.said.length === n) return 'no word why the bike does not come';
      if (!G.act && !G.garage.riding) return 'neither busy nor on the bike';
      if (!G.act && G.garage.riding) { G.garage.leave(true); s.run(0.3); }
      return null;
    },
    /** Keys that belong to other things. */
    async keys(a) {
      for (const k of ['KeyT', 'Digit3', 'KeyR', 'KeyX', 'KeyV', 'KeyV', 'KeyF', 'KeyH', 'KeyN', 'KeyN']) { s.tap(k); s.run(0.15); }
      for (let i = 0; i < 30 && G.wheel.on; i++) s.tap('Backspace');
      return G.act === a || !G.act ? null : 'another thing runs now';
    },
  };
  /** What hangs in the scene and belongs to no place around: those come and go as one walks. */
  const things = () => { const own = new Set([...G.sites.live.values()].map((b) => b.root)); return scene.children.filter((o) => !own.has(o) && !o.name.startsWith('ext:')); };
  /** What is left over when nothing should be. */
  /** Everything in the scene but the sites: those come and go with the distance, a little sooner or later each time. And what was there when there was least. */
  const loose = () => { const sites = new Set([...G.sites.live.values()].map((b) => b.root)); return scene.children.filter((o) => !sites.has(o)); }; let known = new Set();
  const named = (o) => o.name || o.children[0]?.name || `${o.type} ${o.material?.name ?? o.children[0]?.material?.name ?? ''}`;
  const left = (kids) => {
    const l = [], f = W.floor(P.x, P.z, P.y + 0.6), q = [P.x, P.z, P.y];
    if (G.act) l.push('still busy');
    if (body.contains('playing')) l.push('the screen of a small game');
    if (G.garage.riding) l.push('on a vehicle');
    if (!P.swimming && Math.abs(P.y - f.y) > 0.4) l.push(`${(P.y - f.y).toFixed(1)} m off the floor`);
    if (store.data.camera.foot !== 'third') l.push(`the view is ${store.data.camera.foot} person`);
    if (Math.abs(s.stage.zoom) > 0.5) l.push(`zoomed by ${s.stage.zoom.toFixed(1)}`);
    if (!G.avatar.root.visible) l.push('nobody there');
    if (G.avatar.carrying) l.push('something in the hands');
    const all = things(); if (all.length > kids) l.push(`${all.length - kids} more things in the scene (${all.slice(kids).map((o) => o.name || o.type).join(', ')})`);
    let best = 0;
    for (let i = 0; i < 4 && best < 0.5; i++) { [P.x, P.z, P.y] = q; P.vx = P.vy = P.vz = 0; P.yaw = i * 1.571; s.hold(['KeyW'], 0.7); best = Math.max(best, Math.hypot(P.x - q[0], P.z - q[1])); }
    if (best < 0.5) l.push(`cannot walk (${best.toFixed(1)} m)`);
    return l;
  };

  await home(); s.run(1);
  const wrong = [], again = [], gone = [], fails = [];
  for (const name of part) {
    let kids = 1e9;
    for (const way of ['keys', ...Object.keys(WAYS).filter((w) => w !== 'keys'), 'leave']) { // keys first: what is made once and kept, such as smoke, is there from then on
      const t0 = Date.now(); let step = 'begin';
      try {
        store.data.camera.foot = 'third'; await SCENES[name](s); const a = G.act;
        if (!a) { fails.push(`${name} does not take the player over`); break; }
        step = way;
        if (way === 'leave') { for (let i = 0; i < 8 && G.act; i++) { s.hold(['KeyE'], 1.2); /* a race wants it held */ s.run(0.8); } if (G.act) again.push(`${name} cannot be left with E`); await pause(); s.run(1); } else { const no = await WAYS[way](a); if (no) wrong.push(`${name}, ${way}: ${no}`); }
        step = 'after'; await home();
        const l = left(kids);
        if (l.length) gone.push(`${name} after ${way}: ${l.join(', ')}`);
        kids = Math.min(kids, things().length); log(name, way, `${Date.now() - t0} ms`);
      } catch (e) { fails.push(`${name}, ${way}, ${step}: ${e.message.slice(0, 160)}`); back(); await home(); }
    }
  }
  t.ok(!fails.length, `${part.join(', ')}: can be begun again and again${some(fails)}`);
  t.ok(!wrong.length, `each of them bears a teleport, a menu, a storm at night, the bike and keys that belong to other things${some(wrong)}`);
  t.ok(!again.length, `E gets out of every one of them${some(again)}`);
  t.ok(!gone.length, `and nothing of them stays behind${some(gone)}`);
  t.done();
}
