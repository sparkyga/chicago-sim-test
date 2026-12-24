// Lincoln Park Zoo between its houses: every way in is open, doors let people through, beds and yards hold, lamps stand beside the paths.
import { boot, suite } from './boot.mjs';
import { LAMPS, AVENUE, BOWLS } from '../../src/landmarks/exteriors/zoogrounds';
import { hall } from '../../src/landmarks/zoo/lionhouse';
import { PENS } from '../../src/landmarks/zoo/pens';
import { inRing } from '../../src/world/collision';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 260, settings: { life: 0 } }), { player: P, world: W } = s, t = suite('zoogrounds');
const walk = (pts, keys = ['KeyW'], limit = 14) => {
  for (const [x, z] of pts) { let n = 0; while (Math.hypot(P.x - x, P.z - z) > 0.35) { s.face(x, z); s.hold(keys, 0.05); if ((n += 0.05) > limit) return ` stuck at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)} on the way to ${x.toFixed(1)}, ${z.toFixed(1)}`; } }
  return '';
};

{ // The four gates, in and out again, on both sides of the way.
  const bad = [];
  for (const [name, x, z, nx, nz, w] of [['west', 1250.6, -189.7, -0.96, -0.279, 1.6], ['south', 1364.4, 51.4, 0.12, 0.99, 1.4], ['farm', 1322.6, 264.3, -0.85, -0.527, 1.2]]) for (const o of [-w, 0, w]) {
    const at = (d) => [x + nx * d - nz * o, z + nz * d + nx * o]; await s.put(...at(7), 0); const a = walk([at(-7)]), b = walk([at(7)]); if (a || b) bad.push(`${name}${a}${b}`);
  }
  t.ok(!bad.length, `through the gates in the west, the south and at the farm${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
{ // The visitor center: under the sheets from the street to the mall, into the court and around its bed.
  const c = Math.cos(0.2474), q = Math.sin(0.2474), at = (x, z) => [1455.9 + x * c + z * q, -217 - x * q + z * c];
  await s.put(...at(11.5, 2), 0); const a = walk([at(3, 1), at(-9, 1), at(-24, 2)]); t.ok(!a, `from the street through the passage to the mall${a}`);
  const b = walk([at(-16, -5), at(-15.6, -14), at(-13.6, -23), at(-6.2, -22.6), at(-5.8, -14), at(-10, -5)]); t.ok(!b, `around the bed in the court${b}`);
  t.ok(W.surface(...at(0, 0)).cls === C.PLAZA && P.y < 6, 'red brick only changes what one sees: it still counts as paving');
}
{ // The Lion House: each of the three doors at both ends, up the steps and into the hall.
  const bad = []; let y = 0;
  for (const e of [-1, 1]) for (const u of [-2.1, 0, 2.1]) { await s.put(...hall(e * 39, 0.2 + u), 0); const a = walk([hall(e * 34, 0.2 + u), hall(e * 32, 0.2 + u), hall(e * 28.5, 2.6)]); y = P.y; const b = walk([hall(e * 32, 0.2 + u), hall(e * 39, 0.2 + u)]); if (a || b || Math.abs(y - 7.1) > 0.06) bad.push(`${e < 0 ? 'west' : 'east'} ${u}: ${y.toFixed(2)}${a}${b}`); }
  t.ok(!bad.length, `all six doors of the Lion House, up the steps and out again${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
{ // The mall at a run, between the beds. Then toward a bed: it can be stepped into, not a wall.
  await s.put(1425, -203.5, 0); const a = walk([[1400, -203], [1372, -204.6], [1345, -207], [1318, -209.4], [1300, -198.6], [1284, -190.5]], ['KeyW', 'ShiftLeft']); t.ok(!a, `the mall from one end to the other${a}`);
  await s.put(1395, -203, 0); const b = walk([[1395.2, -194.6], [1395.4, -190.6]]); t.ok(!b, `across a bed to the lions${b}`);
}
{ // In front of the administration building: around the cats, along the bed, up to the doors.
  await s.put(1157, 159, 0); const a = walk([[1163, 159.4], [1170, 157], [1184, 149.4], [1190, 143.6], [1194, 141.2]]); t.ok(!a && P.y > 7.6, `past the cats to the doors on Clark Street${a}`);
  await s.put(1161, 153.6, 0); const b = walk([[1164.8, 151.4], [1182, 142.9]]); t.ok(!b, `and on the other side of the bed${b}`);
}
{ // Lamps, bowls: on the ground, not in a yard, a wall or the middle of a way.
  const R = Object.values(PENS).map((p) => new Float32Array(p.ring.flat())), wrong = [], hard = new Set([C.STREET, C.SERVICE, C.PARKING, C.BUILDING, C.POND]);
  for (const [cx, cz] of [[1290, -100], [1400, -100], [1300, -250], [1400, -300], [1330, -400], [1450, -150], [1450, 60], [1370, 20], [1350, 300]]) { await s.go(cx, cz); for (const [x, z] of [...LAMPS, ...AVENUE, ...BOWLS]) if (Math.hypot(x - cx, z - cz) < 90 && (hard.has(W.classAt(x, z)) || R.some((r) => inRing(r, x, z)))) wrong.push(`${x}, ${z}`); }
  t.ok(!wrong.length, `lamps and bowls stand beside the ways${wrong.length ? `, but not ${[...new Set(wrong)].slice(0, 5).join('; ')}` : ''}`);
}
{ // What it weighs, seen from where most of it shows.
  const weigh = (re) => { let tris = 0, calls = 0; for (const [id, b] of s.game.sites.live) if (re.test(id)) b.root?.traverse((o) => { if (!o.isMesh || !o.visible) return; calls += o.castShadow ? 3 : 1; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; }); return [tris, calls]; };
  for (const [name, x, z] of [['the mall', 1390, -203], ['the visitor center', 1440, -212], ['the giraffes', 1356, -354], ['the camels', 1470, 95]]) { await s.put(x, z, 0, 9); const [n, c] = weigh(/^ext:(zoobeds|zoogreen|zoolamps|zoowest|zoosouth|visitor|siblings)/); t.ok(n > 500 && n < 1.2e5 && c < 45, `beds, lamps and green at ${name}: ${Math.round(n / 1000)} thousand triangles in ${c} draw calls, shadows included`); }
}
t.done();
