# W2: fishing

For one builder, after the new body and walking engine are in. Read `.v2/README.md`, `docs/building.md`, `src/landmarks/fishing.ts`, `fishing/*`, `tests/browser/fishing-odds.cjs`. Copy `w2-lawn/` and `w2-courts/` (beside this file) to `.v2/briefs/` in your workspace. In `w2-lawn/`:

- `places.ts` (`WATER`, `DARES`), `places.jpg`: where, how high, what to build, Casimir's list
- `poses.ts`, `strips-rod.jpg`, `strips-ice-gestures.jpg`: every move as key poses, t = 0 is the moment that counts
- `lure.mts`, `ice.mts`: the rules of the two new ways to fish, ready to be moved over; `lure-bots.mts`, `ice-bots.mts`, `derby.mts`: made-up players with them, started by `run.mjs`

## V1: 7 of 10

**Stays:** nearly everything. One button. 28 kinds with their seasons, hours and waters, nine ways to fight, a shadow that is one certain fish, seven rods, the log, the catch held up in the light, boots, Casimir, the golden one and its odds.
**Weak:** an average player waits 52 to 59 % of the time and fights 16 to 20 %. Most bites are gobies, above two pounds come 4 to 12 fish an hour. Every rod is played alike. Nothing to aim at: no round, no record. The bobber is six pixels, the tension arc lies on the figure, in first person an arm cuts through the picture. One is offered to fish up to 7.4 m from the water and stands on the road. In winter the harbor is open water.

## Repair first

1. `BACK` in `water.ts` from 7 to 2.2, never from a street. Checked at 14 waters: 92 to 100 % of the shore stays fishable, one stands closer. Taking the rod, the feet walk up to 0.7 m from the edge, or to the rail.
2. Bobber twice the size, soft ring around it, tip glows at night. While one waits the lens goes from 45 to 32° in two seconds, between rod tip and bobber.
3. Tension and words move below the figure, into the lower third; on phones above the big button, with minimap and round buttons gone (`act.game`), unlock messages held back (`progress.quiet`).
4. First person: arms of the new body, the rod from the lower right, never across the middle.
5. Within 3 m of a pile "Skip a stone" comes first.

## Three ways to fish

C opens the tackle box, a short list: rods, and bobber or lure. It remembers the last choice. The cane knows only the bobber.

| | cast, reel, strike | lean | tackle | leave, view |
|---|---|---|---|---|
| keyboard | Space | A D | C | E, V |
| phone | big button | stick | Tackle | Pack up, View |
| controller | A | left stick | B | X, Y |

**Bobber.** The calm way, all numbers as now. After 15 s without a bite one sits down on the tackle box; a bite brings one up in 0.4 s.

**Lure** (`lure.mts`). Hold: line comes in and the lure rises. Let go: it sinks. On one cast in six, in half of those past a ring, weeds or a post, somebody follows: a shadow behind the lure, and **how close it swims is what it thinks**, 3.1 m to 0.35. Salmon, trout and drum want it steady; bass, lake trout and burbot stop and go; pike, muskie and walleye short jerks. Wrong, and they fall back and turn away. When the shadow shoots forward and the rod knocks, hold within 0.7 s. Every follower weighs a pound or more, no carp, catfish or turtles.
Still there 2.6 m from your feet? "Once around": A, D, A, D within 2.4 s (stick in a circle), and 45 % take it after all.
One hooked every 81, 45, 30 s for newcomer, average, good player; whoever only reels, 136 s.

**Ice** (`ice.mts`). See below. One sits on a bucket over a hole. The jig sinks by itself, a tap lifts it 0.34 m, holding winds up. A round sounder at the lower right: ice on top, bottom a thick red band, the jig a thin green line, fish orange bands, wide for big ones, redder the keener. Calm taps beside a fish (0.5 to 1.3 s apart) please it, hasty ones chase it off. It swims up to the jig, the rod tip nods, press within a second. A bite every 22, 20, 12 s; hammering the button brings none. Who bites comes from `table()` (harbor, ice rod): perch and shad, burbot at night, now and then a trout or pike that takes ten metres of line. Then the fight as now, straight down.

## The ice

`ice.ts`, first of all, the stones builder needs it too: `sheet(ring, y)`, a floor 18 cm over the water, gray-blue with swept snow and cracks. Boats bump into it, a swimmer climbs onto it from any side, and whoever is under it when it appears stands on top. When it goes away (season, setting) people on it are put on the nearest shore. December 15 to March 5, or while winter is chosen in the settings.
Two sheets: Diversey Harbor beside Casimir (`WATER.ice`, clear of docks and race courses) and North Pond (`PONDS[0]`, half a metre inside the shore).
In the harbor three open holes, a red shelter with a lantern ("Occupied."). Elsewhere on the sheet "Drill a hole": hold 3.5 s (`auger`), your last three stay open. Camera from the front quarter, 2.6 m away, the hole in the lower third, harbor lights behind. Casimir stays on the wall: "The ice is fine. I am not."

## Derby

A board at five waters (`WATER.boards`): "Four minutes, five fish." The five longest count, in inches. Only here waits are halved, and half of the bites under 0.6 lb give way to something bigger. The catch is held for 1.2 s along a ruler; a fish on the line at the end still counts. All three ways allowed.
Record `derby`, "92 inches", one for the whole city, boards as `spots`; medals 40, 75, 105, top 125 (careless 27 to 46, average 62 to 92, good 81 to 118, over eight waters and seasons). It ends with `src/ui/card.ts` (shared, build it if nobody has): five fish drawn to scale below each other, medal, what is missing to the next. Space again, E leave. Medals pay once, 30, 50, 80 XP.

## Casimir's list

Ten dares, any order, a page in the log (`DARES`): five pounds on the cane, a walleye while decent people sleep, a lake trout where the bell is. He strikes one out when you come by and has a word about it. All ten: his second thermos. It stands beside you wherever you fish and steams in the cold.
New for it: after landing hold C and put the fish back by hand, on one knee (`letgo`). It waits a moment, then it is gone.

## Bodies (`poses.ts`)

- `cast`: rod back while holding, forward from -0.22, line leaves at 0, weight on the front foot, tip follows the lure down.
- `strike` 0.3 s, sits back into it. `pump`, 2.4 s, for heavy fish: up without reeling, down with it; small ones only turn the hand. On a run the arms go out and the rod bows to the water, at a jump both hands drop.
- `kneel`, `lift`, `letgo`; `jig`, `auger`; `yes`, or `no` for the one that got away.
- Feet follow a fish that runs sideways, along the edge, never over it. In the boat one stands wide.

## Places

| | x, z | of its own |
|---|---|---|
| Diversey Harbor, ice | 1312, -1072 | see above |
| the hook, end of the North Avenue pier | 2441, 578 | open lake on one side, calm water and the skyline on the other: salmon in spring and fall |
| Wild Mile | -150, 1484 | on the floats, a hand above the canal. Walleye, catfish, boats that wave |
| South Pond | 1553, 318 | bass under the boardwalk; a duck may take the bait, and you apologize |
| the reef | 3000, -600 | buoy with bell and light, 1.3 km out, by boat only. Lake trout and burbot, `sign` 1 within 25 m; the wind drifts you off it |
| lake wall, smelt | 1578, -1100 | see below |

**Smelt**, last: April, 7 pm to 1 am. A square net on a pole, a lantern. Silver goes by every 6 to 14 s; hold for 1.1 s to lift, and 10 to 60 come up if they were over it. A bucket counts the night. The first one ever: "Bite its head off. Tradition." (Yes / No, thank you.) Three quiet people on folding chairs, a radio, no fire. 30 XP once a year.

## Sound

Reel by speed, drag that whines on a run, line that hums near its limit. Bell of the buoy. Ice: footsteps, the auger, far booms every 20 to 60 s. Nothing cheers.

## Prove it

- `fishing-odds.cjs`: its checks for the bobber stay green. New players for lure and ice within 20 % of the numbers above, derby medians within 10 %, mashing never pays. An average player makes 600 to 900 XP an hour in every way (now 687); turn `LURE.comes` if not.
- Headless: 300 points along all shores, offered within 2.2 m, and nobody walks into the water. E, teleport, bike, menu, phone call at every stage. Ice: swim below it, ram it with a boat, teleport onto it in July, change the season while on it.
- An old save keeps log, rods, casts and the golden fish.
- Pictures first at 6 pm in December, on the ice and on the wall, then sunrise in spring; both views; phone upright and sideways; controller. Strips of every move, V1 beside it.
- Harbor and ice together at most 12 draw calls and 25,000 triangles more.

Order: ice sheet, repairs, bodies, lure, ice, derby, list, places, smelt. Leave out from the end rather than finish everything halfway.
