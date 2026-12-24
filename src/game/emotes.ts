import { clip, type Motion } from '../anim/clips';
import { DOING, double_u, flex, goat, shrug, sitDown, Sketch, type Doing } from '../anim/modes';
import { Body } from '../anim/rig';
import { pose as solve, type Pose } from '../anim/solve';
import type { Need } from './looks';

/** A gesture. `pose` gives the figure at t seconds; one without `length` runs until the player moves. `motion` is a recorded movement to use instead: the n-th time. */
export interface Emote { id: string; name: string; /** Drawn on a 24 by 24 grid. */ icon: string; length?: number; sound?: [string, number][]; need?: Need; /** Goes on while the player walks, with the upper body only. */ walks?: boolean; pose: (t: number) => Pose; motion?: (n: number) => { motion: Motion; from?: number } }

const S = new Sketch(), { sin, cos, abs, PI } = Math;
/** One of the hand-made movements of anim/modes.ts, for the player. */
const made = (f: Doing) => (t: number): Pose => { S.rest(); f(S, t, 0.021, 0); return S.p; };
const DANCES = ['groove', 'twist', 'salsa', 'cabbage', 'pony', 'egyptian'];

/** In time with the sound of the hands. */
const clap: Doing = (s, t) => {
  const c = abs(sin(((t - 0.22) * PI) / 0.33)), k = Math.min(1, t / 0.2), p = s.p, o = 0.024 + 0.105 * c;
  s.hand(0, 0.27, 1.21 + 0.03 * c, 0.02 + o * k + 0.2 * (1 - k)).hand(1, 0.27, 1.185, -0.03 - 0.035 * c - 0.2 * (1 - k)).bend(0, -0.25, -1, 0.85).bend(1, -0.25, -1, -0.85).palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.35, 1).tips(0, 0.62, 0.8, -0.1).tips(1, 0.75, 0.65, 0.25);
  p.grip[0] = p.grip[1] = 0.1; p.lean = 0.04 + 0.015 * c; p.look = 0.02; p.tilt = 0.06 * sin(t * 2.4); p.hip[2] = 0.025 * cos(t * 2.4); p.hips[2] = -0.05 * cos(t * 2.4); p.shrug[0][0] = 0.05 * c;
};

/** A gesture as a movement, to be played on top of walking. */
export function onTheWay(e: Emote): Motion { const b = new Body(); return { length: e.length ?? 3, loop: false, sample: (t, o) => { solve(b, e.pose(t)); o.hips.set(b.hips); o.q.set(b.q); } }; }

export const EMOTES: Emote[] = [
  { id: 'wave', name: 'Wave', length: 2.6, walks: true, icon: 'M8 21v-6.5L5.2 9.8a1.3 1.3 0 0 1 2.2-1.3L9 11V4.2a1.2 1.2 0 0 1 2.4 0V10V3.2a1.2 1.2 0 0 1 2.4 0V10V4.4a1.2 1.2 0 0 1 2.4 0V11V7a1.2 1.2 0 0 1 2.3 0v7a7 7 0 0 1-2 5v2', pose: made(DOING.wave) },
  { id: 'point', name: 'Point', icon: 'M3 10h12.5a1.5 1.5 0 0 0 0-3H10M3 10v7.5c0 1 .8 1.5 1.8 1.5h7.4a1.6 1.6 0 0 0 .6-3M3 10V8.5M12.5 13h1.2a1.5 1.5 0 0 1 0 3H12M21 8.6h-3.4', pose: made(DOING.point) },
  { id: 'clap', name: 'Clap', length: 3.2, walks: true, sound: Array.from({ length: 9 }, (_, i) => ['clap', 0.22 + i * 0.33] as [string, number]), icon: 'M7.5 20.5 4 15.4a3.6 3.6 0 0 1 .4-4.5L9 6.2l4.8 6.4M9 6.2V4M13.8 12.6l2.4-6.4 3.6 5.2a5.4 5.4 0 0 1-.4 6.6l-3 3.4M12.6 3.4V1.6M16.4 3.6l1-1.5M20.2 6l1.6-.8', pose: made(clap) },
  { id: 'cheer', name: 'Cheer', length: 3.7, walks: true, sound: [['cheer', 0.1]], icon: 'M12 9.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM4.4 3 8.6 11h6.8L19.6 3M8.6 11v5.4L6.8 22M15.4 11v5.4l1.8 5.6M12 16.5V20', pose: made(DOING.cheer), motion: () => ({ motion: clip('cheer'), from: 0.35 }) },
  { id: 'dance', name: 'Dance', icon: 'M13 6.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM4 8.6l4.6 2.2 5.2-2 6 3.4M10.6 10l1 5.6-4 6.4M11.6 15.6l4.8 1.2 1 5.2', pose: made(DOING.dance), motion: (n) => ({ motion: clip(DANCES[n % DANCES.length]) }) },
  { id: 'sit', name: 'Sit down', icon: 'M9 6.8a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM9 9v6.4h6l3.4 6M9 11.4l5 1.4M4.6 12v6a2.4 2.4 0 0 0 2.4 2.4h5', pose: made(sitDown) },
  { id: 'shrug', name: 'Shrug', length: 2, walks: true, icon: 'M12 8.4a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4zM8.6 21v-7.4L6 12.8l-3-4M15.4 21v-7.4l2.6-.8 3-4M8.6 13.6c1-1.6 5.8-1.6 6.8 0', pose: made(shrug) },
  { id: 'flex', name: 'Flex', length: 3.4, walks: true, icon: 'M4 17.6c2.4 2.6 8.8 3.6 13 1.6 3-1.4 3.6-5 1.2-7-2-1.6-4.6-1-6 .4L9.6 11 12 5.6 10.2 3 6.4 4.2 4 11.4z', pose: made(flex) },
  { id: 'fly', name: 'Fly the W', need: { xp: 600, text: '600 XP' }, length: 3.6, sound: [['organ', 0.1]], icon: 'M3 4l4 16L12 8l5 12 4-16', pose: made(double_u) },
  { id: 'goat', name: 'Goat', need: { hunt: true, text: 'Behind a small door' }, sound: [['bleat', 0.7], ['bleat', 3.1]], icon: 'M7 9 3.4 4.6M17 9l3.6-4.4M7 9c-1.8-.6-3.2 0-4 1.4 1.4 1 3 1.2 4.4.6M17 9c1.8-.6 3.2 0 4 1.4-1.4 1-3 1.2-4.4.6M7 9c1-2 9-2 10 0l-1.8 8c-.6 2.4-5.8 2.4-6.4 0zM12 19.4V22M9.8 12v.01M14.2 12v.01', pose: made(goat) },
];
