import type { StreetLife } from './street/life';
import type { Game } from '../game/game';
import { WEAR } from '../render/people';
import { Crowd } from './trains/crowd';
import { Flatcar } from './trains/flatcar';
import { Fleet } from './trains/fleet';
import { Guard } from './trains/guard';
import { HEADWAY, Line } from './trains/line';
import { mouths } from './trains/mouths';
import { PLANS } from './trains/plans';
import { Presence } from './trains/presence';
import { Ride } from './trains/ride';
import { clearStation, forecourt, OWN, Station } from './trains/station';
import { makeWay } from './trains/track';
import { WindowSeat } from './trains/window';

/** The L: trains, stations and riding. */
const OVER = { x: 0, y: 0, z: 0, a: 0, p: 0 }, overhead = { x: 0, y: 0, z: 0 };
export function trains(g: Game) {
  const lines = g.atlas.trains.map((r, i) => new Line(r, i)), stations = PLANS.map((p) => new Station(p, lines, (x, z) => g.world.surface(x, z).y)), byId = new Map(stations.map((s) => [s.plan.id, s]));
  makeWay(g, lines, stations);
  mouths(g, lines);
  for (const l of lines) l.schedule(stations.filter((s) => s.tracks.has(l.index)).map((s) => ({ id: s.plan.id, name: s.plan.name, s: s.stopOf(l.index) })).sort((a, b) => a.s - b.s), [21, 21, 24, 24, 22, 22][l.index]);
  // The Brown Line to Kimball crosses both Red tracks north of Belmont on the level. These offsets keep trains from meeting there, with at least six seconds to spare, and spread their arrivals. The suite `crossing` says which ones do, should the tracks change.
  [0, 10, 104, 137, 0, 0].forEach((p, i) => { lines[i].phase = p; });
  const fleet = new Fleet(g, lines), ride = new Ride(g, fleet, (id) => byId.get(id)!), guard = new Guard(g, fleet, stations), crowd = new Crowd(g, fleet, stations), presence = new Presence(g, fleet), seat = new WindowSeat(g, fleet, ride, crowd, (id) => byId.get(id)!), flat = new Flatcar(g, fleet, stations, ride, crowd);
  ride.taken = (tr, car, seat) => crowd.seated(tr, car, seat);
  g.pastime.platform = (x, y, z) => stations.some((s) => Math.abs(x - s.plan.x) < 130 && Math.abs(z - s.plan.z) < 130 && s.plan.plats.some((p) => { const [X, Z] = s.local(x, z); if (X < p.from || X > p.to || Math.abs(s.height(p, X, Z) - y) > 0.4) return false; const [a, b] = s.span(p, X); return Z > a - 0.1 && Z < b + 0.1; }));
  fleet.sideAt = (l, h) => byId.get(l.halts[h].id)!.sideOf(l.index);
  for (const st of stations) {
    const { id, x, z } = st.plan;
    clearStation(g, st); OWN[id]?.clear(g, st);
    forecourt(g.world, st);
    g.sites.add({ id: `station:${id}`, x, z, r: 'chunk', build: () => st.shell() }, { id: `station:${id}:near`, x, z, r: 130, build: () => st.detail(g, () => fleet.clock) });
  }
  const belmont = byId.get('belmont')!, [ax, az] = belmont.world(9.3, -1.6);
  g.locals.add({
    id: 'belmont-attendant', name: 'Denise', job: 'station attendant', x: ax, z: az, y: belmont.plan.floor, yaw: belmont.yaw(1, 0.25), does: 'radio', scale: 0.98,
    folk: { skin: 0x9a6038, hair: 0x1f1a19, top: 0x38465a, low: 0x38465a, accent: 0xc9d455, wear: WEAR.vest | WEAR.longHair },
    lines: [
      'Up the stairs, in through any open door, off wherever you like. That’s the whole training.',
      'Red Line on the inside tracks, Brown Line on the outside. Pick wrong and you still see something.',
      'Howard is north, 95th is south. Kimball is northwest, eventually.',
      'A train every two or three minutes. People still run for this one.',
      'Stay behind the blue strip. If you do end up on the tracks, the operator honks and you climb back up. Embarrassing, not fatal.',
      'Lost and found has forty-one gloves. All left ones.',
    ],
  });
  g.stage.scene.add(fleet.root);
  let arrived: Station | null = null, next: Station | null = null, look = 0;
  g.each.push((dt) => {
    // Build the next station on the way there, a little per frame.
    if ((look -= dt) <= 0) { const P = g.player, far = (s: Station) => Math.hypot(s.plan.x - P.x, s.plan.z - P.z); look = 0.7; next = stations.filter((s) => far(s) < 1100 && !g.sites.live.has(`station:${s.plan.id}`)).sort((a, b) => far(a) - far(b))[0] ?? null; for (const s of stations) if (far(s) > 1150) s.forget(); }
    next?.work(2, !!g.world.chunkAt(next.plan.x, next.plan.z));
    // Until the first ride, say once per visit where the stairs are.
    if (arrived && g.settled) { if (!g.store.data.quests.lride) g.hud.say(arrived.plan.gates ? 'The stairs to the trains are inside, past the gates' : 'The stairs to the trains are right beside the station house', 6); arrived = null; }
    // A ride waits while a menu is open.
    const d = ride.on && !g.input.active ? 0 : dt;
    const t = ride.trip;
    fleet.clock += d;
    crowd.mine = t;
    crowd.begin(d);
    fleet.update(d);
    // Some of the people in the street look up when one goes over their heads.
    const D = (g as Game & { street?: StreetLife }).street?.walkers?.doings; if (D) { let best = 38; D.loud = null; for (const tr of fleet.list) if (tr.near < best && tr.v > 3) { best = tr.near; tr.line.car(tr.s, OVER); overhead.x = OVER.x; overhead.y = OVER.y + 2; overhead.z = OVER.z; D.loud = overhead; } }
    flat.update(d);
    crowd.end(d);
    ride.update(d);
    seat.update(d);
    guard.update(d, t?.tr ?? null);
    presence.update(d, ride.trip, t?.deck ? flat.noise : 0);
  });
  // The map puts visitors on the pavement in front of a station, not under the track.
  const go = g.goTo.bind(g);
  g.goTo = (x, z, o = {}) => {
    const st = stations.find((s) => { const [a, b] = s.local(x, z); return Math.abs(b) < 11 && s.plan.plats.some((p) => a > p.from - 12 && a < p.to + 12); });
    if (!st) { go(x, z, o); return; }
    const [dx, dz] = st.world(...(st.plan.stand ?? st.plan.door)), [lx, lz] = st.world(...st.plan.look);
    go(dx, dz, { yaw: Math.atan2(dx - lx, dz - lz), face: [lx, lz] }); // from where one really lands, which can be a step to the side
    arrived = st;
  };
  Object.assign(g, { trains: { fleet, lines, stations, ride, guard, crowd, presence, seat, flat, HEADWAY } });
}
