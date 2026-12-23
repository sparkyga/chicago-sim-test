import { BOARD } from '../plan';

/** Two small openings in the face of the scoreboard, where the plates of one game are taken out to look through.
 *  In pixels of the painted face, which is 1280 by 480. */
const W = 1280, H = 480, HOLES = [1033, 1143].map((x) => ({ x, y: 342, w: 63, h: 60 }));
const MX = W / (BOARD.half * 2 - 0.1), MY = H / (BOARD.y1 - BOARD.y0 - 0.1);
/** The same in metres along the board (to the right as seen from the plate) and above the lake: from, to, bottom, top. */
export const WINDOWS = HOLES.map((h): [number, number, number, number] => [(h.x - W / 2) / MX, (h.x + h.w - W / 2) / MX, BOARD.y1 - 0.05 - (h.y + h.h) / MY, BOARD.y1 - 0.05 - h.y / MY]);
/** Leave them open in whatever has been painted on the board. */
export const cutWindows = (c: CanvasRenderingContext2D) => { for (const h of HOLES) c.clearRect(h.x, h.y, h.w, h.h); };
/** The rest of the face as rectangles around them. */
export const PANES: [number, number, number, number][] = (() => {
  const { half: h, y0, y1 } = BOARD, [, , lo, hi] = WINDOWS[0], out: [number, number, number, number][] = [[-h, h, y0, lo], [-h, h, hi, y1]];
  let e = -h;
  for (const w of WINDOWS) { out.push([e, w[0], lo, hi]); e = w[1]; }
  out.push([e, h, lo, hi]);
  return out;
})();
