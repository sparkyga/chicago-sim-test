// How each of the eight records of "Day jobs" is won, with the keys a player presses. Used by the suites records and recordsback.
import { pause, THREE } from './boot.mjs';
import { made } from '../../src/landmarks/records';
import { EDGE } from '../../src/landmarks/records/table';
import { LOOSE, RIM } from '../../src/landmarks/records/roof';
import { SPOTS } from '../../src/landmarks/records/spots';
import { CAPLIES } from '../../src/landmarks/records/street';

export const S = SPOTS;
export function player(s) {
  const { game: G, player: P } = s, R = made.at(-1), B = R.book, label = () => G.prompts.current?.label ?? '';
  const until = (f, most) => { for (let i = 0; i < most * 60; i++) { if (f()) return true; s.frame(); } return !!f(); };
  /** Wait for an offer and take it. */
  const act = (l, most = 3) => { if (!until(() => label() === l, most)) throw new Error(`"${l}" is not offered at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, only "${label()}"${G.act ? `, busy: ${G.act.title}` : ''}`); s.tap('KeyE'); };
  /** The record in the hands, read, put away. */
  const read = (n, most = 9) => { if (!until(() => G.act?.why === 'Not with a record in your hands', 3)) throw new Error(`no record in the hands for ${n}: ${G.act?.title ?? 'nothing'}`); if (!until(() => !G.act, most)) throw new Error(`still reading ${n}: ${G.act?.title}`); if (!B.has(n)) throw new Error(`${n} does not count`); };
  const root = (id) => G.sites.live.get(id)?.root, find = (id, f) => { let r = null; root(id)?.traverse((o) => { if (!r && f(o)) r = o; }); return r; }, rec = (id) => find(id, (o) => o.name === 'record');
  const at = async (x, z, face, y) => { await s.put(x, z, 0, y); s.face(...face); s.run(0.4); };
  const walk = (x, z, near, most = 6) => { const v = [P.x, P.z]; void v; until(() => { s.face(x, z); s.input.set('KeyW', Math.hypot(P.x - x, P.z - z) > near); return Math.hypot(P.x - x, P.z - z) <= near; }, most); s.input.set('KeyW', false); s.run(0.3); };
  const J = {
    async 1() { const q = S.birds; await at(q.x - 2.5, q.z + 0.4, [q.x, q.z]); if (!until(() => B.get('birds'), 25)) throw new Error('the birds never finish'); walk(q.x, q.z, 1.2); act('Take the record'); read(1); },
    /** Holds the table: `see` seconds behind, as people are. */
    async 2({ help = true, see = 0.28 } = {}) {
      const q = S.table; await at(q.x + 0.6, q.z - 1.0, [q.x, q.z]); act('Take the record'); const top = root('records-table').children.find((o) => o.isGroup && o.children.length === 2), ball = top.children[1], h = []; let was = 0;
      const ok = until(() => { const u = -ball.position.x, v = (u - was) * 60; was = u; h.push(u + v * 0.25); const k = h[Math.max(0, h.length - 1 - Math.round(see * 60))]; if (help) { s.input.set('KeyA', k > 0.05); s.input.set('KeyD', k < -0.05); } return G.act?.why === 'Not with a record in your hands'; }, 60); s.input.set('KeyA', false); s.input.set('KeyD', false); if (!ok) throw new Error('the meatball wins'); read(2); return h.filter((u) => Math.abs(u) > EDGE).length; },
    async 3() { const q = S.hole; for (let i = 0; i < 200 && !G.street?.net; i++) { s.frame(); await pause(4); } await at(q.x + 0.2, q.z - 1.0, [q.x, q.z]); act('Take the record', 40); read(3); },
    async cap() { const q = S.hole; await at(q.x + 1, q.z - 4.4, [q.x, q.z]); if (!until(() => B.get('cap'), 60)) throw new Error('no car, no hubcap'); await at(CAPLIES[0] + 0.7, CAPLIES[1] - 0.5, CAPLIES); act('Take the hubcap'); if (!B.get('hubcap')) throw new Error('no hubcap'); },
    async up() { const q = S.ladder; await at(q.x - q.nx * 0.9, q.z - q.nz * 0.9, [q.x, q.z]); for (let i = 0; i < 900 && label() !== 'Climb up'; i++) { s.frame(); await pause(2); } act('Climb up'); if (!until(() => !G.act, 12)) throw new Error('the ladder has no end'); s.run(0.4); if (Math.abs(P.y - S.chimney.roof) > 0.1) throw new Error(`the ladder ends at ${P.y.toFixed(1)}`); },
    async 4() { const q = S.chimney; await J.up(); walk(q.x, q.z, 1.25, 14); if (!until(() => rec('records-roof').position.y > RIM + LOOSE + 0.12, 8)) throw new Error('the lid never jumps'); act('Catch the lid', 0.1); read(4); },
    async 5() {
      const q = S.dog; await at(q.x + 3, q.z + 5, [q.x, q.z]); for (let i = 0; i < 3; i++) { act('Throw it', 25); s.run(0.4); s.input.set('Space', true); s.run(0.5 + 0.2 * i); s.input.set('Space', false); if (!until(() => !G.act, 4)) throw new Error('the throw does not end'); }
      if (!until(() => label() === 'Take the record', 40)) { throw new Error(`Juno has no idea: "${label()}"`); } s.tap('KeyE'); read(5); },
    async 6() { const q = S.pool; await at(q.x + 0.7, q.z, [q.rx, q.rz]); act('Sit down'); if (!until(() => B.has(6), 40)) throw new Error('it stays on the raft'); read(6); },
    async 7() { const q = S.drum; await at(q.x + 1.9, q.z + 0.3, [q.x, q.z]); act('Give Dez the hubcap', 4); if (!until(() => B.has(7), 40)) throw new Error('no trade'); read(7); },
    async 8() { const q = S.shop; await at(q.x + 0.5, q.z + q.deep + 1.2, [q.x + 0.5, q.z]); act('Count them with Maxine'); if (!until(() => !G.act, 45)) throw new Error('she counts for ever'); if (!B.has(8)) throw new Error('the clock stays'); },
  };
  return { J, B, R, act, at, walk, until, label, root, rec, THREE };
}
