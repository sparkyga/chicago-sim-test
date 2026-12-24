import { M } from '../game/art';
import type { Game } from '../game/game';
import { type Quest, QUESTS } from '../game/quests';
import { bottom } from '../anim/wardrobe';
import { U } from '../render/materials';
import { geometry } from '../render/models';
import { C } from '../world/classes';
import type { Post } from '../world/collision';
import { Shape } from '../world/build/shape';
import * as THREE from 'three';
import { HEAPS, SPOT } from './jobs/dibs';
import { Evening, month, warm } from './july/evening';
import { Fireflies, Sparks, Spray } from './july/lights';
import { FAR, ID, MIDDLE, R, SEAT, SPACES } from './july/plan';
import { Footsteps } from './july/prints';
import { Ring, Veil } from './july/ring';
import { chirp } from './july/sounds';
import { type Item, Things } from './july/things';
import { SWEPT } from './lawn/kit';

/** Where nobody shovels: a print lies on top of the snow there. */
const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS]);
const QUEST: Quest = { id: ID, name: 'One car length of July', xp: 300, x: SPOT.x, z: -2706, look: [SPOT.x, -2709], what: 'Something is green under that chair on Newport Avenue. Sit down.' };
const { cos, sin, hypot, PI } = Math;

/** What lies under the chair all year: a square of grass with a dandelion, or, in the warm months, a square of snow. */
function square(winter: boolean) {
  const S = new Shape(), w = 0.75; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (winter) {
    const n = 8, y = (i: number, j: number) => (i % n && j % n ? 0.045 + 0.022 * sin(i * 1.9 + j) * cos(j * 1.3) : 0.004), p = (i: number, j: number) => [(i / n - 0.5) * 2 * w + (i % n ? 0.03 * sin(j * 5) : 0), y(i, j), (j / n - 0.5) * 2 * w];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) S.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), 0xedf2f8, 0, true);
    // The shovel leans on the chair, on the side of the sidewalk.
    S.tube([[-0.44, 0.05, 0.43], [-0.33, 0.62, 0.36], [-0.24, 1.2, 0.29]], [0.014, 0.014, 0.014], 7, 0xb98a55); S.tube([[-0.235, 1.19, 0.35], [-0.24, 1.23, 0.29], [-0.235, 1.19, 0.22]], [0.011, 0.012, 0.011], 6, 0x26282b);
    for (const k of [0, 1, 2, 3]) { const z = 0.26 + k * 0.09, c = (q: number) => 0.03 * ((q - 0.44) / 0.18) ** 2, a = z, b = z + 0.09; S.quad([-0.49 + c(a), 0.02, a], [-0.49 + c(b), 0.02, b], [-0.415 + c(b), 0.33, b], [-0.415 + c(a), 0.33, a], 0x3d6f9f, 0, true); }
  } else {
    S.quad([-w, 0.012, w], [w, 0.012, w], [w, 0.012, -w], [-w, 0.012, -w], 0x4f8a36, M.MOWN, true);
    for (let i = 0; i < 620; i++) { const x = (r() * 2 - 1) * w * 0.985, z = (r() * 2 - 1) * w * 0.985, h = 0.045 + r() * 0.06, a = r() * PI, d = 0.007, l = (r() - 0.5) * 0.05, m = (r() - 0.5) * 0.05; S.tri([x - cos(a) * d, 0.01, z - sin(a) * d], [x + cos(a) * d, 0.01, z + sin(a) * d], [x + l, h, z + m], [0x6fae45, 0x5c9a3a, 0x7fbc50, 0x528f33][i % 4], 0); }
    const X = 0.52, Z = -0.36, H = 0.17; S.tube([[X, 0.01, Z], [X + 0.012, H * 0.55, Z + 0.006], [X, H, Z]], [0.005, 0.004, 0.004], 5, 0x86b45a);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI + k * 0.2, R0 = k ? 0.022 : 0.036, y = H + (k ? 0.012 : 0.004), p = (q: number, da: number, dy: number) => [X + cos(a + da) * q, y + dy, Z + sin(a + da) * q]; S.quad(p(0.002, 0, 0.004), p(R0, 0.17, 0), p(R0 * 1.1, 0, -0.002), p(R0, -0.17, 0), k ? 0xf2c326 : 0xf7d23c, 0, true); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, p = (q: number, da: number, y: number) => [X + cos(a + da) * q, y, Z + sin(a + da) * q]; S.quad(p(0.01, 0, 0.014), p(0.08, 0.22, 0.05), p(0.14, 0, 0.03), p(0.08, -0.22, 0.05), 0x4c8a34, 0, true); }
  }
  const m = new THREE.Mesh(geometry(S.done()), SWEPT); m.receiveShadow = true; m.name = 'july-square'; return m;
}

/** For the suites. */
export const live: { evening: Evening | null; ring: Ring | null; steps: Footsteps | null } = { evening: null, ring: null, steps: null };

/** One sits down in the lawn chair of "Dibs", in the snow, and July goes out from it like a ring. In July it is January. */
export function july(g: Game) {
  const W = g.world, ring = new Ring(g), steps = new Footsteps(g.stage.scene); let evening: Evening | null = null; Object.assign(live, { evening: null, ring, steps });
  // A car whose middle is this close would stand in what saves the space, or in Eddie.
  for (const { x, z } of [SPOT, ...SPACES]) W.clearing([[x - 4.1, z - 1.3], [x + 4.1, z - 1.3], [x + 4.1, z + 1.3], [x - 4.1, z + 1.3]], { trees: false, furniture: false });
  g.news.add({ id: ID, ad: 'PARKING SPACE, one car length. Not for sale. Do not ask what is under it.', head: 'IT WAS WARMER ON NEWPORT. NOBODY WILL SAY WHY.', when: (d) => !!d.quests.dibs });
  bottom({ id: 'julyshorts', name: 'Shorts and snow boots', color: 0x6f7f5a, need: { quest: ID, text: 'One car length of July' } }, { cut: 'short', boots: 0x4a5a4a });

  /** The seven other spaces, each saved by a thing: at the curb while it is winter, on the porch in between. */
  let things: Things | null = null; const curb = SPACES.map(() => false), posts: (Post | null)[] = SPACES.map(() => null), wintry = () => g.truth.snowCover > 0.22 || month(g) >= 12 || month(g) <= 3;
  const spot = (i: number, out: boolean) => {
    const s = SPACES[i], [x, z, a] = out ? [s.x, s.z, s.a] : s.porch; curb[i] = out; const y = W.floor(x, z, W.surface(x, z).y + 1.2).y; things!.put(s.id as Item, x, y, z, a);
    if (posts[i]) W.collision.remove({ prisms: [], segs: [], posts: [posts[i]!] }); posts[i] = { x, z, r: 0.3, y0: y - 0.3, y1: y + 0.8 }; W.collision.add({ prisms: [], segs: [], posts: [posts[i]!] });
  };
  g.sites.add({ id: 'july-spaces', x: SPOT.x, z: SPOT.z, r: 150, build() {
    const y = W.surface(SPOT.x, SPOT.z).y; things = new Things({ x: SPOT.x, y, z: SPOT.z }, SPACES.map((s) => s.id)); things.mesh.name = 'july-spaces'; const w = wintry(); SPACES.forEach((_, i) => spot(i, w)); things.flush(); let look = 0;
    // Powder, fireflies, water and sparks are never seen here: their shaders are ready then when the evening begins.
    const ready = [new Veil(), new Fireflies([[0, 0, 0]]), new Spray(0, 0, 0, 0), new Sparks()], root = new THREE.Group(); root.add(things.mesh, ...ready.map((q) => { q.mesh.visible = false; q.mesh.name = ''; return q.mesh; }));
    return { root, update(dt) {
      if (!things) return;
      if (evening) SPACES.forEach((s, i) => { const out = hypot(s.x - MIDDLE.x, s.z - MIDDLE.z) < ring.r - 0.3 || wintry(); if (out !== curb[i]) spot(i, out); });
      else if ((look -= dt) < 0) { look = 0.8; const w2 = wintry(); if (curb[0] !== w2 || curb[6] !== w2) SPACES.forEach((_, i) => spot(i, w2)); }
      things.flush();
    }, dispose() { posts.forEach((p, i) => { if (p) W.collision.remove({ prisms: [], segs: [], posts: [p] }); posts[i] = null; }); things = null; for (const q of ready) q.dispose(); } };
  } });

  // The square under the chair, and one cricket.
  let bit: THREE.Mesh | null = null, cold = false, due = 1; const drop = () => { if (bit) { bit.removeFromParent(); bit.geometry.dispose(); bit = null; } };
  const end = () => { evening?.dispose(); evening = live.evening = null; };
  const start = () => {
    if (evening) end(); if (!g.claims.take('newport', ID)) return;
    const c = g.store.data.counts, visits = c[ID] ?? 0, winter = warm(g);
    evening = live.evening = new Evening(g, ring, visits, (full) => { if (!full) return; c[ID] = visits + 1; g.store.touch(); g.quests.complete(ID); steps.start(120, winter); });
  };
  const listed = () => QUESTS.includes(QUEST);
  const was = g.avatar.onstep; g.avatar.onstep = (f, k, x, z) => { was?.(f, k, x, z); if (!steps.on || g.act) return; const y = W.floor(x, z, g.player.y + 0.6); steps.step(f, x, y.y + (y.kind === 'ground' ? 0.02 + U.uDeep.value * (SOFT.has(W.surface(x, z).cls) ? 1 : 0.65) : 0), z, g.avatar.root.rotation.y); };
  g.each.push((dt) => {
    // It is in the journal as soon as the chair is back.
    if (g.quests.has('dibs') !== listed()) { if (listed()) QUESTS.splice(QUESTS.indexOf(QUEST), 1); else QUESTS.splice(QUESTS.findIndex((q) => q.id === 'dibs') + 1, 0, QUEST); }
    const P = g.player, d = hypot(P.x - SPOT.x, P.z - SPOT.z); steps.update(dt); evening?.mine.update(dt);
    if (evening) {
      if (d > 140 || !g.settled) { evening.mine.clear(); end(); } else { evening.tick(dt); if (evening.over && !evening.mine.carried) evening = live.evening = null; }
      HEAPS.away = !!evening && !evening.over && ring.r > 3;
    } else HEAPS.away = false;
    const calm = !evening || evening.over, near = d < FAR && g.settled && listed() && W.isReady(SPOT.x, SPOT.z, 8), w = warm(g);
    if (calm) { if (near) { if (ring.r || !g.patch.on) ring.set(R.still, w ? 'winter' : 'summer'); /* unless another show has brought a patch of its own */ } else if (ring.r) ring.drop(); }
    if (near && (!bit || (calm && cold !== w))) { drop(); cold = w; bit = square(w); bit.position.set(MIDDLE.x, W.surface(MIDDLE.x, MIDDLE.z).y + 0.035, MIDDLE.z); bit.rotation.y = -PI / 2 + 0.12; g.stage.scene.add(bit); } else if (!near && calm) drop();
    if (!near || !calm) return;
    if (!w && d < 40 && (due -= dt) < 0) { due = 1.1 + (Math.random() < 0.2 ? 2 : 0); chirp(SPOT.x, SPOT.z, 1.2); }
    // From the street one sits down, from the sidewalk one is up to something.
    if (d < 1.9 && Math.abs(P.y - W.surface(SPOT.x, SPOT.z).y) < 1.5 && P.z > SEAT.z - 0.45 && !g.act && g.garage.walking && !P.swimming && g.input.active && g.claims.free('newport', ID)) g.prompts.offer({ label: 'Sit down', dist: d * 0.5, act: start });
  });
}
