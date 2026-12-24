# Border: handover (branch `wt/border`, last commit cc5d117, sits directly on the common branch 3b94647)

Lines refer to that commit. World metres: x east, z south. `d` = metres outside the line, negative inside.

## Built and committed
- The wider lake, already merged (numbers in `border-1.md`): `PLAY`/`MAPPED` in `pipeline/common.py`, `World.span`, `classAt`/`auxAt` past the last chunk, far water sheet at y = 0, map pan and zoom from `span`.
- `tests/sim/border.sim.mjs`: 60 boat runs on the lake (19 past the last chunk), at least 1210 m of water off the shore. This is the place for the 300-spot test.
- `.v2/tools/edge.py` (needs only numpy, PIL, `public/data`): `runs` lists what lies along the line, `strips OUT.png W|N|S` draws it from above with street names. Look at the three strips first, they save an hour.
- Checked: tsc clean, data test 7/7, border suite 3/3, six pictures of the lake. NOT run since the lake change: the other sim suites and all browser suites.
- **Nothing of the edge itself exists yet**: no zones, buoys, wind or current. On land, water and in the air the V1 wall still stands.

## Found
Where the wall is: `player/player.ts:114` (every step) and `:31`; `game/vehicles.ts:328` (in `walls()`, sets `edge`), text in `game/garage.ts:277`. Other users: `vehicles.ts:125` (`fits`), `garage.ts:177` (getting off), `game/game.ts:187` (teleport),
`game.ts:298` (`openSpot`: finds nothing from more than 60 m outside, so R fails there), `main.ts:85` (a save more than 30 m outside starts at the beach), `ui/map.ts:295, 329, 365, 366`.
Along the line (15.7 km over land, 6 m outside): 102 street runs, 36 alleys, 57 parking runs (1.4 km), 342 gaps with lawn (2.0 km), paved 1.0 km, grass 1.0 km, dirt 0.5 km, houses 6.5 km.
- West and north the line runs 14 m past the centre of Western and Irving Park. The boundary street with BOTH sidewalks is inside, so a closure belongs into the mouth of each side street at d = +2 to +6, just behind the crosswalk, with the dug-up street behind it.
  "Before the line" would block the sidewalk of Western.
- South the same holds along Augusta west of about x = -550. East of that come Goose Island (dirt lots), two river channels and housing; from Orleans to Michigan the line cuts the blocks 20 to 30 m south of Oak, so closures stand mid-block.
- Special spots, about: The 606 over Western (-3111, 676); Blue Line with Western station, whose platform crosses the line (-3116, 410); Kennedy (-3144, -870); river (-3164, -1800); Brown Line over Irving Park (-2070, -3820); Metra at Ravenswood (-1994, -3822);
  Clark (-1025, -3834); cemetery (-975 to -650); Drive (420 to 495, -3860); lakefront trail (505, -3861); Kennedy south and Milwaukee, Elston, Halsted, both river channels, L at Wells/Orleans: see `strips S`.
Traffic: links end 125 m outside with junction 65535 (`street/net.ts:148`). Cars vanish at `traffic.ts:444`, shrink over the last 30 m (`:579` `whole`), come in on fast roads through `gates` (`life.ts:123, 175`). `plan` (`traffic.ts:454`) picks the next lane.
Walks reach 30 m outside (`pipeline/build_streets.py:1055`).
South-east corner: downtown's water sheet lies at y = 0.3 for x > 3041, z > 1700 (`landmarks/skyline.ts:93`, rim from `build_skyline.py:407`), 30 cm above the water one floats on, now inside the line. `settle` (`skyline.ts:107`) also sinks the far ground for x > 3400.
- Fix: replace the last four rim points by (2680, 2270), (3478, 2271), (3672, 1906), (3808, 1700) (outline + 130 m) and let `settle` start beyond that rim. "beyond" may be rewriting this file: look at its state first.
- The Shore Arm breakwater is real map data only up to x = 3180, then a drawn prism without collision (`build_skyline.py:385`). Outline: (2707, 2062) (3015, 1976) (3310, 1894) (3369, 1877) (3371, 1886) (3018, 1985) (2709, 2069).
  Light on a round pier at (3500, 1878), radius 9. The outer breakwater starts there and runs to (4200, 2304) and (4950, 2700).
On foot one jumps 1.09 m plus 0.25 m step in the air: up to about 1.3 m can be climbed. A real type III barricade (1.5 m) cannot, so leave a slot at its ends.
Trains: the ending exists (`trains/ride.ts:70, 179, 185`: last stop announced, put out on the platform). I have not looked at it as a player.

## Decided (nothing of this is tested yet)
1. One new file `src/game/edge.ts`, run after movement, for every mover including the airplane: scale the outward part of the step by f(d), add a drift inward, turn view and vehicle by the same angle. No changes to the drive code of single vehicles. Hard stop at d = 100 only as a safety net
   (map data ends at 125 until "beyond" is merged).
2. Ground: free to d = 55. From there outward movement fades to 0 at 90 while the heading turns home along one's own trail: foot 2.4 rad/s, bike 2.2, car 1.3; the bus backs out beeping. Not back after 6 s: short veil, set down on the last trail point inside.
3. Air: f(d) = 1 - smoothstep(-150, 60, d) on the outward part only; drift 6 m/s * smoothstep(-40, 60, d)^2; heading eases to 35 degrees inward of the line, only while flying outward, so hovering near Western stays calm. Streaks, wind loop, one hint. Try with 34, 50, 62 and 75 m/s.
4. Water: current 0.8 m/s just past the buoys, above swimming speed (2.4) at d = 50, boats turned slowly. Buoys every 40 m with rope and lamps, a sign on some; about 9.1 km of line, so only near the player.
5. R outside: `openSpot` at `clampToPlay` when nothing is found. Vehicles may be called and left up to d = 70. The save keeps only positions inside. One dry notice per excursion.
6. Placing by code at start: walk the line in 1 m steps over the overview raster, make openings (kind, width, direction from the street link or a second run farther out, name from `atlas`), fit fences to the real walls when a site is built.
7. Side streets, alleys: closed, cars turn at the last corner. Main streets: traffic goes on between drums, a flagger holds it now and then. Expressway and Drive: always open, drums, arrow board, gantry. For closing: mark tracks that cross the line, then all tracks that lead only into marked ones;
   skip them in `plan`, `look`, `put`, and walks outside the line in `choose`/`stroll`. "street" is rewriting these files: small hooks only.
8. Draw calls: per zone one merged mesh and one mesh of signs from ONE shared atlas texture. Cones, drums and A-frames in shared InstancedMeshes for all zones; they tumble when hit. The amber flasher needs a new code in `propMaterial` (14 is free; phase from position).
9. Gaps: under 2.5 m between houses stay open or get a gate; lawns iron fence or hedge; lots chain-link; dirt painted hoarding; cemetery brick wall. Not everything needs closing, because item 2 catches everybody.
10. Jokes to use: both sidewalks closed, each sign sends you to the other side; completion dates crossed out one after another; slow zone on the L; the flagger asks for a zone sticker; the detour that leads back to itself.

## Order
a. `edge.ts` with the 300-spot test (walker, swimmer, bike, cab, boat, jetpack; also helicopter, L car, bus; all get home, never inside a wall). b. South-east corner, breakwater, light, buoys, river booms with a barge. c. Kit of parts (`sketch.mjs`), then the placing, then about ten zone designs by width and kind.
d. Traffic and walkers. e. Special gates, crew, fences. f. Maps: outside dimmed, quieter line, words for pins and searches outside. g. 20 spots by day and night, phone budget, `docs/building.md`, LOG.

## Traps
- `data/work/outer.npy` in the shared copy is still the old one. Before `write_chunks.py` run `pipeline/extract_lake.py --raster-only` (seconds), or the square islands along the breakwaters come back. `build.sh process` does it by itself, `geometry` and `pack` do not.
- **`.v2/setup` does not install `pyproj`, but `pipeline/common.py:14` imports it, so `pipeline/look.py` fails on every new machine.** Add it to the pip line (I did not touch that file).
- A new machine has only three files in `data/work`, so no pipeline step runs there. All placing has to work in the client from `public/data`.
- `tests/sim/soak.sim.mjs:17` and `tests/browser/walls.cjs:27` count any position outside as a fault: change them to the new limit (d = 100) and say so.
- Teleports wait for all sites in range (`sites.ts`): many zones along Western, so keep each build under 25 ms and r around 260.
- Still to do first: pictures of the edge on land as it is today. My job never got a browser slot. Good views: `me:-3186,-3260,1.57,0 me:-3180,-3770,0,0 me:-1040,-3818,0.5,0 me:640,-3845,0,0 me:2166,2130,3.1,0 me:-3120,-700,1.3,0`.
