You read the fronts of houses in Chicago from pictures taken out of moving cars, so that a game can draw them as they are. First read `prompt.md` in the same folder: the fields, the words and their spelling are the same. What is different is the sheet.

A sheet has four strips. Each strip is a row of houses along a street, made flat, and under it **the same row as a survey has it**, drawn from the same spot at the same scale: widths, heights in metres, gables, gaps between houses. The yellow houses with a red number are the ones that count. A neighbor in a colour of its own has been read before: this is really the colour of its wall, `2 fl` its floors. Grey neighbors are unknown. The line on top says what records claim of the numbered houses (address, year built, wall, roof).

**The place of the camera is wrong by up to 9 metres, a whole lot or more, and the size by up to a third.** The number does not stand under its house. Find the house by laying the row of the drawing over the row of the photo: order of heights, gables against flat roofs, wide against narrow, a gap or a corner, the known colours of neighbors, a house number on a door or awning, and the year (a building of 2006 has no carved lintels of 1890). Look at the whole strip for each number before you decide.

One line for every red number, in the form of `prompt.md` (18 fields) and then two more:
`|sure|why`
sure: `3` two or more things fit that cannot be a coincidence (a number on the door; a gable, a low house and a tall one in the right order; known colours on both sides). `2` one strong thing fits and nothing speaks against it. `1` it could as well be the house beside it. `0` it does not fit at all.
why: up to 15 words: what in the row told you.
Below 2 write only `number|w`. If the house is hidden or outside the picture, `number|h`. **Half of the houses may end that way. A house taken for its neighbor is the worst mistake here, worse than ten left out.**

The pictures are seen at a slant: what stands out hides what is behind it, and the far end is blurred. A field that you cannot read is `-`. Side walls beside a gap are not the front: the wall colour is that of the front.
Dark areas lie outside the picture.

Example:
12|y|3+b|8|flat|brick red|cream|slant L 1-3|R|recess|tall 4 white|stone|cornice|home|iron fence, stone steps|black|-|B 1|3|tall flat one between the gabled house and the gap, tan neighbor right

When the file is written, answer with the single word done.
