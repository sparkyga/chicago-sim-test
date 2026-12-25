import { clip, type Motion } from '../anim/clips';
import '../anim/fidgets'; // what the player does by themselves while standing
import * as G from '../anim/gestures';
import * as T from '../anim/takes';
import type { Pose } from '../anim/solve';
import { audio } from '../core/audio';
import type { Avatar } from './avatar';
import { Cloth, inHand, phone, type Gear } from './gear';
import type { Need } from './looks';

/** A gesture. `motion` is the movement, the n-th time it is made; or `pose` gives the figure at t seconds. One without `length` runs until the player moves. */
export interface Emote {
  id: string; name: string;
  /** Drawn on a 24 by 24 grid. */
  icon: string;
  length?: number; need?: Need;
  /** Name, second, and how loud. With `every` all of them come again after so many seconds. */
  sound?: (readonly [name: string, at: number, level?: number])[]; every?: number;
  /** Or sounds that are worked out: called with every piece of time that has gone by. */
  hear?: (from: number, to: number) => void;
  pose?: (t: number) => Pose;
  motion?: (n: number) => { motion: Motion; from?: number };
  /** The ways to make it, one after the other: whatever is different about each, `m` its movement. In place of `motion`. */
  ways?: Way[];
  /** It goes on when the player walks away, with trunk, head and arms. */
  walks?: boolean;
  /** One can stay like that, on the ground, and make those above meanwhile. */
  rests?: boolean;
  /** Trunk, head and arms only, also on the spot: the feet stand and step by themselves, and the figure turns to where the player looks. Called for every picture with that direction, in radians to the left and up. */
  aim?: (left: number, up: number) => void;
  /** Something in the hands. */
  gear?: (A: Avatar) => Gear;
  /** Earned, but not at this moment: why not, for the wheel, or null. */
  wait?: () => string | null;
  /** How one gets up from it before walking on. */
  rise?: Motion;
}

export type Way = { m: Motion } & Partial<Pick<Emote, 'length' | 'sound' | 'every' | 'hear' | 'rise' | 'rests' | 'gear'>>;
/** The gesture as it is made the n-th time. */
export function nth(e: Emote, n: number): Emote { const w = e.ways?.[n % e.ways.length]; return w ? { ...e, ...w } : e; }

const POINTS = [new G.Pointing(), new G.Pointing(1), new G.Pointing(2)];
/** When a clap, a landing or a stroke lies in the piece of time that has gone by. */
const within = (from: number, to: number, at: number) => at > from && at <= to;

// ---- a guitar that is not there: eighths of a riff in E, a long chord for each windmill, and something fast at the top ----
const RIFF = [0, 0, -1, 10, 0, -1, 7, 5, 0, 0, -1, 10, 3, -1, 2, -1], LICK = [12, 15, 17, 19, 22, 19, 17, 15, 17, 19, 24, 22, 19, 17, 15, 12, 14, 15, 19, 17, 22, 24, 27, 24, 22, 19, 22, 17, 19, 15, 17, 12, 12, 17, 15, 19, 24, 27, 24, 29];
const hz = (n: number) => 82.4 * 2 ** (n / 12), SMALL: [number, number] = [900, 0.8];
/** Two notes a fifth apart, as through a very small loudspeaker. */
function strum(n: number, long: number, level = 1) { for (const [k, l] of [[0, 1], [7, 0.7], [12, 0.4]] as const) audio.tone(hz(n + k), 0.05 * l * level, long, 'sawtooth', 0, 0.004, hz(n + k), SMALL); }
function tune(from: number, to: number, first = 0) {
  const a = Math.max(0, from - 0.3) / (G.BEAT / 2) + first * 2, z = Math.max(0, to - 0.3) / (G.BEAT / 2) + first * 2;
  for (let i = Math.ceil(a); i < z; i++) {
    const h = i % (G.BARS * 2), b = h / 2;
    if (b < 8 || (b >= 12 && b < 16)) { const n = RIFF[h % 16]; if (n >= 0) strum(n, 0.2); } else if (b < 12) { if (h % 4 === 0) strum(h % 8 ? 7 : 5, 0.85, 1.1); } else if (b < 25.5) { const n = LICK[(h - 32) * 2 % LICK.length], m = LICK[((h - 32) * 2 + 1) % LICK.length]; audio.tone(hz(n + 12), 0.035, 0.16, 'sawtooth', 0, 0.004, hz(n + 12), SMALL); audio.tone(hz(m + 12), 0.035, 0.2, 'sawtooth', G.BEAT / 4, 0.004, hz(m + 12.3), SMALL); } else if (h === 54) { strum(0, 1.1, 1.5); audio.hiss(5200, 0.5, 0.05, 0.7); }
  }
}

/** One hears the feet. */
function jacks(from: number, to: number) { const d = clip('jacks').length, L = 9 * d + 3.6; for (let k = Math.floor(from / L); k <= Math.floor(to / L); k++) for (let i = 0; i < 9; i++) for (const p of [0.36, 0.98]) if (within(from, to, k * L + i * d + p)) audio.play('step', 0.5); }

function warm(from: number, to: number) { const d = clip('jacks').length, L = T.jacksRound(d); for (let k = Math.floor(from / L); k <= Math.floor(to / L); k++) for (const p of T.jacksSteps(d)) if (within(from, to, k * L + p)) audio.play('step', 0.5); }
const claps = (l: readonly (readonly [number, number])[]) => l.map(([t, v]) => ['clap', t, v] as const), bleats = (from: number) => [...G.GOAT_BLEATS, 10].map((t) => ['bleat', (t - from + G.GOAT_ROUND) % G.GOAT_ROUND + (from ? 0.58 : 0)] as const);

/** The first ten have the places on the wheel that they always had. */
export const EMOTES: Emote[] = [
  { id: 'wave', name: 'Wave', length: 3, walks: true, icon: 'M8 21v-6.5L5.2 9.8a1.3 1.3 0 0 1 2.2-1.3L9 11V4.2a1.2 1.2 0 0 1 2.4 0V10V3.2a1.2 1.2 0 0 1 2.4 0V10V4.4a1.2 1.2 0 0 1 2.4 0V11V7a1.2 1.2 0 0 1 2.3 0v7a7 7 0 0 1-2 5v2', ways: G.WAVES.map((m) => ({ m })) },
  { id: 'point', name: 'Point', icon: 'M3 10h12.5a1.5 1.5 0 0 0 0-3H10M3 10v7.5c0 1 .8 1.5 1.8 1.5h7.4a1.6 1.6 0 0 0 .6-3M3 10V8.5M12.5 13h1.2a1.5 1.5 0 0 1 0 3H12M21 8.6h-3.4', ways: POINTS.map((m) => ({ m })), aim: (left, up) => { for (const p of POINTS) { p.left = left; p.up = up; } } },
  { id: 'clap', name: 'Clap', walks: true, icon: 'M7.5 20.5 4 15.4a3.6 3.6 0 0 1 .4-4.5L9 6.2l4.8 6.4M9 6.2V4M13.8 12.6l2.4-6.4 3.6 5.2a5.4 5.4 0 0 1-.4 6.6l-3 3.4M12.6 3.4V1.6M16.4 3.6l1-1.5M20.2 6l1.6-.8', ways: [{ m: G.CLAP, length: 3.8, sound: claps(G.CLAPS) }, { m: T.CLAP_SMALL, length: 2.85, sound: claps(T.CLAPS_SMALL) }, { m: T.CLAP_SLOW, length: 4.4, sound: claps(T.CLAPS_SLOW) }] },
  { id: 'cheer', name: 'Cheer', walks: true, sound: [['cheer', 0.1]], icon: 'M12 9.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM4.4 3 8.6 11h6.8L19.6 3M8.6 11v5.4L6.8 22M15.4 11v5.4l1.8 5.6M12 16.5V20', ways: [{ m: G.CHEER, length: 4.4 }, { m: T.CHEER_FIST, length: 3.8 }, { m: T.CHEER_WOW, length: 3.7, sound: [['cheer', 1.5]] }] },
  { id: 'dance', name: 'Dance', icon: 'M13 6.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM4 8.6l4.6 2.2 5.2-2 6 3.4M10.6 10l1 5.6-4 6.4M11.6 15.6l4.8 1.2 1 5.2', motion: (n) => ({ motion: G.DANCE[n % G.DANCE.length] }) },
  { id: 'sit', name: 'Sit down', rests: true, icon: 'M9 6.8a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM9 9v6.4h6l3.4 6M9 11.4l5 1.4M4.6 12v6a2.4 2.4 0 0 0 2.4 2.4h5', ways: [{ m: G.SIT }, { m: T.SIT_CROSSED }, { m: T.SIT_KNEES, rise: T.RISE_KNEES }], rise: G.RISE },
  { id: 'shrug', name: 'Shrug', walks: true, icon: 'M12 8.4a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4zM8.6 21v-7.4L6 12.8l-3-4M15.4 21v-7.4l2.6-.8 3-4M8.6 13.6c1-1.6 5.8-1.6 6.8 0', ways: [{ m: G.SHRUG, length: 2.1 }, { m: G.SHRUG_HALF, length: 2.1 }, { m: T.SHRUG_THROW, length: 2.2 }] },
  { id: 'flex', name: 'Flex', walks: true, icon: 'M4 17.6c2.4 2.6 8.8 3.6 13 1.6 3-1.4 3.6-5 1.2-7-2-1.6-4.6-1-6 .4L9.6 11 12 5.6 10.2 3 6.4 4.2 4 11.4z', ways: [{ m: G.FLEX, length: 4.7 }, { m: T.FLEX_ONE, length: 3.95 }, { m: T.FLEX_ARCHER, length: 4.2 }] },
  { id: 'fly', name: 'Fly the W', need: { xp: 600, text: '600 XP' }, sound: [['organ', 1.0]], icon: 'M3 4l4 16L12 8l5 12 4-16', ways: [{ m: G.FLY }, { m: G.fly(1.3, 6.5, 4.4) }], gear: (A) => new Cloth(A, G.FLAG) },
  { id: 'goat', name: 'Goat', need: { hunt: true, text: 'Behind a small door' }, every: G.GOAT_ROUND, icon: 'M7 9 3.4 4.6M17 9l3.6-4.4M7 9c-1.8-.6-3.2 0-4 1.4 1.4 1 3 1.2 4.4.6M17 9c1.8-.6 3.2 0 4 1.4-1.4 1-3 1.2-4.4.6M7 9c1-2 9-2 10 0l-1.8 8c-.6 2.4-5.8 2.4-6.4 0zM12 19.4V22M9.8 12v.01M14.2 12v.01', ways: [{ m: G.GOAT, sound: bleats(0) }, { m: G.goat(6.9), sound: bleats(6.9) }], rise: G.RISE_PRONE },
  { id: 'bow', name: 'Bow', icon: 'M17.6 12.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM7.2 22v-8.4l7.6-3.4M11 12.2l1.4 5.6M10.2 12.4 4.4 8.8M7.2 13.6 5 22', ways: [{ m: G.BOW, length: 3 }, { m: T.BOW_HEART, length: 3.4 }, { m: T.BOW_CURTSY, length: 2.7 }] },
  { id: 'facepalm', name: 'Facepalm', walks: true, icon: 'M16.4 14.6a6.4 6.4 0 1 0-9.2 0M4 22c.4-3.2 3-5 6-5.2M9.4 11.4V7.6M12 11V6.6M14.6 11V7.6M9.4 11.4c-.2 3 1.2 4.6 3.6 4.8L18 22M14.6 11l1.6-.8', ways: [{ m: G.FACEPALM, length: 2.65, sound: [['clap', 0.55, 0.4]] }, { m: T.FACEPALM_BOTH, length: 2.95 }, { m: T.FACEPALM_NOSE, length: 2.95 }] },
  { id: 'lie', name: 'Lie back', rests: true, icon: 'M2.6 20h18.8M5.4 16.8a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM8.6 17.2h5.6l3-6.4 3 9M13 8.8l5.6 2.4M4 9.6 5.6 7M8 8.4l.4-2.6', ways: [{ m: G.LIE }, { m: T.LIE_BELLY, rise: T.RISE_BELLY, rests: false /* the arms carry the head */ }, { m: T.LIE_ANGEL }], rise: G.RISE_LYING },
  { id: 'selfie', name: 'Selfie', sound: G.CLICKS.map((t) => ['shutter', t, 0.8] as const), every: G.SELFIE_ROUND, icon: 'M7.6 3.6h8.8a1.6 1.6 0 0 1 1.6 1.6v13.6a1.6 1.6 0 0 1-1.6 1.6H7.6A1.6 1.6 0 0 1 6 18.8V5.2a1.6 1.6 0 0 1 1.6-1.6zM12 11.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM8.4 16.8c.6-3.4 6.6-3.4 7.2 0M20.6 6.2l1.6-1.4M21 10h1.6', ways: [{ m: G.SELFIE }, { m: G.selfie([3, 4, 1]) }, { m: G.selfie([2, 0, 3]) }], gear: (A) => inHand(A, phone(), (t) => t > 0.32) },
  { id: 'stretch', name: 'Stretch', icon: 'M12 11.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM8.8 14 5.6 8.2 12 2.4l6.4 5.8L15.2 14zM9.6 14.6 8.4 22M14.4 14.6l1.2 7.4', ways: [{ m: G.STRETCH, length: 7.8 }, { m: T.STRETCH_SIDES, length: 7.5 }] },
  { id: 'jacks', name: 'Jumping jacks', hear: jacks, icon: 'M12 6.8a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM3.4 4.6 9 9.8h6l5.6-5.2M9 9.8v5L4.6 22M15 9.8v5l4.4 7.2M9 14.8h6', ways: [{ m: G.JACKS }, { m: T.JACKS_WARM, hear: warm }] },
  { id: 'pushups', name: 'Push-ups', need: { quest: 'sprint', text: 'Win the lakefront sprint' }, icon: 'M2.6 20h18.8M18.6 11.6a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM3.4 17.6l12-5.2M14.6 12.8 13.4 20M3.4 17.6V20', ways: [{ m: G.PUSHUPS }, { m: T.PUSHUPS_ONE }], rise: G.RISE_PRONE },
  { id: 'guitar', name: 'Air guitar', need: { quest: 'talk', text: 'Talk to ten locals' }, hear: tune, icon: 'M12 11.4a3.4 3.4 0 0 0-5 .6c-.8 1.1-.5 1.8-1.7 2.4a3.6 3.6 0 1 0 5 5c.6-1.2 1.3-.9 2.4-1.7a3.4 3.4 0 0 0 .6-5M9.4 14.8 19.6 4.4M18 2.8l3.4 3.4', ways: [{ m: G.GUITAR }, { m: G.guitar(8), hear: (a, z) => tune(a, z, 8) }, { m: G.guitar(16), hear: (a, z) => tune(a, z, 16) }] },
  { id: 'robot', name: 'Robot', need: { xp: 2000, text: '2,000 XP' }, icon: 'M6.4 8.8h11.2v9.4H6.4zM12 8.8V5.6M12 5.6a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zM9.6 12.4v.01M14.4 12.4v.01M9.6 15.4h4.8M3.6 11.4v4.2M20.4 11.4v4.2M9 18.2V21M15 18.2V21', ways: [{ m: G.ROBOT }, { m: G.robot(7) }] },
];
for (const e of EMOTES) if (e.ways) { const w = e.ways; e.motion = (n) => ({ motion: w[n % w.length].m }); }
