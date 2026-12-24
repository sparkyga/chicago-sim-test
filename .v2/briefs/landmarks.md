# Landmarks: against the real thing

Some landmarks were recreated badly in V1, because nobody looked at a photo; colours, ornament and proportions came from memory. Now photos can be looked at (`ref`, see .v2/README.md). You get one group of landmarks. For each of them:

1. **Look at the real one**: at least two or three good photos (whole building, street view, detail), note proportions (count storeys, bays, windows), roof line, materials and their real colours, what makes it recognisable at a glance, signs, surroundings (plaza, steps, fence, trees), night look if it has one. If there are no photos, search for a written description.
2. **Look at ours** from the same spot as the photo (`tests/tools/shot.cjs`, views `look:` and `cam:`), by day, some at night, and as the player arrives. Put both side by side.
3. **Score** 0 to 10: recognisable, proportions, colour, detail compared with the neighbours, no faults (gaps, floating parts, wrong side, z-fighting, blank walls beside a rich front). Write the table to the report first.
4. **Redo** everything below 6 properly, from the measured outline and height upward; **improve** what is at 6 or 7 with the two or three things that matter most; leave the rest alone. Aim: everything at least a clear 7.5, and nothing in your group obviously poorer than the rest. Same style as the good ones: low-poly, clean, flat colours, painted surfaces; not more pixels.
5. Look again from the photo's spot and score again, honestly. Repeat until it holds.

Also add life where it belongs and costs little: lamps that light up, a flag, a menu board, a lit window, steam from a grate, an awning, a bench, a small sign with one true, dry sentence (facts checked). If a place begs to be entered or to have something to do, write it into the report as a proposal; other builders make quests and games.
Rules: outlines and heights are measured, keep them. No logos, plain lettering for names. Do not move doors, paths and spots that quests, `FRONTS`, `spots.ts`, people or tests rely on without adapting them. Budgets as in `docs/building.md`. Files: `src/landmarks/exteriors/*` is shared by several groups: work only on your landmarks, put new big ones into a file of their own, keep changes to `kit.ts` additive.
Suites near you: `exteriors`, `neighbors`, `fit`, `fronts`, `halls`, `glasshouse`, `beachhouse`, `wieners`, `zoo*`, `musicbox`, depending on the group.

Report: the table with score before and after, pictures ours beside the photo is not needed for the lead, but ours before and after are (one sheet).
