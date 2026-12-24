import type { Save } from '../../core/save';
import type { Pastime } from '../../game/games';
import type { News } from '../../game/news';
import type { Quest } from '../../game/quests';
import type { Print } from './prints';

/** Everything the paper can write, and what has to be true for it. Plain words and numbers, no graphics: the suite prints hundreds of them.
 *  A quest or game that is not listed here still gets into the paper: with its line in `g.news`, or a plain sentence made of its name. */

export interface Course { id: string; slot: string; name: string; kind: string; medals: readonly number[]; x: number; z: number }
/** What is there to be written about, right now. */
export interface Desk { quests: readonly Quest[]; games: readonly Pastime[]; courses: readonly Course[]; news: readonly News[]; fish: readonly { id: string; name: string }[]; hoods: number; places: number; year: number }

/** Something the player did. `key` is another one with every new number, so an old best and a new one are two pieces of news. `w` is how much it is: 1 small, 2 usual, 3 great. */
export interface Fact { id: string; key: string; at: number; w: number; head: string; story: string; print: Print }

/** Its headline, two lines below it, its picture. And the small ad while it is not done. */
interface Piece { head?: string | ((d: Save) => string); story: string; print: Print; ad?: string; w?: number }

const ORDINAL = ['no', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
const n0 = (n: number) => Math.round(n).toLocaleString('en-US'), clock = (s: number) => { const t = Math.round(s * 10) / 10, m = Math.floor(t / 60); return `${m}:${(t - m * 60).toFixed(1).padStart(4, '0')}`; };
const s = (n: number, one: string, more = `${one}S`) => `${n0(n)} ${n === 1 ? one : more}`;
export const nth = (n: number) => ORDINAL[n] ?? `${n0(n)}th`;

/** Quests, by id. Those of modules that bring a headline of their own need only the story and the picture. */
export const QUEST: Record<string, Piece> = {
  homerun: { head: 'BALL LEAVES PARK. NOBODY ASKED IT TO.', story: 'It went over the wall at Clark and Addison without a ticket. The ivy declined to comment.', print: 'ball', ad: 'BATTER wanted, corner of Clark and Addison. Pitcher has all day.', w: 3 },
  lride: { head: 'PASSENGER GETS ON, GETS OFF. SYSTEM WORKS.', story: 'The train arrived, and then it left. Officials called it a coincidence.', print: 'train', ad: 'SEAT by the window, one stop or more. Upstairs, any L station.' },
  zoo: { head: 'TEN ANIMALS GREETED. TWO GREETED BACK.', story: 'The rest are considering it. The zoo is free and so, says the gorilla, is the opinion.', print: 'lion', ad: 'COMPANY sought by several animals. Free admission. Say hello, mean it.', w: 3 },
  hotdog: { head: 'CUSTOMER ORDERS CORRECTLY. STAFF SHAKEN.', story: 'Seven toppings, none of them red. The window on Clark Street went quiet for almost a second.', print: 'dog', ad: 'HOT DOGS, Clark Street, late. Think before you speak.' },
  trail606: { head: 'TRAIL HAS TWO ENDS, LOCAL CONFIRMS', story: 'The old railroad was crossed from one end to the other. It is just as long the other way.', print: 'bike', ad: 'FOUND: 1.7 miles of railroad without a train. Start at either end.' },
  movie: { head: 'CURTAIN OPENS. AUDIENCE OF ONE STAYS.', story: 'The film on Southport was seen by somebody who had not brought a telephone. The organ was moved.', print: 'film', ad: 'ONE SEAT, red, folds. Southport Avenue. Curtain goes up if you wait.' },
  dibs: { head: 'LAWN CHAIR RETURNED. NEWPORT AVENUE SLEEPS AGAIN.', story: 'It had been gone for the length of one gust. Nobody parked there. Nobody would have dared.', print: 'chair', ad: 'LOST: lawn chair, folding. Knows its parking space. Newport Avenue.' },
  buoys: { head: 'TEN BUOYS PASSED ON PROPER SIDE', story: 'Red on the right, green on the left. The harbor has asked for the method in writing.', print: 'boat', ad: 'TEN BUOYS off Belmont Harbor would like to be passed correctly for once.' },
  rings: { head: 'LOW FLIER COUNTED OVER SOUTH POND', story: 'Eleven rings, one pilot, no wings. The ducks have filed a joint statement.', print: 'rings', ad: 'ELEVEN RINGS, gold, too large for any finger. Over South Pond.' },
  sprint: { head: 'CYCLIST REACHES BEACH BEFORE THOUGHT DOES', story: 'Oak Street to the beach house in under two minutes. The lake kept up for a while.', print: 'bike', ad: 'BICYCLE will carry one person north along the lake, fast. Oak Street Beach.' },
  talk: { head: 'TEN NEIGHBORS SPOKEN TO. ALL SURVIVED.', story: 'Subjects were the weather, the parking and the weather. Several said more than they had planned.', print: 'talk', ad: 'CONVERSATION, slightly used. Look for the small speech marks.' },
  fish1: { head: 'FISH MEETS LOCAL. BRIEF ENCOUNTER.', story: 'It was in the water, then it was not, then it was again. It has told everybody down there.', print: 'fish', ad: 'STAND STILL near water for a minute. We will do the rest. The fish.' },
  fish5: { head: 'FIVE KINDS OF FISH FOOLED BY SAME PERSON', story: 'They do not talk to each other, experts say. It may be time they did.', print: 'fish', ad: 'FISH of all kinds seek variety. We are not all in the same water.' },
  hoods: { head: 'LOCAL HAS NOW BEEN EVERYWHERE. FEET CONCUR.', story: 'Every neighborhood on the map has been stood in. Each one claims to be the best. Each one is right.', print: 'map', ad: 'NEIGHBORHOODS, several, never visited. Walk in, no appointment.', w: 3 },
  places: { head: 'EVERYTHING SEEN. CITY ASKED TO ADD MORE.', story: 'All places on the map have had the same visitor. The visitor has started again from the top.', print: 'skyline', ad: 'STARS on the map, still white. Turn red when visited.', w: 3 },
  snowball: { head: 'HOME RUN IN SNOW. BALL FOUND IN APRIL.', story: 'Nobody had told the pitcher that the season was over. Nobody had told the batter either.', print: 'ball', ad: 'OPEN ALL WINTER. We never lock up and nobody ever asks. Bring gloves.', w: 3 },
  heave: { head: 'SHOT TRAVELS THROUGH THREE ZIP CODES, GOES IN', story: 'It left the hand on a Tuesday, a witness says. It came down through the net. Witnesses sat down.', print: 'hoop', ad: 'TOO FAR, they all say. How would they know?' },
  shaken: { head: 'TRAIN SHAKES RIM. BALL GOES IN ANYWAY.', story: 'The shooter says it was planned. The train says it was on time. We believe neither.', print: 'hoop', ad: 'STEADY HAND wanted for something that does not hold still.' },
  kings: { head: 'FIVE PAIRS SENT HOME WITH SAND IN SHOES', story: 'The net at North Avenue Beach has not changed sides once. Joss calls it a good start.', print: 'volley', ad: 'PARTNER for beach volleyball. Joss will do the talking. North Avenue Beach.' },
  'bags-all': { head: 'NINE SETS OF BAGS CHANGE HANDS', story: 'The regulars had never lost, all nine say. They would like their corn back.', print: 'bags', ad: 'BAGS, nine sets, not for sale. Can be won. Ask at any two boards.', w: 3 },
  aces: { head: 'EVERY HOLE FINISHED IN ONE. WINDMILL RESIGNS.', story: 'There is a star on every sign now. The course is considering a tenth hole, further away.', print: 'golf', ad: 'SIGNS at mini golf would look better with a star. One stroke each.', w: 3 },
  solo: { head: 'SEAPLANE COMES BACK IN ONE PIECE', story: 'Once around and down again, on the wet side of the shore. Lucille opened her eyes at the end.', print: 'plane', ad: 'PILOT wanted. The plane knows the way. Jetty north of North Avenue Beach. L.' },
  glovework: { head: 'FIVE BALLS CAUGHT BY SAME GLOVE. GLOVE TIRED.', story: 'They all came over the wall without looking. Not one of them touched the street.', print: 'glove', ad: 'BASEBALLS, used once, falling. Outside the ballpark. Bring a glove.' },
  sender: { head: 'HOME RUN RETURNED TO SENDER. NO POSTAGE.', story: 'It belonged to the visitors, and now it does again. The block applauded from its folding chairs.', print: 'ball', ad: 'WE DO NOT KEEP THEIRS. The block.' },
  smallball: { head: 'SCOREBOARD HIT FOR SECOND TIME SINCE 1951', story: 'It takes a smaller ball. The scoreboard has been asked how it feels and shows a 1.', print: 'golf', ad: 'IT HAS BEEN DONE ONCE, in 1951. Not with what you think.', w: 3 },
  gapbus: { head: 'CITY BUS CROSSES RIVER WITHOUT BRIDGE', story: 'It was ahead of schedule on the other side. Transfers are valid.', print: 'jump', ad: 'STOSH says a cab is easy. Something longer, says Stosh.' },
  perpetual: { head: 'BRASS BAND FOLLOWS ITSELF. NO END IN SIGHT.', story: 'It is still playing. Whoever was in front has gone home.', print: 'band', ad: 'WE GO WHERE YOU GO. Think about what that means. 18 musicians.' },
  echo: { head: 'ROUND FINISHED. THIS PAPER ARRIVED.', story: 'Old Town had something to read with its coffee. That something was this. We are touched.', print: 'papers', ad: 'CARRIER wanted by this paper. Bike is provided, dog is not ours. Old Town.' },
  // These bring a headline and an ad of their own.
  rush: { story: 'The line reached Clark Street and then it did not. Most of them said please.', print: 'dog' },
  gap: { story: 'The bridge was up at the time. The meter was running all the way across.', print: 'jump', w: 3 },
  booth: { story: 'Four pictures for a quarter, and one person too many in the last. Somebody was glad to be seen.', print: 'booth' },
  bottle: { story: 'Every night there is a dark shore over there. For once it was not. It is forty miles.', print: 'bottle', w: 3 },
  table: { story: 'The office on top of The Robey says everything is where it belongs. It did not say whose office.', print: 'skyline', w: 3 },
  moo: { story: 'Four stools, three players, one very long pause. The cards were still warm.', print: 'cards' },
  derby: { story: 'Ten outs is all one gets. The neighbors say it was enough for the afternoon.', print: 'ball' },
  nine: { story: 'They came one after the other and went the same way. The batter stayed.', print: 'ball' },
  haircut: { story: 'The chair on Division Street went up and down again. The machine in the back was in good voice.', print: 'pinball' },
  dryer: { story: 'They had not seen each other since a Tuesday in a warm place. They are doing well.', print: 'sock' },
  seventeen: { story: 'All of them are back in the pool and none of them is sorry. The latch has been spoken to.', print: 'seal', w: 3 },
  eighteen: { story: 'One bark went out and one came in. The zoo has left a light on.', print: 'seal' },
  parade: { story: 'It took one person to cross at the light. Eighteen others had been waiting for that.', print: 'band', w: 3 },
  ruth: { story: 'She had not lost since 1994. She has asked to see the board again. She has asked twice.', print: 'hen', w: 3 },
  shorthanded: { story: 'No gloves, a ball like a melon, and still somebody came. Three parks can play again.', print: 'ball' },
  double: { story: 'Left and right have met on a street where most things have. They are the same size.', print: 'boots' },
  wedding: { story: 'The guests were on time, all of them, by way of the wall. There was cheese.', print: 'ring' },
  fourteen: { story: 'Those who looked up saw a building with nothing on. Then all of it came back.', print: 'tower', w: 3 },
  rope: { story: 'Two ropes, one pair of shoes, and a street number for every jump.', print: 'rope' },
  records: { story: 'They had taken other jobs. Every one of them can still carry a tune.', print: 'record' },
  extra: { story: 'It lasted a few minutes and nobody said a word. That was the idea.', print: 'film', w: 3 },
  // On their way while this was written.
  flatcar: { story: 'NOT IN SERVICE, said the board, and it stopped anyway. Nobody aboard wanted to get off.', print: 'train' },
  cards: { story: 'It was the right card. The cook has seen this before and went on with the eggs.', print: 'cards' },
  benches: { story: 'The bench had been waiting for some time. The plate is brass, the wood is not.', print: 'bench' },
  window: { story: 'Four games were played through a pane of glass. The other side was very good.', print: 'window' },
  snowman: { story: 'It had always wanted to see the beach. It asked for a towel.', print: 'snowman' },
  walk: { story: 'He had stood at the same corner for years. Drivers waited, for once, without being told.', print: 'walk', w: 3 },
  july: { story: 'One parking space reported grass. By morning it was a parking space again.', print: 'chair', w: 3 },
  thirteen: { story: 'The clock struck once more than usual. Whoever used the minute has not said what for.', print: 'clock', w: 3 },
  zero: { story: 'They met on a scoreboard, late. It had taken 108 years to introduce them.', print: 'board' },
  siren: { story: 'People stood in the street in slippers. Somebody mentioned the South Side, and they went back to bed.', print: 'siren' },
  postcards: { story: 'All of them had the right number on them. The street had moved on.', print: 'post' },
  flag: { story: 'Four stars in a row, two blue lines, and one had only to stand high enough.', print: 'flag', w: 3 },
  five: { head: 'NUMBER FIVE ANNOUNCED. OTHER FOUR MAKE ROOM.', story: 'The frame had been empty for years. Somebody had only to keep looking.', print: 'flag', ad: 'VACANCY, one, fifth of its kind. All applicants so far were crossed out.', w: 3 },
};

/** Best results, by id. `head` and `story` get the number. */
interface Record_ { head: (n: number) => string; story: string; print: Print; ad: string }
export const BEST: Record<string, Record_> = {
  homer: { head: (n) => `${n0(n)} FEET. BALL STILL MISSING.`, story: '“It came through here quite fast,” says a neighbor. The window on the third floor was open, luckily.', print: 'ball', ad: 'PITCHER, tireless, throws to anybody. Home plate, any afternoon.' },
  derby: { head: (n) => `${s(n, 'HOME RUN')} IN ONE DERBY`, story: 'Ten outs is all one gets.', print: 'ball', ad: 'TEN OUTS, use them well. The ballpark.' },
  nine: { head: (n) => `NINE PITCHERS, ONE BATTER, ${s(n, 'BASE')}`, story: 'They came one after the other and went the same way.', print: 'ball', ad: 'NINE PITCHERS seek one batter.' },
  fishderby: { head: (n) => `${s(n, 'INCH', 'INCHES')} OF FISH IN FOUR MINUTES`, story: 'They were measured, thanked and let go. One of them asked for a second opinion.', print: 'fish', ad: 'FOUR MINUTES, one ruler, any fish. See the boards at the water.' },
  tennis: { head: (n) => `BALL CROSSES NET ${s(n, 'TIME')}, THEN HAS ENOUGH`, story: 'Both players say they could have gone on. The ball has asked for a week off.', print: 'racket', ad: 'TENNIS, somebody to hit with. No talking about the wind.' },
  'tennis-points': { head: (n) => (n > 1 ? `${n0(n)} WINS IN A ROW. REGULARS BLAME SUN.` : 'TENNIS MATCH WON. LOSER BLAMES SUN.'), story: 'The sun was behind them. We checked.', print: 'racket', ad: 'OPPONENT for tennis, for points. Excuses are welcome.' },
  pickle: { head: (n) => (n > 1 ? `PICKLEBALL: ${n0(n)} WINS, NO PICKLES` : 'PICKLEBALL WON. STILL NO PICKLES.'), story: 'The sport is not about them, a spokesperson explained once more.', print: 'racket', ad: 'PICKLEBALL. No, there are none. People ask every time.' },
  hoops: { head: (n) => `${s(n, 'BASKET')}${n > 1 ? ' IN A ROW' : ''}. NET ASKS FOR REST.`, story: 'It was somebody in ordinary shoes. The regulars looked at their own.', print: 'hoop', ad: 'BALL, orange, bounces. Several courts. The rim is not as small as it looks.' },
  crates: { head: (n) => `${n0(n)} OF 30 FROM FIVE CRATES`, story: 'Milk was not involved. The rack was empty before the siren was.', print: 'hoop', ad: 'FIVE CRATES, five balls each. Must go today.' },
  goat: { head: (n) => `${s(n, 'REGULAR')} BEATEN AT OWN GAME`, story: 'They had said they would let anybody play. They have not repeated it.', print: 'hoop', ad: 'GOAT. Not the animal. Whatever I shoot, you shoot.' },
  volley: { head: (n) => (n === 1 ? 'PAIR DEFEATED ON BEACH. SAND BLAMED.' : `${n0(n)} PAIRS LOSE TO SAME TWO PEOPLE`), story: 'The winners stayed on, which is the rule. The line for the shower was long.', print: 'volley', ad: 'WINNERS STAY ON. Net at North Avenue Beach.' },
  bags5: { head: (n) => `${n0(n)} POINTS IN FIVE TURNS. CORN SURVIVES.`, story: 'Four bags a turn, one hole, no luck, says the thrower. A little luck, says the board.', print: 'bags', ad: 'THROW SMALL BAGS at a hole. That is all it is. That is a lot.' },
  minigolf: { head: (n) => `NINE HOLES IN ${n0(n)}. PUTTER INNOCENT.`, story: 'The ball went round everything it was meant to go round, and then one thing more.', print: 'golf', ad: 'NINE HOLES, all small. Hut near Diversey Harbor.' },
  drive: { head: (n) => `BALL HIT ${n0(n)} YARDS. NOBODY WENT AFTER IT.`, story: 'There is a cart for that. It has a cage around it and a driver who hums.', print: 'golf', ad: 'HIT IT AS FAR AS YOU LIKE. We pick it up. Driving range, Diversey.' },
  pins: { head: (n) => `TEN BALLS, ${n0(n)} POINTS, SEVERAL FLAGS NERVOUS`, story: 'The flags are there to be aimed at. They were told so when they took the job.', print: 'golf', ad: 'FLAGS, colorful, standing far apart. Ten balls to say hello.' },
  ninth: { head: (n) => `323 YARDS IN ${n0(n)}. LAKE ON THE LEFT, DRY.`, story: 'The last hole by the lake is the one that everybody tells about at home. Now it is true.', print: 'golf', ad: 'ONE HOLE, long, with a view of the lake. Do not visit the lake.' },
  skips: { head: (n) => (n > 1 ? `STONE SKIPS ${n0(n)} TIMES, SINKS. SERVICE SATURDAY.` : 'STONE SKIPS ONCE, SINKS. IT TRIED.'), story: 'It was flat and it was gray and it had never seen the water from above.', print: 'stone', ad: 'STONES, flat, by the pile. Throw low. The ducks have been told.' },
  sixteen: { head: (n) => `${s(n, 'RUN')} IN SIXTEEN-INCH SOFTBALL. FINGERS COUNTED.`, story: 'No gloves are worn, as every bent finger in the city can explain.', print: 'ball', ad: 'SIXTEEN INCHES around, softer than it looks, not by much. Four parks.' },
  landing: { head: (n) => `SEAPLANE LANDS, ${n0(n)} POINTS OF 100. LAKE SCORES REST.`, story: 'There is a star on the water, and the aim is to come down on it. In that order.', print: 'plane', ad: 'STAR, on the water, good for landing on. Bring floats.' },
  stunts: { head: (n) => `SIXTY SECONDS OF LOOPS: ${n0(n)} POINTS`, story: 'The gulls gave up counting. One of them has asked about lessons.', print: 'plane', ad: 'ONE MINUTE of sky over the lake. Use both sides of the plane.' },
  hawk: { head: (n) => `${s(n, 'POINT')} CAUGHT ON WAVELAND AVENUE`, story: 'The ball comes out, somebody runs, and a folding chair falls over. It has always been like that.', print: 'glove', ad: 'FOLDING CHAIR, view of a wall, balls included. Waveland Avenue.' },
  strikeout: { head: (n) => `${s(n, 'BATTER')} RETIRED BY SCHOOL WALL`, story: 'There is a box in chalk and a rubber ball. Everything else is an argument.', print: 'glove', ad: 'WALL, brick, with a box on it. Rubber ball. Three strikes as usual.' },
  loop: { head: (n) => `TRAIN OF ${s(n, 'CAR')} CLIMBS BUILDING`, story: 'It was made of windows and ran after dark. It did not stop at the 14th floor.', print: 'tower', ad: 'WINDOWS wanted, on and off.' },
  papers: { head: (n) => `CARRIER EARNS $${(n / 100).toFixed(2)}. DOG UNIMPRESSED.`, story: 'Old Town had its paper, some of it on the roof. “The dog is fine,” writes a student.', print: 'papers', ad: 'CARRIER wanted by this paper. Tips are yours, windows are too. Old Town.' },
  cards: { head: (n) => `${s(n, 'CARD')} ON WALL OF DINER. NO GLUE WAS USED.`, story: 'They were thrown from the counter and stayed where they landed. The soup was moved.', print: 'cards', ad: 'CARDS, thrown, stick to brick. We have seen it.' },
  pinball: { head: (n) => `SILVER BALL SCORES ${n0(n)} ON DIVISION STREET`, story: 'It went up, it rang, it came down. The barber has seen worse.', print: 'pinball', ad: 'SILVER BALL seeks two good fingers.' },
  rush: { head: (n) => `${s(n, 'DOG')} IN ONE SHIFT. NOBODY SENT TO HOSPITAL.`, story: 'The line reached Clark Street and then it did not.', print: 'dog', ad: 'NIGHT HELP wanted.' },
  rope: { head: (n) => `JUMPER REACHES ${n0(n)} NORTH WITHOUT LEAVING PARK`, story: 'Two ropes, one pair of shoes, and a street number for every jump.', print: 'rope', ad: 'THIRD for double Dutch.' },
  gap: { head: (n) => `CAB CROSSES ${n0(n)} FT OF RIVER. BRIDGE NOT INVOLVED.`, story: 'The meter was running all the way across.', print: 'jump', ad: 'CAB, orange, free to whoever can stop it.' },
  ruth: { head: (n) => (n > 0 ? `${s(n, 'GAME')} AGAINST HEN, NONE LOST` : 'HEN WINS'), story: 'She takes her time, which is easy when it is all one has.', print: 'hen', ad: 'HEN seeks challenger.' },
};

/** Races, by what one races in. */
const RACE: Record<string, { head: (name: string, t: string) => string; story: string; print: Print }> = {
  water: { head: (n, t) => `${n}: ${t}. LAKE STILL MOVING.`, story: 'The clock was stopped by hand. The wake reached the wall some time later and was not counted.', print: 'boat' },
  air: { head: (n, t) => `${n}: ${t}, SAYS CLOCK. TOO FAST, SAY GULLS.`, story: 'The pilot took every gate and left them where they were. This is preferred.', print: 'plane' },
  foot: { head: (n, t) => `${n}: ${t} ON TWO FEET`, story: 'No engine was used. Several were passed.', print: 'bike' },
  road: { head: (n, t) => `${n}: ${t}. NO TICKETS, SOMEHOW.`, story: 'The street was closed for it. It is open again and would like to be left alone.', print: 'bike' },
};
/** Small ads for races, by course and then by kind. */
const RACE_AD: Record<string, string> = { water: 'SEVERAL BOATS would like to know which one is faster. So would we.', air: 'GATES in the air, wide open, all of them. Somebody should go through.' };

/** From about here on one is somewhere near a secret: the ad gets into the boxes close by. Only the paper knows, and it says nothing. */
export const NEAR: Record<string, readonly [number, number]> = { snowball: [-477, -3104], heave: [-2300, 300], shaken: [-1000, 900], sender: [-455, -3230], smallball: [-477, -3104], fourteen: [2067, 655], gapbus: [-1173, 321], perpetual: [1157, -612], haircut: [1500, 1796], eighteen: [1295, -184], wedding: [-2700, -2563], booth: [-2288, 1100], double: [-700, -3700], window: [-307, -2233], snowman: [828, -2669], walk: [-1161, -3008], thirteen: [711, -3533], siren: [-541, -3235], flag: [611, 641], five: [-1547, -3219] };

const upper = (t: string) => t.toUpperCase();
/** A headline of another module, with its own full stop and no surprises in it. */
const clean = (t: string) => t.replace(/\s+/g, ' ').replace(/'([^']*)'/g, '“$1”').replace(/"([^"]*)"/g, '“$1”').trim();
const good = (t: unknown): t is string => typeof t === 'string' && t.trim().length > 3 && !/undefined|null|NaN|\[object/.test(t);
export const isDone = (d: Save, K: Desk, id: string) => (K.quests.some((q) => q.id === id) ? !!d.quests[id] : d.best[id] !== undefined);
const known = (K: Desk, id: string) => K.quests.some((q) => q.id === id) || K.games.some((p) => p.id === id);
/** When a best result or anything else that has no date of its own happened: a stamp of `watch` in echo.ts. */
export const STAMP = 'echo:at:';

/** Everything there is to tell about this save. */
export function facts(d: Save, K: Desk): Fact[] {
  const out: Fact[] = [], when = (id: string) => d.counts[STAMP + id] ?? 0, put = (f: Fact) => { if (good(f.head) && !out.some((o) => o.key === f.key)) out.push(f); };
  const own = (id: string): string | null => { const n = K.news.find((e) => e.id === id); if (!n) return null; try { const t = typeof n.head === 'function' ? n.head(d) : n.head; return good(t) ? clean(t) : null; } catch { return null; } };
  for (const q of K.quests) {
    const at = d.quests[q.id]; if (!at) continue;
    const p = QUEST[q.id], h = own(q.id) ?? (typeof p?.head === 'function' ? p.head(d) : p?.head) ?? `${upper(q.name)}: SOMEBODY DID IT`;
    // A game with the same name has news of its own as soon as its best result falls again.
    put({ id: q.id, key: `q:${q.id}`, at, w: p?.w ?? (q.xp >= 300 ? 3 : 2), head: h, story: p?.story ?? 'Witnesses were few and said little. The rest is in the journal.', print: p?.print ?? 'skyline' });
  }
  for (const g of K.games) {
    const v = d.best[g.id], p = BEST[g.id]; if (v === undefined || !Number.isFinite(v) || v <= 0) continue;
    const medal = g.medals ? g.medals.filter((m) => (g.low ? v <= m : v >= m)).length : 0, at = when(g.id);
    if (d.quests[g.id] && at - d.quests[g.id] < 60000) continue;
    const h = p ? p.head(v) : own(g.id) ?? `${upper(g.name)}: ${upper(g.say(v))}`;
    put({ id: g.id, key: `b:${g.id}:${v}`, at, w: medal > 2 ? 3 : medal ? 2 : 1, head: h, story: p?.story ?? 'A new best, says the board. The board has been right before.', print: p?.print ?? 'medal' });
  }
  for (const c of K.courses) {
    const v = d.best[c.slot]; if (v === undefined || !(v > 0)) continue;
    const medal = c.medals.filter((m) => v <= m).length, r = RACE[c.kind] ?? RACE.road;
    put({ id: c.slot, key: `r:${c.id}:${v}`, at: when(c.slot), w: medal > 2 ? 3 : medal ? 2 : 1, head: r.head(upper(c.name), clock(v)), story: r.story, print: r.print });
  }
  for (const [id, name] of [['buoys', 'HARBOR SLALOM'], ['rings', 'RING RUN'], ['sprint', 'LAKEFRONT SPRINT'], ['trail606', 'THE 606']] as const) {
    const v = d.best[id]; if (!(v > 0) || !d.quests[id] || when(id) - d.quests[id] < 60000) continue;
    put({ id, key: `b:${id}:${v}`, at: when(id), w: 1, head: `${name} IN ${clock(v)}. PREVIOUS BEST UPSET.`, story: 'It was the same person both times. They are not speaking.', print: QUEST[id].print });
  }
  const H = d.hoods.length, P = d.places.length;
  if (H > 1 && !d.quests.hoods) put({ id: 'hoods', key: `n:hoods:${H}`, at: when('hoods'), w: H % 5 ? 1 : 2, head: `LOCAL FINDS ${upper(nth(H))} NEIGHBORHOOD. REST OF CITY STILL OUT THERE.`, story: `${H} of ${K.hoods} by our count. It was there all along, say the people who live in it.`, print: 'map' });
  if (P > 4 && !d.quests.places) put({ id: 'places', key: `n:places:${P}`, at: when('places'), w: P % 10 ? 1 : 2, head: `${n0(P)} PLACES VISITED. POSTCARDS NOT RECEIVED.`, story: `That leaves ${n0(Math.max(0, K.places - P))}. They are not going anywhere.`, print: 'skyline' });
  const kinds = Object.entries(d.fish.kinds).map(([id, f]) => ({ id, name: K.fish.find((k) => k.id === id)?.name, f })).filter((e) => e.name && e.f?.len > 0);
  for (const { id, name, f } of kinds) put({ id: `fish:${id}`, key: `f:${id}:${f.len}`, at: f.at || 0, w: f.len >= 30 ? 2 : 1, head: `${n0(f.len)}-INCH ${upper(name!)} LANDED, MEASURED, INSULTED`, story: f.n > 1 ? `It was one of ${n0(f.n)}. The others were smaller and are glad of it.` : 'It is back in the water. It wants it known that it was winter weight.', print: 'fish' });
  if (d.fish.junk.boot) put({ id: 'junk:boot', key: 'j:boot', at: 0, w: 1, head: 'ANGLER LANDS BOOT. SIZE ELEVEN, PUT UP NO FIGHT.', story: 'It was wet, it was alone, and it was a left one. It has been kept.', print: 'boots' });
  if (d.fish.landed > 24) put({ id: 'fish:n', key: `j:fish:${Math.floor(d.fish.landed / 25)}`, at: 0, w: 1, head: `${n0(d.fish.landed)} FISH CAUGHT BY ONE PERSON. FISH WANT NAME.`, story: `${n0(d.fish.lost)} others got away and talk of nothing else.`, print: 'fish' });
  const km = Object.values(d.far).reduce((a, b) => a + (b > 0 ? b : 0), 0) / 1609.34, foot = (d.far.foot ?? 0) / 1609.34;
  if (km >= 26) put({ id: 'far', key: `m:${Math.floor(km / 25)}`, at: 0, w: 1, head: `${n0(km)} MILES COVERED WITHOUT LEAVING NORTH SIDE`, story: 'That would have reached Milwaukee at some point. Nobody seems to have wanted that.', print: 'map' });
  if (foot >= 5) put({ id: 'foot', key: `w:${Math.floor(foot / 5)}`, at: 0, w: 1, head: `PEDESTRIAN WALKS ${n0(foot)} MILES. SHOES SPEAK OUT.`, story: '“We were told it was around the corner,” says the left one.', print: 'boots' });
  if (d.door) put({ id: 'door', key: 'k:door', at: when('door'), w: 3, head: `GOAT ADMITTED AFTER ${K.year - 1945} YEARS. HAD TICKET WHOLE TIME.`, story: 'There was a small door, and it had three locks. The usher of 1945 could not be reached.', print: 'goat' });
  else if (d.keys.length) put({ id: 'keys', key: `k:${d.keys.length}`, at: when('keys'), w: 2, head: d.keys.length > 1 ? `${upper(['', '', 'two', 'three'][Math.min(3, d.keys.length)])} OLD KEYS FOUND. DOOR HAS NOT COME FORWARD.` : 'OLD KEY FOUND. DOOR HAS NOT COME FORWARD.', story: 'It is too old for any lock we know. Somebody has been waiting on the other side of something.', print: 'key' });
  if (d.counts['met:casimir']) put({ id: 'casimir', key: 'p:casimir', at: 0, w: 1, head: 'OLD ANGLER REPORTS CONVERSATION', story: 'It was short. He called it a long one.', print: 'fish' });
  if ((d.counts.animals ?? 0) > 2 && !d.quests.zoo) put({ id: 'animals', key: `n:animals:${d.counts.animals}`, at: 0, w: 1, head: `${s(d.counts.animals, 'ANIMAL')} GREETED AT ZOO`, story: 'Those who were not greeted have noticed.', print: 'lion' });
  return out;
}

/** For somebody who has done nothing at all. Page 2 is empty. */
export const NOTHING: Fact = { id: 'nothing', key: '0', at: 0, w: 0, head: 'NOTHING HAPPENED', story: 'Full report on page 2.', print: 'nothing' };
/** What stands in the smaller places until the player has done enough. All of it is so. */
export const FILLER: readonly Omit<Fact, 'at' | 'w'>[] = [
  { id: 'a', key: 'x:lake', head: 'LAKE STILL THERE', story: 'It was seen this morning, to the east, as usual.', print: 'boat' },
  { id: 'b', key: 'x:wind', head: 'WIND BLAMED FOR HAIR', story: 'It had no comment and then a great deal.', print: 'chair' },
  { id: 'c', key: 'x:pigeon', head: 'PIGEON WALKS TO WORK', story: 'It could have flown. It wanted to think.', print: 'hen' },
  { id: 'd', key: 'x:train', head: 'TRAIN ARRIVES, DOORS OPEN', story: 'People got off. Others got on. It balanced.', print: 'train' },
  { id: 'e', key: 'x:park', head: 'PARKING SPACE SEEN', story: 'It was gone when our reporter had turned round.', print: 'chair' },
];

export interface Ad { id: string; text: string; x?: number; z?: number; secret: boolean }
/** The small ads that make sense: things which are there and not done. */
export function ads(d: Save, K: Desk): Ad[] {
  const out: Ad[] = [], add = (a: Ad) => { if (good(a.text) && !out.some((o) => o.id === a.id || o.text === a.text)) out.push(a); };
  if (!d.door) add({ id: 'door', text: 'LOCKS, three, small door, seek old keys. Behind it somebody has been waiting since 1945.', secret: true });
  for (const n of K.news) {
    if (!known(K, n.id) || isDone(d, K, n.id)) continue;
    try { if (n.when && !n.when(d)) continue; } catch { continue; }
    const q = K.quests.find((e) => e.id === n.id) ?? K.games.find((e) => e.id === n.id)!, secret = !!(q as Quest).secret, at = secret ? NEAR[n.id] : undefined;
    add({ id: n.id, text: clean(n.ad), x: at?.[0] ?? q.x, z: at?.[1] ?? q.z, secret });
  }
  for (const q of K.quests) { const p = QUEST[q.id], at = q.secret ? NEAR[q.id] : undefined; if (p?.ad && !d.quests[q.id]) add({ id: q.id, text: p.ad, x: at?.[0] ?? q.x, z: at?.[1] ?? q.z, secret: !!q.secret }); }
  for (const g of K.games) { const p = BEST[g.id]; if (p && d.best[g.id] === undefined && !out.some((o) => o.id === g.id) && !K.quests.some((q) => q.id === g.id)) add({ id: g.id, text: p.ad, x: g.x, z: g.z, secret: false }); }
  for (const kind of ['water', 'air']) { const l = K.courses.filter((c) => c.kind === kind), c = l.find((e) => d.best[e.slot] === undefined); if (c && l.every((e) => d.best[e.slot] === undefined)) add({ id: `races:${kind}`, text: RACE_AD[kind], x: c.x, z: c.z, secret: false }); }
  return out;
}

/** When all is done. */
export const NO_ADS = ['NOTHING left to look for. Look anyway.', 'FOR SALE: this space.', 'THANK YOU. The small ads.', 'WANTED: something new. We are thinking.'];

/** One line that is always true. */
export const TRUE: readonly string[] = [
  'The river flows the other way since 1900.', 'Lake Michigan is not a sea. It has asked us to say so, with waves.', 'The numbers on the houses begin at State and Madison. We do not.', 'Eight blocks are a mile here. Not all of them are short.',
  'There is an L in Chicago. It is short for “elevated.” Some of it is not.', 'The 606 is named for the first three digits of a zip code. It is a trail.', 'North is where the numbers get larger. The lake is on the right.', 'Ketchup is a sauce. That is all we will say.',
  'The North Pole is at 90 degrees. North Avenue is at 1600.', 'Belmont is 3200 North. It has been so since 1909.', 'Tides on Lake Michigan are smaller than two inches. We had blamed them for a sandwich.', 'A mile along the lake is as long as any other mile. It only looks shorter.',
  'The flag of this city has four stars. What looks like a fifth is coffee.', 'Sunrise is in the east, over the lake. Readers in bars may have it the other way round.',
];
/** After the goat was in the paper. */
export const GOAT = 'Yesterday we wrote that the goat was let in. The goat was let out.';

/** On its real date, month and day. */
export const PAST: Record<string, readonly [year: number, line: string]> = {
  '1-2': [1900, 'RIVER TURNED ROUND. ST. LOUIS NOT AMUSED.'], '1-26': [1967, 'SNOW, 23 INCHES. CARS WILL BE BACK IN MARCH.'], '3-4': [1837, 'TOWN IS CITY NOW. MUD UNCHANGED.'], '4-23': [1914, 'FIRST GAME AT CLARK AND ADDISON. IVY LATER.'],
  '5-1': [1893, 'WORLD’S FAIR OPENS. WHEEL NOT READY.'], '6-6': [1892, 'TRAIN RUNS ON STILTS. PASSENGERS LOOK INTO WINDOWS.'], '6-21': [1893, 'WHEEL TURNS AT FAIR, 264 FEET HIGH. SOME LOOK DOWN.'],
  '8-8': [1988, 'LIGHTS ON AT THE BALLPARK. THEN RAIN.'], '10-6': [1945, 'GOAT TURNED AWAY AT BALLPARK. HAD TICKET.'], '10-8': [1871, 'FIRE. MORE WHEN WE HAVE A BUILDING.'], '11-2': [2016, 'TENTH INNING. RAIN. THEN IT HAPPENED.'],
};
