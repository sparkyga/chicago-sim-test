import { H } from './northcenter-homes';
import type { Lot } from './racine-kit';

/** Single houses on other streets that the pictures of October 2022 show quite differently from what the rules make of their pages. */
export const LOTS: Record<string, Lot[]> = {
  'we-9n': [
    { n: 914, street: 'Webster', box: [-150, -231.2, -143.2, -210.5], face: 's', edge: 3.0, top: 11.6, wall: 0x9a6a5c, floors: 3, base: 1.3, trim: 0xd3c9b6, sash: 0x3a3a3c, parts: [{ k: 'win', at: [0.42, 0.9], f: [0, 2], n: 3, one: true, h: 2.1, y: 0.4, cut: 'ring' }, { k: 'win', at: [0.1, 0.26], f: [1, 2], n: 1, h: 1.6 }], door: { at: 0.2, leaf: 0x2a2422, glass: 'full', step: 0xb3aa9a }, garden: [0.45, 0.88], fence: 'iron', hedge: 0x55753f }, // 2018: rose brown brick, broad windows in pale frames on three floors, the door on the left
    { n: 912, street: 'Webster', box: [-141.9, -232.4, -127.1, -211.3], face: 's', edge: 3.8, top: 11.4, wall: 0x8f6a55, floors: 3, base: 1.3, trim: 0x3a3634, sash: 0x23211f, crownColor: 0x4a4644, parts: [{ k: 'win', at: [0.09, 0.42], f: [0, 2], n: 3, one: true, h: 2.75, y: 0.15, cut: 'ring' }, { k: 'win', at: [0.58, 0.91], f: [0, 2], n: 3, one: true, h: 2.75, y: 0.15, cut: 'ring' }], pent: { in: 5, h: 2.0 }, door: { at: 0.5, twin: true, leaf: 0x3a2620, glass: 'full', ring: 0x3a3634, step: 0xa39a8e }, garden: [0.12, 0.4], fence: 'iron', hedge: 0x46653a }, // 910 and 912, 2020: piers of brown brick from the ground to the roof, black metal and glass between them, a stair in the middle
  ],
  'cl-33w': [
    { n: 3328, street: 'Clark', box: [-254.5, -2497.7, -235.5, -2483.9], spot: [-237.09, -2495.79, 6.2, 18, 0.5303], face: 'e', edge: 2.4, top: 15.4, eave: 11.5, tight: true, blind: 'l', wall: 0xa3a7ad, code: H, side: 0x999da3, floors: 3, base: 0, first: 4.1, trim: 0xe9e8e4, sash: 0xe9e8e4, roof: 0x55585c, attic: 1, parts: [{ k: 'win', at: [0.13, 0.52], f: [1, 2], n: 3, h: 1.95 }, { k: 'win', at: [0.7, 0.9], f: [1, 2], n: 1, h: 1.95 }, { k: 'shop', at: [0.04, 0.82], h: 2.9, frame: 0x2b2c2e, n: 4, goods: 'cafe' }, { k: 'entry', at: 0.91, w: 0.95, leaf: 0xa8322c, h: 2.2 }, { k: 'cloth', at: [0.01, 0.99], y: 3.75, color: 0x1f2022 }, { k: 'sign', at: [0.2, 0.92], y: 4.12, h: 0.5, text: 'JIMMY JOHN\u2019S' }], garden: false }, // the last house before the tracks: gray boards, white frames, a steep gable over the front, a sandwich shop under black cloth with a red door beside it
  ],
};
