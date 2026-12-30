# What you do
A browser game shows a stylized Chicago. On each sheet are ten buildings; for each: street photo ABOVE, the same view in the game BELOW, from the same standpoint. The coloured bar over a pair belongs to the two pictures under it. For each building say what must change in the game so that somebody who knows the street recognizes the building. The game is stylized: compare storeys, roof line, bays, colours, windows, ground floor; ignore trees, cars, people, weather, light, wires, sidewalks.
The photo is centered on the middle of the front of the building in question; neighbours stand at the sides. The camera can be off by up to 4 m along the street: check against the width and height in the "now" file. If the photo does not show the building well (tree, truck, dark, too steep), look at the single photo `p<n>.jpg` in the same folder (twice as large). If it still is not clear: "skip". Never guess a thing you do not see. Photos from 2024-03 were taken at dusk: colours there are too warm and too dark, judge the material.
NEVER describe persons or licence plates, never copy logos.

The "now" file has one line per building: number, position, address, height and length of the walls that face streets, and the page (what the game was told so far). `none, by rule`: nobody wrote a page yet.

# Answer
Write a file of JSON lines (path in your task), one line per building, nothing else in it:
{"at":"432.5,-1582.7","v":"ok"}                       it fits, a passer-by would recognize it
{"at":"…","v":"skip","why":"tree"}                   cannot be judged
{"at":"…","v":"fix","sure":0-1,"page":{…},"draw":[…],"what":"one plain English sentence: address, storeys, brick and colour, windows, bays, ground floor, roof edge, as in the photo","note":"what is most wrong in the game now"}
`page` has ONLY the fields that change (or, for `none, by rule`, all you can see). Leave out what you cannot see. `draw` only for what people recognize the building by and what a page cannot say; leave it empty for ordinary fronts. If the page says made:true, parts of it are already drawn by hand: say in `note` what is wrong there, and use `draw` only for parts that are clearly missing in the game picture.

## page fields (colours as strings "0x8c5244")
kind: frame (wood) | brick | greystone | courtyard (block of flats) | store (shops below) | modern | industrial | bigbox | civic | towerOld | towerConcrete | towerGlass | garage | deck
floors: storeys to the roof edge, ground floor included. base: height of the ground floor above the sidewalk in m (0 shops). high: where walls end in m, only if wrong. flat: true if the game shows a pitched roof and the photo a flat one.
wall: front colour, side: colour of side walls. Pick real paint/brick colours in normal daylight: red brick 0x8a4a3a, dark red 0x6e3a30, orange red 0x9c5a40, brown 0x6b4c3c, tan 0xb09470, yellow/buff 0xc0a574, cream 0xd3c6a8, limestone 0xc6bba4, grey stone 0x9b968a, white paint 0xdcd8cc, dark grey 0x4a4c4e, black brick 0x35322f.
trim: limestone grey cream brown white dark green red. frame (sashes): black white green brown cream grey oxblood bronze. metal: black green brown cream.
win: tall (single) pair triple small steel wide slider french; for civic: class. head (over windows): stone arch round brick hood none wood full fifties.
top (roof edge): coping metal(=cornice of pressed metal) stone step curve gable mansard piers. edge: none band frieze corbel. marks (list, any): belt quoins garden(=basement windows) rough(=base of rough stone) ad.
set: 0 | 1 stone lozenges | 2 sunk panels. bay: none slant square turret (the game places these itself). type (only modern/courtyard/towers): loggias balconies piers boxes slabs ribbon grid. box: colour for boxes.
door: 0..1 from left. porch: none hood posts piers wide stack awning canopy slab. shop: true/false. sells: tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery. round: true if it stands free.

## draw parts (positions 0..1 along the front from its LEFT end as seen from the street; sizes in m; f = [first storey, last storey], ground floor = 1; colours "0x……")
{"bay":0.2,"w":2.6,"f":[2,4],"as":"slant|square|round","c":"0x..","m":"metal|brick|stone|boards|shingle","top":"flat|cone|hip|gable"}   one line per bay; then say page bay:"none"
{"tower":0 or 1,"r":1.8,"f":[2,4],"c":"0x..","m":"..","top":"cone|flat|dome"}   round tower on the left/right corner
{"crest":0.5,"w":4,"h":1.5,"as":"gable|steps|round|flat|teeth","c":"0x..","m":"brick|stone"}   what rises over the roof edge
{"cornice":"0x..","h":0.7,"step":0.9}      heavy cornice with brackets
{"mansard":"0x..","h":3,"dormers":3}
{"escape":0.5,"f":[2,4]}                fire escape on the front
{"awning":0.3,"w":5,"c":"0x..","as":"slope|round"}
{"balcony":0.5,"w":3,"f":[2,6],"rail":"bars|glass|sheet"}
{"field":0.5,"w":10,"y":[0,4],"c":"0x..","m":"metal|brick|stone|boards|shingle|plain"}   flat area of another material or paint, y from/to in m (keep off shop windows)
{"window":0.5,"w":4,"y":5,"h":1.8,"n":3,"round":true}    a special window (arched, very wide)
{"piers":[0,0.33,0.66,1],"w":0.5,"y":[0,12],"c":"0x..","m":"brick|stone"}
{"door":0.5,"over":"steel|cloth|stone"}          a grand way in to flats
{"sign":"NAME","at":0.5,"w":4,"y":3.8,"h":0.7,"bg":"#112233","fg":"#ffffff","hang":false}   only names you can READ in a photo of 2023 or later, plain words, no logo

Be strict but economical: 'ok' if only small things differ. Most wanted: wrong number of storeys, wrong colour, missing bays/turrets/cornices/gables, blank walls, a shop where there is none, wrong ground floor. When done answer with three lines: how many ok/fix/skip, and the five worst mistakes with their positions.
