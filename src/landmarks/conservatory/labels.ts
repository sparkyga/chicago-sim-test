import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { LABELS } from './plan';
import type { Season } from './season';

export type PlantId = keyof typeof LABELS;
/** Name, Latin name and one true line for each labelled plant. The one in the show house goes with the season. */
const FIXED: Record<Exclude<PlantId, 'show'>, [string, string, string]> = {
  fig: ['Fiddle-leaf fig', 'Ficus lyrata', 'Planted here in 1891, which makes it older than the L.'],
  coconut: ['Coconut palm', 'Cocos nucifera', 'A coconut can float for months and still sprout on another shore.'],
  cycad: ['Sago cycad', 'Cycas revoluta', 'Not a palm and not a fern. There were cycads before there were dinosaurs.'],
  vanilla: ['Vanilla orchid', 'Vanilla planifolia', 'The pods of this vine are where vanilla comes from.'],
};
const SHOWN: Record<Season, [string, string, string]> = {
  spring: ['Tulip', 'Tulipa', 'In 1637 a single bulb could cost as much as a house in Amsterdam.'],
  summer: ['Petunia', 'Petunia × atkinsiana', 'Same family as the potato. It does not like to talk about it.'],
  autumn: ['Chrysanthemum', 'Chrysanthemum morifolium', 'First grown in China, where people also make tea from the flowers.'],
  winter: ['Poinsettia', 'Euphorbia pulcherrima', 'The red parts are leaves. The flowers are the small yellow bits in the middle.'],
};
export const about = (id: PlantId, s: Season) => (id === 'show' ? SHOWN[s] : FIXED[id]);

const ROWS = [...Object.values(FIXED), ...Object.values(SHOWN)], W = 0.46, H = 0.155;
let art: THREE.MeshLambertMaterial | null = null;
function plates() {
  if (art) return art;
  const t = paint(512, 176 * ROWS.length, (c, w) => ROWS.forEach(([name, latin], i) => {
    const y = i * 176;
    c.fillStyle = '#22392f'; c.fillRect(0, y, w, 176); c.strokeStyle = '#d9cfa8'; c.lineWidth = 5; c.strokeRect(9, y + 9, w - 18, 158);
    c.fillStyle = '#f2ead2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 74px ${DISPLAY}`; c.fillText(name, w / 2, y + 70, w - 44);
    c.font = 'italic 34px Georgia, serif'; c.fillStyle = '#cfc7a2'; c.fillText(latin, w / 2, y + 130, w - 44);
  }));
  t.userData.shared = true;
  return (art = decalMaterial(t));
}

/** Plates on their stakes, tilted towards the reader. */
export function labels(ids: PlantId[], s: Season) {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const id of ids) {
    const l = LABELS[id], c = Math.cos(l.t), q = Math.sin(l.t), row = ROWS.indexOf(about(id, s)), k = pos.length / 3, tilt = 0.6, n = [c * Math.cos(tilt), Math.sin(tilt), q * Math.cos(tilt)], up = [-c * Math.sin(tilt), Math.cos(tilt), -q * Math.sin(tilt)];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      // Reading direction is to the reader's right.
      pos.push(l.x + q * a * W / 2 + up[0] * b * H / 2, l.y + 0.66 + up[1] * b * H / 2, l.z - c * a * W / 2 + up[2] * b * H / 2);
      nrm.push(...n); uv.push((a + 1) / 2, 1 - (row + (1 - b) / 2) / ROWS.length);
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, plates());
}
