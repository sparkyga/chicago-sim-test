import * as THREE from 'three';
import { decalMaterial, glassMaterial, propMaterial, thinDepth } from '../render/materials';
import { geometry } from '../render/models';
import type { Shape } from '../world/build/shape';

/** One material for every hand-built model. */
export const PROP = propMaterial();
export const PROP2 = propMaterial(true);
const THIN = thinDepth();
/** Shared see-through glass. */
export const PANE = glassMaterial();

/** What a vertex colour's alpha code means. Pass one as the last argument of the Shape calls. */
export const M = {
  /** Street-lamp glow at night. */ LAMP: 1,
  /** Lit sign. */ SIGN: 8,
  /** Dark reflecting glass. */ GLASS: 9,
  GLOSS: 10,
  /** Old paint on steel: streaks and rust, dull. */ STEEL: 44,
  /** Red tail light. */ TAIL: 11,
  /** A window with somebody home: glass by day, lit at night. */ WINDOW: 13,
  /** Bright at any hour. */ LIT: 12,
  /** Gloss paint that small lamps light up at night. */ SHOW: 15,
  /** Amber warning lamp that blinks. */ FLASH: 14,
  /** Bronze, copper, gold: what is mirrored in it takes its colour. */ METAL: 16,
  BRICK: 20, STONE: 21, BOARDS: 22, CONCRETE: 23, TILE: 24,
  /** Follows the season. */ IVY: 25,
  FABRIC: 26,
  /** Fence you can see through. Use solid(S, true). */ CHAINLINK: 27,
  CORRUGATED: 29, LOUVER: 30, CHECKER: 31,
  /** Small pools and fountains. */ POOL: 32,
  FOLIAGE: 34, SHINGLE: 35, ROCK: 36, MOWN: 37,
  /** Rock-faced stone blocks in courses. */ HEWN: 38,
  /** Sheet metal with rows of square holes. */ PUNCHED: 39,
  /** Milky sheet over somebody's head: the day shines through. */ MILKY: 50,
  /** Square wire mesh, see-through like CHAINLINK. */ MESH: 41,
  /** Boards along z where BOARDS run along x. */ PLANKS: 42,
  /** Panel of welded wire you can see through. Use solid(S, true). */ WIRE: 46,
} as const;

export function solid(S: Shape, both = false) {
  const m = new THREE.Mesh(geometry(S.done()), both ? PROP2 : PROP);
  if (both) m.customDepthMaterial = THIN;
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Artwork drawn once on a canvas. */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const e = document.createElement('canvas');
  e.width = w; e.height = h;
  draw(e.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(e);
  t.anisotropy = 4;
  return t;
}

export const DISPLAY = "'Big Shoulders Variable', Impact, sans-serif";

/** Flat panel facing local +x, sized in metres. */
export function panel(t: THREE.Texture, w: number, h: number, lit = 0, both = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2), decalMaterial(t, lit, both));
  m.material.userData.own = true; // freed with the thing it hangs on
  m.receiveShadow = true;
  return m;
}

export function sign(text: string, w: number, h: number, fg: string, bg: string, lit = 0, weight = 700) {
  const px = 256, t = paint(Math.round((px * w) / h > 2048 ? 2048 : (px * w) / h), px, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    let s = H * 0.78;
    c.font = `${weight} ${s}px ${DISPLAY}`;
    s *= Math.min(1, (W * 0.92) / c.measureText(text).width);
    c.font = `${weight} ${s}px ${DISPLAY}`;
    c.fillText(text, W / 2, H * 0.54);
  });
  return panel(t, w, h, lit);
}

/** Six-pointed star of the city flag. */
export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#e4002b') {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.44 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.fill();
}

export function drawFlag(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8fcbe8'; c.fillRect(0, h / 6, w, h / 6); c.fillRect(0, (h * 4) / 6, w, h / 6);
  for (let i = 0; i < 4; i++) star(c, w * (0.2 + 0.2 * i), h / 2, h * 0.145);
}
