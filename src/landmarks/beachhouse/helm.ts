import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, PROP } from '../../game/art';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import type { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { E, type P3, rod, VIEW } from '../shows/kit';
import { FUNNELS, TOP } from './plan';
import { HELM } from './topside';

const TAU = 6.283185;

/** The wheel, turning around local x. */
export function wheel() {
  const S = new Shape(), at = (a: number, r: number): P3 => [0, Math.cos(a) * r, Math.sin(a) * r], WOOD = 0x8a5a30;
  S.tube(Array.from({ length: 33 }, (_, i) => at((i / 32) * TAU, 0.42)), Array(33).fill([0.03, 0.036]), 7, WOOD, 0, false);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; S.tube([at(a, 0.07), at(a, 0.2), at(a, 0.4)], [0.022, 0.017, 0.02], 6, WOOD); S.tube([at(a, 0.45), at(a, 0.5), at(a, 0.58), at(a, 0.62)], [0.014, 0.024, 0.026, 0.012], 7, i ? 0xa06c3c : 0xc02c22); } // the king spoke is red
  S.tube([[-0.05, 0, 0], [0.05, 0, 0]], [0.09, 0.09], 14, 0xd8b24a, M.GLOSS); S.tube([[-0.075, 0, 0], [-0.05, 0, 0]], [0.035, 0.06], 12, 0xd8b24a, M.GLOSS);
  const m = new THREE.Mesh(geometry(S.done()), PROP);
  m.position.set(HELM.x, HELM.y + HELM.hub, 0);
  m.castShadow = true;
  return m;
}
/** Post the wheel turns on. */
export function pedestal(B: Builder) { const D = B.draw; D.tube([[HELM.x + 0.17, HELM.y, 0], [HELM.x + 0.17, HELM.y + 0.5, 0], [HELM.x + 0.17, HELM.y + 1.2, 0], [HELM.x + 0.17, HELM.y + 1.3, 0]], [0.16, 0.11, 0.13, 0.06], 12, 0xd8b24a, M.GLOSS); rod(D, [[HELM.x, HELM.y + HELM.hub, 0], [HELM.x + 0.2, HELM.y + HELM.hub, 0]], 0.03, 0x8b9195); B.post(HELM.x + 0.1, 0, 0.24, HELM.y, HELM.y + 1.6); }

const SAID = ['Nobody moved. The beach house least of all.', 'A gull answered.', 'Somewhere a kayaker turned around.', 'That one was for the parking lot.'];

/** The player at the wheel. It turns as far as anyone likes. The ship does not. */
export class Helm {
  angle = 0;
  private speed = 0;
  private wait = 0;
  private click = 0;
  private toots = 0;
  constructor(private g: Game, private B: Builder) {}

  /** Runs whether or not somebody is steering, so the wheel spins out. */
  update(dt: number, m: THREE.Object3D | null) {
    this.wait = Math.max(0, this.wait - dt);
    const steering = this.g.act?.title === 'The bridge';
    if (!steering) this.speed *= Math.exp(-1.6 * dt);
    this.angle += this.speed * dt;
    if (m) m.rotation.x = this.angle;
    const k = Math.floor((this.angle / TAU) * 8);
    if (k !== this.click) { this.click = k; if (dt > 0) { const [x, , z] = this.B.world(HELM.x, HELM.y, 0); audio.hiss(1500, 3, 0.05 * audio.near(x, z, 14), 0.03); } }
  }

  private horn() {
    const { g, B } = this;
    if (this.wait > 0) return;
    this.wait = 1.5;
    const [x, , z] = B.world(FUNNELS[0], TOP, 0);
    audio.play('boat-horn', 1.25 * Math.max(0.4, audio.near(x, z, 160)));
    for (const f of FUNNELS) { const [a, b, c] = B.world(f, TOP + 0.2, 0); g.fx.burst(a, b, c, 9, 0.9, { color: 0xf7f7f4, size: 0.9, life: 2.2, alpha: 0.5, grow: 1.1, fall: -0.6, up: 2.6 }); }
    const S = g.store.data.counts;
    if (!S['beach:horn']) { S['beach:horn'] = 1; g.store.touch(); g.progress.gain(10, 'Sounded the horn'); }
    g.hud.say(SAID[this.toots++ % SAID.length], 3);
  }

  take() {
    const { g, B } = this, P = g.player, [x, , z] = B.world(HELM.x - 0.78, 0, 0), y = B.y + HELM.y, yaw = B.yaw(1, 0);
    P.x = x; P.y = y; P.z = z; P.yaw = yaw; P.pitch = -0.04; P.vx = P.vy = P.vz = 0; P.autoRun = false;
    g.rig.cut();
    let hold = 0;
    g.act = {
      title: 'The bridge', note: 'Heading 306. It has not changed since 1999.',
      keys: [key('KeyA', 'A', 'Port'), key('KeyD', 'D', 'Starboard'), key('KeyH', 'H', 'Horn'), E('Let go'), VIEW],
      update: (dt) => {
        P.x = x; P.y = y; P.z = z; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = y + 1.66;
        const r = g.input.move()[1] + (g.input.held('ArrowRight') ? 1 : 0) - (g.input.held('ArrowLeft') ? 1 : 0), want = Math.max(-1, Math.min(1, r)) * 3.4;
        this.speed += (want - this.speed) * (1 - Math.exp(-(r ? 5 : 1.4) * dt));
        hold += (Math.max(-1, Math.min(1, r)) - hold) * (1 - Math.exp(-5 * dt));
        if (g.input.hit('KeyH')) { g.input.eat('KeyH'); this.horn(); }
        if (g.input.hit('KeyE')) { g.input.eat('KeyE'); g.act = null; g.rig.cut(); }
      },
      pose: (dt) => {
        const R = g.avatar.root, a = Math.sin(this.angle * 2) * 0.22;
        R.visible = true;
        R.position.set(x, y, z); R.rotation.set(0, yaw + Math.PI / 2, 0);
        const hand = (s: number): [number, number, number] => { const q = s * 0.95 + a + hold * 0.35; return [0.72, HELM.hub + Math.cos(q) * 0.42, Math.sin(q) * 0.42]; };
        const rim = (s: number): [number, number, number] => { const q = s * 0.95 + a + hold * 0.35; return [0, s * Math.sin(q), -s * Math.cos(q)]; };
        const p: Pose = { bar: [rim(1), rim(-1)], hip: [0.12, HIP - 0.02, hold * 0.05], lean: 0.12, twist: -hold * 0.15, look: 0.05, hands: [hand(1), hand(-1)], feet: [[0.05, ANKLE, 0.17], [-0.05, ANKLE, -0.17]], toe: [0, 0], bend: [[-0.4, -1, 0.6], [-0.4, -1, -0.6]] };
        g.avatar.update(dt, 'ride', 0, { pose: p });
      },
    };
  }

  /** Offer the wheel to somebody who stands behind it. */
  offer() {
    const { g, B } = this, P = g.player, [x, y, z] = B.local(P.x, P.y, P.z), d = Math.hypot(x - HELM.x + 0.7, z);
    if (d < 1.5 && Math.abs(y - HELM.y) < 0.6 && !g.act && g.garage.walking) g.prompts.offer({ label: 'Take the wheel', dist: d * 0.8, act: () => this.take() });
  }
}
