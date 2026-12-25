import * as THREE from 'three';
import { audio } from '../core/audio';
import { part } from '../core/part';
import { key } from '../core/input';
import type { Game } from '../game/game';
import { U } from '../render/materials';
import { geometry } from '../render/models';
import { WEAR } from '../render/people';
import { Shape } from '../world/build/shape';
import { put } from './halls/ahead';
import { ring } from './halls/post';
import { hall as seen, Watched, where } from './elks/eye';
import { SHEET } from './elks/paint';
import { RELIEF } from './elks/frieze';
import { AIRY, ARCHES, ELK, HALL, IN, R, Y } from './elks/plan';
import { CARVED, HALL_LIGHT, INSIDE } from './elks/stone';

/** The stone, inside and out. It comes when somebody is near. */
const OUT = part(() => import('./elks/outside'), (m) => m), INNER = part(() => import('./elks/inside'), (m) => m);

const C = Math.cos(HALL.a), S0 = Math.sin(HALL.a);
/** From the building's frame to the world: x towards the park, z to the south. */
const at = (x: number, z: number): [number, number] => [HALL.x + x * C + z * S0, HALL.z - x * S0 + z * C];

export function elks(g: Game) {
  const P = g.player;
  // Trees that the laser saw in the courts, in the doorway and on the two flagpoles.
  g.world.clearing([at(-27.5, -37), at(14, -37), at(14, -26), at(24, -21), at(33, -14), at(33, 14), at(24, 21), at(14, 26), at(14, 37), at(-27.5, 37)]);
  for (const z of [30.54, -31.48]) g.world.clearing(ring(...at(21.75, z), 3.4));
  // Two small trees in front of the niches are drawn in outside.ts, so that one can see through them.
  for (const [x, z] of AIRY) g.world.clearing(ring(...at(x, z), 2.2));
  /** The eye is in the round hall, whose windows show no view. Above the columns the room is the dome: whoever stands on top of it from outside has to see the outside. */
  const hidden = () => { const c = g.stage.camera.position, r = Math.hypot(c.x - HALL.x, c.z - HALL.z); return HALL_LIGHT.built && c.y > Y.floor && (c.y < 25.9 ? r < R.hall : Math.hypot(r, c.y - IN.dy) < IN.dome + 0.1 || r < 4.5 && c.y < 37.3); };
  g.sites.add({ id: 'elks', x: HALL.x, z: HALL.z, r: 'chunk', files: [OUT, INNER], build: () => OUT.it!.outside(g, hidden) }, { id: 'elks-details', x: HALL.x, z: HALL.z, r: 170, files: [OUT, INNER], build: () => OUT.it!.details(g, hidden) }, { id: 'elks-hall', x: HALL.x, z: HALL.z, r: 78, files: [OUT, INNER], build: () => hall(hidden) });

  const noses = [1, -1].map((s) => at(ELK.x + 0.36, s * (ELK.z - 1.26))), [sx, sz] = at(0, 0);
  /** Standing on the floor of the hall. */
  const within = () => Math.hypot(P.x - HALL.x, P.z - HALL.z) < R.hall && P.y > Y.floor - 0.4 && P.y < 16;
  g.each.push(() => {
    if (Math.abs(P.x - HALL.x) > 60 || Math.abs(P.z - HALL.z) > 60 || !g.input.active || g.act || !g.garage.walking) return;
    // Their noses hang over the edge of the pedestals, on the side of the gate.
    const d = Math.min(...noses.map(([x, z]) => Math.hypot(P.x - x, P.z - z)));
    if (d < 1.9 && P.y < ELK.top) g.prompts.offer({ label: 'Pat the elk', dist: d, act: () => pat(g) });
    const c = Math.hypot(P.x - sx, P.z - sz);
    if (c < 1.9 && within()) g.prompts.offer({ label: 'Look up', dist: c, act: () => lookUp(g) });
  });
  steps(g, within);
  // Shape the stone on the way there, a few milliseconds per frame. The two sheets of drawings are 30 MB, as much again on the graphics chip: far away they go.
  g.each.push(() => { if (Math.hypot(P.x - HALL.x, P.z - HALL.z) < 1100) { if (!OUT.it || !INNER.it) { OUT.come().catch(() => {}); INNER.come().catch(() => {}); return; } const { BODY, MASS, BRONZES } = OUT.it; if (BODY.work(3) && MASS.work(3) && RELIEF.work(3) && BRONZES.work(3) && SHEET.work(3)) INNER.it.ROTUNDA.work(3); } else if ((SHEET.begun || RELIEF.begun) && Math.hypot(P.x - HALL.x, P.z - HALL.z) > 1300 && !g.sites.live.has('elks') && !g.sites.live.has('elks-hall')) { const free = (t: THREE.Texture) => { t.dispose(); (t.image as HTMLCanvasElement).width = 0; }; HALL_LIGHT.art.value = CARVED.art.value = null; CARVED.done.value = 0; SHEET.forget(free); RELIEF.forget(free); } });

  const [gx, gz] = at(7.1, 5.0);
  g.locals.add({
    id: 'elks-guide', name: 'Merle', job: 'guide', x: gx, y: Y.floor, z: gz, yaw: -Math.PI / 2 - 0.35, does: 'dome', scale: 1.02,
    folk: { skin: 0xc78a5f, hair: 0xa9a7a3, top: 0x4a5160, low: 0x3a3d42, accent: 0x6d4a50, wear: WEAR.vest },
    lines: [
      'Good to see you. Keep your voice down and the dome won’t repeat it.',
      'The Elks built this from 1924 to 1926, for their members who died in the First World War. Later wars were added.',
      'The gold figures are charity, justice, brotherly love and fidelity. Fidelity has the sword and has never needed it.',
      'Stand on the star and look up. It’s about a hundred feet to the glass.',
      (q) => (U.uNight.value > 0.5 ? 'Quiet tonight. It’s quiet every night.' : q.store.data.counts['elks:pat'] ? 'I saw you with the elk outside. Everybody does it. Look at his nose.' : 'The two outside are bronze. One of them has a very shiny nose.'),
      'Count the marbles. I stopped at a dozen. No two columns look alike, and that’s the point of marble.',
    ],
  });
}

const DRY = ['Cold, still, and not impressed.', 'He has been lying there since 1926. He’s not getting up now.', 'The nose is shiny for a reason. You’re the reason.'];
function pat(g: Game) {
  const n = g.store.data.counts, k = n['elks:pat'] ?? 0;
  audio.tone(196, 0.10, 0.9); audio.tone(523, 0.03, 0.5); audio.hiss(900, 0.8, 0.05, 0.06);
  n['elks:pat'] = k + 1;
  g.store.touch();
  g.hud.say(DRY[k % DRY.length], 4.5);
  if (!k) g.progress.gain(5, 'Patted the elk');
}

/** The camera tips back to the dome, turns there slowly, and comes down again. */
function lookUp(g: Game) {
  const P = g.player, cam = g.stage.camera, p0 = cam.position.clone(), y0 = P.yaw, x0 = cam.rotation.x, v0 = cam.fov, eye = Y.floor + 1.66, [cx, cz] = at(0, 0), END = 11;
  let t = 0;
  const ease = (k: number) => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };
  const stop = () => { g.stage.lens(); if (g.act === act) g.act = null; g.rig.cut(); };
  const act = {
    title: 'Rotunda', keys: [key('KeyE', 'E', 'Look down')], note: 'About 100 ft up to the glass',
    update: (dt: number) => {
      t += dt;
      P.vx = P.vz = 0;
      if (g.input.hit('KeyE') || Math.hypot(...g.input.move()) > 0.3) { g.input.eat('KeyE'); if (t < END - 1.3) t = END - 1.3; }
      if (t >= END) stop();
    },
    view: (_dt: number, c: THREE.PerspectiveCamera) => {
      if (t >= END) return false;
      const k = ease(t / 2.2) * (1 - ease((t - END + 1.3) / 1.3));
      c.position.set(p0.x + (cx - p0.x) * k, p0.y + (eye - p0.y) * k, p0.z + (cz - p0.z) * k);
      c.rotation.set(x0 + (1.5 - x0) * k, y0 + k * 0.045 * t, 0);
      const f = v0 + (Math.max(84, v0) - v0) * k;
      if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); }
      return true;
    },
    cancel: () => { g.stage.lens(); g.rig.cut(); },
  };
  g.act = act;
}

/** Footsteps come back from the dome: the same clock as the steps themselves, answered twice and fading. */
function steps(g: Game, within: () => boolean) {
  const P = g.player;
  let t = 0.2;
  g.each.push((dt) => {
    if (!(dt > 0) || !g.input.active || g.act || !within()) return;
    const v = Math.hypot(P.vx, P.vz);
    if (!P.grounded || v < 1 || !g.garage.walking) { t = 0.2; return; }
    t -= dt * (1.05 + v * 0.22);
    if (t > 0) return;
    t += 0.5;
    const l = v > 5 ? 1 : 0.55, f = 380 + Math.random() * 160;
    for (const [at, k] of [[0.13, 0.05], [0.27, 0.028], [0.46, 0.014]]) audio.hiss(f, 0.9, k * l, 0.16 + at * 0.7, at, 0.012);
  });
}

function hall(hidden: () => boolean) {
  const { hallRooms, ROTUNDA } = INNER.it!;
  let core: THREE.Mesh | null = null, dome: THREE.Mesh, sectors: THREE.Mesh[];
  // Only what can be seen from where the eye is.
  const G = new Watched((e) => { if (!core) return; const h = hidden(), v = seen(e, where(e, h, true), h); core.visible = v.core; dome.visible = v.dome; sectors.forEach((o, i) => { o.visible = v.sector(ARCHES[i], ARCHES[i + 1] ?? 360); }); }), rooms = hallRooms(), S = new Shape();
  // One tiny triangle in the hall's material: the graphics chip gets ready for it in the background, long before the hall itself is there.
  S.quad([0, 9, 0], [0.001, 9, 0], [0.001, 9.001, 0], [0, 9.001, 0], 0); const seed = new THREE.Mesh(geometry(S.done()), INSIDE);
  G.add(seed);
  const update = () => {
    // The room appears once its pictures are painted and its stone is cut.
    if (!HALL_LIGHT.built) {
      if (!SHEET.work(8) || !ROTUNDA.work(6)) return;
      const K = ROTUNDA.get(); HALL_LIGHT.art.value = SHEET.get(); core = put(K.core, INSIDE); dome = put(K.dome, INSIDE); sectors = K.sectors.map((q) => put(q, INSIDE)); G.add(core, dome, ...sectors); seed.visible = false; HALL_LIGHT.built = true;
    }
    // Lamps come up as the daylight goes.
    const n = U.uNight.value, l = 0.92 + 0.14 * n;
    HALL_LIGHT.lamp.value.set(l, l * 0.83, l * 0.62, 1);
    for (const r of rooms) r.level = 0.60 + 0.05 * (1 - n);
  };
  return { root: G, rooms, update, dispose: () => { HALL_LIGHT.built = false; } };
}
