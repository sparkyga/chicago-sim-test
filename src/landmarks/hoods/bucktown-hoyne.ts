import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import * as P from './parts';

/** Hoyne Avenue: the round towers on three corners, after the county's photographs of 2008. */
function towers(k: Kit) {
  P.cornerTurret(k.at(-2489.2, 95, (Math.PI * 3) / 4), { r: 1.75, y0: 4.1, y1: 14.6, floors: 3, top: 'flat', rise: 0.7, wall: 0xa45c40, code: M.BRICK, trim: 0xd3c8ae });
  P.cornerTurret(k.at(-2494.8, -103.8, (-Math.PI * 3) / 4), { r: 1.4, y0: 3.7, y1: 9.7, floors: 2, top: 'cone', rise: 1.7, wall: 0x9dbfc1, code: 0, trim: 0x7fa8ab, roof: 0x86aeb0 });
  P.cornerTurret(k.at(-2501.4, 497.8, -Math.PI / 4), { r: 1.35, y0: 3.6, y1: 11.8, floors: 2, top: 'flat', rise: 0.4, wall: 0x4f7f9e, code: 0, trim: 0x3f6c8a });
}
/** Leavitt Street: the white bay at Dickens, the round corner at Charleston. */
function leavitt(k: Kit) {
  P.cornerTurret(k.at(-2712.6, 80, -Math.PI / 4), { r: 1.5, y0: 3.9, y1: 12.2, floors: 2, top: 'cone', rise: 3, wall: 0xe2e0d8, code: 0, trim: 0xcfccc2, roof: 0x5b5d60 });
  P.cornerTurret(k.at(-2714.9, 16.7, Math.PI / 4), { r: 1.8, y0: 0, y1: 12.2, floors: 3, top: 'cone', rise: 3.2, wall: 0xb27a46, code: M.BRICK, trim: 0x9a4a36, roof: 0x5b5d60 });
}
export const HOYNE: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-hoyne-towers', -2492, -4, 'chunk', towers], ['bk-leavitt-towers', -2714, 48, 'chunk', leavitt]];
