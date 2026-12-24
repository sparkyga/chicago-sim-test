import type * as THREE from 'three';
import type { Look } from '../core/save';
import { paint } from '../game/art';
import { BOTTOMS, HAIR, HATS, TOPS, type Item } from '../game/looks';
import type { Shape } from '../world/build/shape';

/** Clothes that quests and games bring along: into the lists of the Look tab, and onto the figure of anim/body.ts. Call these when the module registers.
 *  The same id again replaces the item. What needs a quest is announced when that is done; `need.text: '???'` hides even the name until then. */

/** What a hat sits on, hair or bare head: an ellipsoid in the frame of the head, with its middle and its reach ahead, up and to the side. */
export interface Scalp { x: number; y: number; ahead: number; up: number; side: number }
type Picture = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** For anim/body.ts: everything by its id. */
export const HATS_OF = new Map<string, { draw: (S: Shape, on: Scalp) => void; over: boolean }>();
export const HAIR_OF = new Map<string, { draw: (S: Shape, color: number) => void; covered?: (S: Shape, color: number) => void; on: Scalp }>();
export const LOWS_OF = new Map<string, { cut: 'long' | 'short' | 'skirt'; boots?: number }>();
export const TEES_OF = new Map<string, { item: Item; draw: Picture; map?: THREE.CanvasTexture }>();

const put = (list: Item[], i: Item) => { const at = list.findIndex((o) => o.id === i.id); if (at < 0) list.push(i); else list[at] = i; };

/** A hat. `draw` works in the frame of the head: x ahead, y up from the joint at its base, z to the right; the crown is at about y = 0.24, the eyes at 0.11.
 *  `hair: 'under'` covers the top of the hair, as a cap does, and has to be larger than `on`, the bare head with short hair; 'over' leaves all hair as it is
 *  and sits on it, as a visor or a crown, so draw it around `on`. */
export function hat(item: Item, draw: (S: Shape, on: Scalp) => void, o: { hair?: 'under' | 'over' } = {}) { put(HATS, item); HATS_OF.set(item.id, { draw, over: o.hair === 'over' }); }

/** A shirt with a picture on the chest, w by h points on the cloth in the colour of the item. Gives a function that paints it again, for pictures with a
 *  number in them; whoever wears it sees that at once. */
export function tee(item: Item, draw: Picture) {
  const t: { item: Item; draw: Picture; map?: THREE.CanvasTexture } = { item, draw };
  put(TOPS, { ...item, art: 'own' }); TEES_OF.set(item.id, t);
  return () => { if (!t.map) return; const e = t.map.image as HTMLCanvasElement; picture(t.item, draw, e.getContext('2d')!, e.width, e.height); t.map.needsUpdate = true; };
}

/** Something for the legs, in the colour of the item: long, short or a skirt. With `boots`, a colour, high ones for snow in place of the sneakers. */
export function bottom(item: Item, o: { cut?: 'long' | 'short' | 'skirt'; boots?: number } = {}) { put(BOTTOMS, item); LOWS_OF.set(item.id, { cut: o.cut ?? 'long', boots: o.boots }); }

/** A way to wear one's hair, in the frame of the head and in the colour the player has chosen. `covered` is what a cap leaves of it; without it that is what
 *  it leaves of short hair. `on` is how much room it takes, for things that sit on it. */
export function hair(item: Item, draw: (S: Shape, color: number) => void, o: { covered?: (S: Shape, color: number) => void; on?: Scalp } = {}) { put(HAIR, item); HAIR_OF.set(item.id, { draw, covered: o.covered, on: o.on ?? SCALP.short }); }

/** Is any of this from here? Then the figure has to be dressed again once the modules are there: it was made before them. */
export const brought = (l: Look) => HATS_OF.has(l.hat) || HAIR_OF.has(l.hair) || LOWS_OF.has(l.bottom) || TEES_OF.has(l.top);

/** Heads as they are with the usual hair. */
export const SCALP: Record<string, Scalp> = { bald: { x: 0, y: 0.1, ahead: 0.118, up: 0.142, side: 0.108 }, buzz: { x: -0.008, y: 0.106, ahead: 0.12, up: 0.146, side: 0.113 }, short: { x: -0.013, y: 0.112, ahead: 0.13, up: 0.158, side: 0.123 }, curly: { x: -0.012, y: 0.112, ahead: 0.161, up: 0.185, side: 0.156 } };
export const scalp = (hairId: string) => HAIR_OF.get(hairId)?.on ?? SCALP[hairId] ?? SCALP.short;

/** Only the print is drawn, on the cloth of the shirt itself. What is less than half there is left out, but gives the edges their colour. */
function picture(t: Item, draw: Picture, c: CanvasRenderingContext2D, w: number, h: number) {
  c.clearRect(0, 0, w, h);
  c.globalAlpha = 0.3; c.fillStyle = `#${t.color.toString(16).padStart(6, '0')}`; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  c.save(); draw(c, w, h); c.restore();
}
const ART = new Map<string, THREE.CanvasTexture>();
/** The print of a shirt, painted once. `draw` is for those that are not from here. */
export function shirtArt(t: Item, draw: Picture) {
  const own = TEES_OF.get(t.id), make = (d: Picture) => paint(256, 256, (c, w, h) => picture(t, d, c, w, h));
  if (own) return (own.map ??= make(own.draw));
  let a = ART.get(t.id);
  if (!a) ART.set(t.id, (a = make(draw)));
  return a;
}
