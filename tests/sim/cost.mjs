// What the picture costs, counted without a browser: triangles and draw calls in view, by material. Started by tests/tools/cost.mjs.
import { boot, THREE, pause } from './boot.mjs';

const args = process.argv.slice(2), opt = { near: '560', time: '2026-06-21T15:40:00-05:00', fov: '72' }, views = [];
while (args.length) { const a = args.shift(); if (a === '--by') opt.by = true; else if (a.startsWith('--')) opt[a.slice(2)] = args.shift(); else views.push(a); }
const s = await boot({ radius: Number(opt.near), time: opt.time, settings: { life: 0 }, beyond: true }), { game, world } = s, cam = game.stage.camera;
cam.fov = Number(opt.fov); cam.aspect = 16 / 9; cam.updateProjectionMatrix();
const F = new THREE.Frustum(), M = new THREE.Matrix4();
/** As three.js does it: what is visible, not culled, and its share of the index. Shadows come on top. */
function count() {
  const by = new Map(); let tri = 0, calls = 0;
  game.stage.scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  game.stage.scene.traverseVisible((o) => {
    if (!(o.isMesh || o.isPoints) || !o.geometry?.attributes.position) return;
    if (o.frustumCulled && !F.intersectsObject(o)) return;
    const g = o.geometry, all = g.index ? g.index.count : g.attributes.position.count, n = Math.max(0, Math.min(all, g.drawRange.start + g.drawRange.count) - g.drawRange.start), k = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? (g.instanceCount === Infinity ? (g.attributes.tpos ?? g.attributes.at)?.count ?? 1 : g.instanceCount) : 1;
    if (o.isBatchedMesh) { // the yards: pieces that are shown, in one call
      const t = o._instanceInfo.reduce((s, q) => s + (q.active && q.visible ? o._geometryInfo[q.geometryIndex].indexCount / 3 : 0), 0), b = by.get(o.name || 'batched') ?? [0, 0]; if (t) { b[0] += t; b[1]++; by.set(o.name || 'batched', b); tri += t; calls++; } return;
    }
    if (!n || !k) return;
    const t = o.isPoints ? 0 : (n / 3) * k, name = `${[o.material].flat()[0].name || o.material.type}${o.isPoints ? ' points' : ''}`, b = by.get(name) ?? [0, 0];
    b[0] += t; b[1]++; by.set(name, b); tri += t; calls++;
  });
  return { tri, calls, by };
}
let sum = 0;
for (const v of views) {
  const [kind, body] = [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1)], n = body.split(',').map(Number), [x, z] = kind === 'cam' ? [n[0], n[2]] : [n[0], n[1]], [px, pz] = world.clampToPlay(x, z);
  await s.put(px, pz, 0);
  for (let i = 0; i < 6000 && !(world.isReady(px, pz, world.radius) && world.pending === 0); i++) { s.frame(); await pause(); }
  s.run(0.3, null, 1 / 20);
  game.avatar.root.visible = false;
  if (kind === 'cam') cam.position.set(n[0], n[1], n[2]); else cam.position.set(x, world.surface(x, z).y + (n[2] || 1.7), z);
  cam.rotation.set(n[4] ?? 0, n[3] ?? 0, 0);
  for (let i = 0; i < 4000; i++) { world.see(cam.position); if (world.beyond.settled()) break; await pause(); }
  world.see(cam.position);
  for (let i = 0; i < 30; i++) { cam.updateMatrixWorld(true); world.view(cam, 172, world.radius, 1080); } // trees, yards and small plants; a block of them is sent with every picture
  const c = count(); sum += c.tri;
  console.log(`${v.padEnd(34)} ${(c.tri / 1e3).toFixed(0).padStart(6)} k triangles ${String(c.calls).padStart(4)} calls${opt.by ? `   ${[...c.by].sort((a, b) => b[1][0] - a[1][0]).map(([k, [t, m]]) => `${k} ${(t / 1e3).toFixed(0)}/${m}`).join('  ')}` : ''}`);
}
console.log(`mean ${(sum / views.length / 1e3).toFixed(0)} k triangles`);
process.exit(0);
