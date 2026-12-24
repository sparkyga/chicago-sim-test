# hoops, part 1: the card at the end of a round, for every small game

`src/ui/card.ts` and `card.css`, on branch `claude/v2-hoops`. Baseball, tennis, volleyball and basketball all ask for one; this is meant to be the shared one, so nobody has to write another. Also in `docs/building.md` under "Doing things".

```ts
import { card, judge } from '../../ui/card';
card(g).show({
  title: 'Five crates', big: '17', unit: 'of 30',       // only title and big are needed
  ...judge(g, 'crates', 17),                            // hands the result to g.games and gives { medal, note, good, next, record }
  dots: [[1, 1, 0, 1, 2], …],                           // rows: 0 missed, 1 in, 2 in and worth two, -1 not played
  facts: [['Longest point', '14 strokes']],
  who: 'Noor', says: 'Again?',
});                                                      // second argument: seconds, 8 if left out
card(g).close();                                         // when the next round begins, and in the `cancel` of the act
card(g).on                                               // what it shows, or null (for tests)
```

- It takes no keys. Put `key('Space', 'Space', 'Again')` and `key('KeyE', 'E', 'Leave')` into the `keys` of the act, then phones get buttons for them.
- `judge` replaces the call of `g.games.result(id, value)`; do not call both. The pastime needs `medals` for the medal and for `next` ("Silver at 16 of 30").
- `medal`, `note`, `good`, `next` can also be set by hand, for games whose result is not a number.
- It sits beside the middle on a desktop, above the buttons on an upright phone, between stick and buttons sideways. Looked at in all three.
- Two class names to stay away from in CSS of your own: `long` and `short` hide text on phones.
