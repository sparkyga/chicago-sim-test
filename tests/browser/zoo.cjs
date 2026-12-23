// Lincoln Park Zoo: arriving, the gate, fences that hold, saying hello, the quest, and the Lion House.
const { open, suite } = require('./lib.cjs');
const t = suite('zoo');

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320, shadows: false } });
  await p.evaluate(async () => {
    window.go = async (x, z, yaw = 0, wait = 0.6) => { await sim.teleport(x, z, yaw); sim.advance(wait); };
    window.at = () => ({ x: sim.player.x, y: sim.player.y, z: sim.player.z });
    window.offer = () => sim.game.prompts.current?.label ?? '';
    window.zoo = await import('/src/landmarks/zoo/pens.ts');
    window.kinds = await import('/src/landmarks/zoo/kinds.ts');
    const { inRing } = await import('/src/world/collision.ts');
    window.within = (id) => inRing(new Float32Array(zoo.PENS[id].ring.flat()), sim.player.x, sim.player.z);
  });

  // The map sends people to a point inside the lion yard. They end up on the mall instead.
  let r = await p.evaluate(async () => {
    sim.game.goTo(1347, -160);
    for (const t0 = performance.now(); !sim.game.settled && performance.now() - t0 < 40000;) { sim.advance(0.05); await new Promise((f) => setTimeout(f, 10)); }
    sim.advance(0.5);
    return { ...at(), lions: within('lionW') || within('lionE') };
  });
  t.ok(!r.lions && Math.hypot(r.x - 1351, r.z + 194) < 3, `teleporting to the zoo ends on the mall (${r.x.toFixed(0)}, ${r.z.toFixed(0)})`);

  // On foot from the street, through the west gate.
  r = await p.evaluate(async () => { await go(1232, -191.6, -1.5); hold(['KeyW', 'ShiftLeft'], 4); return at(); });
  t.ok(r.x > 1258, `the west gate lets people in (x ${r.x.toFixed(1)})`);

  // Say hello to ten kinds, one of them twice.
  const ids = ['rhino', 'giraffe', 'macaque', 'dog', 'wolf', 'bear', 'grevy', 'deer', 'kangaroo', 'camel'], names = [];
  let bad = '';
  for (const [i, id] of ids.entries()) {
    r = await p.evaluate(async (id) => {
      const [x, z, yaw] = zoo.LET_OUT[id], d = sim.store.data;
      await go(x, z, yaw, 1.6);
      const l = offer(), xp = d.xp, n = d.counts.animals ?? 0;
      tap('KeyE'); sim.advance(0.2);
      return { l, xp: d.xp - xp, n: (d.counts.animals ?? 0) - n, quest: !!d.quests.zoo };
    }, id);
    names.push(r.l.replace('Say hello to the ', ''));
    if (!r.l.startsWith('Say hello to the ') || r.n !== 1 || r.xp !== (i === 9 ? 310 : 10) || r.quest !== (i === 9)) bad += ` ${id}: ${JSON.stringify(r)}`;
  }
  t.ok(!bad, `ten hellos, 10 XP each, and the quest at the tenth (${names.join(', ')})${bad}`);
  r = await p.evaluate(async () => { const d = sim.store.data; let m = ''; for (let i = 0; i < 40 && !/camel/.test(m); i++) { sim.advance(0.2); m = offer(); } const xp = d.xp; tap('KeyE'); sim.advance(0.3); return { m, xp: d.xp - xp, n: d.counts.animals }; });
  t.ok(/camel/.test(r.m) && r.xp === 0 && r.n === 10, `a second hello is only a hello (${JSON.stringify(r)})`);

  // Run at every fence and jump. Nobody gets in, nobody gets stuck.
  r = await p.evaluate(async () => {
    const got = [], stuck = [];
    for (const id in zoo.LET_OUT) {
      if (id === 'lionE') continue;
      const [x, z, yaw] = zoo.LET_OUT[id];
      await go(x, z, yaw, 0.4);
      const a = at(), q = sim.world.collision.resolve(a.x, a.z, a.y + 0.1, a.y + 1.7, 0.3, 0.5), free = Math.hypot(q.x - a.x, q.z - a.z) < 0.05 && !within(id);
      if (!free) stuck.push(`${id} starts inside something`);
      for (const turn of [0, 0.5, -1]) { sim.player.yaw += turn; hold(['KeyW', 'ShiftLeft', 'Space'], 1.6); if (within(id)) { got.push(id); break; } }
      let far = 0; const c = at(); for (let k = 0; k < 4 && far < 1; k++) { sim.player.yaw = yaw + Math.PI + k * 1.57; hold(['KeyW'], 0.7); const e = at(); far = Math.max(far, Math.hypot(e.x - c.x, e.z - c.z)); }
      if (far < 1) stuck.push(id);
    }
    return { got, stuck };
  });
  t.ok(!r.got.length, `fences and glass hold${r.got.length ? ': got into ' + r.got.join(', ') : ''}`);
  t.ok(!r.stuck.length, `nobody gets stuck at them${r.stuck.length ? ': ' + r.stuck.join(', ') : ''}`);
  // Leaps at full speed from banks and roofs that are higher than the ground at the fence.
  r = await p.evaluate(async () => {
    const got = [];
    for (const [id, x, z, yaw] of [['macaque', 1296.6, -227.6, 1.96], ['polar', 1357.7, -456.4, -2.75], ['gorilla', 1428.5, -36.3, -1.96], ['gorilla', 1438.9, -47.5, -2.75], ['flamingo', 1365.3, -13.5, 2.36]]) {
      await go(x, z, yaw, 0.3);
      for (const run of [0.25, 0.45]) { Object.assign(sim.player, { x, z, y: sim.world.floor(x, z, 9).y, vx: 0, vy: 0, vz: 0, yaw }); sim.advance(0.1); hold(['KeyW', 'ShiftLeft'], run); hold(['KeyW', 'ShiftLeft', 'Space'], 1.3); if (within(id)) got.push(`${id} from ${x}, ${z}`); }
    }
    return got;
  });
  t.ok(!r.length, `nor does a running leap from higher ground get anyone in${r.length ? ': ' + r.join('; ') : ''}`);

  // Dropped in from above: the keeper opens the door.
  r = await p.evaluate(async () => {
    await go(1324.6, -425, 1.57);
    // Away from the rhino, or the prompt is about him. No further than this, or it counts as a teleport.
    const him = sim.game.sites.live.get('zoo-africa').zone.animals.find((q) => q.kind === 'rhino').a, spot = [[1309, -420], [1312, -428], [1311, -413]].sort((a, b) => Math.hypot(b[0] - him.x, b[1] - him.z) - Math.hypot(a[0] - him.x, a[1] - him.z))[0];
    Object.assign(sim.player, { x: spot[0], z: spot[1], y: 12 }); sim.advance(1.5);
    const l = offer(), was = within('rhino');
    let m = l; for (let i = 0; i < 30 && !/keeper/.test(m); i++) { sim.advance(0.2); m = offer(); }
    tap('KeyE'); sim.advance(0.4);
    return { was, m, now: within('rhino') };
  });
  t.ok(r.was && /keeper/.test(r.m) && !r.now, `someone in a pen is let out (${JSON.stringify(r)})`);

  // The Lion House from end to end, then in from the mall.
  r = await p.evaluate(async () => {
    await go(1340, -148.5, -1.547, 1); // beside the benches, along the hall
    const out = []; for (let i = 0; i < 13; i++) { hold(['KeyW', 'ShiftLeft'], 0.8); out.push(at()); }
    const mid = out.find((q) => q.x > 1370 && q.x < 1395);
    await go(1375.3, -192, Math.PI, 1);
    const q = []; for (let i = 0; i < 6; i++) { hold(['KeyW', 'ShiftLeft'], 0.8); q.push(at()); }
    return { end: out.at(-1), mid, q };
  });
  t.ok(r.end.x > 1420 && Math.abs(r.mid.y - 7.1) < 0.06, `walked through the Lion House on its own floor (${r.mid.y.toFixed(2)}, out at x ${r.end.x.toFixed(0)})`);
  t.ok(r.q.some((e) => e.z > -186 && e.z < -160 && e.y > 5.1 && e.y < 7.05) && r.q.at(-1).z > -157 && Math.abs(r.q.at(-1).y - 7.1) < 0.06, `and up through the glass pavilion (${r.q.map((e) => `${e.z.toFixed(0)}/${e.y.toFixed(1)}`).join(' ')})`);
  r = await p.evaluate(async () => {
    const bad = [];
    for (const [x, z, yaw] of [[1360, -152, 0], [1404, -153, 0], [1360, -148, Math.PI], [1404, -148, Math.PI], [1372, -165, 1.2], [1391, -165, -1.2]]) {
      await go(1382, -192, Math.PI, 0.2);
      Object.assign(sim.player, { x, z, yaw, y: 7.2 }); sim.advance(0.3); hold(['KeyW', 'ShiftLeft', 'Space'], 1.6); const a = at();
      if (within('lionW') || within('lionE') || a.z > -142 || a.y < 5.5) bad.push(`${x},${z} -> ${a.x.toFixed(1)},${a.z.toFixed(1)},${a.y.toFixed(1)}`);
    }
    return bad;
  });
  t.ok(!r.length, `its windows and walls hold${r.length ? ': ' + r.join(' | ') : ''}`);

  // Winter night: at least half of the kinds are out, asleep or not.
  r = await p.evaluate(async () => {
    const n = kinds.KIND_IDS.length, few = Math.min(...[[true, true], [true, false], [false, true]].map(([a, c]) => kinds.KIND_IDS.filter((k) => kinds.out(k, a, c)).length));
    Object.assign(sim.settings, { time: 'night', season: 'winter' }); sim.game.applySettings(); sim.advance(0.2); sim.draw(); // the light changes when it is drawn
    await go(1351, -194, 2.75, 2.5);
    Object.assign(sim.player, { x: 1361, z: -156.4, y: 7.2 }); sim.advance(1);
    const lions = offer();
    await go(...zoo.LET_OUT.giraffe, 1);
    let said = ''; for (let i = 0; i < 12 && !/are in/.test(said); i++) { sim.advance(0.3); said += window.said(); }
    return { n, few, lions, said };
  });
  t.ok(r.few * 2 >= r.n, `at least half of the kinds are always out (${r.few} of ${r.n})`);
  t.ok(/lion/.test(r.lions) && /are in for the/.test(r.said), `on a winter night the lions are there and the giraffes are not (${r.lions} / ${r.said})`);

  t.end(errs);
  await b.close();
})();
