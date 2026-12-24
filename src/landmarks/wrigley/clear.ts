import type { World } from '../../world/world';
import { FIELD, FRAMES, at, type P2 } from './plan';

/** Mapped trees, street furniture and parked cars that would stand in the building, under its eaves or in front of a gate. */
export function clearings(w: World) {
  const eave = Array.from({ length: FRAMES + 1 }, (_, k) => at(k, 32.6));
  // The building itself with the overhang of the bleachers. Lamps and signs on the sidewalk may stay outside the walls.
  const north: P2[] = [[-368.8, -3066], [-365.4, -3073.5], [-366.4, -3114], [-368.1, -3204.8], [-379.4, -3218.6], [-385.2, -3221.7], [-505.4, -3218.9], [-540.6, -3218.1], [-541, -3209.6], [-546.6, -3209.2]];
  w.clearing([...eave, ...north], { trees: true, furniture: true, cars: true });
  w.clearing([[-548, -3150], [-559.6, -3154], [-560.4, -3127], [-559.4, -3113.6], [-548, -3114]], { trees: true, furniture: true, cars: true });
  // The turf of the field is ours, with its snow. The blanket that lies on every lawn of the map would come through it here and there.
  const turn = (a: P2, b: P2, c: P2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = (l: P2[]) => l.reduce<P2[]>((o, p) => { while (o.length > 1 && turn(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); return o; }, []).slice(0, -1), sorted = [...FIELD].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  w.clearing([...half(sorted), ...half([...sorted].reverse())], { trees: false, furniture: false, cars: false, swept: true });
  // Trees whose crowns would grow through the walkway, on both streets.
  const trees = { furniture: false, cars: false };
  w.clearing([[-546, -3209], [-541, -3224.6], [-505, -3226.8], [-392, -3228.4], [-380, -3225.5], [-368, -3217], [-360.6, -3203], [-359.8, -3110], [-359.8, -3062], [-376, -3064], [-376, -3200], [-500, -3214]], trees);
  // The view of the marquee from the corner of Clark and Addison, and the other gates.
  w.clearing([at(23.4, 30), at(23.2, 46), [-556, -3040], [-546, -3018], [-524, -3018], [-519, -3030], at(28.6, 30)], { trees: true, furniture: false, cars: false });
  w.clearing([[-527, -3218], [-527, -3224.4], [-540, -3224.4], [-540, -3218]], { trees: true, furniture: true, cars: true });
  w.clearing([[-364, -3114.5], [-359, -3114.5], [-359, -3126], [-364, -3126]], { trees: true, furniture: true, cars: true });
  w.clearing([[-366, -3073], [-378, -3069], [-376, -3062], [-363, -3062]], { trees: true, furniture: true, cars: false });
  w.clearing([[-368, -3204], [-381, -3218], [-378, -3225], [-364, -3224], [-362, -3208]], { trees: true, furniture: false, cars: false });
  // Brick all around: no beds, tufts and weeds of the map come up through it. The lawn of the plaza keeps its daisies.
  const none = { trees: false, furniture: false, cars: false, doors: true };
  for (const r of [
    [[-543.5, -3026.3], [-606.1, -3131], [-530, -3131], [-520, -3026]], [[-606.1, -3131], [-625.2, -3163], [-595.8, -3163], [-595.8, -3158.9], [-601.4, -3156.6], [-601.6, -3152], [-589.6, -3132.6], [-589.6, -3131]],
    [[-564.6, -3131], [-564.6, -3163], [-540, -3163], [-540, -3131]], [[-625.2, -3163], [-663.5, -3227], [-555, -3227], [-555, -3163]], [[-555, -3214], [-555, -3227], [-361.5, -3227], [-361.5, -3214]],
    [[-372, -3214], [-361.4, -3214], [-358.6, -3021.7], [-372, -3021.7]], [[-520, -3026], [-520, -3034], [-372, -3034], [-372, -3021.7]],
  ] as [number, number][][]) w.clearing(r, none);
}
