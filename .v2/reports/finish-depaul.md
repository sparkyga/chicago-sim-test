# DePaul and Lincoln Park east, finishing round

Branch `claude/v2-finish-depaul`. Main streets after street photos, house by house, then the ordinary houses with the chain of `photo-factory`.

## How the main streets were done

`same.py` puts the street photo of a building beside the game from the very same standpoint with the same lens. Helpers read 650 fronts on Halsted, Lincoln, Clark, Armitage, Webster, Diversey, Sheffield, Lincoln Park West, Fullerton and Racine from such sheets and wrote down facts in shares of the front: storeys, windows, bays, cornice, doors, shops, signs (`facts.fronts.md` is what they were told). `facts.fronts.py` lays these facts on the wall of the survey and writes `depaul-fronts.data.ts`; `depaul-fronts.ts` draws them all with the same few parts. So a front with three narrow windows and a pink cloth over the shop is a line of numbers, not a drawing of its own. `facts.sh` runs it all again; what was decided by hand stands in `.v2/new/fronts-fix.json` (left out, drawn although long), `fronts-more.json` (pages of the houses in `depaul-fronts.more.ts` and `lincolneast-photo.ts`).

Names: what the city's licences of December 2026 say hangs on the new fronts; where a photo shows a shop without a licence today, the board says what was sold there.
