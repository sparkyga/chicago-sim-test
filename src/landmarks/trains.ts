import type { Game } from '../game/game';
import { Fleet } from './trains/fleet';
import { HEADWAY, Line } from './trains/line';
import { PLANS } from './trains/plans';
import { clearStation, Station } from './trains/station';
import { makeWay } from './trains/track';

/** The L: trains, stations and riding. */
export function trains(g: Game) {
  const lines = g.atlas.trains.map((r, i) => new Line(r, i)), stations = PLANS.map((p) => new Station(p, lines)), byId = new Map(stations.map((s) => [s.plan.id, s]));
  makeWay(g, lines);
  for (const l of lines) l.schedule(stations.filter((s) => s.tracks.has(l.index)).map((s) => ({ id: s.plan.id, name: s.plan.name, s: s.stopOf(l.index) })).sort((a, b) => a.s - b.s), [19, 19, 22, 22, 20, 20][l.index]);
  const fleet = new Fleet(g, lines);
  fleet.sideAt = (l, h) => byId.get(l.halts[h].id)!.sideOf(l.index);
  for (const st of stations) { clearStation(g, st); g.sites.add({ id: `station:${st.plan.id}`, x: st.plan.x, z: st.plan.z, r: 'chunk', build: () => st.shell() }); }
  g.stage.scene.add(fleet.root);
  g.each.push((dt) => { fleet.clock += dt; fleet.update(dt); });
  Object.assign(g, { trains: { fleet, lines, stations, HEADWAY } });
}
