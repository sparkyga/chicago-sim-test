// Two colours in one plane flicker. Whatever is built by hand goes through a rule that brings the detail forward (src/world/build/apart.ts).
import { suite } from './boot.mjs';
import { apart } from '../../src/world/build/apart';
import { Shape } from '../../src/world/build/shape';

const t = suite('apart'), WALL = 0x884422, BAND = 0xeeeeee, SASH = 0x222222;
/** How far each corner of a colour has come along +x of the frame it was drawn in. */
const moved = (S, a, colour) => { const g = S.done(), was = g.pos.slice(), n = apart(g); let most = 0; for (let i = 0; i < was.length / 3; i++) if (g.col[i * 4] === colour >> 16) most = Math.max(most, (g.pos[i * 3] - was[i * 3]) * Math.cos(a) - (g.pos[i * 3 + 2] - was[i * 3 + 2]) * Math.sin(a)); return [n, Math.round(most * 1e4) / 10, g]; };
const wall = (a) => { const S = new Shape(); S.at(110, 3, -90, a); S.box(0, 3, 0, 0.2, 6, 8, WALL); return S; };
for (const a of [0, 0.7, -2.31]) {
  const S = wall(a); S.box(0, 2, 1, 0.2, 0.4, 2, BAND); const [n, mm, g] = moved(S, a, BAND);
  t.ok(n === 2 && Math.abs(mm - 5) < 0.2, `a band flush with its wall comes ${mm} mm forward on both sides (${n} pieces), turned by ${a}`);
  t.ok(apart(g) === 0, 'and then stays');
}
{ const S = wall(0.3); S.box(0, 2, 1, 0.2, 1, 2, BAND); S.box(0, 2, 1, 0.2, 0.4, 0.5, SASH); t.ok(moved(S, 0.3, SASH)[1] > 9.8, 'a detail on a detail comes twice as far'); }
{ const S = wall(0.3); S.box(0, 2, 1, 0.2, 1, 2, BAND); S.box(0.006, 2, 1, 0.2, 0.4, 0.5, SASH); t.ok(Math.abs(moved(S, 0.3, SASH)[1] - 4) < 0.2, 'what was a little before it makes room'); }
{ const S = wall(0.3); S.box(0, 2, 6, 0.2, 1, 4, BAND); S.box(0.05, 2, 1, 0.2, 1, 2, SASH); S.box(0, 3, -1, 0.2, 1, 2, WALL); t.ok(moved(S, 0.3, BAND)[0] === 0, 'nothing moves beside the wall, well before it or of its colour'); }
{ const S = wall(0.02); S.at(118, 3, -90, 0.0205); S.box(0.004, 3, 0, 0.2, 6, 8, BAND); t.ok(moved(S, 0.02, BAND)[0] <= 2, 'the house next door, turned by a hair, is not taken for the same wall'); }
t.done();
