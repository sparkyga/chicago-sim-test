// Ways of coming down onto the lake: how hard, how fast, how many bounces, how far from touching to standing.   node .v2/tools/plane/run.mjs .v2/tools/plane/down.mjs
import { mk, q0 } from './stub.mjs';
const run = (name, h, v0, f) => {
  const v = mk(2500, 1800, 0), F = v.flight; F.launch(v0); v.y = h; F.hold = h; const out = []; let t = 0, at = null, z0 = v.z, s = { t: 0 };
  for (; t < 60 && !(v.grounded && Math.abs(F.v) < 0.4); t += 1 / 60) { v.update(1 / 60, { ...q0, ...f(v, F, t, s) }); for (const n of F.news.splice(0)) if (['skip', 'down', 'splash'].includes(n.what)) { out.push(`${n.what} ${n.n.toFixed(2)} at ${F.v.toFixed(0)} m/s`); if (n.what === 'down') at = v.z; } }
  console.log(`${name.padEnd(44)} ${out.join(', ')}; air ${at === null ? '-' : (z0 - at).toFixed(0)} m, water ${at === null ? '-' : (at - v.z).toFixed(0)} m, ${t.toFixed(1)} s`);
};
for (const h of [46, 20]) {
  run(`from ${h} m: C held`, h, 44, () => ({ up: -1 }));
  run(`from ${h} m: C and S held`, h, 44, () => ({ up: -1, fwd: -1 }));
  run(`from ${h} m: S held`, h, 44, () => ({ fwd: -1 }));
  run(`from ${h} m: S, then C`, h, 44, (v, F, t) => (t < 3 ? { fwd: -1 } : { up: -1, fwd: -1 }));
  run(`from ${h} m: C, let go at 8 m, S`, h, 44, (v, F, t, s) => { if (F.over < 8) s.low = true; return s.low ? { fwd: -1 } : { up: -1, fwd: -1 }; });
  run(`from ${h} m: C and S, Space tapped at 3 m`, h, 44, (v, F, t, s) => { if (F.over < 3 && !s.at) s.at = t; return s.at && t - s.at < 0.15 ? { fwd: -1, up: 1 } : { up: -1, fwd: -1 }; });
  run(`from ${h} m: mouse, 8° down, S`, h, 44, (v, F, t) => { if (t < 0.02) F.aimPitch = -0.14; return { fwd: -1, look: [0, 0] }; });
  run(`from ${h} m: mouse, 8° down, level at 3 m, S`, h, 44, (v, F, t, s) => { if (t < 0.02) F.aimPitch = -0.14; if (F.over < 3 && !s.l) { s.l = 1; F.aimPitch = 0; } return { fwd: -1, look: [0, 0] }; });
  run(`from ${h} m: C with W until 2 m, then S`, h, 44, (v, F, t, s) => { if (F.over < 2) s.low = 1; return s.low ? { fwd: -1, up: -1 } : { fwd: 1, up: -1 }; });
}
process.exit(0);
