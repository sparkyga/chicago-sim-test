import type { Input } from './input';

export interface Offer { label: string; dist: number; act: () => void; /** Seconds the key must be held. */ hold?: number; key?: string; keyName?: string }

/** Everything that reacts to E offers itself each frame; the nearest one wins. */
export class Prompts {
  private best: Offer | null = null;
  current: Offer | null = null;
  /** 0..1 while a hold action runs. */
  progress = 0;
  /** For one frame: the only offer the key may take. */
  only: string | null = null;
  /** Something else has the player's attention: nothing is offered. */
  quiet = false;
  private held = 0;
  private heldLabel = '';

  offer(o: Offer) { if (!this.best || o.dist < this.best.dist) this.best = o; }

  /** Pick the winner and run it when its key is pressed. Call after all offers. */
  update(dt: number, input: Input) {
    const o = (this.current = this.quiet ? null : this.best), only = this.only;
    this.best = this.only = null;
    this.progress = 0;
    if (!o) { this.held = 0; return; }
    const key = o.key ?? 'KeyE';
    if (!o.hold) { if (input.active && input.hit(key)) { input.eat(key); if (only === null || only === o.label) o.act(); } return; }
    if (o.label !== this.heldLabel) { this.held = 0; this.heldLabel = o.label; }
    if (input.held(key)) { this.held += dt; this.progress = Math.min(1, this.held / o.hold); if (this.held >= o.hold) { this.held = 0; input.eat(key); input.set(key, false); o.act(); } } else this.held = 0;
  }
}
