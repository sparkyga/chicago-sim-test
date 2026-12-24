import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { folk, People, type Person } from '../../render/people';

/** The sand at North Avenue Beach, a few steps from the water. */
const ROWS: [number, number][] = [[2085, 545], [2140, 598], [2195, 640], [2250, 668], [2310, 680], [2370, 678]];
export const BEACH = { x: 2230, z: 655 };

/** People on the sand who have come to look up. They clap, cheer and point, and turn with the plane. */
export class Crowd {
  readonly people = new People(84, 260, 30);
  private mood = 0; private calm: Person['mode'][] = [];
  private from = { x: 0, z: 0 };
  constructor(private g: Game) {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, W = g.world;
    for (let i = 0; i < 78; i++) {
      const k = rnd() * (ROWS.length - 1.001), a = Math.floor(k), u = k - a, [ax, az] = ROWS[a], [bx, bz] = ROWS[a + 1], back = 3 + rnd() ** 1.6 * 17, x = ax + (bx - ax) * u - back * 0.45, z = az + (bz - az) * u + back;
      if (W.surface(x, z).water || W.collision.blocked(x, z, W.surface(x, z).y + 0.2, W.surface(x, z).y + 1.6)) continue;
      const sits = rnd() < 0.34, mode: Person['mode'] = rnd() < 0.12 ? 'phone' : rnd() < 0.2 ? 'point' : 'stand';
      this.calm.push(sits ? 'crouch' : mode);
      this.people.add({ x, y: W.surface(x, z).y, z, yaw: -0.8 + rnd() * 0.8, mode: this.calm.at(-1)!, folk: folk(rnd), scale: rnd() < 0.14 ? 0.72 : 0.94 + rnd() * 0.12 });
    }
    g.stage.scene.add(this.people.root);
  }
  /** How pleased they are, 0 to 1: it adds up and wears off. */
  cheer(k: number) { this.mood = Math.min(1, this.mood + k); const n = audio.near(BEACH.x, BEACH.z, 520); if (k > 0.25) audio.play('cheer', (0.35 + 0.65 * k) * n); else audio.play('clap', 0.6 * n); }
  aww() { audio.play('aww', 0.8 * audio.near(BEACH.x, BEACH.z, 420)); this.mood *= 0.4; }
  /** `at` is what they look at. */
  update(dt: number, at: { x: number; z: number } | null) {
    this.mood = Math.max(0, this.mood - dt * 0.22);
    if (at) this.from = at;
    const c = this.g.stage.camera.position;
    this.people.root.visible = Math.hypot(c.x - BEACH.x, c.z - BEACH.z) < 700;
    if (!this.people.root.visible) return;
    this.people.all.forEach((p, i) => {
      if (at) { let d = Math.atan2(p.x - this.from.x, p.z - this.from.z) - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 2.4); }
      const k = (i * 0.618) % 1; p.mode = this.mood > 0.12 + k * 0.7 ? (['cheer', 'clap', 'cheer', 'wave', 'clap'] as const)[i % 5] : this.calm[i];
    });
    this.people.update(c);
  }
  dispose() { this.people.root.removeFromParent(); this.people.dispose(); }
}
