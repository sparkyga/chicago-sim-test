import type { Look, Save } from '../core/save';

/** What an item needs before it can be worn. */
export interface Need {
  xp?: number; quest?: string; hunt?: boolean;
  /** A milestone in landmarks/fishing/log.ts. */
  fish?: string;
  /** A best result in a small game: at least `at`, or at most `at` where fewer is better. */
  best?: string; at?: number; low?: boolean;
  /** Something kept in `counts` of the save, for what is given before its quest is over. */
  count?: string;
  /** Shown while it is locked. `???`, or nothing at all, hides the name as well, for what belongs to a secret. */
  text?: string;
  /** For gestures: not on the wheel at all until it is earned. */
  hush?: boolean;
}
/** Has the player got there? */
export const earned = (n: Need | undefined, d: Save) => !n || (n.hunt ? d.door : n.fish ? !!d.fish.got[n.fish] : n.quest ? !!d.quests[n.quest] : n.count ? !!d.counts[n.count] : n.best ? (n.low ? (d.best[n.best] ?? 1e9) <= (n.at ?? 0) : (d.best[n.best] ?? 0) >= (n.at ?? 0)) : (n.xp ?? 0) <= d.xp);

export interface Item { id: string; name: string; color: number; need?: Need; art?: 'flag' | 'ketchup' | 'dibs' | '606' | 'goat' | 'stripe' | 'goby' | 'golden' | 'bags' | /** Brought by a module, see anim/wardrobe.ts. */ 'own'; sleeves?: 'long'; /** For ways to walk: metres a second. */ pace?: number }

export const SKIN: Item[] = [
  { id: 'porcelain', name: 'Skin tone 1', color: 0xf3cfb3 }, { id: 'light', name: 'Skin tone 2', color: 0xe3ad88 }, { id: 'tan', name: 'Skin tone 3', color: 0xc78a5f },
  { id: 'brown', name: 'Skin tone 4', color: 0x9a6038 }, { id: 'deep', name: 'Skin tone 5', color: 0x704327 }, { id: 'dark', name: 'Skin tone 6', color: 0x4b2c1c },
];
export const HAIR: Item[] = ['short', 'buzz', 'long', 'bun', 'curly', 'bald'].map((id) => ({ id, name: id === 'bald' ? 'None' : id[0].toUpperCase() + id.slice(1), color: 0 }));
export const HAIR_COLOR: Item[] = [
  { id: 'black', name: 'Black', color: 0x1f1a19 }, { id: 'brown', name: 'Brown', color: 0x4e3020 }, { id: 'blond', name: 'Blond', color: 0xd8b36a },
  { id: 'red', name: 'Red', color: 0xa5482a }, { id: 'gray', name: 'Gray', color: 0xa9a7a3 }, { id: 'blue', name: 'Lake blue', color: 0x4aa5d8 },
];
export const TOPS: Item[] = [
  { id: 'red', name: 'Red tee', color: 0xd3243b }, { id: 'navy', name: 'Navy tee', color: 0x24406e }, { id: 'white', name: 'White tee', color: 0xf3f1ea },
  { id: 'green', name: 'Green tee', color: 0x3f8f5b }, { id: 'black', name: 'Black tee', color: 0x26282b }, { id: 'stripe', name: 'Striped tee', color: 0xf3f1ea, art: 'stripe' },
  { id: 'hoodie', name: 'Gray hoodie', color: 0x9aa0a4, sleeves: 'long' },
  { id: 'flag', name: 'City flag tee', color: 0xffffff, art: 'flag', need: { xp: 300, text: '300 XP' } },
  { id: 'parka', name: 'January parka', color: 0xd9792b, sleeves: 'long', need: { xp: 900, text: '900 XP' } },
  { id: '606', name: 'The 606 tee', color: 0x3d6b57, art: '606', need: { quest: 'trail606', text: 'Walk The 606 end to end' } },
  { id: 'ketchup', name: 'No ketchup tee', color: 0xf4c81f, art: 'ketchup', need: { quest: 'hotdog', text: 'Order a hot dog the right way' } },
  { id: 'dibs', name: 'Dibs tee', color: 0x7fc4e6, art: 'dibs', need: { quest: 'dibs', text: 'Respect the lawn chair' } },
  { id: 'goat', name: 'Goat tee', color: 0x1d3f8f, art: 'goat', need: { hunt: true, text: 'Someone was never let in' } },
  { id: 'perch', name: 'Perch shirt', color: 0xe0aa2e, need: { fish: 'perch5', text: 'Land 5 yellow perch' } },
  { id: 'goby', name: 'Goby tee', color: 0xe9e4d6, art: 'goby', need: { fish: 'goby10', text: 'Land 10 round gobies' } },
  { id: 'vest', name: 'Fishing vest', color: 0x7d3b34, sleeves: 'long', need: { fish: 'kinds10', text: 'Catch 10 different kinds' } },
  { id: 'sweater', name: 'Tennis sweater', color: 0xf0ead8, sleeves: 'long', need: { best: 'tennis', at: 20, text: 'A tennis rally of 20' } },
  { id: 'bags', name: 'Bags tee', color: 0xf0e4c8, art: 'bags', need: { best: 'bags', at: 12, text: 'Four bags in the hole in one turn' } },
  { id: 'gold', name: 'Golden shirt', color: 0xe3ad24, art: 'golden', sleeves: 'long', need: { fish: 'golden', text: 'Land one particular fish' } },
];
export const BOTTOMS: Item[] = [
  { id: 'jeans', name: 'Jeans', color: 0x3d5a80 }, { id: 'black', name: 'Black pants', color: 0x2b2d31 }, { id: 'khaki', name: 'Khakis', color: 0xb99d6f },
  { id: 'shorts', name: 'Shorts', color: 0x4b6f63 }, { id: 'skirt', name: 'Skirt', color: 0x8f3b4b },
  { id: 'waders', name: 'Waders', color: 0x5f6b48, need: { fish: 'salmon', text: 'Land a salmon or a trout' } },
];
export const HATS: Item[] = [
  { id: 'none', name: 'No hat', color: 0 }, { id: 'cap', name: 'Ball cap', color: 0x1d3f8f }, { id: 'beanie', name: 'Beanie', color: 0xc9382f },
  { id: 'fedora', name: 'Fedora', color: 0x4b4038, need: { xp: 1500, text: '1,500 XP' } }, { id: 'hotdog', name: 'Hot dog hat', color: 0xb5452a, need: { xp: 2500, text: '2,500 XP' } },
  { id: 'bucket', name: 'Bucket hat', color: 0xb7aa80, need: { fish: 'three', text: 'Land 3 fish' } },
  { id: 'burbot', name: 'Burbot beanie', color: 0x274660, need: { fish: 'burbot', text: 'Land a burbot, on a winter night' } },
  { id: 'turtle', name: 'Turtle cap', color: 0x5b6a3a, need: { fish: 'turtle', text: 'Meet a turtle' } },
  { id: 'sweatband', name: 'Headband', color: 0xf3f1ea, need: { best: 'hoops', at: 10, text: '10 baskets in a row' } },
  { id: 'golfcap', name: 'Golf cap', color: 0x7d7457, need: { best: 'minigolf', at: 24, low: true, text: 'Nine holes of mini golf in 24' } },
];
export const GLASSES: Item[] = [{ id: 'none', name: 'No glasses', color: 0 }, { id: 'round', name: 'Round glasses', color: 0x2c2c2e }, { id: 'shades', name: 'Sunglasses', color: 0x111214 }];

/** Ways to walk. Every one has the pace at which it looks like somebody who walks that way; running is the same for all. The ids are those of STYLES in anim/gait.ts. */
export const WALKS: Item[] = [
  { id: 'plain', name: 'Normal', color: 0, pace: 3.6 }, { id: 'stroll', name: 'Relaxed', color: 0, pace: 1.9 }, { id: 'jaunty', name: 'Jaunty', color: 0, pace: 2.2 }, { id: 'heavy', name: 'Heavy', color: 0, pace: 1.7 }, { id: 'sneak', name: 'Sneaky', color: 0, pace: 1.2 },
  { id: 'march', name: 'High knees', color: 0, pace: 1.8, need: { xp: 500, text: '500 XP' } }, { id: 'swagger', name: 'Swagger', color: 0, pace: 1.8, need: { xp: 1200, text: '1,200 XP' } },
  { id: 'zombie', name: 'Zombie', color: 0, pace: 1.4, need: { quest: 'movie', text: 'Stay for a film at the Music Box' } }, { id: 'kicks', name: 'Silly', color: 0, pace: 1.7, need: { xp: 3500, text: '3,500 XP' } },
];

export const SLOTS: [keyof Look, string, Item[]][] = [
  ['skin', 'Skin', SKIN], ['hair', 'Hair', HAIR], ['hairColor', 'Hair color', HAIR_COLOR], ['top', 'Top', TOPS], ['bottom', 'Bottom', BOTTOMS], ['hat', 'Hat', HATS], ['glasses', 'Glasses', GLASSES], ['walk', 'Walk', WALKS],
];
export const pick = (list: Item[], id: string) => list.find((i) => i.id === id) ?? list[0];
