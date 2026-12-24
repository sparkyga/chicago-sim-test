// Moments from the game with the player's figure in them, for film strips: strip.mjs scene:name. Each is the code of `game:`, "setup;;each".
// `setup` gets s from boot.mjs and may return { length: seconds, with: () => [objects to draw as well] }.
const third = "s.store.data.camera.foot = 'third'; s.store.data.camera.ride = 'third';";
const ride = (id, keys, more = '') => `${third} await s.put(${id === 'boat' || id === 'swan' || id === 'jetski' ? '900, -300' : '-520, -3040'}, 0.4); s.garage.summon('${id}'); s.run(1); ${more} for (const k of ${JSON.stringify(keys)}) s.input.set(k, true); s.run(1.5); return { length: 1.5, with: () => (s.garage.current ? [s.garage.current.model.root] : []) };`;
export const SCENES = {
  walk: `${third} await s.put(-520, -3040, 0.4); s.input.set('KeyW', true); s.run(1); return { length: 1 };`,
  start: `${third} await s.put(-520, -3040, 0.4); s.run(0.5); s.input.set('KeyW', true); return { length: 0.8 };`,
  jump: `${third} await s.put(-520, -3040, 0.4); s.run(0.5); s.input.set('Space', true); s.frame(); s.input.set('Space', false); return { length: 0.9 };`,
  bike: ride('bike', ['KeyW']), jetpack: ride('jetpack', ['Space', 'KeyW']),
};
