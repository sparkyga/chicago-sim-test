"""A second opinion from machines that have heard more music than any of us: how much people would like it, how well it seems made, and what it sounds like.

    python music/ear.py --install                 once: an environment of its own and three models, about 4 GB, outside the repository
    python music/ear.py music/out/late-train.mp3 [more files]
    python music/ear.py --long late-train.mp3     every ten seconds by itself, to find the weak places
    python music/ear.py --what horn.wav           which instrument it takes a sound for (`audition.py horn --wav` makes one)

Audiobox Aesthetics (Meta) gives the marks that people gave to such sounds, 1 to 10: liking, making, richness. Two sizes of CLAP (LAION) say how close a sound
is to a description. None of it is part of the game. A mark is a hint and no judge: compare two versions of the same track, look for the ten seconds that fall
behind the others, and trust the score when they disagree. A quiet piece gets less than a full one, silence and the end of a track get little, and
nobody writes good music for a mark.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

HOME = Path(os.environ.get("EAR", Path.home() / ".cache/chicago-ear"))
PY = HOME / "venv/bin/python"
# Marks of the trailer's music, and the middle of what 120 clips of music by people get (Free Music Archive, ten seconds each).
SCALE = {"the trailer": (7.7, 8.4, 5.3), "soundtracks by people": (7.0, 7.3, 4.7), "ambient by people": (6.8, 7.5, 5.7), "piano and other classical": (7.2, 7.4, 3.3), "house by people": (6.0, 7.4, 5.4)}
GOOD = ("beautiful calm ambient music", "a warm soft piano piece, peaceful and nostalgic", "gentle background music from a video game", "a professional studio recording of quiet music")
BAD = ("unpleasant harsh noise", "out of tune instruments playing wrong notes", "a cheap toy keyboard playing a random melody", "a computer beeping", "a nervous, chaotic piece")
MOODS = ("calm", "sad", "happy", "dreamy", "lonely", "tense", "scary", "playful", "romantic", "energetic", "boring", "hopeful")
KINDS = ("a felt piano", "a grand piano", "an electric piano", "an organ", "a vibraphone", "a marimba", "a kalimba", "a celesta", "a music box", "wine glasses", "a singing bowl", "a classical nylon guitar", "an electric guitar", "a harp",
         "a double bass", "a synthesizer bass", "a synthesizer pad", "a string orchestra", "a cello", "a violin", "a choir", "a flute", "a clarinet", "a french horn", "a trumpet", "a synthesizer lead", "drums", "a brush on a snare drum", "a shaker",
         "rain", "ocean waves", "crickets", "a train", "vinyl crackle", "wind", "white noise", "a computer beep", "a video game sound effect")


def install():
    HOME.mkdir(parents=True, exist_ok=True)
    if not PY.exists():
        subprocess.run([sys.executable, "-m", "venv", str(HOME / "venv")], check=True)
    pip = [str(PY), "-m", "pip", "install", "-q"]
    subprocess.run([*pip, "torch", "torchaudio", "--index-url", "https://download.pytorch.org/whl/cpu"], check=True)
    subprocess.run([*pip, "audiobox_aesthetics", "transformers", "requests", "numpy", "scipy"], check=True)


def read(path, sr, mono=True):
    import numpy as np
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1" if mono else "2", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(d, "<f4").copy()


class Ear:
    """Both models, loaded when they are asked for."""

    def __init__(self):
        import torch
        torch.set_num_threads(int(os.environ.get("THREADS", "4")))
        self.torch, self._aes, self._clap, self._texts = torch, None, None, {}

    def marks(self, x16, seconds=10):
        """Liking, making, richness for every stretch of so many seconds."""
        import numpy as np
        if self._aes is None:
            from audiobox_aesthetics.infer import AesPredictor
            self._aes = AesPredictor(checkpoint_pth=None)
        n, out = 16000 * seconds, []
        parts = [x16[i:i + n] for i in range(0, max(1, len(x16) - n // 2), n)]
        for p in parts:
            r = self._aes.forward([{"path": self.torch.from_numpy(np.asarray(p, "f4"))[None], "sample_rate": 16000}])[0]
            out.append((r["CE"], r["PQ"], r["PC"]))
        return np.array(out)

    def _models(self):
        """Two sizes of the same idea, for they do not always agree. ("larger_clap_music" is broken: every text is the same to it.)"""
        if self._clap is None:
            from transformers import ClapModel, ClapProcessor
            self._clap = [(ClapModel.from_pretrained(n).eval(), ClapProcessor.from_pretrained(n)) for n in ("laion/clap-htsat-unfused", "laion/larger_clap_music_and_speech")]
        return self._clap

    def _words(self, k, texts):
        m, p = self._models()[k]
        if (k, texts) not in self._texts:
            e = m.get_text_features(**p(text=list(texts), return_tensors="pt", padding=True))
            e = getattr(e, "pooler_output", e)
            self._texts[k, texts] = e / e.norm(dim=-1, keepdim=True)
        return self._texts[k, texts]

    def like(self, x48, *lists, every=10):
        """How well each description of a list fits, as a share of its whole list, averaged over the sound and both models. One row for each list."""
        n = 48000 * 10
        parts, got = [x48[i:i + n] for i in range(0, max(1, len(x48) - n // 2), 48000 * every)], [0 for _ in lists]
        with self.torch.inference_mode():
            for k, (m, p) in enumerate(self._models()):
                e = m.get_audio_features(**p(audio=parts, sampling_rate=48000, return_tensors="pt"))
                e = getattr(e, "pooler_output", e)
                e = e / e.norm(dim=-1, keepdim=True)
                for i, texts in enumerate(lists):
                    got[i] = got[i] + 0.5 * (e @ self._words(k, tuple(texts)).T * m.logit_scale_a.exp()).softmax(-1).mean(0).numpy()
        return got


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("files", nargs="*")
    p.add_argument("--install", action="store_true")
    p.add_argument("--what", action="store_true", help="which instrument")
    p.add_argument("--long", action="store_true", help="every ten seconds")
    p.add_argument("--marks", action="store_true", help="only the marks")
    o = p.parse_args()
    if o.install:
        install()
        return
    try:
        import torch  # noqa: F401
    except ImportError:
        if not PY.exists():
            raise SystemExit("first: python music/ear.py --install")
        os.execv(str(PY), [str(PY), __file__, *sys.argv[1:]])
    import logging
    import warnings
    if all((Path.home() / ".cache/huggingface/hub" / f"models--{n}").exists() for n in ("facebook--audiobox-aesthetics", "laion--clap-htsat-unfused", "laion--larger_clap_music_and_speech")):
        os.environ["HF_HUB_OFFLINE"] = "1"  # everything is here: ask nobody
    warnings.filterwarnings("ignore")
    logging.disable(logging.WARNING)
    e = Ear()
    for k, v in SCALE.items() if not o.what else ():
        print(f"{k:34s} liking {v[0]:.2f}  making {v[1]:.2f}  richness {v[2]:.2f}")
    for f in o.files:
        name = Path(f).stem
        if o.what:
            share, = e.like(read(f, 48000), KINDS)
            i = share.argsort()[::-1][:4]
            print(f"{name:34s} " + ", ".join(f"{KINDS[j]} {share[j]:.0%}" for j in i))
            continue
        m = e.marks(read(f, 16000))
        a = m.mean(0)
        line = f"{name:34s} liking {a[0]:.2f}  making {a[1]:.2f}  richness {a[2]:.2f}"
        if not o.marks:
            share, mood = e.like(read(f, 48000), GOOD + BAD, [f"{q} music" for q in MOODS])
            i = mood.argsort()[::-1][:3]
            line += f"  good words {share[:len(GOOD)].sum():.0%}  " + ", ".join(f"{MOODS[j]} {mood[j]:.0%}" for j in i)
        print(line)
        if o.long:
            print("   liking " + " ".join(f"{v:4.1f}" for v in m[:, 0]) + "\n   making " + " ".join(f"{v:4.1f}" for v in m[:, 1]))


if __name__ == "__main__":
    main()
