// Every door of a closed court: is it offered to somebody before it, not to somebody behind it, and does it lead to open ground?   doors.mjs
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { game, player: P, world: W } = s, D = [...game.ladders.exits.values()].flat(); let ok = 0; const bad = [];
for (const d of D) {
  await load(s, d.x, d.z, 90); let e = 0.9; const at = (e) => [d.x + Math.sin(d.yaw) * e, d.z + Math.cos(d.yaw) * e]; while (e > 0.45 && Math.abs(W.floor(...at(e), d.y + 0.3).y - d.y) > 0.3) e -= 0.15;
  await s.put(...at(e), d.yaw, d.y + 0.3); const [x, z] = at(e); game.settled = true; Object.assign(P, { x, z, y: W.floor(x, z, d.y + 0.3).y, vx: 0, vy: 0, vz: 0, grounded: true }); s.run(0.2); const label = game.prompts.current?.label ?? '', back = !!game.ladders.door(...[at(-0.8)].map(([x, z]) => [x, d.y, z])[0]);
  s.tap('KeyE'); for (let i = 0; i < 900 && !game.settled; i++) { s.frame(); await new Promise((q) => setImmediate(q)); } s.run(0.4);
  const far = Math.hypot(P.x - d.x1, P.z - d.z1), c = W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.7);
  if (/street/.test(label) && !back && !c && !W.surface(P.x, P.z).water && (far < 12 || !W.inPlay(d.x1, d.z1))) ok++; else bad.push(`${d.x}, ${d.z} y ${d.y}: "${label}" ${back ? 'also from behind' : ''} -> ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${far.toFixed(0)} m off ${c ? 'in a wall' : ''}`);
}
console.log(`${ok} of ${D.length} doors lead to the street`, bad.join('\n')); process.exit(0);
