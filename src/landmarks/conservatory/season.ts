export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Bloom = 'tulips' | 'cushion' | 'mum';

const MD = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
let hour = -1, day = 0;
/** Month and day in Chicago as one number: 412 is 12 April. Asked every frame, worked out once an hour. */
function monthDay(t: Date) {
  const h = Math.floor(t.getTime() / 3600000);
  if (h !== hour) { const [m, d] = MD.format(t).split('/').map(Number); hour = h; day = m * 100 + d; }
  return day;
}

/** The show house changes on the first of March, June, September and December. */
export const seasonOf = (t: Date): Season => { const q = monthDay(t); return q >= 301 && q < 601 ? 'spring' : q >= 601 && q < 901 ? 'summer' : q >= 901 && q < 1201 ? 'autumn' : 'winter'; };
/** What is out in the open. From mid November to mid April the beds are bare. */
export const bloomOf = (t: Date): Bloom | null => { const q = monthDay(t); return q >= 412 && q <= 528 ? 'tulips' : q >= 601 && q <= 1004 ? 'cushion' : q >= 1005 && q <= 1114 ? 'mum' : null; };
