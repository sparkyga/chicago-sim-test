import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { WEAR, type Folk } from '../../render/people';
import { cold } from '../street/cold';
import type { Hoop } from './ball';
import type { Court } from './data';
import type { Hoops, Yard } from './hoops';
import type { Kind } from './shots';
import { Shooter, type Skill } from './shooter';

/** Somebody who plays at one of the six courts every day: how well, how, and what they have to say. */
export interface Who extends Skill {
  id: string; park: number; name: string; job: string; folk: Folk;
  /** What they call in a game of Goat: way, how often, from how far to how far. */
  calls: [Kind, number, number, number][];
  /** What they say when somebody talks to them. Every one ends in an invitation: the prompt that follows is a game of Goat. */
  lines: string[];
  goat: {
    begin: string;
    /** When they call a shot: `any` where there is nothing for that way to throw. */
    call: Partial<Record<Kind, string[]>> & { any: string[] };
    /** Theirs went in, went in off the glass, or did not. */
    good: string[]; glass?: string[]; bad: string[];
    /** The player has answered it. */
    praise: string[];
    won: string; lost: string; again: string;
  };
  /** About five crates: under 10, under 16, under 22 points, and more. */
  crates: [string, string, string, string];
}

const kit = (skin: number, hair: number, top: number, low: number, accent: number, wear = 0): Folk => ({ skin, hair, top, low, accent, wear });

/** Said before the very first game, whoever it is with. */
export const RULES = 'One calls a shot, both take it. Miss what the other one makes and you get a letter. G-O-A-T and you are out.';

export const REGULARS: Who[] = [
  { id: 'curtis', park: 21, name: 'Curtis', job: 'mail carrier', folk: kit(0x704327, 0x1f1a19, 0x7f97ad, 0x2b3a52, 0x2b3a52, WEAR.cap), size: 1.04, base: 0.47, slope: 0.07, own: 'under',
    likes: [['under', 3, 2.4, 4.6], ['jump', 1, 2.5, 4.5]], calls: [['under', 4, 2.5, 4.8], ['jump', 3, 2.5, 4.5], ['hook', 1, 2.5, 3.6]],
    lines: ['Underhand, both hands. People laugh, and then they lose. A game of Goat?', 'I walk eleven miles a day. This is how I rest my feet. Goat?', 'Rain, snow, dogs. Nothing stops me but an open layup. Want to see?', 'Four letters and you are out. I deliver more than that before breakfast.'],
    goat: {
      begin: 'I start. You do what I do, from where I did it.',
      call: { under: ['Underhand. Both hands, like a heavy parcel.', 'Underhand. Laugh now, it saves time later.', 'Same as always. From between the knees.', 'Underhand. Slow, but it gets there.'], any: ['A plain one. Standard rate.', 'From here. Signature required.', 'This spot. It is on my route.', 'Nothing fancy. Flat rate.', 'From here. No forwarding address.'] },
      good: ['Delivered.', 'Right through the slot.', 'First class.', 'Left it at the front door.'], bad: ['Return to sender.', 'Wrong address.', 'Not enough postage.', 'Lost in the mail. It happens.'], praise: ['Well delivered.', 'That one had the right postage.', 'I would sign for that.', 'And overnight, too.'],
      won: 'Nothing personal. I also have your mail.', lost: 'Beaten fair and square. I will be back tomorrow, I always am.', again: 'You again. The dog on Webster is easier.' },
    crates: ['Some of those were badly addressed.', 'More than half delivered. I have worked with worse.', 'That is a good route.', 'I would sign for every one of those.'] },
  { id: 'noor', park: 35, name: 'Noor', job: 'medical student', folk: kit(0xc78a5f, 0x1f1a19, 0x3f8c88, 0x3f8c88, 0xd9a441, WEAR.longHair), size: 0.96, base: 0.55, slope: 0.07, own: 'hook',
    likes: [['hook', 3, 2.2, 4.4], ['jump', 2, 2.8, 5]], calls: [['hook', 4, 2.4, 4.4], ['jump', 3, 3, 5.4], ['under', 1, 2.5, 4]],
    lines: ['The night shift ended at seven. I sleep better after forty hook shots. Goat?', 'The wrist has eight bones and I had to learn them all. Time they did something. Goat?', 'I should be studying. This counts as anatomy. One game?', 'With that view behind the hoop nobody watches my feet. Goat?'],
    goat: {
      begin: 'I go first. It will not hurt a bit.',
      call: { hook: ['Hook. Mind your shoulder.', 'Hook, left side to the hoop. Breathe out.', 'The hook again. Repeat until it helps.', 'Hook. One a day, after meals.'], any: ['Bend the knees, they are free.', 'From here. No side effects.', 'This one is routine.', 'From here. You may feel some pressure.', 'A simple case.'] },
      good: ['Textbook.', 'Healthy.', 'Full range of motion.', 'Vital signs are good.'], bad: ['That one needs a second opinion.', 'We will keep it under observation.', 'Inconclusive.', 'I will chart that as bad luck.'], praise: ['Good reflexes.', 'You have done that before.', 'No further treatment needed.', 'Excellent circulation.'],
      won: 'You will make a full recovery.', lost: 'I am fine. I will study this at home.', again: 'Follow-up appointment? Go ahead.' },
    crates: ['Sit down for a minute. It gets better.', 'Stable. No need to worry.', 'Strong numbers. Keep doing whatever that is.', 'I would like to write a paper about this.'] },
  { id: 'theresa', park: 33, name: 'Theresa', job: 'school nurse', folk: kit(0xf3cfb3, 0xa5482a, 0x7d4a7a, 0x34373c, 0x7d4a7a, WEAR.longHair), size: 0.98, base: 0.69, slope: 0.065, own: 'glass',
    likes: [['glass', 4, 2.2, 4.4], ['jump', 1, 2.8, 4.6]], calls: [['glass', 4, 2.4, 4.6], ['jump', 2, 3, 5.5], ['under', 1, 2.5, 4.2], ['hook', 1, 2.5, 3.8]],
    lines: ['The backboard is there to help. Nobody ever lets it. Goat?', 'Four hundred kids and one ice pack. This is my quiet hour. Unless you want to play.', 'If it hurts, sit down. If it only hurts your pride, play me again.', 'Look at the square and not at the rim. There, now you know what I know.'],
    goat: {
      begin: 'My court, my first shot. Watch the glass.',
      call: { glass: ['Off the glass. It has to touch.', 'Off the glass, upper corner of the square.', 'The glass again. It never lets me down.', 'Off the glass. Gently, it had a long day.'], any: ['No glass this time. I can do that too.', 'From here. Be brave.', 'From here. Count to three if it helps.', 'Straight in. This may sting a little.', 'A plain one. No note from home needed.'] },
      good: ['There. All better.', 'Good as new.', 'See? That did not hurt.', 'Back to class with that one.'], glass: ['Thank you, backboard.', 'The square never lies.', 'There. It only needed something to lean on.'], bad: ['That will leave a mark.', 'Hm. Ice on that.', 'Let us not write that down.', 'Nobody saw that. You saw that.'], praise: ['Very good. You get a sticker.', 'Look at that. No tears at all.', 'Brave, and accurate.', 'I am calling your parents. With good news.'],
      won: 'Water, ten minutes, then you may try again.', lost: 'Well now. I will tell the second graders.', again: 'Back already? Let me see that wrist.' },
    crates: ['Everybody has days like that. Drink some water.', 'No injuries and a few baskets. I call that a success.', 'That is a healthy rhythm.', 'I will have to look that up. We do not get those.'] },
  { id: 'milo', park: 7, name: 'Milo', job: 'crossing guard', folk: kit(0xe3ad88, 0x4e3020, 0x39485a, 0x2b2d31, 0xc6e03c, WEAR.vest), size: 0.99, base: 0.53, slope: 0.07, own: 'layup',
    likes: [['layup', 3, 5, 6.5], ['dunk', 2, 5.5, 7], ['jump', 1, 2.4, 4]], calls: [['layup', 2, 5, 6.5], ['dunk', 2, 5.5, 7], ['jump', 3, 3.2, 5.2], ['hook', 2, 2.6, 3.8]],
    lines: ['The rim hangs low here. The third graders and I share it. Goat?', 'I stop cars for a living. A hoop at least holds still. One game?', 'Look both ways, then dunk. Want to try?', 'Run at it. The rest is just remembering which foot. Goat?'],
    goat: {
      begin: 'I go first. Stay behind the line, please.',
      call: { layup: ['Layup. Run, for once in your life.', 'Layup. Two steps, no more, I count them.', 'Layup. The way is clear.', 'Layup. No pushing.'], dunk: ['Dunk. Yes, on this one I can.', 'Dunk. Mind your head.', 'Dunk. Low clearance, high hopes.'], any: ['A standing one. Wait for the signal.', 'From here. Nobody is coming.', 'From here. Toes behind the line.', 'Stop, look, shoot.', 'This corner. I know corners.'] },
      good: ['And across.', 'Clear on both sides.', 'Right of way.', 'Everybody made it.'], bad: ['Full stop.', 'I did not have the right of way.', 'Detour.', 'That one jaywalked.'], praise: ['Go ahead, go ahead.', 'Safe crossing.', 'You looked both ways. I saw it.', 'No ticket for you.'],
      won: 'Safely across. For me, anyway.', lost: 'All right, all right, you may pass.', again: 'You again. Wait here until I say go.' },
    crates: ['', '', '', ''] },
  { id: 'lou', park: 20, name: 'Lou', job: 'signal inspector', folk: kit(0x9a6038, 0xa9a7a3, 0x24324a, 0x24324a, 0xe07b2e, WEAR.vest | WEAR.cap), size: 1.03, base: 0.8, slope: 0.06, own: 'back',
    likes: [['back', 3, 2.2, 4], ['jump', 2, 3, 5.5]], calls: [['back', 3, 2.2, 3.5], ['jump', 3, 3, 5], ['under', 2, 2.6, 4.2], ['hook', 1, 2.4, 3.5]],
    lines: ['Backwards. The trains come from behind too, you get used to it. Goat?', 'I check signals all day. Green, yellow, red. This hoop is mostly green. Try me.', 'When a train goes by, the rim shakes. Wait, or do not wait. It falls in sometimes.', 'Nineteen years next to the tracks. What did you say? Goat?'],
    goat: {
      begin: 'I leave first. Stand clear.',
      call: { back: ['Backwards. I never look, it only makes me nervous.', 'Hoop behind me, as it should be.', 'Backwards again. Same track.', 'Backwards. I always get that seat.'], any: ['Forwards, for a change.', 'From here. Doors closing.', 'From here. All stops.', 'This one is a transfer.', 'A local. No hurry.'] },
      good: ['Clear signal.', 'On time.', 'Normal service.', 'Green all the way.'], bad: ['Signal problem. We apologize for the delay.', 'That one runs express.', 'Out of service.', 'Rerouted.'], praise: ['Proceed.', 'Good track.', 'Right on schedule.', 'That goes in the log.'],
      won: 'End of the line. Take everything with you.', lost: 'Well, I will be late for once.', again: 'Again? Next one in two minutes.' },
    crates: ['We are experiencing delays.', 'Running, with some gaps.', 'Normal service, and I inspect that for a living.', 'I have never seen a rush hour like that.'] },
  { id: 'arlene', park: 22, name: 'Arlene', job: 'retired PE teacher', folk: kit(0xf3cfb3, 0xd9d6cf, 0x8c3040, 0x8c3040, 0xf0ede4), size: 0.95, base: 0.86, slope: 0.05, own: 'jump', from: 5,
    likes: [['jump', 3, 5.5, 7.2], ['jump', 1, 3.4, 5]], calls: [['jump', 3, 4.6, 5.6], ['jump', 2, 3, 4], ['hook', 2, 2.4, 3.4], ['under', 3, 2.6, 4.2], ['back', 1, 2.2, 3]],
    lines: ['Thirty-one years of PE. I still count laps in my sleep. Goat?', 'Full court, full size. No excuses in any direction. Shall we?', 'Feet first. The arm only delivers what the legs have paid for. Goat?', 'On game days you can hear the ballpark from here. It has never thrown me off. Goat?'],
    goat: {
      begin: 'I begin. Eyes up, whistle stays in my pocket.',
      call: { jump: ['From here. It is only far if you think about it.', 'Long one. Legs, then arm.', 'A step farther back. For my health.', 'Way out here. You may want to stretch.'], any: ['A short one. Even I need a rest.', 'Something old-fashioned.', 'From here. Straight back, please.', 'This one is on the test.', 'A warm-up. Do not get used to it.'] },
      good: ['That is how it is done, class.', 'As in the manual.', 'Full marks.', 'Knees first, then applause.'], bad: ['One lap for me.', 'I will write myself a note.', 'Do as I say, not as I do.', 'Needs improvement. Me, that is.'], praise: ['Good. Now do it a thousand times.', 'You were listening.', 'Somebody did their push-ups.', 'That is an A. Do not let it go to your head.'],
      won: 'Showers are on the left. Same time tomorrow.', lost: 'You pass. I do not say that often.', again: 'Back for extra credit?' },
    crates: ['We do not grade on a curve here.', 'Room for improvement. Quite a lot of room.', 'Solid work. You may skip the rope today.', 'That goes on the wall of the gym.'] },
];
export const CREDIT = 40;

/** What they wear out here right now: something warmer in winter. Whoever has a bright vest has a bright jacket too. */
const dressed = (f: Folk, warm: boolean): Folk => (warm ? { ...f, top: f.wear & WEAR.vest ? f.accent : f.top, accent: f.wear & WEAR.vest ? f.top : f.accent, wear: (f.wear & ~WEAR.cap & ~WEAR.vest) | WEAR.coat | WEAR.beanie } : f);

/** One of them, on the court while it is loaded. */
export class Regular extends Shooter {
  /** Seconds left in which they wait for an answer: a game of Goat? */
  asked = 0;
  private bored = 0; private here = 0; private clock = 0; private warm = false;
  /** Are they speaking with the player, or waving back? */
  talks: 'talk' | 'wave' | null = null;
  constructor(H: Hoops, yard: Yard, i: number, court: Court, private home: Hoop, readonly who: Who, readonly local: Local) {
    super(H, yard, i, court, home, who);
    const [x, z] = this.place(3, 4.4);
    this.put(x, z, 0); this.toward(home.x, home.z);
    this.begin();
  }
  /** Back to shooting around. */
  begin() { this.run(this.practise()); }

  override tick(dt: number) {
    const { g } = this.H, P = g.player, d = Math.hypot(P.x - this.x, P.z - this.z), free = !g.act && g.garage.walking && Math.abs(P.y - this.y) < 2, close = free && d < 3.8;
    // Somebody comes up: they stop, for a while.
    this.here = close ? this.here + dt : 0; this.bored = Math.max(0, this.bored - dt);
    if (this.here > 16 && !this.asked) { this.bored = 12; this.here = 0; }
    this.asked = free && d < 6 ? Math.max(0, this.asked - dt) : 0;
    this.company = free && (!!this.talks || this.asked > 0 || (close && !this.bored)); this.waves = this.talks === 'wave' ? this.waves + dt : 0;
    // Two baskets, two players: whoever has been here longer moves over.
    const other = this.court.hoops.find((h) => h !== this.home);
    const taken = g.act === this.H.act && !this.H.round && this.H.yard === this.yard && Math.hypot(P.x - this.home.x, P.z - this.home.z) < 8;
    this.next = this.H.round ? this.home : other && taken ? other : this.home;
    // Only one basket: they let the player have it, and watch.
    if (!other && taken !== this.off && !this.H.round) { this.off = taken; if (taken) this.run(this.rest(...this.side(), () => (this.H.ball ?? P))); else this.begin(); }
    super.tick(dt);
    this.local.x = this.x; this.local.z = this.z;
    if ((this.clock -= dt) <= 0) { this.clock = 1; this.warm = cold(g); }
  }
  private off = false;
  /** At the edge of the court, half way to the hoop. */
  private side(): [number, number] { const c = this.court, h = this.home, [u, v] = c.local(h.x + h.dx * 3.4, h.z + h.dz * 3.4); return c.world(u, (v + c.local(this.x, this.z)[1] > 0 ? 1 : -1) * (c.w - 0.5)); }
  get clothes() { return dressed(this.who.folk, this.warm); }
}

/** How many of them the player has beaten. */
export const beaten = (g: Game) => REGULARS.filter((r) => g.store.data.counts[`goat:${r.id}`]).length;
