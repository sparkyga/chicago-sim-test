import type { Game } from './game';
import { POINTS } from './lamps';

/** Shown in the debug view (F3). There these keys turn what shows use otherwise, to try it anywhere. */
export const TRY = '[ patch  ] spell  \\ hold  ; red lamps  \' windows  / dark';

let red: Uint8Array | null = null;
/** Each key turns its switch on, and off again with the next press. */
export function tryout(g: Game) {
  const { input: I, player: P } = g, L = g.lamps, hit = (c: string) => { const h = I.hit(c); if (h) I.eat(c); return h; };
  if (hit('BracketLeft')) { if (g.patch.on) g.patch.clear(3); else g.patch.set({ x: P.x - Math.sin(P.yaw) * 8, z: P.z - Math.cos(P.yaw) * 8, r: 12, to: g.stage.conditions.snowCover > 0.2 ? 'summer' : 'winter' }); }
  if (hit('BracketRight')) { if (g.spell.on) g.spell.end(); else g.spell.cast({ id: 'try', hour: 20.17, weather: 'clear', season: 'summer' }); }
  if (hit('Backslash') && !g.hold(!g.holding)) g.hud.say('Not now');
  if (hit('Semicolon')) { if (red) red = null; else red = new Uint8Array(POINTS * POINTS).fill(3); L.paint(red); }
  if (hit('Quote')) { if (L.ring) L.sleep(8); else L.wake(P.x, P.z); }
  if (hit('Slash')) { dim = dim ? 0 : 1; L.dark(P.x, P.z, 400, dim); }
}
let dim = 0;
