const { open } = require(process.cwd() + '/tests/browser/lib.cjs'), seed = Number(process.argv[2] ?? 1), secs = Number(process.argv[3] ?? 70);
let a = seed; const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, pick = (l) => l[Math.floor(rnd() * l.length)];
const THINGS = [[-1137.9, -3316.1], [-504.8, -3133.2], [-485, -3100.2], [500.4, -1123.5], [1230.2, -1568.2], [1247.4, -1534], [1453.6, -169.2], [1475.2, 269.8], [2205.4, 664.8], [2067, 655], [-2647.2, -2839.9], [1292.6, -2405.6], [-279.7, -2201.8], [1893, 214]];
(async () => {
  const { b, p, errs, ctx } = await open({ w: 1000, h: 600, settings: { viewRadius: 320, renderScale: 0.4, shadows: false, life: 1 }, save: { xp: seed % 2 ? 99999 : 50 } });
  const K = ['w', 'a', 's', 'd', 'e', 'e', 'e', 'r', 't', 'f', 'g', 'h', 'j', 'k', 'l', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'o', 'p', 'Escape', 'Escape', 'Tab', 'Enter', 'Backspace', ' ', 'Shift', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '1', '2', '3', '4', '6', '8', '0', '-', '=', '[', ']', 'F3', '`', 'Home', 'End', 'PageDown', 'Control', 'Alt', 'CapsLock', 'q', 'i'], odd = new Map(), log = [], t0 = Date.now(), held = new Set();
  const note = (s) => { if (!odd.has(s.split('::')[0])) odd.set(s.split('::')[0], `${s} after ${log.slice(-9).join(' ')}`); };
  let steps = 0;
  while (Date.now() - t0 < secs * 1000) {
    const q = rnd(); steps++;
    if (steps % 45 === 1) { const [x, z] = pick(THINGS); await p.evaluate(async ([x, z]) => { if (sim.menu.isOpen) sim.menu.close(); await sim.teleport(x, z, Math.random() * 6); sim.advance(0.3); }, [x, z]); log.push(`@${x},${z}`); }
    else if (q < 0.6) { const k = pick(K); log.push(k); await p.keyboard.press(k); if (rnd() < 0.3) { const k2 = pick(K); log.push('+' + k2); await p.keyboard.press(k2); } }
    else if (q < 0.72) { const k = pick(K); if (held.has(k)) { held.delete(k); log.push('^' + k); await p.keyboard.up(k); } else if (held.size < 3) { held.add(k); log.push('_' + k); await p.keyboard.down(k); } }
    else if (q < 0.86) { const x = rnd() * 1000, y = rnd() * 500; log.push(`click${x | 0},${y | 0}`); await p.mouse.click(x, y); }
    else if (q < 0.89) { const w = pick([1000, 320, 700, 1900, 480]), h = pick([600, 260, 900, 480]); log.push(`${w}x${h}`); await p.setViewportSize({ width: w, height: h }); }
    else if (q < 0.92) { log.push('blur'); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); }
    else if (q < 0.95) { log.push('wheel'); await p.mouse.wheel(0, rnd() * 600 - 300); }
    else if (q < 0.97) { log.push('unlock'); await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(100); }
    else { log.push('hide'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); sim.advance(0.2); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); }
    const s = await p.evaluate((d) => { sim.advance(d, 1 / 30); const P = sim.player, m = sim.menu, G = sim.game, v = (e) => { const q = document.querySelector(e); return !!q && q.offsetParent !== null; }; return { nan: ![P.x, P.y, P.z, P.yaw, P.pitch, sim.stage.camera.fov, sim.stage.camera.aspect].every(Number.isFinite), menu: m.isOpen, active: sim.input.active, start: v('.card'), fov: sim.stage.camera.fov, zoom: sim.stage.zoom, sx: scrollX + scrollY + document.body.scrollTop + document.documentElement.scrollTop + document.querySelector('.hud').scrollTop + document.getElementById('app').scrollTop, bare: document.body.className, wheel: G.wheel.on, act: G.act?.title, focus: document.activeElement?.className + '/' + document.activeElement?.tagName, cw: document.querySelector('canvas').clientWidth, iw: innerWidth, under: document.querySelector('.hud').classList.contains('under'), notes: [...document.querySelectorAll('.note')].map((e) => e.textContent).join('|'), below: P.y < sim.world.surface(P.x, P.z).y - 5 }; }, 0.1 + rnd() * 0.5);
    if (s.nan) note('nan::' + JSON.stringify(s)); if (s.menu === s.active) note('menu and input disagree::' + s.menu); if (s.start) note('start card is back'); if (s.sx) note('page scrolled::' + s.sx); if (s.cw !== s.iw) note(`canvas ${s.cw} window ${s.iw}`); if (s.menu !== s.under) note('hud under menu wrong'); if (s.below) note('under ground'); if (/undefined|NaN|null|\[object/.test(s.notes)) note('odd words::' + s.notes);
    if (!s.menu && /BUTTON|INPUT|TEXTAREA/.test(s.focus)) note('focus stays on::' + s.focus);
  }
  for (const k of held) await p.keyboard.up(k);
  await p.setViewportSize({ width: 1000, height: 600 });
  const end = await p.evaluate(async () => { if (sim.menu.isOpen) sim.menu.close(); await sim.teleport(2067, 655, 0); document.body.classList.remove('bare'); sim.advance(1); const x = sim.player.x, z = sim.player.z; const drift = Math.hypot(sim.player.vx, sim.player.vz); hold(['KeyW'], 1); sim.draw(); return { drift, walked: Math.hypot(sim.player.x - x, sim.player.z - z), fov: sim.stage.camera.fov, zoom: sim.stage.zoom, view: sim.store.data.camera, settings: JSON.stringify(sim.settings) }; });
  await p.screenshot({ path: `/tmp/v2out/scratch/monkey${seed}.png` });
  console.log(`seed ${seed}: ${steps} steps`, JSON.stringify(end), '\nODD', [...odd.values()].join('\n    '), '\nERR', errs.slice(0, 5).join('\n    '));
  await b.close();
})().catch((e) => { console.log('CRASH', e.message.slice(0, 600)); process.exit(1); });
