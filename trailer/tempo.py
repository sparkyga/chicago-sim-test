"""The clock of the film of three minutes: which bar, beat and hit is when. The music is written on it and the pictures are cut on it.

120 beats a minute all the way: a beat is half a second and 15 pictures, a bar two seconds and 60 pictures, and bar n begins at second 2n.
The music may feel half as fast, or in threes, but these times stay.

    .venv/bin/python trailer/tempo.py      writes trailer/tempo.json (for programs) and trailer/tempo.md (to read)

How strong a hit is: 3 the whole band, everybody hears it. 2 a clear accent. 1 a single note, a small thing lands here.
0 the music makes room: silence, or almost.
"""
import json
from pathlib import Path

FPS, BEAT, BAR, END = 30, 0.5, 2.0, 185.0

# Name, first second, how it feels, and where a cut sits well: every so many seconds.
CHAPTERS = [
    ("Dawn", 0, "almost nothing, then slow and wide; felt as 60 a minute", 4),
    ("First steps", 14, "light, plucked, no drums until one walks", 2),
    ("The way", 32, "ticking and curious, then the first full bar on arrival", 2),
    ("Wheels, wings, water", 48, "the groove; from 64 no drums, only air", 1),
    ("People", 72, "small and warm, call and answer", 2),
    ("Games", 86, "the groove, playful, the fullest so far", 1),
    ("Races", 118, "driving, darker, sixteenths", 1),
    ("Quests", 134, "almost nothing; from 140 in threes: a cut every 1.5 s", 1.5),
    ("It is Chicago out there", 154, "one layer more with every weather", 2),
    ("Yours", 166, "the whole band, higher than before", 0.5),
    ("Night", 174, "the biggest place, then one long chord", 4),
    ("After the end", 182, "the music is silent and waits for the joke", 3),
]

HITS = [
    (0.0, 0, "only the lake"),
    (2.0, 1, "first note of the piano, far away"),
    (4.0, 1, "second chord: the skyline comes out of the haze"),
    (8.0, 2, "strings open: up, all the roofs in the sun"),
    (12.0, 2, "horn: the number of houses stands"),
    (14.0, 1, "plucked line alone: feet in the sand"),
    (16.0, 1, "one looks around"),
    (18.0, 2, "a pulse begins: walking"),
    (20.0, 2, "twice as fast: running, the view goes over the shoulder"),
    (22.0, 1, "off the ground (jump)"),
    (22.5, 2, "and down again"),
    (24.0, 1, "a note higher on every beat until 26.0: up the ladder of the chair"),
    (26.0, 0, "held breath: the leap"),
    (27.0, 2, "under water: the music goes dull"),
    (29.0, 2, "head above water: it is clear again"),
    (32.0, 2, "the small map fills the picture"),
    (34.0, 2, "the pin drops: one bell, nothing beside it"),
    (35.0, 1, "the blue line runs: sixteenths until 38.0, a turn on every beat"),
    (38.0, 1, "drums come nearer"),
    (40.0, 3, "Wrigley Field: the whole band for the first time, and the tune"),
    (42.0, 1, "its name"),
    (43.0, 2, "a place is counted"),
    (44.0, 2, "the sign with street and address"),
    (47.5, 0, "half a second without drums"),
    (48.0, 3, "the garage opens"),
    (50.0, 2, "a vehicle on every beat until 54.0: 50, 50.5, 51, 51.5, 52, 52.5, 53, 53.5"),
    (54.0, 2, "riding: cut every second (54 to 60), the picture is handed on"),
    (60.0, 1, "points: a run that climbs for two seconds while the bar fills"),
    (62.0, 3, "the lock opens"),
    (64.0, 3, "straight up: drums stop, everything lifts off"),
    (70.0, 0, "highest point: one long note over a city that is a map"),
    (72.0, 1, "somebody to talk to: the question"),
    (74.0, 1, "the answer, from the other side"),
    (76.0, 2, "wave"),
    (77.0, 2, "wave back"),
    (78.0, 1, "the dog"),
    (80.0, 2, "pigeons: a run upwards until 81.0"),
    (82.0, 1, "the zoo"),
    (85.0, 0, "the pitcher winds up: nothing but a heartbeat"),
    (86.0, 3, "THE BAT, on the first beat"),
    (90.0, 3, "into the glove on Waveland Avenue"),
    (92.0, 2, "from here a game a second until 104.0; accents on every second beat"),
    (104.0, 2, "second half, a step higher; the wieners stand at rush hour may take 104 to 108"),
    (112.0, 2, "a record: three notes that climb, 112.0, 112.5, 113.0"),
    (114.0, 1, "a run-up of two bars, a cut on every beat from 116.0"),
    (118.0, 0, "only a low note: the start"),
    (118.5, 2, "first light"),
    (119.0, 2, "second light"),
    (119.5, 2, "third light"),
    (120.0, 3, "GO"),
    (124.0, 2, "under the bridge: the drums drop out for a bar"),
    (126.0, 3, "out into the air: the seaplane"),
    (127.0, 1, "a ring: 127, 128, 129, 130, each a note higher"),
    (132.0, 3, "the medal lands on the page; the band stops and rings out"),
    (134.0, 0, "night. One held note"),
    (138.0, 0, "the lights go out: true silence for one second"),
    (139.0, 1, "the projector starts and is the only drum"),
    (140.0, 1, "a small waltz: bars at 140, 141.5, 143, 144.5, 146, 147.5"),
    (144.5, 2, "glimpse one"),
    (146.0, 2, "glimpse two"),
    (147.5, 2, "glimpse three"),
    (149.0, 1, "the journal opens"),
    (151.0, 1, "???"),
    (151.5, 1, "???"),
    (152.0, 1, "??? (the tune begins and stops before its fall)"),
    (153.0, 0, "nothing for one second"),
    (154.0, 1, "rain: piano alone"),
    (156.0, 1, "autumn: and a bass"),
    (158.0, 1, "snow: and strings, bells"),
    (160.0, 2, "night: and a drum"),
    (162.0, 2, "the clock with the real time; everything climbs until 166.0"),
    (166.0, 3, "the whole band, the tune in its highest key. Clothes on every beat until 168.0"),
    (168.0, 2, "photo mode"),
    (169.5, 0, "half a beat of nothing: the shutter"),
    (170.0, 2, "a song starts and its name comes up"),
    (171.0, 1, "switches: on every beat until 172.0"),
    (172.0, 2, "the phone: the music comes out of a very small loudspeaker"),
    (174.0, 3, "and is as wide as it ever gets: the train, the lit windows"),
    (178.0, 3, "last chord: the title. It rings until 181.5"),
    (182.0, 0, "silence: the joke, up to three seconds"),
    (184.0, 1, "one dry note after it (can wait until 184.5)"),
]


def stamp(s):
    return f"{int(s // 60)}:{s % 60:04.1f}"


def main():
    here = Path(__file__).resolve().parent
    ends = [c[1] for c in CHAPTERS[1:]] + [END]
    chapters = [dict(name=n, start=a, end=b, bars=[a / BAR, b / BAR], feel=f, cut_every=c) for (n, a, f, c), b in zip(CHAPTERS, ends)]
    # In threes from 140 to 149: these bars are for the waltz and lie across the others.
    data = dict(bpm=120, fps=FPS, beat=BEAT, bar=BAR, seconds=END, chapters=chapters, waltz=[140 + 1.5 * i for i in range(7)],
                bars=[dict(bar=i, at=i * BAR, frame=int(i * BAR * FPS), beats=[i * BAR + k * BEAT for k in range(4) if i * BAR + k * BEAT < END]) for i in range(int(END / BAR) + 1)],
                hits=[dict(at=t, frame=round(t * FPS), bar=int(t // BAR), beat=1 + (t % BAR) / BEAT, strength=s, what=w) for t, s, w in HITS])
    (here / "tempo.json").write_text(json.dumps(data, indent=1) + "\n")
    out = ["# The tempo map", "", "Made by `trailer/tempo.py`. " + __doc__.split("\n\n")[1].replace("\n", " "), "",
           "Strength: 3 the whole band, 2 a clear accent, 1 a single note, 0 the music makes room.",
           "A chapter can become longer or shorter by whole bars (2 s). Inside a chapter a hit can move to any other beat.", ""]
    for c in chapters:
        out += [f"## {c['name']}: {stamp(c['start'])} to {stamp(c['end'])}, bars {c['bars'][0]:g} to {c['bars'][1]:g}", "", f"{c['feel'][0].upper() + c['feel'][1:]}. Cuts sit well every {c['cut_every']:g} s.", "",
                "| time | seconds | picture | bar.beat | strength | |", "| --- | --- | --- | --- | --- | --- |"]
        out += [f"| {stamp(h['at'])} | {h['at']:g} | {h['frame']} | {h['bar']}.{h['beat']:g} | {h['strength']} | {h['what']} |" for h in data["hits"] if c["start"] <= h["at"] < c["end"]] + [""]
    (here / "tempo.md").write_text("\n".join(out))
    print(len(data["hits"]), "hits,", len(data["bars"]), "bars")


if __name__ == "__main__":
    main()
