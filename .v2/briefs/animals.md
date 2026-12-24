# Builder "animals": how every animal moves

Movement is the weakest part of V1. Two other builders do the people. You do every animal: the city animals (`src/landmarks/animals/*`: pigeons, gulls, geese, mallards,
squirrels, rabbits, dogs, cats, a coyote, raccoons and what else is there), the zoo (`src/landmarks/zoo/*`: 27 kinds, farm, carousel animals, seals, penguins), and the goat one can ride (`src/landmarks/hunt/goat.ts`), the swans.

1. Look first. Make a small film-strip tool that needs no browser (see `tests/tools/sketch.mjs`, `tests/sim/sketch.mjs`): N moments of one animal in a row, side and three-quarter view, ground line, paths of the feet. Make strips of every kind and every
   behaviour, judge each against what the real animal does, and write a table: kind, behaviour, what is wrong, how much it shows, how often a player sees it. Start with what is seen most: pigeons, dogs on a leash, squirrels, gulls, geese, ducks.
2. Rebuild the gaits properly:
   - footfall by kind and speed: walk (four beats, lateral sequence), trot (diagonal pairs), pace for giraffe and camel, canter and gallop (gathered and stretched phases, the spine bends), bound of squirrel and rabbit (hind feet land ahead of the front feet), the heavy
     roll of the bear, the knuckle walk of apes if there are any, the waddle of geese, ducks and penguins, the pigeon's walk with the head held still in space and then thrust forward, one step per thrust, hopping of small birds.
   - feet stand still on the ground while they carry weight; stride and pace follow the real speed; legs bend at the right joints in the right direction (hock, stifle, elbow, wrist); shoulders and hips rise and fall; head and neck balance; ears, tail and belly follow a little late.
   - starting, stopping and turning with steps, not gliding or spinning; feet on slopes and curbs.
   - flight: flapping with a real wing path (down and forward, up and folded), takeoff with a jump, gliding, banking, landing with braking wings and stretched legs; gulls soar into the wind; pigeons clatter up as a flock and land one after the other.
   - water: ducks and geese paddle with a wake, dive tail-up; seals and the polar bear glide with a body wave.
3. Life between the gaits: standing is never frozen. Breathing, looking around, scratching, shaking, preening, grazing, pecking in quick series, sniffing, stretching, lying down and getting up, a dog that pulls and looks back at its person, a squirrel that sits up with folded paws and flicks its tail.
   Reactions to the player: watch, step aside, flee in a believable way, and calm down again. Each animal has its own small rhythm so that no two move together.
4. The mesh may be improved where a shape stands in the way of the movement or is plainly wrong for the kind (a giraffe's shoulder line, a goose's neck). Low-poly style stays. Budgets stay as they are; most of this is done in shaders today: keep it if it is good enough, or compute poses on the CPU for the few near ones and send bones in a
   texture. Phones must cope.
5. Zoo guests and dog walkers are people and belong to the others; the leash and where the dog walks are yours.

Prove it with strips before and after for every kind, numbers for foot slide and cost, and a browser picture of each group in the scene. Suites: `tests/sim/{animals,zoo}.sim.mjs`, `tests/browser/{animals,zoo*}.cjs`. Extend them with checks on slide and on footfall order.
