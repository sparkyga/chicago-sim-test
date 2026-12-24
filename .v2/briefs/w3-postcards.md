# Builder "postcards": The day the numbers changed

**Owner's wish, in our words:** more fun things to do, spread across the map, like the treasure hunt but easier.

Eight picture postcards from 1909 were never delivered, because overnight every house in the city got another number. Hold a card up where it was taken, and for twenty seconds the street is the street on the card. Start after `.v2/briefs/w3-kit.md`, `.v2/briefs/w3-switches.md` (patch, spell), `houses`, `street`, `green` and all landmark branches: the cards are photographs of the finished game.
Read `.v2/README.md`, `docs/building.md`, those two briefs, `src/world/build/look.ts` (`lookOf(…).year`), `src/landmarks/exteriors/` for the eight places, `src/ui/photo.ts`, `src/render/people.ts`.

**True.** On September 1, 1909, all house numbers outside the Loop were changed to the grid we use today: 800 to a mile, counted from State and Madison. Robey Street became Damen Avenue in 1927, Evanston Avenue became Broadway in 1913. The cards, their writers and the old numbers on them are invented.

## How it goes

1. At eight corners stands a mailbox, and a yellowed corner sticks out of its flap (a small glint, 30 m). "Pull it out."
2. The figure holds a card in one hand; look at it up close: a tinted picture on the front, a line and a crossed-out address on the back. "Return to sender" five times over. E turns it.
3. The place on the picture is in sight. While one holds it up (hold Space or "Hold it up", it stays), the card floats in the lower middle of the view, half transparent when it comes close to fitting. Step and turn until the edges of the houses run on from the card into the street: within 1.5 m, 3° across and 4° up and down. The last bit it pulls itself in.
4. **It fits.** A click like a shutter. The card grows until it is the whole view, brown and still, and then it moves. For 20 seconds it is Wednesday, September 1, 1909, four in the afternoon. One may walk around in it, up to 60 m.
   - Every house younger than 1909 sinks into the ground, and where nothing was there is grass, a fence, laundry. Trees along the curb are saplings. No cars, no signals, no masts; gas lamps, brick street, wires.
   - A streetcar with a trolley pole and an open platform. A delivery wagon whose horse knows the way. Hats on everybody. Somebody on a ladder unscrews an old number and screws on a new one, and somebody next to him says it out loud.
   - Whoever the card was for stands where the picture says, takes it, reads, and has one line. It is still today for you: they look at your clothes for a second and decide not to ask.
5. The color comes back from the edges, the young houses rise with a rumble. The old enamel number stays on the wall beside the door, for good, blue and chipped.

## The eight

| | stand at (x, z), yaw, up | mailbox | picture | the card says; and whoever gets it |
| --- | --- | --- | --- | --- |
| 1 | (-289, 218), -1.50, 0.07 | (-289, 203) | Armitage and Sheffield, the L at the end of the street | "Arrived. They moved the numbers. We did not move." Station agent: "So that is where she lives." |
| 2 | (737, 778), -2.31, 0.16 | (747, 799) | St. Michael | "If one hears the bells one is in Old Town. I heard them in Milwaukee." The ringer: "I pulled too hard once. Once." |
| 3 | (-1121, -2206), 2.80, 0.06 | (-1107, -2204) | the tavern with the globe, Belmont and Southport | "Will be late. The globe is larger than ours." The keeper: "He owes me for the first one, too." |
| 4 | (-2352, -2570), 1.52, 0.05 | (-2351, -2556) | Roscoe Street from Robey Street | "The streetcar stops at the door. It does not stop at night either." The druggist: "She could have walked over and told me." |
| 5 | (-2604, 2016), 1.02, 0.10 | (-2604, 1986) | the Orthodox cathedral | "They sing without an organ. You would have liked it. Nobody clapped." A singer, one low note. |
| 6 | (1404, 152), 0.93, 0.03 | (1421, 154) | Café Brauer across South Pond, one year old | "The boats were all out. Sunday again?" She has waited at the water. "Which Sunday?" |
| 7 | (718, -1198), 2.70, 0.12 | (718, -1181) | the brewer's mansion on Wrightwood | "Madam, two stone ladies hold up your balcony. One looks tired." The cook: "The left one. We bring her soup." |
| 8 | (1762, 1000), -2.07, 0.13 | (1761, 983) | the Archbishop's house | "I counted the chimneys. Nineteen. Nobody believes me." The gardener, who has been counting since June: "Nineteen." |

Six is the most beautiful one. Do it first, and let it be the measure.

## Journal

`{ id: 'postcards', name: 'The day the numbers changed', xp: 200, what: 'Eight picture postcards were never delivered. The numbers changed overnight.', count: '3 of 8' }`, from the first card on; 30 XP each; the page shows the fronts of the found ones and the neighborhoods of the rest. For all eight a mail carrier's cap, and the look "1909" for the camera (K): brown, soft edges, a white rim.
Any season, hour and weather: the spell brings the afternoon in 1909. Every card can be held up again as often as one likes. E lets it sink. Phones: buttons "Hold it up", "Turn", "Put it away"; both hands' controls go on working.
News: ad "TO WHOEVER LIVED HERE: your card is still waiting." head "MAIL ARRIVES. 117 YEARS LATE, POSTAGE PAID." (the real year minus 1909)

## To build

- **The pictures** are made of the game itself: a script (`tests/tools/`) renders each view in its 1909 state, 768 by 512, tinted by hand with four flat colors over brown, dust, a crease; shipped as eight files of at most 60 KB. So picture and world fit to the pixel.
- **1909 in a circle of 120 m.** Which houses are younger: `lookOf(…).year` (55 to 62 % of the houses around the first four places are old, fewer at 7 and 8; the tower behind no. 8 is 124 m high and sinks best). The young ones as a mesh of their own that sinks 0.5 s each, staggered from near to far, dust at the foot, collision off; chunks as they are otherwise. Hand-made landmarks younger than 1909: list them by hand and hide them.
- Summer patch, spell to 16 h in clear weather, a brown grade over the whole picture (one uniform mix in the last pass, or a tint in `LIB`), cars, masts and signs of today off inside the circle.
- One streetcar with rails that lie on the street only then, wagon and horse (the horse from `animals`, if there), twelve people from one wardrobe of 1909, the number man, eight receivers with one move each.
- Sound: hooves, streetcar bell and gong, no traffic hum, a barrel organ far off; a rumble for the houses.

## Traps

- Wherever one walks in these 20 s, one must not end up inside a house that rises: move the player gently to the sidewalk.
- Trains of 1900 already ran on the L: ours keep running, seen from afar in brown.
- No. 6 has a small game of others on the pond; `g.claims`.
- One look at the map from above while a circle is on: it may be seen, that is a gift.

## Prove it

- Headless: all eight held right, wrong, and from 200 random poses (found within the limits, not outside); leave, teleport, menu, vehicle at each second; the player in every spot of the circle when it ends; season, storm, night; old save.
- `exteriors`, `street`, `stream`, `phone` still pass.
- For each place four pictures: card held almost right, fitting, 1909 in the middle, afterwards with the number on the wall; phone both ways. The card and the world as a blink comparison: no edge off by more than 2 pixels.
- No frame over 25 ms while a circle opens; at most 40,000 triangles more.

Order: no. 6 from beginning to end, sinking houses, no. 2, streetcar and people, the others, the camera look. Leave out nos. 7 and 5 first.
