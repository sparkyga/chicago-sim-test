import * as THREE from 'three';
import { audio } from '../core/audio';
import { day } from '../core/days';
import { key } from '../core/input';
import type { Act, Game } from '../game/game';
import { stand, type Pose } from '../anim/solve';
import { solid } from '../game/art';
import { save } from './booth/save';
import { BOXES, spread, tin, ART, Window, type Box } from './echo/box';
import { draw } from './echo/draw';
import type { Page } from './echo/edition';
import { picture, seen, today, watch } from './echo/paper';
import { round } from './echo/round';
import { Sheet } from './echo/sheet';
import { ease } from './shows/kit';

/** The North Side Echo: a paper about what the player did, in sixteen coin boxes, and a round to deliver it by bike in Old Town. */

const { sin, cos, hypot, min, max, PI } = Math;
const READER = 0.86, OPEN = 0.95, SHUT = 0.45;

export function echo(g: Game) {
  const W = g.world;
  let glass: Window | null = null, shape: THREE.Mesh | null = null, sheet: Sheet | null = null, shown = '', boxes = 0;
  /** The window of all boxes shows today's headline. Drawn when somebody comes near, and again when there is news. */
  const glaze = (b: Box) => { const w = (glass ??= new Window()), p = today(g, b), k = `${day()}|${p.main.key}`; if (k === shown) return; shown = k; w.paint(draw(p, 'window', ART.w, 1, ART.page)); };

  for (const b of BOXES) {
    const nx = cos(b.a), nz = -sin(b.a), fx = b.x + nx * READER, fz = b.z + nz * READER, ring = (r: number): [number, number][] => [[b.x - r, b.z - r], [b.x + r, b.z - r], [b.x + r, b.z + r], [b.x - r, b.z + r]];
    W.clearing(ring(0.7), { trees: false, cars: false }); W.clearing(ring(2.3), { furniture: false, cars: false });
    g.sites.add({ id: `echo:${b.name}`, x: b.x, z: b.z, r: 130, build() {
      const root = new THREE.Group(), y = W.surface(b.x, b.z).y, w = (glass ??= new Window());
      if (!shape) { shape = solid(tin()); shape.geometry.userData.shared = true; w.faces.userData.shared = true; w.map.userData.shared = true; }
      const body = new THREE.Mesh(shape.geometry, shape.material), art = new THREE.Mesh(w.faces, w.material); body.castShadow = body.receiveShadow = art.receiveShadow = true;
      root.add(body, art); root.position.set(b.x, y - 0.01, b.z); root.rotation.y = b.a;
      let look = 0; boxes++;
      return { root, dispose() { if (--boxes) return; shape!.geometry.dispose(); w.faces.dispose(); w.map.dispose(); }, /* the last one around: the graphics card may forget them until the next */ solids: { posts: [{ x: b.x, z: b.z, r: 0.27, y0: y - 0.2, y1: y + 1.3 }] }, update(dt, dist) {
        if (dist > 20) { look = 0; return; }
        if ((look -= dt) <= 0) { look = 1; glaze(b); }
        const P = g.player, d = hypot(P.x - fx, P.z - fz);
        if (d < 1.35 && Math.abs(P.y - y) < 1 && !g.act && g.garage.walking && !P.swimming) g.prompts.offer({ label: 'Take a paper', dist: d, act: () => read(b) });
      } };
    } });
  }

  /** Take one, open it, read. */
  function read(b: Box) {
    const P = g.player, page: Page = today(g, b), s = (sheet ??= new Sheet(g)), paper = spread(glass ??= new Window()), fwd = [-cos(b.a), sin(b.a)], yaw = Math.atan2(-fwd[0], -fwd[1]), to = [b.x - fwd[0] * READER, b.z - fwd[1] * READER], from = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch }, turn = Math.atan2(sin(yaw - P.yaw), cos(yaw - P.yaw));
    let t = 0, out = -1, sound = 0;
    glaze(b); paper.visible = false; g.stage.scene.add(paper);
    const away = () => { s.close(true); paper.removeFromParent(); paper.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); };
    const act: Act = {
      title: g.hud.touch ? undefined : 'The North Side Echo', why: 'You are reading', easy: true, keys: [key('KeyE', 'E', 'Close'), key('KeyK', 'K', 'Keep')],
      update(dt) {
        t += dt; P.vx = P.vy = P.vz = 0;
        const k = ease(t, 0, 0.35), I = g.input;
        P.x = from.x + (to[0] - from.x) * k; P.z = from.z + (to[1] - from.z) * k; P.y = W.floor(P.x, P.z, P.y + 0.5).y; P.grounded = true; P.yaw = from.yaw + turn * k; P.pitch = from.pitch * (1 - k) - 0.12 * k; P.eyeY = P.y + 1.66;
        if (sound === 0 && t > 0.12) { sound = 1; audio.tone(1850, 0.05, 0.16, 'triangle'); audio.tone(2600, 0.03, 0.2, 'sine', 0.05); audio.play('door', 0.3); }
        if (sound === 1 && t > 0.5) { sound = 2; rustle(); }
        if (out < 0 && t > OPEN && !s.on) { s.open(page); seen(g, page); }
        const by = (I.held('KeyS', 'ArrowDown') ? 1 : 0) - (I.held('KeyW', 'ArrowUp') ? 1 : 0) - (I.stick[1] || 0);
        s.update(dt, by);
        if (out < 0 && I.hit('KeyK')) { I.eat('KeyK'); void save(g, picture(page), 'north-side-echo', 'Paper kept'); }
        if (out < 0 && (I.hit('KeyE') || I.hit('Escape'))) { I.eat('KeyE'); out = 0; s.close(); rustle(0.7); }
        if (out >= 0 && (out += dt) > SHUT) { g.act = null; away(); }
      },
      view(dt, cam) {
        if (g.first) return false;
        // Round to the front for a moment, where one sees a paper with legs.
        const k = ease(t, 0.15, 0.75) * (out < 0 ? 1 : 1 - ease(out, 0.05, SHUT)); if (k <= 0) return false;
        void dt; const a = yaw + 0.42, x = P.x - sin(a) * 2.5, z = P.z - cos(a) * 2.5, y = P.y + 1.62;
        cam.position.set(x, max(y, W.surface(x, z).y + 0.6), z); cam.lookAt(P.x, P.y + 1.28, P.z); return true;
      },
      pose(dt) {
        const A = g.avatar, R = A.root, k = ease(t, 0.42, 0.9) * (out < 0 ? 1 : 1 - ease(out, 0, SHUT)), reach = ease(t, 0.1, 0.32) * (1 - ease(t, 0.38, 0.6)), p: Pose = stand(), w = 0.12 + 0.2 * k, y = 1.0 + 0.43 * k + 0.004 * sin(t * 1.7);
        R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw + PI / 2, 0);
        const hold = ease(t, 0.3, 0.5) * (out < 0 ? 1 : 1 - ease(out, 0.25, SHUT)), mix = (a: number[], q: number[], v: number) => a.map((e, i) => e + (q[i] - e) * v) as [number, number, number];
        const right = mix(p.hands[0], [0.42, y - 0.06, w], hold), left = mix(p.hands[1], [0.42, y - 0.06, -w], hold);
        p.hands = [mix(right, [0.6, 0.98, 0.1], reach), left]; p.lean = 0.12 * reach; p.look = 0.14 * k; p.grip = [0.25 + 0.6 * hold, 0.25 + 0.6 * hold]; p.palm = [hold > 0.5 ? [0, 0, -1] : null, hold > 0.5 ? [0, 0, 1] : null];
        A.update(dt, 'ride', 0, { pose: p });
        paper.visible = hold > 0.4;
        const s0 = max(0.25, k); paper.position.set(P.x - sin(P.yaw) * 0.46, P.y + y + 0.05, P.z - cos(P.yaw) * 0.46); paper.rotation.set(0, P.yaw + PI / 2, 0, 'YXZ'); paper.rotateZ(-0.12); paper.scale.set(1 + (1 - k) * 2.2, min(1, 0.55 + 0.45 * k), s0);
      },
      cancel: away,
    };
    g.act = act;
  }

  g.each.push(watch(g));
  round(g);
}

/** Newsprint. */
export function rustle(k = 1) { for (let i = 0; i < 5; i++) audio.hiss(2600 + Math.random() * 2600, 0.8, (0.05 + Math.random() * 0.06) * k, 0.05 + Math.random() * 0.06, i * 0.07 + Math.random() * 0.03, 0.012); }
