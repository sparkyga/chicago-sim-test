# Reading street photos of Chicago buildings

You look at sheets. Each sheet has up to six buildings. For each: left the street photo, right our game from the same standpoint with the same lens. Over each pair stands `x,z address name h <height in m by laser> photo <date>`.
The building meant is the one in the MIDDLE of the frame; it should fill most of the width. The camera's place is off by up to 4 m along the street, so the photo may be shifted by up to half a lot against the game: use the widths, roof lines and neighbours in both pictures to be sure which house it is. If the photo clearly shows another house or an empty view, or trees or a truck hide it, say so (`seen`).

For every building write ONE line of JSON (no line breaks inside) into the output file you are told. First judge, then read the photo. Be exact with what you see, never invent; leave a key out when you cannot see it. Never describe people or plates.

Keys:
- `at`: the "x,z" as on the sheet. `no`: address as on the sheet.
- `seen`: "yes" | "part" (say in `note` what is hidden) | "no".
- `fit`: how well the game already shows this very building: 3 = same house, small differences; 2 = right kind, some things wrong; 1 = wrong in things everybody notices (storeys, colour, material, bays, shop or no shop); 0 = another building altogether.
- `diff`: at most 25 words, what differs, most striking first: storeys and roof line, material and colour, bays, door and stairs, windows and heads, ground floor and what is sold.
- `rank`: how much people would recognize this building or corner: 3 landmark, theater, church, corner turret, big hall, famous tavern; 2 distinctive front or corner; 1 ordinary.

If `fit` is 2 or less and `seen` is not "no", also the facts of the FRONT that the photo shows. All places along the front are shares of its width, 0 = left end, 1 = right end; all heights are shares of the wall's height, 0 = sidewalk, 1 = top of the wall (the parapet or the eave, not the ridge):
- `floors`: storeys above ground, without a basement. `roof`: "flat" | "gable" (toward the street) | "side" (ridge along the street) | "hip" | "mansard".
- with a mansard also `slate`: colour of the steep roof, and `dormer`: "gable" | "round" | "flat", the top of its windows. Height 1 is then the eave under the steep roof.
- `mat`: "brick" | "stone" | "boards" (clapboard or siding) | "stucco" | "block" | "terra" (glazed white tile) | "metal" | "glass". `wall`: its colour in plain daylight as "#rrggbb" (not in shadow, not blown out). `side`: colour of the visible side wall, if another. `trim`: colour of stone or painted parts round the windows. `frame`: colour of window frames.
- `rows`: the storeys ABOVE the ground floor from bottom to top (with a home without a shop also the ground floor), each [height of the sills, height of the tops of the windows]. Example of three floors over a shop of two upper floors: [[0.46,0.62],[0.72,0.88]].
- `wins`: the windows of one upper storey that lie in the flat wall, from left to right, each [middle, width]. Windows in a bay are not listed here. A pair or triple under one lintel is one entry with `cols` 2 or 3: [0.5,0.22,2].
- `head`: over the windows: "stone" (a straight lintel) | "arch" (shallow arch) | "round" (half round) | "hood" (moulded cap) | "brick" | "none" | "awning" (small cloth over each, then `cloth` "#rrggbb").
- `bays`: things that stick out, each {"u":[left,right],"y":[foot,top],"shape":"slant"|"square"|"round"|"turret","color":"#rrggbb","roof":"flat"|"cone"|"none"}. A corner turret has `u` at 0 or 1.
- `balconies`: each {"u":[left,right],"y":[heights of the floors],"kind":"iron"|"glass"|"recess"}.
- `belts`: heights of bands of stone or raised brick across the front, not more than three.
- `top`: {"kind":"cornice"|"brackets"|"corbel"|"coping"|"pediment"|"step"|"battlement"|"gable"|"tile","color":"#rrggbb","h":its height as a share}.
- `ground`: what is at the sidewalk: {"kind":"shop"|"home"|"garage"|"blank"|"arcade","top":height of the top of the shop front,"color":"#rrggbb" of the wall or wood there,"mat":as above,"glass":[[left,right],…] the runs of shop windows,"foot":height of the foot of the glass,"doors":[middle,…],"board":"#rrggbb" of the sign band if there is one,"ink":"#rrggbb" of the letters,"say":"THE WORDS OF THE SIGN","sells":"one word","awning":{"u":[left,right],"y":[bottom,top],"color":"#rrggbb","round":true if barrel-shaped}}. Several shops: a list of such objects, each with "u":[left,right].
- `door`: the door of a home: {"u":middle,"w":width,"y":height of its threshold,"color":"#rrggbb","porch":"none"|"hood"|"posts"|"piers"|"awning"|"stone arch","steps":true if stairs lead up}.
- `hang`: signs that stick out from the wall or stand on the roof: each {"u":place,"y":[bottom,top],"say":"…","color":"#rrggbb","ink":"#rrggbb","shape":"blade"|"box"|"round"|"neon"}. Painted walls (murals): {"mural":"where, main colours, in ten words"}.
- `front`: what stands before it: "iron fence", "hedge", "patio with …", "planters", "trees in the walk", "lawn", in five words.
- `side_street`: at a corner: what the wall to the other street looks like, in 15 words.
- `note`: anything else that makes this house itself, at most 20 words.

More rules: for a home without a shop list the ground floor as the first of `rows` too, so that `rows` has one entry for every storey (without the attic of a mansard). If rough or rock-faced stone, say "rough" in `note`. If the photo shows only a part of a long building, say so in `note` and give shares of the WHOLE front as the game picture shows it. If the photo shows another house than the game's frame, `seen` is "no".
Colours: say the colour of the material in even daylight. A brick in the shade or against the sun looks nearly black in a photo; do not write that down.

Work sheet by sheet: open the sheet with Read, write its lines, go on. Do not open other files, do not run anything but the writing of lines. Afterwards check with `python3 -c "import json,sys;[json.loads(l) for l in open(sys.argv[1])]" FILE` that every line is JSON, mend what is not. Your answer to me is only: how many lines by `fit`, and the x,z of rank 3.
