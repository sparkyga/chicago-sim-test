import type { Voice } from '../../core/murmur';

/** Everything that is said in the barn, and who says it. Nobody sees them do it: before the end of the quest a line only says what the voice is like. */
export type Who = 'cow' | 'pig' | 'goat' | 'pony' | 'hen';
export const CAST: Record<Who, { voice: Voice; /** Left ear -1, right ear 1: where they stand. */ pan: number; unseen: string; name: string }> = {
  cow: { voice: { hz: 88, quick: 0.74, rough: 0.12 }, pan: 0.55, unseen: 'Low voice', name: 'The cow' },
  pig: { voice: { hz: 176, quick: 1.12, rough: 0.42 }, pan: 0.18, unseen: 'Worried voice', name: 'The pig' },
  goat: { voice: { hz: 262, quick: 1.28, rough: 0.6 }, pan: -0.2, unseen: 'Hoarse voice', name: 'The goat' },
  pony: { voice: { hz: 132, quick: 0.92, rough: 0 }, pan: -0.55, unseen: 'Careful voice', name: 'The pony' },
  hen: { voice: { hz: 430, quick: 1.45, rough: 0.25 }, pan: -0.8, unseen: 'Small voice', name: 'Ruth' },
};

/** A noise in the dark. */
export type Noise = 'straw' | 'card' | 'chew' | 'gulp' | 'paper' | 'hooves' | 'creak' | 'ring' | 'pick' | 'door' | 'steps' | 'lion' | 'laugh' | 'match';
/** One line, a noise, or seconds of silence. */
export type Step = { who: Who; say: string; /** 1.6 is right at your ear. */ level?: number; close?: boolean } | { noise: Noise } | { rest: number };
const l = (who: Who, say: string, level?: number): Step => ({ who, say, level }), n = (noise: Noise): Step => ({ noise }), rest = (s: number): Step => ({ rest: s });

/** What the talks need to know about whoever sits there. */
export interface Guest { /** 'red tee' */ shirt: string; hers: string; beaten: boolean }

/** The first time one shuts one's eyes, and later. */
export const FIRST: Step[] = [l('pig', 'Is it looking?'), l('pony', 'It has its eyes shut.'), l('goat', 'They never keep them shut.'), l('cow', 'Give it a moment.'), rest(1.6), n('card')];
export const AGAIN: Step[] = [l('pig', 'Now?'), rest(0.5), l('cow', 'Now.'), rest(0.8), n('card')];
export const KNOWN: Step[] = [l('pig', 'It is you again.'), rest(1.2), n('card')];

/** The talks. The first three come first; after them it is over, the first time. */
export const TALKS: { id: string; steps: (g: Guest) => Step[] }[] = [
  { id: 'moo', steps: () => [l('cow', 'All day they come and say moo to me. To my face.'), l('pig', 'What do you say?'), l('cow', 'I say moo. What would you say?'), l('pony', 'Do they know what it means?'), rest(0.7), l('cow', 'No.')] },
  { id: 'list', steps: (g) => [l('goat', `The one in the ${g.shirt} said hello to ten of us and wrote it down.`), l('pig', 'Like a policeman.'), l('pony', 'It called the camel a funny horse.'), rest(0.6), l('cow', 'The camel heard that.')] },
  { id: 'ballgame', steps: () => [l('goat', 'One of us went to a ball game once.'), l('pony', 'Here we go.'), l('goat', 'They did not let him in.'), rest(1.2), l('goat', 'That is the whole story.')] },
  { id: 'lion', steps: () => [n('lion'), rest(3.4), l('pig', 'Did you hear that?'), l('pony', 'The lion. Every night at this time.'), l('pig', 'What does he say?'), l('cow', 'He says he is here.'), l('goat', 'We know he is here.'), rest(0.6), l('cow', 'He likes to be sure.')] },
  { id: 'sign', steps: () => [l('pig', 'What does my sign say?'), l('pony', '"Barely sweats. Hence the mud."'), l('pig', 'They wrote that down?'), l('pony', 'In metal.'), l('cow', 'Mine says one stomach, four parts.'), rest(0.5), l('pig', 'That is personal.')] },
  { id: 'move', steps: () => [l('pig', 'Whose move is it?'), l('pony', `The hen's.`), l('cow', `It is always the hen's.`), rest(2.2), l('hen', 'I am thinking.')] },
  { id: 'milk', steps: () => [l('cow', 'They take the milk.'), l('pig', 'What do they do with it?'), l('cow', 'Nobody has come back to say.'), l('goat', 'Has anyone ever said thank you?'), l('cow', 'One.'), rest(0.8), l('cow', 'I was not prepared.')] },
  { id: 'lake', steps: () => [l('pony', 'I have seen the lake.'), l('goat', 'You have seen the parking lot.'), l('pony', 'It was gray, and it went on for a long time.'), l('goat', 'It had rained.'), l('pony', 'There were gulls.'), rest(0.6), l('goat', 'There are always gulls.')] },
  { id: 'ruth', steps: (g) => (g.beaten ? [l('pig', 'How many is it now?'), l('pony', 'We do not ask that tonight.'), rest(1.0), l('hen', 'One. It is one.'), l('goat', 'And the egg?'), l('hen', 'That has nothing to do with it.')] : [l('pig', 'How many is it now?'), l('hen', `${g.hers}.`), l('goat', 'And nobody came close?'), rest(0.9), l('hen', 'One of them thought about it.')]) },
  { id: 'sheep', steps: () => [l('pig', 'How do you fall asleep?'), l('cow', 'I count sheep.'), l('goat', 'We have no sheep.'), rest(0.7), l('cow', 'That is why it takes so long.')] },
];
/** So many have to be heard before anybody says it. */
export const ENOUGH = 3;

/** Between two talks something goes on that one would like to see. Each belongs to the sight of the same number. */
export const BETWEEN: Step[][] = [
  [n('card'), rest(0.5), n('card'), l('goat', 'Hit me.'), l('pony', 'That is another game.'), n('laugh'), rest(1.2)],
  [n('chew'), rest(1.0), l('pony', 'Where is the last ace?'), rest(1.1), n('gulp'), l('goat', 'What ace?'), n('chew'), rest(1.8)],
  [n('paper'), rest(1.2), l('pig', 'Anything in the paper?'), n('paper'), rest(1.0), l('pony', 'It is hard to say.'), rest(1.6)],
  [n('hooves'), n('creak'), rest(1.8), l('pig', 'What can you see from up there?'), l('cow', 'A car.'), l('pig', 'What is it doing?'), rest(0.6), l('cow', 'Nothing. It is very good at it.'), rest(1.4)],
  [n('ring'), rest(2.6), l('goat', 'It is for you.'), n('ring'), rest(2.4), n('pick'), rest(0.6), l('pig', 'Hello?'), rest(1.8), l('pig', 'No. This is a barn.'), rest(1.6)],
  [l('cow', 'Everybody out. Quietly.'), n('steps'), rest(2.6), n('door'), rest(7), l('pig', 'Is it still sitting there?', 0.3), rest(1.4), l('pony', 'Do not turn around.', 0.3), rest(2.5)],
];

/** The end. Then they hum. */
export const END = (g: Guest): Step[] => [rest(2.4), l('pony', 'You know it can hear us.'), l('pig', 'Since when?'), l('pony', `Since the ${g.shirt}.`), rest(4.6), l('pig', 'Moo.'), rest(1.0), l('cow', 'That is not going to help now.'), rest(2.2), { who: 'cow', say: 'You can open your eyes.', close: true }, rest(0.7), { who: 'cow', say: 'But then we have to stop.', close: true }, rest(2.0)];
/** After the hum, for whoever still has not opened them. */
export const NIGHT: Step[] = [rest(4.5), l('pig', 'Is it asleep?', 0.7), rest(1.2), l('cow', 'Let it.', 0.8)];
/** Once a year. */
export const EVE: Step[] = [n('match'), rest(2.6), { who: 'cow', say: 'Merry Christmas.', close: true }, rest(1.6), { who: 'cow', say: 'We are not supposed to say that either.', close: true }, rest(2.4)];

/** What one hears outside, too low to understand. */
export const LOW: [Who, string][] = [['cow', 'And then it was my turn again.'], ['pig', 'Who said that?'], ['goat', 'Not like that, no.'], ['pony', 'I would not go so far.'], ['cow', 'Well.'], ['pig', 'Is it my turn?'], ['goat', 'It is not.'], ['hen', 'Tock tock.'], ['pony', 'In the newspaper, perhaps.'], ['goat', 'That was a nine.'], ['pig', 'I had the nine.'], ['cow', 'Nobody had the nine.']];
