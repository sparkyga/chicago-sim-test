import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Pack } from './lion';
import { BEAT, LAST, STRAYS } from './plan';
import { ork } from './voice';

const { sin, cos, PI, hypot, min, max } = Math;
/** Along the lake between these two one hears it, from the shore. */
const SHORE = { z0: -720, z1: 1000, far: 1250 }, EVERY = 17;

/** The one that got to the lake. A green bell buoy, 650 m out, and somebody on it who never learned that there are seventeen others. */
export class Buoy {
  private next = 6; private t: number | null = null; private i = 0; private met = false; private pack: Pack | null = null; private top: THREE.Group | null = null; private lamp: THREE.Mesh | null = null; private glow: THREE.Sprite | null = null; private bell = 3;
  constructor(readonly g: Game, private open: () => boolean, private done: () => void) {
    g.sites.add({ id: 'eighteen', x: LAST.at[0], z: LAST.at[1], r: 1150, build: () => this.build() });
    this.shine(); g.each.push((dt) => this.frame(dt));
  }
  /** The light carries farther than the detail of the lake is loaded, on a phone above all. It stays in the picture by itself. */
  private shine() {
    const e = document.createElement('canvas'); e.width = e.height = 64; const c = e.getContext('2d'); if (c) { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(180,255,210,1)'); q.addColorStop(0.25, 'rgba(60,235,140,.55)'); q.addColorStop(1, 'rgba(20,200,110,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); } const map = new THREE.CanvasTexture(e); this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); this.glow.position.set(LAST.at[0], 3.84, LAST.at[1]); this.glow.visible = false; this.glow.name = 'seventeen-light'; this.g.stage.scene.add(this.glow);
  }
  get near() { const P = this.g.player; return hypot(P.x - LAST.at[0], P.z - LAST.at[1]); }

  private build(): Built {
    const root = new THREE.Group(), top = (this.top = new THREE.Group()), S = new Shape(), W = new Shape(), green = 0x1f7a4a, dark = 0x17583a, [x, z] = LAST.at; root.add(top); top.position.set(x, 0, z);
    // A steel float with a rail around it, a tower of angle iron, a bell with four clappers and the lamp.
    S.cyl(0, 0, -0.7, 0.34, 1.5, 1.62, 18, green, M.METAL); S.cyl(0, 0, 0.34, 0.46, 1.62, 1.5, 18, dark, M.METAL); S.cyl(0, 0, -0.1, 0.06, 1.58, 1.6, 18, 0x4a5a48, 0, false);
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, c = cos(a), s = sin(a); W.beam([c * 0.92, 0.46, s * 0.92], [c * 0.3, 3.5, s * 0.3], 0.07, green); const b = a + PI / 2, d = cos(b), e = sin(b); for (const [h, r, r2] of [[1.4, 0.73, 0.73], [2.5, 0.51, 0.51]]) W.beam([c * r, h, s * r], [d * r2, h, e * r2], 0.05, green); W.beam([c * 0.73, 1.4, s * 0.73], [d * 0.51, 2.5, e * 0.51], 0.035, dark); }
    S.cyl(0, 0, 3.5, 3.58, 0.42, 0.42, 12, dark, M.METAL); S.tube([[0, 2.42, 0], [0, 2.3, 0], [0, 2.12, 0], [0, 1.95, 0]], [0.05, 0.16, 0.2, 0.27], 12, 0x9c7a3a, M.METAL); for (let i = 0; i < 4; i++) W.beam([cos(i * 1.571) * 0.34, 2.45, sin(i * 1.571) * 0.34], [cos(i * 1.571) * 0.33, 2.0, sin(i * 1.571) * 0.33], 0.035, 0x3a3f42);
    S.cyl(0, 0, 3.58, 3.7, 0.1, 0.1, 8, 0x2a2f31); top.add(solid(S), solid(W)); const T = new Shape(); T.cyl(0, 0, 3.7, 3.95, 0.09, 0.07, 10, 0x4dff9a, M.LIT); this.lamp = solid(T); top.add(this.lamp);
    this.pack = null; if (this.open()) { this.pack = new Pack(this.g, [LAST], x, 0.46, z, 8); root.add(this.pack.herd.mesh); }
    return { root, update: (dt) => this.update(dt), dispose: () => { this.pack?.dispose(); this.pack = null; this.top = this.lamp = null; } };
  }
  /** The concert is over: from now on somebody sits out there. */
  changed() { if (this.g.sites.live.has('eighteen')) this.g.sites.drop('eighteen'); }

  private update(dt: number) {
    if (!this.top) return; if (!(dt > 0)) { this.offer(); return; } const q = performance.now() / 1000, night = U.uNight.value, near = this.near, sway = 0.035 * sin(q * 1.1) + 0.02 * sin(q * 0.63), nod = 0.03 * sin(q * 0.87 + 1); this.top.rotation.set(sway, 0.3, nod); this.top.position.y = 0.05 * sin(q * 0.8);
    this.lamp!.visible = q % 4 < 0.5;
    if ((this.bell -= dt) < 0) { this.bell = 2.6 + Math.random() * 5; const l = audio.near(LAST.at[0], LAST.at[1], 130); if (l > 0.01) for (const [f, v] of [[523, 0.05], [1246, 0.022], [1840, 0.012]]) audio.tone(f, v * l, 2.4, 'sine', 0, 0.004); }
    const p = this.pack; if (!p) return; const l = p.all[0], r = 0.95; l.x = LAST.at[0] - r * 0.72 + nod * -0.5; l.z = LAST.at[1] + r * 0.72; l.y = 0.47 + this.top.position.y; if (this.t === null) { l.a = PI; l.hold(near < 60 || night > 0.5 ? 'stand' : 'lie', 2); l.body.sleeps = near > 60 && night < 0.5; if (near < 45) l.watchPlayer(); else { l.body.eye = 0; l.body.eyeUp = 0.05; } }
    p.update(dt); this.offer();
  }
  private offer() {
    const { g } = this, P = g.player, near = this.near; if (!this.pack || this.t !== null || g.act || near > 14 || Math.abs(P.y) > 9) return; const on = !g.garage.walking;
    g.prompts.offer({ label: 'Say hello', dist: min(2, near * 0.15), act: () => this.hello(), ...(on ? { key: 'KeyC', keyName: 'C' } : {}) });
  }
  get waved() { return !!this.pack && this.t === null && this.near < 16; }
  hello() { if (!this.pack || this.t !== null) return; this.t = 0; this.i = 0; this.met = false; }

  private frame(dt: number) {
    if (!(dt > 0)) return; const { g } = this, P = g.player, near = this.near, G = this.glow!; G.visible = (performance.now() / 1000) % 4 < 0.5 && U.uNight.value > 0.3 && near < 1400; if (G.visible) { const s = max(1.2, near * 0.02); G.scale.set(s, s, 1); }
    if (!this.open()) return; const [x, z] = LAST.at;
    if (this.t !== null) { this.meeting(dt); return; }
    // One bark, far out, every seventeen seconds, while it is dark.
    if (U.uNight.value < 0.6 || !g.settled || g.act?.music === 'none' || near > SHORE.far || P.z < SHORE.z0 || P.z > SHORE.z1 || g.inside) { this.next = min(this.next, 6); return; }
    if ((this.next -= dt) > 0) return; this.next = EVERY; const k = max(0.12, (1 - near / SHORE.far) ** 1.6), lake = P.x > 1500 || near < 700; if (!lake) return;
    const L = this.pack?.all[0]; if (L) L.body.bark(0.6, 1); ork(LAST.midi, k * 0.8, { long: 0.55, size: 1.02, clean: 0.3, far: near > 90 ? near : 0, side: aside(g, x, z) });
    if (near > 60) g.quests.hint('eighteen');
  }
  /** It looks at you for a long time. Then it says its note, once, and the shore answers with the rest. */
  private meeting(dt: number) {
    const t0 = this.t!, t = (this.t = t0 + dt), l = this.pack?.all[0], P = this.g.player, at = (s: number) => t0 < s && t >= s, S = 8.2, B = BEAT * 1.12;
    if (!l || this.near > 60) { if (this.met) this.finish(); this.t = null; return; } l.hold('proud', 1.2); l.body.sleeps = false; if (t < S - 1) l.watchPlayer(); else { l.watch(1300, 4, -170); } void P;
    if (at(4.2)) l.bark({ long: 0.9, reach: 140, clean: 0.45 });
    while (this.i < STRAYS.length && t >= S + STRAYS[this.i].on * B) { const s = STRAYS[this.i++]; ork(s.midi, 0.17, { long: min(1.2, s.beats * B * 0.8), size: s.look.size, clean: 0.55, far: 650, side: aside(this.g, 1300, -170) + ((this.i % 5) - 2) * 0.05 }); }
    if (at(S + LAST.on * B)) { this.met = true; l.bark({ long: 1.3, reach: 140, clean: 0.6 }); }
    if (t > S + LAST.on * B + 3) { this.finish(); this.t = null; }
  }
  private finish() { this.done(); }
}
/** On which side of the player something is, -1 left to 1 right. */
function aside(g: Game, x: number, z: number) { const P = g.player, a = Math.atan2(-(x - P.x), -(z - P.z)) - P.yaw; return -0.8 * sin(a); }
