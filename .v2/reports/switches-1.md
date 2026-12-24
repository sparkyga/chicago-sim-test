# Switches, part 1: `g.spell` and `g.truth`

```ts
g.spell.cast({ id: 'july', hour: 20.17, weather: 'clear', season: 'summer' }, { seconds: 120, fade: 4 });
g.spell.end('july', 4);   // fades back; does nothing if another spell has replaced it since. Without an id it ends whatever is on
g.spell.on                // id of the one that is on, or null (null already while it fades out)
g.spell.busy              // true while it fades in or out
g.spell.drop()            // away at once
g.truth                   // the conditions without any spell
```

- `hour` is Chicago time as a number (20.17 is ten past eight). `weather` and `season` take the words of the settings. Leave out what should stay as it is. `seconds` counts from the cast, without it the spell stays until it is ended. `fade` (4 by default) is used for coming and for ending by itself.
- A spring, summer or autumn without a `weather` takes the snow away.
- `land: false`: only the sky and what falls from it change. Lying snow, wet, leaves, flowers and lawns stay. For use together with `g.patch`.
- The latest cast wins and fades over from what is on the screen. Nothing is stacked: when it ends, the truth comes back, not the spell before it.
- A teleport (`goTo`), `N`, a change of time, weather or season in the settings, and a race end it at once. So cast after `goTo` has arrived (`then`), not before. `arrive` does not end it.
- Everything that reads `g.stage.conditions` sees the spell, also `dark(g)`, `snowy(g)`, `warm(g)`. Ask `g.truth` for opening hours and for everything that goes into the save. The world's bells, clocks, opening hours, trains and the hour in the fishing log do so already.
- Seconds are those of the world.
- Headless: suites from `boot()` have the spell too. `s.conditions` is the truth there.
