// Where the swim ladders of the docks stand: x, z, turn.   lad.mjs
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
import * as THREE from 'three';
const s = await boot({ radius: 420, settings: { life: 0 } }), G = s.game, m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3();
for (const [id, x, z] of [['ext:belmontharbor', 1005, -2715], ['ext:diverseyharbor', 1340, -1120]]) { await load(s, x, z, 300); const b = G.sites.live.get(id); const o = b.root.children.find((o) => o.isInstancedMesh && o.geometry.index.count / 3 > 130 && o.geometry.index.count / 3 < 145); if (!o) { console.log(id, b.root.children.map((o) => o.isInstancedMesh ? `${o.count}x${o.geometry.index.count / 3}` : 'mesh').join(' ')); continue; } console.log(id, o.count, Array.from({ length: o.count }, (_, i) => { o.getMatrixAt(i, m); m.decompose(p, q, e); return `${(p.x + b.root.position.x).toFixed(1)},${(p.z + b.root.position.z).toFixed(1)},${(2 * Math.atan2(q.y, q.w)).toFixed(2)}`; }).join(' ')); }
process.exit(0);
