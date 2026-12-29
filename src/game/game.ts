import type { Beat } from '../anim/mover';
import { Ladders } from '../world/ladders';
import { climbPose } from '../player/pose';
import * as THREE from 'three';
import { audio } from '../core/audio';
import { key, type Input, type Key } from '../core/input';
import { atHour, pass, present, worldTime } from '../core/clock';
import { Lamps } from './lamps';
import { Patch } from './patch';
import { Spell } from './spell';
import { tryout } from './tryout';
import type { Conditions } from '../render/atmosphere';
import { conditions, type Live } from '../core/live';
import { Prompts } from '../core/prompts';
import type { Store } from '../core/save';
import { saveSettings, type Settings } from '../core/settings';
import { doorstep, front } from '../landmarks/exteriors/fronts';
import { cold } from '../landmarks/street/cold';
import { Rig } from '../player/camera';
import { EYE, HEIGHT, OWN, Player, RADIUS } from '../player/player';
import { Fx } from '../render/fx';
import { Breakers, Breath } from './breakers';
import { contactMaterial, quad } from '../render/contact';
import { searchlight } from '../render/searchlight';
import { U } from '../render/materials';
import { People } from '../render/people';
import { Rooms, type Room } from '../render/rooms';
import type { Stage } from '../render/stage';
import { Ask } from '../ui/ask';
import type { Hud } from '../ui/hud';
import type { Layer, Pin } from '../ui/map';
import type { Tab } from '../ui/menu';
import type { Mirror } from '../ui/preview';
import { journalSections, settingSections } from '../ui/pages';
import { Wheel, type Choice } from '../ui/wheel';
import { C } from '../world/classes';
import type { World } from '../world/world';
import { Ambience } from './ambience';
import type { Atlas } from './atlas';
import { WATER } from '../anim/afloat';
import type { Motion } from '../anim/clips';
import { Avatar, type Ghost } from './avatar';
import { Beacon } from './beacon';
import { Claims } from './claims';
import { Edge } from './edge';
import { EMOTES, nth, type Emote } from './emotes';
import { seated } from '../anim/layer';
import type { Gear } from './gear';
import { Explore } from './explore';
import { far, Finder, minutes } from './finder';
import { Games } from './games';
import { gridAt } from './grid';
import { Garage } from './garage';
import { Locals } from './locals';
import { Passing } from './passing';
import { Pastime } from './pastime';
import { controls } from './pilot';
import { Paper } from './news';
import { earned, pick, WALKS } from './looks';
import { railing, underfoot, type Rail } from './underfoot';
import { KEYS, Progress } from './progress';
import { Quests } from './quests';
import { EYES } from './ride/craft';
import { Rider } from './ride/rider';
import { Races } from './race';
import { ramp } from './race/bumps';
import { Sites } from './sites';
import { Soundtrack } from './soundtrack';
import { Tutorial } from './tutorial';
import { VEHICLES, type Def, type Vehicle } from './vehicles';

const MPH = 2.23694, FT = 3.28084;
/** For the turn of the figure when it gets hold of a wall. */
const ASIDE = new THREE.Vector3(), UPWARD = new THREE.Vector3(0, 1, 0), ROUND = new THREE.Quaternion();
/** XP for every kilometre covered. */
const PER_KM = { foot: 25, wheels: 10, water: 10, air: 4, rail: 8 };

const VIEW = key('KeyV', 'V', 'View');
/** Whoever has asked the system for less movement gets a level horizon. */
const STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Squares for finding a way out on foot, in metres. */
const GRID = 0.6, cell = (x: number, z: number) => (Math.round(x / GRID) + 8192) * 16384 + Math.round(z / GRID) + 8192;

type Timed = ((dt: number) => void) & { always?: boolean };
/** For `g.each`: this one's time goes on while everything else stands still (`g.hold`). */
export const always = (f: (dt: number) => void): ((dt: number) => void) => { (f as Timed).always = true; return f; };

/** Lets a landmark take over the player: a train seat, a batter's box, a theatre seat. */
export interface Act {
  /** Heading and controls for the panel at the bottom right. On phones the controls become buttons. */
  title?: string;
  keys?: Key[];
  /** One line under the title, such as a score. */
  note?: string;
  /** Shown when the player tries something that is not possible now. */
  why?: string;
  /** Runs instead of walking. */
  update: (dt: number) => void;
  /** Place the camera. Return false to use the normal walking camera, `own` when it is at the figure's eyes, `all` to draw nothing of the figure. */
  view?: (dt: number, cam: THREE.PerspectiveCamera) => boolean | 'own' | 'all';
  /** In first person the player sees their own body if it is about where the camera is. Not in an act that draws arms of its own: there the figure only throws its shadow. */
  arms?: boolean;
  /** The hands are free, as on a bench: whoever sits there can wave, clap or shrug. */
  gestures?: boolean;
  /** Avatar pose while it runs. Null hides the avatar. */
  pose?: (dt: number) => void;
  /** What is drawn of the figure while the player looks through its eyes and the act leaves the camera to the game. Its neck has to be behind the camera then. Left out, it is as it was before the act. */
  own?: Ghost;
  /** Called when a teleport or a restart ends it. */
  cancel?: () => void;
  /** Calling a vehicle simply ends it. */
  easy?: boolean;
  /** While a score runs no single key ends it: a vehicle key then does what the first E does, it asks. True if it has asked, false if there is nothing to lose; `easy` decides then. */
  asks?: () => boolean;
  /** Keys that it wants although nobody is told: digits, which would call a vehicle. */
  takes?: (code: string) => boolean;
  /** The floor goes along, as in a train: a question is not taken back because of the way it makes. */
  moves?: boolean;
  /** On phones: the left and the right half of the picture are these two keys, for whatever needs two fingers at once. They get no buttons then. */
  halves?: readonly [string, string];
  /** Walking and driving go on as usual, and `update` runs after them: a race. */
  drives?: boolean;
  /** False: no speed is shown beside its title. */
  speed?: false;
  /** On phones: the button that goes faster, if there is one. */
  run?: string;
  /** What the soundtrack should know: a small game, fishing, a race, or `none` for silence. */
  music?: 'none' | 'walk' | 'ride' | 'fish' | 'game' | 'race';
  /** Id of the small game it belongs to: the journal then opens at the games, news about unlocked things waits until it is over, and on a phone the small map and
   *  the buttons at the top make room for it (`body.playing` in the style sheet). */
  game?: string;
}

/** A gesture on its way: seconds since it began, its movement, and what it has in its hands. With `walk` the player has walked off meanwhile, and trunk and arms finish it: `over` is what they play then. */
interface Making { e: Emote; t: number; /** What they sit in meanwhile and go on with after it. */ back?: Making; m?: ReturnType<NonNullable<Emote['motion']>>; gear?: Gear; walk?: boolean; over?: { motion: Motion; t: number; fade?: number } }

/** Everything that happens in the world each frame. */
export class Game {
  readonly player: Player;
  readonly ladders: Ladders;
  readonly avatar: Avatar;
  readonly garage: Garage;
  /** The figure on a vehicle. */
  readonly aboard: Rider;
  readonly rig: Rig;
  readonly prompts = new Prompts();
  readonly fx = new Fx();
  readonly breakers = new Breakers();
  private breath = new Breath();
  /** The soft dark under the feet of the player. */
  private sole = new THREE.Mesh(quad(), contactMaterial('feet', 'dark = 0.7; p = (modelMatrix * vec4(q.x * 0.46, 0.03, q.y * 0.46, 1.0)).xyz;'));
  readonly explore: Explore;
  readonly progress: Progress;
  readonly quests: Quests;
  /** Small games with a best result. */
  readonly games: Games;
  readonly sites: Sites;
  /** What happens to whoever goes past the line around the map. */
  readonly edge: Edge;
  readonly tutorial: Tutorial;
  readonly ambience: Ambience;
  /** The songs, when they come, and which have been heard. */
  readonly music: Soundtrack;
  /** People who will talk. */
  readonly locals: Locals;
  readonly passing: Passing;
  /** What the player does who stands. */
  readonly pastime: Pastime;
  /** Courses, records and ghosts. */
  readonly races: Races;
  /** Who is using a place right now, and what may call for attention. */
  readonly claims: Claims;
  /** Small ads and headlines. */
  readonly news = new Paper();
  readonly beacon = new Beacon();
  /** Routes, saved pins, last places, trains, search. */
  readonly finder: Finder;
  /** Lit interiors of hand-built places. */
  readonly rooms = new Rooms();
  /** The closed room the camera is in, or null outdoors. */
  inside: Room | null = null;
  readonly wheel = new Wheel();
  readonly question = new Ask();
  /** Sections of the journal. A module adds its own: `g.pages.add({ id, title, build })`. */
  readonly pages = journalSections();
  /** Blocks of the settings: `g.options.add({ id, title, build })`. */
  readonly options = settingSections();
  /** Runs after every change of a setting. When a module registers it reads `g.settings` itself. */
  readonly onSettings: ((s: Settings) => void)[] = [];
  /** Music the player walks to, while there is any: see `Beat` in anim/mover.ts. */
  beat: Beat | null = null;
  /** What modules draw on both maps: pins, and one line such as a race course. */
  readonly marks: Layer[] = [];
  /** The gesture being made. */
  get emote() { return this.making; }
  set emote(m: Making | null) { const was = this.making; if (was && was !== m) was.gear?.done(); this.making = m; }
  private making: Making | null = null;
  /** How often each gesture has been made. */
  private gestured = new Map<string, number>();
  /** On the way up after sitting or lying on the ground: the movement, and seconds since it began. */
  private rising: { m: Motion; t: number; /** What the player does once up. */ then?: Emote } | null = null;
  /** Where the figure turns to while it points at something, or null. */
  private toward: number | null = null;
  /** Called when the player makes a gesture, so people and animals nearby can react. */
  readonly onEmote: ((id: string) => void)[] = [];
  private wheelT = 0;
  private wheelStays = false;
  /** A question is on the screen, and somebody waits for the answer. */
  get asks() { return !!this.asking; }
  private asking: { done: (i: number | null) => void; n: number; x: number; z: number } | null = null;
  private coverT = 0; private coverAt = [0, 0];
  /** False while the ground around the player is still loading. */
  settled = false;
  /** Seconds since the player last turned the view with their own hands. */
  get quiet() { return this.still; }
  /** Radians the view has turned, for the tutorial. */
  looked = 0;
  mapOpened = false;
  /** Kept in the save, so that it is still there next time. */
  get waypoint(): Pin | null { return this.store.data.pin; }
  set waypoint(p: Pin | null) { this.store.data.pin = p && { x: p.x, z: p.z, label: p.label, ...(p.place ? { place: p.place } : {}) }; this.store.touch(); }
  /** What a landmark is doing with the player, if anything. */
  get act() { return this.doing; }
  /** Another one ends the one before, as a teleport would. */
  set act(a: Act | null) {
    const was = this.doing;
    if (a && was && was !== a) { this.doing = null; this.claims.acts(null); was.cancel?.(); }
    this.doing = a;
    this.claims?.acts(a);
  }
  private doing: Act | null = null;
  /** Called every frame after the player has moved. Landmarks add themselves here. */
  readonly each: ((dt: number) => void)[] = [];
  /** The same, once the player's figure has its place and its pose for this picture, for whatever follows them without a frame of delay. */
  readonly posed: ((dt: number) => void)[] = [];
  /** For the small copy of the screen in the settings. Set by main. */
  mirror: Mirror | null = null;
  /** Save a picture of the view. Set by main. */
  photo: () => void = () => {};
  /** Opens a menu tab, and in the journal or the settings one of the sections. Set by main. */
  menu: (t: Tab, section?: string) => void = () => {};
  /** Turning the avatar in the Look tab: angle, or null when closed. */
  studio: number | null = null;
  /** Neighborhoods and places visited when the quests about them were last looked at. */
  private seen = -1;
  private landing: { x: number; z: number; yaw: number | null; face: [number, number] | null; along: [number, number] | null; boat: boolean; ride?: string; then: (() => void) | null } | null = null;
  private clock = 0;
  private trip = 0;
  private lastAt: [number, number] = [0, 0];
  onVeil: (on: boolean) => void = () => {};
  /** Tells the touch layer which buttons to show. */
  /** What can be done right now, and what going faster is called, if one can. */
  onKeys: (k: Key[], run: string) => void = () => {};
  /** Set for one frame at a time by `lean` of shows/cues.ts: the angle of view at which its picture fills the screen, and how far to go there. */
  readonly closer = { fov: 0, k: 0 };
  /** The lens is where `closer` brought it. */
  private leant = false;
  /** Seconds since the mouse last moved the view. */
  private still = 0;
  private faceYaw = 0;
  private eye = new THREE.Vector3();

  constructor(readonly world: World, readonly atlas: Atlas, readonly live: Live, readonly stage: Stage, readonly input: Input, readonly hud: Hud, readonly settings: Settings, readonly store: Store) {
    this.player = new Player(world);
    this.patch = new Patch(world);
    this.ladders = new Ladders(world);
    this.player.ladders = this.ladders.around;
    this.avatar = new Avatar(store.data.look);
    this.avatar.terrain = (x, z) => { const P = this.player; return Math.abs(x - P.x) + Math.abs(z - P.z) < 5 ? world.footing(x, z, P.y + 0.6, P) : null; };
    People.ground = (x, z, most, from) => world.footing(x, z, most, from);
    People.weather = (x, y, z, yaw, f) => underfoot(this, x, y, z, yaw, f);
    People.rail = (x, y, z, yaw, slope) => railing(this, x, y, z, yaw, slope);
    People.onstep = (x, z, y, k) => { if (Math.abs(y - this.player.y) < 3) { const n = audio.near(x, z, 9); if (n > 0.05) this.garage.tread.hear(x, z, y + 0.4, 0.4 * n * (0.6 + k)); } };
    this.avatar.onstroke = (x, z) => { const y = this.player.y + WATER; this.fx.burst(x, y, z, 4, 0.7, { life: 0.45, size: 0.05, color: 0xe6f4f8, alpha: 0.6, fall: 9, up: 1.5 }); this.fx.foam.add(x, y + 0.01, z, 0.14, 0.9, 0.35, 0.5); audio.play('step-water', 0.3); };
    this.avatar.onstep = (f, k, x, z) => this.garage.tread.step(f, k, x, z, this.player.y + 0.6, this.avatar.root.rotation.y - Math.PI / 2);
    this.aboard = new Rider(this.avatar);
    this.rig = new Rig(stage.camera, world);
    this.sole.frustumCulled = false; this.sole.renderOrder = 1; stage.scene.add(this.sole, searchlight(2198, 166, 2247)); // the tower beside the Drake
    stage.scene.add(this.avatar.root, this.fx.points, this.fx.foam.mesh, this.beacon.mesh);
    this.progress = new Progress(store, hud);
    this.explore = new Explore(atlas, world, store, this.progress, hud);
    this.quests = new Quests(store, this.progress, hud, atlas);
    this.games = new Games(store, this.progress, hud);
    this.sites = new Sites(world, stage.scene, this.rooms);
    this.garage = new Garage(world, stage.scene, this.player, this.avatar, this.fx, {
      say: (t) => hud.say(t),
      unlocked: (d) => this.unlocked(d),
      busy: () => { if (this.act?.asks?.()) return this.act.why ?? 'Not right now'; if (this.act?.easy) this.leaveAct(); return this.act ? this.act.why ?? 'Not right now' : null; },
      // The player and not the camera, which is still inside when one has just stepped out of the door.
      indoors: () => { const P = this.player, r = this.rooms.at(P.x, P.y + 1, P.z); return !!r && r.keep < 0.5; },
      steering: () => ({ mouse: settings.flyByMouse, invert: settings.invertY, calm: STILL }),
    });
    this.edge = new Edge(this);
    this.tutorial = new Tutorial(this);
    this.ambience = new Ambience(this);
    this.music = new Soundtrack(this);
    hud.busy = () => !!this.act?.game || this.races?.on != null;
    this.progress.quiet = () => this.tutorial.running || !!this.act?.game; // news waits until a small game is over
    this.locals = new Locals(this);
    this.passing = new Passing(this); this.pastime = new Pastime(this);
    this.finder = new Finder(this);
    this.races = new Races(this);
    this.claims = new Claims(this);
    this.wheel.onPick = (i) => { this.wheel.close(); this.gesture(i); };
    this.question.onPick = (i) => this.answer(i);
    store.onLeave = () => { if (this.settled && this.store.data.at && !this.act) this.mark(); };
    this.applySettings();
  }

  unlocked(d: Def) { return d.hunt ? this.store.data.door : this.store.data.xp >= d.xp; }

  /** Take over the settings, after a change or at the start. */
  applySettings() {
    const s = this.settings;
    this.world.radius = s.viewRadius;
    this.world.lite = s.viewRadius < 400;
    audio.volume = s.volume;
    this.hud.hints = s.hints;
    this.stage.apply();
    this.clock = 0;
    for (const f of this.onSettings) f(s);
  }

  /** Begin again from nothing. */
  restart() { this.leaveAct(); this.store.reset(); location.reload(); }

  /** Walking and riding remember their own view. */
  private get cam(): 'foot' | 'ride' { return this.garage.walking ? 'foot' : 'ride'; }
  get first() { return (!this.emote || !!this.emote.walk) && !this.rising && this.store.data.camera[this.cam] === 'first'; }

  /** A reason the player cannot teleport now, or null. */
  get stuck(): string | null { return this.act?.why ?? null; }

  /** Teleport. The world freezes behind a veil until the ground there has loaded. */
  goTo(x: number, z: number, o: { yaw?: number; face?: [number, number]; /** Land on the sidewalk of a street that runs this way. */ along?: [number, number]; /** Bring this vehicle along. */ ride?: string; /** Runs on arrival, instead of getting onto anything. */ then?: () => void } = {}) {
    this.leaveAct();
    this.spell.drop(); this.patch.clear(); this.lamps.off(); this.hold(false);
    if (!this.garage.parkedBy(x, z)) this.garage.forget();
    const P = this.player, W = this.world;
    [P.x, P.z] = W.clampToPlay(x, z);
    P.vx = P.vy = P.vz = 0;
    P.autoRun = false;
    this.landing = { x: P.x, z: P.z, yaw: o.yaw ?? null, face: o.face ?? null, along: o.along ?? null, boat: false, ride: o.ride, then: o.then ?? null };
    this.settled = false;
    this.onVeil(true);
  }

  /** Finish a teleport once the chunk is there. */
  private land() {
    // A place beside the water is reached on its shore; a pin dropped in the water means the water.
    const l = this.landing!, W = this.world, pen = W.enclosed(l.x, l.z), dry = this.openSpot(l.x, l.z), wet = !pen && W.floor(l.x, l.z, 1e4).kind === 'water' && !(l.face && dry), at = wet ? [l.x, l.z] : dry ?? [l.x, l.z];
    this.landing = null;
    if (l.along) {
      // Somewhere on the sidewalk close by from which one looks well down the street.
      const [dx, dz] = l.along, to = [Math.atan2(-dx, -dz), Math.atan2(dx, dz)];
      let far = 0;
      find: for (const k of [0, 8, -8, 17, -17, 28, -28]) for (const s of [1, -1]) for (let r = 5; r < 17; r++) {
        const u = l.x + dx * k - dz * r * s, v = l.z + dz * k + dx * r * s;
        const on = W.surface(u, v).cls;
        if (on !== C.SIDEWALK && on !== C.BRICKS) continue;
        const o = this.openSpot(u, v);
        if (!o || Math.hypot(o[0] - u, o[1] - v) > 2) continue;
        for (const a of to) { const d = this.open(o[0], o[1], a); if (d > far + 2) { far = d; at[0] = o[0]; at[1] = o[1]; l.yaw = a; } }
        if (far > 34) break find;
        break;
      }
      l.yaw ??= to.sort((a, b) => this.open(at[0], at[1], b) - this.open(at[0], at[1], a))[0];
    }
    const yaw = l.face && Math.hypot(l.face[0] - at[0], l.face[1] - at[1]) > 1.5 ? Math.atan2(at[0] - l.face[0], at[1] - l.face[1]) : l.yaw ?? pen?.[2] ?? this.outlook(at[0], at[1], this.player.yaw);
    this.arrive(at[0], at[1], yaw);
    this.settled = true;
    this.mark();
    audio.play('pop');
    if (l.then) l.then(); else if (wet && W.surface(l.x, l.z).water && W.depth(l.x, l.z, W.surface(l.x, l.z).cls) > 1) this.garage.summon('boat'); else if (l.ride) this.garage.summon(l.ride);
    this.onVeil(false);
  }

  /** How far one sees over the ground in a direction, up to 60 m, before a building is in the way. */
  private open(x: number, z: number, yaw: number) {
    const W = this.world, y = W.surface(x, z).y + 1.6, see = (a: number) => { let r = 1; while (r < 60 && !W.collision.blocked(x - Math.sin(a) * r, z - Math.cos(a) * r, y - 0.3, y + 0.3)) r += r < 12 ? 0.8 : 2; return r; };
    return Math.min(see(yaw - 0.22), see(yaw), see(yaw + 0.22));
  }
  /** Keep looking the way one did, unless that means looking at a wall. */
  private outlook(x: number, z: number, yaw: number) {
    let best = yaw, far = this.open(x, z, yaw);
    for (let k = 1; far < 15 && k < 16; k++) { const a = yaw + Math.ceil(k / 2) * (k % 2 ? 0.4 : -0.4), d = this.open(x, z, a); if (d > far + 1) { far = d; best = a; } }
    return best;
  }

  /** End whatever a landmark is doing with the player, and questions, wheel and gesture with it. */
  leaveAct() { const a = this.act; this.act = null; a?.cancel?.(); this.answer(null); this.wheel.close(); this.emote = null; this.rising = null; }

  /** Ask the player to pick an answer. Gives its index, or null when they walk away. */
  ask(who: string, line: string, options: string[], leave = 'Never mind'): Promise<number | null> {
    this.answer(null);
    this.question.open(who, line, options, leave, this.hud.name('Backspace', 'Backspace'));
    if (this.input.padded) this.question.step(1); // so that A takes the first one
    return new Promise((done) => { this.asking = { done, n: options.length, x: this.player.x, z: this.player.z }; });
  }
  /** Whoever asked does not wait any longer: the question goes, as if the player had walked away. */
  unask() { this.answer(null); }
  private answer(i: number | null) { const a = this.asking; this.asking = null; this.question.close(); if (a) { if (i !== null) audio.play('click'); a.done(i); } }

  /** What keeps a gesture from being used, or null. */
  private locked(i: number) { const n = EMOTES[i].need; return !n || earned(n, this.store.data) ? EMOTES[i].wait?.() ?? null : n.text ?? '???'; }
  /** Everything for the wheel: first what one can do, then what is locked. Some keep quiet until they are earned. */
  private choices(): Choice[] { const l = EMOTES.map((e, i) => ({ i, e, locked: this.locked(i) })).filter((c) => c.locked === null || !c.e.need?.hush || earned(c.e.need, this.store.data)); return [...l.filter((c) => c.locked === null), ...l.filter((c) => c.locked !== null)]; }
  private unfold() { this.wheel.open(this.choices(), this.hud.touch ? '' : this.input.padded ? 'RB' : 'Tab'); }

  /** Make a gesture by its place in the list. */
  gesture(i: number) {
    const e = EMOTES[i], l = this.locked(i), no = l !== null ? (l === '???' ? 'Not yet' : `${e.name}: ${l}`) : this.garage.riding && !this.garage.walking ? 'Get off first' : this.player.swimming ? 'Not while swimming' : this.act && !(this.act.gestures && e.walks) ? this.act.why ?? 'Not right now' : null;
    if (no) { this.hud.say(no, 2.4); audio.play('nope'); return; }
    const on = this.emote, down = on?.e.rests && on.t > 0.4 ? on : on?.back ?? null;
    // Whoever is on the ground waves from there, and gets up first for what needs legs.
    this.player.autoRun = false;
    if ((down || (on?.e.rise && on.t > 0.4)) && !(down && e.walks)) { this.rising = { m: (down ?? on)!.e.rise!, t: 0, then: e }; this.emote = null; return; }
    this.rising = null; this.begin(e, down);
  }
  private begin(e: Emote, down: Making | null = null) {
    const n = this.gestured.get(e.id) ?? 0, w = nth(e, n), m = w.motion?.(n); this.gestured.set(e.id, n + 1); // the second time it is another one
    if (down && m && w.length) { this.emote = { e: w, t: 0, m: { motion: seated(down.m!.motion, down.t + (down.m!.from ?? 0), m.motion, w.length, down.e.id === 'lie' ? 0 : undefined) }, back: down }; }
    else this.emote = { e: w, t: 0, m, gear: w.gear?.(this.avatar) };
    for (const f of this.onEmote) f(e.id);
  }
  /** Take what the wheel points at, for controllers. */
  pickGesture() { const i = this.wheel.picked; if (i >= 0) { this.wheel.close(); this.gesture(i); } }
  /** Open the wheel until something is picked, for phones. */
  gestures() { if (this.wheel.on) this.wheel.close(); else { this.unfold(); this.wheelStays = true; } }

  private emoting(dt: number, mx: number, my: number) {
    const { input, wheel: W, player: P } = this;
    if (input.hit('KeyT')) { if (W.on) W.close(); else { this.unfold(); this.wheelT = 0; this.wheelStays = false; } }
    if (W.on) {
      this.wheelT += dt;
      W.steer(mx, my);
      // Another page: Tab, back with Shift, the mouse wheel, or the shoulder buttons.
      const page = input.hit('Tab') ? (input.held('ShiftLeft', 'ShiftRight') ? -1 : 1) : (input.pressed.has(5) ? 1 : 0) - (input.pressed.has(4) ? 1 : 0);
      if (page) { W.turn(page); for (const k of ['Tab', 'KeyH', 'KeyF']) input.eat(k); }
      if (input.wheel) W.roll(input.wheel);
      const take = (i: number) => { W.close(); if (i >= 0) this.gesture(i); };
      for (let k = 0; k < 10; k++) { const d = `Digit${(k + 1) % 10}`; if (!input.hit(d)) continue; input.eat(d); if (W.on && W.at(k) >= 0) take(W.at(k)); }
      if (!W.on) return;
      const a = input.pressed.has(0); // A on a controller: used up here, or it would jump as well
      if (a || input.hit('Mouse0') || input.hit('Enter')) { if (a) input.clear(); input.eat('Mouse0'); take(W.picked); } else if (input.hit('Backspace')) { input.eat('Backspace'); W.close(); } else if (!input.held('KeyT') && !this.wheelStays) { if (W.picked >= 0) take(W.picked); else if (this.wheelT < 0.3) this.wheelStays = true; else W.close(); }
    }
    const m = this.emote;
    if (!m) return;
    const t0 = m.t, off = Math.hypot(...input.move()) > 0.15 || P.autoRun, sat = !!this.act?.gestures, goes = !this.act && Math.hypot(P.vx, P.vz) > 0.5;
    if (t0 || m.e.walks || !goes) m.t += dt; // the last step first
    for (const [n, at, level] of m.e.sound ?? []) { const again = m.e.every && t0 > at ? Math.ceil((t0 - at) / m.e.every) * m.e.every : 0; if (t0 <= at + again && m.t > at + again) audio.play(n, level); }
    m.e.hear?.(t0, m.t);
    // Whoever waves can walk on meanwhile. Other gestures end with the first step.
    if ((off || (goes && !t0)) && m.e.walks && !m.back && !this.act) { m.walk = true; m.over ??= { motion: m.m!.motion, t: t0 + (m.m!.from ?? 0) }; }
    if (m.back && m.t > m.e.length!) { this.emote = m.back; return; }
    if ((off && (!m.e.walks || m.back)) || (input.hit('Space') && !m.walk) || !this.garage.walking || (this.act && !(sat && m.e.walks)) || P.swimming || !!P.climb || (m.e.length && m.t > m.e.length)) {
      const up = m.back?.e.rise ?? m.e.rise;
      if (up && (m.back || m.t > 0.4) && this.garage.walking && !this.act && !P.swimming) this.rising = { m: up, t: 0 };
      this.emote = null;
    }
  }

  /** Put the player down somewhere. Nothing follows. */
  arrive(x: number, z: number, yaw = this.player.yaw, pitch = 0, y: number | null = null) {
    this.leaveAct();
    if (!this.garage.parkedBy(x, z)) this.garage.forget();
    this.explore.reset();
    this.lastAt = [x, z];
    this.player.place(x, z, yaw);
    if (y !== null) { this.player.y = y; this.player.eyeY = y + EYE; this.player.grounded = true; }
    this.player.pitch = pitch;
    this.faceYaw = yaw;
    this.rig.cut(); this.aboard.cut();
    // Known at once, or somebody who was brought out of a building would still count as indoors for a moment, where no bike comes.
    this.coverT = 0; this.inside = this.rooms.at(this.player.x, this.player.eyeY, this.player.z);
  }

  /** Nearest open spot at street level with a way out on foot, or null. From an enclosure it is the spot where people are let out. */
  openSpot(X: number, Z: number): [number, number] | null {
    const W = this.world, shut = new Set<number>(), pen = W.enclosed(X, Z);
    if (pen) return [pen[0], pen[1]];
    let second: [number, number] | null = null;
    for (let r = 0; r < 60; r += 1.5) for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = i * 0.3927, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, s = W.surface(x, z);
      if (s.water || !W.inPlay(x, z) || W.enclosed(x, z) || W.collision.blocked(x, z, s.y + 0.1, s.y + HEIGHT) || W.ceiling(x, z, s.y + 0.5) < s.y + 40 || W.slab(x, z, s.y + 0.55, s.y + HEIGHT)) continue;
      const p = W.collision.resolve(x, z, s.y, s.y + HEIGHT, RADIUS + 0.1, 0.4);
      if (p.hx || p.hz || shut.has(cell(x, z))) continue;
      if (this.wayOut(x, z, shut)) return [x, z];
      second ??= [x, z];
    }
    return second;
  }

  /** Follow open ground for 14 m, around whatever stands in the way. A yard without a gate has no way out:
   *  its cells are added to `shut`. */
  private wayOut(X: number, Z: number, shut: Set<number>) {
    const W = this.world, i0 = Math.round(X / GRID), j0 = Math.round(Z / GRID), seen = new Set([cell(X, Z)]), edge: [number, number, number][] = [[i0, j0, W.surface(X, Z).y]];
    while (edge.length) {
      let b = 0, bd = -1;
      edge.forEach(([i, j], k) => { const d = Math.hypot(i - i0, j - j0); if (d > bd) { bd = d; b = k; } });
      if (bd * GRID > 14) return true;
      const [i, j, y] = edge.splice(b, 1)[0];
      for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = (i + a) * GRID, z = (j + c) * GRID, k = cell(x, z);
        if (seen.has(k)) continue;
        seen.add(k);
        const s = W.surface(x, z);
        if (!s.water) {
          if (s.y > y + 0.5 || W.slab(x, z, s.y + 0.55, s.y + HEIGHT)) continue;
          const p = W.collision.resolve(x, z, s.y, s.y + HEIGHT, RADIUS, 0.5);
          if (p.hx || p.hz) continue;
        }
        edge.push([i + a, j + c, s.y]);
      }
    }
    for (const k of seen) shut.add(k);
    return false;
  }

  unstick() {
    const P = this.player;
    if (this.act) return;
    if (this.garage.flying) { this.hud.say('Land first'); audio.play('nope'); return; }
    const home = this.world.clampToPlay(P.x, P.z), s = this.openSpot(P.x, P.z) ?? this.openSpot(home[0], home[1]), pen = this.world.enclosed(P.x, P.z);
    if (!s) { this.hud.say('No open ground close by. Try the map.'); return; }
    if (this.garage.riding) this.garage.retire();
    P.place(s[0], s[1], pen?.[2]); this.rig.cut(); this.hud.say('Moved to open ground'); audio.play('pop');
  }

  /** Open a page of the menu if its key was pressed. */
  private tabs(): boolean {
    for (const [k, t] of [['KeyM', 'map'], ['KeyG', 'garage'], ['KeyJ', 'journal'], ['KeyL', 'look'], ['KeyO', 'settings']] as const) if (this.input.active && this.input.hit(k)) { this.menu(t); return true; }
    return false;
  }

  frame(dt: number) {
    const { player: P, world: W, input, garage: G, settings, hud } = this;
    if (this.held && !this.holds()) this.hold(false);
    const world = this.held ? 0 : dt; // the time of the world, and that of the player
    U.uTime.value += world; pass(dt - world, world);
    audio.beat();
    // A fast plane sees the ground coming: load ahead of it.
    const ahead = G.riding && G.current!.flight ? Math.min(2.2, (0.35 * W.radius) / Math.max(1, Math.hypot(P.vx, P.vz))) : 0;
    W.update(P.x + P.vx * ahead, P.z + P.vz * ahead);
    this.ladders.update(P.x, P.z);
    if (!this.held || this.chosen !== this.asSet) this.outside(world);
    this.patch.update(dt); this.lamps.update(world);
    if (!this.settled && this.landing && W.isReady(P.x, P.z) && this.sites.ready(P.x, P.z)) this.land();
    const [mx0, my0] = input.look(), turn = this.wheel.on && !input.touch ? 0 : 1, mx = mx0 * turn, my = my0 * turn, zoom = input.held('KeyZ'), s = 0.0021 * settings.sensitivity * (zoom ? 0.35 : 1);
    P.yaw -= mx * s;
    P.pitch = Math.max(-1.5, Math.min(1.5, P.pitch + (settings.invertY ? my : -my) * s));
    this.still = mx || my ? 0 : this.still + dt;
    if (input.active) this.looked += (Math.abs(mx) + Math.abs(my)) * s + (G.walking && input.held('ArrowLeft') !== input.held('ArrowRight') ? 1.9 * dt : 0);
    if (input.hit('F3') || input.hit('Backquote')) hud.toggleDebug();
    if (hud.debugOpen === true && this.settled) tryout(this);
    if (!this.settled && this.tabs()) return;
    if (!this.settled || !input.active) { this.wheel.close(); if (this.settled && this.studio !== null) this.pose(dt); this.view(dt, zoom); this.shelter(dt); this.sites.update(world, P.x, P.z, dt); this.others(world, dt); return; }

    if (this.asking) {
      const a = this.asking;
      for (let i = 0; i < a.n; i++) if (input.hit(`Digit${i + 1}`)) { input.eat(`Digit${i + 1}`); this.answer(i); break; }
      for (let i = 0; i < 10; i++) input.eat(`Digit${i}`); // a number that is not among the answers does not call a vehicle
      if (this.asking === a && (input.hit('Backspace') || (!this.act?.moves && Math.hypot(P.x - a.x, P.z - a.z) > 3))) { input.eat('Backspace'); this.answer(null); }
    }
    this.races.keys(dt);
    this.emoting(dt, mx0, my0);
    KEYS.forEach(([k], i) => { if (input.hit(k) && !this.act?.keys?.some((q) => q.code === k) && !this.act?.takes?.(k)) G.summon(VEHICLES[i].id); }); // a number that the act wants is not a vehicle
    if (this.tabs()) return;
    if (input.hit('KeyN')) this.daylight();
    if (input.hit('KeyK') && !this.act?.keys?.some((q) => q.code === 'KeyK')) this.photo(); // an act may have a picture of its own to save
    if (input.hit('KeyP')) { document.body.classList.toggle('bare'); if (document.body.classList.contains('bare')) setTimeout(() => hud.say(hud.how('P shows it again', 'P shows it again'), 2, true), 0); }
    if (input.hit('KeyV') && !this.act?.keys?.some((q) => q.code === 'KeyV' && q.label !== 'View')) { const k = this.cam, c = this.store.data.camera; c[k] = c[k] === 'first' ? 'third' : 'first'; this.store.touch(); }
    if (input.hit('KeyR')) this.unstick();
    if (!this.act && input.hit('KeyX')) { P.autoRun = !P.autoRun; hud.say(P.autoRun ? hud.how('Auto-walk on. X or S to stop.', 'Auto-walk on') : 'Auto-walk off', 2); }
    // With the jetpack on, E also does what the prompt says, but nothing that is only on offer because the jetpack is off.
    // Phones have a button of its own for getting off.
    if (G.riding && !this.act && (input.hit('Leave') || input.hit('KeyE'))) {
      const l = G.walking && !input.hit('Leave') ? this.prompts.current?.label : undefined;
      if (l) this.prompts.only = l; else input.eat('KeyE');
      G.leave();
    }

    if (this.act && !this.act.drives) { this.act.update(dt); audio.loop('wind', 0, 1); } else {
      G.update(dt, input, this.prompts, this.races.on?.course.sea ?? (this.races.on ? 3 : Math.hypot(...this.stage.conditions.wind)));
      const up = this.rising;
      if (up && ((up.t += dt) > up.m.length - 0.1 || !G.walking)) { this.rising = null; if (up.then && G.walking && !this.act && !P.swimming && Math.hypot(...input.move()) < 0.15) this.begin(up.then); }
      if (this.rising) P.vx = P.vz = 0; else if (G.walking) { P.pace = this.gaitNow.pace!; P.unsteady = this.avatar?.mover.unsteady ?? 0; P.update(dt, input); }
      this.edge.update(dt);
      if (P.stuck) { P.stuck = false; hud.say(hud.how('Stuck? R takes you to open ground.', 'Stuck? Menu, then Get unstuck.'), 5); }
      G.steps(dt);
      this.wayOutOfWater(dt);
      this.stairs();
      this.letOut(dt);
      this.leans = P.ahead && G.walking ? this.leans + dt : 0;
      if (this.leans > 0.25 && !hud.touch) this.prompts.offer({ label: 'Climb', key: 'Space', keyName: 'Space', dist: 98, act: () => {} }); // on phones the button for jumping says so
      if (P.cue) { const wet = P.cue === 'out', n = P.cue; P.cue = null; audio.play(wet ? 'splash' : n === 'rung' ? 'step-metal' : 'mount', wet ? 0.35 : n === 'rung' ? 0.8 : 1.6); if (n === 'swing') audio.play('step-soft', 1); }
      this.act?.update(dt);
    }
    audio.listen(P.x, P.z);
    this.ambience.update(world);
    People.look(this.stage.camera.quaternion);
    this.sites.update(world, P.x, P.z, dt);
    this.others(world, dt);
    this.explore.update(dt, P.x, P.y, P.z, Math.hypot(P.vx, P.vz), this.tutorial.early);
    { const d = this.store.data, n = d.hoods.length + d.places.length; if (n !== this.seen) { this.seen = n; this.quests.check(); } }
    this.travel(dt);
    this.tutorial.update(dt);
    this.prompts.update(dt, input);
    hud.setPrompt(this.prompts.current, this.prompts.progress);
    this.pose(dt);
    for (const f of this.posed) try { f(dt); } catch (e) { console.error(e); }
    this.view(dt, zoom);
    this.shelter(dt);
    { const h = this.stage.renderer.domElement.height, v = G.riding ? G.current : null; if (v?.flight) G.pilot.effects(dt, v, this.stage.camera.position); G.pilot.always(world, h, this.stage.conditions.wind); this.breakers.update(world, this.world, this.fx, this.stage.camera.position, this.stage.conditions.wind, this.stage.conditions.waves, U.uIce.value); { const P = this.player, q = this.stage.conditions; if ((U.uIce.value > 0.35 || q.snowCover > 0.2) && !this.first && !this.act && !G.riding && P.grounded && !P.swimming && !this.stage.air.sheltered) this.breath.update(world, this.fx, P, Math.hypot(P.vx, P.vz)); this.sole.visible = this.avatar.root.visible && !this.act && !G.riding && P.grounded && !P.swimming; this.shade(); } this.fx.update(world, h); } this.garage.tread.update(dt);
    this.status();
    this.guide();
  }

  /** Doors where one is closed in between towers. */
  private stairs() {
    const P = this.player, d = this.garage.walking && !P.climb ? this.ladders.door(P.x, P.y, P.z) : null;
    if (!d) return;
    const down = d.y - this.world.surface(d.x1, d.z1).y > 2.5;
    this.prompts.offer({ label: down ? 'Take the stairs to the street' : 'Go through to the street', dist: d.dist, act: () => { audio.play('creak'); this.goTo(d.x1, d.z1, { yaw: Math.atan2(d.x - d.x1, d.z - d.z1) }); } });
  }

  /** Seconds of pushing against something one could climb. */
  private leans = 0;
  private penned = 0;
  /** Whoever has got in with the animals, by air for instance, is shown the way out after a moment. */
  private letOut(dt: number) {
    const P = this.player, out = this.garage.walking && !P.climb ? this.world.enclosed(P.x, P.z) : null;
    if (!out || !(P.grounded || P.swimming)) { this.penned = 0; return; }
    if ((this.penned += dt) < 4) return;
    this.penned = 0;
    this.hud.line('Keeper', 'You are not on my feeding list. This way out.');
    this.arrive(...out);
  }

  private told = 0;
  /** Someone swims against a wall that is too high: say where the next ladder is. */
  private wayOutOfWater(dt: number) {
    const P = this.player;
    this.told -= dt;
    if (P.against < 1.3 || this.told > 0) return;
    this.told = 7;
    let best: { x: number; z: number } | null = null, d = 75;
    for (const l of this.ladders.around(P.x, P.z)) { const e = Math.hypot(l.x - P.x, l.z - P.z); if (e < d) { d = e; best = l; } }
    if (!best) { this.hud.say('Too high to climb here. Follow the wall.', 4); return; }
    const a = Math.atan2(P.x - best.x, P.z - best.z) - P.yaw, s = Math.sin(a), side = Math.abs(s) < 0.4 ? (Math.cos(a) > 0 ? 'ahead' : 'behind you') : s > 0 ? 'to the left' : 'to the right';
    this.hud.say(`Too high to climb here. There is a ladder ${side}, ${Math.max(1, Math.round((d * FT) / 10)) * 10} ft.`, 5);
  }

  private faults = new Map<(dt: number) => void, number>();
  /** Everything landmarks do each frame. One that keeps failing is left out, so the rest goes on. */
  private others(dt: number, own = dt) {
    for (let i = 0; i < this.each.length; i++) {
      const f = this.each[i];
      try { f((f as Timed).always ? own : dt); } catch (e) {
        console.error(e);
        const n = (this.faults.get(f) ?? 0) + 1;
        this.faults.set(f, n);
        if (n > 5) this.each.splice(i--, 1);
      }
    }
  }

  private held = false;
  /** Everything stands still: water, trains, traffic, people, animals, what falls, the sky and a spell. The player, what they ride, the running act, prompts and the
   *  interface go on, and so does whatever says so: `g.each.push(always((dt) => …))`, a site with `always: true`. False if it cannot be now: in a race, a small game or on a train. */
  hold(on: boolean): boolean {
    if (on && !this.holds()) return false;
    if (on !== this.held) { this.held = this.stage.still = on; audio.hold(on); }
    return true;
  }
  get holding() { return this.held; }
  /** Nothing is going on that needs the time of the world. */
  private holds() { const a = this.act; return !this.races.on && !(a && (a.game || a.music === 'game' || a.music === 'race' || a.why === 'You are on a train')); }

  /** Photo mode: nothing moves on. Only what depends on the camera follows, and with `fresh` lamps and windows too, after the hour or the weather has changed. */
  frozen(dt: number, fresh: boolean) {
    const P = this.player;
    this.world.update(P.x, P.z);
    this.shelter(dt);
    if (fresh) { this.sites.update(0, P.x, P.z); this.others(0); }
  }

  /** Is there a roof over the camera? */
  private shelter(dt: number) {
    const c = this.stage.camera.position;
    this.rooms.update(c);
    const far = Math.hypot(c.x - this.coverAt[0], c.z - this.coverAt[1]) > 5; // after a jump the last answer is worth nothing
    if ((this.coverT -= dt) > 0 && !far) return;
    this.coverT = 0.12; this.coverAt = [c.x, c.z];
    this.inside = this.rooms.at(c.x, c.y, c.z);
    this.stage.air.sheltered = !!this.inside && this.inside.keep < 0.9;
    this.stage.air.cover = this.inside || this.world.ceiling(c.x, c.z, c.y) < Infinity ? 5 : this.roof;
  }
  /** Metres around the eye that an umbrella keeps dry. */
  roof = 0;

  /** Time, weather and season. */
  private outside(dt: number) {
    this.live.tick();
    if (this.chosen !== this.asSet) this.clock = 0;
    this.look(dt);
    this.stage.conditions = this.charm(dt);
    this.avatar.wrap(this.chill && this.studio === null && !this.inside);
  }
  private chill = false;
  private real: Conditions | null = null;
  /** Time, weather and season without any spell: what has to do with the real day goes by it, such as shop hours, bells and whatever is written into the save. */
  get truth(): Conditions { return this.real ?? this.stage.conditions; }

  /** A round patch of July or January: `g.patch.set({ x, z, r, to })`, `g.patch.clear(seconds)`, `g.patch.at(x, z)`. */
  readonly patch: Patch;
  /** Lamps and windows: `g.lamps.paint(tex, k)`, `from`, `wake`, `sleep`, `dark`. */
  readonly lamps = new Lamps();
  /** Another hour, weather or season for a while: `g.spell.cast({ id, hour, weather, season }, { seconds, fade })`. */
  readonly spell = new Spell(() => (this.live.age < 180 ? this.live.data : { weather: null, waves: null }));
  /** Settings a spell was cast under. Whoever turns them, with N or in the menu, wants to see what they have chosen. */
  private asSet = '';
  private get chosen() { const s = this.settings; return s.time + s.weather + s.season; }
  /** The truth with the spell over it. */
  private charm(dt: number): Conditions {
    if (this.chosen !== this.asSet || this.races.on) { this.asSet = this.chosen; this.spell.drop(); } // a course has its own hour
    this.spell.update(dt);
    return this.spell.over(this.truth);
  }

  /** Ask the clock and the forecast, once a second. */
  private look(dt: number) {
    if ((this.clock -= dt) > 0) return;
    this.clock = 1; this.chill = cold(this);
    const d = this.live.data;
    const h = this.races.on?.course.hour, now = present();
    this.real = conditions(h === undefined ? worldTime(now, this.settings) : atHour(worldTime(now, this.settings), h), this.live.age < 180 ? d.weather : null, d.waves, this.settings);
  }

  /** Look at the time and the weather now, not within the next second. */
  relight() { this.clock = 0; }
  /** Another hour or weather from the next frame on: a change of the settings. */
  outdoors(o: Partial<Pick<Settings, 'time' | 'weather'>>) { Object.assign(this.settings, o); saveSettings(this.settings); this.clock = 0; }
  /** Weather that `later` (news.ts) has set, and what was set before, for N. */
  lent: { now: Settings['weather']; was: Settings['weather'] } | null = null;

  /** Quick switch between the real time and midday. */
  daylight() {
    const { settings: s, hud } = this, live = s.time === 'live', lent = s.weather === this.lent?.now ? this.lent : null;
    this.lent = null;
    this.outdoors({ time: live && !lent ? 'noon' : 'live', ...(lent ? { weather: lent.was } : {}) });
    hud.say(s.time !== 'live' ? hud.how('Daylight on. N goes back to Chicago time.', 'Daylight on') : live ? 'Back to the earlier weather' : 'Back to Chicago time');
  }

  private markT = 0;
  /** Height of the platform, bridge, floor or roof underfoot, or of the ground indoors. Null in the open, in the water and in the air. */
  private get high(): number | null {
    const P = this.player, W = this.world, y = this.garage.riding && !this.garage.walking ? this.garage.current!.y : P.y;
    if (this.garage.flying || (this.garage.walking && !P.grounded)) return null;
    const f = W.floor(P.x, P.z, y + 0.3);
    return (f.kind === 'deck' || f.kind === 'roof' || (f.kind === 'ground' && this.rooms.at(P.x, y + 1, P.z))) && Math.abs(f.y - y) < 0.3 ? Math.round(f.y * 100) / 100 : null;
  }
  /** Remember where the player is, for the next visit. */
  private mark() {
    const P = this.player, y = this.high;
    this.markT = 2;
    if (!this.world.inPlay(P.x, P.z)) return; // beyond the map nobody begins
    this.store.data.at = { x: Math.round(P.x * 10) / 10, z: Math.round(P.z * 10) / 10, yaw: Math.round(P.yaw * 100) / 100, ...(y === null ? {} : { y }) };
    this.store.touch();
  }
  /** Is there still something to stand on where the player was, up on a platform or a roof, or in a room? Gives its height. */
  perch(x: number, z: number, y: number | undefined): number | null {
    const W = this.world;
    if (y === undefined || !W.inPlay(x, z) || W.enclosed(x, z)) return null;
    const f = W.floor(x, z, y + 0.6);
    return f.kind !== 'water' && Math.abs(f.y - y) < 0.6 && !W.collision.blocked(x, z, f.y + 0.6, f.y + HEIGHT) && W.ceiling(x, z, f.y + 0.6) >= f.y + HEIGHT ? f.y : null;
  }
  /** The same a few steps around: a train may have pushed somebody over the edge of a platform before the spot was written down. Gives x, z and the height. */
  perchNear(x: number, z: number, y: number | undefined): [number, number, number] | null {
    if (y !== undefined) for (let r = 0; r < 2.9; r += 0.4) for (let a = 0; a < (r ? 12 : 1); a++) { const u = x + Math.cos(a * 0.5236) * r, v = z + Math.sin(a * 0.5236) * r, h = this.perch(u, v, y); if (h !== null) return [u, v, h]; }
    return null;
  }

  /** Count distance by way of travel, with a little XP for it. */
  private travel(dt: number) {
    const P = this.player, d = Math.hypot(P.x - this.lastAt[0], P.z - this.lastAt[1]), own = this.garage.def, on = own && this.unlocked(own) ? own.id : ''; // a borrowed one stays at the race
    if (on !== this.store.data.ride) { this.store.data.ride = on; this.store.touch(); }
    const at = this.store.data.at;
    if (!this.act && (this.markT -= dt) < 0 && (!at || Math.hypot(P.x - at.x, P.z - at.z) > 1 || Math.abs((this.high ?? 1e4) - (at.y ?? 1e4)) > 0.6)) this.mark();
    if (d < 8) return;
    this.lastAt = [P.x, P.z];
    if (d > 60) return;
    const rail = this.act && !this.act.drives, k = rail ? 'rail' : this.garage.walking ? 'foot' : this.garage.flying ? 'air' : this.garage.def!.kind === 'water' || this.garage.def!.kind === 'plane' ? 'water' : 'wheels', S = this.store.data;
    if (rail && this.act!.why !== 'You are on a train') return;
    S.far[k] = (S.far[k] ?? 0) + d;
    this.trip += (d / 1000) * PER_KM[k];
    if (this.trip >= 5) { const n = Math.floor(this.trip); this.trip -= n; this.progress.gain(n); }
    this.store.touch();
  }

  /** Street sign, waypoint and XP bar. */
  private guide() {
    const { player: P, hud, explore: E, store } = this, l = E.street >= 0 ? this.atlas.label(E.street, P.x, P.z) : null;
    hud.setWhere({ street: l?.name ?? '', block: l?.number ? `${Math.floor(l.number / 100) * 100} ${l.side}` : '', grid: gridAt(P.x, P.z).text, area: E.area, place: E.place?.n ?? this.finder.here() });
    const n = this.progress.next;
    hud.setXp(store.data.xp, n?.from ?? 0, n?.def.xp ?? null, n ? `${n.def.name} at ${n.def.xp.toLocaleString('en-US')}` : store.data.door ? 'Every ride unlocked' : 'One ride is left', store.data.door ? 3 : store.data.keys.length);
    const w = front(this.waypoint);
    this.beacon.show(w, w ? this.world.surface(w.x, w.z).y : 0, this.stage.camera.position);
    if (!w) { hud.setWay(null); return; }
    const d = Math.hypot(w.x - P.x, w.z - P.z);
    const step = doorstep(this.waypoint)!;
    // The middle of a harbor lies in the water: there one has arrived where the ground ends.
    if (d < 14 || Math.hypot(step.x - P.x, step.z - P.z) < 6 || (!!w.place && E.place?.id === w.place && this.finder.course?.ended)) { this.waypoint = null; hud.say(`You are at ${w.label.replace(/^Your /, 'your ')}`); audio.play('found', 0.6); return; }
    const { left, to } = this.finder.ahead(w.x, w.z); // along the route, if there is one
    hud.setWay(w.label, `${far(left)}${left > 400 ? `, ${minutes(this.finder.eta(left))}` : ''}`, P.yaw - Math.atan2(P.x - to[0], P.z - to[1]));
  }

  /** Place and animate the avatar. */
  private pose(dt: number) {
    const { player: P, garage: G, avatar: A } = this, v = G.riding ? G.current! : null, pack = v?.def.kind === 'pack', R = A.root;
    if (this.studio !== null && this.pacing > 0 && !v) { this.treadmill(dt); return; }
    A.root.visible = true; R.scale.setScalar(1);
    if (this.studio !== null) A.whole();
    if (this.act && this.studio !== null) { R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw + Math.PI / 2, 0); A.update(dt, 'stand', 0); return; } // to change clothes one stands up
    this.own = false;
    if (this.act && !this.act.drives) {
      this.aboard.cut();
      if (!this.act.pose) { R.visible = false; return; }
      const m = this.emote; A.top = this.act.gestures && m?.m && m.e.length ? { motion: m.m.motion, t: m.t, long: m.e.length } : null;
      this.act.pose(dt); A.top = null;
      if (this.act.own) this.own = this.first;
      const q = R.quaternion; // when it ends, the figure goes on facing this way, and does not whirl round to where it looked before
      this.faceYaw = Math.atan2(2 * (q.w * q.y - q.x * q.z), 1 - 2 * (q.y * q.y + q.z * q.z)) - Math.PI / 2;
      return;
    }
    this.shift.on = false; { const e = this.peer; e.a = e.b = e.y = e.x = e.z = 0; }
    if (v && !pack && v.model.craft && !(v.def.closed && this.studio !== null)) { this.eyes(v.yaw); this.aboard.ride(dt, v, this.first); this.faceYaw = v.yaw; return; }
    if (this.studio === null && !this.emote) { const down = this.aboard.foot(dt, P.x, P.y, P.z, Math.hypot(P.vx, P.vz) > 0.5, this.first); if (this.aboard.faces !== null) this.faceYaw = this.aboard.faces; if (down) return; }
    if (v && !pack) { // nobody to see at the wheel of a bus: beside it one can change clothes
      const [x, z] = v.forward(v.def.eye[0], -v.def.r - 1.1);
      R.rotation.set(0, v.yaw + Math.PI / 2, 0); R.position.set(x, this.world.floor(x, z, v.y + 1).y, z); A.update(dt, 'stand', 0);
      this.faceYaw = v.yaw; return;
    }
    if (P.climb && !pack) {
      const to = Math.atan2(-P.climb.dir[0], -P.climb.dir[1]), off = Math.atan2(Math.sin(to - this.faceYaw), Math.cos(to - this.faceYaw));
      if (Math.abs(off) > 0.02 && R.scale.x === 1) A.rebase(ASIDE.set(P.x, P.y, P.z), ROUND.setFromAxisAngle(UPWARD, to + Math.PI / 2)); // from the side the body turns to the wall while it takes hold, and not in one picture
      this.faceYaw = to;
      R.position.set(P.x, P.y, P.z); R.rotation.set(0, this.faceYaw + Math.PI / 2, 0);
      A.update(dt, 'ride', 0, { pose: climbPose(P.climb, P.x, P.y, P.z), exact: true });
      return;
    }
    const sp = Math.hypot(P.vx, P.vz), aim = this.first || (pack && !v!.grounded) ? P.yaw : sp > 0.4 ? Math.atan2(-P.vx, -P.vz) : this.aiming() ?? this.faceYaw;
    let d = (aim - this.faceYaw) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    const turn = d * (1 - Math.exp(-(this.toward === null && !P.swimming ? 12 : 5) * dt)), most = P.swimming ? 5.5 * dt : 9; // nobody who lies in the water spins round like a propeller
    this.faceYaw += Math.max(-most, Math.min(most, turn));
    const gait = pack && !v!.grounded ? 'fly' : P.swimming ? 'swim' : P.grounded ? 'stand' : 'air';
    // Through one's own eyes: the neck stays behind the camera, however the body leans, and the eyes at their height.
    this.own = this.first && this.studio === null && gait !== 'swim';
    A.mover.idles = !this.own; // nobody wipes their brow in front of their own eyes
    if (this.own) {
      const n = A.joint('neck', this.neck), k = 1 - Math.exp(-(gait === 'fly' ? 12 : gait === 'air' ? 9 : 2.5) * dt);
      this.back += (n[0] * OWN + 0.13 - this.back) * k; this.lift += ((gait === 'fly' ? EYE - 0.19 - n[1] * OWN : 0) - this.lift) * k;
      R.scale.setScalar(OWN); R.position.set(P.x + Math.sin(this.faceYaw) * this.back, P.y + this.lift, P.z + Math.cos(this.faceYaw) * this.back);
    } else { this.back = 0.13; this.lift = 0; R.position.set(P.x, P.y, P.z); }
    this.aboard.late(dt, R.position); // just off a vehicle: a step behind
    R.rotation.set(0, this.faceYaw + Math.PI / 2, 0);
    if (this.rising) { A.update(dt, 'ride', 0, { motion: { motion: this.rising.m, t: this.rising.t } }); return; }
    const m = this.emote;
    if (m?.e.aim) m.over ??= { motion: m.m!.motion, t: m.t, fade: 0.24 };
    if (m && !m.over) { A.update(dt, 'ride', 0, m.m ? { motion: { motion: m.m.motion, t: m.t + (m.m.from ?? 0) } } : { pose: m.e.pose!(m.t) }); m.gear?.update(m.t, dt); return; }
    // The head turns to where the player looks, as far as a neck goes. After a while without the mouse the figure looks around by itself.
    const side = Math.atan2(Math.sin(P.yaw - this.faceYaw), Math.cos(P.yaw - this.faceYaw)), eyes = this.first ? { look: Math.max(-0.7, Math.min(0.9, -P.pitch)), face: side } : this.still < 4 && Math.abs(side) < 1.3 ? { look: Math.max(-0.5, Math.min(0.5, -(P.pitch + 0.17) * 0.7)), face: side } : {};
    if ((this.felt -= dt) < 0) { this.felt = 0.25; underfoot(this, P.x, P.y, P.z, this.faceYaw, A.mover.go.feel); this.rail = gait === 'stand' && sp > 0.3 && sp < 2.3 && !A.carrying && !this.first && !m ? railing(this, P.x, P.y, P.z, this.faceYaw, A.mover.slope) : null; }
    A.update(dt, gait, sp, { vy: P.vy, high: gait === 'fly' ? P.y - this.world.floor(P.x, P.z, P.y).y : undefined, over: m?.over ?? null, style: this.gaitNow.id, beat: this.beat, ...eyes });
    const h = this.rail; if (h) { const k = A.mover.slope; A.adjust((p) => { p.hands[h.hand] = [0.2, 1.04 + 0.2 * k, 0.95 * h.out]; p.bar![h.hand] = [1, k, 0]; }); } // a player who walks holds on to it, too
    m?.gear?.update(m.t, dt);
  }
  private felt = 0; private rail: Rail | null = null;
  /** Put the soft dark where the figure touches the ground: along a slope, and on stairs under the foot that carries. A level patch would stick in the step ahead and hang in the air behind the heels, as if somebody floated up. */
  private shade() {
    const P = this.player, M = this.avatar.mover, k = M.slope, o = this.sole; o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.position.set(P.x, P.y, P.z);
    if (Math.abs(k) < 0.04) return;
    const F = M.foothold, W = this.world;
    if (W.onSteps(P.x, P.z, P.y + 0.3) || (F && W.onSteps(F.X, F.Z, F.Y + 0.3))) { if (F) { o.position.set(F.X, F.Y - 0.012, F.Z); o.rotation.set(0, F.yaw, 0); o.scale.set(0.52, 1, 0.36); } else o.visible = false; } else o.rotation.set(Math.atan(k), this.faceYaw, 0, 'YXZ');
  }
  /** Walk on the spot in front of the mirror: the ground runs away under the feet. */
  private pacing = 0; private belt = { x: 0, y: 0, z: 0, a: 0 };
  /** Show a way to walk in the Look tab. */
  parade(seconds = 5) { this.pacing = seconds; }
  private treadmill(dt: number) {
    const { player: P, avatar: A, belt: B } = this, R = A.root, w = this.gaitNow, v = w.pace! * Math.min(1, this.pacing / 0.35);
    this.pacing -= dt; A.whole();
    B.x += Math.sin(this.faceYaw) * v * dt; B.y = P.y; B.z += Math.cos(this.faceYaw) * v * dt;
    R.position.set(P.x, P.y, P.z); R.scale.setScalar(1); R.rotation.set(0, this.faceYaw + Math.PI / 2, 0); A.root.visible = true;
    A.update(dt, 'stand', v, { style: w.id, on: this.pacing > 0 ? B : null });
  }
  /** How the player walks. */
  private get gaitNow() { return pick(WALKS, this.store.data.look.walk); }

  /** Somebody who points turns round when they would have to point behind themselves. */
  private aiming(): number | null {
    const e = this.emote?.e, P = this.player;
    if (!e?.aim) { this.toward = null; return null; }
    const left = Math.atan2(Math.sin(P.yaw - this.faceYaw), Math.cos(P.yaw - this.faceYaw));
    e.aim(left, P.pitch + 0.17);
    if (left > 1.05 || left < -1.45) this.toward = P.yaw; else if (this.toward !== null && Math.abs(left) < 0.25) this.toward = null;
    return (this.toward = this.toward === null ? null : P.yaw);
  }

  /** Where a rider looks: to the left of where the vehicle points, down, and how much that counts. After a while without the mouse they look where they go. */
  private eyes(yaw: number) { const left = Math.atan2(Math.sin(this.player.yaw - yaw), Math.cos(this.player.yaw - yaw)), first = this.first, k = first ? 1 : Math.abs(left) > 1.9 ? 0 : 1 - Math.min(1, Math.max(0, (this.still - 0.8) / 1.2)); EYES.left = left; EYES.down = first ? -this.player.pitch : -(this.player.pitch + 0.17) * 0.7; EYES.k += ((k > 0.5 ? k : 0) - EYES.k) * 0.12; }
  /** Puts the figure, posed already, under the camera, for an act that looks through the player's eyes: `return g.under(dt, cam.position)` at the end of its `view`. Then all of the
   *  body is drawn but the head. `walks` is for somebody who takes steps, whose feet must not follow every move of the neck. An act that leaves the camera where it always is, such
   *  as a seat, gets all this by itself. Its hands and feet are on something, so there the eyes go to where the head is, and the body only makes up for what is left of the way. */
  under(dt: number, eye: { x: number; y: number; z: number } | null = null, walks = false): 'own' | true {
    const { player: P, avatar: A, shift: s, peer: e } = this, R = A.root, n = A.joint('neck', this.neck), o = R.scale.x, v = this.eye.set(1, 0, 0).applyQuaternion(R.quaternion), l = Math.hypot(v.x, v.z) || 1, ax = v.x / l, az = v.z / l;
    // The eyes are in front of the neck and above it, also on a swing that tips.
    v.set(n[0] * o + 0.13, n[1] * o + 0.18, n[2] * o).applyQuaternion(R.quaternion).add(R.position);
    const x = (eye?.x ?? P.x) - v.x, y = (eye?.y ?? P.eyeY) - v.y, z = (eye?.z ?? P.z) - v.z, a = x * ax + z * az, b = z * ax - x * az;
    if (!R.visible || Math.hypot(a, b) > 0.5 || Math.abs(y) > 0.35) { R.visible = s.on = false; e.a = e.b = e.y = e.x = e.z = 0; return true; } // it is somewhere else
    if (eye) { const k = walks && s.on ? 1 - Math.exp(-2.5 * dt) : 1; s.a += (a - s.a) * k; s.b += (b - s.b) * k; s.y += (y - s.y) * k; } else {
      const k = 1 - Math.exp(-3.5 * dt);
      e.a -= (a + e.a) * k; e.b -= (b + e.b) * k; e.y -= (y + e.y) * k; e.x = ax * e.a - az * e.b; e.z = az * e.a + ax * e.b;
      s.a = a + e.a; s.b = b + e.b; s.y = y + e.y;
    }
    s.on = true;
    R.position.x += ax * s.a - az * s.b; R.position.y += s.y; R.position.z += az * s.a + ax * s.b;
    return 'own';
  }
  /** How far the figure is moved for that: ahead, to the right, up. And how far the eyes have gone to meet it: the same, and in the world. */
  private readonly shift = { a: 0, b: 0, y: 0, on: false }; private readonly peer = { a: 0, b: 0, y: 0, x: 0, z: 0 };
  /** The figure is drawn as the player's own body, without its head. How far it stands behind the camera and how much higher. */
  private own = false; private back = 0.13; private lift = 0; private neck: [number, number, number] = [0, 0, 0];
  /** The eyes of a rider in the frame of the vehicle, and where their neck is on average from side to side. */
  private readonly rider = { x: 0, y: 0, z: 0, m: 0, h: 0 }; private seat: unknown = null;
  /** The view goes a little with the head: sideways and up, and where the head is on average. */
  private readonly nod = { x: 0, y: 0, mx: 0, my: 0 };
  private swaying(dt: number) {
    const n = this.nod, k = { off: 0, gentle: 0.4, full: 1 }[this.settings.sway], h = this.avatar.joint('head', this.neck), e = 1 - Math.exp(-dt / 0.45), q = 1 - Math.exp(-26 * dt);
    if (Math.abs(h[1] - n.my) + Math.abs(h[2] - n.mx) > 0.5) { n.my = h[1]; n.mx = h[2]; }
    n.x += (Math.max(-0.05, Math.min(0.05, h[2] - n.mx)) * k - n.x) * q; n.y += (Math.max(-0.16, Math.min(0.06, h[1] - n.my)) * k - n.y) * q;
    n.mx += (h[2] - n.mx) * e; n.my += (h[1] - n.my) * e;
    return n;
  }

  /** What was ridden in the last picture. */
  private rode: Vehicle | null = null;
  /** Seconds in which the eyes still go down to what the hands hold, after getting on. */
  private lower = 0;
  /** How far the view behind a boat hangs back in a turn, and how much it leans. */
  private sway = 0; private heel = 0; private hoist = 0;
  private view(dt: number, zoom: boolean) {
    this.stage.clip(); this.aim(dt, zoom);
    if (this.behind) this.stage.clip(this.rig.open);
  }
  /** The view of the last picture is the plain one from behind, not that of a game. */
  private behind = false;
  private aim(dt: number, zoom: boolean) {
    this.behind = false;
    if (this.studio !== null) { this.portrait(); return; }
    const near = this.closer;
    near.k = 0;
    const seen = this.act?.view?.(dt, this.stage.camera);
    if (seen) { if (near.k || this.leant) this.lean(dt); this.hud.dot(false); this.avatar.ghost(seen === true ? 'none' : seen); return; }
    const { player: P, garage: G, rig, stage, world: W } = this, v = G.riding ? G.current! : null, pack = v?.def.kind === 'pack', first = this.first;
    const gaze = v?.model.craft?.gaze ?? -0.05;
    if (v !== this.rode) { this.rig.glide(); this.rode = v; this.lower = v && !pack && first && !v.flight ? 0.9 : 0; }
    if ((this.lower -= dt) > 0) { if (this.still > 0.3) P.pitch += (gaze - P.pitch) * (1 - Math.exp(-6 * dt)); else this.lower = 0; }
    if (v && !pack && v.def.kind !== 'air' && !v.flight && this.still > 1.3 && Math.abs(v.speed) > 2) {
      // Ease the view back behind the vehicle once the mouse has rested.
      let d = (v.yaw + (v.speed < 0 ? Math.PI : 0) - P.yaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
      const k = 1 - Math.exp(-2.2 * dt);
      P.yaw += d * k; P.pitch += ((first ? gaze : -0.17) - P.pitch) * k * 0.6;
    }
    const fast = v?.flight ? Math.max(0, Math.min(1, (Math.abs(v.flight.v) - 22) / 46)) * 16 : Math.min(1, Math.hypot(P.vx, P.vz) / 45) * (v ? 14 : 4) + (v?.hull ? v.hull.whip * 5 : 0), want = zoom ? 24 - this.settings.fov : fast;
    if (first && near.k && !zoom) this.lean(dt); else if (this.leant = false, Math.abs(stage.zoom - want) > 0.05) { stage.zoom += (want - stage.zoom) * (1 - Math.exp(-9 * dt)); stage.lens(); }
    if (first && this.act?.pose && !this.act.arms && !this.act.own && !this.act.drives) this.own = this.under(dt) === 'own';
    this.avatar.ghost(first ? this.act?.own ?? ((v && !pack || this.own) && rig.away < 0.3 /* on the way from here to there nobody sees themselves from outside */ ? 'own' : 'all') : rig.dist && rig.dist < 0.9 ? 'all' : 'none');
    if (v?.flight) {
      this.behind = !first;
      if (first) G.pilot.first(dt, rig, stage.camera, v, P); else G.pilot.third(dt, rig, v, P, stage.camera.aspect);
      const m = G.pilot.mark(v, stage.camera); this.hud.dot(!!m, m);
      return;
    }
    this.behind = !first;
    this.hud.dot(first || (pack && !v!.grounded) || zoom);
    if (this.act?.own === 'own') this.hud.dot(false); // nothing to aim at with one's hands in one's lap
    if (first) {
      if (v && !pack) {
        // Whoever rides has their eyes in front of the neck and goes along when it leans or comes up, with bumps and sway only as much as the settings let them.
        const e = this.rider, c = v.model.craft!;
        const n = this.avatar.joint('neck', this.neck), w = { off: 0.1, gentle: 0.5, full: 1 }[this.settings.sway], k = 1 - Math.exp(-15 * dt), q = 1 - Math.exp(-3.5 * dt);
        if (this.seat !== v || Math.abs(n[1] - e.h) > 0.5) { e.x = n[0]; e.h = e.y = n[1]; e.m = e.z = n[2]; this.seat = v; }
        e.h += (n[1] - e.h) * q; e.m += (n[2] - e.m) * q; // where the neck is on average, and what of its moves the view takes along
        e.x += (n[0] - e.x) * k; e.y += (e.h + (n[1] - e.h) * w - e.y) * k; e.z += (e.m + (n[2] - e.m) * w - e.z) * k;
        e.x = Math.max(e.x, n[0] - 0.03); e.y = Math.max(e.y, n[1] - 0.04); // however hard it stops, the eyes never end up in the chest
        const t = Math.min(1, Math.max(0, (-P.pitch - 0.4) / 0.6)), ahead = c.brow[0] + Math.max(0, 0.13 - c.brow[0]) * t * t * (3 - 2 * t); // looking down one bends the neck
        this.eye.set(e.x + ahead, e.y + c.brow[1], e.z).applyQuaternion(c.frame.q).add(c.frame.p);
        rig.first(this.eye.x, this.eye.y, this.eye.z, P.yaw, P.pitch, v.def.kind === 'ground' ? -v.roll * 0.35 : -v.roll * 0.6, dt);
      } else {
        // Whoever looks down bends the neck: the eyes come forward and a little lower.
        const s = this.swaying(dt), t = Math.min(1, Math.max(0, (-P.pitch - 0.3) / 1.1)), d = this.own ? t * t * (3 - 2 * t) : 0, sin = Math.sin(P.yaw), cos = Math.cos(P.yaw), e = this.peer;
        rig.first(P.x - sin * 0.1 * d + cos * s.x + e.x, P.eyeY - 0.05 * d + s.y + e.y, P.z - cos * 0.1 * d - sin * s.x + e.z, P.yaw, P.pitch, 0, dt);
      }
    } else if (v?.hull) {
      // Steadier than the hull and farther back with speed. It comes round a moment after the boat and leans a little with it, so that one sees the boat turn and not the world.
      const H = v.hull, k = 1 - Math.exp(-6 * dt), D = v.def;
      this.sway += (Math.max(-0.2, Math.min(0.2, H.w * 0.15)) - this.sway) * k; this.heel += ((STILL ? 0 : -v.roll * 0.09) - this.heel) * k;
      rig.third(dt, v.x, v.y * 0.4 + W.surface(v.x, v.z).y * 0.6 + D.cam[1], v.z, P.yaw - this.sway, P.pitch, D.cam[0] * (0.92 + 0.3 * Math.min(1.1, Math.abs(v.speed) / D.fast)), 0, this.heel);
      if (H.over) { const c = stage.camera.position, up = W.surface(c.x, c.z).y + ramp(H.over, c.x, c.z)[0] + 1.1 - c.y; this.hoist = Math.max(up, this.hoist * Math.exp(-3 * dt), 0); c.y += this.hoist; } // over a ramp, not through it
    } else if (v && !pack) rig.third(dt, v.x, v.y + v.def.cam[1], v.z, P.yaw, P.pitch, v.def.cam[0]);
    else rig.third(dt, P.x, P.eyeY + P.late - EYE + 1.55, P.z, P.yaw, P.pitch, pack ? 4.8 : 3.4, 0.32);
  }

  /** Bring the lens to where `closer` wants it, or back. */
  private lean(dt: number) {
    const { stage: S, closer: c, settings: { fov } } = this, wide = (S.camera.fov * fov) / (fov + S.zoom), want = c.k ? fov * (Math.min(1, c.fov / wide) - 1) * c.k : 0;
    S.zoom += (want - S.zoom) * (1 - Math.exp(-5 * dt));
    if (Math.abs(S.zoom - want) < 0.02) S.zoom = want;
    this.leant = S.zoom !== 0;
    S.lens();
  }

  /** Part of the screen the Look tab leaves free: x, y, width, height. */
  studioBox: () => [number, number, number, number] = () => [0, 0, innerWidth, innerHeight];

  /** How far one can step back from the avatar in a direction before something is in between. */
  private room(a: number, most: number) {
    const R = this.avatar.root.position, y = R.y + 1;
    let r = 0.6;
    while (r < most && !this.world.collision.blocked(R.x + Math.sin(a) * (r + 0.3), R.z + Math.cos(a) * (r + 0.3), y - 0.2, y + 0.5)) r += 0.3;
    return Math.min(r, most);
  }
  /** The direction nearest to `a` from which the whole avatar can be seen. */
  viewFrom(a: number) { const t = Array.from({ length: 13 }, (_, i) => a + Math.ceil(i / 2) * (i % 2 ? 0.45 : -0.45)); return t.find((q) => this.room(q, 5) >= 5) ?? t.reduce((m, q) => (this.room(q, 5) > this.room(m, 5) ? q : m)); }

  private brow = new THREE.Vector3();
  /** Camera for the Look tab: in front of the avatar. */
  private portrait() {
    const cam = this.stage.camera, R = this.avatar.root, a = this.studio!, W = innerWidth, H = innerHeight, [bx, by, bw, bh] = this.studioBox();
    cam.fov = 34;
    // Slide the picture so the figure stands in the part of the screen that the panel leaves free.
    cam.setViewOffset(W, H, W / 2 - bx - bw / 2, H / 2 - by - bh / 2, W, H);
    this.avatar.ghost('none');
    const up = Math.max(0, this.avatar.part('head').getWorldPosition(this.brow).y - R.position.y - 1.56); // on the goat the head is higher
    const need = Math.max((2.15 + up) * (H / Math.max(80, bh)), (1.5 * H) / Math.max(80, bw)), y = R.position.y + 1 + up / 2;
    const r = Math.max(1.6, this.room(a, Math.min(11, need / 2 / Math.tan((34 * Math.PI) / 360))));
    cam.position.set(R.position.x + Math.sin(a) * r, y + 0.06, R.position.z + Math.cos(a) * r);
    cam.rotation.set(-0.02, a, 0);
  }

  private playing = false;
  private status() {
    const { garage: G, player: P, hud, act } = this, v = G.riding && !act ? G.current! : null;
    hud.aloft(G.riding && !!G.current!.flight && !G.current!.grounded);
    if (!!act?.game !== this.playing) { this.playing = !!act?.game; document.body.classList.toggle('playing', this.playing); hud.hold(this.playing); if (!this.playing) this.progress.check(); }
    this.input.halves = act?.halves ?? null;
    if (act) { hud.setRide(act.title || act.keys ? { name: act.title ?? '', note: act.note, keys: act.keys ?? [], ...(act.drives && act.speed !== false ? { speed: Math.hypot(P.vx, P.vz) * MPH } : {}) } : null); this.onKeys(act.keys ?? [], act.run ?? ''); return; }
    if (!v) { hud.setRide(P.climb?.ladder && !hud.touch ? { name: 'Ladder', keys: [key('KeyW', 'W', 'Up'), key('KeyS', 'S', 'Down'), key('Space', 'Space', 'Let go')] } : null); this.onKeys(P.climb?.ladder ? [key('Space', 'Space', 'Let go'), VIEW] : P.swimming ? [key('Space', 'Space', 'Climb out'), VIEW] : [key('Space', 'Space', P.ahead ? 'Climb' : 'Jump'), VIEW], P.swimming ? 'Faster' : 'Run'); return; }
    const d = v.def, air = d.kind === 'air' || d.kind === 'pack', keys: Key[] = [];
    if (v.flight) {
      // A thumb or a stick climbs and turns by itself, so phones need no keys for that.
      const f = v.flight, up = !v.grounded, off = key(hud.touch ? 'Leave' : 'KeyE', 'E', 'Get off'), smoke = key('KeyH', 'H', f.smoke ? 'Smoke off' : 'Smoke');
      keys.push(...controls(hud.touch, this.input.padded, 'Trick', !up), smoke, ...(up ? [] : [off]), VIEW);
      hud.setRide({ name: d.name, speed: Math.abs(f.v) * MPH, altitude: up ? Math.max(0, f.over) * FT : null, capped: v.capped, keys, note: f.sag > 0.35 ? 'Too slow' : undefined });
      this.onKeys(keys, up ? 'Faster' : '');
      return;
    }
    if (air) keys.push(key('Space', 'Space', 'Up'), key('KeyC', 'C', 'Down')); else if (d.jump) keys.push(key('Space', 'Space', 'Hop')); else if (d.kind === 'ground' || d.kind === 'water') keys.push(key('Space', 'Space', d.kind === 'water' ? 'Slide' : 'Brake'));
    keys.push(key(hud.touch ? 'Leave' : 'KeyE', 'E', d.kind === 'pack' ? 'Put away' : 'Get off'), VIEW, key('KeyH', 'H', d.horn === 'bell' ? 'Bell' : d.horn === 'bleat' ? 'Bleat' : 'Horn'));
    hud.setRide({ name: d.name, speed: Math.hypot(P.vx, P.vz) * MPH, altitude: air ? Math.max(0, v.y - this.world.surface(v.x, v.z).y) * FT : null, capped: v.capped, keys });
    this.onKeys(keys, 'Faster');
  }
}
