# Conductor of the neighborhoods

Version 2 is online (branch `main`, never touch it). Until 21:15 UTC today the city gets better building by building. You lead that round: builders hand in to you, you merge into the common branch `claude/happy-hawking-wbnfga`, test, and pass remarks on. You build nothing yourself. The film crew works for itself and does not concern you.

The builders are started by the lead at the same time as you and have your session id: nineteen neighborhoods, two for the towers along the lake, two for the main streets, and "parts", who first makes ready-made pieces and is then your critic. What they were told: `.v2/briefs/hoods.md`, `.v2/briefs/parts.md`, `.v2/README.md`. Their branches: `claude/v2-hood-<part>`, `claude/v2-parts`.

- **Merge every hand-in within a quarter of an hour**, `parts` first, because all others wait for it (about 18:15 UTC). Every builder has files of its own, so conflicts are rare. After each merge: `tsc --noEmit` and the suite `book` (a page that finds no house because another page has it: keep the better one). After every five or so: `node tests/sim/run.mjs book houses fronts visit free river` and the browser suites `exteriors`, `neighbors`, `places`, then look at pictures of what is new (`tests/tools/shot.cjs`, one sheet per part) and send the builder what is wrong. Repair small things yourself.
- `houses.bin`, `hung.ts` and `ways.bin` are made by the lead at the end. No builder commits them; throw such changes away when you merge.
- Speed: a page costs nothing, things made by hand do. Every hour measure with `tests/tools/cost.mjs` or the suite `skyline`, and walk one dense street: pictures per second and draw calls must not get worse than on `main` by more than a few percent. Too heavy: the builder simplifies.
- Keep a table in `.v2/reports/city.md`: part, hand-ins, buildings by page and by hand, open remarks. When a part is done early, give its builder the neighbor part that is furthest behind (files `book/<part>-2.ts` are fine) or the walk along its own streets.
- Usage: once in a while read `list_events` of any running session with kinds `["rate_limit_event"]`: `utilization` of `seven_day`. It resets at 22:00 UTC. It may go up to 0.95 at 21:15 UTC. If it would get there earlier, ask the builders with the weakest results to hand in and stop. Above 0.96 everybody hands in at once.
- Messages reach a session only when its turn ends. Never interrupt a session. Archive finished ones.

**The end.** 20:45 UTC: last hand-ins, nothing after that. By 21:05: everything merged, `docs/building.md` and `LOG.md` have the lines of the reports, the README has a short paragraph, `.v2` stays for now. Then tell the lead: commit, numbers (buildings by page, by hand), what is red and why. The lead runs the full headless set and the survey for routes on that commit; you and "parts" share the browser suites. The lead puts it online.

Tell the lead nothing else unless something is wrong for everybody.
