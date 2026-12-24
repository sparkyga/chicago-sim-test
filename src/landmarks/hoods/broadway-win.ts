import type { Shape } from '../../world/build/shape';
import { win as pane, type Win } from '../exteriors/facade';

/** The window of facade.ts for this neighborhood: at night about two in five are lit, always the same ones, unless the caller says which. */
export const lit = (y: number, z: number, w: number) => { const v = Math.sin(y * 12.99 + z * 78.23 + w * 37.7) * 43758.55; return v - Math.floor(v) > 0.6; };
export const win = (D: Shape, x: number, y: number, z: number, w: number, h: number, o: Win = {}) => pane(D, x, y, z, w, h, { lit: lit(y, z, w), ...o });
