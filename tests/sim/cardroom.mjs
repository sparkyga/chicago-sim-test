// The room at Halsted and Willow for the suites cards and cardsout: standing in it, letting time pass, and whether everything is as before.
import { boot, pause } from './boot.mjs';
import { evenings } from '../../src/landmarks/cards';
import { builder, ROOM } from '../../src/landmarks/cards/plan';
import { CHAIRS } from '../../src/landmarks/cards/room';

export const B = builder(), some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}${l.length > 5 ? ` and ${l.length - 5} more` : ''}` : '');
export async function cardroom(save = {}) {
  const s = await boot({ radius: 130, time: '2026-01-17T21:00:00-06:00', save: { xp: 5000, places: ['a', 'b', 'c'], ...save } }), { game: G, player: P, store, stage } = s, me = evenings.at(-1), body = document.body.classList;
  const L = () => B.local(P.x, P.y, P.z), offered = () => G.prompts.current?.label ?? '', K = () => me.hands.trick;
  const stand = async (x, z, dx = -1, dz = 0) => { const [X, Y, Z] = B.world(x, 0, z); await s.put(X, Z, B.yaw(dx, dz), Y + 0.4); s.run(0.3); }, chair = () => stand(CHAIRS[0].x + 0.72, CHAIRS[0].z);
  /** Time in which something may happen at once: answers come between two pictures. */
  const until = async (f, most = 60, dt = 1 / 30) => { for (let q = 0; q < most; q += dt) { if (f()) return true; s.frame(dt); if (G.asks || Math.round(q / dt) % 30 === 0) await pause(); } return !!f(); }, go = (sec, dt = 1 / 30) => until(() => false, sec, dt);
  const calm = () => {
    const l = [], [x, y, z] = L(); if (G.act) l.push('still busy'); if (G.asks) l.push('a question'); for (const c of ['attable', 'atwall', 'playing']) if (body.contains(c)) l.push(`the screen of ${c}`); if (K().leo.napkin.pins.some((p) => p.on)) l.push('a napkin on his head'); if (K().guest.mesh.visible) l.push('a hand on the table'); if (K().state !== 'idle') l.push(`he is at ${K().state}`);
    if (Math.abs(y) > 0.06 || Math.abs(P.eyeY - P.y - 1.66) > 0.03) l.push(`${y.toFixed(2)} m off the floor`); if (x < ROOM.x0 || x > ROOM.x1 || z < ROOM.z0 || z > ROOM.z1) l.push(`at ${x.toFixed(1)}, ${z.toFixed(1)}`); if (Math.abs(stage.zoom) > 0.2) l.push('the lens'); if (store.data.camera.foot !== 'first') l.push('the view has changed');
    const q = [P.x, P.z]; let far = 0; for (let k = 0; k < 4 && far < 0.5; k++) { [P.x, P.z] = q; P.yaw = k * 1.571; s.hold(['KeyW'], 0.5); far = Math.max(far, Math.hypot(P.x - q[0], P.z - q[1])); } if (far < 0.5) l.push('cannot walk'); [P.x, P.z] = q; s.run(0.05); return l;
  };
  return { s, G, P, store, stage, me, body, L, offered, K, stand, chair, until, go, calm };
}
