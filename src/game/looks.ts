import type { Look } from '../core/save';

/** What an item needs before it can be worn. */
export interface Need { xp?: number; quest?: string; hunt?: boolean; text: string }
export interface Item { id: string; name: string; color: number; need?: Need; art?: 'flag' | 'ketchup' | 'dibs' | '606' | 'goat' | 'stripe'; sleeves?: 'long' }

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
];
export const BOTTOMS: Item[] = [
  { id: 'jeans', name: 'Jeans', color: 0x3d5a80 }, { id: 'black', name: 'Black pants', color: 0x2b2d31 }, { id: 'khaki', name: 'Khakis', color: 0xb99d6f },
  { id: 'shorts', name: 'Shorts', color: 0x4b6f63 }, { id: 'skirt', name: 'Skirt', color: 0x8f3b4b },
];
export const HATS: Item[] = [
  { id: 'none', name: 'No hat', color: 0 }, { id: 'cap', name: 'Ball cap', color: 0x1d3f8f }, { id: 'beanie', name: 'Beanie', color: 0xc9382f },
  { id: 'fedora', name: 'Fedora', color: 0x4b4038, need: { xp: 1500, text: '1,500 XP' } }, { id: 'hotdog', name: 'Hot dog hat', color: 0xb5452a, need: { xp: 2500, text: '2,500 XP' } },
];
export const GLASSES: Item[] = [{ id: 'none', name: 'No glasses', color: 0 }, { id: 'round', name: 'Round glasses', color: 0x2c2c2e }, { id: 'shades', name: 'Sunglasses', color: 0x111214 }];

/** Rewards for a best result in a small game: at least this good, or at most this many where fewer is better. */
export interface Need { best?: string; at?: number; low?: boolean }
export const earned = (n: Need, best: Record<string, number>) => n.best === undefined || (n.low ? (best[n.best] ?? 1e9) <= (n.at ?? 0) : (best[n.best] ?? 0) >= (n.at ?? 0));

export const SLOTS: [keyof Look, string, Item[]][] = [
  ['skin', 'Skin', SKIN], ['hair', 'Hair', HAIR], ['hairColor', 'Hair color', HAIR_COLOR], ['top', 'Top', TOPS], ['bottom', 'Bottom', BOTTOMS], ['hat', 'Hat', HATS], ['glasses', 'Glasses', GLASSES],
];
export const pick = (list: Item[], id: string) => list.find((i) => i.id === id) ?? list[0];

// From the basketball and tennis courts.
HATS.push({ id: 'sweatband', name: 'Headband', color: 0xf3f1ea, need: { best: 'hoops', at: 10, text: '10 baskets in a row' } });
TOPS.push({ id: 'sweater', name: 'Tennis sweater', color: 0xf0ead8, sleeves: 'long', need: { best: 'tennis', at: 20, text: 'A tennis rally of 20' } });
