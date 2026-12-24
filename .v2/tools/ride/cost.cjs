// What drivers and guests behind the windows of the traffic cost to draw: the very same pictures with the people and without them. Needs game-up.   node .v2/tools/ride/cost.cjs [WxH]
// Software rendering, so only the ratio says something: pixels cost far more here than on any graphics card.
const path = require('path'), { readFileSync } = require('fs'), ROOT = path.join(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/playwright')), real = chromium.launch.bind(chromium);
/** Runs in every page before the game: a switch in the shader of the cars. */
const hook = () => {
  const P = WebGL2RenderingContext.prototype, S = P.shaderSource, L = P.linkProgram, A = P.attachShader, mine = new Set(), has = new Map(), all = [];
  P.shaderSource = function (s, src) { let hit = false; const t = src.replace(/vec4 q = ((?:cabin|coach)\([^;]*);/g, (_, c) => { hit = true; return `vec4 q = uOff > 0.5 ? vec4(0.0) : ${c};`; }); if (hit) mine.add(s); return S.call(this, s, hit ? t.replace(/void main\s*\(/, 'uniform float uOff;\nvoid main(') : src); };
  P.attachShader = function (p, s) { if (mine.has(s)) has.set(p, true); return A.call(this, p, s); }; P.linkProgram = function (p) { L.call(this, p); if (has.has(p)) all.push(p); };
  window.people = (gl, on) => { const was = gl.getParameter(gl.CURRENT_PROGRAM); for (const p of all) { gl.useProgram(p); gl.uniform1f(gl.getUniformLocation(p, 'uOff'), on ? 0 : 1); } gl.useProgram(was); return all.length; };
};
chromium.launch = async (o) => { const b = await real(o), page = b.newPage.bind(b), ctx = b.newContext.bind(b); b.newPage = async (q) => { const p = await page(q); await p.addInitScript(hook); return p; }; b.newContext = async (q) => { const c = await ctx(q); await c.addInitScript(hook); return c; }; return b; };
const { open } = require(path.join(ROOT, 'tests/browser/lib.cjs')), [w, h] = (process.argv[2] ?? '844x390').split('x').map(Number);
(async () => {
  const { b, p } = await open({ w, h, settings: { viewRadius: 260, life: 1, time: 'noon', weather: 'clear', season: 'summer', shadows: false }, save: { tutorial: true, xp: 99999, door: true } });
  await p.evaluate(readFileSync(path.join(__dirname, 'help.js'), 'utf8'));
  const r = await p.evaluate(async () => {
    const gl = sim.stage.renderer.getContext(), px = new Uint8Array(4), once = () => { const n = performance.now(); sim.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - n; }, mid = (t) => t.sort((a, b) => a - b)[t.length >> 1];
    const pair = () => { once(); const T = [[], []]; for (let i = 0; i < 14; i++) for (const k of i % 2 ? [0, 1] : [1, 0]) { people(gl, k === 0); T[k].push(once()); } people(gl, true); return T.map(mid); };
    await on(null, 'street'); await traffic(); const out = { car: car(0) }; own(); out.street = pair(); hang(2.4, 1.6, 2, 0.2, 1, 0); out.close = pair(); hang(1.1, 1.3, 1.5, 0, 1.1, 0); out.filled = pair();
    return { ...out, cars: sim.game.street.traffic.cars.length, programs: people(gl, true) };
  });
  console.log(`${r.car}; ${r.cars} cars, ${r.programs} programs with people in them`); for (const k of ['street', 'close', 'filled']) console.log(`${k}: ${r[k][0].toFixed(1)} ms with, ${r[k][1].toFixed(1)} without: ${((r[k][0] / r[k][1] - 1) * 100).toFixed(1)} %`);
  await b.close();
})();
