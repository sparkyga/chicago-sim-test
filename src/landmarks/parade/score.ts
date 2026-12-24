/** The one piece they know. Beats are quarters; the left foot lands on one and three. */
export const VOICES = ['snare', 'bass', 'cymbal', 'tuba', 'bone', 'trumpet', 'piccolo'] as const;
export type Voice = (typeof VOICES)[number];
export interface Note {
  /** Beat it begins on, and how many it lasts. */
  t: number; d: number;
  /** Key, 60 is middle C; for drums the kind of stroke: 0 a stroke, 1 a roll, 2 on the rim. */
  n: number;
  /** How loud, 0 to 1. */
  v: number;
  /** Which of several players: 0 the first. */
  desk: number;
  /** The trombone comes sliding up to it. */
  smear?: boolean;
}
export interface Score { notes: Record<Voice, Note[]>; /** Beats. */ length: number; /** Where it goes on after its end, or -1. */ again: number; /** Who has the instrument up, from beat to beat. */ up: { voice: Voice; from: number; to: number }[]; /** Where a new part begins. */ parts: { t: number; name: string }[] }

const KEYS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const key = (s: string) => { const m = /^([A-G])(b|#)?(\d)$/.exec(s)!; return 12 * (Number(m[3]) + 1) + KEYS[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0); };
const CHORDS: Record<string, number[]> = { Bb: [10, 2, 5], Bb7: [10, 2, 5, 8], Eb: [3, 7, 10], F7: [5, 9, 0, 3], Cm: [0, 3, 7], Gm: [7, 10, 2], C7: [0, 4, 7, 10], Ab: [8, 0, 3], D7: [2, 6, 9, 0], Ao: [9, 0, 3, 6], Fm: [5, 8, 0], F: [5, 9, 0], B7: [11, 3, 6, 9] };

/** One part of the piece. `chords` are halves of bars. A line is written as key:beats, `r` rests, `~` in front slides up to the note, `>` leans on it. */
interface Part { name: string; chords: string; lead?: string; by?: Voice; v?: number; picc?: string; counter?: string; /** Snare, sixteen strokes a bar; several bars take turns. */ snare?: string[]; /** Off-beats of the trombones, tuba, bass drum, cymbals. */ off?: boolean; low?: boolean; boom?: boolean; crash?: boolean; second?: boolean }

const STREET = ['X..oX.ooX..oX.rr', 'X..oX.ooX.oXo.X.'], SOFT = ['x..ox..ox..ox.oo', 'x..ox..ox.oox.rr'], CADENCE = ['X.ooX.ooXooXX.rr', 'X.ooX.ooXrXrX.X.'];

const A: Omit<Part, 'name'> = {
  chords: 'Bb Bb Eb Bb Bb Bb F7 F7 Eb Bb F7 Gm Eb Cm F7 Bb',
  lead: 'F4:.5 F4:.5 >Bb4:1 Bb4:.5 C5:.5 >D5:1 | C5:.5 Bb4:.5 G4:1 F4:2 | F4:.5 F4:.5 >Bb4:1 Bb4:.5 C5:.5 >D5:1 | >Eb5:1 C5:1 F5:2 | >G5:1 Eb5:.5 C5:.5 >F5:1 D5:.5 Bb4:.5 | >Eb5:1 C5:.5 A4:.5 >D5:1 Bb4:1 | G4:.5 A4:.5 Bb4:1 C5:.5 D5:.5 Eb5:1 | >D5:1 C5:1 Bb4:2',
  snare: STREET, off: true, low: true, boom: true, crash: true, second: true,
};
/** What the piccolo has to say about it. */
const OVER_A = 'r:2 F6:.5 G6:.5 F6:.5 D6:.5 | r:1 Bb5:.25 C6:.25 D6:.25 Eb6:.25 F6:1 D6:1 | r:2 F6:.5 G6:.5 F6:.5 D6:.5 | C6:.25 D6:.25 Eb6:.25 F6:.25 G6:.25 F6:.25 Eb6:.25 C6:.25 A6:.5 F6:.5 A6:1 | Bb6:.5 G6:.5 Eb6:.5 G6:.5 Bb6:.5 F6:.5 D6:.5 F6:.5 | A6:.5 F6:.5 C6:.5 Eb6:.5 G6:.5 D6:.5 Bb5:.5 D6:.5 | Eb6:.25 F6:.25 G6:.25 A6:.25 Bb6:1 A6:.25 G6:.25 F6:.25 Eb6:.25 G6:1 | F6:.5 D6:.5 Eb6:.5 A6:.5 Bb6:1 r:1';
const B: Omit<Part, 'name'> = {
  chords: 'F7 F7 Bb Bb Cm F7 Bb Bb Eb Eb Bb Gm C7 F7 Bb Bb',
  lead: '>C5:.5 C5:.5 r:.5 C5:.5 >Eb5:1 C5:1 | >D5:.5 D5:.5 r:.5 D5:.5 >F5:1.5 r:.5 | >Eb5:.5 Eb5:.5 r:.5 Eb5:.5 >G5:1 Eb5:1 | >F5:1 E5:.5 F5:.5 D5:1.5 r:.5 | >G5:1.5 F5:.5 Eb5:1 D5:1 | >F5:1.5 Eb5:.5 D5:1 Bb4:1 | C5:.5 D5:.5 Eb5:.5 E5:.5 >F5:1 A4:1 | >Bb4:1 F4:.5 F4:.5 >Bb4:1.5 r:.5',
  counter: 'r:2 F3:.5 A3:.5 C4:1 | r:1 ~Bb3:1 r:1.5 ~D4:.5 | r:2 Eb4:.5 C4:.5 A3:1 | r:1 ~Bb3:1.5 r:.5 ~F3:1 | Eb4:1.5 D4:.5 C4:1 Bb3:1 | ~D4:2 ~Bb3:2 | E3:1 G3:1 A3:.5 G3:.5 F3:1 | Bb3:1 A3:.5 A3:.5 Bb3:1.5 r:.5',
  snare: ['X..oX.X.X..oX.oo', 'X.X...rrX.X.X.rr'], low: true, boom: true, crash: true, second: true,
};
const OVER_B = 'r:4 | r:2 Bb5:.25 D6:.25 F6:.25 Bb6:.25 F6:.5 r:.5 | r:4 | r:2 F6:.25 E6:.25 F6:.25 G6:.25 F6:.5 r:.5 | Bb6:.5 r:.5 Bb6:.5 G6:.5 Bb6:.5 G6:.5 F6:.5 Eb6:.5 | D6:.5 F6:.5 Bb6:1 G6:.5 F6:.5 D6:1 | C6:.25 D6:.25 E6:.25 G6:.25 Bb6:1 A6:.5 G6:.5 F6:.5 Eb6:.5 | D6:.5 F6:.5 Eb6:.25 F6:.25 G6:.25 A6:.25 Bb6:1.5 r:.5';
const TRIO = 'Eb Eb Eb Eb Ab Ab Eb Eb Bb7 Bb7 Bb7 Bb7 Eb Cm Fm Bb7 Eb Eb Eb Eb Ab Ao Fm F7 Eb Cm Bb7 Bb7 Eb Ab Eb Eb';
const SONG = 'Bb3:2 G3:1 Bb3:1 | Eb4:3 D4:1 | C4:2 Ab3:1 C4:1 | Bb3:4 | Ab3:2 F3:1 Ab3:1 | D4:3 C4:1 | Bb3:1 C4:1 Bb3:1 G3:1 | F3:3 Bb3:1 | Bb3:2 G3:1 Bb3:1 | Eb4:3 F4:1 | G4:2 F4:1 Eb4:1 | C4:3 C4:.5 D4:.5 | Eb4:1.5 C4:.5 Bb3:1 G3:1 | F4:2 D4:1 Bb3:1 | Eb4:2 Eb4:.5 D4:.5 C4:1 | Eb4:3 r:1';
const higher = (s: string) => s.replace(/([A-G]b?)(\d)/g, (_, a, n) => a + (Number(n) + 1));
const DANCE = 'r:1 G6:.5 Bb6:.5 G6:.25 F6:.25 Eb6:.5 Bb5:1 | G6:.5 Eb6:.5 Bb6:.5 G6:.5 Eb6:.25 F6:.25 G6:.25 Ab6:.25 Bb6:1 | Ab6:.5 C6:.5 Eb6:.5 Ab6:.5 C6:.25 D6:.25 Eb6:.25 F6:.25 Eb6:1 | G6:.25 Ab6:.25 G6:.25 F#6:.25 G6:1 Bb6:.5 G6:.5 Eb6:1 | F6:.5 D6:.5 Ab6:.5 F6:.5 D6:.25 Eb6:.25 F6:.25 G6:.25 Ab6:1 | Bb6:.5 Ab6:.5 F6:.5 D6:.5 Bb5:.25 C6:.25 D6:.25 Eb6:.25 F6:1 | G6:.5 Eb6:.5 G6:.5 Bb6:.5 G6:.5 Eb6:.5 C6:.5 Eb6:.5 | D6:.25 Eb6:.25 F6:.25 G6:.25 Ab6:1 F6:.25 G6:.25 Ab6:.25 A6:.25 Bb6:1 | G6:.5 Bb6:.5 G6:.25 F6:.25 Eb6:.5 G6:1 Bb5:1 | G6:.5 Eb6:.5 Bb6:.5 G6:.5 Eb6:.25 F6:.25 G6:.25 Ab6:.25 Bb6:1 | Ab6:.5 Eb6:.5 C6:.5 Eb6:.5 A6:.5 F#6:.5 Eb6:.5 C6:.5 | C6:.25 D6:.25 Eb6:.25 F6:.25 Ab6:1 A6:.5 F6:.5 Eb6:.5 C6:.5 | Bb6:.5 G6:.5 Eb6:.5 G6:.5 G6:.5 Eb6:.5 C6:.5 Eb6:.5 | D6:.25 Eb6:.25 F6:.25 G6:.25 Ab6:.5 F6:.5 D6:.5 F6:.5 Bb6:1 | G6:.25 F6:.25 G6:.25 Bb6:.25 G6:1 Ab6:.5 Eb6:.5 C6:.5 Eb6:.5 | G6:.5 Bb6:.5 Eb6:.5 G6:.5 Eb6:1 r:1';
const UNDER = 'Eb3:2 Eb3:1 F3:1 | G3:1.5 Ab3:.5 G3:1 ~Bb3:1 | Ab3:1 Bb3:1 C4:1 ~Eb4:1 | D4:1 Bb3:1 G3:2 | F3:1 G3:1 Ab3:1 ~D4:1 | F4:1.5 Eb4:.5 D4:1 Ab3:1 | G3:1 Bb3:1 Eb4:1 C4:1 | Ab3:1 C4:1 D4:1 ~F4:1 | Eb4:2 Bb3:1 F3:1 | G3:1.5 Ab3:.5 Bb3:1 ~D4:1 | C4:1 Eb4:1 Gb4:2 | F4:1 Eb4:1 C4:1 A3:1 | Bb3:1 Eb4:1 G4:1 ~Eb4:1 | D4:1 F4:1 Ab3:1 D4:1 | Eb4:1 Bb3:1 C4:1 Ab3:1 | G3:1 Bb3:1 Eb4:1 r:1';
/** The low ones quarrel with the high ones, half a tone at a time. */
const BREAK: Omit<Part, 'name'> = {
  chords: 'Gm Gm D7 D7 Gm Gm D7 D7 Cm Cm Ao Ao Bb7 Bb7 Bb7 Bb7',
  counter: '>G3:1 F#3:.5 G3:.5 >Bb3:1 G3:1 | >A3:1 F#3:1 D3:2 | >G3:1 F#3:.5 G3:.5 >D4:1 Bb3:1 | >C4:1 A3:1 F#3:2 | >C4:1 B3:.5 C4:.5 >Eb4:1 C4:1 | >Eb4:1 C4:1 A3:2 | ~Bb3:4 | ~D4:1.5 r:.5 Bb3:.5 Bb3:.5 Bb3:1',
  lead: 'r:4 | r:2 >D5:.5 D5:.5 >F#5:1 | r:4 | r:2 >F#5:.5 F#5:.5 >A5:1 | r:4 | r:2 >Eb5:.5 Eb5:.5 >Gb5:1 | >F5:.5 F5:.5 >F5:.5 F5:.5 >Ab5:.5 F5:.5 >D5:.5 F5:.5 | >Bb5:1.5 r:.5 Bb4:.5 Bb4:.5 Bb4:1',
  snare: ['X.......X.......', 'X...X...XrXrX.X.'], low: true, boom: true, crash: true, second: true,
};

const WALK: Part[] = [
  { name: 'drums', chords: 'Bb Bb Bb Bb', snare: ['X...X...X.X.X...', 'X..oX.ooX..oX.rr'] },
  { name: 'boom', chords: 'Bb Bb', snare: STREET, boom: true, crash: true },
  { name: 'tuba', chords: 'Bb Bb', snare: STREET, boom: true, crash: true, low: true },
  { name: 'bones', chords: 'Bb Bb F7 F7', snare: STREET, boom: true, crash: true, low: true, off: true },
  { name: 'A', ...A }, { name: 'A', ...A, picc: OVER_A }, { name: 'B', ...B }, { name: 'B', ...B, picc: OVER_B }, { name: 'A', ...A, picc: OVER_A },
  { name: 'trio', chords: TRIO, lead: SONG, by: 'bone', v: 0.62, snare: SOFT, low: true, boom: true },
  { name: 'break', ...BREAK },
  { name: 'grand', chords: TRIO, lead: higher(SONG), picc: DANCE, counter: UNDER, snare: STREET, low: true, boom: true, crash: true, second: true },
  { name: 'cadence', chords: 'Bb Bb Bb Bb Bb Bb F7 F7', snare: CADENCE, boom: true, crash: true },
];
const half = (s: string, from: number, n: number) => s.split('|').slice(from, from + n).join('|');
/** At the lake: once, and complete. */
const CONCERT: Part[] = [
  { name: 'call', chords: 'Bb Bb F7 F7', lead: '>F4:.5 F4:.5 >Bb4:.5 Bb4:.5 >D5:.5 D5:.5 >F5:1 | >G5:.5 F5:.5 Eb5:.5 C5:.5 >A4:1 r:1', counter: '>F3:.5 F3:.5 >Bb3:.5 Bb3:.5 >D4:.5 D4:.5 >F4:1 | >Eb4:.5 D4:.5 C4:.5 A3:.5 >F3:1 r:1', picc: 'r:2 r:1 F6:1 | Bb6:.5 A6:.5 G6:.5 Eb6:.5 C6:1 r:1', snare: ['X.X.X.X.X.X.X...', 'X.X.X.X.X...rrrr'], low: true, boom: true, crash: true, second: true },
  { name: 'A', ...A, picc: OVER_A },
  { name: 'grand', chords: TRIO.split(' ').slice(16, 30).join(' '), lead: half(higher(SONG), 8, 7), picc: half(DANCE, 8, 7), counter: half(UNDER, 8, 7), snare: STREET, low: true, boom: true, crash: true, second: true },
  { name: 'end', chords: 'Eb Ab Bb7 Bb7 Eb Eb', lead: '>G5:1.5 F5:.5 >Eb5:.5 F5:.5 >G5:.5 Ab5:.5 | >Bb5:3 >D5:1 | >Eb5:1 r:1 >Eb5:.6 r:1.4', counter: '>Bb3:1.5 Ab3:.5 >G3:1 >C4:1 | ~D4:3 ~Ab3:1 | >G3:1 r:1 >Eb3:.6 r:1.4', picc: 'Bb6:.5 G6:.5 Eb6:.5 G6:.5 C6:.25 D6:.25 Eb6:.25 F6:.25 G6:.5 Ab6:.5 | Bb6:3 Bb6:1 | Bb6:1 r:1 Eb6:.6 r:1.4', snare: ['X..oX.ooX.X.X.X.', 'rrrrrrrrrrrrX.X.', 'X.......X.......'], low: true, boom: true, crash: true, second: true },
];

/** A line in words as notes. */
export function line(s: string, at: number, v: number, desk = 0): Note[] {
  const out: Note[] = []; let t = at;
  for (const w of s.split(/[\s|]+/)) { if (!w) continue; const [k, l] = w.split(':'), d = Number(l), smear = k[0] === '~', hard = k[0] === '>'; if (k !== 'r') out.push({ t, d, n: key(k.replace(/^[~>]/, '')), v: v * (hard || smear ? 1 : 0.8), desk, ...(smear ? { smear } : {}) }); t += d; }
  return out;
}
/** The tone of a chord nearest to `n`, at least `under` below it. */
const below = (n: number, c: number[], under: number) => { for (let k = n - under; k > n - 15; k--) if (c.includes(((k % 12) + 12) % 12)) return k; return n - 12; };
const near = (pc: number, lo: number) => lo + ((((pc - lo) % 12) + 12) % 12);

function write(parts: Part[], again: string | null): Score {
  const N = Object.fromEntries(VOICES.map((v) => [v, [] as Note[]])) as Score['notes'], up: Score['up'] = [], list: Score['parts'] = [];
  let t = 0; const roots: { t: number; c: string }[] = [];
  for (const p of parts) {
    const ch = p.chords.split(' '), beats = ch.length * 2, bars = beats / 4, first = p.name !== 'trio'; list.push({ t, name: p.name });
    const at = (b: number) => CHORDS[ch[Math.min(ch.length - 1, Math.floor((b - t) / 2))]], v = p.v ?? 0.9, by = p.by ?? 'trumpet', has = (x: Voice) => up.push({ voice: x, from: t, to: t + beats });
    if (p.lead) { const l = line(p.lead, t, v); N[by].push(...l); has(by); if (p.second || by === 'bone') N[by].push(...l.filter((n) => by === 'trumpet' || n.d >= 1).map((n) => ({ ...n, n: below(n.n, at(n.t), 3), v: n.v * 0.72, desk: 1 }))); }
    if (p.counter) { N.bone.push(...line(p.counter, t, 0.85)); has('bone'); }
    if (p.off) { for (let b = 0.5; b < beats; b++) { const c = at(t + b), hi = [60, 59, 58, 57, 56, 55, 54].find((k) => c.includes(k % 12)) ?? 58; N.bone.push({ t: t + b, d: 0.36, n: hi, v: b % 2 > 1 ? 0.6 : 0.68, desk: 0 }, { t: t + b, d: 0.36, n: below(hi, c, 3), v: 0.55, desk: 1 }); } has('bone'); }
    if (p.picc) { N.piccolo.push(...line(p.picc, t, 0.8)); has('piccolo'); }
    if (p.low) for (let i = 0; i < ch.length; i++) roots.push({ t: t + i * 2, c: ch[i] });
    if (p.snare) for (let b = 0; b < bars; b++) { const s = p.snare[b % p.snare.length]; for (let i = 0; i < 16; i++) { const c = s[i]; if (c === '.') continue; N.snare.push({ t: t + b * 4 + i / 4, d: 0.25, n: c === 'r' ? 1 : 0, v: c === 'X' ? 1 : c === 'x' ? 0.6 : c === 'r' ? 0.42 : 0.24, desk: 0 }); } }
    if (p.boom && p.name !== 'end') for (let b = 0; b < beats; b += 2) N.bass.push({ t: t + b, d: 1, n: 0, v: (b % 4 ? 0.8 : 1) * (first ? 1 : 0.6), desk: 0 });
    if (p.crash && p.name !== 'end') for (let b = 0; b < beats; b += 2) N.cymbal.push({ t: t + b, d: b ? 0.7 : 3, n: 0, v: b ? (b % 4 ? 0.36 : 0.46) : 1, desk: 0 });
    if (p.name === 'end') for (const [b, d, l] of [[0, 1, 0.8], [2, 1, 0.7], [4, 3, 1], [7, 1, 0.8], [8, 1, 0.9], [10, 3, 1]]) { N.bass.push({ t: t + b, d: 1, n: 0, v: l, desk: 0 }); N.cymbal.push({ t: t + b, d, n: 0, v: l * 0.9, desk: 0 }); }
    t += beats;
  }
  // The tuba: the ground note and its fifth, and at the end of every fourth bar a step toward the next one.
  const end = parts[parts.length - 1].name === 'end' ? t - 4 : t;
  roots.forEach((r, i) => {
    if (r.t >= end) return; const c = CHORDS[r.c], one = r.t % 4 === 0, was = roots[i - 1], next = roots[i + 1], same = !one && was && was.t === r.t - 2 && was.c === r.c, n = near(same ? c[2] : c[0], same ? 34 : 34), turn = next && next.t === r.t + 2 && r.t % 16 === 14 && next.c !== r.c;
    N.tuba.push({ t: r.t, d: turn ? 0.85 : 1.35, n, v: one ? 1 : 0.86, desk: 0 });
    if (turn) { const to = near(CHORDS[next.c][0], 34); N.tuba.push({ t: r.t + 1, d: 0.85, n: to + (to > n ? -1 : 2), v: 0.8, desk: 0 }); }
  });
  if (end < t) N.tuba.push({ t: end, d: 1, n: 39, v: 1, desk: 0 }, { t: end + 2, d: 0.7, n: 27 + 12, v: 1, desk: 0 });
  for (const v of VOICES) N[v].sort((a, b) => a.t - b.t);
  for (const v of ['snare', 'bass', 'cymbal', 'tuba'] as const) if (N[v].length) up.push({ voice: v, from: N[v][0].t - 1, to: t });
  return { notes: N, length: t, again: again ? list.find((p) => p.name === again)!.t : -1, up, parts: list };
}
export const WALKING = write(WALK, 'A'), PLAYED = write(CONCERT, null);
/** What the tuba plays on its way home: the tune, alone and in no hurry. */
export const HOME = line(A.lead!, 0, 0.9).map((n) => ({ ...n, n: n.n - 24 }));
/** Somebody practices: up, stuck, up again, and one tone too many. */
export const SCALE = line('Bb4:.5 C5:.5 D5:.5 Eb5:.5 F5:.5 G5:.5 A5:1 r:1 G5:.5 A5:.5 Ab5:.5 A5:.5 Bb5:2 r:1.5 Bb5:.5 A5:.5 G5:.5 F5:.5 Eb5:.5 D5:.5 C5:.5 B4:1 r:1 Bb4:1.5 r:2', 0, 0.55);
/** Positions of the slide for a key: metres it is out. */
const OPEN = [46, 53, 58, 62, 65, 68, 70];
export const slideFor = (n: number) => { let o = OPEN.find((k) => k >= n) ?? 70; if (o - n > 6) o = n; return Math.min(6, o - n) * 0.055; };
