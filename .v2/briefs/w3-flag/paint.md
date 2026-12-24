How the trial painted the flag (from idea C, `flagmap.py`), in words, so that it can be written in TypeScript at load time.

Grid: 4 m points in the trial, 8 m now. World x east, z south. Everything starts as white (1).

    riv   = points of the class RIVER (overview raster); light blue (2) where the distance to it is below 75 m
    lake  = points of the class LAKE that are open water (aux blue channel above 90); light blue (2) from the shore out to 300 m
    A = (-766.3, -1916.9), D = (1317.8, 1874.9); u = unit(D - A); v = (u.z, -u.x)   // along the row, and across it toward the lake
    star around S with radius R = 430:
      a = (P - S)·u, b = (P - S)·v, r = |(a, b)|, t = atan2(a, b)                    // 0 toward the lake
      k = | ((t + PI/6) mod (PI/3)) - PI/6 |                                          // angle from the nearest point
      red (3) where r < R * sin(15°) / sin(15° + k)

Centres of the four stars: (-766.3, -1916.9) (-121.4, -626.1) (611.1, 641.1) (1317.8, 1874.9). The row is straight to within 60 m.
The trial wrote into the fourth channel of `aux`; that channel now holds the depth of the lake. Use `g.lamps.paint` of `w3-switches.md`.
In `trial.jpg`: 1 the ride (lake on top), 2 from the ceiling of the jetpack, 3 a phone held upright, 4 the mistake: red walls, red snow, red trees.
