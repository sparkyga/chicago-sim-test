import * as THREE from 'three';
import { hat } from '../anim/wardrobe';
import { talk, type Voice } from '../core/murmur';
import { paint } from '../game/art';
import type { Game } from '../game/game';
import { snowy } from '../game/news';
import { decalMaterial } from '../render/materials';
import { boater } from './extra/cast';
import { HIRE, LOT_AT, lot } from './extra/lot';
import { poster } from './extra/poster';
import { Premiere } from './extra/premiere';
import { CLEO, Shoot } from './extra/shoot';
import { pack, type Print, titleOf, unpack } from './extra/takes';
import { house } from './musicbox';
import { builder } from './musicbox/plan';

const DOT: Voice = { hz: 180, quick: 0.9 };
/** For the suites. */
export const now: { shoot: Shoot | null; premiere: Premiere | null } = { shoot: null, premiere: null };

/** Extra wanted: a silent comedy is shot on the lot at Byron and Western, and in the evening one sits in the Music Box and is in it. */
export function extra(g: Game) {
  hat({ id: 'boater', name: 'Straw boater', color: 0xeed79b, need: { quest: 'extra', text: 'Be in a silent film' } }, boater, { hair: 'over' });
  g.quests.add({
    id: 'extra', name: 'Extra wanted', xp: 300, x: HIRE.x, z: HIRE.z, look: [LOT_AT.x, LOT_AT.z - 1],
    what: 'They are shooting a silent film at Byron and Western. They need somebody who can fall down.', steps: ['The film opens at the Music Box tonight. Dot is expecting you.'], done: 'The film is at the Music Box. Cleo at Byron and Western would make another.',
  });
  const film = () => unpack(g.store.data.film), title = (p: Print) => titleOf(p.look), C = g.store.data.counts;
  g.news.add({ id: 'extra', ad: 'EXTRA WANTED. No lines. Bring own hat. Byron and Western.', head: (d) => { const p = unpack(d.film); return `'${p ? title(p) : 'THE EXTRA'}' OPENS. LION UNAVAILABLE FOR COMMENT.`; } });

  // ------------------------------------------------------------------ the lot --
  const L = lot(g, () => { void hire(); });
  let asking = false;
  const hire = async () => {
    if (g.act || asking) return; asking = true;
    try {
      const old = film(), say = (t: string) => { talk(g, 'Cleo', t, CLEO, [HIRE.x, HIRE.z]); };
      if (old) { if ((await g.ask('Cleo', 'Again? The first one is still running.', ['Shoot another one'])) !== 0) return; }
      else {
        if ((await g.ask('Cleo', 'You. Can you walk?', ['Yes', 'It depends'])) === null || g.act) return;
        if ((await g.ask('Cleo', 'Can you walk into things?', ['All the time', 'Never on purpose'])) === null) return; say('Hired. Somebody give them a hat.');
      }
      if (g.act || !g.garage.walking) return;
      now.shoot = new Shoot(g, [HIRE.x, HIRE.z], snowy(g) || g.stage.conditions.snow > 0.05 ? 1 : 0, (p) => { now.shoot = null; if (p) void keep(p); });
    } finally { asking = false; }
  };
  /** The new film goes to the theatre, unless the old one was better. */
  const keep = async (p: Print) => {
    if (film()) { const a = await g.ask('Cleo', 'The theatre takes one. Which is it?', ['Use the new one', 'Keep the old one'], 'Keep the old one'); if (a !== 0) return; }
    g.store.data.film = pack(p); C['extra:new'] = 1; g.quests.step('extra', 1); g.store.touch(); L.mend(); reel(null); letters();
    g.hud.announce(title(p), 'opens at the Music Box tonight');
  };

  // ----------------------------------------------------------------- the house --
  const letters = () => { const p = film(); if (!p) { house.board?.say(null); return; } const t = title(p), w = t.split(' '), n = Math.ceil(w.length / 2); house.board?.say([t, w.slice(0, n).join(' '), w.slice(n).join(' ') || 'TONIGHT']); };
  letters();
  /** The film on its reel. Made when it is asked for, thrown away when the player is gone. */
  let ready: { p: string; b: Premiere } | null = null;
  const reel = (p: Print | null) => { if (ready && (!p || ready.p !== g.store.data.film)) { ready.b.dispose(); ready = null; now.premiere = null; } if (p && !ready) { ready = { p: g.store.data.film, b: new Premiere(g, house.show!, p, () => { C['extra:new'] = 0; C['extra:shown'] = (C['extra:shown'] ?? 0) + 1; g.store.touch(); g.quests.complete('extra'); }) }; now.premiere = ready.b; } return ready?.b ?? null; };
  house.guest = {
    on: () => !!g.store.data.film,
    ask: async () => {
      const p = film(), dot = (t: string) => { talk(g, 'Dot', t, DOT); };
      if (!p) { dot('The print is at the laboratory. It has been there for a while.'); return 'goat'; }
      if (C['extra:new']) { dot('No ticket for you. You look taller on the poster.'); reel(p); return 'guest'; }
      const t = title(p), a = await g.ask('Dot', 'The goat, or you?', ['The goat', `${t[0]}${t.slice(1).toLowerCase()}`]); if (a === null) return null; if (a === 1) reel(p); return a === 1 ? 'guest' : 'goat';
    },
    bill: () => reel(film())!,
  };
  const door = builder().world(8, 0, 4);
  g.each.push(() => { if (ready && !g.act && Math.hypot(g.player.x - door[0], g.player.z - door[2]) > 120) reel(null); });

  // A poster in the lobby, over the first of the four, with a picture out of the film.
  const B = builder(), spot = B.world(4.47, 2.15, 0.372); let sheet: THREE.CanvasTexture | null = null, painted = '';
  g.sites.add({ id: 'extra-poster', x: spot[0], z: spot[2], r: 34, build() {
    sheet ??= paint(480, 700, () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.52), decalMaterial(sheet, 0.55)); m.material.userData.own = true; m.position.set(spot[0], spot[1], spot[2]); m.rotation.y = B.a; m.visible = false; const root = new THREE.Group(); root.add(m);
    return { root, update: () => { const p = g.quests.has('extra') ? film() : null; if (p && painted !== g.store.data.film && (house.show?.t ?? null) === null /* the stage is in use */) { painted = g.store.data.film; void poster(g, p, sheet!, ready?.p === painted ? ready.b.cinema : undefined); } m.visible = !!p && painted === g.store.data.film; } };
  } });
}
