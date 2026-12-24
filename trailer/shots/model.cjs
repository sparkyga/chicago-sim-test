// The shot that shows how the others are made: walked with keys, first in the game's own view, then with a camera on a curve.
const { way, hands } = require('../kit.cjs');

module.exports = [
  { ...hands, way, id: '202-stride', date: '2026-06-20T08:10:00-05:00', settings: { life: 2 }, weather: { temp: 70, feels: 70, wind: 7 },
    // Along the water, with the lake on the left hand, toward the city.
    async setup() {
      sim.store.data.camera.foot = 'first';
      await R.go(2163, 612, -2.24, -0.03); await this.luck(31); R.keys('KeyW'); await this.run(3, () => R.keys('KeyW'));
      const P = sim.player; this.yaw = P.yaw;
    },
    frame(t) {
      R.keys('KeyW'); this.aim(this.yaw + 0.05 * Math.sin(t * 1.1), -0.03);
      if (t >= 1.5 && !this.out) { this.out = true; R.tap('KeyV'); }
    },
    /** Until V the eyes, then out of the head to the left and round to the front. */
    camera(t) {
      if (t < 1.5) return;
      const P = sim.player, f = [-Math.sin(P.yaw), -Math.cos(P.yaw)], r = [-f[1], f[0]], [a, b, h, c, k] = this.way([[1.5, -0.7, 0.3, 1.74, 5, 1.6], [1.95, -2.1, 0.5, 1.78, 3, 1.5], [2.45, -2.3, -1.1, 1.5, 1.2, 1.3], [3.4, 0.5, -2.9, 1.15, 0.35, 1.12]], t);
      R.look([P.x + f[0] * a + r[0] * b, P.y + h, P.z + f[1] * a + r[1] * b], [P.x + f[0] * c, P.y + k, P.z + f[1] * c], 52);
    } },
];
