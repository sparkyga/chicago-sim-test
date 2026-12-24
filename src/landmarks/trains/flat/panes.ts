import * as THREE from 'three';
import { paint } from '../../../game/art';
import type { Game } from '../../../game/game';
import { lambert } from '../../../render/materials';
import type { Scene } from './month';

/** Windows on the second floor beside the track, at the height of the eyes of whoever stands on the flatcar, and who is at home. They come to the window for this train and for no other.
 *  Middle of the pane and the way it looks. Found on the walls of the map by a tool: straight for a metre and a half, no farther than ten from the track, not behind a platform, and only where somebody lives: no church, no garage, no gym; and where the wall has no window of its own, by a picture of each. */
const AT: [number, number, number, number][] = [
  [-1830.78, 17.47, -2636.92, -1.549], [-1815.77, 17.28, -2638.55, -1.091], [-1809.46, 17.22, -2622.42, 1.592], [-1638.79, 16.72, -2639.69, -1.519], [-1617.84, 16.7, -2641.63, -1.583], [-1476.94, 16.57, -2646.37, -1.582], [-1383.7, 16.48, -2637.38, 1.592],
  [-1236.92, 16.3, -2649.21, -1.553], [-1218.94, 16.27, -2649.62, -1.549], [-771.84, 17.3, -2649.07, 1.625], [-736.1, 17.35, -2662.38, -1.55], [-579.84, 17.55, -2652.1, 1.587], [-492.73, 17.63, -2647.38, 1.593], [-410.25, 17.79, -2651.31, 1.59],
  [-320.05, 17.95, -2567.4, 0.028], [-298.6, 17.07, -2399.1, 0.017], [-295, 16.37, -2312.41, 0.042], [-294.63, 16.23, -2297.42, 0.041], [-290.52, 15.72, -2117.24, 0.024], [-286.5, 15.55, -1970.36, -0.008], [-283.26, 15.26, -1727.33, 0.027],
  [-279.65, 15.2, -1694.45, 0.025], [-279.47, 15.2, -1685.45, 0.025], [-272.34, 15.12, -1592.58, 0.013], [-270.02, 15.1, -1583.74, 0.028], [-271.93, 15.1, -1574.7, 0.025], [-271.55, 15.1, -1559.71, 0.055], [-272.27, 15.03, -1490.71, 0.046],
  [-257.22, 14.97, -815.83, 0.025], [-251.97, 14.81, -779.99, 0.025], [-251.6, 14.78, -764.99, 0.025], [-250.92, 14.74, -743.99, 0.026], [-249.76, 14.32, -684.07, 0.043], [-249.43, 14.23, -669.07, 0.045], [-242.85, 14.15, -183, 0.025], [-238.95, 14.07, -129.11, 0.025],
  [-241.33, 14, -45.05, 0.153], [-229.45, 13.8, 305.83, 0.031], [-226.83, 13.85, 377.74, 0.026], [14.56, 13.5, 900.51, -2.318], [619.18, 14.2, 1076.5, 1.624], [628.19, 14.2, 1076.17, 1.592], [781.16, 14.2, 1074.7, 1.591], [814.17, 14.2, 1074.32, 1.592],
  [832, 14.2, 1074.18, 1.538],
];
const W = 1.12, H = 1.62, KINDS = 8, ROWS = 3, CW = 128, CH = 184, { sin, PI, hypot } = Math;

/** Who lives there. Row 0 is the room without them, 1 and 2 are both pictures of a wave. */
function home(c: CanvasRenderingContext2D, k: number, row: number) {
  const w = CW, h = CH, F = 9, wall = ['#e9b66a', '#d98f58', '#e6c98a', '#c9a06a', '#e8a860', '#b9c08a', '#dfae7a', '#d7b07c'][k], ball = (x: number, y: number, r: number, f: string, q = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, q, 0, 0, 7); c.fill(); }, line = (p: number[], wd: number, f: string) => { c.strokeStyle = f; c.lineWidth = wd; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const g = c.createRadialGradient(w * 0.6, h * 0.22, 6, w * 0.5, h * 0.4, h * 0.8); g.addColorStop(0, '#fff0c4'); g.addColorStop(0.3, wall); g.addColorStop(1, '#6b4526'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // Something on the wall behind, a lamp.
  if (k % 3 === 0) { c.fillStyle = '#7a4c2c'; c.fillRect(72, 40, 34, 26); c.fillStyle = '#c7d3c0'; c.fillRect(75, 43, 28, 20); } else if (k % 3 === 1) { c.fillStyle = '#5b3a24'; c.fillRect(66, 52, 46, 60); for (let i = 0; i < 14; i++) { c.fillStyle = ['#a33b2e', '#33567a', '#d9b45a', '#3f6b4d', '#e6dcc4'][(i * 3 + k) % 5]; c.fillRect(69 + (i % 7) * 6, 56 + Math.floor(i / 7) * 28, 5, 22); } } else { ball(92, 40, 15, '#fff3cf', 11); line([92, 50, 92, 90], 2.5, '#6a4a30'); }
  if (row) {
    const b = row === 2 ? 1 : 0, skin = ['#e3ad88', '#9a6038', '#f3cfb3', '#704327', '#c78a5f', '#e3ad88', '#4b2c1c', '#f3cfb3'][k], arm = (x: number, y: number, side: number, up: number, f: string, long = 1) => { const ex = x + side * 17 * long, ey = y - 6 * long, hx = ex + side * (b ? 14 : -3) * long, hy = ey - 27 * long * up; line([x, y, ex, ey, hx, hy], 9 * long, f); ball(hx, hy - 4, 5.6 * long, skin); };
    const body = (x: number, y: number, f: string, r = 21) => { c.fillStyle = f; c.beginPath(); c.roundRect(x - r, y, r * 2, 120, [15, 15, 0, 0]); c.fill(); }, face = (x: number, y: number, r: number, hair: string, long = false) => { if (long) { ball(x, y + 5, r + 3.5, hair, r + 9); } line([x, y + r, x, y + r + 9], 9, skin); ball(x, y, r, skin, r * 1.12); c.fillStyle = hair; c.beginPath(); c.arc(x, y - 2, r + 1.4, PI * 1.04, PI * 1.96); c.quadraticCurveTo(x + 2, y - r * 0.45, x - r, y - 3); c.fill(); for (const s of [-1, 1]) ball(x + s * r * 0.38, y + 1, 1.5, '#2a1c14'); c.strokeStyle = '#7a2f22'; c.lineWidth = 1.7; c.beginPath(); c.arc(x, y + r * 0.35, r * 0.4, 0.25, PI - 0.25); c.stroke(); };
    if (k === 0) { body(56, 96, '#3f6f8f'); arm(76, 108, 1, 1, '#3f6f8f'); line([38, 108, 32, 134], 9, '#3f6f8f'); face(56, 76, 13, '#4e3020'); }
    if (k === 1) { body(44, 104, '#b5553c', 19); face(44, 86, 12.5, '#1f1a19', true); arm(28, 114, -1, 1, '#b5553c'); body(88, 122, '#e0a93b', 14); face(88, 106, 10.5, '#1f1a19'); arm(100, 131, 1, 1, '#e0a93b', 0.72); } // two of them
    if (k === 2) { body(60, 92, '#f1ece0'); line([42, 104, 52, 124, 62, 98], 9, '#f1ece0'); ball(63, 96, 5, skin); line([64, 92 + b, 78, 88 - b], 3, '#3fa0c8'); arm(80, 104, 1, 1, '#f1ece0'); face(60, 72, 13, '#d8b36a'); ball(68, 80, 4, '#ffffff', 2.6); } // brushing teeth
    if (k === 3) { body(60, 98, '#6b4d86'); face(60, 78, 13, '#a9a7a3', true); arm(42, 110, -1, 1, '#6b4d86'); line([78, 110, 88, 128, 74, 134], 9, '#6b4d86'); c.fillStyle = '#e9e4da'; c.fillRect(66, 124, 13, 15); }
    if (k === 4) { body(64, 112, '#3f8f5b', 16); face(64, 94, 12, '#a5482a'); arm(50, 122, -1, 1, '#3f8f5b', 0.8); arm(78, 122, 1, 1, '#3f8f5b', 0.8); } // a child, with both
    if (k === 5) { ball(62, 150, 25, '#a8743f', 34); ball(62, 112, 17, '#a8743f', 16); for (const s of [-1, 1]) { ball(62 + s * 16, 114, 6.5, '#6f4826', 13); ball(62 + s * 6, 108, 2.1, '#1c1310'); } ball(62, 119, 9, '#e2c39a', 7); ball(62, 116, 3.4, '#1c1310', 2.6); if (b) ball(62, 126, 3, '#d9606a', 5); line([44, 150, 38, 156 - b * 3], 9, '#a8743f'); line([80, 150, 86, 156 + b * 3], 9, '#a8743f'); } // the dog
    if (k === 6) { body(56, 94, '#d9d2c2'); face(56, 74, 13, '#1f1a19'); arm(76, 106, 1, 1, '#d9d2c2'); ball(38, 128, 14, '#2a2a2e', 11); ball(30, 116, 8, '#2a2a2e', 7.5); for (const s of [-1, 1]) { c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(30 + s * 7, 114); c.lineTo(30 + s * 6, 103); c.lineTo(30 + s, 110); c.fill(); ball(30 + s * 3, 115, 1.3, '#d8e05a'); } line([48, 112, 40, 138, 26, 136], 9, '#d9d2c2'); } // and a cat that is not interested
    if (k === 7) { body(62, 98, '#24406e'); face(62, 78, 13, '#e6e2da'); arm(82, 110, 1, 1, '#24406e'); for (const s of [-1, 1]) { c.strokeStyle = '#2b2b2b'; c.lineWidth = 1.5; c.beginPath(); c.arc(62 + s * 5, 79, 4.2, 0, 7); c.stroke(); } line([44, 110, 38, 136], 9, '#24406e'); }
  }
  // Curtains, a sill with a plant, the frame and its bar.
  c.fillStyle = ['#f3e7cf', '#b8513f', '#dfe6e2', '#7d8f6a', '#f0e2b8', '#c9b79a', '#e7ddd0', '#8a4b52'][k]; for (const s of [0, 1]) { c.beginPath(); c.moveTo(s ? w : 0, 0); c.lineTo(s ? w - 34 : 34, 0); c.quadraticCurveTo(s ? w - 22 : 22, h * 0.5, s ? w - 15 : 15, h); c.lineTo(s ? w : 0, h); c.fill(); }
  if (k % 2) { c.fillStyle = '#9b4f33'; c.fillRect(92, h - 27, 15, 18); for (let i = 0; i < 5; i++) line([99, h - 27, 91 + i * 4.4, h - 43 - (i % 2) * 5], 3, '#3f6b3f'); }
  c.fillStyle = '#f2ede2'; c.fillRect(0, 0, w, F); c.fillRect(0, h - F, w, F); c.fillRect(0, 0, F, h); c.fillRect(w - F, 0, F, h); c.fillRect(0, h * 0.3, w, 5);
}

/** All of them in one draw call. */
export class Panes {
  private mesh: THREE.InstancedMesh | null = null; private row!: THREE.InstancedBufferAttribute;
  private seen = new Float32Array(AT.length); private clock = 0;
  constructor(private g: Game, private root: THREE.Group) {}

  private make() {
    const map = paint(KINDS * CW, ROWS * CH, (c) => { for (let k = 0; k < KINDS; k++) for (let r = 0; r < ROWS; r++) { c.save(); c.translate(k * CW, r * CH); c.beginPath(); c.rect(0, 0, CW, CH); c.clip(); home(c, k, r); c.restore(); } });
    map.colorSpace = THREE.SRGBColorSpace;
    // The pane, a stone sill below it and a lintel above. Those take their colour from the frame.
    const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [], quad = (p: number[][], n: number[], t: number[][]) => { const k = pos.length / 3; for (let i = 0; i < 4; i++) { pos.push(...p[i]); nrm.push(...n); uv.push(...t[i]); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }, O = [0.03, 0.02], flat = [O, O, O, O];
    quad([[0.05, -H / 2, W / 2], [0.05, -H / 2, -W / 2], [0.05, H / 2, -W / 2], [0.05, H / 2, W / 2]], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const [y, h, w, d] of [[-H / 2 - 0.06, 0.12, W + 0.22, 0.17], [H / 2 + 0.07, 0.14, W + 0.16, 0.1]]) { const a = y - h / 2, b = y + h / 2, z = w / 2; quad([[d, a, z], [d, a, -z], [d, b, -z], [d, b, z]], [1, 0, 0], flat); quad([[0, b, z], [d, b, z], [d, b, -z], [0, b, -z]], [0, 1, 0], flat); quad([[0, a, -z], [d, a, -z], [d, a, z], [0, a, z]], [0, -1, 0], flat); quad([[0, a, z], [d, a, z], [d, b, z], [0, b, z]], [0, 0, 1], flat); quad([[d, a, -z], [0, a, -z], [0, b, -z], [d, b, -z]], [0, 0, -1], flat); }
    for (const s of [1, -1]) { const z = s * W / 2; quad(s > 0 ? [[0, -H / 2, z], [0.05, -H / 2, z], [0.05, H / 2, z], [0, H / 2, z]] : [[0.05, -H / 2, z], [0, -H / 2, z], [0, H / 2, z], [0.05, H / 2, z]], [0, 0, s], flat); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.row = new THREE.InstancedBufferAttribute(new Float32Array(AT.length * 2), 2); this.row.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('who', this.row);
    const mat = lambert({ name: 'flatcar-panes', vHead: 'attribute vec2 who; varying float vIn;', vBegin: `vIn = step(0.045, position.x) * step(position.x, 0.055) * step(0.5, normal.x);\nvMapUv = (vec2(who.x, ${ROWS - 1}.0 - who.y) + uv) / vec2(${KINDS}.0, ${ROWS}.0);`, fHead: 'varying float vIn;', color: 'glow = diffuseColor.rgb * vIn * (0.06 + 0.5 * uNight);' }, { map }), m = (this.mesh = new THREE.InstancedMesh(geo, mat, AT.length)), M = new THREE.Matrix4();
    AT.forEach(([x, y, z, a], i) => { m.setMatrixAt(i, M.makeRotationY(a).setPosition(x, y, z)); this.row.setXY(i, (i * 5 + (i >> 3)) % KINDS, 0); });
    m.frustumCulled = false; m.receiveShadow = true; m.name = 'flatcar-panes'; this.root.add(m);
    return m;
  }

  /** `night` is how brightly the train shines. `rung`: the bell brings everybody to the window. */
  update(dt: number, s: Scene | null, night: number, aboard: boolean, rung = false) {
    if (!s && !this.mesh) return;
    const m = this.mesh ?? this.make(), eye = this.g.stage.camera.position;
    m.visible = AT.some(([x, , z]) => hypot(x - eye.x, z - eye.z) < 260);
    if (!s || dt <= 0) return;
    this.clock += dt; let new_ = false;
    for (let i = 0; i < AT.length; i++) {
      const [x, , z] = AT[i], d = hypot(x - s.q.x, z - s.q.z), come = night > 0.05 && d < (aboard ? 34 : 26) + (i % 3) * 5 + (rung ? 14 : 0), v = (this.seen[i] = Math.max(0, Math.min(1.2, this.seen[i] + (come ? dt * 3 : -dt * 0.25))));
      // Every fourth one only looks.
      const row = v < 0.4 ? 0 : (i % 4 === 3 && !rung) || sin(this.clock * (8.4 + (i % 5) * 0.5) + i) > 0 ? 1 : 2;
      if (this.row.getY(i) !== row) { this.row.setY(i, row); new_ = true; }
    }
    if (new_) this.row.needsUpdate = true;
  }
}

