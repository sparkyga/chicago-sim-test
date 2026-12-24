"""The clock of the film of three minutes: which bar, beat and hit is when. The music is written on it and the pictures are cut on it.

120 beats a minute all the way: a beat is half a second and 15 pictures, a bar two seconds and 60 pictures, and bar n begins at second 2n.
The music may feel half as fast, or in threes, but these times stay.

    .venv/bin/python trailer/tempo.py      writes trailer/tempo.json (for programs) and trailer/tempo.md (to read)

How strong a hit is: 3 the whole band, everybody hears it. 2 a clear accent. 1 a single note, a small thing lands here.
0 the music makes room: silence, or almost.
"""
import json
from pathlib import Path

FPS, BEAT, BAR, END = 30, 0.5, 2.0, 184.0

# Name, first second, how it feels, and where a cut sits well: every so many seconds. The times are those of the plan (cut.json).
CHAPTERS = [
    ("Dawn", 0, "almost nothing, the first note late, then slow and wide", 3),
    ("First steps", 14, "light, plucked, a pulse once one walks", 1.5),
    ("The way", 32, "ticking and curious, then the first full bar on arrival", 2),
    ("Wheels, wings, water", 48, "the groove; from 69 no drums, only air", 1.5),
    ("People", 72, "small and warm, call and answer", 1.5),
    ("Games", 86, "a held breath, then the groove from 88, handed from one instrument to the next at every cut", 1.5),
    ("Races", 118, "driving, darker, sixteenths", 2),
    ("Quests", 134, "a cinema organ, silence, and from 142.5 a small waltz: bars of 1.5 s", 1.5),
    ("It is Chicago out there", 154, "a chord and one layer more with every season", 2),
    ("Yours", 166, "a chord a beat, a frozen world, a song; the bar lines move by one beat, to 170.5 and every 2 s after it", 2),
    ("Night", 176, "the widest place, then one long chord", 2.5),
    ("After the end", 182, "silence for the joke, and one dry note", 2),
]

HITS = [
    (0.0, 0, "only the lake"),
    (5.0, 1, "every street: the tune begins, slowly"),
    (8.0, 1, "every house"),
    (11.0, 2, "strings open: up, all the roofs in the sun, and the number"),
    (14.0, 1, "plucked line alone: feet in the sand"),
    (17.0, 1, "a pulse begins: walking"),
    (18.5, 2, "from the eyes to over the shoulder"),
    (20.0, 2, "running, twice as fast"),
    (22.0, 2, "off the ground"),
    (23.5, 1, "up the chair: a note higher on every beat, 23.5, 24, 24.5, 25"),
    (25.5, 0, "held breath: the leap"),
    (26.6, 2, "under water: the music goes dull"),
    (29.0, 2, "head above water: it is clear again"),
    (30.5, 1, "sitting down"),
    (32.0, 1, "the small map; a clock ticks"),
    (35.0, 2, "the pin drops: one bell, nothing beside it"),
    (36.5, 2, "the blue line runs: sixteenths until 38"),
    (38.0, 1, "walking, with a drum"),
    (40.5, 1, "the name of the neighborhood"),
    (42.5, 2, "click on Teleport; then everything is sucked backwards"),
    (44.0, 3, "Wrigley Field: the whole band for the first time"),
    (46.0, 2, "a place is counted"),
    (48.0, 3, "the garage; a card on every half beat"),
    (50.0, 2, "bicycle"), (51.5, 2, "scooter"), (53.0, 2, "moped"), (54.5, 2, "cab"),
    (56.0, 2, "the bar of points fills: a run that climbs"),
    (58.0, 3, "the lock opens"),
    (59.0, 2, "the L"), (61.0, 2, "inside it"),
    (63.0, 2, "hovercraft"), (64.0, 2, "boat"), (65.0, 2, "jet ski"),
    (66.0, 1, "the swan boat: the band stops, a clarinet has all the time in the world"),
    (67.0, 3, "helicopter"), (68.0, 2, "the flying car of the L"),
    (69.0, 3, "straight up: drums stop, everything lifts off"),
    (72.0, 1, "somebody to talk to"), (75.0, 1, "a question"), (77.0, 1, "the wheel of gestures"),
    (78.5, 1, "wave"), (79.0, 1, "and back"),
    (80.5, 2, "pigeons: a run upwards"), (81.5, 1, "a lion, low; at 82.2 it roars and the music makes room"), (83.0, 1, "a giraffe"), (84.5, 1, "flamingos"),
    (86.0, 0, "the pitch: nothing but a heart"),
    (88.0, 3, "THE BAT"),
    (90.0, 2, "over the wall"), (93.0, 2, "into the glove"),
    (94.0, 2, "strike zone"), (95.5, 2, "softball"), (97.0, 2, "basketball"), (98.5, 2, "tennis"), (100.0, 2, "volleyball"), (101.5, 2, "bags"), (103.0, 2, "stones"),
    (104.5, 1, "fishing: half as fast, room"), (106.5, 1, "through the ice"),
    (108.5, 1, "a putt: a roll that grows until it drops"),
    (110.0, 3, "pinball, and everybody is back"), (111.5, 2, "rope"), (113.0, 2, "rush hour"), (114.5, 2, "newspapers"),
    (116.0, 3, "the best result"), (117.0, 2, "its medal"),
    (118.0, 2, "first light"), (118.5, 2, "second light"), (119.0, 2, "third light"), (119.5, 3, "GO"),
    (120.0, 2, "beside one's own ghost"), (122.5, 2, "under the bridge: no drums"), (124.5, 3, "waves"),
    (126.0, 1, "two swans: the same clarinet"),
    (127.0, 3, "seaplane"), (127.4, 1, "a ring"), (129.9, 1, "and the next"), (130.0, 2, "around the pylon"), (132.0, 2, "the clock stops"), (132.9, 2, "the medal lands"),
    (134.0, 1, "a cinema organ in the street"),
    (138.0, 0, "the lights go out: silence, until 140.5"),
    (140.5, 1, "the projector is the only drum"),
    (142.5, 1, "waltz; bars at 142.5, 144, 145.5, 147"), (144.0, 1, "one dryer"), (145.5, 1, "a gap"), (147.0, 1, "a box of newspapers"),
    (149.5, 1, "the journal: a note and a page on every beat"),
    (152.5, 1, "???"), (153.0, 1, "???"), (153.5, 1, "???: the tune begins and stops before its fall"),
    (154.0, 1, "summer"), (156.0, 1, "rain"), (158.0, 1, "autumn"), (160.0, 1, "snow"), (162.0, 2, "night, and a drum"), (164.0, 2, "now: everything climbs"),
    (166.0, 3, "clothes: a chord a beat, each one higher"), (166.5, 2, ""), (167.0, 2, ""), (167.5, 2, ""), (168.0, 2, ""),
    (168.5, 2, "photo mode: the world stands still in one chord"),
    (170.5, 3, "a song starts, and it is the tune"),
    (172.0, 1, "the band goes home one by one, on every half beat"),
    (173.5, 1, "the phone: a very small loudspeaker"),
    (176.0, 3, "as wide as it ever gets: the last train"),
    (178.5, 3, "last chord: the title"),
    (182.0, 0, "silence"),
    (183.62, 1, "one dry note, right after the fish is in the water again (183.55)"),
]


def stamp(s):
    return f"{int(s // 60)}:{s % 60:04.1f}"


def main():
    here = Path(__file__).resolve().parent
    ends = [c[1] for c in CHAPTERS[1:]] + [END]
    chapters = [dict(name=n, start=a, end=b, bars=[a / BAR, b / BAR], feel=f, cut_every=c) for (n, a, f, c), b in zip(CHAPTERS, ends)]
    data = dict(bpm=120, fps=FPS, beat=BEAT, bar=BAR, seconds=END, chapters=chapters, waltz=[142.5 + 1.5 * i for i in range(4)], shifted=[170.5 + 2 * i for i in range(5)],
                bars=[dict(bar=i, at=i * BAR, frame=int(i * BAR * FPS), beats=[i * BAR + k * BEAT for k in range(4) if i * BAR + k * BEAT < END]) for i in range(int(END / BAR) + 1)],
                hits=[dict(at=t, frame=round(t * FPS), bar=int(t // BAR), beat=1 + (t % BAR) / BEAT, strength=s, what=w) for t, s, w in HITS])
    (here / "tempo.json").write_text(json.dumps(data, indent=1) + "\n")
    out = ["# The tempo map", "", "Made by `trailer/tempo.py`. " + __doc__.split("\n\n")[1].replace("\n", " "), "",
           "Strength: 3 the whole band, 2 a clear accent, 1 a single note, 0 the music makes room.",
           "The times follow the plan (`cut.json`).", ""]
    for c in chapters:
        out += [f"## {c['name']}: {stamp(c['start'])} to {stamp(c['end'])}, bars {c['bars'][0]:g} to {c['bars'][1]:g}", "", f"{c['feel'][0].upper() + c['feel'][1:]}. Cuts sit well every {c['cut_every']:g} s.", "",
                "| time | seconds | picture | bar.beat | strength | |", "| --- | --- | --- | --- | --- | --- |"]
        out += [f"| {stamp(h['at'])} | {h['at']:g} | {h['frame']} | {h['bar']}.{h['beat']:g} | {h['strength']} | {h['what']} |" for h in data["hits"] if c["start"] <= h["at"] < c["end"]] + [""]
    (here / "tempo.md").write_text("\n".join(out))
    print(len(data["hits"]), "hits,", len(data["bars"]), "bars")


if __name__ == "__main__":
    main()
