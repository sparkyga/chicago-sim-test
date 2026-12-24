# landmarks-park: handover

Not handed in: a little over half done. Scores are my own judgement against photos, before / now.

| place | before | now | state |
|---|---|---|---|
| couch | 3 | 8 | done. Was a pitched temple; real: flat roof, arched parapet, marble shields, ornate fence |
| lincoln | 5 | 8 | done. Green bronze on a tall block, chair, wings and globes on the bench |
| chess | 4 | 8.5 | done. One tilted leaf of concrete on two flared piers, stepped seats. The invented free-standing king and queen are gone |
| grant | 4 | 8 | done. Arcade storey over one great arch. The arch stays gated: the terrain is solid there and has no holes at run time |
| moody | 5 | 8 | done. All brick, no cream trim; threes of windows, gabled buttresses, sign over the doors |
| history | 4 | 7.5 | done. Whole building drawn, mapped one left out |
| brauer | 5 | 8.5 | done. Rectangular windows, open galleries in the wings, awning, tables |
| zoo houses | 3 | 7.5 | 21 houses and 20 sheds drawn. Weaker: antelope, tundra, hospital, works; big flat roof of African Journey from the air |
| zoo gates | 5 | ? | limestone walls and a branch of iron, `zoo/gates.ts`. Compiles, never looked at |
| lilypool | 2 | 7.5 | pavilion, ledges, council ring, fall, pads. Looked at once; denser pads and the steps into the ring came after that, not looked at |
| conservatory, farm | 8 / 7.5 | same | looked at from outside only, inside not checked |
| honeycomb | 7.5 | same | optional: the real timber is smoother and paler inside |
| southpond | 5 | 5 | NOT STARTED |
| northbeach | 7 | 7 | NOT STARTED, inside not checked |
| oakbeach | 3 | 3 | NOT STARTED |
| trail, footbridges | ? | ? | NOT STARTED, not judged |

## Where
- `src/landmarks/exteriors/`: `lincolnmonuments.ts` (couch, lincoln, chess), `monuments.ts` (grant), `churches.ts` (moody), `parkhouses.ts` (history, brauer), `lilypool.ts`.
- `house.ts`: `own`, `along`, `pane`, `skin`, `balustrade`, `vacate`: any mapped building drawn from its outline. `zoohouses.ts` is a table on top of it, `zoorings.ts` holds outlines from `pipeline/look.py ring`.
- Registered in `exteriors.ts`; each house is a group of its own with r 'chunk'.

## Traps
- `Place` objects share one drawing frame: call `.frame()` before going on with an earlier one. `board` ignores `frame` and takes coordinates of the place.
- `vacate` finds a mapped building by the average of its corners and needs a radius that reaches the chunk holding it (14 for the museum). Upper storeys are separate buildings: list them in `also`.
- Shed heights are the mapped ones, because the `k.hold` barriers of the zoo rely on them.
- `. .v2/setup | tail` runs in a subshell: PATH stays unset, and `serve` is then another program.
- `look.py` needs `pyproj`, which `.v2/setup` does not install; a call takes 3 to 4 s.

## Tests
- Passed after the zoo houses, before the lily pool: headless `zoo` 3/3, `zoo-walls` 17/17, `fronts` 7/7, `pins` 5/5.
- NOT run: the other headless suites, `tests/data.test.mjs`, every browser suite, triangle and frame budgets, phone, night and winter pictures. No new suite written.
- Browser suite `exteriors` touches things that changed: the chess table, Grant's terrace and parapet, the roof of Moody (needs over 24 m at 1440, 919).

## Plan
1. Look at the zoo gates and the lily pool again; check that one gets out of the pond at the new terrace.
2. oakbeach: café w220408416 at (2329, 2019): white and teal pavilion with a deck, white tent roofs, planters, palms in tubs, bike racks.
3. southpond: tall grasses and flowers along the boardwalk and shore; bridge w758462743, (1378.5, 208.6) to (1424.3, 186.9): flat concrete arch, dark railing, "Nature Boardwalk" lettering at its end.
4. Footbridges w1382426473, (1830.5, 530.1) to (1886.4, 506.4), and w33171083 at Fullerton (1448, -667). Trail: asphalt, yellow middle line, white edges.
5. northbeach: photos show white walls with blue trim and round windows, red funnels with a dark band, a red and white awning; ours has a blue hull. Then pier and hook.
6. Night, winter, phone, budgets, all suites, a sheet of before and after, the report `landmarks-park.md`.

Proposals for others: a walk through Grant's arch (needs holes in the terrain); a chess game at the pavilion.

## Photos (Commons, `ref get "cat:…" n`; the site throttles, so take single ones instead of sheets)
Chess Pavilion (Chicago) 1 · Moody Church 1 2 3 5 · Ulysses S. Grant Monument (Lincoln Park) 14 24 26 · Standing Lincoln 12 21 · Couch Tomb (Chicago, Illinois) 2 · Chicago History Museum 20 · Café Brauer 1 3 5 6 · Alfred Caldwell Lily Pool 3 5 10 · Matthew Laflin Memorial Building 1 · Lincoln Park Zoo 1 9 41 44 53 70 73 77 87 88 · Oak Street Beach 1 41 · North Avenue Beach 38 40 · Lakefront Trail (Chicago) 24

Guessed, for `LOG.md`: place of the council ring (1348.6, -556); looks of the zoo houses without a photo (primate, mammal, apes, antelope, foreman, cottage, children, cultural, learning, hospital, boats, journey, all sheds).
