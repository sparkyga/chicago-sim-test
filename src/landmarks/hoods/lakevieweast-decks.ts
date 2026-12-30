import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import type { Kit } from '../exteriors/kit';
import { each, mine, win } from '../exteriors/facade';
import { bay, house, iron, pave, pierced, shop, stoop, type Hole } from '../exteriors/townhouses';
import { flat, pitched, walls, type XZ } from '../exteriors/roofs';
import { ledge, lot, sheet } from './northcenter-parts';
import { DECKS } from './lakevieweast-decks.data';

/** Flats over shops of about 1995 to 2010, the sort of house that stands on every main street of Lake View: open balconies deep in the wall, one over the other between piers of brick, some behind flat arches,
 *  glass doors at their back, iron rails, a stone line on every floor, a parapet in steps. After street photos; each house is a line of data. In the frame of a front z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, BLACK = 0x24262a, LIME = 0xcfc5ae;
/** A strip of a front from its foot to its parapet, `w` as a share of the whole width. */
export interface Col { w: number; /** Open balconies side by side: how many, or how wide each is as a share. */ n?: number | number[]; /** Rise of the arch over the top one, or over all of them; `one` arch over the whole strip. */ arch?: number; all?: boolean; one?: true;
  /** The first floor with openings, 0 being the one over the shop, and how many floors have them; below and above is wall. */ from?: number; floors?: number; /** Two floors behind one tall opening, a deck between them. */ tall?: true; /** A shallow niche with windows in it in place of balconies. */ niche?: true;
  /** Windows instead, or on the floors over the balconies: metres wide, metres high, panes. */ win?: [number, number, number]; /** A slanted bay with windows. */ bay?: true; /** Parapet of this strip: metres it is higher than the wall, straight or in steps. */ up?: number; step?: true; /** A gable of this height on the parapet. */ gable?: number; /** A closed parapet of this colour in place of the rail. */ board?: number; color?: number; pier?: number }
export interface Pane { /** From the left end, as shares of the front. */ a: number; b: number; name?: string; bg?: string; fg?: string; cloth?: number; door?: number }
export interface Deck { id: string; /** The mean of the corners of the mapped house, which goes. */ at: XZ; ring: XZ[]; y: number; h: number; to: XZ[]; wall: number; side?: number; line?: number; /** The ground floor: its colour, whether it is stone. */ foot?: number; stone?: true; /** Floors over the shop, metres over the ground. */ ys: number[]; cols: Col[]; /** The front on the second street. */ round?: Col[]; panes?: Pane[]; /** A house without a shop: where its door is, a share of the front. */ door?: number; rail?: number; frame?: number; /** Small stones set into the piers. */ dots?: true; cope?: number; roof?: number; /** A last storey set back from the front: its outline and height. */ loft?: { ring: XZ[]; h: number } }

export function deck(k: Kit, o: Deck) {
  const { ys, wall, line = LIME, foot = wall, rail = BLACK, frame = BLACK } = o, F = ys[0] - 0.42, seed = Math.abs(Math.round(o.ring[0][0] * 7 + o.ring[0][1])) % 97, step = ys.length > 1 ? ys[1] - ys[0] : 3;
  const bays: [number, number, number, Col][] = [];
  const { p } = house(k, { ring: o.ring, y: o.y, h: o.h, wall, side: o.side, to: o.to, coping: o.cope ?? line, roof: o.roof }, (S, l, i, p) => {
    const a = o.ring[i], b = o.ring[(i + 1) % o.ring.length], first = (-(b[1] - a[1]) * o.to[0][0] + (b[0] - a[0]) * o.to[0][1]) / l > 0.6, h = l / 2, H: Hole[] = [], after: (() => void)[] = [];
    if (l < 3) { sheet(S, 0, F, o.h, -h, h, wall, B); sheet(S, 0, -1, F, -h, h, foot, o.stone ? CUT : B); return; }
    const cols = first ? o.cols : o.round ?? [{ w: 1, win: [1.5, 1.5, 2] as [number, number, number] }], sum = cols.reduce((s, c) => s + c.w, 0); let z = h;
    for (const c of cols) {
      const w = (l * c.w) / sum, z1 = z, z0 = z - w, m = (z0 + z1) / 2, fl = ys.slice(c.from ?? 0, (c.from ?? 0) + (c.floors ?? 9)); z = z0;
      if (c.gable) after.push(() => pitched(S, [0.06, m], [-2.4, m], w / 2, o.h, o.h + c.gable!, 0x6d6862, M.SHINGLE, { wall: c.color ?? wall, wallCode: B, over: 0.12 }));
      if (c.up) { S.box(-0.14, o.h + c.up / 2, m, 0.3, c.up, c.step ? w * 0.92 : w, c.color ?? wall, B, 'b'); S.box(-0.14, o.h + c.up + 0.05, m, 0.42, 0.1, c.step ? w * 0.94 : w + 0.06, line, CUT); if (c.step) { S.box(-0.14, o.h + c.up + 0.4, m, 0.3, 0.8, w * 0.5, wall, B, 'b'); S.box(-0.14, o.h + c.up + 0.83, m, 0.42, 0.1, w * 0.53, line, CUT); } }
      const before = H.length; if (c.color !== undefined) after.push(() => { // its own brick, round what is open in it
        const mine = H.slice(before).filter((q) => q.z[0] >= z0 - 0.01 && q.z[1] <= z1 + 0.01), rows = [...new Set(mine.map((q) => q.y[0]))].sort((a, b) => a - b); let low = F; const put = (y0: number, y1: number, e0: number, e1: number) => { if (y1 - y0 > 0.02 && e1 - e0 > 0.02) sheet(S, 0.012, y0, y1, e0, e1, c.color!, B); };
        for (const v of rows) { const R = mine.filter((q) => q.y[0] === v).sort((a, b) => a.z[0] - b.z[0]), top = R[0].y[1]; put(low, v, z0, z1); let e = z0; for (const q of R) { put(v, top, e, q.z[0]); e = q.z[1]; } put(v, top, e, z1); low = top; } put(low, o.h, z0, z1);
      });
      if (c.n) {
        const N = typeof c.n === 'number' ? Array<number>(c.n).fill(1) : c.n, pier = c.pier ?? 0.5, free = w - pier * (N.length + 1), sumN = N.reduce((s, v) => s + v, 0), f0 = c.from ?? 0, f1 = Math.min(ys.length, f0 + (c.floors ?? 9)), jump = c.tall ? 2 : 1;
        for (let f = f0; f < f1; f += jump) {
          const y = ys[f], next = f + jump, last = next >= f1, top = Math.min(y + step * jump - 0.5, (ys[next] ?? o.h - 0.35) - 0.45), rise = c.arch && (c.all || last) ? c.arch : 0; let e = z1 - pier;
          N.forEach((v, j) => {
            const u = (free * v) / sumN, l1 = e, l0 = e - u, mid = (l1 + l0) / 2; e = l0 - pier; const lit = lot(seed + y + j) < 0.45, dw = Math.min(u - 0.4, 2.9);
            H.push({ z: [l0, l1], y: [y, top], d: c.niche ? 0.4 : 1.35, inner: shade(wall), ceil: 0x57504a, floor: 0x6f685e, back: (x) => { for (let q = 0; q < jump && ys[f + q] < top - 1; q++) { const t = ys[f + q]; if (c.niche) win(S, x, t + 0.8, mid, Math.min(1.4, u - 0.35), 1.45, { cols: 2, rows: 2, frame, trim: line, lit: lot(seed + t) < 0.5 }); else win(S, x, t + 0.04, mid, dw, Math.min(2.15, top - t - 0.2), { cols: u > 2.4 ? 3 : 2, rows: 1, frame, glass: 0x1d2328, sill: false, lit }); } } });
            after.push(() => {
              if (rise) { const c0 = c.one ? m : mid, half = c.one ? (w - pier * 2) / 2 : u / 2, at = (q: number) => top - rise * ((q - c0) / half) ** 2, n = Math.max(3, Math.round(u / 0.55)); for (let i = 0; i < n; i++) { const a0 = l0 + (u * i) / n, a1 = l0 + (u * (i + 1)) / n; S.quad([0.004, at(a1), a1], [0.004, at(a0), a0], [0.004, top, a0], [0.004, top, a1], wall, B, true); if (!c.one) S.quad([0.03, at(a1), a1], [0.03, at(a0), a0], [0.03, at(a0) + 0.24, a0], [0.03, at(a1) + 0.24, a1], line, CUT, true); } }
              if (!c.niche) for (let q = 0; q < jump; q++) { const t = ys[f + q]; if (t > top - 1) break; if (q) S.box(-0.6, t - 0.12, mid, 1.2, 0.24, u, rail, 0, 'lr'); if (c.board !== undefined) { S.box(-0.08, t + 0.52, mid, 0.14, 1.04, u, c.board, M.BOARDS, 'lr'); } else iron(S, -0.06, l0, l1, t, 1.02, rail, 0.3); }
            });
          });
        }
        if (o.dots) after.push(() => { let e = z1 - pier / 2; for (const v of [...N, 0]) { S.box(0.03, o.h - 0.85, e, 0.08, 0.55, 0.36, line, CUT, 'k'); e -= (free * v) / sumN + pier; } });
        if (c.win && f1 < ys.length) after.push(() => { const [ww, wh, pn] = c.win!; for (const y of ys.slice(f1)) win(S, 0.01, y + 0.35, m, Math.min(ww, w - 0.6), wh, { cols: pn, rows: 1, frame, trim: line, head: 0.2, lit: lot(seed + y) < 0.4 }); });
      } else if (c.bay) bays.push([i, h - z1, w, c]);
      else if (c.win) { const [ww, wh, n] = c.win, m2 = Math.max(1, Math.round(w / 3.6)); after.push(() => { for (const y of fl) for (let j = 0; j < m2; j++) win(S, 0.01, y + Math.max(0.1, 2.35 - wh), z1 - (w * (j + 0.5)) / m2, Math.min(ww, w / m2 - 0.4), wh, { cols: n, rows: 2, frame, trim: line, head: 0.22, lit: lot(seed + y + j) < 0.4 }); }); }
    }
    pierced(S, l, F, o.h, wall, B, H); for (const f of after) f();
    for (const y of ys) ledge(S, y - 0.2, 0, l, 0.22, 0.05, line);
    sheet(S, 0, -1, F, -h, h, foot, o.stone ? CUT : B); if (o.stone) for (let y = 0.55; y < F - 0.3; y += 0.6) sheet(S, 0.008, y, y + 0.035, -h, h, 0x8f8574); S.box(0.1, F - 0.05, 0, 0.2, 0.24, l, line, CUT, 'k');
    if (first && !o.panes?.length) {
      const z = h - (o.door ?? 0.85) * l, y = ys[0] < 2.3 ? ys[0] : 0.36; sheet(S, 0.02, y - 0.1, y + 2.75, z - 0.72, z + 0.72, line, CUT); win(S, 0.04, y, z, 1.05, 2.45, { cols: 1, rows: 2, frame: 0x3a2c24, sill: false, lit: true }); stoop(p, S, z, 1.5, y);
      const m = Math.max(1, Math.round(l / 3.4)); if (F > 2.7) for (let j = 0; j < m; j++) { const e = h - (l * (j + 0.5)) / m; if (Math.abs(e - z) > 1.7) win(S, 0.01, F > 3.8 ? 1.5 : 0.95, e, 1.6, Math.min(2, F - 1.5), { cols: 2, rows: 2, frame, trim: line, head: 0.2, lit: lot(seed + j) < 0.4 }); }
    } else if (first) for (const [j, q] of (o.panes ?? []).entries()) shop(p, S, { goods: true, z: [h - q.b * l, h - q.a * l], name: q.name, bg: q.bg, fg: q.fg, cloth: q.cloth, frame, top: Math.min(4, F - 0.3), seed: seed + j, door: q.door === undefined ? undefined : h - q.door * l });
    else { const m = Math.max(1, Math.round(l / 4.4)); for (let j = 0; j < m; j++) win(S, 0.01, 0.9, h - (l * (j + 0.5)) / m, 1.9, Math.max(1.2, F - 2), { cols: 2, rows: 1, frame, trim: line, lit: lot(seed + j) < 0.5 }); }
  });
  for (const [i, left, w, c] of bays) { const a = o.ring[i], b = o.ring[(i + 1) % o.ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 1 - (left + w - 0.35) / l, u = 1 - (left + 0.35) / l; bay(p, a, b, Math.min(t, u), Math.max(t, u), 0.8, F, o.h - 0.5, c.color ?? wall, (S, e) => { for (const y of ys) if (e > 0.8) win(S, 0, y + 0.55, 0, Math.min(1.9, e - 0.3), 1.75, { cols: e > 1.5 ? 2 : 1, rows: 2, frame, trim: line, head: 0.2, lit: lot(seed + y + e) < 0.4 }); }); }
  if (o.loft) { const q = mine(p, o.loft.ring), T = o.loft.h; walls(p.draw, q, o.h - 1, T, o.side ?? 0x9b8f80, CUT); flat(p.draw, q, T, 0xa9a59b, CUT); each(p, q, (S, l) => { if (l < 3) return; S.box(0.06, T - 0.1, 0, 0.2, 0.22, l + 0.1, line, CUT, 'k'); if (T - o.h > 1.6) { const m = Math.max(1, Math.round(l / 4)); for (let j = 0; j < m; j++) win(S, 0.01, o.h - 0.4, l / 2 - (l * (j + 0.5)) / m, 2, Math.min(2.1, T - o.h - 0.4), { cols: 2, rows: 1, frame, sill: false, lit: lot(seed + j) < 0.3 }); } }); p.frame().block(q, o.h - 1, T); }
  // Up to the sidewalk there is paving before the shops, where the map has a strip of grass.
  if (o.panes?.length) o.ring.forEach((a, i) => { const b = o.ring[(i + 1) % o.ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 3 && (-(b[1] - a[1]) * o.to[0][0] + (b[0] - a[0]) * o.to[0][1]) / l > 0.9) pave(k, p, a, b); });
}
const shade = (c: number) => ((c >> 16) * 0.62 << 16) | (((c >> 8) & 255) * 0.62 << 8) | (c & 255) * 0.62;

/** All of them, each with a place: the houses of the map give way to them. */
export function decks(g: Game): [at: XZ, part: (k: Kit) => void][] {
  return DECKS.map((d) => { const c: XZ = [d.ring.reduce((s, q) => s + q[0], 0) / d.ring.length, d.ring.reduce((s, q) => s + q[1], 0) / d.ring.length]; vacate(g, d.ring, d.at, 2.4); return [c, (k: Kit) => deck(k, d)]; });
}
