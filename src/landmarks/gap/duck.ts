import * as THREE from 'three';
import { audio } from '../../core/audio';
import { solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { spot } from '../exteriors/crossings';
import { MID } from './model';
import type { Span } from './span';

const { sin, cos, max } = Math;
/** The traffic a hundred and forty tons of steel stand up for: one duck, larger than life so that one sees it from the bank. Every time the bridge opens there is one more behind it. */
export class Ducks {
  private all: THREE.Mesh[] = []; private t = -1; private said = 0;
  constructor(private S: Span) {}
  /** Seconds until the last one is through. */
  static long = (n: number) => 18.5 + n * 0.8;
  get on() { return this.t >= 0; }
  /** Where the first one is, or null. */
  get lead() { return this.all[0]?.position ?? null; }
  get time() { return this.t; }
  start(n: number) { this.stop(); for (let i = 0; i < n; i++) { const m = solid(duck(i === 0)); m.scale.setScalar(i ? 0.8 : 1.35); this.all.push(m); this.S.g.stage.scene.add(m); } this.t = 0; this.said = 0; this.update(0); }
  stop() { for (const m of this.all) { m.removeFromParent(); m.geometry.dispose(); } this.all = []; this.t = -1; }
  update(dt: number) {
    if (this.t < 0) return; this.t += dt; const { S } = this, fx = S.g.fx;
    this.all.forEach((m, i) => {
      // From the north, down the middle of the river. Before the open bridge the first one stops, looks, and goes on.
      const u = this.t - i * 0.8, stop = 4.4, way = u * 3.2 - (u > stop ? Math.min(1.9, u - stop) * 2.9 : 0), o = -36 + way, [x, z] = spot(S.way, MID + 0.9 * sin(o * 0.11) + (i % 2 ? 0.3 : -0.2), o), look = i === 0 && u > stop + 0.2 && u < stop + 1.7 ? 0.6 * sin((u - stop - 0.2) * 4.2) : 0;
      m.position.set(x, 0.02 + 0.02 * sin(u * 5 + i), z); m.rotation.set(0.04 * sin(u * 9), S.turn - Math.PI / 2 + look, 0); m.visible = u > 0; if (dt > 0 && u > 0 && Math.random() < 0.25) fx.foam.add(x, 0.03, z, 0.14 * m.scale.x, 1.4, 0.5, 0.4);
    });
    if (this.t > 4.7 + this.said * 1.2 && this.said < 2) { this.said++; const [x, z] = spot(S.way, MID, 0), l = audio.near(x, z, 90); for (const at of [0, 0.22, 0.4]) { audio.tone(330, 0.10 * l, 0.13, 'sawtooth', at, 0.01, 240, [1100, 2.4]); } }
    if (this.t > Ducks.long(this.all.length)) this.stop();
  }
}
/** A mallard, or his wife. Ahead is +x. */
function duck(drake: boolean) {
  const S = new Shape(), body = drake ? 0xc9c4b8 : 0xa8875e, head = drake ? 0x1f6b4a : 0x8d6f4c, dark = drake ? 0x4a3526 : 0x7a5d3e;
  S.ball(0, 0.07, 0, 0.27, 0.115, 0.135, 14, body); S.ball(0.15, 0.09, 0, 0.13, 0.115, 0.115, 12, dark); for (const s of [1, -1]) S.ball(-0.04, 0.115, s * 0.095, 0.2, 0.075, 0.05, 10, drake ? 0x9a938a : 0x8f7350);
  S.tube([[-0.2, 0.12, 0], [-0.31, 0.17, 0], [-0.35, 0.22, 0]], [0.07, 0.035, 0.008], 8, drake ? 0x23272a : dark); S.tube([[0.2, 0.12, 0], [0.225, 0.2, 0], [0.235, 0.27, 0]], [0.06, 0.048, 0.05], 10, head); if (drake) S.tube([[0.214, 0.165, 0], [0.217, 0.182, 0]], [0.06, 0.058], 10, 0xf4f1ea);
  S.ball(0.255, 0.3, 0, 0.075, 0.062, 0.056, 12, head); S.tube([[0.31, 0.293, 0], [0.36, 0.28, 0], [0.4, 0.278, 0]], [[0.022, 0.03], [0.012, 0.03], [0.008, 0.026]], 8, drake ? 0xd9b52c : 0xc9853a); for (const s of [1, -1]) S.ball(0.285, 0.315, s * 0.047, 0.01, 0.012, 0.008, 6, 0x101214);
  return S;
}
void cos; void max;
