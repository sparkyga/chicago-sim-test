// Party of seventeen in a browser: what a sea lion, the choir and the buoy cost, that they are drawn, how the words and buttons fit a desktop and a phone.
// The rules are in tests/sim/seventeen.sim.mjs and seventeen-song.sim.mjs.   SHOTS=dir keeps pictures, PART=desktop|phone|lake runs one part.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const t = suite('sealions'), all = [], keep = process.env.SHOTS, i13 = devices['iPhone 13'], part = (n) => !process.env.PART || process.env.PART === n;
  const begin = async (o = {}) => {
    const q = await open({ settings: { time: 'noon', season: 'summer', viewRadius: 320, ...(o.settings ?? {}) }, save: { xp: 5000, tutorial: true }, ...o });
    await q.p.evaluate(async () => {
      const { OUT } = await import('/src/landmarks/seventeen/outing.ts'), { STRAYS } = await import('/src/landmarks/seventeen/plan.ts'), C = await import('/src/landmarks/seventeen/choir.ts');
      Object.assign(window, { OUT, STRAYS, C, G: sim.game, P: sim.player }); sim.input.lock = () => {};
      window.see = async (n, back = 1) => { const q = STRAYS[n - 1], x = q.at[0] + (q.stand[0] - q.at[0]) * back, z = q.at[1] + (q.stand[1] - q.at[1]) * back; await sim.teleport(x, z, Math.atan2(-(q.at[0] - x), -(q.at[1] - z)), 0); sim.advance(1.5, 1 / 30); const o = OUT.get(n); if (o && (n === 9 || n === 15)) { P.pitch = Math.atan2(o.L.y + 0.8 - P.eyeY, Math.hypot(o.L.x - P.x, o.L.z - P.z)); sim.store.data.camera.foot = 'first'; } else sim.store.data.camera.foot = 'third'; sim.advance(0.5, 1 / 30); sim.draw(); return G.prompts.current?.label ?? null; };
      window.home = (l) => { const c = sim.store.data.counts; for (let i = 1; i <= 17; i++) if (l.includes(i)) c[`lion:${i}`] = 1; else delete c[`lion:${i}`]; for (const id of [...G.sites.live.keys()]) if (id.startsWith('seventeen')) G.sites.drop(id); };
      window.rail = async () => { await sim.teleport(1294.5, -184.6, Math.PI, 0); sim.advance(1, 1 / 30); sim.draw(); };
      window.cost = (f) => { const R = sim.stage.renderer, seen = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; }, a = seen(); f(false); const b = seen(); f(true); return [a[0] - b[0], a[1] - b[1]]; };
      // Words and buttons that leave the screen.
      window.off = () => [...document.querySelectorAll('.prompt, .notes .note, .line, .keys button, .act button, .act')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1); }).map((e) => `${e.className}: ${e.textContent.slice(0, 40)}`);
    });
    q.shot = async (name) => { if (keep) await q.p.screenshot({ path: `${keep}/${name}.jpg`, type: 'jpeg', quality: 85 }); }; all.push(q); return q;
  };
  const ALL = Array.from({ length: 17 }, (_, i) => i + 1);

  // ---------------------------------------------------------------- desktop
  if (part('desktop')) {
    const { p, shot } = await begin({ w: 1100, h: 620 }), run = (f, a) => p.evaluate(f, a);
    const l1 = await run(() => see(1)); await shot('d1'); t.ok(l1 === 'Say hello', `at the bus stop: "${l1}"`);
    const c = await run(() => cost((on) => { OUT.get(1).root.visible = on; })); t.ok(c[0] > 1000 && c[0] < 6000 && c[1] <= 8, `one of them costs ${c[0]} triangles and ${c[1]} draw calls, shadows included`);
    const ms = await run(() => { const o = OUT.get(1), n = 600, a = performance.now(); for (let i = 0; i < n; i++) o.pack.update(1 / 60); return (performance.now() - a) / n; }); t.ok(ms < 0.25, `and ${ms.toFixed(3)} ms of a frame`);
    await run(() => { tap('KeyE'); sim.advance(1.4, 1 / 30); sim.draw(); }); await shot('d1b'); const s = await run(() => said()); t.ok(s.includes('It lets every bus go by'), `it answers: "${s.slice(0, 120)}"`);
    for (const n of [9, 15, 7]) { const l = await run((n) => see(n), n); await shot(`d${n}`); t.ok(l === 'Say hello', `number ${n}, from below: "${l}"`); }
    await run(async (l) => { home(l); await rail(); }, [1, 2, 4, 5, 6, 8, 9, 11, 13, 14, 16, 17]); await run(() => { sim.advance(2.5, 1 / 30); sim.draw(); }); await shot('dpool');
    await run(async (l) => { home(l); await rail(); }, ALL); const k = await run(() => cost((on) => { G.sites.live.get('seventeen-home').root.visible = on; })); t.ok(k[0] < 50000 && k[1] <= 12, `the whole choir costs ${k[0]} triangles and ${k[1]} draw calls`);
    const mc = await run(() => { const b = G.sites.live.get('seventeen-home'), n = 200, a = performance.now(); for (let i = 0; i < n; i++) b.update(1 / 60, 5); return (performance.now() - a) / n; }); t.ok(mc < 1, `and ${mc.toFixed(2)} ms of a frame`);
    const L = await run(() => { const l = G.prompts.current?.label; tap('KeyE'); sim.advance(9, 1 / 30); sim.draw(); return [l, G.act?.title]; }); await shot('dsong'); t.ok(L[0] === 'Listen' && L[1] === 'Party of seventeen', `the concert begins (${L})`);
    const e = await run(() => { sim.advance(24, 1 / 30); sim.draw(); return [!!G.act, G.quests.has('seventeen'), said()]; }); await shot('dend'); t.ok(!e[0] && e[1], `and ends by itself: "${e[2].slice(0, 160)}"`);
  }
  // ---------------------------------------------------------------- the journal
  if (part('desktop')) {
    const { p, shot } = all[0], run = (f, a) => p.evaluate(f, a); await run(() => { home([1, 4, 5]); delete sim.store.data.quests.seventeen; G.pages.open('seventeen'); }); await p.waitForTimeout(400); await shot('djournal');
    const s = await run(() => document.body.innerText); t.ok(/3 of 17/.test(s) && s.includes('Nobody has called from there yet'), 'the journal has a list of who is out'); await run(() => { document.querySelector('.menu .close, .close')?.click(); });
  }
  if (part('phone')) for (const [name, land] of [['upright', false], ['sideways', true]]) {
    const { p, shot } = await begin({ device: { ...i13, viewport: land ? { width: 750, height: 342 } : { width: 390, height: 664 }, screen: land ? { width: 844, height: 390 } : { width: 390, height: 844 } }, settings: { viewRadius: 260 } }), run = (f, a) => p.evaluate(f, a), bad = [];
    const l = await run(() => see(5)); await shot(`p${name}1`); if (l !== 'Say hello') bad.push(`at the shack: ${l}`); bad.push(...(await run(() => off())));
    await run(() => { OUT.get(5).hello(); sim.advance(1.5, 1 / 30); sim.draw(); }); await shot(`p${name}2`); bad.push(...(await run(() => off())));
    await run(async (l) => { home(l); await rail(); }, ALL); await run(() => { C.choirs.at(-1).listen(); sim.advance(9, 1 / 30); sim.draw(); }); await shot(`p${name}3`); bad.push(...(await run(() => off())));
    const inside = await run(() => { const c = sim.stage.camera, l = []; c.updateMatrixWorld(); for (const n of [1, 8, 9, 17]) { const p = C.place(n), v = c.position.clone().set(p.x, 6, p.z).project(c); if (Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98) l.push(`${n} at ${v.x.toFixed(2)}, ${v.y.toFixed(2)}`); } return l; }); bad.push(...inside);
    t.ok(!bad.length, `phone ${name}: words, buttons and all seventeen are on the screen${bad.length ? `: ${bad.join('; ')}` : ''}`);
  }
  // ---------------------------------------------------------------- the lake at night
  if (part('lake')) {
    const { p, shot } = await begin({ w: 1100, h: 620, settings: { time: 'night' }, save: { xp: 9000, tutorial: true, quests: { seventeen: 1 } } }), run = (f, a) => p.evaluate(f, a);
    const l = await run(async () => { await sim.teleport(2140, 640, -Math.PI / 2, 0); sim.garage.board('boat', 2752, 644, -Math.PI / 2); for (let i = 0; i < 600 && (!G.sites.live.has('eighteen') || G.sites.warming.size); i++) { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 15)); } sim.advance(0.6, 1 / 30); sim.draw(); return [G.prompts.current?.label, G.prompts.current?.keyName]; }); await shot('dbuoy'); t.ok(l[0] === 'Say hello' && l[1] === 'C', `from a boat: "${l}"`);
    const k = await run(() => { let n = 0, c = 0; G.sites.live.get('eighteen').root.traverseVisible((m) => { if (m.isMesh) { n += Math.min(m.geometry.drawRange.count, m.geometry.index.count) / 3; c++; } }); return [n, c]; }); t.ok(k[0] > 1500 && k[0] < 4000 && k[1] <= 5, `buoy and sea lion cost ${k[0]} triangles and ${k[1]} draw calls`);
  }
  t.end(all.flatMap((q) => q.errs)); for (const q of all) await q.b.close();
})().catch((e) => { console.log(e.stack.slice(0, 900)); process.exit(1); });
