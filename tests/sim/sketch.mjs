// Pictures of the game's geometry without a browser: flat colours, simple light, no textures, no weather, no windows.
// Made for looking at shapes, gaps and wrong sides. Started by tests/tools/sketch.mjs.
import { boot, THREE } from './boot.mjs';
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PALETTE } from '../../src/world/classes';
import { corners, crowd } from './draw.mjs';
import { BROAD, VARIANTS, broadIndex, broadleaf, raise } from '../../src/render/species';

const args = process.argv.slice(2), out = args.shift(), opt = { cols: '2', size: '640x360', near: '260', xp: '0', fov: '72', time: '2026-06-21T15:40:00-05:00' }, views = [];
while (args.length) { const a = args.shift(); if (['--holes', '--door', '--player'].includes(a)) opt[a.slice(2)] = true; else if (a.startsWith('--')) opt[a.slice(2)] = args.shift(); else views.push(a); }
const [W, H] = opt.size.split('x').map(Number), hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const s = await boot({ radius: Number(opt.near), time: opt.time, save: { xp: Number(opt.xp), door: !!opt.door }, settings: { life: Number(opt.life ?? 1) } }), { game, world, player: P } = s;
if (opt.pre) await (0, eval)(`(async (s) => { ${opt.pre} })`)(s);

/** Triangles of everything that is on now: three corners, colour, and whether only the front shows. */
function collect() {
  const V = [], C = [], one = [], skipped = new Map(), m = new THREE.Matrix4(), q = new THREE.Matrix4(), v = new THREE.Vector3(), mask = world.chunks;
  const put = (g, M, mat, tint, own) => {
    if (g.userData.body) { const b = Math.floor((tint?.[0] ?? 0) / 510); g = g.userData.body(b); tint = tint && [tint[0] - b * 510, tint[1], tint[2]].map((v) => 255 * Math.min(1, v / 255) ** 0.45); } // cars: the shader looks their shape up
    const p = g.attributes.position, I = g.index, n = I ? I.count : p.count, start = g.drawRange.start, end = Math.min(n, start + g.drawRange.count);
    const pc = g.attributes.pcol, co = g.attributes.color, cl = g.attributes.cls, ch = g.attributes.ch, base = tint ?? (mat.color ? hex(mat.color.getHex(THREE.SRGBColorSpace)) : [200, 200, 200]), X = new Float32Array(p.count * 3), front = mat.side === THREE.FrontSide ? 1 : 0;
    for (let i = 0; i < p.count; i++) { if (own) v.fromArray(own, i * 3).applyMatrix4(M); else v.fromBufferAttribute(p, i).applyMatrix4(M); X[i * 3] = v.x; X[i * 3 + 1] = v.y; X[i * 3 + 2] = v.z; }
    for (let t = start; t < end; t += 3) {
      const a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, c = I ? I.getX(t + 2) : t + 2;
      if (ch && mask.has(ch.getX(a))) continue; // the detailed block is there instead
      if (own && Number.isNaN(own[a * 3])) continue; // a hidden part
      V.push(X[a * 3], X[a * 3 + 1], X[a * 3 + 2], X[b * 3], X[b * 3 + 1], X[b * 3 + 2], X[c * 3], X[c * 3 + 1], X[c * 3 + 2]);
      if (pc && tint && pc.getW(a) > 0.99) C.push(...tint); else if (pc) C.push(pc.getX(a) * 255, pc.getY(a) * 255, pc.getZ(a) * 255); else if (co) C.push(co.getX(a) * 255, co.getY(a) * 255, co.getZ(a) * 255); else if (cl) C.push(...hex(PALETTE[cl.getX(a)] ?? 0xff00ff)); else C.push(...base);
      one.push(front);
    }
  };
  s.game.stage.scene.updateMatrixWorld(true);
  s.game.stage.scene.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry?.attributes.position) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry, name = mat.name || mat.type;
    if (mat.type === 'ShaderMaterial' || name === 'farground' || mat.opacity < 0.5) { skipped.set(name, 1); return; }
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); q.multiplyMatrices(o.matrixWorld, m); if (Math.hypot(q.elements[12] - P.x, q.elements[14] - P.z) < Number(opt.near) + 60) { const k = o.instanceColor; put(g, q, mat, k ? [k.getX(i) * 255, k.getY(i) * 255, k.getZ(i) * 255] : /tree/.test(name) ? [120, 160, 80] : undefined); } } return; }
    if (o.userData.instance) { crowd(o, (p, _, c) => { V.push(...p); C.push(...c); one.push(1); }); return; }
    if (g.isInstancedBufferGeometry) {
      const at = g.attributes.at; // people and animals: place and heading per figure
      if (at?.itemSize === 4 && g.instanceCount < 1e4) { for (let i = 0; i < g.instanceCount; i++) { m.makeRotationY(at.getW(i) + Math.PI / 2).setPosition(at.getX(i), at.getY(i), at.getZ(i)); q.multiplyMatrices(o.matrixWorld, m); put(g, q, { color: null, side: THREE.DoubleSide }, [190, 90, 70]); } return; }
      skipped.set(`${name}*`, 1); return;
    }
    if (name === 'far' || name === 'fardeck') { if (Math.hypot(o.position.x - P.x, o.position.z - P.z) > 1500 && o.position.lengthSq() > 0) return; }
    put(g, o.matrixWorld, mat, name === 'water' ? [90, 150, 185] : mat.map ? [235, 232, 220] : undefined, o.userData.bent ? corners(o).P : null);
  });
  // Trees are put together in the shader. Here they come in their simplest shape, without twigs and thin limbs.
  const { idx, wood, thin } = broadIndex(2), leafy = opt.time.slice(5, 7) > '04' && opt.time.slice(5, 7) < '11';
  for (const [key, c] of world.chunks) { const M = c.trees, kinds = world.grove.kinds(key), tones = world.grove.tones(key), lifts = world.grove.lifts(key); for (let o = 0; o < M.length; o += 16) {
    if (!M[o + 5] || Math.hypot(M[o + 12] + c.x0 - P.x, M[o + 14] + c.z0 - P.z) > Number(opt.near)) continue;
    const k = kinds[o / 16], a = broadleaf(k, Math.floor(tones[o / 16] * 977) % VARIANTS, 2).v, trunk = Math.min(0.42, 0.1 + M[o + 5] * 0.018), at = (i) => { const q = i * 16, w = a[q + 14] === 0 ? a[q + 3] * trunk : 0; return [c.x0 + M[o + 12] + M[o] * a[q] + M[o + 8] * a[q + 2] + a[q + 4] * w, M[o + 13] + M[o + 5] * raise(a[q + 1], lifts[o / 16]), c.z0 + M[o + 14] + M[o + 2] * a[q] + M[o + 10] * a[q + 2] + a[q + 6] * w]; };
    for (let t = leafy || k >= BROAD ? 0 : wood; t < thin; t += 3) { V.push(...at(idx[t]), ...at(idx[t + 1]), ...at(idx[t + 2])); C.push(...(t < wood ? (k >= BROAD ? [70, 105, 72] : [118, 156, 78]) : [96, 82, 70])); one.push(0); }
  } }
  const n = one.length, N = new Float32Array(n * 3);
  for (let t = 0; t < n; t++) { const o = t * 9, ax = V[o + 3] - V[o], ay = V[o + 4] - V[o + 1], az = V[o + 5] - V[o + 2], bx = V[o + 6] - V[o], by = V[o + 7] - V[o + 1], bz = V[o + 8] - V[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; N[t * 3] = x / l; N[t * 3 + 1] = y / l; N[t * 3 + 2] = z / l; }
  return { V, C, N, one, n, skipped: [...skipped.keys()] };
}

const SUN = [0.42, 0.8, 0.43];
function draw({ V, C, N, one, n }, eye, yaw, pitch, fov) {
  const img = new Uint8Array(W * H * 3), Z = new Float32Array(W * H).fill(1e9), hole = new Uint8Array(W * H), k = H / 2 / Math.tan((fov * Math.PI) / 360), NEAR = 0.1;
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]].map((q) => q);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 3, t = y / H; img[o] = 125 + 90 * t; img[o + 1] = 175 + 55 * t; img[o + 2] = 236; }
  const cam = (i) => { const x = V[i] - eye[0], y = V[i + 1] - eye[1], z = V[i + 2] - eye[2]; return [x * r[0] + y * r[1] + z * r[2], x * u[0] + y * u[1] + z * u[2], x * f[0] + y * f[1] + z * f[2]]; };
  for (let t = 0; t < n; t++) {
    const o = t * 9, face = (eye[0] - V[o]) * N[t * 3] + (eye[1] - V[o + 1]) * N[t * 3 + 1] + (eye[2] - V[o + 2]) * N[t * 3 + 2] > 0, wrong = one[t] && !face;
    if (wrong && !opt.holes) continue;
    let p = [cam(o), cam(o + 3), cam(o + 6)];
    if (p[0][2] < NEAR && p[1][2] < NEAR && p[2][2] < NEAR) continue;
    if (p.some((q) => q[2] < NEAR)) { const c = []; for (let i = 0; i < 3; i++) { const a = p[i], b = p[(i + 1) % 3]; if (a[2] >= NEAR) c.push(a); if (a[2] < NEAR !== b[2] < NEAR) { const g = (NEAR - a[2]) / (b[2] - a[2]); c.push([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, NEAR]); } } p = c; if (p.length < 3) continue; }
    const sg = face ? 1 : -1, light = 0.5 + 0.5 * Math.max(0, sg * (N[t * 3] * SUN[0] + N[t * 3 + 1] * SUN[1] + N[t * 3 + 2] * SUN[2])) + 0.08 * sg * N[t * 3], col = wrong ? [255, 0, 255] : [C[t * 3] * light, C[t * 3 + 1] * light, C[t * 3 + 2] * light];
    const q = p.map((a) => [W / 2 + (a[0] / a[2]) * k, H / 2 - (a[1] / a[2]) * k, 1 / a[2]]);
    for (let i = 1; i + 1 < q.length; i++) {
      const [a, b, c] = [q[0], q[i], q[i + 1]], area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(area) < 1e-6) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, w0 = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / area, w1 = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / area, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const d = 1 / (w0 * a[2] + w1 * b[2] + w2 * c[2]), e = y * W + x;
        if (wrong ? d < Z[e] - 0.01 : d < Z[e] || (hole[e] && d < Z[e] + 0.01)) { Z[e] = d; hole[e] = wrong ? 1 : 0; const fog = Math.min(0.75, d / 1400); img[e * 3] = col[0] + (205 - col[0]) * fog; img[e * 3 + 1] = col[1] + (220 - col[1]) * fog; img[e * 3 + 2] = col[2] + (232 - col[2]) * fog; }
      }
    }
  }
  return { img, wrong: hole.reduce((a, b) => a + b, 0) };
}

const pics = [];
for (const v of views) {
  const [kind, body] = [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1)], n = body.split(',').map(Number);
  let eye, yaw, pitch;
  if (kind === 'js') { await (0, eval)(`(async (s) => { ${body} })`)(s); eye = game.stage.camera.position.toArray(); [pitch, yaw] = [game.stage.camera.rotation.x, game.stage.camera.rotation.y]; } else {
    const [x, z] = kind === 'cam' || kind === 'look' ? [n[0], n[2]] : [n[0], n[1]], [px, pz] = world.clampToPlay(x, z);
    await s.put(px, pz, n[2] ?? 0); s.run(Number(opt.wait ?? 1.2), null, 1 / 20);
    if (kind === 'look') { const d = [n[3] - n[0], n[4] - n[1], n[5] - n[2]]; eye = n.slice(0, 3); yaw = Math.atan2(-d[0], -d[2]); pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); }
    else if (kind === 'cam') { eye = n.slice(0, 3); yaw = n[3] ?? 0; pitch = n[4] ?? 0; }
    else if (kind === 'free') { eye = [x, world.surface(x, z).y + (n[2] || 1.7), z]; yaw = n[3] ?? 0; pitch = n[4] ?? 0; }
    else { eye = [P.x, P.y + 1.66, P.z]; yaw = n[2] ?? 0; pitch = n[3] ?? 0; }
  }
  game.avatar.root.visible = !!opt.player;
  const T = collect(), t0 = performance.now(), d = draw(T, eye, yaw, pitch, Number(opt.fov));
  pics.push(d.img);
  console.log(`${pics.length}. ${v.slice(0, 60)}: ${(T.n / 1e3).toFixed(0)} k triangles, ${(performance.now() - t0).toFixed(0)} ms${opt.holes ? `, ${((d.wrong / W / H) * 100).toFixed(2)} % seen from behind` : ''}${pics.length === 1 ? `; not drawn: ${T.skipped.join(', ')}` : ''}`);
}

// One picture, a few columns.
const cols = Math.min(Number(opt.cols), pics.length), rows = Math.ceil(pics.length / cols), BW = cols * W, BH = rows * H, raw = Buffer.alloc((BW * 3 + 1) * BH);
pics.forEach((img, i) => { const ox = (i % cols) * W, oy = Math.floor(i / cols) * H; for (let y = 0; y < H; y++) Buffer.from(img.buffer, y * W * 3, W * 3).copy(raw, (oy + y) * (BW * 3 + 1) + 1 + ox * 3); });
const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; }, hd = Buffer.alloc(13);
hd.writeUInt32BE(BW, 0); hd.writeUInt32BE(BH, 4); hd[8] = 8; hd[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
console.log(`${out} ${BW}x${BH}`);
process.exit(0);
