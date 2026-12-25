/** Bones for a drawn animal. Shapes are drawn with a handful of named joints; here they get as many as movement needs: a back in three parts, a tail with a joint every
 *  hand's breadth, a shoulder blade over every foreleg. The neck has a joint for every ring of its skin already (`n0` and so on, see hide() in zoo/parts.ts). */
import type { Model } from '../landmarks/zoo/rig';
import type { Joint, Leg } from './puppet';
import type { Trunk } from './rope';

type V3 = [number, number, number];
/** One leg as drawn: see Leg in puppet.ts. `sole` is the point that stays put; the foot rolls over its tip when the heel comes up, `tip` ahead of the sole, and over its heel when the toes do. */
export interface LegPlan { side: 'r' | 'l'; fore: boolean; p: V3[]; sole: V3; tip: number; heel: number; knee: 1 | -1; cannon: boolean; /** Half the thickness of elbow or knee and of wrist or hock. */ fat?: [number, number] }
export interface Skeleton {
  joints: Joint[];
  /** Hips, small of the back, shoulders. */ body: number; loin: number; chest: number; neck: number[]; head: number; jaw: number; /** Both eyes, or -1. */ eyes: number; ears: number[]; tail: number[];
  /** Right fore, left fore, right hind, left hind. */ legs: Leg[]; soles: V3[]; /** From the sole to the tip of the toes and to the heel, fore and hind. */ tips: [number, number]; heels: [number, number];
  /** Middle between the hips and between the shoulders. */ hip: V3; sho: V3;
  /** How high hips and shoulders lie when the belly is on the ground. */ lie: [number, number];
  /** Outline of the hindquarters, seen from the hips: what an animal sits on. */ rump: [number, number][]; /** Half the thickness of the tail, joint by joint. */ brush: number[]; /** Which way a hand points, as it is drawn: the angle upward from straight ahead. */ palm: number; /** Lower outline of the tail piece by piece, seen from the joint each hangs on. What lies close around the next joint belongs to the piece before it. */ tube: [number, number][][];
  /** Lower outline of skull and jaw, seen from the joint of the skull: what must not go into the ground. */ under: [number, number][];
  /** Tip of the nose or bill, joints of the neck with the skull's last, and how long it is. */ mouth: V3; line: V3[]; long: number; trunk?: Trunk; thick?: number[];
  /** How high hips, shoulders and skull lie above the ground when the animal has rolled over by 0, an eighth, a quarter … of a quarter turn: seen from their joints. */ roll: [number[], number[], number[]];
  /** Everything else that only follows something: [joint, what it hangs on]. */ ties: [number, number][];
}
/** Coat of long hair, as in zoo/rig.ts. On a jaw it is a beard, and that gives way to the ground. */
const SHAG = 7;
/** Where the small of the back lies between hips and shoulders. */
export const LOIN = 0.42;

const P2 = (m: Model, n: string): [number, number] => [m.joints[m.id[n]].x, m.joints[m.id[n]].y];
/** Points at even distances along a line, and for any place how far along it lies. */
function track(line: [number, number][], n: number) {
  const s = [0];
  for (let i = 1; i < line.length; i++) s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const L = s[s.length - 1], at = (d: number): [number, number] => { let i = 1; while (i < line.length - 1 && s[i] < d) i++; const k = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k]; };
  const where = (x: number, y: number) => {
    let best = 0, bd = 1e9;
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], ex = line[i][0] - ax, ey = line[i][1] - ay, l = ex * ex + ey * ey || 1; let t = ((x - ax) * ex + (y - ay) * ey) / l;
      if (i > 1 || t > 0) t = Math.max(0, t); if (i < line.length - 1 || t < 1) t = Math.min(1, t);
      const d = Math.hypot(x - ax - ex * t, y - ay - ey * t);
      if (d < bd) { bd = d; best = s[i - 1] + t * Math.sqrt(l); }
    }
    return best;
  };
  return { L, points: Array.from({ length: n }, (_, i) => at((L * i) / n)), where };
}

/** The long axis of a shape seen from the side, forward or down. */
function along(p: [number, number][]) {
  const n = p.length || 1, x = p.reduce((s, q) => s + q[0], 0) / n, y = p.reduce((s, q) => s + q[1], 0) / n; let a = 0, b = 0, c = 0; for (const q of p) { a += (q[0] - x) ** 2; b += (q[0] - x) * (q[1] - y); c += (q[1] - y) ** 2; }
  const w = 0.5 * Math.atan2(2 * b, a - c); return w > 0.6 ? w - Math.PI : w;
}
/** The ground under a shape that is lowered on it: the edge of its lower outline under x = `mid`, as a height for every x. */
function rests(pts: [number, number][], mid: number) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), H: [number, number][] = [];
  for (const q of p) { while (H.length > 1) { const a = H[H.length - 2], b = H[H.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0) H.pop(); else break; } H.push(q); }
  let i = 1; while (i < H.length - 1 && H[i][0] < mid) i++;
  const a = H[i - 1], b = H[i], k = (b[1] - a[1]) / (b[0] - a[0] || 1); return (x: number) => a[1] + k * (x - a[0]);
}

/** Give a model its bones. Its named joints are replaced; whatever is not known by name keeps its place and follows the part it hung on. */
export function skeleton(m: Model, legs: LegPlan[], o: { tail?: number; trunk?: Trunk; thick?: number[] } = {}): Skeleton {
  const id = { ...m.id }, old = m.joints.slice(), J: Joint[] = [], names: Record<string, number> = {}, map = new Map<number, number>();
  const add = (n: string, up: number, x: number, y: number, z = 0) => { names[n] = J.length; J.push({ up, x, y, z }); return J.length - 1; };
  const F = legs.filter((l) => l.fore), H = legs.filter((l) => !l.fore), hip: V3 = [H[0].p[1][0], H[0].p[1][1], 0], sho: V3 = [F[0].p[1][0], F[0].p[1][1], 0], wide = sho[0] - hip[0];
  const body = add('body', -1, ...hip), loin = add('loin', body, hip[0] + wide * LOIN, hip[1] + (sho[1] - hip[1]) * LOIN), chest = add('chest', loin, ...sho), neck: number[] = [];
  for (let i = 0; id[`n${i}`] !== undefined; i++) { const q = old[id[`n${i}`]]; neck.push(add(`n${i}`, i ? J.length - 1 : chest, q.x, q.y)); map.set(id[`n${i}`], neck[i]); }
  const head = add('head', neck[neck.length - 1] ?? chest, ...P2(m, 'head')), jaw = id.jaw === undefined ? -1 : add('jaw', head, ...P2(m, 'jaw')), ears: number[] = [], eyes = id.eyes === undefined ? -1 : add('eyes', head, ...P2(m, 'eyes')); if (eyes >= 0) map.set(id.eyes, eyes);
  for (const s of ['r', 'l']) if (id[`e${s}`] !== undefined) { const q = old[id[`e${s}`]]; ears.push(add(`e${s}`, head, q.x, q.y, q.z)); map.set(id[`e${s}`], ears[ears.length - 1]); }
  // Tail: as far as its skin goes.
  const tail: number[] = [], t1 = id.tail1, t2 = id.tail2;
  let tt: ReturnType<typeof track> | null = null;
  if (t1 !== undefined) {
    const a = P2(m, 'tail1'), b = t2 === undefined ? a : P2(m, 'tail2');
    let tip = a, far = 0;
    for (let i = 0; i < m.v; i++) if ([t1, t2].includes(m.rig[i * 3]) || [t1, t2].includes(m.rig[i * 3 + 1])) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], d = Math.hypot(x - b[0], y - b[1]) + (t2 === undefined ? 0 : Math.hypot(b[0] - a[0], b[1] - a[1])) * (Math.hypot(x - a[0], y - a[1]) > Math.hypot(x - b[0], y - b[1]) ? 1 : 0); if (d > far) { far = d; tip = [x, y]; } }
    const n = o.tail ?? (t2 === undefined ? 2 : 4);
    tt = track(t2 === undefined ? [a, tip] : [a, b, tip], n);
    tt.points.forEach(([x, y], i) => tail.push(add(`t${i}`, i ? J.length - 1 : body, x, y)));
  }
  const L: Leg[] = [], soles: V3[] = [];
  for (const fore of [true, false]) for (const side of ['r', 'l'] as const) {
    const l = legs.find((q) => q.fore === fore && q.side === side)!, k = `${fore ? 'f' : 'h'}${side}`, [B, S, E, W, D] = l.p, j0 = fore ? add(`${k}0`, chest, ...B) : -1, j1 = add(`${k}1`, fore ? j0 : body, ...S), j2 = add(`${k}2`, j1, ...E), j3 = l.cannon ? add(`${k}3`, j2, ...W) : -1, j4 = add(`${k}4`, l.cannon ? j3 : j2, ...D), half: [number, number] = [add(`${k}5`, j1, ...E), l.cannon ? add(`${k}6`, j2, ...W) : -1];
    L.push({ fore, right: side === 'r', j: [j0, j1, j2, j3, j4], half, p: l.p, knee: l.knee, fat: l.fat }); soles.push(l.sole);
    for (const [i, j] of half.entries()) { const q = id[`${k}${i + 5}`]; if (q !== undefined) map.set(q, j < 0 ? j2 : j); }
    for (const [i, j] of [j0, j1, j2, j3, j4].entries()) { const q = id[`${k}${i}`]; if (q !== undefined) map.set(q, j < 0 ? (i ? j2 : body) : j); }
  }
  const B0 = id.body, HD = id.head;
  map.set(B0, body); map.set(HD, head); if (jaw >= 0) map.set(id.jaw, jaw);
  // Whatever else there is.
  const ties: [number, number][] = [];
  old.forEach((q, i) => { if (map.has(i) || i === t1 || i === t2 || i === id.root) return; const n = Object.keys(id).find((e) => id[e] === i)!, up = map.get(q.up) ?? body; map.set(i, add(n, up, q.x, q.y, q.z)); ties.push([map.get(i)!, up]); });
  map.set(id.root, body);
  // The back bends most in the small of it; the rump and the ribs stay as they are.
  const x0 = hip[0] + wide * 0.04, x1 = hip[0] + wide * LOIN, x2 = hip[0] + wide * 0.8, back = (x: number): [number, number, number] => (x <= x0 ? [body, body, 0] : x < x1 ? [body, loin, (x - x0) / (x1 - x0)] : x < x2 ? [loin, chest, (x - x1) / (x2 - x1)] : [chest, chest, 0]);
  const chain = (c: number[], first: number, s: number, l: number, soft: number): [number, number, number] => { // joint i turns what lies beyond it, over a stretch that is `soft` of a link long
    const u = (s / l) * c.length, i = Math.min(c.length - 1, Math.floor(u + soft / 2)); // in front of joint i, or just behind it
    if (i < 0) return [first, first, 0];
    const k = Math.min(1, (u - i + soft / 2) / soft), up = i ? c[i - 1] : first;
    return k >= 1 ? [c[i], c[i], 0] : [up, c[i], k];
  };
  let mouth: V3 = [-1e9, 0, 0]; const brow = id.eyes === undefined ? 1e9 : old[id.eyes].y, belly: [number, number][] = [], flank: [V3[], V3[], V3[]] = [[], [], []], mid = (hip[0] + sho[0]) / 2;
  for (let i = 0; i < m.v; i++) {
    const w = m.rig[i * 3 + 2], a = m.rig[i * 3 + (w > 0.999 ? 1 : 0)], b = m.rig[i * 3 + (w < 0.001 ? 0 : 1)], x = m.pos[i * 3], y = m.pos[i * 3 + 1];
    let r: [number, number, number];
    if (a === B0 && b === B0) { r = back(x); belly.push([x, y]); } else if (tt && (a === t1 || a === t2 || b === t1 || b === t2)) r = chain(tail, body, tt.where(x, y), tt.L, 0.9); else r = [a === B0 ? chest : map.get(a)!, b === B0 ? chest : map.get(b)!, w];
    m.rig[i * 3] = r[0]; m.rig[i * 3 + 1] = r[1]; m.rig[i * 3 + 2] = r[2];
    { const z = Math.abs(m.pos[i * 3 + 2]), j = r[2] < 0.5 ? r[0] : r[1]; if (m.col[i * 4 + 3] === SHAG) { /* long hair is lain on */ } else if (a === B0 && b === B0) { const h = x < mid ? 0 : 1; flank[h].push([x, y - (h ? sho : hip)[1], z]); } else if (j === names.hr1 && y > 0.62 * hip[1]) flank[0].push([x, y - hip[1], z]); else if ((j === names.fr1 || j === names.fr0) && y > sho[1] - 0.12 * hip[1]) flank[1].push([x, y - sho[1], z]); else if (j === head || j === jaw) flank[2].push([x, y - J[head].y, z]); }
    if (a === HD && b === HD && x > mouth[0] && y < brow) mouth = [x, y, 0]; // horns may reach farther ahead
  }
  /** Points that can be the lowest when a shape is tilted by anything from a to b. */
  const lowest = (pts: [number, number][], a: number, b: number) => { const out: [number, number][] = []; for (let w = a; w <= b + 1e-6; w += 0.25) { let best = pts[0] ?? [0, 0], l = 1e9; for (const q of pts) { const h = q[0] * Math.sin(w) + q[1] * Math.cos(w); if (h < l) { l = h; best = q; } } if (!out.includes(best)) out.push(best); } return out; };
  const face: [number, number][] = [], hand: [number, number][] = [], F4 = names.fr4, wag: [number, number][][] = tail.map(() => []), brush = tail.map(() => 0); for (let i = 0; i < m.v; i++) { const j = m.rig[i * 3], x = m.pos[i * 3], y = m.pos[i * 3 + 1]; if ((j === head || (j === jaw && m.col[i * 4 + 3] !== SHAG)) && m.rig[i * 3 + 2] < 0.5) face.push([x - J[head].x, y - J[head].y]); if (j === F4) hand.push([x, y]);
    const w = m.rig[i * 3 + 2], t = tail.indexOf(w > 0.5 ? m.rig[i * 3 + 1] : j); if (t >= 0) { const e = Math.hypot(x - J[tail[t]].x, y - J[tail[t]].y) > (0.33 * tt!.L) / tail.length ? t : t - 1; if (e >= 0) brush[e] = Math.max(brush[e], Math.abs(m.pos[i * 3 + 2])); if (e >= 0) wag[e].push([x - J[tail[e]].x, y - J[tail[e]].y]); } }
  m.joints.length = 0; m.joints.push(...J);
  for (const k of Object.keys(m.id)) delete m.id[k];
  Object.assign(m.id, names);
  // Lying down, the belly rests on the ground with its lowest edge under the middle of the back.
  const lies = rests(belly, (hip[0] + sho[0]) / 2), low0 = lies(hip[0]), low1 = Math.min(lies(sho[0]), low0 + 0.3);
  const rolled = (p: V3[]) => Array.from({ length: 9 }, (_, i) => { const c = Math.cos((i * Math.PI) / 16), n = Math.sin((i * Math.PI) / 16); let h = 0; for (const [, y, z] of p) h = Math.max(h, z * n - y * c); return h; });
  const line = [...neck, head].map((j): V3 => [J[j].x, J[j].y, 0]);
  return { joints: J, body, loin, chest, neck, head, jaw, eyes, ears, tail, legs: L, soles, under: lowest(face, -2.4, 1.2), rump: lowest(belly.filter((q) => q[0] < hip[0] + 0.6 * wide).map(([x, y]) => [x - hip[0], y - hip[1]]), -0.5, 2), palm: along(hand), roll: [rolled(flank[0]), rolled(flank[1]), rolled(flank[2])], brush, tube: wag.map((p) => (p.length ? lowest(p, -1.5, 1.5) : [])), tips: [F[0].tip, H[0].tip], heels: [F[0].heel, H[0].heel], hip, sho, lie: [hip[1] - low0, sho[1] - low1], mouth, line, long: line.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - line[i][0], q[1] - line[i][1]), 0), trunk: o.trunk, thick: o.thick, ties };
}
