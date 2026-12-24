import * as THREE from 'three';
import { tee } from '../../anim/wardrobe';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { talk, type Voice } from '../../core/murmur';
import { DISPLAY } from '../../game/art';
import type { Pose } from '../../game/avatar';
import type { Game } from '../../game/game';
import { dark, later } from '../../game/news';
import { seen } from '../../game/seen';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import { lean, show } from '../shows/cues';
import { ease, seated } from '../shows/kit';
import { GLOW, PAINT_FACE, repaint, touch } from './faces';
import type { Crowd } from './game/crowd';
import { DOWN } from './light';
import { BOARD, MAST } from './plan';
import { Cast } from './zero/cast';
import { CHAIR, leaning, type Props, standing } from './zero/chair';
import { answer, clack, clap, hear, lamps, rewind } from './zero/sound';
import { AT, LENGTH, MOMENTS } from './zero/story';
import { Plates } from './zero/plates';

/** Nothing to nothing: a love story between two numbers. It is told after dark by the hand-turned scoreboard, to one folding chair in center field. */
const ID = 'zero', EMMETT: Voice = { hz: 112, quick: 0.85, rough: 0.25 };
const MID: [number, number, number] = [BOARD.x, (BOARD.y0 + BOARD.y1) / 2, BOARD.z], WIDE = BOARD.half * 2 + 0.6, HIGH = BOARD.y1 - BOARD.y0 + 0.5;
/** What the ballpark lends: its people, who have to be somewhere else for a while. */
export interface House { crowd: Crowd; field: THREE.Object3D; busy: () => boolean }
export interface Zero {
  /** Seconds into the story, or null. */ readonly t: number | null; readonly plates: Plates; readonly cast: Cast | null; readonly state: 'night' | 'day' | 'away' | null;
  /** The player is in the park, or has left it. */ near(on: boolean): void;
  /** Everybody comes back: somebody is going to play. */ back(): void;
  /** Hands that still wait for an answer from the upper deck. */ readonly waiting: boolean; readonly closing: boolean;
}

export function zero(g: Game, house: House): Zero {
  const P = g.player, plates = new Plates(), eye = CHAIR.y + 0.45 + 0.74, far = Math.hypot(BOARD.x - CHAIR.x, BOARD.z - CHAIR.z), up = Math.atan2(MID[1] - eye, far);
  let t: number | null = null, cast: Cast | null = null, props: Props | null = null, state: Zero['state'] = null, closing: number | null = null, reply = -1, thanks = -1, idle = 2, hit = -9, cold = 0, bright = GLOW.value, alone = false;
  g.quests.add({ id: ID, name: 'Nothing to nothing', xp: 150, x: CHAIR.x + Math.sin(CHAIR.yaw) * 1.7, z: CHAIR.z + Math.cos(CHAIR.yaw) * 1.7, look: [CHAIR.x, CHAIR.z], what: 'There is a chair in center field at Wrigley, and it faces the wrong way.' });
  g.news.add({ id: ID, ad: 'ZERO, tenth inning, seeks same or better.', head: 'ONE AND ZERO SEEN TOGETHER. THAT MAKES TEN.' });
  tee({ id: ID, name: 'Zero tee', color: 0x1f4d38, need: { quest: ID, text: 'Nothing to nothing' } }, (c, w, h) => { c.fillStyle = '#ffd23a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${h * 0.66}px ${DISPLAY}`; c.fillText('0', w / 2, h * 0.47); });

  // The board belongs to the story while it runs, and the bright screens beside it are dark.
  const plain = PAINT_FACE.board, night = { left: PAINT_FACE.left, right: PAINT_FACE.right };
  PAINT_FACE.board = (c, w, h) => { if (t !== null) { plates.again(); plates.paint(c, t, true); } else { closing = null; plain(c, w, h); } };
  for (const n of ['left', 'right'] as const) PAINT_FACE[n] = (c, w, h) => { if (t !== null) { c.fillStyle = '#050807'; c.fillRect(0, 0, w, h); } else night[n](c, w, h); };

  /** Small things: their shadow is seen from close by, and they from no farther than the infield. */
  const near = (b: Built): Built => { let cast = true; return { ...b, update: (_, d) => { b.root!.visible = d < 75; if (cast !== d < 30) { cast = d < 30; b.root!.traverse((o) => { o.castShadow = cast; }); } } }; };
  const free = () => g.claims.free('wrigley', ID) && !house.busy(), now = (): Zero['state'] => (t !== null ? 'night' : !free() ? 'away' : dark(g) ? 'night' : 'day');
  g.sites.add({ id: 'wrigley:chair', x: CHAIR.x, z: CHAIR.z, r: 110, build() {
    state = now(); const y = g.world.surface(CHAIR.x, CHAIR.z).y;
    if (state === 'away') { props = null; return near(leaning(y)); }
    const s = standing(y); props = s.props; props.tag.visible = state === 'day'; return near(s.built);
  } });
  g.sites.add({ id: 'wrigley:hands', x: MID[0], z: MID[2], r: 90, build() {
    const C = (cast = new Cast()), root = new THREE.Group(); root.add(C.root, C.mast); C.pose(-1);
    return { root, dispose: () => { C.dispose(); if (cast === C) cast = null; } };
  } });

  /** Everybody goes home, and the lights go down. */
  const hush = () => { house.crowd.leave(); house.crowd.away = true; house.field.visible = false; alone = true; };
  const back = () => { if (!alone || t !== null) return; alone = false; house.crowd.away = false; house.field.visible = true; };

  const sit = async () => {
    if (!(await later(g, 'A tag on the chair', 'After dark.', { night: true })) || g.act || !free() || !g.claims.take('wrigley', ID)) return;
    hush(); rewind(); document.body.classList.add('story'); cold = U.uSnow.value > 0.05 || U.uLeaf.value < 0.3 ? 1 : 0; t = 0; closing = null; reply = -1; hit = -9; plates.rest();
    touch('board', (c) => { plates.keep(c.canvas); return false; }); repaint('left'); repaint('right'); lamps(false);
    let last = 0; const y = g.world.surface(CHAIR.x, CHAIR.z).y, touchy = g.hud.touch, step = touchy ? 1 / 31 : 0; let due = 0, tipped = 0, turned = 0, look = 0, moved = -9; const body = document.body.classList;
    /** The flag of a real day makes room for the one of the story. */
    const real = (on: boolean) => { const r = g.sites.live.get('wrigley:flag')?.root; if (r) r.visible = on; };
    // Whoever gets up stands in front of the chair, not on it.
    { const dx = -Math.sin(CHAIR.yaw), dz = -Math.cos(CHAIR.yaw); P.x = CHAIR.x + dx * 0.75; P.z = CHAIR.z + dz * 0.75; P.y = g.world.surface(P.x, P.z).y; }
    /** How much of the look goes up to the flag. */
    const high = (s: number) => ease(s, AT.flag - 0.4, AT.flag + 1.4) * (1 - ease(s, 105.0, 106.0));
    const act = show(g, {
      x: CHAIR.x + 0.02 * -Math.sin(CHAIR.yaw), y, z: CHAIR.z + 0.02 * -Math.cos(CHAIR.yaw), yaw: CHAIR.yaw, h: 0.45, title: 'Nothing to nothing', leave: 'Stand up', length: LENGTH, keys: [key('Space', 'Space', 'Clap')],
      pose: (s) => pose(s, s - hit, cold),
      update: (dt, s) => {
        t = s; DOWN.value = 0.86 * ease(s, 0.1, 0.5); GLOW.value = bright + 0.42 * ease(s, 0.1, 0.9);
        if (g.input.hit('Space')) { g.input.eat('Space'); if (s - hit > 0.26) { hit = s; clap(); if (s > MOMENTS.swap + 0.9 && reply < 0) reply = 1.15; } }
        // The keys go too, until somebody moves or it is over. Buttons on a phone stay.
        const at = P.yaw * 7 + P.pitch - tipped - turned * 7; if (Math.abs(at - look) > 0.01) { look = at; moved = s; } body.toggle('still', !touchy && s > 9 && s < LENGTH - 4 && s - moved > 4 && s - hit > 3); real(s < AT.flag - 0.5);
        cast?.ready(); cast?.pose(s); hear(last, s); last = s; if (props) { props.lap.visible = cold > 0; props.blanket.visible = !cold; const k = pulled(s, cold) * (1 - 0.65 * clapping(s - hit)); props.bib.visible = k > 0.03; props.bib.scale.y = 0.05 + 0.95 * k; }
        if ((due -= dt) <= 0) { due = step; touch('board', (c) => plates.paint(c, s)); }
      },
      view: (_dt, cam, s) => {
        const e = ease(s, 0.5, 3.4), q = high(s), top = MAST.y1 + 1.4, h = HIGH + (top - BOARD.y0 - HIGH) * q, my = BOARD.y0 - 0.25 + h / 2;
        if (g.first) {
          // The eyes go up with the flag, and one may still look elsewhere. On a phone held sideways the board moves up and to the left, away from the thumbs.
          const thumbs = touchy && cam.aspect > 1.3 ? e : 0, ax = 1.15 * thumbs, ay = my - 1.3 * thumbs * (1 - q), more = Math.atan2(ay - eye, far) - up, turn = -Math.atan2(ax, far); P.pitch += more - tipped; P.yaw += turn - turned; tipped = more; turned = turn;
          lean(g, cam, [MID[0] + BOARD.nz * ax, ay, MID[2] - BOARD.nx * ax], WIDE * (1 + 0.21 * thumbs), h, e); return false;
        }
        // From the pitcher's side: somebody small on a chair in front of a board. The view still turns a little.
        const side = Math.atan2(Math.sin(P.yaw - CHAIR.yaw), Math.cos(P.yaw - CHAIR.yaw)) * 0.35, w = CHAIR.yaw + side, back = 16.5, off = 2.6, cx = CHAIR.x + Math.sin(w) * back - Math.cos(w) * off, cz = CHAIR.z + Math.cos(w) * back + Math.sin(w) * off, cy = y + 1.15;
        const d = Math.hypot(BOARD.x - cx, BOARD.z - cz), lo = cy - d * 0.1, hi = BOARD.y1 + 3.6 + (MAST.y1 + 1.5 - BOARD.y1 - 3.6) * q, tall = hi - lo, m: [number, number, number] = [BOARD.x, (hi + lo) / 2, BOARD.z];
        cam.position.set(cx, cy, cz); cam.rotation.set(Math.atan2(m[1] - cy, d), Math.atan2(cx - m[0], cz - m[2]) + side * 0.5 + 0.02, 0);
        lean(g, cam, m, WIDE + 3, tall * 0.9, 1); return true;
      },
      done: (full) => {
        const was = t; t = null; if (was === null) return;
        body.remove('story', 'still'); real(true); if (!g.first) P.pitch = -0.1; DOWN.value = 0; GLOW.value = bright; lamps(true); cast?.pose(-1); if (props) { props.lap.visible = props.bib.visible = false; props.blanket.visible = true; }
        repaint('left'); repaint('right'); closing = touch('board', (c) => { plates.close(c.canvas, (q) => { plain(q, 1280, 480); }); return false; }) ? 0 : null;
        if (full) { thanks = g.quests.has(ID) ? 1.2 : 4.5; g.quests.complete(ID); }
      },
    });
    act.game = ID; P.pitch = up; // also from behind the chair, or V would show the grass
  };

  g.each.push((dt) => {
    if (dt <= 0) return;
    if (reply > 0 && (reply -= dt) <= 0) { answer(); reply = 0; }
    if (thanks > 0 && (thanks -= dt) <= 0 && Math.hypot(P.x - CHAIR.x, P.z - CHAIR.z) < 60) talk(g, 'Emmett', 'You stayed for the tenth. Most people leave after nine.', EMMETT);
    if (closing !== null) { closing += dt; const s = closing; if (!touch('board', (c) => plates.closing(c, s, 1.1)) || s > 1.9) { closing = null; repaint('board'); plates.rest(); } }
    const d = Math.hypot(P.x - CHAIR.x, P.z - CHAIR.z); if (d > 260) return;
    // Put up, folded or without its tag: changed when nobody looks, or at once when somebody starts to play.
    if (g.sites.live.has('wrigley:chair') && state !== now() && (now() === 'away' || !g.act && !seen(g, CHAIR.x, CHAIR.y + 0.5, CHAIR.z, 0.7) || d > 70 || state !== 'away')) { if (state !== 'away' && now() !== 'away') { state = now(); if (props) props.tag.visible = state === 'day'; } else g.sites.renew('wrigley:chair'); }
    if (t !== null) return;
    // From the street one hears steel plates. Somebody practises.
    const L = audio.near(BOARD.x, BOARD.z, 210);
    if (L > 0.01 && state === 'night' && !house.busy() && (idle -= dt) <= 0) { idle = Math.random() < 0.55 ? 0.22 + Math.random() * 0.35 : 2.5 + Math.random() * 4.5; clack(0.55 * L, Math.random() - 0.5, 0, 0.9 + Math.random() * 0.25); }
    if (d < 2 && !g.act && g.garage.walking && Math.abs(P.y - CHAIR.y) < 0.8 && state !== 'away' && free()) g.prompts.offer({ label: 'Sit down', dist: d * 0.5, act: () => { if (g.claims.by('waveland') === 'siren') g.hud.say('A hand comes out of the scoreboard. Not now.', 3.5); else void sit(); } });
  });
  return { get t() { return t; }, plates, get cast() { return cast; }, get state() { return state; }, near: (on) => { if (!on) back(); }, back, get waiting() { return reply > 0; }, get closing() { return closing !== null; } };
}

/** How far the blanket is pulled up: once at the beginning, and again when it rains. */
const pulled = (s: number, cold: number) => (cold ? ease(s, 3.0, 4.1) * (1 - 0.45 * ease(s, 24, 25.4)) + 0.45 * ease(s, 71.5, 72.6) : 0);
const clapping = (since: number) => (since < 0.75 ? ease(since, -0.1, 0.03) * (1 - ease(since, 0.4, 0.75)) : 0);
/** On the chair: hands on the lap, or at the edge of the blanket, or together for a clap. */
function pose(s: number, since: number, cold: number): Pose {
  const p = seated(0.45, 0.02), k = pulled(s, cold), move = cold ? Math.max(ease(s, 2.3, 2.9) * (1 - ease(s, 5.2, 6.0)), ease(s, 71.0, 71.5) * (1 - ease(s, 74, 75))) : 0;
  p.look = 0.30; const hold: [number, number, number][] = [1, -1].map((q) => [0.20 + 0.02 * k, 0.72 + 0.34 * k, 0.15 * q]);
  const c = clapping(since), apart = 0.035 + 0.15 * Math.min(1, Math.max(0, since - 0.05) / 0.2), hands = [1, -1].map((q): [number, number, number] => [0.38, 1.04, apart * q]);
  p.hands = p.hands!.map((h, i) => (h ? [0, 1, 2].map((j) => { const a = h[j] + (hold[i][j] - h[j]) * move; return a + (hands[i][j] - a) * c; }) as [number, number, number] : h)) as Pose['hands'];
  if (c > 0.35) { p.bar = undefined; p.palm = [[0, 0, -1], [0, 0, 1]]; p.tips = [[0.7, 0.7, 0], [0.7, 0.7, 0]]; }
  return p;
}
