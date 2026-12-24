// @ts-nocheck
// Where the head of the putter is at address, for balls all over the holes: how far from the ball, and how far the golfer has to reach.
import { boot, dice } from '@sim/boot.mjs';
import { HOLES, toWorld, toLocal } from '@src/landmarks/lawn/course';
import { course } from '@src/landmarks/lawn/greens';
import * as THREE from 'three';
const s = await boot({ radius: 200, save: { xp: 5000 }, settings: { life: 0 } }), { game: g, player: P, input: I } = s, rnd = dice(3), peek = () => g.act?.peek?.() ?? null, V = new THREE.Vector3(), bad = [], all = [];
await s.put(1278, -1546, 0); s.run(0.5);
for (const h of HOLES) for (let n = 0; n < 9; n++) {
  g.act?.cancel?.(); g.act = null; P.place(1246.2, -1537.2, 0); s.run(0.2); if (/Give back/.test(g.prompts.current?.label ?? '')) s.tap('KeyE');
  P.place(...toWorld(h, -0.75, 0)); s.run(0.2); s.tap('KeyE'); s.tap('Space'); s.run(0.4);
  P.yaw = h.a - Math.PI / 2 + (rnd() - 0.5) * 0.7; s.hold('Space', 0.25 + rnd() * 0.6); s.run(0.5); for (let k = 0; k < 1500 && !(peek().phase === 'aim' && peek().state === 'rest') && peek().phase !== 'card'; k++) s.frame(); if (peek().phase === 'card') continue;
  s.run(1.6);
  const q = peek(), [x, z] = toWorld(h, q.x, q.z), y = course.base[h.id] + q.y + 0.026, m = g.avatar.root.getObjectByName('lawn-putter'); g.avatar.root.updateMatrixWorld(true); V.set(0.014, -0.848, 0.035).applyMatrix4(m.matrixWorld);
  const d = Math.hypot(V.x - x, V.y - y, V.z - z), stand = Math.hypot(P.x - x, P.z - z), [lx, lz] = toLocal(h, P.x, P.z);
  all.push(d); if (d > 0.07 || stand > 0.95) bad.push(`hole ${h.id}: ball ${q.x.toFixed(2)}, ${q.z.toFixed(2)}; feet ${lx.toFixed(2)}, ${lz.toFixed(2)} (${stand.toFixed(2)} m, ${(P.y - y).toFixed(2)} high); head ${(d * 100).toFixed(0)} cm off`);
}
all.sort((a, b) => a - b); console.log(`${all.length} lies: head to ball median ${(all[all.length >> 1] * 100).toFixed(1)} cm, worst ${(all.at(-1) * 100).toFixed(1)} cm`); console.log(bad.join('\n')); process.exit(0);
