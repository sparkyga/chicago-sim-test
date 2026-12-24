# Streets: network, paint, signs, traffic, people on foot

Branch `wt/street`. Pictures: `street-day.jpg`, `street-night.jpg`, `street-snow.jpg`.

## What is there

- One street network (`pipeline/network.py`) from which paint, lights, signs, lamps, parked cars and traffic all come. It now covers the map with its strip of 368 m; traffic ends 125 m past the line.
- Parked cars by rule: none on expressways, ramps, bridges, crosswalks or in junctions. Six car bodies in one draw call per level of detail, with drivers behind the windows.
- Flowing traffic on the Kennedy and the Drive, exits, turn lanes, lights with up to three streets, buses that stop, deliveries, right on red.
- People go in and out of doors, sit on benches, wait for the bus and get on it.
- Street names on corners, exit signs, walls where a street runs along a bank.

## Decisions

- About 7 people on average at Milwaukee Avenue instead of 11. The first version of this work had about five times as many as version 1, and few are wanted.
- Whoever turns left and has waited 35 s is let go. Without that, queues stood for minutes.
- Ground is repaired only at two places (Oak Street, Kennedy at Augusta), because landmarks are fitted to the rest.
- `street`, `sidewalk` (browser), `border`, `benches`, `over-gates`: some limits or counts follow the new streets. The commit messages say which.

## Numbers

- Border: 141 ways out, 96 streets, 10 open, 86 closed, 14 big gates. Racine is the 86th; its bank is gone.
- Audit of the whole map: 52,000 parked cars, none on a ramp, a bridge or in a junction. Data tests 15/15.
- `traffic`, 20 places for 10 minutes each, last code, two seeds: 3 and 4 touches (2 allowed), 20 and 27 hard stops (10 allowed), 1 and 3 cars that stood longer than 110 s (0 allowed). No slide, no jump, no red light, nobody vanished in view. **The suite is red, 6 of 9.** At the start of this work it was 4 of 9 with 13 touches, 65 stops and 38 standing cars.
- Traffic costs 0.15 to 0.9 ms a frame.

## Wrong or approximate (for LOG.md)

- Cars touch now and then: about once in an hour of watching a busy corner. Places seen more than once: North Avenue at LaSalle (1388, 985), Damen at North (-2276, 1096), Ashland at Cortland (-1460, 425).
- A car that joins a lane sometimes brakes harder than a real one could, mostly by one or two m/s from one picture to the next. Seen again and again at the ramps of the Kennedy at Division (-892, 1633) and Augusta (-842, 2195).
- In one long run ten or more cars stood for almost two minutes at LaSalle and North. I could not make it happen again. The likely cause, a person and a car that wait for each other, is repaired; two more long runs were free of it.
- Lane lines are broken and crooked for a few metres where the ramp joins the Kennedy at Division (-880, 1625).
- Two holes beside the road are left past the line: Kennedy (-860, 2275) and Elston (-554, 2308). Nobody gets there.
- The abutment on Irving Park Road below the Drive (430, -3850) reaches into the outer lane.
- Snow piles and mail carts were never begun.
- `street` (headless) and `green` fail now and then and pass when repeated.
- Browser suite `street`: 19 of 20, one aborted download of `data/ways.bin` counts as an error; not looked into. `walls` ran out of time at 9 minutes; no result.

## For others

`tests/tools/moved.py COMMIT` lists what a pipeline run moved. `tests/tools/streets.mjs --max 20` audits the streets.
