// Every control in every section of the menu, one after the other, with real clicks and junk in the text fields; afterwards the game must still run.
//   node .v2/tools/bugs/clickall.cjs [touch]     about 4 minutes. Says what changed nothing, what lies under something else and what threw.
const { open } = require('../../../tests/browser/lib.cjs'); const touch = process.argv[2] === 'touch';
(async () => {
  const { b, p, errs, ctx } = await open({ w: 1000, h: 640, ...(touch ? { device: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1' } } : {}), save: { xp: 1e5, tutorial: true, door: true, places: ['wrigley'], hoods: ['Lake View'] }, settings: { auto: false } });
  p.on('dialog', (d) => { console.log('dialog', d.message().slice(0, 80)); void d.dismiss(); }); p.setDefaultTimeout(2500);
  await p.evaluate(async () => { await sim.teleport(-459, -3018); sim.advance(1); sim.draw(); }); const tabs = await p.evaluate(() => { sim.menu.open('help'); return [...document.querySelectorAll('.tabs button, .menu nav button')].map((e) => e.textContent.trim()); }); console.log('tabs', tabs.join(', ')); let n = 0; const gone = [];
  const TAB = ['map', 'journal', 'garage', 'look', 'settings', 'help'];
  for (const tab of TAB) {
    const secs = await p.evaluate((t) => { sim.menu.open(t); sim.advance(0.1); return [...document.querySelectorAll('.menu nav button')].filter((e) => e.offsetParent && !e.closest('.tabs') && !/Esc|M$|G$|J$|L$|O$/.test(e.textContent)).map((e) => e.textContent.trim()); }, tab);
    for (const sec of secs.length ? secs : ['']) {
      const seen = new Set(); let clicked = 0, changed = 0, still = [];
      for (let k = 0; k < 90; k++) {
        const next = await p.evaluate(([t, sec, seen]) => { if (!sim.menu.isOpen || sim.menu.tab !== t) sim.menu.open(t); const S = [...document.querySelectorAll('.menu nav button')].find((e) => e.offsetParent && e.textContent.trim() === sec); if (S && !S.classList.contains('on')) S.click(); sim.advance(0.05); for (const e of document.querySelectorAll('.menu button, .menu input, .menu select, .menu summary')) { if (e.closest('nav') || e.closest('.tabs') || /Back to the street|^(Map|Garage|Journal|Look|Settings|Controls)\w*$/.test(e.textContent.trim())) continue; const r = e.getBoundingClientRect(), key = `${e.tagName}|${e.type ?? ''}|${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 40)}|${e.name ?? ''}`; if (seen.includes(key) || !e.offsetParent || !r.width || e.disabled) continue; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(), hit = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return { key, x: q.x + q.width / 2, y: q.y + q.height / 2, w: q.width, tag: e.tagName, type: e.type, covered: !(hit === e || e.contains(hit) || hit?.contains(e)), on: e.classList.contains('on') }; } return null; }, [tab, sec, [...seen]]);
        if (!next) break; seen.add(next.key); const before = errs.length, state = () => p.evaluate(() => JSON.stringify([sim.settings, sim.menu.isOpen, sim.menu.tab, sim.store.data.look, sim.garage.def?.id, sim.game.waypoint, document.querySelector('.menu')?.innerHTML])), was = await state(); if (next.covered) gone.push(`${tab} ${sec}: ${next.key} is covered`);
        if (next.tag === 'INPUT' && ['text', 'search'].includes(next.type)) { await p.mouse.click(next.x, next.y); for (const t of ['<img src=x onerror=alert(1)>', '\u{1F986}'.repeat(40), '%', 'a'.repeat(400), 'Wrigley']) { await p.keyboard.press('Control+A'); await p.keyboard.insertText(t); await p.evaluate(() => sim.advance(0.05)); } }
        else if (next.tag === 'INPUT' && next.type === 'range') { for (const f of [0.05, 0.95, 0.5]) await p.mouse.click(next.x + (f - 0.5) * next.w, next.y); await p.keyboard.press('Home'); await p.keyboard.press('End'); }
        else await p.mouse.click(next.x, next.y);
        clicked++; n++; const st = await p.evaluate(() => { try { sim.advance(0.2, 1 / 20); sim.draw(); } catch (e) { return `threw ${e.message}`; } return ''; }); if ((await state()) !== was) changed++; else if (!next.on) still.push(next.key.split('|')[2]); if (st || errs.length > before) gone.push(`${tab} ${sec}: ${next.key} -> ${st} ${errs.slice(before, before + 1).join('').slice(0, 200)}`);
      }
      console.log(`${tab} ${sec}: ${clicked} clicked, ${changed} changed something${still.length ? `; nothing: ${still.join(', ').slice(0, 200)}` : ''}`);
    }
  }
  const end = await p.evaluate(() => { sim.play(); sim.menu.close?.(); sim.advance(1); return { open: sim.menu.isOpen, active: sim.input.active, settled: sim.game.settled, settings: JSON.stringify(sim.settings) }; });
  console.log(n, 'clicks;', gone.length, 'with trouble\n' + gone.slice(0, 12).join('\n')); console.log(JSON.stringify(end)); console.log('errors', errs.length, [...new Set(errs)].slice(0, 5).join('\n').slice(0, 900)); await b.close();
})().catch((e) => { console.log('CRASH', e.stack.slice(0, 600)); process.exit(1); });
