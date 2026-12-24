import { ARM, SPINE, type LionBones } from '../../anim/sealion';
import { row, sat, wide } from '../zoo/parts';
import { COAT, coarse, Model, shade } from '../zoo/rig';

/** What one looks like. `size` 1 is 2.1 m from nose to flippers. */
export interface Look { size: number; hex: number; /** Wet fur is dark and shines. */ wet?: boolean; /** Old males have a bump on the forehead and a bull's neck, 0 to 1. */ bull?: number; /** Gray around the mouth, 0 to 1. */ gray?: number }

const X = SPINE;
/** A California sea lion, straight as an arrow, its middle at y = 0. Joints lie where src/anim/sealion.ts wants them. */
export function sealion(o: Look, fine = 1): { model: Model; bones: LionBones } {
  const m = new Model(fine), B = o.bull ?? 0, hex = o.wet ? shade(o.hex, 0x120f0e, 0.52) : o.hex, low = shade(hex, o.wet ? 0x3a2a20 : 0xb08c62, 0.42), web = shade(hex, 0x17120f, 0.62), pale = shade(hex, 0xd8c8ac, o.wet ? 0.35 : 0.5), coat = o.wet ? COAT.WET : COAT.FUR;
  m.joints.length = 0;
  m.joint('belly', '', X.belly, 0).joint('chest', 'belly', X.chest, 0).joint('n1', 'chest', X.n1, 0.01).joint('n2', 'n1', X.n2, 0.015).joint('n3', 'n2', X.n3, 0.02).joint('head', 'n3', X.head, 0.025).joint('jaw', 'head', 0.96, -0.03).joint('tongue', 'jaw', 1.02, -0.035);
  m.joint('loin', 'belly', X.loin, 0).joint('hip', 'loin', X.hip, 0).joint('tail', 'hip', X.tail, 0);
  // A dark back, a tawny belly, and no line between them.
  const skin = (_x: number, _y: number, _z: number, _nx: number, ny: number) => shade(hex, low, sat(0.25 - ny * 0.9)), n = 1 + 0.16 * B;
  const trunk = row([[-0.8, 0, 0.05, 0.045], [-0.72, 0, 0.082, 0.074], [-0.6, 0, 0.115, 0.108], [-0.46, 0, 0.152, 0.146], [-0.3, 0, 0.19, 0.182], [-0.12, 0, 0.222, 0.212], [0.05, 0, 0.243 + 0.012 * B, 0.23 + 0.012 * B, 0.236], [0.2, 0.002, 0.25 + 0.026 * B, 0.238 + 0.026 * B, 0.245], [0.33, 0.004, 0.236 + 0.036 * B, 0.23 + 0.034 * B, 0.24], [0.45, 0.008, 0.204 * n, 0.206 * n, 0.21], [0.57, 0.012, 0.168 * n, 0.176 * n], [0.68, 0.016, 0.14 * n, 0.15 * n], [0.78, 0.02, 0.12 * n, 0.128 * n], [0.87, 0.027, 0.106 + 0.012 * B, 0.108 + 0.026 * B, 0.1], [0.955, 0.034, 0.094, 0.095 + 0.034 * B, 0.07]]);
  m.loft([['tail', 0], ['tail', 1.6], ['hip', 2.9], ['loin', 4.4], ['belly', 6], ['chest', 7.7], ['n1', 9.2], ['n2', 10.4], ['n3', 11.7], ['head', 12.9]], trunk, 14, hex, coat, { paint: skin });
  // Skull: a dog's muzzle, short, with a dark nose at its end.
  const skull = row([[0.88, 0.035, 0, 0], [0.9, 0.035, 0.085, 0.085], [0.955, 0.036, 0.1, 0.1 + 0.035 * B, 0.07], [1.005, 0.034, 0.09, 0.082 + 0.03 * B, 0.062], [1.05, 0.022, 0.068, 0.058, 0.05], [1.095, 0.012, 0.057, 0.046, 0.04], [1.14, 0.007, 0.052, 0.042, 0.034], [1.168, 0.006, 0.036, 0.03, 0.026], [1.178, 0.006, 0, 0]]), grey = o.gray ?? 0;
  const face = (x: number, y: number) => shade(shade(hex, pale, sat((x - 1.0) * 5) * (0.35 + 0.5 * sat(-y * 20))), 0xcfcac0, grey * sat((x - 0.96) * 6) * 0.85);
  m.loft('head', skull, 12, hex, coat, { paint: face });
  m.ball('head', 1.166, 0.026, 0, 0.018, 0.015, 0.026, 6, 0x120f0f, COAT.WET);
  m.eyes('head', 1.022, 0.062, wide(skull, 1.022, 0.062) - 0.013, 0.021, 0x0a0808);
  // Lower jaw, dark red inside, and a tongue.
  const chin = row([[0.94, -0.03, 0, 0], [0.96, -0.032, 0.056, 0.02, 0.03], [1.03, -0.034, 0.047, 0.018, 0.027], [1.1, -0.028, 0.04, 0.014, 0.02], [1.142, -0.022, 0.029, 0.01, 0.014], [1.155, -0.022, 0, 0]]);
  m.loft('jaw', chin, 8, hex, coat, { paint: (x, y, _z, _nx, ny) => (ny > 0.75 ? 0x5a2224 : face(x, y - 0.02)) });
  m.loft('tongue', row([[0.99, -0.02, 0, 0], [1.02, -0.02, 0.026, 0.008], [1.1, -0.018, 0.03, 0.008], [1.17, -0.024, 0.024, 0.007], [1.2, -0.034, 0, 0]]), 6, 0xc4676b, COAT.WET);
  m.pair((s, sd) => {
    // Small ears, rolled up. They are what makes it a sea lion.
    m.loft('head', [[0.955, 0.055, 0.092 * s, 0.013, 0.012], [0.93, 0.05, 0.112 * s, 0.012, 0.009], [0.9, 0.036, 0.122 * s, 0, 0]], 5, shade(hex, 0x17120f, 0.35), COAT.PLAIN);
    if (fine > 0.8) for (const [y, a, l] of [[0.006, 0.16, 0.13], [-0.004, -0.12, 0.15], [-0.014, -0.42, 0.13]]) m.sheet('head', [[1.12, y, 0.05 * s], [1.105, y + a * l * 0.6 - 0.002, (0.05 + l * 0.6) * s], [1.075, y + a * l, (0.05 + l) * s]], [[1.124, y + 0.004, 0.05 * s], [1.109, y + a * l * 0.6 + 0.001, (0.05 + l * 0.6) * s], [1.076, y + a * l + 0.0005, (0.05 + l) * s]], 0xd9d2c4);
    // Front flippers hang straight down: broad, thick along the front edge, thin and a little ragged behind. The sleeve grows out of the chest.
    m.joint(`arm${sd}`, 'chest', ARM.x, ARM.y, ARM.z * s).joint(`hand${sd}`, `arm${sd}`, ARM.x, ARM.y - ARM.fore, ARM.z * s);
    const z = ARM.z * s, y = ARM.y, f = ARM.fore, h = ARM.hand, mid = (_x: number, py: number) => shade(shade(hex, low, 0.25), web, sat((y - 0.1 - py) / 0.18));
    m.loft([['chest', 0], [`arm${sd}`, 1.2], [`arm${sd}`, 3.4], [`hand${sd}`, 4.6]], [[ARM.x - 0.01, y + 0.09, z * 0.86, 0, 0], [ARM.x - 0.015, y + 0.03, z * 0.96, 0.095, 0.06], [ARM.x - 0.015, y - f * 0.34, z, 0.092, 0.05], [ARM.x - 0.012, y - f * 0.72, z, 0.082, 0.034], [ARM.x - 0.018, y - f, z, 0.088, 0.026], [ARM.x - 0.03, y - f - h * 0.35, z, 0.092, 0.017], [ARM.x - 0.055, y - f - h * 0.68, z, 0.07, 0.011], [ARM.x - 0.085, y - f - h * 0.93, z, 0.034, 0.006], [ARM.x - 0.1, y - f - h, z, 0, 0]], 8, hex, coat, { side: [1, 0, 0], paint: mid });
    // Hind flippers: a narrow heel and a fan with three toes that show.
    const zz = 0.045 * s; m.joint(`foot${sd}`, 'tail', X.ankle, 0, zz);
    m.loft([['tail', 0], [`foot${sd}`, 1.4]], [[-0.7, 0, zz * 0.8, 0.05, 0.05], [-0.77, 0, zz, 0.05, 0.036], [-0.84, 0, zz * 1.3, 0.052, 0.022], [-0.95, 0, zz * 2, 0.078, 0.014], [-1.02, 0, zz * 2.5, 0.092, 0.009], [-1.045, 0, zz * 2.6, 0.085, 0.005]], 8, web, coat);
    for (const k of [-1, 0, 1]) m.loft(`foot${sd}`, [[-1.035, 0, zz * 2.55 + k * 0.055, 0.026, 0.006], [-1.085 - (k ? 0 : 0.012), 0, zz * 2.7 + k * 0.066, 0.017, 0.004], [-1.115 - (k ? 0 : 0.015), 0, zz * 2.75 + k * 0.07, 0, 0]], 4, web, coat);
  });
  return { model: m, bones: { joints: m.joints, id: m.id } };
}

const KEPT = new Map<string, { near: ReturnType<typeof sealion>; far: Model }>();
/** The skin of one, fine and coarse. Drawn once: nobody changes it afterwards. */
export function skins(o: Look) { const k = JSON.stringify(o); let s = KEPT.get(k); if (!s) KEPT.set(k, (s = { near: sealion(o), far: coarse(0.55, () => sealion(o, 0.75)).model })); return s; }
