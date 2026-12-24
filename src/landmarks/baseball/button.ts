import type { Game } from '../../game/game';

/** The one big button of a game with a bat or a glove, and when exactly it went down. A picture lasts up to 33 ms, and 10 ms decide between a home run and a fly ball.
 *  Keys, mouse and fingers bring the time with them. A controller does not: it is looked at once a picture, so half a picture is the best guess. */
export const CODES = ['Space', 'Enter', 'Mouse0'] as const;
/** What the screen and the keyboard take on top: seconds that a press comes later than it was meant, because one has seen a picture that was already old. */
export const SLOW = { keys: 0.03, touch: 0.05, pad: 0.03 };
const { min, max } = Math;

export class Button {
  private at = -1e9; private tapped = false;
  /** For tests: how long before the picture the next press happened. */
  fake: number | null = null;
  /** `on` says whether the game is listening. On a phone a tap on the picture, right of the stick, counts as well as the button; anywhere, for a game without a stick (`all`). */
  constructor(private g: Game, private on: () => boolean, all = false) {
    const note = (e: Event) => { this.at = e.timeStamp || performance.now(); };
    addEventListener('keydown', (e) => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) note(e); }, true);
    addEventListener('pointerdown', note, true);
    g.stage.renderer.domElement.addEventListener('pointerdown', (e) => { if (this.on() && e.pointerType === 'touch' && (all || e.clientX > innerWidth * 0.46)) this.tapped = true; });
  }
  /** Seconds since the button went down, if it did in this picture of `dt` seconds; else null. Uses the press up. */
  read(dt: number): number | null {
    const I = this.g.input, hit = CODES.some((c) => I.hit(c)) || this.tapped;
    this.tapped = false;
    if (!hit) return null;
    for (const c of CODES) I.eat(c);
    const pad = I.padded, slow = pad ? SLOW.pad : this.g.hud.touch ? SLOW.touch : SLOW.keys;
    if (this.fake !== null) { const f = this.fake; this.fake = null; return f + slow; }
    // The picture is of the moment at which the browser began with it, not of now.
    const now = Number(document.timeline?.currentTime ?? performance.now()), ago = (now - this.at) / 1000;
    return (pad || ago < -0.05 || ago > dt + 0.012 ? dt / 2 : min(dt, max(0, ago))) + slow;
  }
  /** Forget what was pressed: between two games, or while something else listens. */
  clear() { this.tapped = false; }
}
/** The controller shakes, if it can. `q` from 0 to 1 is how well the ball was hit. */
export function rumble(q: number) {
  try { const p = navigator.getGamepads?.().find((g) => g?.connected) as (Gamepad & { vibrationActuator?: { playEffect?: (t: string, o: object) => Promise<unknown> } }) | undefined; void p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 60 + 90 * q, strongMagnitude: 0.25 + 0.7 * q, weakMagnitude: 0.6 })?.catch(() => {}); } catch { /* not every one can */ }
}
