"""The tall buildings of downtown, from Oak Street to Roosevelt Road, as distant scenery.

Reads what beyond_houses.py measured and writes public/data/skyline.bin: stacked outlines of every tower over TALL metres.
Setbacks come from the parts mapped in OpenStreetMap or, where nobody drew any, from the LiDAR. The towers in HAND are built
by hand over the same outlines in src/landmarks/skyline/towers.ts. Everything lower, the ground, the river and the harbors
belong to build_beyond.py, which leaves out the buildings listed in data/work/skyline_ids.pkl.

  .venv/bin/python pipeline/build_skyline.py
"""
import pickle
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from binfmt import pack
from common import HAND, OUT, WORK, log

CX, CZ, UNIT = 900, 4200, 0.25  # outlines are stored as int16 around this point
STREET_Y = 5.2  # heights count from here
TALL = 45
AREA = (-1500, 2100, 4600, 6700)  # x from, z from, x to, z to

# Wall types, as in src/landmarks/skyline/material.ts.
PLAIN, PUNCHED, FRAME, GLASS, PIERS, RIBBON, STEEL, SLAB, LANTERN, METAL = 0, 1, 2, 3, 4, 5, 6, 7, 8, 11
# The most visible towers get their real colour and wall type, from memory of the real buildings.
# id: (type, colour) or (type, colour, roof height of a pyramid or hip on top)
LOOK = {
    "w144016002": (GLASS, 0xDCE4E6), "w143828634": (FRAME, 0xCFC5B4), "w143771556": (STEEL, 0x2A2E31), "w143771555": (STEEL, 0x2A2E31),
    "w144015987": (FRAME, 0xCBBFAE), "w144015994": (PUNCHED, 0xC9B69A), "w304102906": (GLASS, 0x9FB7C2), "w144015971": (FRAME, 0xB8A995),
    "w210678674": (FRAME, 0xC4B6A1), "w144124767": (GLASS, 0xA9BFCA), "w143834539": (GLASS, 0xB4C2C8), "w143830547": (PUNCHED, 0xCDB898, 22),
    "w159959831": (FRAME, 0xD8D0C2), "w75684995": (PUNCHED, 0xC8B092), "w159959827": (PUNCHED, 0xB58B7A), "w210307636": (PIERS, 0xE3DED2),
    "w144126594": (FRAME, 0xC7B59B), "w220527044": (FRAME, 0xCFC6B6), "w210679944": (FRAME, 0xCFC6B6), "w159142371": (PUNCHED, 0xB9A58E),
    "w210680523": (PUNCHED, 0xCDB58F, 14), "w159959828": (PUNCHED, 0x9A5F45), "w210679106": (FRAME, 0xBFB4A4), "w151989532": (PUNCHED, 0xB9A58C),
    "w210680531": (PUNCHED, 0xC8B08C, 12), "w216923153": (GLASS, 0x9DB5BF), "w210680704": (GLASS, 0x8FA6B2), "w312634710": (GLASS, 0xD4DDE0),
    "w159798681": (FRAME, 0xA89F92), "w210680553": (FRAME, 0xB9AB98), "w331693155": (GLASS, 0x9DB5BF), "w178936172": (GLASS, 0xB5C2C6),
    "w173328321": (GLASS, 0xB5C2C6), "w173328331": (GLASS, 0xB5C2C6), "w178936175": (FRAME, 0xB7AD9D), "w173328351": (FRAME, 0xB7AD9D),
    "w173328326": (FRAME, 0xC7BCAA), "w158621274": (PUNCHED, 0xC5B8A3), "w173328372": (GLASS, 0xA6BAC2), "w285863488": (FRAME, 0xB7A48F),
    "w173328304": (STEEL, 0x7A4F3C), "w205124174": (FRAME, 0xC9BDA9), "w205124172": (FRAME, 0xC9BDA9), "w509906353": (PUNCHED, 0xD9CFBB),
    "w357501101": (GLASS, 0x3F8F8C), "w153567401": (GLASS, 0x8FB0B5), "w173328373": (GLASS, 0x9FB6C0), "w173328363": (GLASS, 0xB3C2C4),
    "w173328309": (PUNCHED, 0xC6AE8E), "w144126597": (GLASS, 0x7F98A3), "w153735900": (PUNCHED, 0xC9BDA6), "w508827814": (GLASS, 0xA9BDC6),
    "w212016122": (FRAME, 0xC8C0B4), "w173328352": (FRAME, 0xC3B7A5), "w351479126": (GLASS, 0x7D9098), "w151974818": (FRAME, 0xBFB7AA),
    "w150407241": (PIERS, 0xCFC8B8), "w153291615": (FRAME, 0xCABFAE), "w153567403": (PIERS, 0xCBBDA3), "w1361811949": (GLASS, 0xA3B5BB),
    "w285867424": (FRAME, 0x8A7A68), "w330309811": (GLASS, 0x9FB3BB), "w153320989": (GLASS, 0x9DB1B9), "r17460539": (PUNCHED, 0xF0EEE6),
    "w127107027": (PIERS, 0x878262), "w153320986": (GLASS, 0x84A6B5), "w64596068": (STEEL, 0x202427), "w28293211": (PUNCHED, 0xE6D9BD),
    "w118061326": (GLASS, 0x9FB3A6), "w1274706595": (GLASS, 0xC3CCC9), "w147399567": (PUNCHED, 0xC9BFA9), "w144710192": (PUNCHED, 0xCFC6B3),
    "w144710189": (STEEL, 0x2C3032), "w236770799": (STEEL, 0x2C3032), "w147399564": (PUNCHED, 0xE9E4D6, 10), "w235920251": (PIERS, 0x7B5D4B),
    "w839664090": (GLASS, 0xA9C0CC), "w509957160": (GLASS, 0xB4C2C6), "w330745077": (GLASS, 0xA5B9C2), "w95486966": (GLASS, 0x6F8792),
    "w95486958": (STEEL, 0x4F4035), "r15937049": (SLAB, 0xEBEDEB), "w95486962": (SLAB, 0xEBEDEB), "w723250169": (GLASS, 0x8EA6B0),
    "w124865488": (PUNCHED, 0xD2C3A0, 13), "w64391028": (GLASS, 0xCBD5D2), "w124873924": (PUNCHED, 0xCBBFA7), "w124865463": (GLASS, 0x9AB0BA),
    "w127107023": (STEEL, 0x4A4C4C), "w127107024": (STEEL, 0x4A4C4C), "w64391366": (PIERS, 0xC9C4BB), "w64390087": (PIERS, 0x7C8A84),
    "w330309437": (GLASS, 0x9CBCCB), "w116017092": (GLASS, 0x6FAE9F), "w147013355": (GLASS, 0xA6BAC4), "w330879260": (GLASS, 0xA9BFCA),
    "w1006031002": (STEEL, 0x3C4A55), "w95486952": (STEEL, 0x3A2F29), "w127107034": (PIERS, 0xB7AE9C), "w144846547": (PIERS, 0xD9DBD8),
    "w95486950": (SLAB, 0xCFC7B8), "w95486960": (GLASS, 0x8FA9B8), "w136662656": (GLASS, 0xA3B6BF),
    "w676025639": (GLASS, 0xA9BDC7), "w95486949": (GLASS, 0xA2B6BF), "w64888389": (STEEL, 0x6B4A37), "w147397547": (FRAME, 0xCDBFA4),
    "w124434705": (PIERS, 0x8F9B9F), "w137127809": (GLASS, 0xAEBFC6), "w686200364": (PIERS, 0xB08673), "w124873925": (GLASS, 0x6D7F87),
    "w147013360": (GLASS, 0x7F9DB0), "w64888440": (PUNCHED, 0xCBC3B1), "w124865479": (GLASS, 0x8EA7B5),
    "w124865458": (PIERS, 0xD6D2C8), "w147478372": (GLASS, 0x9DB2BD), "w217881356": (PIERS, 0x826E67), "r20449794": (FRAME, 0xB5A58F),
    "w148685510": (GLASS, 0xC3CCCE), "w145814406": (PUNCHED, 0xB9937C), "w124865497": (RIBBON, 0xD5D7D5),
    "w144351493": (PIERS, 0xB98F7C), "w64887962": (GLASS, 0xA5BAC5), "w64391613": (PIERS, 0x3F4344), "w64888258": (PIERS, 0xC7C0AE),
    "w64393495": (PUNCHED, 0xB58C7C, 14), "w73693773": (STEEL, 0x202427), "w64391487": (STEEL, 0x202427), "r17414022": (PUNCHED, 0xC6AC88, 16),
    "w147350208": (PUNCHED, 0xB99583), "w28951633": (PIERS, 0xB9B1A1, 16), "w124865485": (RIBBON, 0xA8322A), "w846471647": (GLASS, 0xA9BDC6),
    "w148882920": (RIBBON, 0x7D4F43), "w509032412": (GLASS, 0x9FB0B8), "w151479984": (GLASS, 0xA2B8C2), "w151371817": (GLASS, 0xA5B3B8),
    "w1013794039": (GLASS, 0xA9B6BB), "w530011771": (GLASS, 0x8D989C), "w147217811": (PUNCHED, 0xA2705A), "w330525225": (GLASS, 0x9DB1B9),
}
ROOFCOL = {"w143830547": 0x7D8B86, "w210680523": 0x6F8F80, "w28951633": 0x7F9C8E, "w64393495": 0x77AC9C, "r17414022": 0x9A8567}
PALE = [0xD8CFBF, 0xC7BFB2, 0xB9A995, 0xE0D9CC, 0xC4B49C, 0xB48A70]
BLUE = [0x9DB8C4, 0xAEBFC6, 0x8AA6B3, 0xC2CCCE, 0x7F97A3]
OLD = [0xB0785A, 0xC8A67C, 0x9A5F4B, 0xD4C09C, 0xC9BEA8]

def num(s):
    m = re.match(r"\s*([\d.]+)\s*('|ft)?", str(s or ""))
    return float(m[1]) * (0.3048 if m[2] else 1) if m else 0.0


def height(t):
    return num(t.get("height")) or num(t.get("building:levels")) * 3.4


def colour(t):
    s = t.get("building:colour", "")
    named = {"tan": 0xC9B08C, "brown": 0x8A6248, "grey": 0x9A9C9C, "lightgrey": 0xD2D3D0, "black": 0x26292B, "beige": 0xD5C7A9, "white": 0xE9E9E5, "lightbrown": 0xB08F6C, "silver": 0xB9C2C6, "lightblue": 0xA9C4D0}
    return int(s[1:], 16) if re.fullmatch(r"#[0-9a-fA-F]{6}", s) else named.get(s)


def polys(g, least=1.0):
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area >= least]


def stack(poly, h, parts):
    """Slabs that do not overlap in height: [(outline, bottom, top)]. Mapped parts may, which would flicker."""
    P = [(g, num(t.get("min_height")) or num(t.get("building:min_level")) * 3.4, height(t)) for g, t in parts]
    P = [(g, a, b) for g, a, b in P if b - a > 1.5]
    if not P:
        return [(p, 0, h) for p in polys(poly, 4)] if h else []
    cover = shapely.union_all([g for g, a, b in P])
    if cover.area < 0.6 * poly.area:
        P.append((poly, 0, min(h, min(b for g, a, b in P)) or 8))
    cuts = sorted({round(v, 1) for g, a, b in P for v in (a, b)} | {0.0})
    keep = [cuts[0]]
    for c in cuts[1:]:
        if c - keep[-1] > 3.2 or c == cuts[-1]:
            keep.append(c)
    out = []
    for a, b in zip(keep, keep[1:]):
        m = (a + b) / 2
        g = [q for q, lo, hi in P if lo < m < hi]
        if g:
            out += [(p, a, b) for p in polys(shapely.union_all(g).buffer(0.4, join_style="mitre").buffer(-0.4, join_style="mitre"), 10)]
    # One slab above another with the same outline is one slab.
    res = []
    for p, a, b in out:
        for i, (q, c, d) in enumerate(res):
            if abs(d - a) < 0.2 and q.symmetric_difference(p).area < 0.06 * p.area:
                res[i] = (q, c, b)
                break
        else:
            res.append((p, a, b))
    return res


def seen(b):
    """The steps the laser saw, from the ground up: [(outline, bottom, top)]."""
    out = []
    for ps, lo, hi in b["parts"]:
        a, c = 0 if lo is None else lo - b["gmed"], hi - b["gmed"]
        if c - a > 2:
            out += [(p, a, c) for p in ps if p.area > 14]
    return out


def main():
    osm = pickle.loads((WORK / "beyond_osm.pkl").read_bytes())
    B = pickle.loads((WORK / "beyond_bld.pkl").read_bytes())
    parts = [(i, g, t) for i, g, t in osm["areas"] if "building:part" in t]
    ptree = shapely.STRtree([g for _i, g, _t in parts])
    slabs, ids, how = [], set(), {"mapped": 0, "laser": 0, "plain": 0}
    for b in B:
        i, g, t, c = b["id"], b["poly"], b["tags"], b["poly"].centroid
        if not (AREA[0] < c.x < AREA[2] and AREA[1] < -c.y < AREA[3]) or i in HAND:
            continue
        sub = [(parts[q][1], parts[q][2]) for q in ptree.query(g.buffer(1), predicate="intersects") if parts[q][0] != i and parts[q][1].intersection(g.buffer(1)).area > 0.6 * parts[q][1].area]
        h = height(t)
        top = max([h] + [height(u) for _g, u in sub])
        laser = b["h"] if b["seen"] else 0
        if max(top, laser) < TALL or top and laser and laser < 30 and top < TALL * 1.3:
            continue
        seed = int(re.sub(r"\D", "", i)) % 251
        st, col, tip = PLAIN, 0, 0
        if i in LOOK:
            st, col, *r = LOOK[i]
            tip = r[0] if r else 0
        else:
            mat, year, c = t.get("building:material", ""), b["year"] or num(t.get("start_date")), colour(t)
            r = seed / 251
            st = GLASS if mat == "glass" or year > 2003 else PUNCHED if 0 < year < 1945 or mat in ("brick", "limestone", "stone") else FRAME if r < 0.55 else GLASS if r < 0.72 else PIERS if r < 0.86 else PUNCHED
            col = c or (BLUE if st == GLASS else OLD if st == PUNCHED else PALE)[seed % 5]
        if len(sub) > 1:
            s, k = stack(g, h if h else 0, sub), "mapped"
        elif laser and (not top or abs(laser - top) < 0.18 * top + 6):  # finished before 2017, and both sources agree
            s, k = seen(b), "laser"
        else:
            s, k = stack(g, top or laser, sub), "plain"
        if not s:
            continue
        how[k] += 1
        ids.add(i)
        hi = max(q[2] for q in s)
        for p, lo, up in s:
            crown = i == "w147350208" and lo >= 274  # the lit glass cylinders on 311 South Wacker
            mast = p.area < 45 and up - lo > 9
            slabs.append((p, lo, up, LANTERN if crown else METAL if mast else st, 0xF4F6EE if crown else 0xD4D6D4 if mast else col, seed, tip if up == hi else 0, ROOFCOL.get(i, 0)))
    (WORK / "skyline_ids.pkl").write_bytes(pickle.dumps(ids))
    xy, rn, y0, y1, st, rgb, sd, tip, tcol = [], [], [], [], [], [], [], [], []
    tri = 0
    for p, a, b, style, col, seed, tp, tc in slabs:
        q = p.simplify(0.8 if b - a > 30 else 1.4)
        if q.is_empty or q.geom_type != "Polygon":
            q = p
        c = np.array(shapely.orient_polygons(shapely.Polygon(q.exterior)).exterior.coords)[:-1]
        if len(c) > 60:
            c = np.array(shapely.orient_polygons(shapely.Polygon(p.simplify(3).exterior)).exterior.coords)[:-1]
        xy.append(np.stack([(c[:, 0] - CX) / UNIT, (-c[:, 1] - CZ) / UNIT], 1).round().astype(np.int16))
        rn.append(len(c)); y0.append(round(a * 10)); y1.append(round(b * 10)); st.append(style)
        rgb.append([(col >> s) & 255 for s in (16, 8, 0)]); sd.append(seed); tip.append(tp)
        tcol.append([(tc >> s) & 255 for s in (16, 8, 0)])
        tri += len(c) * (3 if tp else 2) + (0 if tp else len(c) - 2)
    data = pack({
        "xy": np.concatenate(xy).ravel(), "rn": np.array(rn, np.uint8), "y0": np.array(y0, np.int16), "y1": np.array(y1, np.int16), "st": np.array(st, np.uint8),
        "rgb": np.array(rgb, np.uint8).ravel(), "sd": np.array(sd, np.uint8), "tip": np.array(tip, np.uint8), "tcol": np.array(tcol, np.uint8).ravel(),
    }, {"cx": CX, "cz": CZ, "unit": UNIT, "y": STREET_Y})
    (OUT / "skyline.bin").write_bytes(data)
    log("towers", len(ids), how, "outlines", len(rn), "triangles", tri, f"skyline.bin {len(data) / 1000:.0f} KB")


if __name__ == "__main__":
    main()
