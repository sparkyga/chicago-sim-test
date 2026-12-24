// Whatever a place builds for itself is given back when the player has gone. Three.js keeps a shape, a picture or a material with a shader of its own until it
// is told to let go, so one that is made anew at every visit and never freed piles up for as long as somebody plays.
import { THREE, boot, suite, pause } from './boot.mjs';

const t = suite('freed'), s = await boot({ settings: { life: 0 } }), { game, world: W } = s, S = game.sites;
/** Shapes, pictures and materials with a shader of their own under a root. Three.js forgets the other materials by itself. */
const parts = (root) => {
  const m = new Map();
  root?.traverse((o) => {
    if (o.geometry) m.set(o.geometry, `a shape (${o.type})`);
    for (const q of [o.material, o.customDepthMaterial].flat()) if (q) {
      if (q instanceof THREE.ShaderMaterial) m.set(q, `a material (${Object.keys(q.uniforms).slice(0, 3).join(', ')})`);
      for (const v of [...Object.values(q), ...Object.values(q.uniforms ?? {}).map((u) => u?.value)]) if (v?.isTexture) m.set(v, `a picture (${v.image?.width ?? '?'}x${v.image?.height ?? '?'})`);
    }
  });
  return m;
};
const seen = new Set(), gone = new Set(), mine = new Map(), leaks = new Map(), wait = async (ok) => { for (let i = 0; i < 400 && !ok(); i++) { s.frame(1 / 30); await pause(); } };
let spots = 0, twice = 0;
for (const q of S.list) {
  if (seen.has(q.id) || !W.inPlay(q.x, q.z)) continue;
  spots++; await s.go(q.x, q.z); await wait(() => S.live.has(q.id)); seen.add(q.id);
  const now = [...S.live.keys()].filter((id) => id === q.id || !seen.has(id)), sets = new Map(now.map((id) => [id, []])); for (const id of now) seen.add(id);
  // Taken away and built again twice, as if the player had left and come back.
  for (let k = 0; k < 3; k++) {
    for (const id of now) { const p = parts(S.live.get(id)?.root); sets.get(id).push(p); for (const x of p.keys()) if (!mine.has(x)) { mine.set(x, 1); x.addEventListener('dispose', () => gone.add(x)); } }
    if (k < 2) { for (const id of now) S.drop(id); await wait(() => now.every((id) => S.live.has(id) || S.broken.has(id))); }
  }
  for (const [id, [a, b, c]] of sets) {
    twice++; const lost = new Map(); // made for the first or the second visit, not used in the third, not freed
    for (const p of [a, b]) for (const [x, what] of p) if (!c.has(x) && !gone.has(x)) lost.set(what, (lost.get(what) ?? 0) + 1);
    for (const [what, n] of lost) if (!(n === 1 && /material/.test(what))) { const l = leaks.get(what) ?? new Set(); l.add(id); leaks.set(what, l); } // one of each kind may stay, for its compiled shader
  }
}
t.ok(seen.size > 100, `${twice} places built three times over, from ${spots} spots`);
t.ok(!leaks.size, `what they built is freed each time${leaks.size ? `; not: ${[...leaks].map(([w, l]) => `${w} of ${[...l].slice(0, 3).join(', ')}${l.size > 3 ? ` and ${l.size - 3} more` : ''}`).join('; ')}` : ''}`);
t.done();
