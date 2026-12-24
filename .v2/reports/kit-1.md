# kit, part 1: cues, speech, days, sight, claims, news

Points 1 to 6 of `.v2/briefs/w3-kit.md`, on branch `claude/v2-kit`. All names as planned. What is new beside them is marked with +. `tests/sim/lantern.ts` is a whole small show of 39 lines that uses 1, 2, 5 and 6; the suite plays it. 7 to 10 (wheel, clothes, benches, docs) follow.

## 1. `src/landmarks/shows/cues.ts`

```ts
type Cue = [second: number, run: () => void];
class Cues { t; skipping /* + true while skip catches up */; constructor(list); run(dt); skip(to); rewind() }
show(g, { ...Seat, cues?, length, stay? /* + */, view?(dt, cam, t /* + */), done?(full) }): Act & { cues: Cues /* + */ }
lean(g, cam, to: P3, w, h, k)

show(g, { x, y, z, yaw, title: 'Shadow play', length: 40, cues: [[2, () => say('Now.')], [5, open]],
  view: (_dt, cam, t) => { lean(g, cam, [X, Y, Z], 3.2, 2, ease(t, 4, 6)); return false; },
  done: (full) => { close(); if (full) g.quests.complete('shadows'); } });
```

- Cues may come in any order. One that throws is logged and the rest go on. `skip` runs what lies before `to`, never goes back; test `skipping` in cues that make a sound.
- At `length` the player stands up by themselves and `done(true)` runs. With `stay: true` they stay seated until E; `done(true)` runs then.
- All times in `update`, `view` and `pose` are those of the show, so they follow `act.cues.skip(t)`. With a menu open nothing moves.
- In first person `show` puts the camera at the eyes; `view` returns false for that, true if it placed the camera itself. `lean` works both ways, lets go when the player looks elsewhere, and does nothing for the camera behind the player.
- `done` is typed with one argument; a function without one is fine too.

## 2. `src/core/murmur.ts`

```ts
interface Voice { hz: number; wave?: OscillatorType; rough?: number /* 0 to 1 */; quick?: number }
murmur(text, voice, level = 1): number          // seconds
talk(g, who, text, voice, at?: [x, z]): number   // seconds the line stays
tones(text, quick?), reading(text)               // + the tones without sound, and the seconds a line stays

const ANA: Voice = { hz: 185, quick: 1.1 };      // 95 a deep voice, 200 a high one, 300 a child
wait = talk(g, 'Ana', 'You came. Did you bring the lamp?', ANA, [x, z]);
```

Leave `wave` out: the built-in hum is the one small loudspeakers carry. Heard up to 24 m, and it fades when the player walks off. Measured -43 LUFS where one's own steps have -41, peaks below -31 dBFS, no clicks (picture: `kit-murmur.png`).

## 3. `src/core/days.ts`

```ts
day(): number; stamp(store, key); since(store, key): number
if (since(g.store, 'farm:milk') > 20) { milk(); stamp(g.store, 'farm:milk'); }
const tonight = PLAYS[day() % PLAYS.length];
```

The key is used as it is in `counts`, so give it a prefix of your own. A stamp from the future (clock set back) counts from now on; nothing stays shut for a year.

## 4. `src/game/seen.ts`

```ts
seen(g, x, y, z, r = 0.6): boolean
if (!seen(g, x, y + 1, z, 1.5)) statue.position.set(...);   // moves only when nobody looks
```

True as soon as any part of the ball shows. Walls, roofs, bridges, platforms and the ground hide; leaves, railings, people and traffic do not; glass counts as a wall. For "has noticed it" use a small `r` and count the seconds. 6 µs, 21 µs over 125 m. + `g.world.hidden(ax, ay, az, bx, by, bz)` is the same between any two points, without the camera.

## 5. `g.claims`, `src/game/claims.ts`

```ts
take(place, who): boolean; give(place, who); by(place): string | null; calls(where, who): boolean
free(place, who): boolean   // + nobody has it, or they do: ask before offering something
answer(who)                 // + for calls, if it is no quest

if (g.claims.free('cortland', 'opera')) g.prompts.offer({ label: 'Take a chair', dist, act: () => { if (g.claims.take('cortland', 'opera')) show(g, …); } });
bell.visible = g.claims.calls('beach', 'fourteen');
```

- Take it **in the same moment the act begins**: then it is given back when that act ends, whatever ends it. Taken without an act it stays until `give` or until the player is 300 m away; a module that asks every frame simply calls `take` every frame. Another name than the six works too and lies where the player stands.
- Batting practice takes `wrigley` as `batting`, the film takes `musicbox` as `film`. The lawn chair of "Dibs" takes `newport` as `dibs` while it is carried. All three offer nothing while somebody else has the place; the chair itself stays where it is.
- `calls`: `who` is the id of the quest. It counts as answered once the quest has reached a step or is done. The 90 seconds run in every session, old saves included. Ids that are not in the game keep nobody waiting. The order is one line in `claims.ts`.
- `g.act` is a pair of get and set now, which is how claims hear of it. Nothing changes for whoever uses it, but one thing: an act that is set while another one runs ends that one first (its `cancel` runs). `g.leaveAct()` is public.

## 6. `g.news` and `later`, both in `src/game/news.ts`

```ts
g.news.add({ id, ad, head, when? }); g.news.list       // when(save) leaves it out; the same id again replaces it
later(g, who, line, { night?: true, snow?: true, clear?: true /* + */, say?: 'Make it evening' /* + the button */ }): Promise<boolean>
dark(g), snowy(g), clear(g)                            // + is it so already?

if (!(await later(g, 'Walt', 'It opens when it is dark.', { night: true }))) return;   // night has fallen when this comes back
```

It asks only if it is not so already. "Make it night", "Make it a clear night", "Let it snow" / "I will come back". N goes back, also with the weather. After the `await` check `g.act` again: the player may have done something else.

## Also changed

- `Act.music`, the field of the branch "music", in the same words. `show` sets it to `none`.
- Starting over from the menu ends the running act first (`cancel` runs), as the comment on `Act.cancel` always said.
- `sit`: however it ends, the player stands where they stood before, never on the seat. Something in it may teleport them.
- The Music Box leans in with `lean`; on a phone held upright the view no longer jumps when one sits down.

Suites: `tests/sim/kit.sim.mjs` (65 checks), `tests/browser/murmur.cjs` (7).
