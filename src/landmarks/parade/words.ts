import type { Voice } from '../../core/murmur';

export const GIL: Voice = { hz: 112, quick: 0.9, rough: 0.15 }, PEARL: Voice = { hz: 215, quick: 0.95, rough: 0.35 };
/** What Gil says when asked, one after the other. */
export const ASKED = [
  ['We follow the drum major. He went ahead to see if the street was clear. In 1987.', 'We are expected at the lake at three.'],
  ['East. Until it gets wet.'],
  ['The light is green quite often. We have noticed that.'],
  ['Somebody has to stand in front. That is all there is to it.'],
];
export const LOST = 'We turned around and you were gone. It happens to us.', FAST = 'Go ahead. We will wait at the next light.', WALL = 'We will wait here. It is what we do.', BACK = 'We know the way back. It is the other one.', RED = 'It was red.';
export const WAITING = ['I am waiting for a concert. They said three o’clock.', 'Rain or shine, the program says. So far it has been right about the weather.', 'I brought the chair myself.'];
export const years = (now: Date) => now.getFullYear() - 1987;
const SMALL = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], TENS: Record<number, string> = { 3: 'thirty', 4: 'forty', 5: 'fifty', 6: 'sixty', 7: 'seventy' };
/** 39 is thirty-nine. */
export const inWords = (n: number) => { const t = TENS[Math.floor(n / 10)], s = SMALL[n % 10]; return t ? (s ? `${t}-${s}` : t) : String(n); };
export const AFTER = (n: number) => [`Worth it. Not all ${inWords(n)} years. But most of them.`];
