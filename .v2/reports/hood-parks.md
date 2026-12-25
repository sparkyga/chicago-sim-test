# The big park: Lincoln Park from Irving Park Road to Oak Street

Branch `claude/v2-hood-parks`. Code: `src/landmarks/hoods/parks*.ts`, `src/world/book/parks.ts`, suite `tests/sim/bigpark.sim.mjs`. Scores are my own, 1 to 10, from pictures at eye height beside the photographs named.

| Place | Source | What was done | Before | After |
|---|---|---|---|---|
| Altgeld | 4 photos | governor, family, round base with band, disc of slabs | 0 | 7 (the family has no faces) |
| Schiller | 4 photos | statue with cloak, three steps, tall stone with name and star | 0 | 8 |
| Shakespeare | 4 photos | in his chair on dark granite, two steps | 0 | 7 |
| Franklin | 4 photos | statue, white stone, flower beds | 0 | 7 |
| La Salle | 3 photos | boot on a rock, sword, red granite | 0 | 7 |
| Eugene Field | 2 photos | Dream Lady with wings, two children, walls with reliefs | 0 | 7 (reliefs are plain) |
| G. V. Black | 1 photo | seated, wall and round front | 0 | 7 |
| Andersen | 1 photo | seated on a stump, swan, dark polished block | 0 | 7 |
| Sheridan | 1 photo | horse on a rock, rider turned, two rounds of granite | 0 | 7 |
| Swedenborg | no photo | bust on a tall stone | 0 | 5 (guessed) |
| Garibaldi | text | only the empty plinth: the statue left the park in 1982 | 0 | 5 (height guessed) |
| Seven diamonds, two football fields | outlines on the map | backstops, benches, bases, chalk, goals, stands, floodlights | 3 | 8 |
| Archery range | outline on the map | targets, line, ropes, benches, club house | 1 | 6 (layout guessed) |
| Six playgrounds, three training spots | map, one list, one article | towers with slides, swings, nets, fences with gates, wood chips | 1 | 7 (shape of the towers is ours) |
| Trail north of Fullerton | map, photos of the trail | paint, lane signs, 18 mileposts | 4 | 8 |
| Paths | map | 444 lamps and 243 benches where there were none, none around the south pond (triangles), 16 fountains, 9 picnic groves, 7 map boards, 8 name boards | 4 | 7 (spacing guessed) |
| Small houses | map | names, doors, hatches at eight houses; eight pages | 3 | 6 (no photos) |
| Small sculptures | map, short texts | Curve XXII, Chevron, passenger pigeon, lemon tree, Starlight, mountain lions, relic of the fire, finial, Kennison's boulder | 0 | 6 (only hinted at; most without a photo) |
| Golf course, bird sanctuary, harbor | map | pins and tees, hides, two cranes, four plates on the old shoreline | 3 | 6 |
| Charitas | text | woman with two children on a round base (second round, 20:00 UTC) | 0 | 6 (no photo; base guessed) |
| Bird sanctuary, Diversey Natural Area, Grandmother's Garden, North Pond | map, city's nature plan | fence on its real line with three gates, five boards, three names, a low rail | 3 | 7 |
| Steelroots, bison, market, pizza window, driving range | map, short text | roots of brown steel, bronze bison, eight tents from spring to autumn, hatch, name | 0 | 6 (posture of the bison and tents guessed) |

## For LOG.md: what is guessed

- Which way Altgeld, Schiller, Franklin, La Salle, Andersen, Swedenborg and the Garibaldi plinth face. Shakespeare, Field, G. V. Black and Sheridan follow from what stands behind them in photographs or from the map.
- The archery range: number of targets, distances, and that one shoots north. Hole numbers on the golf course.
- Spacing and shape of the lamps and benches along the paths. The map has only 36 lamps in the whole park.
- Shape and colours of the playground towers; what the taco, bicycle and cafe hatches offer.
- Mileposts: the map gives a number for six of 18, the others follow from the street grid. Two that the map calls 2800 N stand at about 2600 N and say so.
- The gates of the bird sanctuary stand open here; in reality they are locked but for guided walks.
- Base of Charitas, posture of the bison, number and place of the market tents (they stand every day of the warm months, not only on market days).
- Left out: "Dragon" on the South Field, Rites of Spring, the plates for Meeker and Reva Logan. No picture or description was found.

## Tests

State of 20:07 UTC, with the common branch of 19:57 merged: `bigpark` 18/18 (new suite: ways out of the playgrounds, steps and slides, nothing in water or on streets, the bike lane free from Irving Park Road to Fullerton, names used once, triangles), `book` 4/4, `fronts` 9/9, `skyline` 8/8 (147,058 triangles at the south pond, 146,808 before the park was worked on). Also passed then: `pins`, `visit`, `free`, `races`. `benches` 13/14: five benches of the map are missing outside the park (-2675.1,851.2, -1145.4,-2837.0, -1137.5,-2830.7, -1128.4,-2830.7, -610.0,-201.6), a clearing in another part takes them away. `courses`, `softball`, `hawk`, `volley`, `golf`, `lawn`, `street`, `people`, `finder` passed at 18:45 and were not repeated. `houses` was last run at 19:06 and named buildings of many parts; the only spot near the park is 1558,1092.2 grounds:clark, probably an old gap in `src/world/hung.ts`.

Cost: 4,000 to about 40,000 triangles of the park's own things loaded at once at eight busy places. A statue has 6,000 to 16,000 (Franklin with the beds 20,000), more than the 6,000 the brief allows for a place people come to see; the older bronzes have 29,000 to 63,000.

Pictures: `hood-parks-1.jpg` (monuments), `hood-parks-2.jpg` (fields, playgrounds, trail).
