// Faults that players ran into, one check each. Every one of them failed before it was repaired.
import { boot, suite, pause } from './boot.mjs';

const t = suite('bugs'), s = await boot({ settings: { life: 0 }, save: { xp: 1e5, door: true, camera: { foot: 'third', ride: 'third' } } }), { game, garage: G, input: I, player: P, world: W, stage, store } = s;
const news = () => s.said.splice(0).join(' | ');

// Out of the door and onto the bike: the camera is still in the lobby, the player is not.
{
  await s.go(-1175, -3317); await s.put(-1161.2, -3317, Math.PI / 2, 9); s.run(0.6); news();
  const lobby = game.rooms.at(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z); s.tap('Digit1');
  t.ok(lobby && G.def?.id === 'bike', `on the sidewalk of the Music Box a bike comes while the camera is still inside (${news() || 'nothing said'})`);
  G.forget(); await s.put(-1147, -3317, Math.PI / 2, 9); s.run(0.6); news(); s.tap('Digit1');
  t.ok(!G.riding && /Not in here/.test(news()), 'in the lobby it does not');
  // From a hall straight to the street: the first key press already counts.
  await s.go(-364.4, -3120); s.run(0.02); news(); s.tap('Digit1');
  t.ok(G.def?.id === 'bike', `right after a jump out of a hall the bike comes too (${news() || 'nothing said'})`); G.forget();
}
await pause();
t.done();
