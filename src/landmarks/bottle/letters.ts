import { mirage, train } from './drawings';
import type { C } from './pencil';
import { PAGE, paper, script, type Sheet, spoken, within } from './paper';

/** The mail from Bridgman. Texts are as Winnie wrote them; `{old|new}` is a word rubbed out and written over. */
export interface Letter {
  /** The first sentence answers what was written, in the order of the answers to the letter before. */
  first?: string[];
  body: string;
  /** What can be written back. `dog` only when somebody has seen where the shoe went. */
  answers: { say: string; if?: 'dog' }[];
  sheet: Sheet;
  draw?: (c: C, y: number) => void;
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
];

/** The words on a page, from the answer that was given to the letter before. */
export const words = (n: number, was: number) => { const l = LETTERS[n - 1], f = l.first?.[Math.min(was, (l.first?.length ?? 1) - 1)]; return f ? `${f}\n${l.body}` : l.body; };
export const aloud = (n: number, was: number) => spoken(words(n, was));

/** Draw letter `n` (1 to 6) on a canvas whose units are page units. */
export function draw(c: C, n: number, was: number) {
  const l = LETTERS[n - 1];
  paper(c, l.sheet);
  within(c, l.sheet);
  const end = script(c, words(n, was), 0, l.sheet.seed);
  l.draw?.(c, PAGE.top + end * PAGE.line - 34);
  c.restore();
}
