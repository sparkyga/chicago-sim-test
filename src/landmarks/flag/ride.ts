import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { sunAt } from '../../core/sun';
import type { Game } from '../../game/game';
import { LAT, LON } from '../../render/atmosphere';
import { U as UNI } from '../../render/materials';
import { ease } from '../shows/kit';
import { STARS, U, V } from './map';

/** Seconds: up, the lamps turn white, the clock of the colors begins, the wind, the line and how long it stays, and down again. */
export const UP = 12, WHITE = 6.6, COLORS = 10, WIND = 20, LINE = 24, STAYS = 4, TOP = 40, DOWN = 6;
/** Metres a second at which the white runs outward. */
const SPREAD = 500;
export const WORDS = ['It was never a flag.', 'It is a map.'] as const;
/** How far one may look about up there. */
const ABOUT = (8 * Math.PI) / 180;
const CALM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Where the white begins: at the four stars, or the five. */
const AT = [4, 5].map((n) => STARS.slice(0, n).map((s) => [s.x, s.z] as const));
const mix = (a: number, b: number, k: number) => a + (b - a) * k, turn = (d: number) => Math.atan2(Math.sin(d), Math.cos(d));

/** Where the lens ends so that river, stars and lake fill the picture: the lake on top, or on a screen held upright at the right, and the row from top to bottom. Middle, height above the lake, angle of view, and the yaw that turns the picture so. */
export function above(aspect: number, stars: number) {
  const a = STARS[stars > 4 ? 4 : 0], d = STARS[3], x = (a.x + d.x) / 2, z = (a.z + d.z) / 2, row = Math.hypot(d.x - a.x, d.z - a.z), tall = aspect < 1, fov = tall ? 60 : 50;
  const high = tall ? Math.max(row + 2300, 4050 / aspect) : Math.max(5220, (row + 2100) / aspect), up = tall ? [-U[0], -U[1]] : V, off = tall ? 0 : 100;
  return { x: x + V[0] * off, z: z + V[1] * off, y: high / 2 / Math.tan((fov * Math.PI) / 360), fov, yaw: Math.atan2(-up[0], -up[1]) };
}

/** What the ride needs from the lamps: the painted flag, and lamps that only shine in it. */
export interface Lights { tex: Uint8Array; more: THREE.Points }

/** Dark enough: the sun is 8 degrees below the horizon. */
export const deep = (g: Game, el = -8) => (sunAt(g.stage.conditions.time, LAT, LON).elevation * 180) / Math.PI < el;

/** Up from a star, 5.6 km, and down again. The figure stays on the roof, only the lens flies. `lights` may come a little later: the map is painted meanwhile. */
export class Ride {
  /** Seconds since it began, and since it goes down. */
  t = 0; back = -1;
  /** 0 on the roof, 1 at the top. */
  s = 0;
  /** 1 when no street can be made out any more: haze, darkness and wide lamps come with it. */
  high = 0;
  /** The line has been read. */
  seen = false;
  private from = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 72 }; private begun = false;
  /** Where the look has strayed to, and where the figure looked. */
  private ox = 0; private oy = 0; private yaw = 0; private pitch = 0; private top = 0;
  private line: HTMLElement | null = null; private over = false; private gusty = false;

  constructor(private g: Game, private star: { x: number; y: number; z: number }, private stars: number, private lights: () => Lights | null, private done: (seen: boolean) => void) {
    const P = g.player;
    this.yaw = P.yaw; this.pitch = P.pitch;
    g.spell.cast({ id: 'flag', weather: 'clear', land: false }, { fade: 3 });
    g.hud.root.classList.add('adrift');
    P.autoRun = false;
    const down = key('KeyE', 'E', 'Down'), pic = key('KeyK', 'K', 'Picture');
    const act = (g.act = {
      title: '', keys: [down], music: 'none' as const,
      update: (dt: number) => {
        P.vx = P.vy = P.vz = 0; P.grounded = true;
        this.ox = Math.max(-1, Math.min(1, this.ox + turn(P.yaw - this.yaw) / ABOUT)); this.oy = Math.max(-1, Math.min(1, this.oy + (P.pitch - this.pitch) / ABOUT)); P.yaw = this.yaw; P.pitch = this.pitch;
        if (this.t > LINE && act.keys.length < 2 && this.back < 0) act.keys = [down, pic];
        if (g.input.hit('KeyE')) { g.input.eat('KeyE'); this.down(); }
        if (act.keys.length > 1 && g.input.hit('KeyK')) { g.input.eat('KeyK'); g.photo(); } // a key that an act lists is its own
        // Somebody has made it day, or a storm: there is nothing left to see.
        if (this.back < 0 && (g.spell.on !== 'flag' || !deep(g, -6))) this.down();
        if (this.step(dt)) { g.act = null; this.end(); }
      },
      view: (_dt: number, cam: THREE.PerspectiveCamera) => { this.view(cam); return Math.hypot(cam.position.x - P.x, cam.position.y - P.y - 1.6, cam.position.z - P.z) < 1.3 ? 'all' as const : true; }, // out of one's own head, not through it
      pose: (dt: number) => { const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, this.yaw + Math.PI / 2, 0); g.avatar.update(dt, 'stand', 0, { look: -0.45 * ease(this.t, 0.3, 2) * (this.back < 0 ? 1 : 0) }); },
      cancel: () => this.end(),
    });
  }

  /** Let it sink, from wherever it is. */
  down() { if (this.back >= 0) return; this.back = 0; this.top = this.s; this.line?.classList.add('out'); }

  private step(dt: number) {
    const { g } = this, L = g.lamps;
    this.t += dt;
    if (this.t >= TOP) this.down();
    if (this.back >= 0) this.back += dt;
    const e = Math.min(1, this.t / UP), long = Math.max(1.5, DOWN * Math.sqrt(Math.max(0.05, this.top)));
    this.s = this.back < 0 ? e * e * (3 - 2 * e) : this.top * (1 - ease(this.back, 0, long));
    // Lamps. On the way down they fade back, long before one could look into a street.
    const l = this.lights(), k = this.back < 0 ? 1 : 1 - ease(this.back, 0.2 * long, 0.62 * long), t = this.t - COLORS;
    if (l && this.t > WHITE && k > 0) {
      const x = this.high;
      L.paint(l.tex, k); L.from(this.t < LINE ? AT[this.stars - 4] : null, (this.t - WHITE) * SPREAD); L.clock(t);
      L.show(0.8 * x, 1.8 * x, 1.2 * x, 60 * ease(this.height, 700, 4200), 0.6 * x * k); // the wide glow last, or the lamps would be balls half way up
      // A wind goes through it, from Irving Park down to Oak Street.
      const w = this.t - WIND, mid = STARS[0].x * U[0] + STARS[0].z * U[1]; L.gust(mid - 3400 + w * 2300, w > 0 && w < 5 ? 1.1 * ease(w, 0, 0.4) : 0, U[0], U[1]);
      if (w > 0.4 && !this.gusty) { this.gusty = true; if (this.back < 0) { audio.hiss(320, 0.7, 0.16, 2.6, 0, 1.1, 'bandpass', 620); audio.hiss(900, 0.6, 0.05, 2.2, 0.5, 1.2, 'bandpass', 500); } }
    } else L.off();
    if (l) l.more.visible = this.high > 0.01 && k > 0;
    // Only wind, and it gets thinner.
    const h = Math.max(1, this.height), thin = Math.min(1, Math.log(h) / 8.6); g.ambience.hush = ease(h, 40, 600);
    audio.loop('wind', 0.30 * Math.sin(Math.PI * Math.min(1, thin * 1.02)) ** 0.8 + 0.035, 0.8 + 0.7 * thin);
    // The line, alone.
    if (this.t >= LINE && this.back < 0 && !this.line) { this.line = document.createElement('div'); this.line.className = 'mapline'; this.line.append(...WORDS.flatMap((w) => { const e = document.createElement('span'); e.textContent = w; return [e, ' ']; })); g.hud.root.append(this.line); this.seen = true; }
    if (this.t >= LINE + STAYS) this.line?.classList.add('out');
    return this.back > long;
  }

  /** Metres above the roof. */
  get height() { return this.s <= 0 ? 0 : 2.6 * (Math.exp(Math.log(this.goal.y / 2.6) * this.s) - 1); }
  private get goal() { const c = this.g.stage.camera; if (c.aspect !== this.was || !this.aim) { this.was = c.aspect; this.aim = above(c.aspect, this.stars); } return this.aim; }
  private aim: ReturnType<typeof above> | null = null; private was = 0;

  private view(cam: THREE.PerspectiveCamera) {
    const { g, star, from: F, s } = this, S = g.stage, fov = g.settings.fov;
    if (!this.begun) { this.begun = true; F.x = cam.position.x; F.y = cam.position.y; F.z = cam.position.z; F.yaw = cam.rotation.y; F.pitch = cam.rotation.x; F.fov = cam.fov; }
    const G = this.goal, h = this.height, over = ease(s, 0.07, 0.25), out = Math.min(1, h / G.y) ** 1.45, x = mix(F.x, star.x, over), z = mix(F.z, star.z, over);
    cam.position.set(mix(x, G.x, out), F.y + h, mix(z, G.z, out));
    const tip = ease(s, 0.0, CALM ? 0.12 : 0.21), spin = CALM ? ease(s, 0, 0.12) : ease(s, 0.06, 0.98);
    cam.rotation.set(mix(F.pitch, -Math.PI / 2, tip), F.yaw + turn(G.yaw - F.yaw) * spin, 0);
    const look = ease(s, 0.8, 1); if (look > 0 && (this.ox || this.oy)) { cam.rotateX(this.oy * ABOUT * look); cam.rotateY(this.ox * ABOUT * look); }
    // The lens, by way of `zoom`, so that photo mode goes on with the same one.
    const wide = (cam.fov * fov) / (fov + S.zoom), want = mix(F.fov, G.fov, ease(s, 0.35, 1)); S.zoom = fov * (want / wide - 1); S.lens();
    this.high = ease(h, 260, 1500);
  }

  /** Before each picture, when the air is known: no clouds in between, haze on whatever is not city, and eyes that have got used to the dark. */
  air() {
    const { stage: S } = this.g, k = this.high, G = this.goal; if (this.over || this.s <= 0.05) return;
    S.air.clouds.mesh.visible = false;
    if (k <= 0) return;
    const f = UNI.uFog.value; f.set(mix(f.x, G.y * 1.055, k), mix(f.y, 1 / 1500, k)); S.air.hemi.intensity *= mix(1, 0.65, k);
  }

  private end() {
    if (this.over) return; this.over = true;
    const { g } = this, P = g.player, l = this.lights();
    g.lamps.off(); if (l) l.more.visible = false;
    g.spell.end('flag', 2.5); g.ambience.hush = 0; g.hud.root.classList.remove('adrift'); this.line?.remove();
    P.yaw = this.yaw; P.pitch = this.pitch; g.stage.zoom = 0; g.stage.lens(); g.rig.cut();
    this.done(this.seen);
  }
}
