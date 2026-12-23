import { inCut, inField } from './ground';
import { TUNNELS, at, lift, locate } from './plan';

/** What of the park can be seen from where the player is. Parts that cannot are not drawn, which leaves room for a crowd. */
export interface Sight {
  /** On the field, in the seats or in the bleachers: the walls hide the concourse under the seats. */
  bowl: boolean;
  /** Low enough in there that nothing outside shows either: the street front, the plaza. */
  low: boolean;
  /** Near the head of a stair one looks down into the concourse. */
  mouth: boolean;
  /** Behind the stands: in the covered gallery or on its ramps, where the floodlights do not reach. */
  gallery: boolean;
}
const HEADS = TUNNELS.map((k) => at(k, -7));

export function sight(x: number, y: number, z: number): Sight {
  if (y > 31 || !(inField(x, z) || inCut(x, z))) return { bowl: false, low: false, mouth: false, gallery: false };
  let bowl = true, gallery = false;
  if (!inField(x, z)) {
    const { k, s } = locate(x, z), outfield = s < -26 || z < -3209 || (x > -373.3 && z < -3076);
    // Yards and passages lie below the bleachers; in the stands the seats rise over the concourse, and behind them is the gallery.
    gallery = !outfield && s > 17.9 && s < 31.2;
    bowl = outfield ? y > 8.4 : s < 17.7 && y > (s < -9 ? 5.2 : 7.1 + (s + 9) * 0.21) + lift(k);
  }
  return { bowl, low: bowl && y < 16.5, mouth: HEADS.some((h) => Math.hypot(h[0] - x, h[1] - z) < 13), gallery };
}
