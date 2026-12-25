import * as THREE from 'three';
import { audio } from '../core/audio';
import { part } from '../core/part';
import { PROP } from '../game/art';
import type { Game } from '../game/game';
import { U } from '../render/materials';
import { geometry } from '../render/models';
import { folk, People, WEAR } from '../render/people';
import { Shape } from '../world/build/shape';
import { block, Board, CANOPY, theatre } from './musicbox/front';
import { BOOTH, builder, CONSOLE, floorAt, FRONT_Y, HOUSE, IN, MID, PER_ROW, ROWS, seatAt, STAGE } from './musicbox/plan';
import { type Bill, Show, TAKEN } from './musicbox/show';
import { dice, door, GLAZE, Prints, roomy, Slow } from './shows/kit';

/** What comes when somebody is near: the hall, what is in it, and the lobby. */
const FILM = part(() => import('./musicbox/film'), (m) => m), LOBBY = part(() => import('./musicbox/lobby'), (m) => m), CROWD = part(() => import('./musicbox/audience'), (m) => m), SKY = part(() => import('./musicbox/sky'), (m) => m), HALL = part(() => import('./musicbox/hall'), (m) => m);

/** Another film that can be seen here, brought by another module. */
export interface Guest {
  /** Is there one, and may it be shown? */
  on: () => boolean;
  /** Dot says something about it and may ask which film it is to be. Null when the player walks away. */
  ask: () => Promise<'guest' | 'goat' | null>;
  /** Made ready while the player is on the way to a seat, and asked for when they sit down. */
  bill: () => Bill;
}
/** The house, for whoever has a film: the letters over the door, the show, and the film itself. */
export const house: { show: Show | null; board: Board | null; guest: Guest | null } = { show: null, board: null, guest: null };

/** Music Box Theatre, 3733 North Southport Avenue. */
export function musicbox(g: Game) {
  const B0 = builder(), show = new Show(g), at = (x: number, y: number, z: number) => { const [X, Y, Z] = B0.world(x, y, z); return { x: X, y: Y, z: Z }; };
  const middle = at(MID, 0, 18), front = at(6, 0, 4), ring = (o: [number, number][]) => o.map(([x, z]) => { const p = at(x, 0, z); return [p.x, p.z] as [number, number]; });
  { const p = at(-1.4, 0, 4.1); door('musicbox', 'movie', p.x, p.z, 36); } // under the marquee, so the nearest open sky is in front of the doors
  g.world.clearing(ring([[-6, -1.2], [-6, 62], [40, 62], [40, -1.2]]), { trees: true, furniture: false, cars: false });
  g.world.clearing(ring([[-9, -2], [-9, 10], [0, 10], [0, -2]]), { trees: true, furniture: true, cars: true });

  /** Where the player and the camera are, in the frame of the house. */
  const both = (f: (x: number, y: number, z: number) => boolean) => { const P = g.player, c = g.stage.camera.position; return [f(...B0.local(P.x, P.y, P.z)), f(...B0.local(c.x, c.y, c.z))]; };
  /** Nothing of the street can be seen from the rows, and the hall only through the doors. */
  const deep = () => both((x, y, z) => x > 17.9 && x < 35.5 && z > 8 && z < 36.6 && y > -1 && y < 11).every((v) => v);
  const seen = () => both((x, y, z) => (y > 11 ? false : x > 1 ? x < 36 && z > 0 && z < 37 : z > 0.4 - 0.16 * (2 - x) && z < 7.8 + 0.4 * (2 - x))).some((v) => v);

  // Flats, shops and roofs, then the street front in the same moment. Next shows are at every quarter of an hour, by the clock in Chicago.
  const board = new Board(); house.show = show; house.board = board;
  g.sites.add({ id: 'musicbox', x: front.x, z: front.z, r: 'chunk', build() {
    const B = builder(), glass = new Shape(), art = new Prints(1100, 160);
    roomy(B.draw, 44000);
    block(B, glass, art);
    const out = B.built({ extra: [new THREE.Mesh(geometry(glass.done()), GLAZE), art.mesh(0.12)], update: () => { out.root!.visible = !deep(); } });
    return out;
  } }, { id: 'musicbox-front', x: front.x, z: front.z, r: 'chunk', build() {
    const B = builder();
    roomy(B.draw, 34000);
    board.next = ''; board.tick(new Date()); // drawn again now that the lettering has loaded
    const extra = theatre(B, board), mid = at((CANOPY.x0 + 2.0) / 2, 0, (CANOPY.z0 + CANOPY.z1) / 2);
    const under = { x: mid.x, z: mid.z, a: HOUSE.a, hx: (2.0 - CANOPY.x0) / 2, hz: (CANOPY.z1 - CANOPY.z0) / 2, y0: HOUSE.y - 0.9, y1: HOUSE.y + 3.2, color: 0xffdca0, level: 0.3, keep: 0.46 };
    let clock = 0;
    const out = B.built({ extra, rooms: [under], update: (dt) => {
      out.root!.visible = !deep();
      under.level = 0.30 + 0.5 * U.uNight.value;
      under.x = show.playing ? mid.x + 9e4 : mid.x; // only three rooms are lit at a time, and during a show the organ needs one
      if ((clock -= dt) <= 0) { clock = 5; board.tick(new Date()); }
    } });
    return out;
  } });

  g.sites.add({ id: 'musicbox-lobby', x: front.x, z: front.z, r: 85, files: [LOBBY], build() {
    const B = builder(), art = new Prints(660, 256), lit = new Prints(1010, 900);
    roomy(B.draw, 26000);
    const extra = LOBBY.it!.lobby(B, art, lit), mid = at(9.37, 0, 4.06);
    return B.built({ extra: [...extra, art.mesh(), lit.mesh(0.55)], rooms: [{ x: mid.x, z: mid.z, a: HOUSE.a, hx: 7.36, hz: 3.85, y0: HOUSE.y - 0.3, y1: HOUSE.y + 4.0, color: 0xffdfae, level: 0.62, keep: 0.1 }] });
  } });

  const plaster = new Slow(function* () { const B = builder(); roomy(B.draw, 74000); roomy(B.thin, 15000); return { B, ...(yield* HALL.it!.auditorium(B, show.house, show.pipes)) }; });
  g.sites.add({ id: 'musicbox-hall', x: middle.x, z: middle.z, r: 62, files: [HALL, FILM, CROWD, SKY], build() {
    const { B, walls, green, mat, lamps } = plaster.take(), film = new FILM.it!.Film();
    const seats = new THREE.InstancedMesh(geometry(HALL.it!.seatShape(false).done()), PROP, ROWS * PER_ROW), open = new THREE.InstancedMesh(geometry(HALL.it!.seatShape(true).done()), PROP, TAKEN.length + 2);
    const left = HALL.it!.drape(mat, lamps, 1), right = HALL.it!.drape(mat, lamps, -1), dust = SKY.it!.beam([MID, 5.6, IN.z0 + 0.5], show.lamp), sky = new THREE.Mesh(SKY.it!.skyGeometry(), SKY.it!.nightSky(show.dark));
    const pic = new THREE.MeshBasicMaterial({ map: film.map }), screen = new THREE.Mesh(new THREE.PlaneGeometry((STAGE.high * 4) / 3, STAGE.high), pic);
    pic.userData.own = true;
    screen.position.set(MID, STAGE.low + STAGE.high / 2, STAGE.screen); screen.rotation.y = Math.PI;
    screen.visible = false;
    film.blank();
    const c = at((IN.x0 + IN.x1) / 2, 0, 18.5), room = { x: c.x, z: c.z, a: HOUSE.a, hx: 9.45, hz: 18.35, y0: HOUSE.y - 0.4, y1: HOUSE.y + 11.6, color: 0xffdcae, level: 0.32, keep: 0 };
    const o = at(CONSOLE.x, 0, CONSOLE.z + 0.65), organ = { ...room, x: o.x, z: o.z, hx: 1.35, hz: 1.15, y1: HOUSE.y + 2.4 };
    show.hands = { seats, open, left, right, beam: dust, screen, room, organ, film, picture: (m) => { if (pic.map !== m) { pic.map = m; pic.needsUpdate = true; } } };
    show.furnish(show.hands);
    // The organist, and a few people who came for the goat.
    const crowd = new People(TAKEN.length + 1, 60, 45), r = dice(19), yaw = B.yaw(0, 1);
    const player = crowd.add({ ...at(CONSOLE.x, FRONT_Y, CONSOLE.z + 0.14), yaw, mode: 'sit', seat: 0.45, motion: CROWD.it!.organist(0.45, () => show.organ), folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x26262c, low: 0x26262c, accent: 0x7a1a20, wear: 0 }, phase: 0.3 });
    const came = [];
    for (const [row, k] of TAKEN) { const s = seatAt(row, k), f = folk(r); f.wear &= WEAR.longHair | WEAR.skirt; came.push(crowd.add({ ...at(s.x, floorAt(s.z), s.z - 0.04), yaw: yaw + (r() - 0.5) * 0.12, mode: 'sit', scale: 0.95 + r() * 0.08, folk: f, phase: r() })); }
    const audience = new CROWD.it!.Audience(g, came);
    crowd.root.name = 'musicbox-crowd'; g.stage.scene.add(crowd.root);
    const home = { x: player.x, z: player.z };
    let sway = 0;
    const out = B.built({
      extra: [walls, green, seats, open, left, right, sky, screen, dust], rooms: [room, organ],
      update: (dt) => {
        show.update(dt);
        if (!(crowd.root.visible = out.root!.visible = seen())) return;
        seats.visible = open.visible = both((x) => x > 16.4).some((v) => v); // the low wall hides them from the lobby
        sway += dt;
        const k = show.organ ? 1 : 0, s = Math.sin(sway * 6.9) * 0.035 * k; // rocks along the bench in time
        player.x = home.x + s * Math.cos(yaw); player.z = home.z - s * Math.sin(yaw); player.yaw = yaw + s * 1.6;
        audience.update(dt, show.film, show.playing, show.claps, show.bill?.jokes, show.bill?.after && show.since > 1.1 ? show.taken : null);
        crowd.update(g.stage.camera.position);
      },
      dispose: () => { show.hands = null; crowd.root.removeFromParent(); crowd.dispose(); film.map.dispose(); },
    });
    return out;
  } });

  // The booth.
  const clerk = at(1.05, 0.02, BOOTH.z);
  let ticket = false, other = false;
  g.locals.add({
    id: 'dot', name: 'Dot', job: 'ticket clerk', x: clerk.x, y: clerk.y, z: clerk.z, yaw: B0.yaw(-1, 0), does: 'tickets', when: () => g.sites.live.has('musicbox-lobby'), // not before there is a floor
    folk: { skin: 0xd9a27c, hair: 0x6b6a72, top: 0x7a2a34, low: 0x2c2c34, accent: 0xd6a441, wear: WEAR.vest | WEAR.longHair },
    lines: [
      'The clouds on the ceiling move. Nobody has ever been rained on.',
      'The organ comes before the film. It’s older than my knees and in better shape.',
      'The goat had a ticket too. That’s all I’ll say about the plot.',
      'Opened in 1929. A bad year for nearly everything else.',
      'Sit in the middle if you want the picture. Sit at the side if you want the organ.',
      'People ask if the trees up there are real. The walls aren’t real either, dear.',
    ],
  });

  g.each.push(() => {
    const P = g.player, far = Math.hypot(P.x - middle.x, P.z - middle.z);
    if (far < 150) { if (!HALL.it) HALL.come().catch(() => {}); else if (!show.hands) plaster.step(3); } else if (far > 260) plaster.drop();
    if (far > 60 || g.act || !g.garage.walking) return;
    const [x, y, z] = B0.local(P.x, P.y, P.z);
    const guest = house.guest?.on() ? house.guest : null;
    if ((!ticket || guest) && x > -2.6 && x < 3.2 && Math.abs(y) < 0.8) {
      const d = Math.hypot(x - BOOTH.x, z - BOOTH.z), goat = () => { ticket = true; other = false; audio.play('ching', 0.7); g.hud.line('Dot', 'One for the goat. It’s good all day. Sit anywhere, the show waits for you.', 5.5); };
      if (d < 2.4) g.prompts.offer({ label: ticket ? 'Change the film' : 'Buy a ticket', dist: d * 0.5, act: () => { if (!guest) goat(); else void guest.ask().then((w) => { if (w === 'goat') goat(); else if (w) ticket = other = true; }); } });
    }
    if (x > IN.x0 && x < IN.x1 && z > 4.6 && z < 29.6 && y > -0.4 && y < 1.6 && show.hands) {
      const s = show.seat(x, z, 1.05);
      if (s && g.claims.free('musicbox', 'film')) g.prompts.offer({ label: 'Take a seat', dist: s.d + 0.2, act: () => { if (ticket) show.start(s.row, s.k, other && guest ? guest.bill() : null); else { audio.play('nope', 0.5); g.hud.say('You need a ticket. Dot sells them at the street doors.'); } } });
    }
  });
}
