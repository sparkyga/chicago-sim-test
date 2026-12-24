/** What the strips show: one entry a row. Not used by the game. */
import type { Motion } from '../../anim/clips';
import { between, Ink, letterA } from './ink';
import { digit, Hand, racer } from './hand';
import { Man } from './man';
import * as X from './moves';

export interface Strip { length: number; loop?: boolean; step(dt: number): void; draw(ink: Ink): void }
const US = Math.PI / 2;
/** Somebody does something: `f` runs once, `g` in every picture. */
const act = (length: number, f: (m: Man) => void, g?: (m: Man, t: number) => void): Strip => { const m = new Man(); let t = 0; f(m); for (let i = 0; i < 40; i++) m.update(1 / 60); f(m); return { length, step: (dt) => { t += dt; g?.(m, t); m.update(dt); }, draw: (ink) => { m.draw(ink); } }; };
const gait = (v: number, style: string, length: number, proud = 1) => act(length, (m) => { m.proud = proud; m.go(v, style); });
const does = (k: () => Motion, turn = US) => act(k().length, (m) => { m.put(0, turn); m.play(k(), { fade: 0.1 }); });
const paw = (length: number, g: (h: Hand, t: number) => void): Strip => { const h = new Hand(); h.put(0); let t = 0; return { length, step: (dt) => { t += dt; g(h, t); h.update(dt); }, draw: (ink) => { h.draw(ink); } }; };
export const STRIPS: Record<string, () => Strip> = {
  walk: () => gait(1.6, 'plain', 1.05), sore: () => gait(0.85, 'tired', 1.5, 0.1), pleased: () => gait(1.55, 'jaunty', 1.05, 1.8), hurry: () => gait(1.95, 'hurried', 1.6), shy: () => gait(0.6, 'careful', 2.2, 0.2), turns: () => { let k = 0; return act(1.5, (m) => { m.go(1.6); }, (m, t) => { if (t > 0.25 && !k) { k = 1; m.stop(); m.face(US * 1.5); m.peek[0] = -0.09; } }); },
  rub: () => act(2.4, (m) => m.sit(0.5, X.RUB(), 0.25)), hop: () => act(1.4, (m) => { m.sit(0.6, X.RUB(), 0); }, (m, t) => { if (t > 0.2 && m.seat) m.leap(X.HOP(0.7)); }), jump: () => act(1.4, (m) => { m.go(1.6); }, (m, t) => { if (t > 0.1 && m.seat === null && t < 0.5) { m.stop(); m.leap(X.JUMP(0.7)); } }),
  shh: () => act(2.2, (m) => m.sit(0.6, X.SHH(), 1.25)), hush: () => does(X.HUSH, 1.5), come: () => does(X.COME, 1.3), toe: () => does(X.TOE, 0), down: () => does(X.DOWN, 1.4), cross: () => act(1.2, (m) => { m.put(0, 1.4); m.play(X.CROSS(), { hold: true, fade: 0.1 }); }), tread: () => act(1.7, (m) => { m.put(0, 0); m.play(X.TREAD(), { hold: true, fade: 0.1 }); }), dangle: () => act(1.9, (m) => m.sit(0.6, X.DANGLE(), 0.3)),
  jolt: () => does(X.JOLT, 0), phew: () => does(X.PHEW), curb: () => does(X.CURB), wave: () => does(X.WAVE), whee: () => act(0.4, (m) => m.sit(0.5, X.WHEE(), 0)),
  pick: () => does(X.PICK, 0), carry: () => act(1.1, (m) => { m.look.flower = 1; m.go(1.4); if (!m.playing) m.play(X.CARRY(), { upper: true, hold: true }); }), offer: () => act(2.6, (m) => { m.look.flower = 1; m.put(0, 0); m.play(X.OFFER(), { hold: true, fade: 0.1 }); }),
  stand: () => act(1, (m) => { m.put(0, US); m.play(X.STAND(), { hold: true, fade: 0 }); }), knock: () => act(1.9, (m) => { m.put(0, US); m.look.reach = [0.3, 0]; m.play(X.KNOCK(1), { fade: 0.05 }); }), skirt: () => act(1, (m) => { m.look.skirt = true; m.put(0, US); m.play(X.STAND(), { hold: true, fade: 0 }); }), skirtwalk: () => act(1.1, (m) => { m.look.skirt = true; m.proud = 0.3; m.go(1.2); }),
  letter: () => { const a = new Ink(), b = letterA(new Ink(), 0.86); let k = 0; const s = act(1, (m) => { m.look.plain = true; m.put(0, US); m.play(X.STAND(), { hold: true, fade: 0 }); }); return { length: 1, step: (dt) => { k += dt; s.step(dt); }, draw: (ink) => { s.draw(a.clear()); between(a, b, Math.min(1, k * 1.3), ink); } }; },
  // the other half
  tips: () => paw(1.6, (h, t) => { h.mode = t < 0.4 ? 'halt' : 'walk'; h.v = t < 0.9 ? 0 : 1.6; }), handwalk: () => paw(1.6, (h) => { h.mode = 'walk'; h.v = 1.8; }), fist: () => paw(1.2, (h, t) => { h.mode = t < 0.3 || t > 0.9 ? 'walk' : 'fist'; }),
  feel: () => paw(2.4, (h, t) => { h.mode = 'feel'; h.touch[0] = 1.25; h.touch[1] = 1.2 + 0.4 * Math.sin(t * 2); }), think: () => paw(1.4, (h) => { h.mode = 'think'; }),
  racer: () => { let t = 0; return { length: 2.4, step: (dt) => { t += dt; }, draw: (ink) => { racer(ink, t, t > 1.3 ? 1 : 0, t < 1.1 ? Math.min(1, t * 4) : 0); } }; },
  digits: () => { let t = 0; return { length: 9, step: (dt) => { t += dt; }, draw: (ink) => { digit(ink, Math.min(9, Math.floor(t + 0.001)), 0, 0.3, 1.2); } }; },
};
