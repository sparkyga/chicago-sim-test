"""A small music studio in numpy. `from studio import *` gives a composer everything: Track, line, voicing, the effects. See ../README.md."""
import os

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # the machine is shared, and small products are faster alone

from . import drums, voices  # noqa: E402,F401  they register the instruments
from .desk import Part, Track  # noqa: E402,F401
from .dsp import SR, db, dice, hz  # noqa: E402,F401
from .rooms import chorus, drive, ducks, leslie, sweep, tape, tone, tremolo, walks, wander, width  # noqa: E402,F401
from .theory import Line, chord, line, move, name, pitch, scale, step, voicing  # noqa: E402,F401
from .voices import VOICES  # noqa: E402,F401
