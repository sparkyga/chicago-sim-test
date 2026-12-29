// The whole game in Node, without drawing: fast enough to try hundreds of places. See any suite here for how to use it.
import { element } from './env.mjs';
import { headline } from '../../src/ui/hud';
import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import '../../src/world/worker';
import { Input } from '../../src/core/input';
import { Store } from '../../src/core/save';
import { DEFAULTS } from '../../src/core/settings';
import { Atlas } from '../../src/game/atlas';
import { Game } from '../../src/game/game';
import { landmarks } from '../../src/landmarks';
import { ahead, now } from '../../src/landmarks/near';
import { OUTSIDE } from '../../src/landmarks/exteriors';
import { HOODS } from '../../src/landmarks/hoods';
import { readFileSync } from 'node:fs';
import { CLEAR } from '../../src/render/atmosphere';
import { loadManifest } from '../../src/world/manifest';
import { World } from '../../src/world/world';

export { THREE };
export const pause = (ms = 0) => new Promise((r) => (ms ? setTimeout(r, ms) : setImmediate(r)));
const STEP = 1 / 60;

// SIM_LATE=1: parts of the program come when somebody is near, as in the finished game.
if (process.env.SIM_LATE) { const t = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/src/landmarks/near.json`, 'utf8')); now.near = { ...t.grid, parts: t.parts }; }

/** `time` is a date, `save` is laid over a new save, `radius` is how far the map is loaded, `beyond` also loads the city around it. */
export async function boot({ radius = 200, time = '2026-06-21T15:40:00-05:00', save = {}, settings: more = {}, beyond = false } = {}) {
  const settings = { ...DEFAULTS, viewRadius: radius, ...more }, store = new Store();
  Object.assign(store.data, { tutorial: true }, save);
  const [man, atlas] = await Promise.all([loadManifest('data'), Atlas.load('data')]);
  const world = new World(man, 'data', radius), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.12, 20000), canvas = element('canvas');
  camera.rotation.order = 'YXZ';
  scene.add(world.root);
  const said = [], conditions = { ...CLEAR, time: new Date(time) };
  const sun = new SunLight(0xffffff, 2.7);
  scene.add(sun);
  const stage = { scene, camera, sun, zoom: 0, renderer: { domElement: canvas }, air: { sheltered: false, cover: 0 }, conditions, apply() {}, lens() { camera.fov = settings.fov + stage.zoom; camera.updateProjectionMatrix(); }, clip(near = 0.12) { camera.near = near; camera.updateProjectionMatrix(); }, render() {} };
  const hud = new Proxy({ root: element(), mid: element(), low: element(), right: element(), touch: false }, { get: (t, p) => (p in t ? t[p] : p === 'how' ? (a) => a : p === 'say' ? (s) => { said.push(s); } : p === 'news' ? (kind, names, key) => { if (names.length) said.push(headline(kind, names, (a) => a, key)); } : p === 'line' ? (w, s) => { said.push(`${w}: ${s}`); } : p === 'announce' ? (a, b) => { said.push(`* ${a}${b ? `, ${b}` : ''}`); } : () => {}), set: (t, p, v) => { t[p] = v; return true; } });
  const live = { data: { at: 0, weather: null, aqi: null, waves: null, cubs: null, seen: [0, 0, 0] }, age: Infinity, tick() {} };
  const input = new Input(canvas), game = new Game(world, atlas, live, stage, input, hud, settings, store), player = game.player;
  await world.init();
  if (beyond) await world.beyond.load();
  game.outside = (dt) => { game.real = conditions; stage.conditions = game.charm(dt); }; // the test sets time and weather
  await ahead([HOODS, OUTSIDE]); // all of the program at once, but for SIM_LATE
  landmarks(game);
  input.active = true;

  const s = {
    game, world, store, input, stage, conditions, player, atlas, settings, said, garage: game.garage,
    frame(dt = STEP) { game.frame(dt); input.endFrame(); },
    /** Let time pass. `each` runs after every frame; returning true stops. */
    run(seconds, each, dt = STEP) { for (let t = 0; t < seconds - 1e-9; t += dt) { s.frame(dt); if (each?.(t)) return true; } return false; },
    tap(code) { input.set(code, true); s.frame(); input.set(code, false); s.frame(); },
    hold(codes, seconds, each) { for (const c of [codes].flat()) input.set(c, true); const r = s.run(seconds, each); for (const c of [codes].flat()) input.set(c, false); return r; },
    /** Teleport the way the map does and wait for the landing. Gives false if it never comes. */
    async go(x, z, o) {
      game.goTo(x, z, o);
      for (let i = 0; i < 4000 && !game.settled; i++) { s.frame(); await pause(); }
      return game.settled;
    },
    /** Stand at an exact spot, at the height of the floor nearest to `y`. */
    async put(x, z, yaw = 0, y) {
      player.x = x; player.z = z; game.settled = false; game.landing = null;
      for (let i = 0; i < 4000 && !(world.isReady(x, z, 60) && game.sites.ready(x, z)); i++) { s.frame(); await pause(); }
      game.settled = true;
      game.arrive(x, z, yaw);
      if (y !== undefined) { player.y = world.floor(x, z, y).y; player.eyeY = player.y + 1.66; }
      player.grounded = true;
    },
    face(x, z) { player.yaw = Math.atan2(player.x - x, player.z - z); },
  };
  return s;
}

/** Collects results in the same way as the browser suites. */
export function suite(name) {
  let n = 0, bad = 0;
  const errors = [], log = console.error;
  console.error = (...a) => { errors.push(a.map((q) => q?.stack ?? q).join(' ')); };
  return {
    ok(v, text) { n++; if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${text}`); },
    done() {
      this.ok(!errors.length, `no errors${errors.length ? `: ${errors.slice(0, 3).join('\n').slice(0, 1500)}` : ''}`);
      console.error = log;
      console.log(`${name}: ${n - bad}/${n} passed`);
      process.exit(bad ? 1 : 0);
    },
  };
}
/** Milliseconds of work in `run`. Unlike the clock it does not count what other programs do on a busy machine meanwhile. */
export function work(run) { const a = process.cpuUsage(); run(); const b = process.cpuUsage(a); return (b.user + b.system) / 1000; }
/** Repeatable random numbers. */
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
