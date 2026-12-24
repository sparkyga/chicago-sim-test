import type { Game } from '../../game/game';
import { byId, IDLE, Vehicle, type Drive } from '../../game/vehicles';
import { Smoke } from '../../render/smoke';
import { MID } from '../../game/flight';
import * as THREE from 'three';
import { BEACH, Crowd } from './crowd';

/** A weekend in August: people on the sand, and a red biplane that does its round over the water in front of them. */
const WAY: { x: number; z: number; y: number; do?: 'loop' | 'roll' | 'edge' }[] = [
  { x: 2520, z: 380, y: 26 }, { x: 2360, z: 300, y: 22, do: 'loop' }, { x: 2180, z: 150, y: 40 }, { x: 2230, z: -120, y: 60 }, { x: 2480, z: -160, y: 45 }, { x: 2620, z: 60, y: 14, do: 'edge' },
  { x: 2620, z: 330, y: 7 }, { x: 2840, z: 560, y: 40 }, { x: 2860, z: 260, y: 55, do: 'roll' }, { x: 2740, z: 100, y: 45 },
];
const DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });

/** Friday to Sunday in August, from ten to seven, and not in a storm. */
export function showtime(date: Date, wet = 0) {
  const p = Object.fromEntries(DAY.formatToParts(date).map((q) => [q.type, q.value])), h = Number(p.hour);
  return p.month === '8' && ['Fri', 'Sat', 'Sun'].includes(p.weekday) && h >= 10 && h < 19 && wet < 0.5;
}

export function show(g: Game) {
  let crowd: Crowd | null = null, v: Vehicle | null = null, smoke: Smoke | null = null, i = 0, clock = 0, on = false, cool = 0;
  const a = new THREE.Vector3(), stop = () => { crowd?.dispose(); if (v) { v.dispose(); } smoke?.points.removeFromParent(); smoke?.points.geometry.dispose(); (smoke?.points.material as THREE.Material | undefined)?.dispose(); crowd = v = smoke = null; };
  g.each.push((dt) => {
    if (!dt) return;
    const P = g.player, near = Math.hypot(P.x - BEACH.x, P.z - BEACH.z) < 620;
    if ((clock -= dt) <= 0) { clock = 1; const c = g.stage.conditions; on = showtime(c.time, Math.max(c.rain, c.snow)) && g.settings.life > 0; }
    // A game with a crowd of its own, or a race, has the beach to itself.
    const busy = !!g.act?.drives;
    if (!on || !near || busy || !g.settled || !g.world.isReady(BEACH.x, BEACH.z, 40)) { if (crowd) stop(); return; }
    if (!crowd) {
      crowd = new Crowd(g); v = new Vehicle(byId('plane'), g.world); smoke = new Smoke(); g.stage.scene.add(v.model.root, smoke.points);
      const s = WAY[0]; v.place(s.x, s.y, s.z, 1.2); v.flight!.launch(46); v.live = true; v.age = 1; i = 1;
    }
    const p = v!, f = p.flight!, w = WAY[i], d = Math.hypot(w.x - p.x, w.z - p.z), q: Drive = { ...IDLE, fwd: 0.5 };
    cool -= dt;
    if (!f.trick) { f.aimYaw = Math.atan2(p.x - w.x, p.z - w.z); f.aimPitch = Math.max(-0.5, Math.min(0.5, Math.atan2(w.y - p.y, Math.max(40, d)))); }
    // Close to the point: do what is due there, then on to the next.
    if (d < 45 && !f.trick) { if (w.do && cool <= 0 && f.v > 38) { cool = 6; q.trick = true; q.up = w.do === 'loop' ? 1 : 0; } i = (i + 1) % WAY.length; }
    if (f.trick?.kind === 'edge' && f.trick.held) q.trick = WAY[(i + WAY.length - 1) % WAY.length].do === 'edge' && f.trick.t < 2;
    if (p.grounded) { f.launch(46); p.y += 6; }
    p.update(dt, q);
    for (const n of f.news.splice(0)) if (n.what === 'loop' || n.what === 'roll') crowd.cheer(n.what === 'loop' ? 0.5 : 0.3);
    a.set(-1.2, MID - 0.55, 0).applyQuaternion(p.model.root.quaternion).add(p.model.root.position);
    smoke!.to(a.x, a.y, a.z, Math.floor(g.stage.conditions.time.getTime() / 1000) % 40 < 26); smoke!.update(dt, g.stage.renderer.domElement.height, g.stage.conditions.wind);
    crowd.update(dt, p);
  });
}
