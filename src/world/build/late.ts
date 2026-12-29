/** How a building since 1945 is put together, where windows and trim do not say it. A page names it with `type`, for the others `typeOf` draws it by lot. The numbers go to the shader (walls.ts, `make`) in three bits:
 *  open balconies within the wall, one over the other; piers from the ground to the roof with wide windows between them; boxes of another colour before a plain wall; floors of concrete that
 *  show, with brick under the windows; windows in bands from end to end; a frame of concrete or steel, glass from floor to ceiling; balconies that stand out before glass doors. */
export const TYPE = { loggias: 1, piers: 2, boxes: 3, slabs: 4, ribbon: 5, grid: 6, balconies: 7 } as const;
