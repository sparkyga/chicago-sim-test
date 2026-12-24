import { day } from '../../core/days';

/** What people pin to the board of a laundry. Three of them, others every real day. */
export const CARDS: readonly (readonly string[])[] = [
  ['PIANO LESSONS.', 'BRING PIANO.'],
  ['FOUND: 23 SOCKS.', 'NONE OF THEM YOURS.'],
  ['BAND SEEKS DRUMMER.', 'LAST ONE WENT', 'INTO DRYER 4.'],
  ['ROOM FOR RENT. QUIET,', 'EXCEPT FOR THE HUM.', 'ASK THE HUM.'],
  ['SPEED DATING', 'FOR SINGLE SOCKS.', 'COME AS YOU ARE: ONE.'],
  ['WILL FOLD YOUR SHIRTS.', 'WILL NOT TALK ABOUT', 'FITTED SHEETS.'],
  ['TO WHOEVER TOOK', 'MY TOWELS:', 'WARM, WEREN\u2019T THEY.'],
  ['FREE TO GOOD HOME:', 'IRON. NEVER USED.', 'YOU CAN TELL.'],
  ['LOST: PATIENCE.', 'LAST SEEN NEAR THE', 'CHANGE MACHINE.'],
];
/** The card that hangs there once somebody has taken the pair, from the next visit on. */
export const THANKS = ['FOUND: ONE PAIR.', 'THANK YOU.'];
/** Numbers of the three cards of a day. None stays overnight, and the three that hang together change from week to week. */
export const cardsOf = (d = day()): number[] => [0, 1, 2].map((k) => (d * 3 + Math.floor(d / 3) + k) % CARDS.length);
