# Third round: six critics

Seventeen builders have written whole blocks in the last hours. You check three parts that you did not build, with the eyes of somebody who lives there today. The owner's complaint was: some of it is old, not there any more, or looks different now. And many houses rest on photos of 2008.

Read `.v2/README.md` ("Looking things up" is strict tonight), `.v2/briefs/night.md` (neighborhoods, limits), and for each of your parts `.v2/reports/night-<part>.md`: it says which streets rest on which photos and what is weak.

1. **Walk.** The main streets and every new block of your parts, in the game, in third person's eye height, both sides, on sheets. A list per part of what looks wrong: whoever lives there would laugh; blank walls and empty panes; doors, stairs, porches that do not meet the ground; fences across a door or a walk; gates that lead nowhere; two things in one place; a row where all look alike; loud colours; shops with last decade's name; holes where a house vanished.
2. **Today.** For main streets, corners, schools, churches, shops: the newest street photo you may use (`street` shows the date), the place's own website, the city's permits and business licences (data.cityofchicago.org, open). What changed since the photo the builder used: paint, front, sign, awning, new storey, gone. A shop whose name today is not certain says what it sells.
3. **Mend** both lists, worst and most seen first. `inside(p, kind, x, y0, y1, z0, z1, seed)` in `src/landmarks/hoods/northcenter-shops.ts` puts shelves, clothes, a cafe, plants, blinds or "to let" behind panes that are dark and empty, two triangles a pane, no draw call: use it on every main street.
4. No new blocks. Files of your parts are yours; faults of the rules go to `fences`, session in the first message.

About ninety minutes, one hand-in to the conductor at the end: merge the common branch, tsc, `book houses fronts free visit`, report `.v2/reports/night-critic-<n>.md` with what you found, what you mended, what is left, and one sheet before and after.
