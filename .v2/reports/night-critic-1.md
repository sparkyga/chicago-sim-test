# Critic 1: North Center, Lake View West, Southport, Lake View East

Walked in the game, both sides, about 850 pictures: Lincoln, Southport, Belmont, Clark, Halsted, Ashland, Irving Park, Damen, Western, Roscoe, and Aldine and Newport for the side streets. Before and after, same camera: `night-critic-1.jpg`.

## Source for today

- The city's active business licences (data.cityofchicago.org, `uupf-x98q`; the history is in `r5kz-chrr`), matched to the houses on the map. They give the trade at nearly every number of a main street, but not how a front looks.
- There is no street camera for these parts: the open one has no drive west of Halsted and Clark, only two pictures of 2017 on Irving Park Road. Paint and fronts still rest on the photos the builders used, many of 2008.

## Found and mended

| What was wrong | Where | Now |
|---|---|---|
| Plain houses where the city licenses a shop at street level | 81 houses, most on Belmont, Lincoln, Ashland and Irving Park | shop fronts that say what is sold, by licence |
| Dark, empty panes under hand-made signs | Southport from School to Grace, Halsted 3300 block, Clark 3230 to 3260, 3217 and 2941, Belmont 806 to 1138, Racine 3202, the grocery at Ashland, the burrito house on Lincoln | shelves, clothes, a cafe, pictures, blinds or "for rent" behind them |
| Names and trades that are gone | see the list below | changed or taken off |
| Loud orange and yellow brick | the fronts of 423 houses in the pages, 238 of them in Southport, 181 in Lake View East | less saturated, a little darker, same hue |
| A theatre drawn as a wide yellow wooden house | Theater Wit, 1229 W Belmont | brick, canopy, name, posters |
| Bare white wall along Belmont | the grocery at Ashland | planted patches, as the news of 2017 describes them |
| Galleries called "SINCE 1904" | everywhere, a fault of the rules | reported, mended by "fences" |

## No longer so

| Address | Was in the game | By licence |
|---|---|---|
| 3340 N Halsted | Town Hall Pub | none since 2023: no name now |
| 3747 N Southport | Grassroots | that name ended in 2019, the next tenant in 2024: for rent |
| 3651 N Southport | toys | ended in 2021: for rent |
| 3700 N Southport | sushi | no restaurant there, a nail salon at 3704 |
| 3758 N Southport | pizza | dry cleaner |
| 3737 and 3711 N Southport | pasta, shoes | candy, hair |
| Row south of the Music Box | desserts, books, barber | video, desserts, boutique |
| 929 W Belmont | no name | record shop since 2019 |
| 907 and 935 W Belmont | steaks, gallery | halal food, used clothes |
| 1017 and 2009 W Belmont | a plain house each | tattoo shops, with a board of their own |
| 3242 N Clark | sushi | a lounge since May 2026 |

Checked and still right, by licence: Four Moon, Village Tap, Beat Kitchen, Diner Grill, Paulina Market, Burrito House, Lincoln Tap Room, Liberty Lounge, Roscoe Village Pub, Le Sud, Timber Lanes, Tola, Coalfire, Bodega Sur, the Target on Ashland. Blue Bayou's licences ran out on 15 November 2026; its name stays until it is known whether they are renewed.

## Left, and weak

- A licence is matched to the nearest house. In a row of narrow houses it can be one door off.
- "For rent" follows from a missing licence, not from a sign somebody saw.
- Theater Wit: only the address, the three stages and the name are known. Brick, canopy and posters are guesses. No free photo.
- Which walls of the grocery are planted is a guess.
- The softer bricks are a judgement of the eye over the whole list, not house by house against a photo.
- A house with several shops says the right trade over the first one only, the others draw lots. A long house with a single tenant, such as the restaurant at 3450 N Lincoln, gets a row of shops and so three that are made up.
- 901 W Belmont keeps the signs "sandwiches" and "tattoo"; no licence there is active, what stands there now was not found out.
- Not walked: Diversey, Wellington, Addison, Racine, Sheffield, and most side streets. Houses torn down since 2022 are with "survey".

## Tests

On the state handed in: tsc clean, `book` 5/5, `fronts` 9/9, data 16/16.
Before the last small changes (three signs, goods in two windows, nothing solid): `free` 12/12, `visit` 12/12.
`houses` 3/4: the list of buildings with something made by hand lacks `edge:86` at 349,-3863. That is not from this work: it failed there before too, and the report of Lake View East names it.
Not run: browser suites and the full set.

Cost against the common branch at c6f87ee7, five spots: at most 1.2 % more triangles and 9 more draw calls (Southport at Cornelia), the other four within 2 draw calls.

## For LOG.md

- 81 houses in North Center and Lake View have a shop front because the city licenses a shop there, December 2026. How these fronts look is up to the rules.
- Theater Wit's front is a guess, and so is the place of the planted walls at Ashland and Belmont.
- Bricks in the pages of Southport and Lake View East were softened together, by a rule, not one by one.
