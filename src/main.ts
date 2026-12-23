import './ui/style.css';
import { audio } from './core/audio';
import { Input } from './core/input';
import { Store } from './core/save';
import { loadSettings } from './core/settings';
import { Game } from './game/game';
import { Stage } from './render/stage';
import { Hud } from './ui/hud';
import { loadManifest } from './world/manifest';
import { World } from './world/world';

const BASE = `${import.meta.env.BASE_URL}data`;
/** Damen, North and Milwaukee. */
const SPAWN = { x: -2262, z: 1062, yaw: 2.3 };

async function boot() {
  const host = document.getElementById('app')!;
  const settings = loadSettings(), store = new Store();
  const stage = new Stage(host, settings);
  const input = new Input(stage.renderer.domElement);
  const hud = new Hud(document.body);
  try {
    const man = await loadManifest(BASE);
    const world = new World(man, BASE, settings.viewRadius);
    stage.scene.add(world.root);
    const game = new Game(world, stage, input, hud, settings, store), player = game.player;
    await world.init();
    [player.x, player.z] = [SPAWN.x, SPAWN.z];
    player.yaw = SPAWN.yaw;

    let started = false, last = performance.now(), fps = 0, frames = 0, fpsAt = last;
    const frame = (dt: number, render: boolean) => {
      game.frame(dt);
      if (!game.settled && world.isReady(player.x, player.z)) {
        game.settled = true;
        player.place(player.x, player.z);
        hud.ready('Start');
      }
      hud.message(game.settled && started && !world.isReady(player.x, player.z, 20) ? 'Loading this block' : null);
      hud.tick(dt);
      store.tick(dt);
      if (render) stage.render(dt, stage.camera.position.y - world.surface(player.x, player.z).y);
      if (hud.debugOpen) {
        const r = stage.renderer.info.render;
        hud.setDebug([
          `${fps.toFixed(0)} fps, ${r.calls} draw calls, ${(r.triangles / 1e6).toFixed(2)} M triangles`,
          `x ${player.x.toFixed(1)}  z ${player.z.toFixed(1)}  y ${player.y.toFixed(2)}`,
          `chunks ${world.chunks.size} loaded, ${world.pending} pending, ${world.collision.count} solids`,
        ].join('\n'));
      }
      input.endFrame();
    };
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      frames++;
      if (t - fpsAt > 500) { fps = (frames * 1000) / (t - fpsAt); frames = 0; fpsAt = t; }
      if (!sim.paused) frame(dt, true);
      requestAnimationFrame(loop);
    };

    hud.onStart = () => { started = true; input.active = true; hud.showStart(false); input.lock(); audio.start(); audio.hush(false); };
    input.onLockChange = (on) => { if (!on && started) { input.active = false; input.clear(); hud.showStart(true); audio.hush(true); } };

    /** Hooks for tests and the browser console. */
    const sim = {
      paused: false, world, game, player, stage, input, settings, store, hud, garage: game.garage,
      /** Advance the simulation without drawing. */
      advance(seconds: number, dt = 1 / 60) { for (let t = 0; t < seconds - 1e-9; t += dt) frame(dt, false); },
      draw() { frame(0, true); },
      async teleport(x: number, z: number, yaw = 0, pitch = 0) {
        player.x = x; player.z = z;
        const t0 = performance.now();
        while (!world.isReady(x, z, world.radius) && performance.now() - t0 < 60000) { world.update(x, z); await new Promise((r) => setTimeout(r, 5)); }
        game.arrive(x, z, yaw, pitch);
      },
    };
    (window as unknown as { sim: typeof sim }).sim = sim;
    requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    hud.fail(`${e instanceof Error ? e.message : e}`);
  }
}

boot();
