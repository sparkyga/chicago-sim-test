import { type Object3D, Vector3 } from 'three';
import './ui/style.css';
import { audio } from './core/audio';
import { Input, typing } from './core/input';
import { readLayout } from './core/keys';
import { Live } from './core/live';
import { Store } from './core/save';
import { loadSettings, saveSettings, type Settings } from './core/settings';
import { Atlas } from './game/atlas';
import { Game } from './game/game';
import { PLACES } from './game/places';
import { QUESTS } from './game/quests';
import { FRONTS } from './landmarks/exteriors/fronts';
import { landmarks } from './landmarks';
import { U } from './render/materials';
import { Stage } from './render/stage';
import { el } from './ui/dom';
import { Hud } from './ui/hud';
import { LiveWidget } from './ui/live';
import { MapBase, MiniMap, type MapModel } from './ui/map';
import { Menu } from './ui/menu';
import { PadMenu } from './ui/pad';
import { photo } from './ui/photo';
import { Touch } from './ui/touch';
import { loadManifest } from './world/manifest';
import { World } from './world/world';

const BASE = `${import.meta.env.BASE_URL}data`;
/** On the path at North Avenue Beach: the beach house on the left, downtown straight ahead. */
const SPAWN = { x: 2067, z: 655, yaw: -2.95 };

async function boot() {
  const host = document.getElementById('app')!;
  const settings = loadSettings(), store = new Store(), hud = new Hud(document.body);
  try {
    let stage: Stage;
    try { stage = new Stage(host, settings); } catch (e) { console.error(e); throw new Error('This browser gives no 3D graphics (WebGL 2). Switch on graphics acceleration in its settings, or use another browser.'); }
    const input = new Input(stage.renderer.domElement);
    void readLayout();
    document.body.classList.toggle('is-touch', input.touch);
    const [man, atlas] = await Promise.all([loadManifest(BASE), Atlas.load(BASE)]);
    const world = new World(man, BASE, settings.viewRadius), live = new Live();
    stage.scene.add(world.root);
    stage.before.push((cam, reach) => world.view(cam, stage.air.yearday, reach, stage.renderer.domElement.height));
    const game = new Game(world, atlas, live, stage, input, hud, settings, store), player = game.player;
    // Hand-built places wait for their programs only where the browser can say when it is done. Asking the others (Firefox) would mean waiting for them.
    // The walls of the houses are begun early everywhere, while the map is still on its way.
    const tells = stage.renderer.getContext().getExtension('KHR_parallel_shader_compile'), warm = (o: Object3D) => stage.renderer.compileAsync(o, stage.camera, stage.scene);
    if (tells) game.sites.warm = world.warm = warm; else world.warm = async (o) => stage.renderer.compile(o, stage.camera, stage.scene);
    world.onLoad = (share) => hud.loading(share);
    addEventListener('offline', () => hud.loading(null));
    await world.init();

    // Interface around the game.
    const veil = el('div', 'veil'), widget = new LiveWidget(), base = new MapBase(world);
    hud.root.before(veil); // under the interface, or nobody could read that a block is still loading
    game.onVeil = (on) => veil.classList.toggle('on', on);
    const model: MapModel = {
      at: () => player,
      vehicle: () => { const v = game.garage.current; return v && !game.garage.riding ? { x: v.x, z: v.z, name: v.def.name } : null; },
      waypoint: () => game.waypoint,
      mark: (p) => { game.waypoint = p; },
      visited: (id) => store.data.places.includes(id),
      hoodVisited: (n) => store.data.hoods.includes(n),
      quests: () => QUESTS.filter((q) => q.x !== undefined && !q.secret && !game.quests.has(q.id)),
      marks: () => game.marks,
      stuck: () => game.stuck,
      close: () => menu.close(),
      go: (p) => {
        menu.close();
        const at = (q: { x?: number; z?: number }) => q.x === p.x && q.z === p.z, f = FRONTS[p.place ?? PLACES.find(at)?.id ?? ''], q = [...QUESTS, ...game.games.list, ...game.games.list.flatMap((v) => v.spots ?? []), ...game.marks.flatMap((l) => l.pins?.() ?? [])].find(at);
        if (game.waypoint && Math.hypot(game.waypoint.x - p.x, game.waypoint.z - p.z) < 60) game.waypoint = null;
        if (f) { game.goTo(f[0], f[1], { face: [f[2], f[3]] }); return; }
        const s = !p.place && !q && atlas.hoods.some(at) ? atlas.closest(p.x, p.z) : null; // a neighborhood is a name on the map: go to a street in it
        if (s) game.goTo(s.x, s.z, { along: [s.dx, s.dz] }); else game.goTo(p.x, p.z, q?.look ? { face: q.look } : p.place || q ? { face: [p.x, p.z] } : {});
      },
    };
    const mini = new MiniMap(base, atlas, model), menu = new Menu(document.body, game, base, model);
    game.studioBox = () => menu.free();
    hud.right.append(widget.el);
    hud.low.insertBefore(mini.el, hud.low.lastElementChild);
    hud.mid.insertBefore(game.question.root, hud.mid.querySelector('.ask') ?? hud.mid.lastElementChild); // before the card of a race, which looks the same
    hud.root.append(game.wheel.root);
    const touch = new Touch(input, stage.renderer.domElement, (t) => { if (t === 'gestures') game.gestures(); else menu.open(t); });
    hud.root.append(touch.root);
    hud.tappable(input);
    hud.touch = input.touch;
    game.onKeys = (k, run) => touch.keys(k, run);
    input.onTouch = (on) => { hud.touch = on; touch.mode(on); };
    landmarks(game);

    // Where to begin: the beach the first time, the last position after that.
    // Whoever left the tutorial open but has been around since does not have to start over.
    const was = store.data.at, at = was && world.clampToPlay(was.x, was.z), known = store.data.tutorial || store.data.xp >= 100, back = !!at && known && Math.hypot(at[0] - was.x, at[1] - was.z) < 30, first = back ? { x: at[0], z: at[1], yaw: was.yaw } : SPAWN;
    if (known) store.data.tutorial = true;
    [player.x, player.z] = [first.x, first.z];
    player.yaw = first.yaw;

    let unseen = 0, started = false, told = false, last = performance.now(), fps = 0, frames = 0, fpsAt = last, slow = 0;
    const play = () => {
      started = true; input.active = true; hud.showStart(false); input.lock(); audio.start(); audio.hush(false);
      // A press on a controller does not count for browsers when it comes to sound.
      if (input.padded) setTimeout(() => { if (audio.waits && input.padded && !told) { told = true; hud.say('No sound yet: this browser wants a click or a key first', 6); } }, 1500);
    };
    /** Controller buttons that belong to the interface: closing menus, answering questions. */
    const pads = new PadMenu(menu, hud, input), pad = (dt: number) => {
      const down = input.pressed, Q = game.question, any = (...b: number[]) => b.some((i) => down.has(i));
      if (pads.update(dt, started)) { if (down.size) input.clear(); return; }
      if (!down.size) return;
      if (any(9)) { menu.open('help'); return; }
      // B stops a timed run or turns a question down. In the air it comes down, and in the tutorial it would skip too easily.
      if (any(1) && (!Q.root.hidden || !(game.tutorial.running || ['pack', 'air', 'plane'].includes(game.garage.def?.kind ?? '')))) hud.skip();
      if (Q.root.hidden) { if (any(0) && game.wheel.on) { game.pickGesture(); input.clear(); } return; } // not a jump
      if (any(12, 14)) Q.step(-1); else if (any(13, 15)) Q.step(1); else if (any(0)) Q.take(); else return;
      input.clear(); // not the garage, the journal or a jump
    };
    const frame = (dt: number, render: boolean) => {
      input.poll(dt);
      pad(dt);
      game.frame(dt);
      if (!game.settled && !started && world.isReady(player.x, player.z) && game.sites.ready(player.x, player.z)) {
        const wet = world.surface(player.x, player.z).water, ride = back && !(store.data.ride === 'plane' && !wet) ? store.data.ride : '', up = back ? game.perch(player.x, player.z, was!.y) : null, spot = back && up === null && !(ride && wet) ? game.openSpot(player.x, player.z) : null;
        game.settled = true;
        game.arrive(spot?.[0] ?? player.x, spot?.[1] ?? player.z, player.yaw, back ? 0 : -0.04, up);
        if (ride || (back && up === null && !spot && wet)) game.garage.summon(ride || 'boat'); // on the lake nobody should come back swimming
        hud.ready(back ? `Continue in ${game.explore.areaAt(player.x, player.z).replace(/^The /, 'the ')}`.replace('in Lake Michigan', 'at Lake Michigan').replace('in the lakefront', 'at the lakefront') : 'Start', back);
      }
      hud.setPad(input.padded && !input.touch);
      hud.message(stage.gone && performance.now() - stage.gone > 2500 ? 'The picture is gone: the browser needed the graphics memory. If it does not come back, reload the page. Your progress is kept.' : started && (!game.settled || !world.isReady(player.x, player.z, 20)) ? !world.missing(player.x, player.z) ? 'Loading this block' : navigator.onLine === false ? 'No connection. This block comes as soon as there is one.' : `This block does not arrive. I keep trying. ${hud.how('M opens the map.', 'You can go elsewhere with Map.')}` : null);
      if (game.question.root.hidden && !game.races.on) hud.tick(dt); // place names wait until a question is answered or a race is over
      store.tick(dt);
      if (started && settings.minimap) mini.update(dt, Math.hypot(player.vx, player.vz));
      mini.el.hidden = !settings.minimap;
      mini.dim(U.uNight.value > 0.55);
      widget.update(new Date(), stage.conditions.time, live, settings);
      // Behind the veil, or before the start, a picture now and then is enough. The time goes into loading.
      if (render && (game.settled || ++unseen % 4 === 0)) stage.render(dt, stage.camera.position.y - world.surface(player.x, player.z).y);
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

    /** Step the picture quality down when frames stay slow. If that does not help, something else sets the pace,
     *  such as a phone saving power, so put the last step back and leave it. */
    let undo: { fps: number; was: Pick<Settings, 'renderScale' | 'viewRadius' | 'shadows'> } | null = null, settled = false;
    const adapt = () => {
      if (!settings.auto || settled || !input.active || document.hidden || world.pending > 2) { slow = 0; return; }
      slow = fps < (settings.calm ? 24 : 33) ? slow + 1 : 0;
      if (undo && slow === 0) undo = null;
      if (slow < 8) return;
      slow = 0;
      if (undo && fps < undo.fps * 1.08) { Object.assign(settings, undo.was); settled = true; saveSettings(settings); game.applySettings(); return; }
      undo = { fps, was: { renderScale: settings.renderScale, viewRadius: settings.viewRadius, shadows: settings.shadows } };
      if (settings.renderScale > 0.8) settings.renderScale = 0.8; else if (settings.viewRadius > 440) settings.viewRadius = 440; else if (settings.shadows) settings.shadows = false; else if (settings.renderScale > 0.6) settings.renderScale = 0.6; else if (settings.viewRadius > 320) settings.viewRadius = 320; else return;
      saveSettings(settings);
      game.applySettings();
      hud.say('Running slowly, so I lowered the picture quality. Settings has the switches.', 5);
    };
    const loop = (t: number) => {
      requestAnimationFrame(loop);
      if (settings.calm && t - last < 31) return;
      const dt = Math.max(0, Math.min(0.1, (t - last) / 1000)); // the first frame can carry a time from before the game was ready
      last = t;
      frames++;
      if (t - fpsAt > 500) { fps = (frames * 1000) / (t - fpsAt); frames = 0; fpsAt = t; if (started && !sim.paused) adapt(); }
      if (!sim.paused) frame(dt, true);
    };

    hud.onStart = (fresh) => {
      started = true;
      if (fresh) { game.goTo(SPAWN.x, SPAWN.z, { yaw: SPAWN.yaw }); }
      play();
      if (!store.data.tutorial) game.tutorial.begin();
    };
    game.menu = (t, section) => { menu.open(t, section); };
    game.photo = () => { void photo(stage, (t) => hud.say(t, 2.4)); };
    menu.onOpen = () => { input.active = false; input.clear(); input.unlock(); audio.hush(true); show(true); };
    menu.onClose = () => { game.studio = null; stage.lens(); show(false); input.clear(); if (started) play(); }; // the key that closed it must not open it again
    const show = (on: boolean) => { hud.root.classList.toggle('under', on); if (on && menu.tab === 'map') game.mapOpened = true; };
    store.onLost = () => hud.say('This browser does not keep your progress: its storage is full or switched off. A code under Settings, Move to another device, saves it.', 9);
    input.onRefused = () => hud.say('Click to look around', 5);
    // Losing the mouse, as with Escape, opens the menu. Notices can come late, so look again a moment later.
    input.onLockChange = (on) => { if (!on) setTimeout(() => { if (!input.locked && started && input.active && !menu.isOpen) menu.open('help'); }, 90); };
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && started && input.active && !menu.isOpen) { e.stopImmediatePropagation(); menu.open('help'); } }, true);
    // Turn the avatar in the Look tab.
    let turning = -1, turnX = 0;
    menu.root.addEventListener('pointerdown', () => { turning = -1; });
    stage.renderer.domElement.addEventListener('pointerdown', (e) => { if (turning < 0 && game.studio !== null) { turning = e.pointerId; turnX = e.clientX; } });
    for (const t of ['pointerup', 'pointercancel'] as const) addEventListener(t, (e) => { if (e.pointerId === turning) turning = -1; });
    addEventListener('pointermove', (e) => { if (e.pointerId === turning && game.studio !== null) { game.studio -= (e.clientX - turnX) * 0.011; turnX = e.clientX; } });
    document.addEventListener('visibilitychange', () => { audio.sleep(document.hidden); if (document.hidden) input.clear(); });
    // Android: a swipe from the edge means Back, which would leave the game. Open or close the menu instead.
    if (/Android/i.test(navigator.userAgent)) {
      const guard = () => history.pushState({ sim: 1 }, '');
      addEventListener('popstate', () => { if (!started) return; guard(); if (menu.isOpen) menu.close(); else menu.open('help'); });
      hud.onStart = ((start) => (fresh: boolean) => { if (!started) guard(); start(fresh); })(hud.onStart);
    }
    // A phone switches its screen off after half a minute without a touch, in the middle of a train ride or a film, and a laptop while somebody
    // plays with a controller. Not while somebody plays, or has until a few minutes ago.
    let awake: { release(): Promise<void>; released: boolean } | null = null, asked = false, touched = 0;
    for (const t of ['pointerdown', 'keydown'] as const) addEventListener(t, () => { touched = performance.now(); }, { capture: true, passive: true });
    const lamp = () => {
      const want = started && !document.hidden && performance.now() - Math.max(touched, input.padAt) < 6 * 60000, lock = (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<NonNullable<typeof awake>> } }).wakeLock;
      if (!want) { if (awake) { void awake.release().catch(() => {}); awake = null; } return; }
      if (!lock || asked || (awake && !awake.released)) return;
      asked = true;
      lock.request('screen').then((w) => { awake = w; }, () => {}).finally(() => { asked = false; });
    };
    setInterval(lamp, 5000);
    // The keyboard of an iPhone can leave the page shifted when it goes.
    addEventListener('focusout', () => setTimeout(() => { if (!typing(document.activeElement)) scrollTo(0, 0); }, 60));
    // Phones: no page zoom, no long-press menus over the picture.
    for (const t of ['gesturestart', 'gesturechange']) addEventListener(t, (e) => e.preventDefault(), { passive: false });
    stage.renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
    const facing = () => { const q = new Vector3(1, 0, 0).applyQuaternion(game.avatar.root.quaternion); return Math.atan2(-q.z, q.x); }, tab = menu.open.bind(menu);
    menu.open = (t, section) => { tab(t, section); game.studio = t === 'look' ? game.studio ?? game.viewFrom(facing() + Math.PI / 2 - 0.35) : null; if (t !== 'look') stage.lens(); if (t === 'map') game.mapOpened = true; };

    /** Hooks for tests and the browser console. */
    const sim = {
      paused: false, play, world, game, player, stage, input, settings, store, hud, menu, live, atlas, audio, garage: game.garage,
      /** Advance the simulation without drawing. */
      advance(seconds: number, dt = 1 / 60) { for (let t = 0; t < seconds - 1e-9; t += dt) frame(dt, false); },
      draw() { frame(0, true); },
      async teleport(x: number, z: number, yaw = 0, pitch = 0) {
        player.x = x; player.z = z;
        const t0 = performance.now();
        while (!world.isReady(x, z, world.radius) && performance.now() - t0 < 60000) { world.update(x, z); await new Promise((r) => setTimeout(r, 5)); }
        for (let i = 0; i < 400 && !game.sites.ready(x, z); i++) { game.sites.update(0, x, z); if (i % 8 === 7) await new Promise((r) => setTimeout(r, 0)); }
        game.settled = true;
        game.arrive(x, z, yaw, pitch);
      },
    };
    (window as unknown as { sim: typeof sim }).sim = sim;
    requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    hud.fail(e instanceof Error && e.cause ? 'The map did not arrive. Check the connection.' : `${e instanceof Error ? e.message : e}`);
  }
}

boot();
