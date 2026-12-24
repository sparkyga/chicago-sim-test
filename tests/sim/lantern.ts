import * as THREE from 'three';
import { talk, type Voice } from '../../src/core/murmur';
import { M, solid } from '../../src/game/art';
import type { Game } from '../../src/game/game';
import { later } from '../../src/game/news';
import { lean, show } from '../../src/landmarks/shows/cues';
import { ease } from '../../src/landmarks/shows/kit';
import { Shape } from '../../src/world/build/shape';

const SEAT = { x: 1290, z: -2380, yaw: 0.4 }, AT = [SEAT.x - Math.sin(SEAT.yaw) * 7, 0, SEAT.z - Math.cos(SEAT.yaw) * 7], VERA: Voice = { hz: 190, quick: 0.9 };

/** A bed sheet between two poles, a lantern behind it, and a goose. */
export function lantern(g: Game) {
  let goose: THREE.Object3D, lit = false, y = 0;
  g.quests.add({ id: 'lantern', name: 'Light on a sheet', what: 'Vera shows something on a bed sheet, once it is dark.', xp: 100, x: SEAT.x, z: SEAT.z });
  g.news.add({ id: 'lantern', ad: 'Bring nothing. I bring the sheet. After dark at the harbor. V.', head: 'GOOSE BRINGS DOWN THE HOUSE' });
  g.sites.add({ id: 'lantern', x: SEAT.x, z: SEAT.z, r: 120, build() {
    const S = new Shape(), B = new Shape(), root = new THREE.Group();
    y = g.world.surface(SEAT.x, SEAT.z).y; AT[1] = y + 1.6;
    for (const s of [-1.6, 1.6]) S.box(s, -0.3, 0, 0.05, 2.6, 0.05, 0x5a4a3a);
    S.box(0, 0, 0, 3.2, 2, 0.01, 0xf4efe2, M.FABRIC); B.ball(0, 0, 0.03, 0.35, 0.2, 0.01, 12, 0x2a2622);
    root.add(solid(S), (goose = solid(B))); root.position.set(AT[0], AT[1], AT[2]); root.rotation.y = SEAT.yaw;
    return { root, update: () => { goose.visible = lit; } };
  } });
  const say = (line: string) => talk(g, 'Vera', line, VERA, [AT[0], AT[2]]), start = async () => {
    if (!(await later(g, 'Vera', 'It needs the dark. Most good things do.', { night: true })) || g.act || !g.claims.take('sheet', 'vera')) return;
    show(g, {
      ...SEAT, y, title: 'Light on a sheet', length: 16,
      cues: [[0.5, () => say('Sit down. It starts when the moth is gone.')], [5, () => { lit = true; }], [11, () => say('That was the goose. Did you like the goose?')]],
      update: (_dt, t) => { goose.position.x = (ease(t, 5, 11) - 0.5) * 2.4; },
      view: (_dt, cam, t) => { lean(g, cam, AT, 3.2, 2, ease(t, 4, 6)); return false; },
      done: (full) => { lit = false; if (full) g.quests.complete('lantern'); },
    });
  };
  g.each.push(() => {
    const d = Math.hypot(g.player.x - SEAT.x, g.player.z - SEAT.z);
    if (d < 2 && !g.act && g.garage.walking && g.claims.free('sheet', 'vera')) g.prompts.offer({ label: 'Sit down', dist: d, act: () => { void start(); } });
  });
}
