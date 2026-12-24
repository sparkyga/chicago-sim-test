import './card.css';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { el } from '../../ui/dom';
import { paintCard } from './cards';

/** Hold a postcard up and look at both sides. `over` runs once it is put away, whatever ends it. */
export function read(g: Game, n: 1 | 2, over: () => void) {
  const div = el('div', '', paintCard(n, false), paintCard(n, true)), box = el('div', 'snowcard', div); let back = false, t = 0, gone = false;
  const rustle = () => { for (let i = 0; i < 3; i++) audio.hiss(2300 + Math.random() * 2600, 0.9, 0.05, 0.06, i * 0.05, 0.01); };
  const say = () => { box.setAttribute('aria-label', back ? (n === 1 ? 'Wish I was here.' : 'Had a wonderful time.') : n === 1 ? 'A postcard: North Avenue Beach in July.' : 'A postcard: the lake in winter, seen by somebody who lies down.'); };
  const turn = () => { if (t < 0.25) return; back = !back; div.classList.toggle('back', back); rustle(); say(); };
  box.setAttribute('role', 'img'); say(); div.addEventListener('pointerup', turn); document.body.append(box); rustle();
  const act: Act = {
    title: 'Postcard', keys: [key('Space', 'Space', 'Turn it over'), key('KeyE', 'E', 'Put it away')], why: 'Read your mail first', easy: true, music: 'walk',
    update: (dt) => { t += dt; const I = g.input; if (I.hit('Space')) { I.eat('Space'); turn(); } if (t > 0.3 && (I.hit('KeyE') || Math.hypot(...I.move()) > 0.6)) { I.eat('KeyE'); g.act = null; act.cancel!(); } },
    pose: (dt) => { const P = g.player, R = g.avatar.root; R.position.set(P.x, P.y, P.z); g.avatar.update(dt, 'stand', 0); },
    cancel: () => { if (gone) return; gone = true; box.remove(); rustle(); over(); },
  };
  g.act = act;
}
