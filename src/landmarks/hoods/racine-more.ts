import type { Lot } from './racine-kit';

/** Single houses on other streets that the pictures of October 2022 show quite differently from what the rules make of their pages. */
export const LOTS: Record<string, Lot[]> = {
  'we-9n': [
    { n: 914, street: 'Webster', box: [-150, -231.2, -143.2, -210.5], face: 's', edge: 3.0, top: 11.6, wall: 0x9a6a5c, floors: 3, base: 1.3, trim: 0xd3c9b6, sash: 0x3a3a3c, parts: [{ k: 'win', at: [0.42, 0.9], f: [0, 2], n: 3, one: true, h: 2.1, y: 0.4, cut: 'ring' }, { k: 'win', at: [0.1, 0.26], f: [1, 2], n: 1, h: 1.6 }], door: { at: 0.2, leaf: 0x2a2422, glass: 'full', step: 0xb3aa9a }, garden: [0.45, 0.88], fence: 'iron', hedge: 0x55753f }, // 2018: rose brown brick, broad windows in pale frames on three floors, the door on the left
    { n: 912, street: 'Webster', box: [-141.9, -232.4, -127.1, -211.3], face: 's', edge: 3.8, top: 11.4, wall: 0x8f6a55, floors: 3, base: 1.3, trim: 0x3a3634, sash: 0x23211f, crownColor: 0x4a4644, parts: [{ k: 'win', at: [0.09, 0.42], f: [0, 2], n: 3, one: true, h: 2.75, y: 0.15, cut: 'ring' }, { k: 'win', at: [0.58, 0.91], f: [0, 2], n: 3, one: true, h: 2.75, y: 0.15, cut: 'ring' }], pent: { in: 5, h: 2.0 }, door: { at: 0.5, twin: true, leaf: 0x3a2620, glass: 'full', ring: 0x3a3634, step: 0xa39a8e }, garden: [0.12, 0.4], fence: 'iron', hedge: 0x46653a }, // 910 and 912, 2020: piers of brown brick from the ground to the roof, black metal and glass between them, a stair in the middle
  ],
};
