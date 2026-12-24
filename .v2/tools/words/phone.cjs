// Every page of journal, settings, garage, look and controls on an upright phone (375 x 667), tall, for reading; and what runs out of its box. node phone.cjs outdir
const { open } = require('../../../tests/browser/lib.cjs'), { devices } = require('playwright'), out = process.argv[2]
;(async () => {
  const { b, p, errs } = await open({ device: { ...devices['iPhone SE'], deviceScaleFactor: 1, viewport: { width: 375, height: 667 } }, save: { tutorial: true, xp: 4000 } }), n = []
  for (const tab of ['journal', 'settings', 'help']) {
    const ids = tab === 'help' ? [undefined] : await p.evaluate((t) => { sim.menu.open(t); return sim.menu[t].list?.map((x) => x.id) ?? sim.menu[t].pages?.map((x) => x.id) ?? [undefined] }, tab)
    for (const id of ids) {
      const wide = await p.evaluate(([t, i]) => { sim.menu.open(t, i); return [...document.querySelectorAll('.menu *')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === 'hidden' && e.textContent.trim()).map((e) => e.className + ': ' + e.textContent.slice(0, 60)) }, [tab, id])
      if (wide.length) console.log(tab, id, wide.slice(0, 4)); await p.waitForTimeout(150); const f = `${out}/${tab}-${id ?? ''}.png`; await p.screenshot({ path: f }); n.push(f)
    }
  }
  console.log(n.length, 'pages', errs.slice(0, 3)); await b.close()
})()
