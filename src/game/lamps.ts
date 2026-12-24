import * as THREE from 'three';
import { LIGHTS as L } from '../render/patch';
import { U } from '../render/materials';

/** Points of the picture that `paint` takes, along each side: 8 m each, over the whole map. */
export const POINTS = 832;

/** Share of windows with a light behind the ring. Close by 1 is every one of them; houses far away draw fewer and larger lights, which need more to look the same. */
const WOKEN = 1.9;

/** What a show does to street lamps and windows. Nothing of it changes the day, and a teleport takes all of it away. */
export class Lamps {
  private tex: Uint8Array | null = null;
  /** Speed of the ring in metres a second, and the seconds in which the houses fall asleep again, with those that have passed. */
  private speed = 0; private sleepy: [number, number] | null = null;

  /** Another colour for street lamps, their heads and their light: a byte for each of 832 by 832 points, row by row from the northwest, 0 as always, 1 white, 2 light blue, 3 red.
   *  Four bytes for each point are the shares of white, light blue and red, for soft edges, and when blue and red come: see `clock`.
   *  `k` says how much of it shows. The same picture may come every frame with another `k`; a changed one has to be a new array. Null takes it away. */
  paint(tex: Uint8Array | null, k = 1) {
    if (tex && tex !== this.tex) {
      const all = POINTS * POINTS; if (tex.length !== all && tex.length !== all * 4) throw new Error(`a picture for the lamps has ${POINTS} by ${POINTS} points`);
      let d = tex; if (tex.length === all) { d = new Uint8Array(all * 4); for (let i = 0; i < all; i++) { const c = tex[i]; if (c > 0 && c < 4) d[i * 4 + c - 1] = 255; } }
      L.uPaint.value?.dispose();
      const t = (L.uPaint.value = new THREE.DataTexture(d, POINTS, POINTS)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
      this.tex = tex;
    }
    if (!tex) { L.uPaint.value?.dispose(); L.uPaint.value = this.tex = null; }
    L.uPaintE.value.x = tex ? Math.min(1, Math.max(0, k)) : 0; this.touch();
  }
  /** The colour only shows within `reach` metres of one of up to five points, x and z. Null: everywhere. */
  from(points: readonly (readonly [number, number])[] | null, reach = 0) {
    const E = L.uPaintE.value; E.z = points ? Math.min(5, points.length) : 0; E.y = Math.max(0.01, reach);
    points?.slice(0, 5).forEach(([x, z], i) => L.uPaintP.value[i].set(x, z));
  }

  /** For whoever looks from high above: how much brighter painted lamps are, white, light blue and red, how many metres wider their points of light, and how much darker (0 to 1) all the others. */
  show(white: number, blue: number, red: number, wide: number, rest: number) { L.uPaintS.value.set(white, blue, red, wide); L.uPaintE.value.w = Math.min(1, Math.max(0, rest)); }

  /** The colors come one after another: at so many seconds each point has its own as soon as its fourth byte, 25 to the second, has passed; until then it is white. Null: all of them are there. */
  clock(t: number | null) { L.uPaintT.value.x = t === null ? -1 : Math.max(0, t); }
  /** Painted lamps swell and sink in a gust that has come `at` metres along the direction x, z. Strength 0: none. */
  gust(at: number, k: number, x = 0, z = 1) { L.uPaintT.value.y = at; L.uPaintT.value.z = Math.max(0, k); L.uPaintU.value.set(x, z); }

  /** From here a ring runs outward at so many metres a second. Behind it there is a light in every window. */
  wake(x: number, z: number, speed = 90) { L.uWake.value.set(x, z, 0.01, WOKEN); this.speed = speed; this.sleepy = null; this.touch(); }
  /** The lights go out again one by one within so many seconds, each when it likes, until as many are left as the hour wants. */
  sleep(seconds = 12) { if (L.uWake.value.w > 0) this.sleepy = [seconds, 0]; }
  /** How far the ring has come, in metres; 0 without one. */
  get ring() { return L.uWake.value.w > 0 ? L.uWake.value.z : 0; }

  /** Lamps and windows within `r` metres are dimmed by `k`: 1 for a night with stars. 0 brings them back. */
  dark(x: number, z: number, r: number, k = 1) { L.uDark.value.set(x, z, Math.max(0.01, r), Math.min(1, Math.max(0, k))); this.touch(); }

  /** Everything as always. */
  off() { this.paint(null); this.from(null); this.show(0, 0, 0, 0, 0); this.clock(null); this.gust(0, 0); L.uWake.value.set(0, 0, 0, 0); this.speed = 0; this.sleepy = null; this.dark(0, 0, 0, 0); }

  update(dt: number) {
    const W = L.uWake.value;
    if (!(W.w > 0)) return;
    W.z = Math.min(40000, W.z + this.speed * dt);
    if (!this.sleepy) return;
    const s = this.sleepy, k = Math.min(1, (s[1] += dt) / Math.max(0.01, s[0]));
    // A window has a light while its dice show less than the share: at the share of the hour nothing is left to go out.
    W.w = k >= 1 ? 0 : k < 0.2 ? WOKEN + (1 - WOKEN) * k * 5 : 1 + (U.uLitP.value - 1) * (k - 0.2) * 1.25;
    if (k >= 1) { this.sleepy = null; this.speed = 0; W.z = 0; this.touch(); }
  }
  private touch() { L.uTouched.value = L.uPaintE.value.x > 0 || L.uWake.value.w > 0 || L.uDark.value.w > 0 ? 1 : 0; }
}
