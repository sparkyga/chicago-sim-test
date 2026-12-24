import * as THREE from 'three';
import { hat } from '../anim/wardrobe';
import { audio } from '../core/audio';
import { M, PANE } from '../game/art';
import type { Game } from '../game/game';
import { pick, SKIN, TOPS } from '../game/looks';
import { U } from '../render/materials';
import { geometry } from '../render/models';
import { People } from '../render/people';
import { Shape } from '../world/build/shape';
import { COUNT, Evening } from './cards/act';
import { faces } from './cards/deck';
import { glow, house } from './cards/house';
import { builder, DOOR, HOUSE, OLD, ROOM, YOURS } from './cards/plan';
import { Guests, keepsake, room } from './cards/room';
import { noise } from './cards/sounds';
import { Trick } from './cards/trick';
import { GLAZE, Prints } from './shows/kit';

/** For the suites. */
export const evenings: Evening[] = [];
/** The corner house at Halsted and Willow, and Leopold, who knows which card you think of. */
export function cards(g: Game) {
  const B0 = builder(), at = (x: number, y: number, z: number) => { const [X, Y, Z] = B0.world(x, y, z); return { x: X, y: Y, z: Z }; }, ring = (l: [number, number][]) => l.map(([x, z]) => { const p = at(x, 0, z); return [p.x, p.z] as [number, number]; }), box = (a: number, b: number, c: number, d: number) => ring([[a, b], [c, b], [c, d], [a, d]]), me = new Evening(g), counts = () => g.store.data.counts;
  evenings.push(me);
  g.world.clearing(box(-0.1, 0.12, HOUSE.long + 0.4, HOUSE.deep + 0.4), { trees: true, furniture: true, cars: false, buildings: true, doors: true, bare: true, swept: true });
  g.world.clearing(box(18.5, HOUSE.deep + 0.2, 29.5, HOUSE.deep + 5.2), { trees: true, furniture: false, cars: false }); // a tree stood right in front of the side door
  { const c = box(0.2, 0.2, HOUSE.long - 0.2, HOUSE.deep - 0.2); g.world.lower([Math.min(...c.map((p) => p[0])), Math.min(...c.map((p) => p[1])), Math.max(...c.map((p) => p[0])), Math.max(...c.map((p) => p[1]))], () => HOUSE.y - 0.12); }
  g.world.lamp(at(DOOR.x, 0, HOUSE.deep + 1.2).x, at(DOOR.x, 0, HOUSE.deep + 1.2).z, 5, 90);
  const pin = at(DOOR.x + 0.05, 0, HOUSE.deep + 2.1), look = at(DOOR.x + 0.05, 0, HOUSE.deep - 1.8);
  g.quests.add({ id: 'cards', name: 'Think of a card', xp: 200, x: pin.x, z: pin.z, look: [look.x, look.z], what: 'There is a card on the brick at Halsted and Willow. Somebody inside knows why.' });
  g.games.add({ id: 'cards', name: 'Three cards on the wall', say: (n) => `${n} ${n === 1 ? 'card' : 'cards'} on the wall`, x: pin.x, z: pin.z, look: [look.x, look.z], medals: [1, 2, 3], top: 5 });
  g.news.add({ id: 'cards', ad: 'MIND READER wanted. You know where.', head: 'DINER THINKS OF CARD. COOK NOT SURPRISED.' });
  hat({ id: 'visor', name: 'Dealer visor', color: 0x1f5a40, need: { count: COUNT.visor, text: '???' } }, (S, on) => {
    const { cos, sin, PI } = Math, n = 22, band = (a: number, y: number, o: number): [number, number, number] => [on.x + cos(a) * (on.ahead + o), on.y + y, sin(a) * (on.side + o)];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, b = ((i + 1) / (n * 2)) * PI * 2; S.quad(band(b, 0.032, 0.008), band(a, 0.032, 0.008), band(a, 0.062, 0.006), band(b, 0.062, 0.006), 0x1a1d1c, M.FABRIC, true); }
    for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * 2.5, b = ((i + 1) / n - 0.5) * 2.5, rim = (q: number): [number, number, number] => { const k = Math.max(0, cos((q / 1.25) * (PI / 2))) ** 0.6, p = band(q, 0.036 - 0.03 * k, 0.008); return [p[0] + 0.085 * k, p[1], p[2] * (1 + 0.1 * k)]; }; S.quad(band(b, 0.036, 0.008), band(a, 0.036, 0.008), rim(a), rim(b), 0x2f7a56, M.GLOSS, true); }
  }, { hair: 'over' });

  const middle = at(HOUSE.long / 2, 0, HOUSE.deep / 2), hall = at((ROOM.x0 + ROOM.x1) / 2, 0, HOUSE.deep / 2);
  /** The player's own card, on the brick beside the old one and on the ceiling. */
  const mine = () => { const c = counts()[COUNT.card]; return c ? { card: c - 1, when: counts()[COUNT.date] || Date.now() } : null; };
  let wall: THREE.Group | null = null, up: THREE.Group | null = null;
  const hang = () => {
    const m = mine(); if (!m) return;
    if (wall && !wall.children.length) { const p = keepsake(m.card, m.when, 0.133, true); p.rotation.set(0, -Math.PI / 2, 0); wall.add(p); }
    if (up && !up.children.length) { const p = keepsake(m.card, m.when, 0.2); up.add(p); }
  };
  me.kept = () => { if (me.hands) { const s = me.hands.trick.star; if (s && up && !up.children.length) s.on = false; } hang(); me.kissed = true; };

  g.sites.add({ id: 'cards-house', x: middle.x, z: middle.z, r: 'chunk', build() {
    const B = builder(), glass = new Shape(), clear = new Shape(), art = new Prints(1024, 512), far = new Shape(); house(B, glass, clear, art); glow(far); wall = new THREE.Group(); wall.position.set(YOURS.x, YOURS.y, HOUSE.deep + 0.012); wall.rotation.z = -0.06; const own = wall; hang();
    const see = new THREE.Mesh(geometry(clear.done()), PANE), light = new THREE.Mesh(geometry(far.done()), GLAZE); see.renderOrder = 3;
    return B.built({ extra: [new THREE.Mesh(geometry(glass.done()), GLAZE), art.mesh(), see, light, wall], update: () => { light.visible = !g.sites.live.has('cards-room'); hang(); }, dispose: () => { if (wall === own) wall = null; } });
  } });

  g.sites.add({ id: 'cards-room', x: hall.x, z: hall.z, r: 70, build() {
    const B = builder(), fine = !g.hud.touch, map = faces(fine), art = new Prints(1024, 512), people = new People(6, 60, 40), F = room(B, art, map, fine), look = g.store.data.look, top = pick(TOPS, look.top), K = new Trick(people, map, me.env, pick(SKIN, look.skin).color, top.color), guests = new Guests(people), extra = new THREE.Group(), eye = new THREE.Vector3(), cam = new THREE.Vector3();
    up = new THREE.Group(); up.position.copy(K.top); { const n = new THREE.Vector3(0, -1, 0), y = new THREE.Vector3(1, 0, -0.12).normalize(); up.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, y, new THREE.Vector3().crossVectors(n, y))); } const own = up; hang();
    const lit = at((ROOM.x0 + HOUSE.long) / 2, 0, HOUSE.deep / 2), room0 = { x: lit.x, z: lit.z, a: HOUSE.a, hx: (HOUSE.long - ROOM.x0) / 2 - 0.02, hz: HOUSE.deep / 2 - 0.12, y0: HOUSE.y - 0.03, y1: HOUSE.y + ROOM.top + 0.03, color: 0xffdcae, level: 0.62, keep: 0.06 };
    const H = { trick: K, extra, up: (s: number) => { guests.up = s; }, old: F.old }; me.hands = H; let ajar = 0, fork = 1.5, slow = 0;
    return B.built({
      extra: [F.still, F.leaf, F.ceiling, F.old.mesh, art.mesh(), K.root, people.root, extra, up], rooms: [room0],
      update: (dt, dist) => {
        K.root.visible = people.root.visible = dist < 45; if (dist > 45 && !me.act) return;
        const day = 1 - U.uNight.value; room0.keep = 0.05 + 0.1 * day; me.eyes(eye); slow += dt; if (me.act || dist < 9 || slow > 0.045) { K.update(Math.min(0.1, slow), eye); slow = 0; } guests.update(dt); const c = g.stage.camera.position, l = B0.local(c.x, c.y, c.z); people.update(cam.set(l[0], l[1], l[2])); hang();
        const [px, py, pz] = B0.local(g.player.x, g.player.y, g.player.z), close = Math.abs(py) < 1.2 && Math.hypot(px - DOOR.x, pz - HOUSE.deep + 0.1) < 1.6, was = ajar; ajar += Math.max(-dt * 1.5, Math.min(dt * 3, (close ? 1 : 0) - ajar)); F.leaf.rotation.y = 1.45 * ajar * ajar * (3 - 2 * ajar); if (was === 0 && ajar > 0 && dt > 0) noise('door', audio.near(g.player.x, g.player.z, 9));
        if (dt > 0 && (fork -= dt) < 0) { fork = 0.7 + Math.random() * 3.4; const w = g.inside === room0 ? 1 : 0.15 * audio.near(hall.x, hall.z, 14); if (w > 0.03) noise(Math.random() < 0.75 ? 'fork' : 'glass', w * (0.4 + 0.6 * Math.random())); }
      },
      dispose: () => { if (me.act) me.stand(); if (me.hands === H) me.hands = null; if (up === own) up = null; me.notes.clear(); people.dispose?.(); },
    });
  } });
  g.each.push((dt) => { me.offers(dt); });
  // The old card: whoever gets up there can pull at it.
  const old = at(OLD.x, OLD.y, HOUSE.deep); let pulls = 0;
  g.each.push(() => { const P = g.player; if (g.act || Math.abs(P.x - old.x) > 3 || Math.abs(P.z - old.z) > 3) return; const d = Math.hypot(P.x - old.x, P.y + 1.3 - old.y, P.z - old.z); if (d < 1.7) g.prompts.offer({ label: 'Pull at the card', dist: d, act: () => { noise('peel', 0.6); g.hud.say(['It does not come off.', 'It still does not come off.', 'It has been here longer than you.'][Math.min(2, pulls++)]); } }); });
}
