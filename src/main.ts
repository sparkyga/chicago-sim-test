import { G as LEAVES } from './render/leaves';
import { TRY } from './game/tryout';
import { type Object3D, Vector3 } from 'three';
import './ui/style.css';
import { audio } from './core/audio';
import { present } from './core/clock';
import { Input, typing } from './core/input';
import { readLayout } from './core/keys';
import { Live } from './core/live';
import { Store } from './core/save';
import { loadSettings, saveSettings, type Settings } from './core/settings';
import { Atlas } from './game/atlas';
import { Game } from './game/game';
import { gridAt, pair } from './game/grid';
import { PLACES } from './game/places';
import { QUESTS } from './game/quests';
import { front, FRONTS } from './landmarks/exteriors/fronts';
import { landmarks } from './landmarks';
import { ahead } from './landmarks/near';
import { OUTSIDE } from './landmarks/exteriors';
import { HOODS } from './landmarks/hoods';
import { trouble } from './core/part';
import { U } from './render/materials';
import { Stage } from './render/stage';
import { sunAt, moonAt } from './core/sun';
import { LAT, LON } from './render/atmosphere';
import { Compass, type Bearing } from './ui/compass';
import { press, el } from './ui/dom';
import { Hud } from './ui/hud';
import { LiveWidget } from './ui/live';
import { MapBase, MiniMap, type MapModel } from './ui/map';
import { Menu } from './ui/menu';
import { PadMenu } from './ui/pad';
import { Booth } from './ui/photo';
import { Screen } from './ui/screen';
import { Touch } from './ui/touch';
import { loadManifest } from './world/manifest';
import { C } from './world/classes';
import { World } from './world/world';

const BASE = `${import.meta.env.BASE_URL}data`;
/** On the path at North Avenue Beach: the beach house on the left, downtown straight ahead. */
const SPAWN = { x: 2067, z: 655, yaw: -2.95 };

async function boot() {
  const host = document.getElementById('app')!;
  const settings = loadSettings(), store = new Store(), hud = new Hud(document.body);
  try {
    let stage: Stage;
    try { stage = new Stage(host, settings); } catch (e) { console.error(e); throw new Error('This browser cannot draw 3D graphics (WebGL 2). Turn on graphics acceleration in its settings, or use another browser.'); }
    const input = new Input(stage.renderer.domElement);
    void readLayout();
    document.body.classList.toggle('is-touch', input.touch);
    // Where one was last: the city around there comes first, of the map and of the program.
    let from: [number, number] | null = null; try { from = pair(decodeURIComponent(location.hash)); } catch { /* a damaged link is no link */ }
    from ??= store.data.at ? [store.data.at.x, store.data.at.z] : [SPAWN.x, SPAWN.z];
    const parts = ahead([HOODS, OUTSIDE], from[0], from[1], settings.viewRadius); parts.catch(() => {}); // whoever waits for it hears what is wrong
    const [man, atlas] = await Promise.all([loadManifest(BASE), Atlas.load(BASE)]);
    const world = new World(man, BASE, settings.viewRadius), live = new Live();
    world.split = stage.split;
    stage.scene.add(world.root);
    stage.before.push((cam, reach) => { const q = stage.conditions; world.halos.update(Math.min(1, Math.max(q.rain * 0.55, q.snow * 0.7, Math.min(1, 700 / q.visibility)))); world.view(cam, stage.air.yearday, reach, stage.renderer.domElement.height); });
    const game = new Game(world, atlas, live, stage, input, hud, settings, store), player = game.player;
    // Trees give way to the view of the player from behind (render/grove.ts).
    stage.before.push((cam) => { const y = player.y + 1.1, d = Math.hypot(cam.position.x - player.x, cam.position.y - y, cam.position.z - player.z); LEAVES.uMe.value.set(player.x, y, player.z, !game.first && d > 0.9 && d < 14 ? 1 : 0); });
    // Hand-built places wait for their programs only where the browser can say when it is done. Asking the others (Firefox) would mean waiting for them.
    // The walls of the houses are begun early everywhere, while the map is still on its way.
    const tells = stage.renderer.getContext().getExtension('KHR_parallel_shader_compile'), warm = (o: Object3D) => stage.renderer.compileAsync(o, stage.camera, stage.scene);
    if (tells) game.sites.warm = world.warm = warm; else world.warm = async (o) => stage.renderer.compile(o, stage.camera, stage.scene);
    // Asking costs nothing: only who wants to draw with a program has to wait for it.
    stage.renderer.compile(stage.scene, stage.camera); stage.renderer.compile(world.samples(), stage.camera, stage.scene);
    world.onLoad = (share) => hud.loading(share);
    addEventListener('offline', () => hud.loading(null));
    await world.init(from); await parts;
    stage.before.push((cam) => world.see(cam.position));

    // Interface around the game.
    const veil = el('div', 'veil'), widget = new LiveWidget(), base = new MapBase(world);
    hud.root.before(veil); // under the interface, or nobody could read that a block is still loading
    game.onVeil = (on) => veil.classList.toggle('on', on);
    const screen = new Screen(hud, settings);
    const model: MapModel = {
      at: () => player,
      vehicle: () => { const v = game.garage.current; return v && !game.garage.riding ? { x: v.x, z: v.z, name: v.def.name } : null; },
      waypoint: () => game.waypoint,
      mark: (p) => { game.waypoint = p; },
      visited: (id) => store.data.places.includes(id),
      hoodVisited: (n) => store.data.hoods.includes(n),
      quests: () => QUESTS.filter((q) => q.x !== undefined && !q.secret && !game.quests.has(q.id)),
      marks: () => game.marks,
      finder: game.finder, settings, size: () => screen.map(),
      keep: () => { saveSettings(settings); game.applySettings(); },
      stuck: () => game.stuck,
      close: () => menu.close(),
      go: (p) => {
        menu.close();
        game.finder.went(p);
        const at = (q: { x?: number; z?: number }) => q.x === p.x && q.z === p.z, f = FRONTS[p.place ?? PLACES.find(at)?.id ?? ''], q = [...QUESTS, ...game.games.list, ...game.games.list.flatMap((v) => v.spots ?? []), ...game.marks.flatMap((l) => l.pins?.() ?? [])].find(at);
        if (game.waypoint && Math.hypot(game.waypoint.x - p.x, game.waypoint.z - p.z) < 60) game.waypoint = null;
        if (f) { game.goTo(f[0], f[1], { face: [f[2], f[3]] }); return; }
        const s = !p.place && !q && atlas.hoods.some(at) ? atlas.closest(p.x, p.z) : null; // a neighborhood is a name on the map: go to a street in it
        if (s) game.goTo(s.x, s.z, { along: [s.dx, s.dz] }); else game.goTo(p.x, p.z, q?.look ? { face: q.look } : p.place || q ? { face: [p.x, p.z] } : {});
      },
    };
    const mini = new MiniMap(base, atlas, model), menu = new Menu(document.body, game, base, model);
    const compass = new Compass();
    game.onSettings.push(() => screen.apply());
    game.mirror = {
      hud, screen, mini, compass, map: () => new MiniMap(base, atlas, model, true),
      aim: () => aim(9),
      still: (w) => {
        const c = document.createElement('canvas'), o = stage.renderer.domElement;
        c.width = w; c.height = Math.round((w * innerHeight) / innerWidth);
        stage.renderer.render(stage.scene, stage.camera); // it can only be read in the same task that drew it
        c.getContext('2d')!.drawImage(o, 0, 0, c.width, c.height);
        return c;
      },
    };
    let sky: Bearing[] = [], skyT = 0;
    /** Everything the compass points at. */
    const bearings = (dt: number): Bearing[] => {
      const to = (x: number, z: number) => Math.atan2(x - player.x, player.z - z), w = front(game.waypoint);
      if ((skyT -= dt) < 0) { skyT = 5; const t = stage.conditions.time, s = sunAt(t, LAT, LON), m = moonAt(t, LAT, LON); sky = s.elevation > -0.01 ? [{ a: s.azimuth, color: '', kind: 'sun' }] : m.elevation > 0 ? [{ a: m.azimuth, color: '', kind: 'moon' }] : []; }
      return [...sky, ...game.finder.saved().filter((p) => Math.hypot(p.x - player.x, p.z - player.z) < 1600).slice(0, 6).map((p): Bearing => ({ a: to(p.x, p.z), color: p.color, kind: 'dot' })), ...(w ? [{ a: to(w.x, w.z), color: '#e4002b', kind: 'pin' } as Bearing] : [])];
    };
    const aim = (dt: number) => compass.update(stage.camera.rotation.y, bearings(dt), world.classAt(player.x, player.z) !== C.LAKE, screen.scale(), screen.side ? 176 : 300);
    game.studioBox = () => menu.free();
    hud.right.append(widget.el); widget.onLight = () => game.daylight();
    hud.low.insertBefore(mini.el, hud.low.lastElementChild);
    // A finger on the small map opens the large one, wherever there is the button for it.
    press(mini.el, () => { if (input.touch && game.question.root.hidden && document.querySelector<HTMLElement>('.topkeys button')?.offsetParent) menu.open('map'); });
    hud.mid.insertBefore(game.question.root, hud.mid.querySelector('.ask') ?? hud.mid.lastElementChild); // before the card of a race, which looks the same
    hud.root.append(game.wheel.root);
    const touch = new Touch(input, stage.renderer.domElement, (t) => { if (t === 'gestures') game.gestures(); else menu.open(t); });
    hud.root.append(touch.root);
    hud.tappable(input);
    hud.touch = input.touch;
    game.onKeys = (k, run) => touch.keys(k, run);
    input.onTouch = (on) => { hud.touch = on; touch.mode(on); screen.apply(); };
    screen.strip = compass.el;
    landmarks(game);
    screen.apply(); screen.watch();

    // Where to begin: the beach the first time, the last position after that.
    // Whoever left the tutorial open but has been around since does not have to start over.
    const was = store.data.at, at = was && world.clampToPlay(was.x, was.z), known = store.data.tutorial || store.data.xp >= 100, back = !!at && known && Math.hypot(at[0] - was.x, at[1] - was.z) < 30, last = back ? { x: at[0], z: at[1], yaw: was.yaw } : SPAWN;
    /** A link to a spot, such as "…/#2436N-912W". It is used once: loading the page again goes on where one is. */
    const linked = () => { let p: [number, number] | null = null; try { p = pair(decodeURIComponent(location.hash)); } catch { /* a damaged link is no link */ } if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); return p && world.clampToPlay(...p); };
    const link = linked(), first = link ? { x: link[0], z: link[1], yaw: 0 } : last;
    if (known) store.data.tutorial = true;
    [player.x, player.z] = [first.x, first.z];
    player.yaw = first.yaw;

    const booth = new Booth(game);
    document.body.append(booth.root);
    let unseen = 0, started = false, told = false, seen = performance.now(), fps = 0, frames = 0, fpsAt = seen, slow = 0, linkT = 0;
    const play = () => {
      started = true; input.active = true; hud.showStart(false); input.lock(); audio.start(); audio.hush(false);
      // A press on a controller does not count for browsers when it comes to sound.
      if (input.padded) setTimeout(() => { if (audio.waits && input.padded && !told) { told = true; hud.say('No sound yet: this browser wants a click or a key first', 6); } }, 1500);
    };
    /** Controller buttons that belong to the interface: closing menus, answering questions. */
    const pads = new PadMenu(menu, hud, input, booth), pad = (dt: number) => {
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
    /** The first picture. Drawn at once it would stand still for seconds: the graphics chip has to get dozens of programs ready, and three.js waits for every one of them. Asked for all together
     *  beforehand they are made side by side, while the map goes on loading. Then one can start. */
    let painted = false, ordered = false;
    const paint = (then: () => void) => {
      let done = false; const go = () => { if (done) return; done = true; painted = true; then(); };
      setTimeout(go, 15000);
      stage.ask();
      if (painted || !tells) { go(); return; }
      stage.renderer.compileAsync(stage.scene, stage.camera).then(go, go);
    };
    /** While this page was open a newer version has gone online, and what this one has not fetched yet is gone: the city goes on without it, houses instead of what was built by hand. Or a file just does not come. Asked once
     *  it suits, and again after a while. Leaving the page keeps the place. */
    let rest = 0;
    const offer = () => {
      if (performance.now() < rest || !game.settled || game.act || game.races.on || !game.question.root.hidden || !input.active) return;
      const [x, z] = [player.x, player.z]; rest = Infinity;
      void game.ask(trouble.is === 'gone' ? 'There is a new version' : 'A part of the game does not arrive', 'Load the page again? You come back to this spot.', ['Load it now'], 'Later').then((i) => { if (i === 0) location.reload(); else rest = performance.now() + (Math.hypot(player.x - x, player.z - z) > 2 ? 60000 : 900000); });
    };
    const frame = (dt: number, render: boolean) => {
      input.poll(dt);
      if (booth.on) { pads.shoot(dt); booth.frame(dt); if (render) stage.render(0, stage.camera.position.y - world.surface(player.x, player.z).y); input.endFrame(); return; }
      pad(dt);
      game.frame(dt); touch.tick(dt);
      if (booth.asked) booth.open();
      if (link && !game.settled && !started && !linkT && world.isReady(player.x, player.z) && game.sites.ready(player.x, player.z)) {
        // Arrive as after a teleport. Whoever only looks at the link and goes away again has not moved.
        linkT = 1; const keep = store.data.at;
        game.goTo(link[0], link[1]); game.frame(0); store.data.at = keep; veil.classList.remove('on');
        const open = () => hud.ready(`Start at ${gridAt(...link).text}`, back ? `Continue in ${game.explore.areaAt(last.x, last.z).replace(/^The /, 'the ')}`.replace('in Lake Michigan', 'at Lake Michigan').replace('in the lakefront', 'at the lakefront') : 'Go to the beach');
        paint(open);
      } else if (!link && !game.settled && !started && world.isReady(player.x, player.z) && game.sites.ready(player.x, player.z)) {
        const wet = world.surface(player.x, player.z).water, ride = back && !(store.data.ride === 'plane' && !wet) ? store.data.ride : '', stand = back ? game.perchNear(player.x, player.z, was!.y) : null, up = stand ? stand[2] : null, spot = back && up === null && !(ride && wet) ? game.openSpot(player.x, player.z) : null;
        game.settled = true;
        // The city around the map waits until the first picture and the blocks around the player are there, ten seconds at most: it is five megabytes, and one sees them first.
        const t0 = performance.now(), later = () => { if (performance.now() - t0 < 10000 && !(painted && world.isReady(player.x, player.z, world.radius) && !world.pending)) { setTimeout(later, 200); return; } world.beyond.load().catch((e) => console.error('The city around the map did not load', e)); };
        later();
        game.arrive(spot?.[0] ?? stand?.[0] ?? player.x, spot?.[1] ?? stand?.[1] ?? player.z, player.yaw, back ? 0 : -0.04, up);
        if (ride || (back && up === null && !spot && wet)) game.garage.summon(ride || 'boat'); // on the lake nobody should come back swimming
        const open = () => hud.ready(back ? `Continue in ${game.explore.areaAt(player.x, player.z).replace(/^The /, 'the ')}`.replace('in Lake Michigan', 'at Lake Michigan').replace('in the lakefront', 'at the lakefront') : 'Start', back ? 'Go to the beach' : '');
        paint(open);
      }
      hud.setPad(input.padded && !input.touch);
      hud.message(stage.gone && performance.now() - stage.gone > 2500 ? 'The picture is gone: the browser needed the graphics memory. If it does not come back, reload the page. Your progress is kept.' : started && (!game.settled || !world.isReady(player.x, player.z, 20)) ? !world.missing(player.x, player.z) ? 'Loading this block' : navigator.onLine === false ? 'No connection. This block will load as soon as there is one.' : `This block is not loading. Still trying. ${hud.how('M opens the map.', 'You can go elsewhere with Map.')}` : null);
      if (trouble.is && started) offer();
      if (game.question.root.hidden && !game.races.on) hud.tick(dt); // place names wait until a question is answered or a race is over
      store.tick(dt);
      menu.tick(dt);
      if (started && settings.minimap) mini.update(dt, Math.hypot(player.vx, player.vz));
      mini.el.hidden = !settings.minimap;
      if (started && !menu.isOpen) { if (settings.showCompass) aim(dt); screen.tick(dt); }
      mini.dim(U.uNight.value > 0.55);
      widget.update(present(), stage.conditions.time, live, settings);
      // Behind the veil a picture now and then is enough. The time goes into loading. Before the first one everything waits for its shaders, see paint().
      if (!painted && !ordered) { ordered = true; stage.ask(); } // people, animals, trees and walls: asked for now, done by the time the ground is there
      if (render && painted && (game.settled || ++unseen % 4 === 0)) stage.render(dt, stage.camera.position.y - world.surface(player.x, player.z).y);
      if (hud.debugOpen) {
        const r = stage.renderer.info.render;
        hud.setDebug([
          `${fps.toFixed(0)} fps, ${r.calls} draw calls, ${(r.triangles / 1e6).toFixed(2)} M triangles`,
          `x ${player.x.toFixed(1)}  z ${player.z.toFixed(1)}  y ${player.y.toFixed(2)}`,
          `chunks ${world.chunks.size} loaded, ${world.pending} pending, ${world.collision.count} solids`,
          TRY,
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
      if (settings.calm && t - seen < 31) return;
      const dt = Math.max(0, Math.min(0.1, (t - seen) / 1000)); // the first frame can carry a time from before the game was ready
      seen = t;
      frames++;
      if (t - fpsAt > 500) { fps = (frames * 1000) / (t - fpsAt); frames = 0; fpsAt = t; if (started && !sim.paused) adapt(); }
      if (!sim.paused) frame(dt, true);
    };

    hud.onStart = (fresh) => {
      started = true;
      if (fresh) { const to = link && back ? last : SPAWN; game.goTo(to.x, to.z, { yaw: to.yaw }); }
      play();
      if (!store.data.tutorial) game.tutorial.begin(); else { const more = game.progress.welcome(); if (more) setTimeout(() => hud.say(more, 6), 5000); }
    };
    game.menu = (t, section) => { menu.open(t, section); };
    game.photo = () => { booth.asked = true; };
    booth.onOpen = () => audio.hush(true);
    booth.onClose = () => { if (started) play(); };
    // A link opened in the same tab while the game runs.
    addEventListener('hashchange', () => { const p = linked(); if (!p || !started || game.stuck) return; booth.close(); menu.close(); game.goTo(p[0], p[1]); hud.say(`This is ${gridAt(...p).text}`, 5); });
    menu.onOpen = () => { input.active = false; input.clear(); input.unlock(); audio.hush(true); show(true); };
    menu.onClose = () => { game.studio = null; stage.lens(); show(false); input.clear(); if (started) play(); }; // the key that closed it must not open it again
    const show = (on: boolean) => { hud.root.classList.toggle('under', on); if (on && menu.tab === 'map') game.mapOpened = true; };
    store.onLost = () => hud.say('This browser does not keep your progress: its storage is full or switched off. A code under Settings, Move to another device, saves it.', 9);
    input.onRefused = () => hud.say('Click to look around', 5);
    // Losing the mouse, as with Escape, opens the menu. Notices can come late, so look again a moment later. Whoever plays with a controller has Start for that.
    input.onLockChange = (on) => { if (!on && !input.padded) setTimeout(() => { if (!input.locked && started && input.active && !menu.isOpen && !booth.on) menu.open('help'); }, 90); };
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && started && input.active && !menu.isOpen) { e.stopImmediatePropagation(); if (booth.on) booth.close(); else menu.open('help'); } }, true);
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
      addEventListener('popstate', () => { if (!started) return; guard(); if (booth.on) booth.close(); else if (menu.isOpen) menu.close(); else menu.open('help'); });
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
      paused: false, play, world, game, player, stage, input, settings, store, hud, menu, booth, live, atlas, audio, garage: game.garage,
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
