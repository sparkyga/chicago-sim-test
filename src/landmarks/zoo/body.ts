import { Fowl, fowlManner, plumage, type FowlBones, type FowlManner } from '../../anim/fowl';
import type { Ground } from '../../anim/steps';
import { Quad } from '../../anim/quad';
import { Seal, sealBones, type SealBones } from '../../anim/seal';
import type { Skeleton } from '../../anim/skeleton';
import { mannerOf } from './manners';
import { boned, type Breed } from './parts';
import { Beast, type Model, type V3 } from './rig';

/** How the birds of the zoo go, and how far their toes reach ahead of the sole and behind it. */
const BIRDS: Record<string, Partial<FowlManner> & { toes: [number, number] }> = {
  ostrich: { toes: [0.19, 0.09], bob: 0.25, waddle: 0.02, stride: 1.15, swing: 1, busy: 0.7, beat: 2, lift: [0.16, 0.16], crouch: 0.035 }, flamingo: { toes: [0.057, 0.033], bob: 0.3, waddle: 0.02, stride: 1.2, swing: 1.3, busy: 0.6, lift: [0.3, 0.3], crouch: 0.03 },
  chicken: { toes: [0.04, 0.02], bob: 1, waddle: 0.05, stride: 1, busy: 1.8, lift: [0.28, 0.28] }, penguin: { toes: [0.045, 0.06], bob: 0, level: 0.05, waddle: 0.24, stride: 0.95, busy: 0.9, lift: [0.13, 0.13], turn: 1.1, flick: 0.35, crouch: 0 }, swan: { toes: [0.05, 0.05], bob: 0.2, busy: 0.4 },
};
export const isBird = (kind: string) => kind in BIRDS;
const SHORT: Record<string, { p: V3[]; sole: V3 }> = { penguin: { p: [[0, 0.115, 0.045], [0, 0.115, 0.045], [-0.03, 0.07, 0.05], [0, 0.026, 0.055], [0, 0.026, 0.055]], sole: [0.05, 0, 0.055] }, swan: { p: [[0, 0.1, 0.08], [0, 0.1, 0.08], [-0.06, 0, 0.08], [0, -0.09, 0.08], [0, -0.09, 0.08]], sole: [0.05, -0.1, 0.08] } };

/** Bones for any shape of the zoo. */
export function bonesOf(kind: string, b: Breed): Skeleton | FowlBones | SealBones {
  if (kind === 'seal') return sealBones(b.model);
  if (!isBird(kind)) return boned(b);
  const l = b.frame.legs[0], short = SHORT[kind];
  const [toe, heel] = BIRDS[kind].toes, { trunk, thick } = b.frame; return plumage(b.model, { ...(short ?? { p: l.p, sole: l.sole }), toe, heel }, [['wr', 'wl']], { foot: short ? 'h%1' : 'h%4', trunk, thick });
}

/** One look of a kind, with its bones and the measures its life needs. */
export class Body {
  readonly bones: Skeleton | FowlBones | SealBones; readonly model: Model;
  /** Half the length of the trunk, and how far the middle between hips and shoulders lies ahead of where it was drawn. */ readonly half: number; readonly mid: number;
  /** Height of the hips and of the eyes. */ readonly tall: number; readonly eyes: number;
  constructor(readonly kind: string, readonly breed: Breed) {
    const m = (this.model = breed.model); let x0 = 0, x1 = 0; const B = m.id.body;
    for (let i = 0; i < m.v; i++) if (m.rig[i * 3] === B && m.rig[i * 3 + 1] === B) { x0 = Math.min(x0, m.pos[i * 3]); x1 = Math.max(x1, m.pos[i * 3]); }
    this.half = Math.max(0.15, (x1 - x0) / 2); this.eyes = m.joints[m.id.head].y; this.tall = breed.frame.tall;
    this.bones = bonesOf(kind, breed); const k = this.bones as Skeleton; this.mid = k.sho ? (k.hip[0] + k.sho[0]) / 2 : 0;
  }
  move(size: number): Quad | Fowl | Seal {
    if (this.kind === 'seal') return new Seal(this.bones as SealBones, size);
    if (isBird(this.kind)) return new Fowl(this.bones as FowlBones, fowlManner(BIRDS[this.kind]), size);
    const k = this.bones as Skeleton; return new Quad(k, mannerOf(this.kind, k.hip[1]), size);
  }
}

/** An animal in the middle of a stride, to be carved or cast: `v` metres a second, `at` the moment of the stride. */
export function stride(kind: string, b: Breed, v: number, at: number, o: { neck?: number; head?: number; jaw?: number } = {}) {
  const q = new Body(kind, b), r = q.move(1), flat: Ground = () => 0; let x = 0;
  if (r instanceof Quad || r instanceof Fowl) { r.want = r instanceof Quad ? { neck: o.neck ?? 0, head: o.head ?? 0, jaw: o.jaw ?? 0 } : {}; r.eye = 0; r.place(0, 0, 0, 0, flat); for (let i = 0; i < 600; i++) { x += v / 120; r.update(1 / 120, x, 0, 0, 0, flat); if (i > 300 && Math.abs(r.S.phase - at) < r.S.rate / 200) break; } }
  const beast = new Beast(b.model, 0); beast.puppet = r.P; beast.x = q.mid; return { q, beast };
}
