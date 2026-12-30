# Reading house fronts from photos

You look at contact sheets. Each cell is one house: LEFT a street photo turned square to the front wall, RIGHT the same house in a stylized 3D game from the same standpoint. The yellow line says: #number, x,z (the key), address, height, storeys and year after the records, date of the photo.
The camera places have been corrected, so the house you want normally stands in the middle of the photo as in the game picture, but the correction can fail by some metres, above all on photos without the word "moved". Make sure of the right house first: compare the outline with the game's (gap or alley beside it, taller or lower neighbour, gable or flat roof, height from the yellow line: storeys × about 3.2 m) and with the cells before and after, which show the same neighbours (cells follow the house numbers: going up one side of the street). If you cannot tell which house it is, or the photo shows nothing of it (bus, tree, black area), say "see":0.

Write one JSON object a line into the file you are given, one for EVERY house on your sheets, with these keys (leave a key out when you really cannot see it):
 at      "x,z" exactly as in the yellow line
 see     2 clearly seen, 1 partly or not sure, 0 not seen (then nothing else is needed)
 fit     how well the game already shows this house: 3 fits, 2 small things (colour a little off, window type), 1 clearly another house, 0 absurd (wrong storeys, wrong material, wrong roof)
 kind    frame (boards, siding, shingles) | brick | greystone (grey or cream cut stone front of 1890-1920) | store (house of any height with a shop front along the ground floor) | courtyard (big block of flats of the 1920s, with or without a court) | modern (since 1960, plain, metal, glass, plaster) | industrial | bigbox
 fl      storeys, without a basement that is half in the ground, without an attic in a gable
 gable   true if a pitched roof with a gable faces the street, false if the front ends flat
 wall    "#rrggbb": the colour of the front wall in soft daylight, muted, not neon. Photos toward the sun are far too dark: correct for it. Typical: orange red brick #a35a44, red brick #8c4a3a, dark red #6f3a33, brown #6a4f42, tan #a58c68, buff yellow #b39a66, grey limestone #a39e92, cream stone #bdb29b, white boards #d8d5cb, light grey boards #b4b6b2, dark grey boards #5a5f62
 trim    colour of stone or paint round windows and in bands: limestone | grey | cream | brown | white | dark | green | red
 frame   window frames: black | white | green | brown | cream | grey | oxblood | bronze
 win     typical window upstairs beside the door: tall (single sashes) | pair (two side by side) | triple (three side by side) | wide (one wide pane, or wide with two narrow ones) | small | slider | french (glass doors) | steel
 head    over a window: stone (straight stone lintel) | arch (flat brick arch, a little curved) | round (half circle) | brick (plain bricks) | hood (a stone or metal hood that sticks out) | wood (wooden boards round it, for frame houses) | none | full (a stone surround)
 top     edge of the roof of the front, flat roofs: coping (thin line) | metal (a pressed metal cornice that sticks out) | stone (a stone cornice or band) | step (parapet in steps or with raised middle, battlements) | curve (round raised middle) | gable (small gable shaped parapet) | mansard (a sloping tiled strip) | piers
 metal   colour of a metal cornice: black | green | brown | cream
 edge    just under the roof edge: none | band (stone line) | frieze (painted boards with brackets) | corbel (bricks stepping out)
 marks   list out of: belt (stone lines between the floors), quoins (toothed stone corners), garden (windows of a basement flat above the ground), rough (base of rough stone)
 bay     none | slant (three sided bay window, through all or most floors) | square (box shaped bay) | turret (round or many sided corner tower, or a bay with a pointed roof)
 side    where the bay stands, seen from the street: l | m | r | lr (two bays)
 low     true if the bay begins only at the second floor
 door    place of the front door, 0 = left end of the front, 1 = right end
 porch   before the door: none (steps only) | hood (small roof on brackets) | posts (small porch on two posts) | piers (porch on brick or stone piers) | wide (wooden porch along the whole front) | stack (porches or balconies over each other, one at every floor) | awning (cloth) | canopy | slab (thin flat slab)
 steps   how many steps go up to the front door (0 if level)
 shop    true if there are shop windows on the ground floor; sells: tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery (one of these, if you can tell)
 note    ONLY what people would recognize the house by and what the words above cannot say, in plain words with places and sizes: a corner tower with a cone, a round window in the gable, a big bay with arched windows, balconies (where, how many, iron or wood, how wide), a mural, a striking colour of a door, tall arched entrance, sign on the wall (what kind of business, colours, no names of firms), garage door in front, roof terrace, big glass front. Leave it out for ordinary houses.
No persons, no licence plates, no names of companies. Do not guess: a wrong statement costs more than a missing one. Look closely at each picture (open the sheet with Read; if a detail matters, crop it with .venv/bin/python and PIL from the sheet and enlarge it). Write the file as you go, sheet by sheet. Your final answer: number of houses written, how many have fit 0 or 1, and at most eight lines with the most recognizable houses. Nothing else.

## Economy (counts before everything else said above)
Look at each sheet once with Read. Enlarge only what you cannot tell and what matters, several houses in one crop, at most three crops a sheet. If the game already shows the house rightly in its main lines (storeys, material and colour, roof line, bay or none, shop or none), write only at, see, fit (3 or 2) and what is wrong, with no other keys. Full lines only for fit 0 and 1. No scripts of your own except for cropping. Do not check things twice.
