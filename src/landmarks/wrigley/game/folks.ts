import { audio } from '../../../core/audio';
import { M } from '../../../game/art';
import { Builder } from '../../../game/builder';
import type { Game } from '../../../game/game';
import type { Built } from '../../../game/sites';
import { WEAR, type People, type Person } from '../../../render/people';
import { counters } from '../concourse';
import { concourseY } from '../ground';
import { AIM, S_SHOPS, at, out, yawIn } from '../plan';
import { KEEPER } from './loft';

/** An usher inside the main gate, a scorekeeper in the scoreboard, and someone who sells hot dogs behind home plate. */
export function locals(g: Game) {
  const [ux, uz] = at(25.72, 24.2), [nx, nz] = out(25.72);
  g.locals.add(
    {
      id: 'usher', name: 'Dolores', job: 'usher', x: ux, z: uz, y: concourseY(25.72, 24.2), yaw: Math.atan2(-nx, -nz), does: 'welcome', scale: 0.96, when: () => g.sites.live.has('wrigley:concessions'),
      folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x5d6f8c, low: 0x3d434b, accent: 0x3b5078, wear: WEAR.vest | WEAR.cap | WEAR.longHair },
      lines: [
        'Gates are open, everybody comes in. Straight ahead, up the stairs, and stop for a second at the top. People do.',
        'The ivy went up in 1937. Bittersweet first, so that something was green, and the real thing under it.',
        'Seven gates: this one, Clark Street, Gallagher Way, left field, right field, the bleachers, and the drive on Sheffield. You can walk out of all of them.',
        'The lights came on in August 1988, after forty years of arguing. It rained, and they had to do it again the next night.',
        'You may go down on the grass. Take the gap beside a dugout. If somebody asks, I was looking the other way.',
        'A ball that drops into the basket on the wall is a home run. Only here. Do not ask me who won that argument.',
      ],
    },
    {
      id: 'scorekeeper', name: 'Emmett', job: 'scorekeeper', x: KEEPER.x, z: KEEPER.z, y: KEEPER.y, yaw: KEEPER.yaw, does: 'plates', scale: 1, when: () => g.sites.live.has('wrigley:loft'),
      folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x7c7358, low: 0x4a4f55, accent: 0x5a4a38, wear: WEAR.vest },
      lines: [
        'Mind your head. Everything in here has been turned by hand since 1937.',
        'No motors, no buttons. Somebody calls out a score, I find the plate, I hang the plate.',
        (h) => { const [x, z] = h.stage.conditions.wind, v = Math.hypot(x, z), o = x * Math.sin(AIM) - z * Math.cos(AIM); return `Look at the flags before you bat. ${v < 1.3 ? 'Today they just hang there.' : o > v * 0.45 ? 'Today they point at the lake, and so should you.' : o < -v * 0.45 ? 'Today the wind comes in off the lake. Pitchers send it flowers.' : 'Today it blows across, which helps nobody.'}`; },
        (h) => (h.quests.has('zero') ? 'You stayed for the tenth. Most people leave after nine.' : 'In winter I do other work. There is a chair.'),
        'After a home game the flag goes up. White with a W, you can smile on the train. Blue with an L, you look at your shoes.',
        'There is a small door in the wall on Sheffield Avenue. Three locks, and nobody has the keys. I have only ever heard something chewing.',
        'Go and take ten pitches. I will hang your numbers up here, zeros too.',
      ],
    },
  );
}

/** What one can order, and what one gets to hear, the first time and after that. */
const MENU: { name: string; first: string; again: string[] }[] = [
  { name: 'Hot dog', first: 'One hot dog, mustard. I heard you think about ketchup. We will leave it at that.', again: ['Another one. The first aid room is by section 109, no reason.', 'Same again. I respect that.'] },
  { name: 'Peanuts', first: 'Peanuts. Shells go on the floor. It is the one place in town where that counts as manners.', again: ['Roasted this morning. Some morning.', 'You are keeping the pigeons in business.'] },
];

/** The counter behind home plate. The one behind it is a plain figure like the others in the seats. */
export class Counter {
  private seller: Person | null = null;
  private busy = 0; private n = 0;
  private place = (() => { const c = counters().filter((q) => q.name === 'HOT DOGS').sort((a, b) => Math.abs(a.bay - 28) - Math.abs(b.bay - 28))[0], k = c.bay + 0.5, [x, z] = at(k, S_SHOPS + 0.72), [nx, nz] = out(k); return { x: c.x, y: c.y, z: c.z, bx: x - nz * 0.62, bz: z + nx * 0.62, yaw: yawIn(k) }; })(); // beside the till, not behind it
  constructor(private g: Game, private people: People, private give: (what: number) => void) {}
  get at() { return this.place; }
  open() { const p = this.place; this.seller ??= this.people.add({ x: p.bx, y: p.y, z: p.bz, yaw: p.yaw, mode: 'work', scale: 1, phase: 0.7, folk: { skin: 0x9a6038, hair: 0x2c1f18, top: 0xb9b2a3, low: 0x3b4450, accent: 0x8f3a30, wear: WEAR.apron | WEAR.cap } }); }
  shut() { if (this.seller) this.people.remove(this.seller); this.seller = null; }

  update(dt: number) {
    const { g } = this, P = g.player, c = this.place, d = Math.hypot(P.x - c.x, P.z - c.z);
    if ((this.busy -= dt) < 0 && this.seller) this.seller.mode = 'work';
    if (d > 1.9 || Math.abs(P.y - c.y) > 1 || g.act || !g.garage.walking || !g.question.root.hidden) return;
    g.prompts.offer({ label: 'Order something', dist: d + 0.3, act: () => void this.serve() });
  }
  private async serve() {
    const { g } = this, i = await g.ask('Behind the counter', 'What will it be?', MENU.map((m) => m.name), 'Just looking');
    if (i === null) return;
    const m = MENU[i], k = `ballpark:${m.name}`, S = g.store.data, first = !S.counts[k];
    S.counts[k] = (S.counts[k] ?? 0) + 1; g.store.touch();
    if (this.seller) { this.seller.mode = 'carry'; this.busy = 1.6; }
    audio.play('ching', 0.7);
    g.hud.line('Behind the counter', first ? m.first : m.again[this.n++ % m.again.length], 5);
    if (!S.counts['ballpark:fed']) { S.counts['ballpark:fed'] = 1; g.progress.gain(10, 'Ballpark lunch'); }
    this.give(i);
  }
}

/** What lies on that counter: sausages on a roller in front of the seller, and paper bags of peanuts. */
export function goods({ x, y, z, yaw }: Counter['at']): Built {
  const B = new Builder(x, y, z, yaw - Math.PI / 2), D = B.draw, top = 1.105, steel = 0xb4babb; // +x is over the counter, +z to the right of whoever orders
  // The red box in the middle is the till: it gets a display.
  D.box(0.73, top + 0.39, 0, 0.03, 0.07, 0.03, 0x2b2f2d); D.box(0.73, top + 0.47, 0, 0.05, 0.11, 0.24, 0x2b2f2d); D.box(0.703, top + 0.47, 0, 0.006, 0.055, 0.17, 0xa9d8a0, M.LIT);
  D.box(0.95, top + 0.03, 0.72, 0.36, 0.06, 0.56, steel, M.GLOSS, 'b');
  for (let i = 0; i < 7; i++) D.cylZ(0.82 + i * 0.043, top + 0.068, 0.72, 0.012, 0.5, 8, 0x8b9293, M.GLOSS);
  for (let i = 0; i < 6; i++) for (const o of [-0.12, 0.12]) if (i !== 1 || o > 0) D.tube([[0.8415 + i * 0.043, top + 0.09, 0.72 + o - 0.085], [0.8415 + i * 0.043, top + 0.092, 0.72 + o - 0.07], [0.8415 + i * 0.043, top + 0.092, 0.72 + o + 0.07], [0.8415 + i * 0.043, top + 0.09, 0.72 + o + 0.085]], [0.006, 0.0155, 0.0155, 0.006], 8, i % 2 ? 0xa23c1f : 0xb0492a, M.GLOSS);
  for (let i = 0; i < 7; i++) {
    const u = 0.86 + (i % 2) * 0.13, w = -0.42 - Math.floor(i / 2) * 0.125 - (i % 2) * 0.03, h = 0.15 + 0.012 * ((i * 5) % 3);
    D.box(u, top + h / 2, w, 0.075, h, 0.095, 0xf3ecdc, 0, 'b'); for (const o of [-0.026, 0.026]) D.box(u, top + h / 2, w + o, 0.077, h, 0.016, 0xb8332b, 0, 'tb');
    for (let q = 0; q < 4; q++) D.ball(u + ((q % 2) - 0.5) * 0.034, top + h + 0.004, w + (Math.floor(q / 2) - 0.5) * 0.042, 0.021, 0.013, 0.015, 6, 0xc79a5e);
  }
  const b = B.built();
  return { ...b, update: (_, d) => { b.root!.visible = d < 34; } }; // nobody sees it from the field
}
