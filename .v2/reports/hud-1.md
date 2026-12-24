# hud, part 1: pages, options and map marks that modules can add

Branch `claude/v2-hud` (commit `33d301e`, then tools and a clean merge of the common branch up to `5a36bfc`). Others can build against it now; see the end for what is not checked yet. Same text, shorter, in `docs/building.md` under "Journal, settings and maps".

## Journal: `g.pages.add(...sections)`

```ts
g.pages.add({
  id: 'races', title: 'Races',            // required
  build(d): HTMLElement,                  // required; called each time the section is opened, only for the open one
  count?: () => '3 of 8',                 // behind the name in the list, in the heading, and as a tile with a bar on the overview
  into?: 'finds',                         // a part of another section instead of a name of its own
  order?: 33,                             // place in the list
  when?: () => boolean,                   // left out while false
  now?: () => boolean,                    // the player is busy with this: the journal opens here
  leave?: () => void,                     // the player turns to another section or closes the menu
});
```

- Usual ids and their places: overview 0, quests 10, games 20, races 30, finds 40, places 50, wildlife 60, locals 70, fishing 80, music 90, messages 92. Others get 95.
- `finds` is empty and hidden until something is put `into: 'finds'`. Several modules can do that; each gets its own heading there.
- The heading is made from title and count. Content that begins with its own h2 or h3 keeps it.
- `build` gets a desk `d`: `d.again()` builds the section again (scroll and focus stay), `d.show(x, z, label, placeId?)` opens the map with a card, `d.close()` goes back to the street.
- `g.pages.open(id)` opens the journal there from the world; `g.pages.refresh(id)` builds it again if it is open. Adding the same id again replaces it. A `build` that throws shows one line instead and is logged.
- An act may carry `game: '<id of the game>'`: then J opens the journal at the games.

## Settings: `g.options.add(...)`

Same fields. `build(k)` gets the desk plus rows in the usual style: `k.toggle(key, name, note?)`, `k.pick(key, name, [[value, 'Label'], ...], note?)`, `k.slide(key, name, min, max, step, say, note?)`, `k.line(name, element, note?)`.
`key` is a field of `Settings`; put it into the interface and `DEFAULTS` in `src/core/settings.ts`. Changes are saved, then `g.onSettings` (array of `(s) => void`) runs.
Places: outside 0, sound 10, music 12, controls 20, picture 30, screen 40, maps 42, races 50, others 95, progress 100.

## Maps: `g.marks.push({ id, title, pins?, line? })`

- `pins(): { x, z, name, sub?, what?, icon?: 'flag' | 'dot', color?, medal?: 0..4, act?: [label, fn], look?: [x, z] }[]`. On both maps. A click shows the card with one more button for `act`; the menu closes before it runs. `look` is what one faces after a teleport.
- `line(): { p: [x, z][], color, closed?, dots?: [x, z, color][] } | null`. The first dot is the next gate and drawn bigger.
- Both are asked up to 20 times a second: return lists that are kept.

## Parts for pages: `src/ui/kit.ts`

`rows({ name, text, note, side, done, lead, acts, more }, ...)`, `row`, `part(title, ...)`, `medal(0..4, size)` (4 is a dark one for a maker's time), `meter(0..1)`, `stats([name, value], ...)`, `empty(text)`, `far(metres)`, `share('3 of 10')`. Classes: `.plain`, `.chip`, `.quests`, `.seg`, `.go.small`.

## Quests

New field `hint` and `g.quests.hint(id)`: call it when the player has come close to a secret. Kept as `counts['hint:<id>']`. The journal sorts: under way, not begun (nearest first), secret (??? and hints), done. `g.quests.begun(q)`, `g.quests.hinted(q)`.

## Tested

Every page and block looked at with pretend modules at 1920x1080, 1280x720, 390x844 and 844x390 with a notch, twice, by two sessions. `npx tsc --noEmit` clean, `tests/sim/run.mjs pages` 12 of 12.
In the browser, on the merged state: `ui` 25/25, `start` 15/15, `phone` 47/47, `pad` 9/9, `fit` 23/23, `animals` 12/12, `fishing-gear` 14/14, `tennis` 20/20, `lawn` 12/12.
`desk.show(x, z, label)` with the place and the name of a mark or a quest opens the full card of it, with its own button.
A section whose `build`, `count`, `when` or `now` throws is logged and leaves the others alone. On narrow pages `side` moves below the text by itself.
