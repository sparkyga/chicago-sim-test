/** Fifty-two cards by number: suit times 13 plus value, ace first. */
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const, SUITS = 'SHDC';
export const NAMES = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'] as const;
const FULL = ['spades', 'hearts', 'diamonds', 'clubs'];
export const card = (s: string) => SUITS.indexOf(s.slice(-1)) * 13 + RANKS.indexOf(s.slice(0, -1) as (typeof RANKS)[number]);
/** How one spells it. Only the value counts. */
export const word = (c: number) => NAMES[c % 13];
/** "the six of clubs" */
export const called = (c: number) => `the ${word(c)} of ${FULL[Math.floor(c / 13)]}`;

/** Nine orders of 28 cards, in rows of seven.
 *
 *  This is why it works. You take any card of the first row, spell its value and go on by as many cards as it has letters, spell the one you land on, and so on until a
 *  word does not fit any more. The words have three to five letters, so sooner or later two ways meet on a card, and from there on they are one. In these nine orders all
 *  seven ways have met before the end. The program never asks which card you took, never looks where you look or point, and does not know it. It has no need to:
 *  it knows where you will be. Somebody who counts wrong ends on another card, and then Leopold is right all the same. */
export const ORDERS: readonly (readonly number[])[] = [
  '9S 3D AS JC 7C AD KD 10H KS 8D 2C 2H 9D 4D AC 10C 3S 5H 2D 8S QS 4C 3H 4H KC 6C JD 7D',
  '10D 10H 7D 2D 9H KH 4H QS 10C 8S 10S AC 9C 2H QC 5S JH KD JS 4D 6H 7C 5C 3H KS 7S KC QH',
  '3D 5H 4D QH 2S JC 10H JD KS 9S JH 3S AH KC KH 7D 9D 3C QC 7S 3H 6C 6S JS 4H 8D 7H 10C',
  'KC 6C 3S 4C AC AS JH QD 6D 4D 5H AH 5S 9C 4S 10S QC 8C 4H KS KD JS 6H 10C 3D 2S JD AD',
  '9S KH JH 2D AC KC 5S 6H 8C JD 7H 8D QS 9D 8S 6S 9H 6D 5C QC 8H JS 6C 3H 7D 10S 2C QD',
  '2D JD QS KS 6C JS 3D KD 5D 4S 8D 5S 6H 5C 5H 3C 2S 7D 4H 8C 8H KH AD 10C 3S 9D 10H JC',
  '10C 3S 9H 7D 2D QD 7C 9C AS KS 10D 8H JS 2C 8D JD KC AD 2S QS 4C 3H 6C 6D 5H 9D 7S 10H',
  '3D 8H 4S QC QH 9S 6S JS 5C AC 3H 8D QS 3S 10C KS 10D 9H AD JH 6D 10H KC 8S 7H JC 6H 5D',
  '5C 10C 3H 10H 7S AS JC 3S KC QS KD 10S 5H 5D 8C QH 9S KH AH 7D 9C 6C 8D 6D 4H QD AD AC',
].map((l) => l.split(' ').map(card));

/** Where somebody ends who begins with this card and counts right. */
export function walk(order: readonly number[], at: number) { for (;;) { const n = at + word(order[at]).length; if (n >= order.length) return at; at = n; } }
/** The place in the order where everybody ends. */
export const ends = ORDERS.map((o) => walk(o, 0));
