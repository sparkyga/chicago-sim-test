import * as THREE from 'three';
import { DISPLAY, M, paint, panel, solid, star } from '../art';
import { Builder } from '../builder';
import type { Game } from '../game';
import { layout, stamp, type Course } from '../race';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { byId } from '../vehicles';

/** Where a course is entered: a painted board with a flag, and on the water a small floating jetty with the boat tied to it. */
export interface Stand {
  /** On dry ground at the water's edge. */
  x: number; z: number;
  /** The way the board faces, and the jetty points: 0 east, a quarter turn north. */
  a: number;
  /** Metres of gangway down to the float. Left out: only the board. */
  jetty?: number;
  /** Turn of the board against the jetty, and where it stands. */
  board?: { x: number; z: number; a: number };
}

const MEDAL = ['', '#c98452', '#c3ccd2', '#ffc83a', '#22303a'];
/** The course as a line on a board: smooth from gate to gate, fitted into a box. */
export function sketch(c: CanvasRenderingContext2D, course: Course, x: number, y: number, w: number, h: number, ink: string, dots: string) {
  const L = layout(course), loop = (course.laps ?? 1) > 1, mid = (l: (typeof L)[number]) => { const k = l.mark === 'left' ? 9 : l.mark === 'right' ? -9 : 0; return [l.x + l.rx * k, l.z + l.rz * k]; }, p = [...(loop ? [] : [[course.start.x, course.start.z]]), ...L.map(mid)], X = p.map((q) => q[0]), Z = p.map((q) => q[1]);
  const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), turn = (x1 - x0) / (z1 - z0 || 1) < 0.8 !== w / h < 0.8, W = turn ? z1 - z0 : x1 - x0, H = turn ? x1 - x0 : z1 - z0, s = Math.min(w / Math.max(20, W), h / Math.max(20, H));
  const at = ([a, b]: number[]): [number, number] => { const u = turn ? b - (z0 + z1) / 2 : a - (x0 + x1) / 2, v = turn ? -(a - (x0 + x1) / 2) : b - (z0 + z1) / 2; return [x + w / 2 + u * s, y + h / 2 + v * s]; };
  const q = p.map(at), n = q.length, g = (i: number) => (loop ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))]);
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = Math.max(4, Math.min(w, h) * 0.035);
  c.beginPath(); c.moveTo(...g(0));
  for (let i = 0; i < (loop ? n : n - 1); i++) { const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.stroke();
  c.fillStyle = dots;
  L.forEach((l) => { const [u, v] = at([l.x, l.z]); c.beginPath(); c.arc(u, v, c.lineWidth * (l.last ? 1.5 : 0.85), 0, 7); c.fill(); });
}

function drawBoard(c: CanvasRenderingContext2D, W: number, H: number, g: Game, course: Course) {
  const R = g.races, b = R.best(course.id), m = R.medal(course.id);
  c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f5f8f'; c.fillRect(0, 0, W, 118); c.fillStyle = '#8fcbe8'; c.fillRect(0, 118, W, 12);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f7f5ee';
  let f = 84; c.font = `850 ${f}px ${DISPLAY}`; f *= Math.min(1, (W - 150) / c.measureText(course.name.toUpperCase()).width); c.font = `850 ${f}px ${DISPLAY}`; c.fillText(course.name.toUpperCase(), W / 2, 64);
  star(c, 40, 60, 26); star(c, W - 40, 60, 26);
  sketch(c, course, 54, 160, W - 108, H - 300, '#1f5f8f', '#e4002b');
  c.fillStyle = '#17252f'; c.fillRect(0, H - 104, W, 104);
  c.fillStyle = '#f7f5ee'; c.font = `750 56px ${DISPLAY}`; c.fillText(b === null ? 'No time yet' : `Best ${stamp(b)}`, W / 2 - (m ? 34 : 0), H - 48);
  if (m) { c.fillStyle = MEDAL[m]; c.beginPath(); c.arc(W - 78, H - 52, 32, 0, 7); c.fill(); c.strokeStyle = m === 4 ? '#8fcbe8' : '#f7f5ee'; c.lineWidth = 5; c.stroke(); star(c, W - 78, H - 52, 17); }
}

/** A pennant that follows the wind. */
function pennant(root: THREE.Object3D, x: number, y: number, z: number) {
  const art = paint(256, 160, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { c.fillStyle = (i + j) % 2 ? '#f6f3ea' : '#1d2124'; c.fillRect((i * w) / 8, (j * h) / 5, w / 8 + 1, h / 5 + 1); } }), f = panel(art, 1.35, 0.84, 0.08, true), arm = new THREE.Group();
  f.position.set(0.7, 0, 0); f.rotation.y = Math.PI / 2; arm.add(f); arm.position.set(x, y, z); root.add(arm);
  return arm;
}

export function stand(g: Game, id: string, at: Stand) {
  const R = g.races, W = g.world, course = () => R.find(id);
  g.sites.add({ id: `race-${id}`, x: at.x, z: at.z, r: 230, build() {
    const y = W.floor(at.x, at.z, W.surface(at.x, at.z).y + 3).y, B = new Builder(at.x, y, at.z, at.a), D = B.draw, extra: THREE.Object3D[] = [], wet = at.jetty !== undefined, flat = (u: number, v: number): [number, number] => { const p = B.world(u, 0, v); return [p[0], p[2]]; }, sea = wet ? W.surface(...flat(at.jetty! + 6, 0)).y - y : 0;
    const top = sea + 0.5, x0 = wet ? at.jetty! : 0, bd = at.board ?? (wet ? { x: -0.3, z: 1.75, a: Math.PI } : { x: 0, z: 0, a: 0 }), by = W.floor(...flat(bd.x, bd.z), y + 1.5).y - y;
    if (wet) {
      // Gangway, then a float on two rows of barrels.
      B.stairs(-0.6, 0.02, 0, x0 + 0.4, top + 0.02, 0, 1.5, 0x9a7a55, M.BOARDS, C.BOARDWALK);
      for (const s of [0.8, -0.8]) B.rail(-0.4, 0, s, x0 + 0.2, top, s, 0.95, 0xd9dcdc);
      B.floor(x0, -1.5, x0 + 9, 1.5, top, 0xb08a5f, M.BOARDS, 0.16, C.BOARDWALK);
      for (const s of [1.1, -1.1]) D.tube([[x0 + 0.2, top - 0.42, s], [x0 + 8.8, top - 0.42, s]], [0.3, 0.3], 10, 0x2f6f9c, M.GLOSS);
      for (const s of [1.52, -1.52]) D.box(x0 + 4.5, top - 0.1, s, 9, 0.2, 0.05, 0xe9e4d6); D.box(x0 + 9.02, top - 0.1, 0, 0.05, 0.2, 3.04, 0xe9e4d6);
      for (const [u, v] of [[x0 + 1.4, -1.3], [x0 + 7.4, -1.3], [x0 + 4.4, 1.3]]) { D.box(u, top + 0.09, v, 0.34, 0.05, 0.07, 0x59636a, M.GLOSS); D.box(u, top + 0.04, v, 0.1, 0.09, 0.07, 0x59636a, M.GLOSS); }
      for (const u of [x0 + 0.6, x0 + 8.4]) B.column(u, 1.7, sea - 3, top + 1.5, 0.13, 0x6f5338, 0, 9);
    }
    // The board: two posts, a frame, a little roof.
    const S = new Shape(), w = 1.5, h = 1.16;
    for (const s of [1, -1]) S.box(0, 0.95, s * (w / 2 + 0.05), 0.09, 1.95, 0.09, 0x7a5a3c, M.BOARDS);
    S.box(0, 1.27, 0, 0.05, h, w, 0x7a5a3c); S.box(0, 1.93, 0, 0.3, 0.05, w + 0.34, 0x24406e); S.box(0, 0.66, 0, 0.09, 0.07, w + 0.02, 0x7a5a3c, M.BOARDS);
    const frame = new THREE.Group(), tex = paint(640, 495, (c, a, b) => drawBoard(c, a, b, g, course())); frame.add(solid(S));
    for (const s of [1, -1]) { const p = panel(tex, w - 0.04, h - 0.04, 0.25); p.position.set(s * 0.03, 1.27, 0); if (s < 0) p.rotation.y = Math.PI; frame.add(p); }
    frame.position.set(bd.x, by, bd.z); frame.rotation.y = bd.a; extra.push(frame);
    { const c = Math.cos(bd.a), s = Math.sin(bd.a), k = w / 2 + 0.1; B.block([[bd.x + s * k + c * 0.08, bd.z + c * k - s * 0.08], [bd.x - s * k + c * 0.08, bd.z - c * k - s * 0.08], [bd.x - s * k - c * 0.08, bd.z - c * k + s * 0.08], [bd.x + s * k - c * 0.08, bd.z + c * k + s * 0.08]], by - 0.3, by + 1.95); }
    // The flag, to be seen from the water and from the path.
    const fx = wet ? x0 + 8.6 : bd.x - Math.sin(bd.a) * 1.25, fz = wet ? 1.25 : bd.z - Math.cos(bd.a) * 1.25, fy = wet ? top : by;
    D.tube([[fx, fy, fz], [fx, fy + 4.6, fz]], [0.045, 0.03], 8, 0xe6e8e6, M.GLOSS); D.ball(fx, fy + 4.66, fz, 0.08, 0.08, 0.08, 8, 0xffe08a, M.SIGN); B.post(fx, fz, 0.1, fy - 0.2, fy + 2.4);
    const root = new THREE.Group(), flag = pennant(root, fx, fy + 4.1, fz); extra.push(root);
    // The boat one gets, tied up on the free side.
    const ride = wet && course().rides[0] ? byId(course().rides[0]).make() : null;
    if (ride) { ride.root.position.set(x0 + 4.6, sea, -2.9); extra.push(ride.root); B.block([[x0 + 1.8, -3.8], [x0 + 7.4, -3.8], [x0 + 7.4, -2], [x0 + 1.8, -2]], sea - 1, sea + 0.9); }
    const [bx, bz] = flat(bd.x + Math.cos(bd.a) * 0.7, bd.z - Math.sin(bd.a) * 0.7), [ex, ez] = flat(x0 + 9, 0);
    let drawn = `${R.best(id)}`, t = 0;
    return B.built({ extra, update(dt, dist) {
      const P = g.player, now = `${R.best(id)}`;
      if (now !== drawn) { drawn = now; const e = tex.image as HTMLCanvasElement; drawBoard(e.getContext('2d')!, e.width, e.height, g, course()); tex.needsUpdate = true; }
      if (dist > 90) return;
      t += dt;
      const [wx, wz] = g.stage.conditions.wind;
      flag.rotation.y = Math.atan2(-wz, wx) - at.a + Math.sin(t * 2.7) * 0.14 + Math.sin(t * 4.3) * 0.06;
      if (ride) { ride.root.visible = R.on?.course.id !== id; ride.root.position.y = sea + Math.sin(t * 1.5) * 0.04; ride.root.rotation.x = Math.sin(t * 1.1) * 0.03; }
      if (g.act || R.card || R.on || g.tutorial.early) return;
      const G = g.garage, d = Math.hypot(P.x - bx, P.z - bz);
      if (G.walking && d < 2.6 && Math.abs(P.y - y - by) < 1.6) g.prompts.offer({ label: `Race: ${course().name}`, dist: d, act: () => R.open(id) });
      // Afloat it only asks whoever has come to a stop beside the jetty.
      else if (wet && G.riding && !G.walking && course().rides.includes(G.def!.id)) { const e = Math.hypot(P.x - ex, P.z - ez); if (e < 11 && Math.abs(G.current!.speed) < 2.5) g.prompts.offer({ label: `Race: ${course().name}`, dist: e, ...(g.input.padded ? { key: 'Space', keyName: 'Space' } : { key: 'Enter', keyName: 'Enter' }), act: () => R.open(id) }); }
    } });
  } });
}
