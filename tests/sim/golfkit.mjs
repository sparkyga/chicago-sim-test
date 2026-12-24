// What the suites about mini golf share: hands on the keys, somebody who knows the hole, made-up players of different skill.
import { again, ahead, MOST, toWorld } from '../../src/landmarks/lawn/course';
import { ball, hit, play, range } from '../../src/landmarks/lawn/putt';
import { course } from '../../src/landmarks/lawn/greens';
import { Golfer } from '../../src/landmarks/lawn/golfer';
import { card } from '../../src/ui/card';

export function putters(s, HOLES) {
  const { game: g, player: P, world: W, input: I, stage } = s, C = card(g);
  const k = {
    C, peek: () => g.act?.peek?.() ?? null, label: () => g.prompts.current?.label ?? '',
    until: (f, limit = 30) => { let n = 0; while (n / 60 < limit && !f()) { s.frame(); n++; } return n / 60; }, press: (sec) => s.hold('Space', sec),
    /** What a game may not leave behind. */
    traces: () => [g.act && 'a game', ...stage.scene.children.filter((o) => /^lawn-(dots|line|ball)$/.test(o.name) && o.visible).map((o) => o.name), Math.abs(stage.zoom) > 0.3 && 'zoom', P.autoRun && 'auto-walk', C.on && 'a card', document.body.classList.contains('playing') && 'an empty screen'].filter(Boolean).join(),
    inHand: () => !!g.avatar.root.getObjectByName('lawn-putter'),
    /** Walk at a spot. Gives what is left in metres. */
    walk: (x, z, near = 0.4, stop) => { for (let i = 0; i < 3000 && Math.hypot(x - P.x, z - P.z) > near && !stop?.test(k.label()); i++) { s.face(x, z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame(); return Math.hypot(x - P.x, z - P.z); },
    /** Try strokes in the head and take the best one, as somebody who knows the hole. */
    think: (list = HOLES) => {
      const q = k.peek(), h = list.find((e) => e.id === q.hole), { to } = ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), rate = h.id === 3 ? 0.72 + Math.min(1, Math.hypot(...s.conditions.wind) / 14) * 0.65 : 1, now = course.clock[h.id];
      let best = null;
      for (let f = 4; f <= 81; f += 7) for (let i = 0; i < 9; i++) { const dir = d0 + (i / 4 - 1) * 0.16, c = { ...ball(q.x, q.z), y: q.y }; hit(c, dir, f / 81); play(h, c, now + (f / 60 + Golfer.fall(f / 81)) * rate); const v = c.state === 'in' ? f * 0.001 : c.state === 'lost' ? 9 : 1 + ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f]; }
      return { yaw: h.a - best[1] - Math.PI / 2, frames: best[2] };
    },
    still: () => { const q = k.peek(); return !q || (q.phase === 'aim' && q.state === 'rest') || q.phase === 'card'; },
    stroke: (yaw, frames) => { P.yaw = yaw; k.press((frames - 0.5) / 60); s.run(0.4); k.until(k.still, 25); },
    /** Play the hole that is on to its card. Gives the strokes. */
    finish: (list, lost, name) => {
      let late = 0, far = 0;
      for (let n = 0; n < 8 && k.peek() && k.peek().phase !== 'card'; n++) {
        const h = list.find((e) => e.id === k.peek().hole);
        k.until(() => k.peek().phase === 'aim', 3);
        const before = k.until(() => { const q = k.peek(), [x, z] = toWorld(h, q.x, q.z); return Math.hypot(P.x - x, P.z - z) < 0.85; }, 5), y = W.floor(P.x, P.z, P.y + 0.3).y;
        late = Math.max(late, before); far = Math.max(far, Math.abs(P.y - y));
        if (W.collision.blocked(P.x, P.z, P.y + 0.7, P.y + 1.6)) lost.push(`the golfer stands in something on ${name}`);
        const t = k.think(list); k.stroke(t.yaw, t.frames);
      }
      if (k.peek()?.phase !== 'card') lost.push(`${name} does not end`);
      return { late, far, n: k.peek()?.card[k.peek().hole] };
    },
  };
  return k;
}

/** Whole rounds by made-up players, on the rules alone: somebody who has never been there (`good` false), and somebody with practice. `live` are the holes where something moves. */
export function crowds(rnd, live) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd());
  const T = Array.from({ length: 61 }, (_, i) => { let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (range(m) < i * 0.25 + 0.35) lo = m; else hi = m; } return (lo + hi) / 2; }), quick = (d) => { const k = clamp(d / 0.25, 0, 59.9), i = k | 0; return T[i] + (T[i + 1] - T[i]) * (k - i); };
  const go = (h, b, dir, f, tm) => { const c = { ...b }; hit(c, dir, f); play(h, c, tm); return c; }, cost = (h, c) => (c.state === 'in' ? 0 : c.state === 'lost' ? 3 : 1 + Math.min(1.2, ahead(h, c.x, c.z).left * 0.14)), memo = new Map();
  const plan = (h, b, tm) => { const k = `${h.id}:${b.x.toFixed(2)}:${b.z.toFixed(2)}:${live.has(h.id) ? Math.round(tm * 4) : 0}`; if (memo.has(k)) return memo.get(k); const to = ahead(h, b.x, b.z).to, d0 = Math.atan2(to[1] - b.z, to[0] - b.x), dist = Math.hypot(to[0] - b.x, to[1] - b.z), list = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const dir = d0 + (i / 4 - 1) * 0.13, f = clamp(quick(dist) * (0.78 + 0.2 * j), 0.02, 1); list.push([cost(h, go(h, b, dir, f, tm)), dir, f]); } list.sort((x, y) => x[0] - y[0]); let top = null; for (const [, dir, f] of list.slice(0, 5)) { let c = 0; for (const [e, q] of [[0, 0], [0.012, 0.02], [-0.012, -0.02], [0.012, -0.02], [-0.012, 0.02]]) c += cost(h, go(h, b, dir + e, clamp(f + q, 0.02, 1), tm)); if (!top || c < top[0]) top = [c, dir, f]; } memo.set(k, top); return top; };
  const round = (H, good, st) => { let total = 0; for (const h of H) { let b = ball(...h.tee), n = 0, tm = Math.round(rnd() * 40); b.y = h.h(0, 0, 0) ?? 0; for (;;) { if (n === MOST - 1) { n++; break; } const { to, left } = ahead(h, b.x, b.z), dx = to[0] - b.x, dz = to[1] - b.z, dist = Math.hypot(dx, dz), from = [b.x, b.z]; let dir, f; if (good) { const q = plan(h, b, tm); dir = q[1] + gauss() * 0.013; f = clamp(q[2] + gauss() * 0.04, 0.02, 1); } else { dir = Math.atan2(dz, dx) + gauss() * 0.034; f = clamp(quick(left > dist + 0.5 ? Math.min(left, dist + 2.5) : dist) * (1 + gauss() * 0.3) + gauss() * 0.02, 0.03, 1); } hit(b, dir, f); n++; const end = tm + play(h, b, tm); tm = Math.round(end + 4); if (b.state === 'in') break; if (b.state === 'lost') b = ball(...again(h, from, end)); if (!['rest', 'in', 'lost'].includes(b.state)) { st.stuck[h.id] = (st.stuck[h.id] ?? 0) + 1; b.state = 'rest'; b.vx = b.vz = 0; } st.strokes++; } if (n === 1) st.ace[h.id] = (st.ace[h.id] ?? 0) + 1; st.sum[h.id] = (st.sum[h.id] ?? 0) + n; total += n; } return total; };
  return (H, good, N) => { const st = { stuck: {}, sum: {}, ace: {}, strokes: 0 }, l = Array.from({ length: N }, () => round(H, good, st)).sort((a, b) => a - b); return { ...st, l, median: l[N >> 1], mean: l.reduce((a, b) => a + b) / N, say: H.map((h) => `${h.name} ${(st.sum[h.id] / N).toFixed(1)}${st.ace[h.id] ? ` (${Math.round((st.ace[h.id] / N) * 100)} % in one)` : ''}`).join(', ') }; };
}
