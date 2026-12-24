import type { Game } from '../../game/game';
import { byId, IDLE, Vehicle, type Drive } from '../../game/vehicles';
import { Smoke } from '../../render/smoke';
import { MID } from '../../game/flight';
import * as THREE from 'three';
import { BEACH, Crowd, over } from './crowd';

/** A weekend in August: people on the sand, two pylons on the water, and a red biplane that does its round in front of them. Metres along the line, metres farther out than the line, height; at the point, or a little before it, a trick. */
const WAY: { s: number; d: number; y: number; do?: 'loop' | 'roll' | 'edge' | 'over'; smoke?: boolean }[] = [
  { s: -300, d: 30, y: 26, smoke: true }, { s: -150, d: 2, y: 9, smoke: true }, { s: -62, d: 0, y: 9, do: 'edge', smoke: true }, { s: 70, d: 0, y: 12, smoke: true }, { s: 200, d: 20, y: 34, do: 'roll', smoke: true }, { s: 380, d: 90, y: 78 },
  { s: 330, d: 260, y: 88 }, { s: 200, d: 170, y: 52 }, { s: 90, d: 45, y: 26, smoke: true }, { s: 30, d: 28, y: 24, do: 'loop', smoke: true }, { s: -130, d: 30, y: 26, do: 'over', smoke: true }, { s: -300, d: 80, y: 50 }, { s: -450, d: 190, y: 74 }, { s: -420, d: 40, y: 48 },
];
const DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });

/** Friday to Sunday in August, from ten to seven, and not in a storm. */
export function showtime(date: Date, wet = 0) {
  const p = Object.fromEntries(DAY.formatToParts(date).map((q) => [q.type, q.value])), h = Number(p.hour);
  return p.month === '8' && ['Fri', 'Sat', 'Sun'].includes(p.weekday) && h >= 10 && h < 19 && wet < 0.5;
}

export function show(g: Game) {
  let crowd: Crowd | null = null, v: Vehicle | null = null, smoke: Smoke | null = null, i = 0, clock = 0, on = false, cool = 0, held = 0;
  const a = new THREE.Vector3(), stop = () => { crowd?.dispose(); if (v) v.dispose(); if (smoke) { smoke.points.removeFromParent(); smoke.points.geometry.dispose(); (smoke.points.material as THREE.Material).dispose(); } crowd = v = smoke = null; };
  g.each.push((dt) => {
    if (!dt) return;
    const P = g.player, near = Math.hypot(P.x - BEACH.x, P.z - BEACH.z) < 620;
    if ((clock -= dt) <= 0) { clock = 1; const c = g.stage.conditions; on = showtime(c.time, Math.max(c.rain, c.snow)) && g.settings.life > 0; }
    // A game with a crowd of its own, or a race, has the beach to itself.
    if (!on || !near || !!g.act?.drives || !g.settled || !g.world.isReady(BEACH.x, BEACH.z, 40)) { if (crowd) stop(); return; }
    if (!crowd) {
      crowd = new Crowd(g); v = new Vehicle(byId('plane'), g.world); smoke = new Smoke(1.9); g.stage.scene.add(v.model.root, smoke.points);
      const [x, z] = over(WAY[0].s, WAY[0].d); v.place(x, WAY[0].y, z, Math.atan2(-0.8, -0.597)); v.flight!.launch(48); v.live = true; v.age = 1; i = 1; held = 0;
    }
    const p = v!, f = p.flight!, w = WAY[i], [wx, wz] = over(w.s, w.d), d = Math.hypot(wx - p.x, wz - p.z), q: Drive = { ...IDLE, fwd: 1, look: [0, 0] };
    cool -= dt; held -= dt;
    if (!f.trick) { f.aimYaw = Math.atan2(p.x - wx, p.z - wz); f.aimPitch = Math.max(-0.45, Math.min(0.5, Math.atan2(w.y - p.y, Math.max(40, d)))); }
    // Close to the point: do what is due there, then on to the next. Whatever has been passed is passed.
    const past = (wx - p.x) * -Math.sin(p.yaw) + (wz - p.z) * -Math.cos(p.yaw) < 0;
    if ((d < 34 || (past && d < 120)) && !f.trick) { if (w.do && cool <= 0 && f.v > 38) { cool = 5; q.trick = true; q.up = w.do === 'loop' ? 1 : w.do === 'over' ? -1 : 0; held = w.do === 'edge' ? 2.1 : w.do === 'over' ? 2.4 : 0; } i = (i + 1) % WAY.length; }
    if (f.trick?.held && held > 0) q.trick = true;
    if (p.grounded) { f.launch(46); p.y += 6; }
    p.update(dt, q);
    for (const n of f.news.splice(0)) if (n.what === 'loop' || n.what === 'roll') crowd.cheer(n.what === 'loop' ? 0.55 : 0.32);
    if (f.trick?.there && f.trick.t > 0.6 && f.trick.t - dt <= 0.6) crowd.cheer(0.35);
    a.set(-1.2, MID - 0.55, 0).applyQuaternion(p.model.root.quaternion).add(p.model.root.position);
    smoke!.to(a.x, a.y, a.z, !!w.smoke); smoke!.update(dt, g.stage.renderer.domElement.height, g.stage.conditions.wind);
    crowd.update(dt, p);
  });
}
