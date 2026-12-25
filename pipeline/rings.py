"""Lawns inside closed footpaths and turning circles. build_layers.py takes a way that comes back to its own start for a paved area, although OpenStreetMap
means the path round something unless it says area=yes. The ones below were looked at one by one in the county's aerial photo of 2025; this writes what lies
inside them to src/landmarks/hoods/parks-rings.data.ts. Usage: rings.py
"""
import pickle
from pathlib import Path

from common import WORK, log

# Way: how far the path or the road reaches in from its middle line, and what lies inside.
RINGS = {
    "w1042408511": (1.8, "LAWN", "Seward Park, the great lawn"), "w466835778": (1.6, "LAWN", "the green behind Rowe School"), "w361637674": (1.3, "LAWN", "the oval beside the shrine on Deming"),
    "w361637676": (1.2, "LAWN", "the strip west of it"), "w356071746": (3.4, "LAWN", "round the Goethe monument"), "w116742916": (1.9, "LAWN", "round the Schiller monument"), "w186983211": (1.2, "LAWN", "a tree on a lawn south of Division"),
    "w288731651": (1.4, "LAWN", "a mews by the river"), "w566826388": (1.5, "LAWN", "a court west of Larrabee"), "w1112179501": (1.4, "LAWN", "a court by the river"), "w1284243033": (1.4, "LAWN", "a yard by the lake"),
    "w1000646333": (1.6, "WOODS", "Sandburg Village, the round garden"), "w1000646327": (1.6, "WOODS", "Sandburg Village"), "w1000646328": (1.6, "WOODS", "Sandburg Village"), "w1000646329": (1.6, "WOODS", "Sandburg Village"),
    "w1000646330": (1.6, "WOODS", "Sandburg Village"), "w1000646331": (1.6, "WOODS", "Sandburg Village"), "w597022380": (1.6, "WOODS", "Sandburg Village"), "w597022381": (1.6, "WOODS", "Sandburg Village"), "w591020298": (1.6, "WOODS", "Sandburg Village"),
    "w252368920": (3.6, "LAWN", "a court on Surf Street"), "w597564637": (3.4, "LAWN", "a court off Larrabee"), "w210367259": (4.8, "LAWN", "the oval on Lincoln Park West"), "w32827988": (4.2, "LAWN", "the end of Cleaver Street"),
}


def main():
    areas = {i: g for i, g, _t in pickle.load(open(WORK / "osm.pkl", "rb"))["areas"]}
    out = []
    for i, (w, look, what) in RINGS.items():
        g = areas[i].buffer(-w, join_style="mitre").simplify(0.25)
        for p in getattr(g, "geoms", [g]):
            if p.area > 12:
                out.append(f"  ['{look}', [{', '.join(f'[{x:.1f}, {-y:.1f}]' for x, y in p.exterior.coords[:-1])}]], // {what}")
    (Path(__file__).resolve().parents[1] / "src/landmarks/hoods/parks-rings.data.ts").write_text(
        "/** Made by pipeline/rings.py: what lies inside closed footpaths and round streets, which the map paves over. */\n"
        "export const INSIDE: ['LAWN' | 'WOODS', [number, number][]][] = [\n" + "\n".join(out) + "\n];\n")
    log("rings", len(out))


if __name__ == "__main__":
    main()
