// Sounds written by hand, for sound.cjs. The game writes down what a filmed shot wanted to hear (clips/<shot>.sound.json); what stands here
// under SHOTS is played as long as there is no such list, and under MORE always, on top of it. OVER are backgrounds that run on across the cuts.
// Everything is played by the game's own sound engine (src/core/audio.ts): [second, 'play' | 'tone' | 'hiss' | 'loop', arguments, side from -1 to 1].
const p = (t, name, l = 1, pan = 0) => [[t, 'play', [name, l], pan]];
const tone = (t, pan, ...a) => [[t, 'tone', a, pan]], hiss = (t, pan, ...a) => [[t, 'hiss', a, pan]];
/** The same chance every time. */
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return a + (b - a) * (seed / 0x7fffffff); };
/** Something every so many seconds: f(second, how many before). */
const every = (a, b, step, f) => { const o = []; for (let i = 0, t = a; t < b - 1e-6; t += step, i++) o.push(...f(t, i)); return o; };
const steps = (kind, a, b, step, l = 0.6, pan = 0) => every(a, b, step, (t, i) => p(t, kind, l * rnd(0.85, 1), pan + (i % 2 ? 0.06 : -0.06)));
/** A running sound along [second, loudness, pitch] points. */
const run = (name, ...pts) => { const o = [], end = pts[pts.length - 1][0]; for (let t = pts[0][0]; t <= end + 1e-6; t += 0.1) { const i = Math.max(1, pts.findIndex((q) => q[0] >= t - 1e-6)), [a, b] = [pts[i - 1], pts[i] ?? pts[i - 1]], k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; o.push([+t.toFixed(3), 'loop', [name, a[1] + (b[1] - a[1]) * k, (a[2] ?? 1) + ((b[2] ?? 1) - (a[2] ?? 1)) * k], 0]); } return o; };
const gull = (t, l = 1, pan = 0) => [0, 0.3, 0.52, 0.7].flatMap((d, i) => tone(t + d, pan, 1500 - i * 40, 0.05 * l, 0.2, 'triangle', 0, 0.035, 1040 - i * 40));
const bark = (t, l = 1, pan = 0) => [...tone(t, pan, 560, 0.16 * l, 0.09, 'sawtooth', 0, 0.006, 300, [900, 0.8]), ...hiss(t, pan, 900, 1, 0.14 * l, 0.07)];
const bird = (t, l = 1, pan = 0, f = 3300) => [0, 0.11, 0.2].flatMap((d, i) => tone(t + d, pan, f + i * 260, 0.03 * l, 0.08, 'sine', 0, 0.01, f - 300 + i * 420));
const wings = (a, b, l = 1, pan = 0) => every(a, b, 0.034, (t) => hiss(t + rnd(0, 0.02), pan + rnd(-0.5, 0.5), rnd(700, 1500), 0.8, 0.11 * l * (1 - 0.6 * (t - a) / (b - a)), 0.05));
const whoosh = (t, long = 0.5, l = 1, f = 500, to = 1800, pan = 0) => hiss(t, pan, f, 0.8, 0.3 * l, long, 0, long * 0.45, 'bandpass', to);
const wave = (t, l = 1, pan = 0) => [...hiss(t, pan, 420, 0.4, 0.3 * l, 1.9, 0, 0.8, 'lowpass', 900), ...hiss(t + 0.7, pan, 2600, 0.5, 0.06 * l, 1.5, 0, 0.5)];
const thud = (t, l = 1, pan = 0) => [...tone(t, pan, 120, 0.3 * l, 0.12, 'sine', 0, 0.002, 60), ...hiss(t, pan, 500, 0.8, 0.25 * l, 0.05, 0, 0.002, 'lowpass')];
const ball = (t, l = 1, pan = 0) => [...tone(t, pan, 170, 0.28 * l, 0.11, 'sine', 0, 0.002, 95), ...hiss(t, pan, 700, 1, 0.18 * l, 0.035)];
const racket = (t, l = 1, pan = 0) => [...tone(t, pan, 640, 0.22 * l, 0.07, 'triangle', 0, 0.001, 420), ...hiss(t, pan, 1500, 1.4, 0.3 * l, 0.03)];
const net = (t, l = 1, pan = 0) => hiss(t, pan, 2600, 0.8, 0.24 * l, 0.16, 0, 0.03, 'bandpass', 1300);
const clack = (t, l = 1, pan = 0) => hiss(t, pan, 2100, 1.6, 0.05 * l, 0.02, 0, 0.001);
const voices = (t, l = 1) => run('crowd', [t, 0.25 * l], [t + 3, 0.25 * l]);
const pin = (t, l = 1, pan = 0) => [...tone(t, pan, 1568, 0.09 * l, 0.25, 'square', 0, 0.001), ...tone(t, pan, 2093, 0.06 * l, 0.3, 'sine')];
/** Somebody talks far off: no words, only the melody of a voice. */
const babble = (t, n = 6, f = 150, l = 1, pan = 0) => every(t, t + n * 0.16, 0.16, (s) => tone(s, pan, f * rnd(0.9, 1.25), 0.05 * l, 0.11, 'sawtooth', 0, 0.02, f * rnd(0.85, 1.1), [rnd(500, 1100), 2]));

/** The last joke, by the clock of the clip: out of the water at 1.22, in again at 1.82. The cut leaves out the first quarter of a second. */
const FISH = [...hiss(1.22, -0.1, 1300, 0.7, 0.22, 0.12, 0, 0.008, 'bandpass', 2200), ...tone(1.82, 0.2, 300, 0.28, 0.09, 'sine', 0, 0.004, 720), ...hiss(1.825, 0.2, 1100, 0.7, 0.25, 0.14, 0, 0.006, 'bandpass', 500)];

const SHOTS = {
  '101-lake': [...gull(1.7, 0.8, -0.6), ...gull(3.5, 1, 0.4), ...wave(0.4, 0.8), ...wave(3, 0.9, 0.2), ...tone(2.4, 0.5, 660, 0.03, 1.2, 'sine', 0, 0.01)],
  '102-street': [...bird(0.3, 1, -0.5), ...bird(1.4, 0.8, 0.5, 3900), ...p(0.7, 'click', 0.5, 0.3), ...steps('step', 0.2, 3, 0.56, 0.3, 0.3)],
  '103-house': [...bird(0.5, 1, 0.5, 3700), ...bird(2.1, 0.9, -0.4), ...p(0.4, 'door', 0.6, -0.3), ...steps('step-wood', 0.9, 2.4, 0.42, 0.5, -0.2)],
  '104-roofs': [...run('wind', [0, 0.1], [3, 0.35]), ...whoosh(0, 1.6, 0.4, 300, 700)],
  '201-sand': [...wave(0.2, 1, -0.2), ...wave(1.8, 0.8, 0.2), ...steps('step-sand', 1.4, 3, 0.36, 0.8, 0.4), ...gull(2.2, 0.6, 0.6)],
  '202-stride': [...steps('step-sand', 0.1, 3, 0.5, 1), ...voices(0, 0.4), ...whoosh(1.35, 0.35, 0.5)],
  '203-run': [...steps('step', 0.05, 2, 0.25, 1), ...wings(1, 1.8, 0.5, 0.4), ...gull(1.2, 0.7, 0.5)],
  '204-jump': [...steps('step', 0, 0.35, 0.25, 0.9), ...whoosh(0.35, 0.4, 0.6), ...p(0.85, 'land', 1), ...steps('step', 1, 1.5, 0.25, 0.9)],
  '205-chair': [...steps('step-wood', 0, 1.8, 0.5, 1)],
  '206-dive': [...steps('step-wood', 0, 0.4, 0.2, 1), ...whoosh(0.4, 0.7, 0.8, 900, 400), ...p(1.1, 'splash', 1.6), ...hiss(1.11, 0, 180, 0.7, 0.5, 0.5, 0, 0.01, 'lowpass')],
  '207-swim': [...every(0, 1.9, 0.5, (t, i) => hiss(t + 0.1, i % 2 ? 0.3 : -0.3, 800, 0.6, 0.22, 0.32, 0, 0.08, 'bandpass', 420)), ...every(0.1, 1.9, 0.21, (t) => tone(t, rnd(-0.4, 0.4), rnd(260, 420), 0.05, 0.08, 'sine', 0, 0.01, rnd(500, 800)))],
  '208-ladder': [...p(0, 'splash', 0.6), ...steps('step-metal', 0.25, 1.5, 0.4, 1), ...hiss(0.3, 0, 2600, 0.6, 0.12, 0.9, 0, 0.05)],
  '209-bench': [...p(0.25, 'step-wood', 0.7), ...hiss(0.3, 0, 600, 0.8, 0.08, 0.25), ...every(0.5, 1.4, 0.07, (t) => clack(t, 0.5, -0.5 + (t - 0.5))), ...p(1, 'bell', 0.4, 0.2)],
  '301-corner': [...steps('step', 0, 1.6, 0.5, 0.7), ...p(1.9, 'click', 1.6), ...whoosh(1.9, 0.5, 0.5, 400, 1600)],
  '302-pin': [...p(0.5, 'pop', 1.6), ...p(0.5, 'click', 1)],
  '303-route': [...every(0, 1.5, 0.125, (t) => tone(t, -0.5 + t * 0.7, 900 + t * 300, 0.03, 0.04, 'sine'))],
  '304-walk': [...steps('step', 0.05, 2.5, 0.5, 1), ...bark(1.4, 0.4, 0.5), ...run('engine', [0, 0, 0.7], [1.2, 0.25, 0.8], [2.4, 0, 0.7])],
  '305-hood': [...steps('step', 0.05, 1.5, 0.5, 0.7), ...run('train', [0, 0.35, 1], [1.5, 0.75, 1.05])],
  '306-skip': [...p(0.5, 'click', 2), ...whoosh(0.5, 1.4, 0.9, 260, 2600)],
  '307-wrigley': [...run('crowd', [0, 0.5], [4, 0.6]), ...p(0.1, 'cheer', 0.7), ...p(2, 'found', 1.1)],
  '401-garage': [...every(0, 2, 0.25, (t) => p(t, 'click', 1.4))],
  '402-bike': [...p(0.1, 'bell', 0.9), ...every(0, 1.5, 0.06, (t) => clack(t, 0.7)), ...run('wind', [0, 0.1], [1.5, 0.2])],
  '403-scooter': [...run('motor', [0, 0.6, 1.2], [1.5, 0.7, 1.7]), ...voices(0, 0.4)],
  '404-moped': [...run('engine', [0, 0.6, 1.7], [0.6, 0.6, 1.4], [1.5, 0.8, 2.3])],
  '405-cab': [...p(0.15, 'horn', 0.7), ...run('engine', [0, 0.5, 1], [1.5, 0.6, 1.5]), ...run('train', [0, 0.4], [0.7, 0.9], [1.5, 0.5])],
  '406-hotdog': [...run('engine', [0, 0.4, 0.9], [1.5, 0.5, 1.2]), ...p(0.05, 'jingle', 0.8), ...every(0.2, 1.4, 0.125, (t) => p(t, 'ching', 0.12))],
  '407-bus': [...p(0.5, 'level', 1.2), ...hiss(0.95, 0.2, 2400, 0.5, 0.25, 0.5, 0, 0.02)],
  '408-platform': [...run('train', [0, 0.9, 1.1], [1.2, 0.5, 0.6], [1.6, 0.05, 0.4]), ...hiss(1.0, 0.2, 2900, 3, 0.09, 0.6, 0, 0.15), ...p(1.35, 'chime', 0.8)],
  '409-inside': [...run('train', [0, 0.55, 0.9], [1, 0.6, 1], [2, 0.7, 1.05]), ...every(0.1, 2, 0.5, (t) => [...thud(t, 0.5), ...thud(t + 0.09, 0.4)]), ...whoosh(1.1, 0.6, 0.8, 900, 400, 0.4)],
  '410-hover': [...run('hover', [0, 0.9, 1], [1, 1, 1.35]), ...p(0.6, 'splash', 0.7)],
  '411-boat': [...run('engine', [0, 0.8, 1.6], [1, 0.9, 1.9]), ...run('water', [0, 0.7], [1, 0.8])],
  '412-jetski': [...run('motor', [0, 0.9, 2], [0.4, 1, 2.8], [0.6, 0.8, 2.2], [1, 1, 2.6]), ...p(0.55, 'splash', 1.2)],
  '413-swan': [...run('water', [0, 0.2], [1, 0.2]), ...p(0.05, 'creak', 0.35), ...[0.45, 0.62].flatMap((t) => tone(t, 0.4, 420, 0.12, 0.09, 'sawtooth', 0, 0.01, 330, [1100, 3]))],
  '414-heli': [...run('rotor', [0, 0.9, 1], [1, 1, 1.15])],
  '415-lcar': [...run('hum', [0, 0.6, 1], [1, 0.6, 1.2]), ...p(0.1, 'train-horn', 0.7), ...run('wind', [0, 0.3], [1, 0.5])],
  '416-up': [...run('jet', [0, 1, 0.9], [0.8, 0.9, 1.3], [2, 0.35, 1.2], [3, 0.08, 1]), ...run('wind', [0, 0], [1.5, 0.35], [3, 0.5])],
  '501-walt': [...steps('step', 0, 0.8, 0.5, 0.6), ...p(1.2, 'click', 1), ...babble(1.35, 8, 118, 1), ...p(2.4, 'step-wood', 0.5, 0.5)],
  '502-order': [...babble(0.1, 4, 210, 1, 0.2), ...p(1, 'click', 1.4), ...babble(1.2, 4, 210, 1, 0.2)],
  '503-wheel': [...p(0, 'pop', 0.9), ...p(0.5, 'click', 0.8), ...p(1, 'click', 0.8), ...p(1.45, 'click', 1.4), ...whoosh(1.5, 0.3, 0.4)],
  '504-back': [...steps('step', 0, 1, 0.5, 0.6), ...whoosh(0.05, 0.3, 0.3), ...babble(0.3, 2, 240, 0.9, 0.3)],
  '505-dogs': [...bark(0.1, 1, -0.3), ...bark(0.42, 0.9, 0.2), ...bark(0.9, 0.8, 0.5), ...every(0.2, 1.4, 0.16, (t) => hiss(t, rnd(-0.5, 0.5), 1200, 0.6, 0.2, 0.18, 0, 0.01, 'bandpass', 500))],
  '506-pigeons': [...wings(0, 1.4, 1.3)],
  '507-lions': [...p(0.3, 'roar', 0.9)],
  '508-pond': [...every(0.05, 1.2, 0.19, (t, i) => tone(t, i % 2 ? 0.4 : -0.4, 430 + (i % 3) * 30, 0.1, 0.09, 'sawtooth', 0, 0.01, 340, [1100, 3])), ...p(0.3, 'splash', 0.4)],
  '601-bat': [...run('crowd', [0, 0.45], [1.4, 0.18], [1.95, 0.12], [2, 0.8], [4, 0.9]), ...whoosh(1.45, 0.5, 0.35, 500, 900), ...p(2, 'crack', 1.6), ...p(2.15, 'cheer', 1)],
  '602-out': [...run('crowd', [0, 0.8], [2, 0.5]), ...whoosh(0.3, 1.2, 0.35, 900, 500)],
  '603-glove': [...steps('step', 0, 0.9, 0.25, 0.8), ...hiss(1, 0, 900, 1, 0.8, 0.06, 0, 0.001), ...thud(1, 1.2), ...p(1.15, 'cheer', 0.7)],
  '604-strike': [...whoosh(0.5, 0.5, 0.6, 500, 1500), ...ball(1, 1.6), ...p(1.03, 'ching', 0.5)],
  '605-softball': [...p(0.12, 'crack', 0.8), ...hiss(0.6, 0, 900, 0.6, 0.35, 0.4, 0, 0.05), ...thud(1.05, 0.9, 0.3)],
  '606-hoops': [...ball(0.02, 1), ...ball(0.27, 0.8), ...whoosh(0.5, 0.45, 0.25), ...net(1, 1.5), ...ball(1.35, 0.8)],
  '607-tennis': [...racket(0.25, 1, -0.3), ...ball(0.6, 0.5, 0.3), ...racket(0.95, 1, 0.4), ...ball(1.3, 0.4, -0.2)],
  '608-volley': [...ball(0.3, 0.7, -0.2), ...ball(1, 1.5, 0.2), ...hiss(1.25, 0, 900, 0.6, 0.35, 0.25, 0, 0.01)],
  '609-bags': [...whoosh(0.2, 0.75, 0.4, 400, 900), ...thud(0.9, 0.7), ...hiss(0.92, 0, 700, 0.7, 0.3, 0.12), ...thud(1.08, 0.9)],
  '610-stones': [...every(0.1, 1.5, 0.25, (t, i) => [...tone(t, -0.4 + t * 0.6, 420 + i * 40, 0.13 * (1 - i * 0.12), 0.07, 'sine', 0, 0.003, 760 + i * 60), ...hiss(t, -0.4 + t * 0.6, 1600, 0.7, 0.2 * (1 - i * 0.12), 0.12)])],
  '611-fish': [...tone(0.35, 0, 320, 0.16, 0.1, 'sine', 0, 0.004, 160), ...run('drag', [0.5, 0], [0.6, 0.6], [1.1, 0.7], [1.2, 0]), ...p(1.2, 'splash', 1.2), ...every(1.4, 1.95, 0.12, (t) => hiss(t, 0, 1500, 0.7, 0.2, 0.08))],
  '612-ice': [...run('wind', [0, 0.4], [2, 0.4]), ...p(0.2, 'step-ice', 0.8), ...p(1, 'splash', 0.8), ...every(1.2, 1.9, 0.14, (t) => hiss(t, 0, 1800, 0.8, 0.18, 0.06)), ...hiss(0.5, 0, 900, 0.6, 0.06, 0.5, 0, 0.2)],
  '613-putt': [...racket(0.1, 0.45), ...every(0.25, 1.35, 0.05, (t) => hiss(t, 0, 500, 1, 0.05, 0.04)), ...tone(1.4, 0, 380, 0.2, 0.06, 'triangle', 0, 0.002, 260), ...tone(1.46, 0, 330, 0.14, 0.06, 'triangle', 0, 0.002, 230)],
  '614-pinball': [0, 0.25, 0.375, 0.625, 0.75, 1, 1.125, 1.25].flatMap((t, i) => [...pin(t, 1, i % 2 ? 0.3 : -0.3), ...hiss(t, 0, 1800, 1.4, 0.2, 0.02)]).concat(thud(0.5, 0.6, -0.3), thud(0.88, 0.6, 0.3)),
  '615-rope': [0, 0.5, 1].flatMap((t) => [...hiss(t, 0, 2600, 1, 0.25, 0.03), ...whoosh(t + 0.1, 0.35, 0.45, 500, 1300), ...p(t + 0.06, 'land', 0.6)]),
  '616-rush': [...run('crowd', [0, 0.5], [1.5, 0.6]), ...hiss(0, 0, 4200, 0.6, 0.12, 1.4, 0, 0.1), ...p(0.25, 'ching', 0.7), ...p(0.75, 'ching', 0.7), ...p(1.25, 'ching', 0.8), ...babble(0.3, 5, 170, 0.8)],
  '617-papers': [...whoosh(0.15, 0.6, 0.5, 700, 1300, -0.3), ...thud(0.85, 1, -0.4), ...hiss(0.86, -0.4, 1800, 0.8, 0.25, 0.08), ...p(1.1, 'bell', 0.4)],
  '618-best': [...p(0, 'found', 1), ...p(1, 'fanfare', 0.8), ...thud(1, 0.7)],
  '701-lights': [0, 0.5, 1].flatMap((t) => tone(t, 0, 440, 0.14, 0.2, 'square', 0, 0.004)).concat(tone(1.5, 0, 880, 0.17, 0.4, 'square', 0, 0.004), run('engine', [0, 0.35, 0.8], [1.45, 0.4, 0.9], [1.6, 0.9, 1.7], [2, 1, 2])),
  '702-ghost': [...run('engine', [0, 0.9, 1.9], [2.5, 0.9, 2.1]), ...run('water', [0, 0.8], [2.5, 0.9])],
  '703-bridge': [...run('engine', [0, 0.8, 2], [0.7, 1, 1.9], [1.3, 1, 1.9], [2, 0.8, 2]), ...run('train', [0, 0.1], [1, 0.8], [2, 0.2]), ...run('water', [0, 0.7], [2, 0.7])],
  '704-waves': [...run('engine', [0, 0.9, 2], [0.4, 0.8, 2.7], [0.9, 0.9, 2.5], [1, 1, 1.8], [1.5, 0.9, 2.1]), ...p(0.05, 'splash', 0.8), ...p(0.95, 'splash', 1.5), ...thud(0.95, 1.2)],
  '705-swans': [...run('water', [0, 0.2], [1, 0.2]), ...p(0.05, 'creak', 0.35, -0.3), ...p(0.5, 'creak', 0.3, 0.3)],
  '706-towers': [...run('prop', [0, 0.8, 1], [1.2, 1, 1.25], [3, 0.8, 1.1]), ...whoosh(0.9, 0.5, 0.9, 700, 300, 0.6), ...whoosh(2, 0.5, 0.9, 700, 300, -0.6)],
  '707-pylons': [...run('prop', [0, 0.8, 1.1], [0.8, 1, 1.35], [2, 0.7, 1]), ...whoosh(0.7, 0.6, 1, 900, 250, 0.5)],
  '708-medal': [...tone(0, 0, 1320, 0.14, 0.35, 'square', 0, 0.003), ...thud(1, 1.3), ...p(1, 'fanfare', 0.9)],
  '801-marquee': [...run('hum', [0, 0.25], [3.5, 0.25]), ...run('crowd', [0, 0.35], [3.5, 0.2]), ...steps('step', 0.2, 3.2, 0.55, 0.6), ...p(2.8, 'door', 0.6)],
  '802-stars': [...run('crowd', [0, 0.14], [0.5, 0.06], [1.2, 0]), ...p(0.5, 'click', 1.6)],
  '803-projector': [...p(0, 'click', 1.8), ...thud(0.02, 0.4)],
  '804-band': [...p(0.1, 'chime', 0.01), ...run('hum', [0, 0.12], [1.5, 0.12]), ...tone(0.75, 0.2, 233, 0.05, 0.3, 'sawtooth', 0, 0.05, 233, [900, 1])],
  '805-dryer': [...run('hum', [0, 0.35, 0.8], [1.5, 0.35, 0.8]), ...every(0.1, 1.5, 0.5, (t) => thud(t, 0.6, 0.1))],
  '806-gap': [...run('engine', [0, 0.5, 0.8], [0.5, 0.8, 1.6], [1.5, 0.9, 2.2])],
  '807-echo': [...p(0.3, 'creak', 0.9), ...p(0.85, 'door', 0.6), ...hiss(1.2, 0, 2600, 0.7, 0.16, 0.25, 0, 0.05)],
  '808-journal': [0, 0.5, 1, 1.5, 2, 2.5].flatMap((t) => [...hiss(t, 0.1, 2300, 0.6, 0.2, 0.2, 0, 0.05, 'bandpass', 3600), ...p(t + 0.16, 'click', 0.3)]),
  '809-secret': [...hiss(0, 0, 2300, 0.6, 0.1, 0.2, 0, 0.05)],
  '901-summer': [...steps('step', 0.1, 2, 0.5, 1), ...bird(0.4, 1, 0.5), ...bird(1.3, 1, -0.5, 3800)],
  '902-rain': [...run('rain', [0, 0.9], [2, 0.9]), ...steps('step-water', 0.1, 2, 0.5, 0.9)],
  '903-fall': [...run('breeze', [0, 0.7], [2, 0.8]), ...every(0.1, 2, 0.5, (t) => [...p(t, 'step', 0.6), ...hiss(t, 0, 3100, 0.7, 0.14, 0.13, 0, 0.02)])],
  '904-snow': [...steps('step-snow', 0.1, 2, 0.5, 1.2), ...run('wind', [0, 0.2], [2, 0.25])],
  '905-night': [...steps('step', 0.1, 2, 0.5, 0.9), ...run('train', [0, 0.3], [1, 0.7], [2, 0.4])],
  '906-now': [...p(0.1, 'click', 1.4), ...steps('step', 0.1, 1.2, 0.5, 0.5)],
  '1001-look': [0, 0.5, 1, 1.5, 2].flatMap((t) => [...hiss(t, 0, 1500, 0.6, 0.22, 0.14, 0, 0.03), ...p(t, 'pop', 0.7)]),
  '1002-photo': [...p(0, 'shutter', 2), ...every(0.5, 1.8, 0.125, (t) => p(t, 'click', 0.35))],
  '1003-song': [...p(0, 'click', 1.2)],
  '1004-screen': [0, 0.25, 0.5, 0.75, 1, 1.25].flatMap((t) => p(t, 'click', 1.4)),
  '1005-phone': [...tone(0.02, 0, 180, 0.1, 0.05, 'sine'), ...every(0.2, 2.5, 0.06, (t) => clack(t, 0.5))],
  '1101-train': [...run('train', [0, 0.7, 1], [0.9, 1, 1.05], [2.5, 0.5, 0.95]), ...p(0.1, 'train-horn', 0.6)],
  '1102-title': [...run('train', [0, 0.35, 0.9], [2.4, 0, 0.8])],
  '1103-edge': [...run('water', [0, 0.22], [2, 0.18]), ...p(0.1, 'creak', 0.3, -0.1), ...every(0.15, 0.95, 0.36, (t, i) => hiss(t, i % 2 ? 0.15 : -0.15, 700, 0.8, 0.12, 0.16, 0, 0.04, 'bandpass', 420)), ...thud(1.0, 0.25, 0.1), ...FISH],
};

const found = (e) => e[2][0] === 'found', all = (e) => e[1] !== 'loop';
/** What the game does not know about and the film needs, on top of the list of a filmed shot. The times are read off the clips. */
const MORE = {
  '101-lake': SHOTS['101-lake'], '104-roofs': SHOTS['104-roofs'], '203-run': gull(1.2, 0.6, 0.5), '204-jump': [...whoosh(0.1, 0.4, 0.6), ...p(0.55, 'land', 1)],
  '206-dive': [...whoosh(0.15, 0.9, 0.7, 900, 400), ...p(1.1, 'splash', 1.6), ...hiss(1.11, 0, 180, 0.7, 0.5, 0.5, 0, 0.01, 'lowpass')], '207-swim': SHOTS['207-swim'],
  '208-ladder': [...p(0.05, 'splash', 0.5), ...hiss(0.35, -0.1, 2600, 0.6, 0.1, 0.9, 0, 0.05), ...every(0.9, 1.5, 0.13, (t) => tone(t, 0.1, rnd(900, 1500), 0.03, 0.04, 'sine', 0, 0.003, 1900))],
  '302-pin': SHOTS['302-pin'], '303-route': SHOTS['303-route'], '306-skip': whoosh(0.5, 1.4, 0.9, 260, 2600), '506-pigeons': wings(0.5, 1.45, 1.1), '808-journal': SHOTS['808-journal'], '1001-look': SHOTS['1001-look'],
  '412-jetski': p(0.4, 'splash', 0.7), '413-swan': SHOTS['413-swan'].filter((e) => e[1] !== 'loop'), '705-swans': SHOTS['705-swans'].filter((e) => e[1] !== 'loop'), '706-towers': [...whoosh(0.5, 0.5, 1, 800, 300, 0.4), ...whoosh(3, 0.5, 1, 800, 300, 0.4)], '707-pylons': whoosh(1.2, 0.6, 1, 900, 250, 0.4),
  '611-fish': every(1.25, 1.9, 0.13, (t) => hiss(t, 0, 1500, 0.7, 0.16, 0.07)), // it does not like to be held
  '804-band': [...bird(0.2, 0.8, 0.6), ...[0.55, 0.7, 1.05].flatMap((t) => clack(t, 1.6, -0.2)), ...hiss(0.9, 0.2, 800, 0.8, 0.05, 0.3, 0, 0.1)], // valves, a breath: they wait
  '201-sand': [...wave(0.2, 1, -0.2), ...wave(1.8, 0.8, 0.2)], '205-chair': [...p(0.05, 'step-wood', 0.8), ...p(0.28, 'step-wood', 0.8), ...thud(0.5, 0.5)], '301-corner': [...p(1.35, 'click', 1.6), ...whoosh(1.4, 0.4, 0.5, 400, 1600)],
  '402-bike': every(0.45, 1.5, 0.06, (t) => clack(t, 0.7)), '410-hover': p(0.45, 'splash', 0.7), '415-lcar': [...p(0.05, 'train-horn', 0.6), ...whoosh(0, 0.5, 0.9, 1200, 300)],
  '505-dogs': [...tone(0.38, 0, 88, 0.4, 0.75, 'sawtooth', 0, 0.32, 56), ...tone(0.4, 0, 133, 0.16, 0.6, 'sawtooth', 0, 0.3, 82), ...hiss(0.38, 0, 260, 0.6, 0.5, 0.7, 0, 0.32, 'bandpass', 150)], // a lion, whatever the shot is called
  '507-lions': [...hiss(0.75, 0.1, 3000, 0.7, 0.1, 0.3, 0, 0.08), ...hiss(1.15, 0.1, 2600, 0.7, 0.08, 0.25, 0, 0.06)], // a giraffe and the leaves
  '601-bat': [...whoosh(1.7, 0.3, 0.3, 500, 900), ...p(2.12, 'cheer', 1)], '603-glove': p(1.1, 'cheer', 0.5),
  '802-stars': p(0.5, 'click', 1.6), '803-projector': SHOTS['803-projector'], '809-secret': SHOTS['809-secret'], '901-summer': [...bird(0.4, 1, 0.5), ...bird(1.3, 1, -0.5, 3800)], '902-rain': [...p(0.1, 'step-water', 0.8), ...p(0.8, 'step-water', 0.8)],
  '1002-photo': SHOTS['1002-photo'], '1005-phone': SHOTS['1005-phone'],
  '102-street': [...bird(0.3, 1, -0.5), ...bird(1.4, 0.8, 0.5, 3900)], '103-house': [...bird(0.5, 1, 0.5, 3700), ...bird(2.1, 0.9, -0.4)], '202-stride': whoosh(1.35, 0.35, 0.5),
  '209-bench': [...p(0.36, 'step-wood', 0.8), ...hiss(0.4, 0, 600, 0.8, 0.08, 0.25), ...bird(0.9, 0.8, 0.5)], '307-wrigley': p(0.1, 'cheer', 0.5), '401-garage': [...SHOTS['401-garage'].filter((e) => e[0] !== 1.5), ...p(1.53, 'click', 2.4), ...p(1.55, 'pop', 1.4)], '407-bus': whoosh(0.3, 0.45, 0.8, 500, 1500),
  '406-hotdog': SHOTS['406-hotdog'].filter(all), '408-platform': p(1.4, 'chime', 0.7), '501-walt': [...p(1.1, 'click', 1), ...babble(1.3, 8, 118, 1), ...p(2.4, 'step-wood', 0.5, 0.5)],
  '502-order': [...babble(0.1, 4, 210, 1, 0.2), ...babble(1.05, 4, 210, 1, 0.2)], '503-wheel': [...p(0.1, 'pop', 0.9), ...p(0.45, 'click', 1), ...p(0.8, 'click', 1.4), ...whoosh(0.85, 0.35, 0.4)], '504-back': [...whoosh(0.05, 0.3, 0.3), ...babble(0.3, 2, 240, 0.9, 0.3)],
  '508-pond': [...wings(0.4, 1.35, 0.5), ...[0.12, 0.5, 0.68, 1.1].flatMap((t, i) => tone(t, i % 2 ? 0.4 : -0.4, 430 + (i % 3) * 30, 0.1, 0.12, 'sawtooth', 0, 0.01, 340, [1100, 3]))], // flamingos
  '614-pinball': [...[0.23, 0.43, 0.77, 1, 1.2, 1.35].flatMap((t, i) => pin(t, 1, i % 2 ? 0.3 : -0.3)), ...thud(0.25, 0.8, -0.3), ...thud(0.73, 0.6, 0.3), ...thud(1.45, 0.8, 0.3)],
  '616-rush': [...SHOTS['616-rush'], ...every(0, 1.5, 0.25, (t, i) => (i % 2 ? hiss(t, 0.15, 900, 1.2, 0.2, 0.09, 0, 0.015, 'bandpass', 450) : [...thud(t, 0.35, -0.1), ...hiss(t, -0.1, 2600, 0.9, 0.1, 0.05)]))], // a hand, a bottle, a hand, a spoon '618-best': [...p(0.2, 'cheer', 0.6), ...p(1, 'fanfare', 0.8), ...thud(1, 0.7)],
  '801-marquee': SHOTS['801-marquee'].filter((e) => e[2][0] !== 'step'), '805-dryer': SHOTS['805-dryer'].filter((e) => e[1] === 'loop'), '903-fall': SHOTS['903-fall'].filter((e) => e[1] === 'hiss'), '904-snow': SHOTS['904-snow'].filter((e) => e[1] === 'loop'), '906-now': p(0.1, 'click', 1.4), '1003-song': SHOTS['1003-song'],
  '1004-screen': SHOTS['1004-screen'], '1103-edge': [...p(0.3, 'creak', 0.3, -0.4), ...every(0.35, 1.15, 0.36, (t) => hiss(t, -0.4, 700, 0.8, 0.12, 0.16, 0, 0.04, 'bandpass', 420)), ...FISH],
};
/** What the game played and the film does not want: people one cannot see, messages that are not in the picture, and in the cinema the game's own film music. */
const SKIP = {
  '104-roofs': all, '802-stars': all, '803-projector': all, '404-moped': found, '611-fish': found, '612-ice': found, '613-putt': found, '502-order': (e) => e[2][0] === 'nope', '409-inside': (e) => e[2][0] === 'step-gravel' || (e[1] === 'tone' && e[2][0] > 2000),
  '416-up': (e) => ['pop', 'land'].includes(e[2][0]), '901-summer': (e) => e[2][0] === 'chime',
};

/** Backgrounds in seconds of the film. `loud` is what they reach in LUFS where they are loudest, `in` and `out` how long they take to come and go. */
const OVER = [
  { id: 'lake', start: 0, seconds: 9, loud: -29.5, in: 1.6, out: 4, list: [...run('surf', [0, 0.9], [9, 0.9]), ...run('breeze', [0, 0.3], [9, 0.3]), ...every(1, 8, 2.9, (t) => wave(t, 0.7, rnd(-0.4, 0.4)))] },
  { id: 'morning', start: 5, seconds: 10, loud: -36.5, in: 1.5, out: 2, list: [...run('city', [0, 0.7], [10, 0.7]), ...every(0.4, 9, 1.3, (t, i) => bird(t + rnd(0, 0.5), 0.7, rnd(-0.8, 0.8), 3000 + (i % 4) * 350))] },
  { id: 'beach', start: 14, seconds: 12.6, loud: -31, in: 0.6, out: 0.15, list: [...run('surf', [0, 0.9], [12.6, 0.9]), ...run('crowd', [0, 0.12], [12.6, 0.16]), ...gull(4.6, 0.7, -0.6), ...gull(9.2, 0.7, 0.6)] },
  { id: 'shore', start: 29, seconds: 3.4, loud: -35.5, in: 0.1, out: 0.6, list: [...run('surf', [0, 0.8], [3.4, 0.7]), ...run('breeze', [0, 0.4], [3.4, 0.4])] },
  { id: 'streets', start: 32, seconds: 12, loud: -34, in: 0.8, out: 0.4, list: [...run('city', [0, 0.9], [12, 0.9]), ...run('breeze', [0, 0.3], [12, 0.3]), ...bird(1, 0.7, 0.6), ...bird(8.4, 0.7, -0.6, 3700)] },
  { id: 'afternoon', start: 72, seconds: 14, loud: -34, in: 1, out: 1, list: [...run('city', [0, 0.6], [14, 0.6]), ...run('breeze', [0, 0.6], [14, 0.6]), ...every(0.7, 13, 1.7, (t, i) => bird(t, 0.7, rnd(-0.8, 0.8), 3200 + (i % 3) * 400))] },
  { id: 'projector', start: 140.5, seconds: 12, loud: -31, in: 0.02, out: 1, list: [...every(0, 12, 0.0625, (t, i) => clack(t, i % 4 === 0 ? 1.5 : i % 2 ? 0.7 : 1, 0.25)), ...run('hum', [0, 0.16, 0.7], [12, 0.16, 0.7])] },
  { id: 'corner', start: 154, seconds: 12, loud: -36, in: 0.6, out: 0.5, list: run('city', [0, 0.8], [12, 0.8]) },
  { id: 'night', start: 176, seconds: 6.1, loud: -37, in: 0.5, out: 0.4, list: [...run('crickets', [0, 0.4], [8, 0.4]), ...run('city', [0, 0.6], [8, 0.6])] },
];
module.exports = { SHOTS, MORE, SKIP, OVER };
