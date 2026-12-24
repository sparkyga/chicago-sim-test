import type { Game } from '../game/game';
import { el } from './dom';

/** A moment of black while something is set out: `mid` runs when nothing can be seen. Gives a function that calls it off, for a teleport in between. */
export function blink(g: Game, mid: () => void, seconds = 0.3): () => void {
  const e = el('div', 'blink');
  let t = 0, done = false, off = false;
  e.style.cssText = 'position:fixed;inset:0;background:#0b1116;opacity:0;pointer-events:none';
  g.hud.root.before?.(e);
  const f = (dt: number) => {
    t += dt;
    if (off || t >= seconds * 1.6) { e.remove(); g.each.splice(g.each.indexOf(f), 1); return; }
    e.style.opacity = String(Math.min(1, t / (seconds * 0.4), (seconds * 1.6 - t) / (seconds * 0.6)));
    if (!done && t >= seconds * 0.55) { done = true; mid(); }
  };
  g.each.push(f);
  return () => { off = true; };
}
