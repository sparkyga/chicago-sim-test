import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { CHESS } from './monuments';
import { RAT, TOTO } from './parks';
import { RINGS, rung } from '../gap/bell';
import { warm } from './kit';
import { BELL } from './west';

/** A small thing to do beside something. It pays 5 XP the first time and nothing after that. */
interface Small { id: string; x: number; z: number; r: number; label: string; when?: () => boolean; act: () => void }

export function acts(g: Game) {
  const C = g.store.data.counts, done = (id: string) => !!C[id];
  const pay = (id: string, why: string) => { if (done(id)) return; C[id] = 1; g.progress.gain(5, why); };
  let asking = false;
  const chess = async () => {
    asking = true;
    const i = await g.ask('A game left standing', 'White to move. One move ends it.', ['Rook to the far row', 'Rook takes a pawn', 'King steps forward']);
    asking = false;
    if (i === null) return;
    audio.play('click');
    if (i === 0) { pay(CHESS.id, 'Checkmate'); return; }
    g.hud.say(i === 1 ? 'No pawn is in the rook’s way. Look again.' : 'Legal, and the game goes on forever.', 4);
  };
  const L: Small[] = [
    { id: 'ext:toto', x: TOTO[0], z: TOTO[1], r: 1.9, label: 'Rub Toto’s nose', act: () => { audio.hiss(2600, 2, 0.05, 0.09); audio.hiss(3000, 2, 0.05, 0.09, 0.14); if (done('ext:toto')) g.hud.say('Still lucky', 2); pay('ext:toto', 'Rubbed Toto’s nose'); } },
    { id: 'ext:coin', x: RAT[0], z: RAT[1], r: 1.9, label: 'Leave a coin', when: () => !done('ext:coin'), act: () => { audio.tone(3100, 0.09, 0.22); audio.tone(4200, 0.05, 0.16, 'sine', 0.09); audio.tone(3300, 0.05, 0.14, 'sine', 0.17); pay('ext:coin', 'Left a coin for the rat'); } },
    { id: 'ext:drink', x: 1707.55, z: 870.94, r: 1.9, label: 'Drink from the fountain', when: warm, act: () => { audio.hiss(1500, 0.8, 0.12, 0.7, 0, 0.1); audio.hiss(700, 1.5, 0.08, 0.5, 0.35, 0.1); if (done('ext:drink')) g.hud.say('Cold', 2); pay('ext:drink', 'Drank at the Fountain Girl'); } },
    { id: 'ext:bell', x: BELL[0], z: BELL[1], r: 2, label: 'Ring the bridge bell', when: () => !RINGS.busy, act: () => { for (const [f, v, d] of [[784, 0.2, 2.6], [1568, 0.1, 1.8], [2093, 0.07, 1.2], [3270, 0.04, 0.7]]) audio.tone(f, v, d, 'sine', 0, 0.003); pay('ext:bell', 'Rang the bridge bell'); for (const f of rung) f(); } },
    { id: CHESS.id, x: CHESS.x, z: CHESS.z, r: 1.7, label: 'Look at the chess board', when: () => !done(CHESS.id) && !asking, act: () => { void chess(); } },
  ];
  g.each.push(() => {
    if (!g.settled || !g.input.active || g.act || !g.garage.walking || g.player.swimming) return;
    const P = g.player;
    for (const s of L) {
      const d = Math.hypot(s.x - P.x, s.z - P.z);
      if (d < s.r && Math.abs(P.y - g.world.floor(s.x, s.z, P.y + 0.5).y) < 1.2 && (!s.when || s.when())) g.prompts.offer({ label: s.label, dist: d, act: s.act });
    }
  });
}
