// What the two suites of the postcards share: a city, somebody who holds up a card, and a look at what stays behind.
import { boot } from './boot.mjs';
import { CLOSED } from '../../src/landmarks/street/closed';
import { People } from '../../src/render/people';
import { U } from '../../src/render/materials';

export async function setup() {
  const s = await boot({ radius: 330 }), { game: g, world: W, player: P } = s, B = g.postcards;
  const solid = () => { let n = 0; for (const c of W.chunks.values()) for (const p of c.solids.prisms) if (!W.collision.near((p.minX + p.maxX) / 2, (p.minZ + p.maxZ) / 2, 0.01, []).includes(p) && p.minX < p.maxX) n++; return n; };
  const clean = () => { const l = []; if (B.now) l.push('a card'); if (B.day) l.push('the afternoon'); if (U.uAged.value || U.uPast.value.z) l.push('brown'); if (U.uPast.value.w !== 1) l.push('small trees'); if (g.spell.on === 'postcard') l.push('the spell'); if (CLOSED.box) l.push('a closed street'); if (People.away) l.push('hidden people'); if (g.ambience.hush) l.push('silence'); if (solid()) l.push('open walls'); for (const c of W.chunks.values()) for (const m of [c.walls?.mesh, c.props]) if (m && !m.layers.mask) l.push('hidden houses'); if (g.stage.scene.children.some((o) => /^postcard-(past|crowd|boat)/.test(o.name))) l.push('things'); return [...new Set(l)]; };
  const settle = () => s.run(12, () => !B.day && !B.last && !B.rising, 1 / 30);
  /** Stand where the picture was taken, a little beside it, with the card up. */
  const lift = async (c, dx = 0.6, turn = 0.02) => { await s.put(c.x + dx, c.z, c.yaw + turn); s.run(0.2); B.take(c); s.run(0.6); P.pitch = c.up; P.yaw = c.yaw + turn; s.tap('Space'); };
  const until = (phase, sec = 14) => s.run(sec, () => B.now?.phase === phase || !B.now, 1 / 30) && B.now?.phase === phase;
  return { s, g, W, P, B, clean, settle, lift, until };
}
