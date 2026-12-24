import * as THREE from 'three';
import { Builder } from '../../game/builder';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { WEAR } from '../../render/people';
import { span } from '../../anim/cut';
import { drawn } from '../../anim/gestures';
import { DOING } from '../../anim/modes';
import { iceAt } from '../ice';
import { finished, LAST, news } from './dares';
import { run } from './smelt';
import { table } from './odds';
import { waterAt } from './water';
import { outside } from '../fishing';

/** The old angler on the wall of Diversey Harbor, on an upturned bucket, with a rod that has seen better days. */
const AT = { x: 1281.2, z: -1055.5, yaw: -1.19 };

/** What bites now, in his words. */
function lately(g: Game) {
  const w = waterAt(g.world, AT.x - Math.sin(AT.yaw) * 9, AT.z - Math.cos(AT.yaw) * 9) ?? 'harbor', l = table(outside(g, w)).slice(0, 2).map(([q]) => q.name.toLowerCase());
  return `This time of year it is mostly ${l[0]} here${l[1] ? `, and some ${l[1]}` : ''}. The lake side is different fish altogether.`;
}

/** Whatever his next line is: to someone who has just caught the golden fish he says something else first. */
const aware = (line: string | ((g: Game) => string)) => (g: Game): string => {
  const { fish, counts } = g.store.data, done = news(fish)[0];
  if (done) { // one at a time, each with a word about it
    fish.struck.push(done.id); g.store.touch(); g.progress.gain(done.xp, 'Crossed off the list');
    return finished(fish) ? `${done.word} ${LAST}` : done.word;
  }
  if (fish.kinds.golden && !counts['casimir:golden']) { counts['casimir:golden'] = 1; return 'Somebody caught the golden one, I hear, and let it go again. You have glitter on your sleeve. I ask no questions.'; }
  return typeof line === 'string' ? line : line(g);
};

/** Patience: both elbows on the knees, the rod in the right hand. Now and then a look to the side, and once in a while the left hand pushes the cap back. */
const waiting = drawn((S, t) => {
  DOING.sit(S, t, 0.021, 0);
  const p = S.p, b = 0.004 * Math.sin(t * 1.6), u = t % 27, side = span(u, 6, 6.8, 9.5, 10.4), cap = span(u, 17.2, 17.8, 18.9, 19.6), sky = span(u, 18.4, 19, 21.2, 22);
  S.hip(0, 0.49, 0); p.lean = 0.2 - 0.06 * cap; p.look = 0.02 + 0.03 * Math.sin(t * 0.37) - 0.2 * sky; p.face = 0.05 * Math.sin(t * 0.23) + 0.75 * side; p.tilt = 0.05 * side;
  S.foot(0, 0.4, 0.075, 0.17, 0, 0.15).foot(1, 0.36, 0.075, -0.19, 0, 0.2);
  S.hand(0, 0.37, 0.645 + b, 0.215).bar(0, 0.93, 0.36, 0); p.grip[0] = 0.95;
  S.hand(1, 0.33 - 0.09 * cap, 0.61 + b + 0.66 * cap, -0.13 + 0.05 * cap).bend(1, 0.3 * cap, -1, -0.6); if (cap < 0.5) S.palm(1, 0, -1, 0).tips(1, 1, -0.1, 0.35); else S.palm(1, -1, 0, 0.2).tips(1, -0.15, 1, 0.3); p.grip[1] = 0.3;
});

export function oldAngler(g: Game) {
  g.locals.add({
    id: 'casimir', name: 'Casimir', job: 'angler', x: AT.x, z: AT.z, yaw: AT.yaw, mode: 'sit', does: { work: waiting, free: 'left' },
    folk: { skin: 0xd9a984, hair: 0xb9b6b0, top: 0x6b6f5e, low: 0x4d4a42, accent: 0x5a5444, wear: WEAR.cap | WEAR.vest },
    lines: [
      'Wait until the bobber goes all the way under. Before that it is only a goby reading the menu.',
      'I keep a list. Ten things, any order. I am too old for half of it, so I put it in your log. Come by when you have done one, and I cross it off.',
      lately,
      'A shadow in the water is one certain fish. Big shadow, big fish. Cast right beside it. Nothing else around here is that honest.',
      () => (iceAt(1306, -1074) === null ? 'In winter this is all ice, and there are holes in it for anybody who brings a coat.' : 'The ice is fine. I am not. The holes are free, the shelter never is. Look at the little round window, tap gently, and wait for the tip to nod.'),
      () => { // the smelt: now, this evening, or some day
        const t = g.stage.conditions.time, soon = [2, 4, 6, 8, 10, 12].some((h) => run(new Date(t.getTime() + h * 3600000)));
        return run(t) ? 'The smelt are in. Straight east of here, at the lake wall. Look for the lantern.' : soon ? 'The smelt are running. After seven in the evening, straight east of here, at the lake wall. Look for the lantern.' : 'In April, at night, the smelt come to the lake wall. Some people there have a net for it, and a tradition. I will not say which one.';
      },
      'A lure is a promise. Salmon want it kept at an even pace. A bass likes it interrupted. A pike wants it nervous. Watch how close the shadow comes, it tells you what it thinks.',
      'Rings mean small ones at breakfast. The big ones stay farther out, so throw it far when you mean it.',
      'When one swims by, give the line a small tug. It turns around to look. Do it five times and it leaves, like anybody would.',
      'When a big one runs, let it. When it stops, reel. That is all there is to it, and it took me forty years.',
      'Lean the rod the other way from where the fish goes. It tires the fish. Yours truly as well.',
      'Salmon jump. Give line when they do. Most people hold on, and then they have a story and no salmon.',
      'There is a golden one out there. I saw it twice, both times just after sunrise, with the water flat as a plate.',
      () => (g.store.data.fish.kinds.golden ? 'Officially nobody has ever caught the golden one. I keep the books around here, and I say nothing.' : 'The golden one comes to people who keep casting and know their fish. Nobody has ever caught it. Officially.'),
    ].map(aware),
  });
  g.sites.add({ id: 'casimir', x: AT.x, z: AT.z, r: 130, build: () => {
    const y = g.world.surface(AT.x, AT.z).y, B = new Builder(AT.x, y, AT.z, AT.yaw + Math.PI / 2), D = B.draw;
    // Bucket he sits on, tackle box, thermos.
    D.cyl(-0.02, 0, 0, 0.4, 0.15, 0.135, 14, 0xf1efe8); D.cyl(-0.02, 0, 0.02, 0.05, 0.158, 0.157, 14, 0xe2dfd6, 0, false);
    D.box(0.12, 0.09, 0.62, 0.24, 0.18, 0.42, 0x3f6b52); D.box(0.12, 0.19, 0.62, 0.25, 0.03, 0.43, 0x2f5140); D.box(0.12, 0.225, 0.62, 0.03, 0.02, 0.16, 0x9aa0a4);
    D.cyl(-0.12, -0.42, 0, 0.24, 0.045, 0.045, 10, 0xc0392f, M.GLOSS); D.cyl(-0.12, -0.42, 0.24, 0.3, 0.035, 0.032, 10, 0xd9dcde, M.GLOSS);
    B.post(0, 0, 0.3, 0, 1.3); B.post(0.12, 0.62, 0.22, 0, 0.3);
    // The rod lies in his right hand and bends a little toward the water.
    const n = 14, pts = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), l = -0.35 + 3 * u; return [0.4 + l * 0.93, 0.655 + l * 0.36 - 0.24 * u * u * u, 0.215]; });
    D.tube(pts, pts.map((_, i) => 0.0135 - 0.0095 * (i / (n - 1))), 6, 0xb98f4c); D.tube([pts[0], pts[2]], [0.017, 0.017], 7, 0x2a2c2e); D.cylZ(0.47, 0.61, 0.215, 0.035, 0.03, 12, 0x8a8f93, M.GLOSS);
    const tip = pts[n - 1], sea = 0 - y, far = 9.5; // line and bobber
    for (let i = 0; i < 8; i++) { const at = (u: number) => [tip[0] + (far - tip[0]) * u, tip[1] + (sea + 0.05 - tip[1]) * u - 1.1 * u * (1 - u), tip[2]]; D.beam(at(i / 8), at((i + 1) / 8), 0.004, 0xeef2f3); }
    const F = new THREE.Group(), f = new Builder(0, 0, 0); f.draw.ball(0, 0, 0, 0.05, 0.05, 0.05, 10, 0xf7f5ee, M.GLOSS, -1, 0.05); f.draw.ball(0, 0, 0, 0.0505, 0.0505, 0.0505, 10, 0xe4002b, M.GLOSS, 0.05, 1); f.draw.cyl(0, 0, 0.045, 0.13, 0.008, 0.007, 6, 0xf26b21); f.draw.ball(0, 0.135, 0, 0.011, 0.013, 0.011, 6, 0xffd9a0, M.LAMP);
    F.add(f.group()); F.position.set(far, sea + 0.01, tip[2]);
    let t = 0;
    return B.built({ extra: [F], update: (dt) => { t += dt; F.position.y = sea + 0.012 * Math.sin(t * 1.9) + (Math.sin(t * 0.37) > 0.93 ? -0.035 * Math.abs(Math.sin(t * 7)) : 0); F.rotation.z = 0.08 * Math.sin(t * 1.3); } });
  } });
}
