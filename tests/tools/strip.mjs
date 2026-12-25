// Film strips of people without a browser, in a few seconds: moments in a row, seen from the sides you ask for.
//   node tests/tools/strip.mjs out.png [options] what [what ...]
// What:
//   emote:wave              a gesture of the player (src/game/emotes.ts); emote:dance#2 the third time; --left 0.8 --up 0.3 where it points
//   gait:stand@1.3          the player's figure walking or running at that speed; also stand@1.3@old (a style from anim/gait.ts), stand@1.2@plain+cold=1+pockets=1,1 (what the day does to them, anim/ways.ts), stand@-2, air@-4 (up or down), swim@2.4, fly@17, stand@0
//   path:leap               the player's figure led along a way, with starts, stops, turns, jumps, stairs: names in tests/sim/walker.mjs
//   mode:walk@1.4           someone drawn by People (src/render/people.ts), with speed, or progress where the mode has one
//   clip:walk               a recorded movement (src/anim/clips.ts)
//   trade:coffee            somebody at work, with what they hold (src/game/trades.ts); trade:coffee!A line. says it with their hands; trade:-!A line. with nothing in them
//   meet:coffee             the same person, and the player who comes along, hears a line and goes on (src/game/manners.ts); meet:coffee!Another line. or meet:coffee!!wave
//   idle:doze               somebody who is only there: ways to sit, to wait and to talk in pairs (src/anim/company.ts); idle:chat2, idle:sitchat, idle:popcorn
//   way:cup                 somebody on the way with something in the hands (src/anim/onway.ts), way:text@1.1 at that speed; aside:sneeze, a small thing without stopping; stop:lace, one for which they stop, or an idle of src/anim/fidgets.ts
//   here:horizon            what the player does while they stand, by the place (HERE and FIDGETS in src/anim/fidgets.ts)
//   pass:brow@3.6           something small that the player does on the way (PASSING in src/anim/fidgets.ts): brow, watch, sneeze, neck, shake, back
//   seat:bike               the rider of a vehicle (src/game/vehicles.ts)
//   scene:bat               a moment from the game with the player in it, or scene:lorna, somebody who lives there: names in tests/sim/scenes.mjs
//   ride:bike:start         a moment of a ride, with the vehicle: names in tests/sim/riding.mjs
//   pose:{ hip: ... }       a Pose, or a function of the time that gives one: "pose:(t) => ({ ...stand(), lean: 0.1 * t })"
//   body:code               code that turns the bones of a Body (src/anim/rig.ts); runs every frame with b, t, dt, B, rig, X. The module of --with may export
//                           title(code), length(code) and things(b, code, t): objects in the frame of the figure, such as what the hands hold
//   move:THROW              a movement (src/anim/keys.ts, moves.ts, cut.ts, flow.ts) that the module given with --with exports, with whatever is in the hand; --from and --to count from its first key
//   js:code                 code that runs every frame with A (an Avatar), t, dt, X
//   game:setup;;each        the whole game without drawing: `setup` runs once and gets s from tests/sim/boot.mjs, `each` before every frame gets t, dt, s
// Options:
//   --sheet gestures|modes|gaits|clips|seats|scenes      all of them, one row each
//   --sides side,quarter    any of side, quarter, front, left, back, behind, rear, top; in the game also camera: what the player sees of the figure and of what is near     --n 8 moments   --size 130x210   --zoom 1
//   --from 0 --to 2         seconds    --at 0,0.1,0.25  exact moments    --slow 2  time stretched
//   --trail                 the paths of hands (red right, blue left), feet (orange, green) and hips (gray)      --ghost 3  that many fainter figures in between
//   --focus wristR --zoom 4     close up: hips, head, neck, shoulderR, elbowR, wristR, hipR, kneeR, ankleR, toeR
//   --go                    the figure moves along the ground instead of the ground under it       --curves knee,elbow,hip,...  angles below ("all" for all)
//   --near 1.2              in the game: also what is within that many metres, such as the bench, the wheel, the club
//   --look '{"top":"hoodie"}'   clothes of the player     --with file.ts  a module of yours, given to the code as X (it may export things(), title(code), length(code))     --cols 2  rows side by side     --numbers  prints the angles
//   --faults                no pictures (the first word is ignored): a line for each, with pops, bent and folded joints, arms in the body, heads turned too far, sliding feet (tests/sim/faults.mjs); with --crowd also everybody near the player
//   --who -226,201,1.5      in the game: whoever is nearest to that place of the world (after so many seconds) instead of the player
// What is under the floor is magenta. The marks on the ground move with it, 25 cm apart: a foot that carries weight keeps its mark.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/strip`, args = process.argv.slice(2);
if (args.length < 2) { console.log('usage: node tests/tools/strip.mjs out.png [options] what ...  (see the top of the file)'); process.exit(1); }
const w = args.indexOf('--with'), mine = w < 0 ? null : resolve(args.splice(w, 2)[1]);
const given = { name: 'with', resolveId: (id) => (id === 'virtual:with' ? '\0with' : null), load: (id) => (id === '\0with' ? (mine ? `export * from ${JSON.stringify(mine)};` : 'export {};') : null) };
await build({ root, configFile: false, logLevel: 'error', publicDir: false, plugins: [given], ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { strip: `${root}/tests/sim/strip.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/strip.mjs`, ...args], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
