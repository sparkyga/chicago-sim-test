import type { Look } from '../../core/save';
import { pick, TOPS } from '../../game/looks';
import { AfricaReel } from './africa';
import { HouseReel } from './house';
import { bits, type Keys, keysOf } from './plan';
import { PlankReel } from './plank';
import type { Happening, Reel } from './reel';

/** A take as it is kept: which scene, and the keys that were down in every step, as "for so many steps these". */
export interface Take { id: string; keys: string }
/** A whole film: who played in it, in which clothes, whether it snowed, and the takes. It is a few hundred letters long. */
export interface Print { v: number; look: Look; snow: number; takes: Take[] }
/** Goes up when the timing of a scene changes: the keys of old films would then no longer fit, and they stay at the laboratory. */
export const VERSION = 1;

export const REELS: Record<string, () => Reel> = { plank: () => new PlankReel(), house: () => new HouseReel(), africa: () => new AfricaReel() };
export const ORDER = ['plank', 'house', 'africa'];

/** Writes down the keys while somebody plays. */
export class Recorder {
  private runs: [number, number][] = [];
  add(k: Keys) { const b = bits(k), r = this.runs.at(-1); if (r && r[0] === b) r[1]++; else this.runs.push([b, 1]); }
  get keys() { return this.runs.map(([b, n]) => `${b.toString(16)}${n.toString(36)}`).join('.'); }
}
/** And reads them again, step by step. After the last one no key is down. */
export class Player {
  private runs: [number, number][]; private i = 0; private n = 0;
  constructor(keys: string) { this.runs = keys.split('.').filter((s) => /^[0-9a-f][0-9a-z]+$/.test(s)).map((s) => [parseInt(s[0], 16), Math.min(20000, parseInt(s.slice(1), 36))]); }
  next(): Keys { while (this.i < this.runs.length && this.n >= this.runs[this.i][1]) { this.i++; this.n = 0; } this.n++; return keysOf(this.i < this.runs.length ? this.runs[this.i][0] : 0); }
}
/** Play a take to its end without a camera: what happened in it, and how long it is. */
export function review(t: Take): { log: Happening[]; length: number; reel: Reel } { const r = REELS[t.id](), p = new Player(t.keys); for (let i = 0; i < 6000 && !r.over; i++) r.step(p.next()); return { log: r.log, length: r.t, reel: r }; }

export const pack = (p: Print) => JSON.stringify(p);
/** Null if there is none, or none that this version can still show. */
export function unpack(s: string): Print | null {
  try { const p = JSON.parse(s) as Print; return p && p.v === VERSION && p.look && typeof p.look.top === 'string' && Array.isArray(p.takes) && p.takes.length > 0 && p.takes.every((t) => t && typeof t.keys === 'string' && t.id in REELS) ? p : null; } catch { return null; }
}
/** Films are named after what the star had on. */
export const titleOf = (l: Pick<Look, 'top'>) => `THE ${pick(TOPS, l.top).name.replace(/^the /i, '').toUpperCase()}`;
