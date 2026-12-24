import type { Game } from '../../game/game';
import { back, bagel, lighthouse, line, mark, mirage, pete, plan, train } from './drawings';
import { CARD, LAST, type Mail } from './mail';
import { PAGE, paper, script, type Sheet, spoken, within } from './paper';
import type { C } from './pencil';
import type { Side } from './view';

/** The mail from Bridgman. Texts are as Winnie wrote them; in `{old|new}` a word was rubbed out and written over. */
export interface Letter {
  /** The first sentence answers what was written, in the order of the answers to the letter before. */
  first?: string[];
  body: string;
  /** What can be written back. The one with `dog` only when somebody has seen where the shoe went. */
  answers: { say: string; dog?: true }[];
  sheet: Sheet;
  draw?: (c: C, y: number) => Iterable<void>;
}
export const LETTERS: Letter[] = [
  {
    body: 'HELLO OVER THERE.\nI am Winnie and I am {ten|nine} and three quarters. I live in Bridgman, Michigan. If you draw a line straight across the lake it hits you. Sorry about the bottle. It was ketchup. Dad says nobody in Chicago will touch it, so you must be brave. Is it true you have a train in the air?',
    answers: [{ say: 'It has legs.' }, { say: 'Yes, and it is loud.' }, { say: 'Yes, and it is late.' }],
    sheet: { seed: 3, stain: [[905, 250, 118]], ketchup: [90, 1005, 15] }, draw: train,
  },
  {
    first: ['LEGS. I told Mrs. Dunn and she made me sit down.', 'Our loudest thing is my brother Pete. He is not in the air, but I have ideas.', 'So is our bus. It is so late it is yesterday\'s.'],
    body: 'Some evenings I can see your city. It floats over the water, and sometimes it hangs upside down. Dad says it is a {mirij|mirage}. I say hello to it anyway. Do you say hello back?',
    answers: [{ say: 'Every evening.' }, { say: 'From tonight on.' }, { say: 'What do I say?' }],
    sheet: { seed: 8, stain: [[60, 640, 150], [220, 820, 60]], holes: 'right' }, draw: mirage,
  },
  {
    first: ['I knew it. I thought it was Pete.', 'I waited up. I am not allowed after 8:30, so if it was later, say it again.', 'Just hello. It is a lake, not the phone.'],
    body: 'Before the first bottle I sent Pete\'s shoe, to see if things get there. The left one. Did it get there? He hops.',
    answers: [{ say: 'A dog has it.', dog: true }, { say: 'No shoe yet.' }, { say: 'Send the other one. Then it is a pair.' }],
    sheet: { seed: 14, stain: [[930, 560, 96]] }, draw: pete,
  },
  {
    first: ['What is the dog called. Does he hop too.', 'It is a slow shoe.', 'He says no. He says I owe him a shoe. He is hopping at me right now.'],
    body: 'We measured the lake at school. It is 54 miles to you. Mr. Abbott says nobody can shout that far. Yesterday at four I shouted BAGEL, because it carries. Did you hear it?',
    answers: [{ say: 'I heard BAGEL.' }, { say: 'I heard AGEL.' }, { say: 'I heard a gull.' }],
    sheet: { seed: 21, stain: [[120, 90, 128], [330, 40, 52]], holes: 'right' }, draw: bagel,
  },
  {
    first: ['', 'The B is heavy. It falls in first.', 'That was me.'],
    body: 'There is something I did not tell you. We are moving to {Ohia|Ohio}. I looked, and there is no Chicago across from it. So I have a plan. Do you have a flashlight?',
    answers: [{ say: 'Yes.' }, { say: 'Yes, a good one.' }, { say: 'What is the plan?' }],
    sheet: { seed: 27, stain: [[840, 1000, 140]] }, draw: line,
  },
  {
    body: 'Any night when it is dark and you can see far. Stand where the water starts and look straight across. I will be on the big dune with Dad\'s second best flashlight. You blink three times, then me. Mr. Abbott says light does 54 miles in no time at all. He says it is the only thing I own that is fast enough.',
    answers: [],
    sheet: { seed: 35, stain: [[80, 1010, 120], [905, 640, 70]] },
  },
];
const BYE = 'Your friend over there, Winnie.', PS = 'P.S. The hat is the lake. The gray part is you.';
export const POSTCARD = 'There is a lake here after all. It is called Erie. I asked what is across from it. Canada. I have sent them the other shoe.';

/** A page with writing on it from the top, and whatever comes below. */
function* page(c: C, sheet: Sheet, text: string, below?: (c: C, y: number) => Iterable<void>, more?: (c: C) => void) {
  paper(c, sheet); yield;
  within(c, sheet); const end = text ? script(c, text, 0, sheet.seed) : 0; yield;
  if (below) yield* below(c, PAGE.top + end * PAGE.line - 34);
  more?.(c); c.restore();
}

/** The sides of a letter, with what the player wrote before. Letters are two pages at most. */
export function sides(n: number, mail: Pick<Mail, 'answer'>): Side[] {
  if (n === CARD) return [{ draw: function* (c) { lighthouse(c, 700); }, say: 'A postcard: greetings from Lake Erie, with a lighthouse.', tall: 0.7 }, { draw: function* (c) { yield* back(c, 700); script(c, POSTCARD, 1.35, 90, { left: 62, right: 950, wide: 27, size: 57, step: 84, bare: 5 }); }, say: spoken(POSTCARD), tall: 0.7 }];
  const l = LETTERS[n - 1], was = n > 1 ? mail.answer(n - 1) : 0, first = l.first?.[Math.min(was, l.first.length - 1)] ?? '', text = first ? `${first}\n${l.body}` : l.body, other: Sheet = { ...l.sheet, seed: l.sheet.seed + 1, holes: l.sheet.holes === 'right' ? 'left' : 'right', stain: l.sheet.stain?.map(([x, y, r]) => [PAGE.w - x, y, r]) };
  if (n === LAST) return [
    { draw: (c) => page(c, l.sheet, text), say: spoken(text) },
    { draw: (c) => page(c, other, BYE, (q, y) => plan(q, y, PAGE.top + 14 * PAGE.line - 66), (q) => script(q, PS, 14, 36)), say: `${BYE} ${PS}` },
  ];
  if (l.first && !first) return [{ draw: (c) => page(c, { ...other, blank: true }, '', mark), say: 'An exclamation mark, as tall as the page, colored in.' }, { draw: (c) => page(c, l.sheet, text, l.draw), say: spoken(text) }];
  return [{ draw: (c) => page(c, l.sheet, text, l.draw), say: spoken(text) }];
}

/** Set by whoever has seen the dog on the beach. */
export const DOG = 'bottle:dog';
/** What can be written back to a letter, with the place of the answer in its list. */
export const answers = (n: number, g: Pick<Game, 'store'>) => (LETTERS[n - 1]?.answers ?? []).map((a, i) => ({ say: a.say, i, dog: a.dog })).filter((a) => !a.dog || !!g.store.data.counts[DOG]);
