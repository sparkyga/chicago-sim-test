import * as THREE from 'three';
import { audio } from '../core/audio';
import { day } from '../core/days';
import { PANE, paint, solid } from '../game/art';
import type { Game } from '../game/game';
import { decalMaterial, U } from '../render/materials';
import { geometry } from '../render/models';
import { Shape } from '../world/build/shape';
import { cardsOf, CARDS, THANKS } from './dryer/cards';
import { Film } from './dryer/film';
import { BOARD, builder, CHAIR, CHAIRS, DOOR, ROOM, ROW, SEVEN, VENT, Z0, Z1 } from './dryer/plan';
import { room, SEEN } from './dryer/room';
import { puppet } from './dryer/puppet';
import { note, row } from './dryer/row';
import { Show } from './dryer/show';
import { dice, Face, GLAZE, Prints, words } from './shows/kit';

/** For the suites. */
export const shows: Show[] = [];
/** The laundromat on Broadway, and the row of shops it is in. */
export function dryer(g: Game) {
  const B0 = builder(), at = (x: number, y: number, z: number) => { const [X, Y, Z] = B0.world(x, y, z); return { x: X, y: Y, z: Z }; }, ring = (o: [number, number][]) => o.map(([x, z]) => { const p = at(x, 0, z); return [p.x, p.z] as [number, number]; }), show = new Show(g);
  shows.push(show); puppet(g);
  g.world.clearing(ring([[-0.4, -0.4], [ROW.deep + 0.5, -0.4], [ROW.deep + 0.5, ROW.long + 0.4], [-0.4, ROW.long + 0.4]]), { trees: true, furniture: true, cars: false, buildings: true, doors: true });
  g.world.clearing(ring([[-4, 25], [-0.4, 25], [-0.4, 46], [-4, 46]]), { trees: true, furniture: true, cars: false }); // three trees in front of the doors: their crowns would come in through the glass
  g.world.clearing(ring([[-7, 30], [-0.4, 30], [-0.4, 43], [-7, 43]]), { trees: false, furniture: false, cars: true }); // and the car in front of the only lit window
  g.quests.add({ id: 'dryer', name: 'Dryer No. 7', xp: 150, x: 345.5, z: -2793.6, look: [349, -2793.6], what: 'The laundromat on Broadway is open all night, and nobody is there. Dryer number 7 is running.', done: 'Both socks have been picked up. Dryer number 7 is running anyway.' });
  g.news.add({ id: 'dryer', ad: 'LOST: one sock, red stripe. Has a family.', head: 'PAIR REUNITED ON BROADWAY. BOTH WASHED.' });

  const middle = at(7, 0, ROW.long / 2), hall = at((ROOM.x0 + ROOM.x1) / 2, 0, (Z0 + Z1) / 2);
  // What one sees in the windows from so far away that the room is not there yet.
  let veil: THREE.Object3D | null = null;
  g.sites.add({ id: 'dryer-row', x: middle.x, z: middle.z, r: 'chunk', build() {
    const B = builder(), glass = new Shape(), art = new Prints(1500, 660); row(B, glass, art);
    const pane = new Shape(), F = new Face(pane, 0, 0, 0, 0, 1), far = new Shape(), V = new Face(far, 0, 0, 0, 0, 1), d0 = DOOR.z - DOOR.w / 2, d1 = DOOR.z + DOOR.w / 2;
    for (const [a, b] of [[Z0, d0], [d1, Z1]]) { F.rect(a, 0.45, b, 2.44, -0.16, 0xffffff); F.rect(a, 2.52, b, 2.72, -0.16, 0xffffff); } F.rect(d0, 2.28, d1, 2.72, -0.16, 0xffffff);
    V.rect(Z0, 0, Z1, 2.78, -0.3, 0xdfeaff);
    const lit = new Prints(1010, 100); lit.on(new Face(new Shape(), 0, 0, 0, 0, 1), lit.paint(1000, 88, (c, w, h) => { c.fillStyle = '#1d4f8f'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'LAUNDRY', w / 2, h / 2, w * 0.7, h * 0.92, '#f4f9ff', 900); }), Z0 + 0.3, 2.95, Z1 - 0.3, 3.53, 0.175);
    const see = new THREE.Mesh(geometry(pane.done()), PANE), box = new THREE.Mesh(geometry(far.done()), GLAZE); see.renderOrder = 3; veil = box;
    const out = B.built({ extra: [new THREE.Mesh(geometry(glass.done()), GLAZE), art.mesh(), lit.mesh(1), see, box], update: () => { box.visible = !g.sites.live.has('dryer-room'); }, dispose: () => { if (veil === box) veil = null; } });
    return out;
  } });

  // The cards change with the day, and one is added when a pair has been found: from the next visit on.
  let fresh = false;
  const cards = () => { const n = cardsOf().map((i) => CARDS[i]), thanks = g.quests.has('dryer') && !fresh; return { key: `${day()}${thanks}`, list: thanks ? [THANKS, ...n] : n }; };
  const pinned = (c: CanvasRenderingContext2D, w: number, h: number) => {
    const r = dice(day() % 1000 + 3); c.fillStyle = '#c69a63'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(90,55,25,0.28)' : 'rgba(255,225,170,0.30)'; c.fillRect(r() * w, r() * h, 2.4, 1.8); }
    const spots: [number, number, number, number][] = [[0.27, 0.27, -0.05, 0], [0.74, 0.3, 0.04, 1], [0.32, 0.75, 0.03, 2], [0.76, 0.76, -0.04, 3]], tint = ['#fdf8e6', '#e9f3fb', '#fdeedd', '#f3e9f8'], { list } = cards(); show.board = list;
    list.forEach((l, i) => { const [u, v, a, k] = spots[i], s = list.length > 3 ? 0.94 : 1, W = 222 * s, H = 130 * s, sweet = l === THANKS; c.save(); c.translate(u * w, v * h); c.rotate(a); c.fillStyle = 'rgba(50,25,5,0.35)'; c.fillRect(-W / 2 + 4, -H / 2 + 5, W, H); c.translate(-W / 2, -H / 2); c.beginPath(); c.rect(0, 0, W, H); c.clip(); note([...l], sweet ? '#fff3f0' : tint[k], sweet ? '#c9283a' : ['#23304f', '#7a1f1a', '#1f4a3a', '#3b2a5a'][(k + day()) % 4])(c, W, H); c.restore(); c.save(); c.translate(u * w, v * h - H / 2 + 11); c.fillStyle = ['#d83a2a', '#2f78cf', '#f2b63a', '#3aa469'][(k + 1) % 4]; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-2, -2, 2.2, 0, 7); c.fill(); c.restore(); });
  };

  g.sites.add({ id: 'dryer-room', x: hall.x, z: hall.z, r: 96, build() {
    const B = builder(), art = new Prints(1024, 1024), film = new Film(g.hud.touch ? 512 : 768), on = { value: 1 };
    fresh = false;
    const F = room(B, art, film.pen, on, !g.quests.has('dryer'));
    // The glass of number 7: a shallow dome with the picture on it, larger in the middle than at the rim.
    const dome = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], idx: number[] = [], RN = 9, AN = 72;
    for (let i = 0; i <= RN; i++) for (let j = 0; j <= AN; j++) { const q = i / RN, w = (j / AN) * Math.PI * 2, r = q * (SEEN + 0.004), bulge = 0.042 * (1 - q * q), k = q * (0.9 + 0.1 * q * q) * 0.5; pos.push(-bulge, Math.sin(w) * r, Math.cos(w) * r); uv.push(0.5 + Math.cos(w) * k, 0.5 + Math.sin(w) * k); if (i && j) { const o = i * (AN + 1) + j, b = o - AN - 1; idx.push(b - 1, b, o, b - 1, o, o - 1); } }
    dome.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dome.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); dome.setIndex(idx); dome.computeVertexNormals();
    const pic = new THREE.MeshBasicMaterial({ map: film.map, side: THREE.DoubleSide }); pic.userData.own = true; const glass = new THREE.Mesh(dome, pic);
    // Inside of the drum: steel with holes, one fin, and at the end of the film a pair.
    const D = new Shape(), n = 26, R = 0.3, deep = 0.6, P = (a: number, x: number, r = R): [number, number, number] => [x, Math.sin(a) * r, Math.cos(a) * r];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; D.quad(P(a, 0), P(b, 0), P(b, deep), P(a, deep), i % 2 ? 0xaeb6bb : 0xb9c1c6, 0, true); D.quad(P(a, deep, 0.001), P(b, deep, 0.001), P(b, deep), P(a, deep), 0x99a2a8, 0, true); for (let k = 0; k < 6; k++) { const u = a + (k % 2) * 0.12, x = 0.07 + k * 0.09, e = 0.024, r = R - 0.004; D.quad(P(u - e, x, r), P(u + e, x, r), P(u + e, x + 0.018, r), P(u - e, x + 0.018, r), 0x2b3238, 0, true); } }
    D.quad([0.02, 0.29, -0.05], [deep, 0.29, -0.05], [deep, 0.2, 0], [0.02, 0.2, 0], 0xc9d0d4, 0, true); D.quad([0.02, 0.29, 0.05], [deep, 0.29, 0.05], [deep, 0.2, 0], [0.02, 0.2, 0], 0x9aa3a9, 0, true); D.disc(-0.0, 0, 0, 0.001, 3, 0xffffff);
    const drum = solid(D); drum.position.set(ROOM.x1 + 0.005, SEVEN.y, SEVEN.z); drum.castShadow = false; drum.visible = false;
    const pair = couple(); pair.position.set(ROOM.x1 + 0.15, SEVEN.y - 0.215, SEVEN.z + 0.02); pair.visible = false;
    // Light of the film on the floor.
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paint(128, 128, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, '#6a6a6a'); q.addColorStop(1, '#000000'); c.fillStyle = q; c.fillRect(0, 0, w, w); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
    pool.material.userData.own = true; pool.position.set(ROOM.x1 - 1.1, 0.02, SEVEN.z); pool.visible = false;
    const sheet = paint(560, 412, pinned), cork = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), decalMaterial(sheet, 0)); cork.material.userData.own = true; cork.position.set(BOARD.x, BOARD.y, Z1 - 0.12 - 0.045); cork.rotation.y = Math.PI; let key = cards().key;
    const r = at((ROOM.x0 + ROOM.x1) / 2 + 0.36, 0, (Z0 + Z1) / 2), w = at(-2.4, 0, (Z0 + Z1) / 2), lamps = { x: r.x, z: r.z, a: ROW.a, hx: (ROOM.x1 - ROOM.x0) / 2 + 0.44, hz: (Z1 - Z0) / 2, y0: ROW.y - 0.03, y1: ROW.y + ROOM.top + 0.02, color: 0xe9f3ff, level: 0.92, keep: 0.05 }, walk = { x: w.x, z: w.z, a: ROW.a, hx: 4.0, hz: 7.4, y0: ROW.y - 0.7, y1: ROW.y + 3.6, color: 0xdceaff, level: 0, keep: 1, soft: 3.0 };
    show.meet({ room: lamps, walk, on, film, glass, doors: F.doors, drum, pair, pool, blinds: F.blinds, paper: F.paper });
    let ajar = 0;
    return B.built({
      waits: () => F.later.length > 0,
      extra: [art.mesh(), F.stacks, F.doors, F.washers, F.tubes, F.blinds, F.paper, F.leaf, F.shade, glass, drum, pair, pool, cork], rooms: [lamps, walk],
      update: (dt, dist) => {
        if (F.later.length) { F.later.shift()!(); if (!F.later.length) art.map.needsUpdate = true; }
        show.update(dt, dist);
        if (show.waiting) fresh = true; if (fresh && dist > 45 && !show.waiting) fresh = false;
        if (dist > 12 || !fresh) { const k = cards().key; if (k !== key) { key = k; pinned((sheet.image as HTMLCanvasElement).getContext('2d')!, 560, 412); sheet.needsUpdate = true; } }
        // The street door gives way to whoever comes.
        const [px, py, pz] = B0.local(g.player.x, g.player.y, g.player.z), close = Math.abs(py) < 1.2 && Math.hypot(px - 0.1, pz - DOOR.z) < 1.75; const was = ajar; ajar += Math.max(-dt * 1.6, Math.min(dt * 3.2, (close ? 1 : 0) - ajar)); F.leaf.rotation.y = -1.5 * ajar * ajar * (3 - 2 * ajar); if (was === 0 && ajar > 0 && dt > 0) { audio.tone(1760, 0.03, 0.5); audio.tone(2637, 0.018, 0.4, 'sine', 0.09); }
      },
      dispose: () => { show.hands = null; film.map.dispose(); show.quiet(); },
    });
  } });

  const vent = at(-0.35, VENT.y, VENT.z), out = at(-1.35, VENT.y, VENT.z); let puff = 0;
  g.each.push((dt) => {
    const P = g.player, d = Math.hypot(P.x - vent.x, P.z - vent.z);
    if (d < 75 && dt > 0 && (puff -= dt) < 0 && g.sites.live.has('dryer-row')) { puff = 0.16 + Math.random() * 0.22; const cold = 1 - Math.min(1, U.uLeaf.value), s = 0.35 + Math.random() * 0.25; g.fx.add(vent.x, vent.y, vent.z, (out.x - vent.x) * s, 0.26 + Math.random() * 0.2, (out.z - vent.z) * s, 2.6 + cold, 0.22, 0xf2f6fb, 0.10 + 0.12 * cold + 0.08 * U.uNight.value, 0.42, -0.05); }
    if (d > 30 || g.act || !g.garage.walking || !show.hands) return;
    const [x, y, z] = B0.local(P.x, P.y, P.z); if (Math.abs(y) > 0.8 || x < 1 || x > ROOM.x1) return;
    if (show.waiting && show.open > 0.6) { const q = Math.hypot(x - ROOM.x1, z - SEVEN.z); if (q < 1.9) g.prompts.offer({ label: 'Take them', dist: q * 0.4, act: () => show.take() }); }
    let best = -1, bd = 1.35; CHAIRS.forEach((c, i) => { const q = Math.hypot(x - CHAIR.x, (z - c) * 1.15) - (i === 3 ? 0.16 : 0); if (q < bd) { bd = q; best = i; } });
    if (best >= 0) { const i = best; g.prompts.offer({ label: 'Sit down', dist: 0.5 + bd, act: () => show.sit(i) }); }
  });
}

/** A pair of red-striped socks, folded into each other. */
function couple(): THREE.Mesh {
  const t = paint(256, 128, (c, w, h) => { c.fillStyle = '#fbf2dd'; c.fillRect(0, 0, w, h); c.fillStyle = '#dc2f2b'; for (const [a, b] of [[0.16, 0.34], [0.48, 0.66]]) c.fillRect(0, h * a, w, h * (b - a)); c.strokeStyle = 'rgba(70,40,60,0.20)'; c.lineWidth = 1.2; for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 7) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3.5, y + 3.4); c.lineTo(x + 7, y); c.stroke(); } c.fillStyle = '#fbf2dd'; c.fillRect(w * 0.6, 0, w * 0.3, h); c.strokeStyle = 'rgba(70,40,60,0.32)'; for (let y = 2; y < h; y += 6) { c.beginPath(); c.moveTo(w * 0.6, y); c.lineTo(w * 0.9, y); c.stroke(); } c.fillStyle = 'rgba(40,20,50,0.5)'; c.fillRect(w * 0.6 - 2, 0, 3, h); c.fillRect(w * 0.9, 0, 3, h); });
  const m = decalMaterial(t, 0); m.userData.own = true; const q = new THREE.Mesh(new THREE.SphereGeometry(0.092, 22, 16).scale(0.92, 0.84, 1.12), m); q.rotation.y = 0.5; return q;
}
