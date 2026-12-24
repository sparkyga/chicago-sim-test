# Builder "kit": small parts that all new shows and games share

First of all. The other `w3-*` builders write against the names below while you are still at work, so build exactly these names; add, never rename. Read `.v2/README.md`, `docs/building.md`, `src/landmarks/shows/kit.ts`,
`src/game/{quests,emotes,looks,progress,game}.ts`, `src/ui/{wheel,touch,pad}.ts`, `src/anim/body.ts`. No shaders here: weather, lamps and time are in `.v2/briefs/w3-switches.md`. Hand in parts 1 to 6 as soon as they work, because others wait for them, then again at the end.

## 1. Shows: `src/landmarks/shows/cues.ts`

```ts
export type Cue = [second: number, run: () => void];
/** Runs each cue once, in order. `skip` runs what lies before `to` at once. */
export class Cues { t: number; constructor(list: Cue[]); run(dt: number): void; skip(to: number): void; rewind(): void }
/** Sit down (`sit` of shows/kit.ts) and be shown something. Runs only while the player sits. `done(full)` always runs once, also after E, a teleport or a menu restart; `full` if it was seen to the end. */
export function show(g: Game, s: Seat & { cues?: Cue[]; length: number; done?: (full: boolean) => void }): Act;
/** Lean the lens in until a picture `w` by `h` metres at `to` fills the view on this screen, as the Music Box does. `k` 0 to 1. Call it from `view`. Puts the lens back when the act ends. */
export function lean(g: Game, cam: THREE.PerspectiveCamera, to: P3, w: number, h: number, k: number): void;
```
Acts of shows carry `music: 'none'`, so the soundtrack is silent.

## 2. Speech without voices: `src/core/murmur.ts`

`murmur(text, v: Voice, level = 1): number` plays one soft tone per syllable, down at a full stop, up at a question mark, and gives the seconds. `Voice = { hz: number; wave?: OscillatorType; rough?: number; quick?: number }`. Never words, never louder than footsteps.
`talk(g, who, text, v, at?: [x, z]): number` shows the caption (`g.hud.line`) for `max(2.4, 1.2 + 0.055 * text.length)` seconds and murmurs it, quieter with distance from `at`. Lines are at most two short sentences.

## 3. Real days: `src/core/days.ts`

`day()` the number of today's date in Chicago by the clock of the device (not the clock of the world, which can be set to noon for good). `stamp(store, key)` remembers now in `counts`; `since(store, key)` hours since then, `Infinity` if never, never below 0.

## 4. Can the player see it: `src/game/seen.ts`

`seen(g, x, y, z, r = 0.6)`: a ball inside the camera's picture with no wall, roof or ground in between, measured from the camera and not from the figure. Under 0.05 ms.

## 5. One thing at a time: `g.claims`, `src/game/claims.ts`

- `take(place, who): boolean`, `give(place, who)`, `by(place): string | null`. Whoever starts something takes the place, everybody else folds chairs, hides props and offers nothing there. Given back when the act ends or the player is 300 m away. Places: `wrigley` (field, scoreboard, floodlights), `waveland`, `cortland` (bridge and the river under it), `farm`, `newport`, `musicbox`. Put `take` and `give` into V1's batting and film as well.
- `calls(where, who): boolean`: may this one draw attention to itself (blink, glint, ring)? For `'beach'`, within 150 m of the start, in this order: `fourteen`, `bottle`. The first not before 90 s of play after the tutorial, the next only in a later session or once the one before has been answered. A new game must not begin with a fair.

## 6. News and "come back tonight"

- `g.news.add({ id, ad, head, when? })` in `src/game/news.ts`: `ad` is one line in the small ads of the paper while quest or game `id` is not done, `head` the headline afterwards (a string or a function of the save). Only a list; the builder of `.v2/briefs/w3-echo.md` prints it.
- `later(g, who, line, { night?: true, snow?: true }): Promise<boolean>`: something open that needs the dark says so and asks: "Make it night" / "I will come back". The first sets the time (or weather) in the settings, as N does; the notice says how to get back to Chicago time. Secrets never use it.

## 7. Gestures: pages on the wheel

The wheel draws ten and knows only XP and the treasure hunt. Make it take any number: ten a page, digits and direction pick on the page one sees, Tab or the mouse wheel turns the page (controller LB and RB, phone two arrows beside the ring), the last page stays. `need: { quest }` works. What is locked comes last; a gesture with `need.hush` is not shown at all until it is earned.

## 8. Clothes without touching `body.ts`

`src/anim/wardrobe.ts`: `hat(item: Item, draw: (S: Shape) => void, o?: { hair?: 'under' | 'over' })` and `tee(item: Item, draw: (c, w, h) => void)`, `bottom(item)`, `hair(item, draw)`. They put the item into the lists of `looks.ts` and its shape or picture where the figure looks for it. The frame of a hat is the head, as the hats in `body.ts` are drawn. Small pictures in the Look tab as for the others. `need: { quest, text: '???' }` hides the name of what belongs to a secret.
`Quests.complete` announces everything whose `need.quest` it is, in all slots, gestures too (now only tops). `need.best` keeps working.

## 9. Sit on every bench

The map has 281 benches (`P.BENCH` in `props.ts`) and none can be sat on. `src/landmarks/benches.ts`: the nearest one within 1.3 m offers "Sit down", unless something is in the way; three places on each, feet on the ground, look around freely, any step or E stands up. Turn the ones at ponds, harbor and lake to the water. `sitting(g): { x, z, yaw, seconds } | null` for others. One loop over the benches near the player, twice a second.

## House rules for all `w3-*` jobs

- Two lines at a time, then something to see. Shows that need no words are the better ones.
- People belong to their show: few, quiet until one starts, no speech mark. Hints are in the journal and in the paper, nowhere else: no posters, nobody who sends one around.
- What needs the dark says so and offers it (`later`); secrets just wait.
- E leaves at any second; so do a teleport, the menu and another act. Nothing stays behind, nobody is left standing in a wall.
- Games: the first round begins within five seconds, the next within one. A press counts by its own time stamp. Steps of 1/120 s, so that no record depends on the computer. The result is the card (`src/ui/card.ts`), and a record leaves a mark in the city.
- No names of real shops or of living people, no numbers of homes, at most three flashes a second, no blood, no graves for fun.
- A name for a person is taken once: `.v2/reports/program.md` has the list.

## 10. In print

A section "Shows and secrets" in `docs/building.md`: ten lines with one example of a sit-down show of 40 lines that uses 1, 2, 5 and 6.

## Prove it

- `tests/sim/kit.sim.mjs`: cues at 30 and 144 frames a second, E, teleport and menu in the middle; `since` with a clock set back; `seen` behind a house, in third person, beside the picture; claims given back in every way an act can end; `calls` on a new and an old save; every bench can be sat on and left, 281 of 281, nobody inside a tree or in the water; old saves.
- The wheel with 26 gestures: mouse, keys, phone upright and sideways, controller. Pictures. `gestures`, `phone`, `pad`, `ui`, `jobs`, `neighbors`, `figures` still pass.
- `murmur` as a spectrogram: no clicks, below -30 dBFS.
- Nothing here costs more than 0.1 ms a frame.

If `acting` has made wheel pages or `street` sittable benches in the meantime, take theirs and give them the names above.
Order as numbered. Leave out from the end, never 1 to 6.
