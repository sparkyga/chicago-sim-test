import * as THREE from 'three';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Builder } from '../../game/builder';
import { Shape } from '../../world/build/shape';
import { sweptMesh } from '../hunt/keys';

type Ctx = CanvasRenderingContext2D;
export interface Slate { title: string[]; lines: string[]; icon: (c: Ctx, x: number, y: number, s: number) => void }

const chalk = (c: Ctx, color: string, w: number) => { c.strokeStyle = c.fillStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };

/** Folding chalkboard on the sidewalk, about 1 m tall. The small, quiet sign that something starts here. */
export function chalkboard(B: Builder, x: number, z: number, y: number, a: number, slate: Slate, extra: () => string | null = () => null) {
  const W = 0.6, H = 0.92, tilt = 0.2, S = new Shape(), wood = 0x9c6f42;
  for (const s of [1, -1]) {
    const p = (u: number, v: number, k = 0) => [s * (0.225 - v * Math.sin(tilt) + k * Math.cos(tilt)), v * Math.cos(tilt) + k * Math.sin(tilt), s * u];
    const plank = (u0: number, v0: number, u1: number, v1: number, h: number, f = 0.018, b = -0.012) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const, F = q.map(([u, v]) => p(-u, v, f)), K = q.map(([u, v]) => p(-u, v, b)); S.quad(F[0], F[1], F[2], F[3], h); S.quad(K[1], K[0], K[3], K[2], 0x6f4e2e); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(K[i], K[j], F[j], F[i], h); } };
    plank(-W / 2, 0, -W / 2 + 0.045, H, wood); plank(W / 2 - 0.045, 0, W / 2, H, wood); plank(-W / 2 + 0.045, H - 0.05, W / 2 - 0.045, H, wood); plank(-W / 2 + 0.045, 0.1, W / 2 - 0.045, 0.15, wood);
    plank(-W / 2 + 0.045, 0.15, W / 2 - 0.045, H - 0.05, 0x262d2b, 0.004, -0.006);
  }
  S.tube([[0.03, H * Math.cos(tilt) - 0.02, W / 2 - 0.02], [-0.03, H * Math.cos(tilt) - 0.02, W / 2 - 0.02]], [0.012, 0.012], 6, 0x6b6f70, M.GLOSS); S.tube([[0.03, H * Math.cos(tilt) - 0.02, -W / 2 + 0.02], [-0.03, H * Math.cos(tilt) - 0.02, -W / 2 + 0.02]], [0.012, 0.012], 6, 0x6b6f70, M.GLOSS);
  for (const k of [1, -1]) S.beam([0.14, 0.42, k * 0.27], [-0.14, 0.42, k * 0.27], 0.008, 0x8d9294);
  const g = new THREE.Group(), draw = (c: Ctx, w: number, h: number) => {
    c.fillStyle = '#262d2b'; c.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(235,238,230,${0.01 + r() * 0.022})`; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 8 + r() * 22, r() * 3, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let y0 = 62;
    for (const t of slate.title) { chalk(c, '#f6f3e6', 2); let f = 86; c.font = `800 ${f}px ${DISPLAY}`; f *= Math.min(1, (w - 40) / c.measureText(t).width); c.font = `800 ${f}px ${DISPLAY}`; c.fillText(t, w / 2, y0); y0 += f * 0.98; }
    slate.icon(c, w / 2, y0 + 52, 1);
    y0 += 132;
    const l = [...slate.lines], e = extra();
    if (e) l.push(e);
    l.forEach((t, i) => { chalk(c, e && i === l.length - 1 ? '#ffd98a' : '#dfe6df', 2); let f = 50; c.font = `650 ${f}px ${DISPLAY}`; f *= Math.min(1, (w - 36) / c.measureText(t).width); c.font = `650 ${f}px ${DISPLAY}`; c.fillText(t, w / 2, y0 + 6 + i * 54); });
    // Dust, so the letters look written.
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.35})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#262d2b'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  };
  const tex = paint(384, 540, draw), fh = H - 0.21, faces = [1, -1].map((s) => {
    const m = panel(tex, W - 0.092, fh, 0.12), q = new THREE.Group(), v = 0.155 + fh / 2;
    m.rotation.z = tilt; m.position.set(0.225 - v * Math.sin(tilt) + 0.0075, v * Math.cos(tilt), 0);
    q.rotation.y = s > 0 ? 0 : Math.PI; q.add(m);
    return q;
  });
  g.add(solid(S), ...faces);
  g.position.set(x, y, z); g.rotation.y = a;
  B.post(x, z, 0.27, y - 0.3, y + 0.9);
  return { group: g, redraw() { const c = (tex.image as HTMLCanvasElement).getContext('2d')!; draw(c, 384, 540); tex.needsUpdate = true; } };
}

/** Chalk drawings for the boards, about 200 by 100 pixels around a point. */
export const ICONS = {
  boat(c: Ctx, x: number, y: number) { chalk(c, '#f6f3e6', 6); c.beginPath(); c.moveTo(x - 70, y); c.lineTo(x + 58, y); c.quadraticCurveTo(x + 44, y + 30, x + 18, y + 30); c.lineTo(x - 52, y + 30); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 8, y - 26); c.lineTo(x + 26, y - 26); c.stroke(); chalk(c, '#8fcbe8', 5); c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(x - 92 + i * 4.6, y + 44 + Math.sin(i * 0.8) * 5); c.stroke(); chalk(c, '#ff8a75', 6); c.beginPath(); c.moveTo(x + 84, y + 34); c.lineTo(x + 94, y - 4); c.lineTo(x + 104, y + 34); c.closePath(); c.fill(); },
  bike(c: Ctx, x: number, y: number) { chalk(c, '#f6f3e6', 6); for (const s of [-46, 46]) { c.beginPath(); c.arc(x + s, y + 14, 29, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - 46, y + 14); c.lineTo(x - 16, y - 26); c.lineTo(x + 32, y - 26); c.lineTo(x - 2, y + 14); c.lineTo(x - 46, y + 14); c.moveTo(x - 2, y + 14); c.lineTo(x - 22, y - 38); c.moveTo(x - 34, y - 40); c.lineTo(x - 10, y - 40); c.moveTo(x + 46, y + 14); c.lineTo(x + 30, y - 40); c.lineTo(x + 46, y - 44); c.stroke(); chalk(c, '#8fcbe8', 5); for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(x - 90 - k * 8, y - 16 + k * 18); c.lineTo(x - 116 - k * 4, y - 16 + k * 18); c.stroke(); } },
  rings(c: Ctx, x: number, y: number) { [[-78, 18, 15], [-30, -4, 21], [34, -18, 28]].forEach(([dx, dy, r], i) => { chalk(c, i === 2 ? '#ffd98a' : '#f6f3e6', 6); c.beginPath(); c.ellipse(x + dx, y + dy, r * 0.62, r, 0.15, 0, 7); c.stroke(); }); chalk(c, '#8fcbe8', 4); c.setLineDash([9, 12]); c.beginPath(); c.moveTo(x - 118, y + 38); c.quadraticCurveTo(x - 20, y + 6, x + 92, y - 40); c.stroke(); c.setLineDash([]); },
};

/** Two flagged poles beside a path, and a chequered line across it that follows the ground and is kept free of snow.
 *  `n` is the way to go. */
export function gate(B: Builder, h: (u: number, v: number) => number, u: number, v: number, n: [number, number], half: number, flag: number) {
  const D = B.draw, side = [-n[1], n[0]], at = (k: number, f: number): [number, number] => [u + side[0] * k + n[0] * f, v + side[1] * k + n[1] * f], poles: THREE.Object3D[] = [];
  const line = new Shape(), cell = 0.26, m = Math.round((2 * half) / cell / 2) * 2, w = (2 * half) / m;
  for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const [x, z] = at(-half + a * w, (b - 1) * cell); return [x, h(x, z) + 0.022, z]; });
    if ((c[1][0] - c[0][0]) * (c[3][2] - c[0][2]) - (c[1][2] - c[0][2]) * (c[3][0] - c[0][0]) > 0) c.reverse();
    line.quad(c[0], c[1], c[2], c[3], (i + j) % 2 ? 0xf2efe6 : 0x26292c);
  }
  poles.push(sweptMesh(line));
  for (const s of [1, -1]) {
    const [x, z] = at(s * (half + 0.35), 0), y = h(x, z);
    D.cyl(x, z, y - 0.1, y + 0.06, 0.17, 0.15, 12, 0x3a4045); D.tube([[x, y, z], [x, y + 2.15, z]], [0.018, 0.014], 7, 0xd9dcdc, M.GLOSS); D.ball(x, y + 2.16, z, 0.026, 0.026, 0.026, 6, 0xffd166);
    B.post(x, z, 0.12, y - 0.3, y + 1.6);
    // A feather flag that leans in the wind of nobody in particular.
    const F = new Shape();
    for (let i = 0; i < 6; i++) { const p = (k: number): [number, number] => [0.05 + 0.3 * Math.sin((k / 6) * Math.PI * 0.86 + 0.35), 2.12 - k * 0.24], [w0, y0] = p(i), [w1, y1] = p(i + 1); F.quad([0.012, y1, 0], [w1, y1, 0.03 * Math.sin(i + 1)], [w0, y0, 0.03 * Math.sin(i)], [0.012, y0, 0], i % 2 ? flag : lighter(flag), M.FABRIC, true); }
    const o = new THREE.Group(); o.add(solid(F)); o.position.set(x, y, z); o.userData.flag = s; poles.push(o);
  }
  return poles;
}
const lighter = (c: number) => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((c >> s) & 255) * 0.86 + 36)) << s), 0);
