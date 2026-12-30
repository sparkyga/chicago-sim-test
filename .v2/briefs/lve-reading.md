# Reading a street off its photos

For helpers. You get sheets made by `.v2/bin/lve-pairs.py`: every building as a pair, LEFT the street photo, RIGHT the same building in the game, from the same spot with the same lens. The yellow line says `#n`, address, place, date. `list.txt` beside the sheets has the page the game uses now (`n | x,z | address | height by laser, storeys, year | page`). Look at every sheet with your own eyes (Read) and write what the PHOTO shows, one JSON object a line, into the file you were given. Change nothing else, start no program, look nothing up on the web.

The building meant is the one in the middle of the photo, at the same place as the one in the middle of the game picture. The camera can be off by up to four metres along the street: compare widths, heights and neighbours. If the photo clearly shows a different building (a new one, an empty lot, a building site) say `"seen":"other"` and describe it in `note`. If a tree, truck or the sun hides it: `"seen":"hidden"`, and give only what you are sure of. Never guess; leave a field out when you do not see it. Do not describe people or number plates.

## Fields

- `n` the number, always. `seen`: "ok", "hidden", "other".
- `fits`: true when the game already shows what the photo shows, as far as the fields below can say it. Then nothing else is needed.
- `floors`: storeys to the edge of the roof, counted in the photo, the ground floor or shop included, a cellar half under ground not.
- `roof`: "flat", "gable" (the pointed end looks at the street), "side" (the slope looks at the street), "mansard", "hip".
- `kind`: "frame" (clapboard, shingles, siding of any stuff), "brick", "greystone" (front of grey limestone), "store" (shops below, flats above, or shops only), "modern" (flats or houses since about 1980), "courtyard", "industrial", "bigbox", "garage", "civic", "church", "towerOld", "towerConcrete", "towerGlass".
- `wall`: the colour of the front as paint in even noon light, hex. MIND THE SUN: many photos are taken in a low orange sun or in shade. Name the brick first, then take the nearest of these and shift it a little: red brick 0x8c4636, dark red 0x74402f, wine 0x6b3a35, brown red 0x7d5448, rose 0xa8705c, orange 0xa96845, brown 0x87604c, dark brown 0x5f473d, tan 0xb08c62, buff 0xb79a72, yellow 0xae9261, blond 0xc4ac7c, cream 0xcfc3a4, grey limestone 0xb3ab98, painted white 0xdedbd2, painted grey 0x9a9a96, dark grey 0x55585a, black 0x34363a, blue siding 0x7d93a6, green siding 0x7f8f78.
- `side`: colour of the side walls if they are seen and differ (often common brick, 0x9b8676).
- `trim`: stone or paint around windows and in bands: "limestone", "grey", "cream", "brown", "white", "dark", "green", "red". `frame`: window frames: "black", "white", "green", "brown", "cream", "grey", "oxblood", "bronze".
- `win`: "tall" single sashes, "pair" two side by side, "triple" three together, "small", "steel" factory sash with many panes, "wide" one big pane or picture window, "slider", "french" glass doors or glass from the floor up, "class" a schoolroom's row.
- `head` over the windows: "stone" lintel, "arch" flat arch, "round" arch, "brick" arch of brick, "hood", "none" plain, "wood" boards round it.
- `top` edge of the roof: "coping" plain, "metal" cornice of pressed metal (then `metal`: "black", "green", "brown", "cream"), "stone" cornice, "step" stepped parapet, "curve" curved parapet, "gable" small gable on the parapet, "mansard", "piers" posts that rise over the edge. `edge` right under it: "none", "band", "frieze", "corbel" (brackets or bricks in teeth).
- `marks`: list of "belt" (bands of stone between the floors), "quoins" (corner stones), "garden" (windows of a cellar flat), "rough" (rough stone at the foot).
- `bay`: "none", "slant" (three sided), "square", "turret" (round or many sided at the corner). `bays`: how many, and where, e.g. "1 left".
- `type` only for kind "modern": "loggias" (open balconies INSIDE the wall, one over the other), "balconies" (stand out before the wall), "piers", "boxes", "slabs", "ribbon", "grid". `box`: colour of boxes that differ.
- `door`: where the front door of the house is, 0 at the left end of the front as you see it, 1 at the right. `porch`: "none", "hood" (small roof), "posts" (porch of wood), "piers" (brick or stone pillars), "wide" (over the whole front), "stack" (porches over each other), "awning", "canopy", "slab". `steps`: about how many steps lead to the door.
- `shop`: true if there are shops on the ground floor. `sells` what the first one sells: tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery.
- `front`: how the shop floor looks, a few words: colour, how many windows, awnings and their colour.
- `draw`: 0 to 3, how much somebody would recognize the place by things the fields cannot say: 3 a turret, a mural, a grand front, a whole row of arches; 2 deep balconies behind arches, a remarkable corner; 1 small things; 0 none.
- `note`: what the fields cannot say, short and exact (counts, places, colours). Always for `draw` 2 and 3: enough that somebody could draw it from your words: storey by storey, left to right.
- `why`: in five words the worst thing about the picture in the game: "one floor too few", "white frame house stands as brick".

Example: {"n":9,"seen":"ok","floors":2,"roof":"gable","kind":"store","wall":"0x9c4a42","trim":"red","frame":"white","win":"tall","head":"none","top":"metal","metal":"brown","edge":"none","marks":[],"bay":"slant","bays":"1 right","shop":true,"sells":"restaurant","front":"dark brown brick, one broad window, strings of lamps","draw":1,"note":"red painted siding over a dark brick shop, an ochre gable set back over the cornice","why":"red frame house stands as tan brick"}
