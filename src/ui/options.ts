import { packSave, unpackSave } from '../core/save';
import { saveSettings, type Settings } from '../core/settings';
import type { Game } from '../game/game';
import { button, el, text } from './dom';
import type { Desk, Kit } from './pages';

/** Fill the screen, where the browser allows it. */
export const fullscreen = (on: boolean) => (on ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen()).catch(() => {});

/** The rows that settings are made of. */
export function kit(g: Game, desk: Desk): Kit {
  const s = g.settings as unknown as Record<string, unknown>, save = () => { saveSettings(g.settings); g.applySettings(); };
  const line: Kit['line'] = (name, control, note = '') => el('div', 'set', el('div', '', el('b', '', name), note ? el('span', '', note) : null), control);
  const pick: Kit['pick'] = (key, name, options, note = '') => line(name, el('div', 'seg', ...options.map(([v, t]) => { const b = button(t, () => { s[key] = v; save(); desk.again(); }, s[key] === v ? 'on' : ''); b.setAttribute('aria-pressed', String(s[key] === v)); b.setAttribute('aria-label', `${name}: ${t}`); return b; })), note);
  return {
    ...desk, line, pick,
    toggle: (key, name, note = '') => pick(key, name, [[true, 'On'], [false, 'Off']] as unknown as readonly (readonly [Settings[typeof key], string])[], note),
    slide(key, name, min, max, step, say, note = '') {
      const i = el('input'), o = el('output', '', say(s[key] as number));
      i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(s[key]); i.setAttribute('aria-label', name); i.setAttribute('aria-valuetext', say(s[key] as number));
      i.oninput = () => { s[key] = Number(i.value); text(o, say(s[key] as number)); i.setAttribute('aria-valuetext', say(s[key] as number)); save(); };
      return line(name, el('div', 'slide', i, o), note);
    },
  };
}

/** The blocks of the settings that belong to the game itself. Others come from the modules, through `g.options`. */
export function options(g: Game) {
  const O = g.options, block = (...k: (Node | null)[]) => el('div', '', ...k);
  O.add({ id: 'outside', title: 'Outside', build: (k) => { const w = g.live.data.weather; return block(
    k.pick('time', 'Time', [['live', 'Live'], ['morning', 'Morning'], ['noon', 'Midday'], ['sunset', 'Sunset'], ['night', 'Night']], 'Live follows the clock in Chicago'),
    k.pick('weather', 'Weather', [['live', 'Live'], ['clear', 'Clear'], ['cloudy', 'Cloudy'], ['rain', 'Rain'], ['storm', 'Storm'], ['snow', 'Snow'], ['fog', 'Fog']], w ? `From ${w.source}` : 'No live weather yet'),
    k.pick('season', 'Season', [['live', 'Live'], ['spring', 'Spring'], ['summer', 'Summer'], ['autumn', 'Fall'], ['winter', 'Winter']], 'Leaves and grass'),
    k.pick('life', 'Street life', [[0, 'Off'], [1, 'Some'], [2, 'More']], 'People, cars and animals')); } });
  O.add({ id: 'sound', title: 'Sound', build: (k) => block(k.slide('volume', 'Volume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`)) });
  O.add({ id: 'controls', title: 'Controls', build: (k) => block(
    k.slide('sensitivity', 'Look speed', 0.2, 3, 0.05, (v) => `${v.toFixed(2)}×`),
    k.toggle('invertY', 'Flip up and down'),
    g.hud.touch ? null : k.toggle('flyByMouse', 'Mouse steers the seaplane', 'Off: keys fly, the mouse looks around'),
    k.pick('sway', 'Camera sway', [['off', 'Off'], ['gentle', 'Gentle'], ['full', 'Full']], 'With your steps, seen through your own eyes')) });
  O.add({ id: 'picture', title: 'Picture', build: (k) => block(
    k.slide('fov', 'Field of view', 55, 100, 1, (v) => `${v}°`),
    k.pick('viewRadius', 'Detail distance', [[320, 'Near'], [440, 'Medium'], [560, 'Far'], [760, 'Very far']]),
    k.pick('renderScale', 'Sharpness', [[0.6, 'Low'], [0.8, 'Medium'], [1, 'Full']]),
    k.toggle('shadows', 'Shadows'),
    k.toggle('auto', 'Adjust by itself', 'Lowers the picture settings when it runs slowly'),
    k.toggle('calm', 'Save battery', 'At most 30 frames a second')) });
  O.add({ id: 'screen', title: 'On screen', build: (k) => block(
    document.fullscreenEnabled ? k.line('Full screen', button(document.fullscreenElement ? 'Leave' : 'Turn on', () => { void fullscreen(!document.fullscreenElement).then(k.again); }, 'plain')) : null,
    k.toggle('minimap', 'Small map'),
    g.hud.touch ? null : k.toggle('hints', 'Key hints')) });

  // Erasing takes two presses, and a double-click is only one.
  let wipe = 0, wipeAt = 0, moving = false;
  O.add({ id: 'progress', title: 'Progress', leave: () => { wipe = 0; }, build: (k) => {
    const erase = button(wipe ? 'Really erase everything' : 'Erase progress', () => { if (!wipe) { wipe = 1; wipeAt = performance.now(); k.again(); setTimeout(() => { if (wipe) { wipe = 0; O.refresh('progress'); } }, 5000); } else if (performance.now() - wipeAt > 700) { wipe = 0; g.restart(); } }, wipe ? 'go small' : 'plain');
    return block(
      el('div', 'row', button('Run the tutorial', () => { k.close(); g.tutorial.begin(); }, 'plain'), button('Move to another device', () => { moving = !moving; k.again(); }, 'plain'), erase),
      moving ? move(g) : null,
      el('p', 'fine', `Saved in this browser only.${/iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? ' Safari can forget a page after a week without a visit. An icon on the Home Screen keeps its progress.' : ''}`),
      el('p', 'fine', 'Map data © OpenStreetMap contributors (ODbL). Buildings and neighborhoods from the City of Chicago data portal, heights from USGS LiDAR. Weather and waves by Open-Meteo.com (CC BY 4.0) or the National Weather Service. Motion capture data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.'));
  } });
}

/** Progress as a text code: the phone and the computer each keep their own. */
function move(g: Game) {
  const out = el('textarea', 'code'), inp = el('textarea', 'code'), note = el('p', 'fine');
  out.readOnly = true; out.rows = 3; out.setAttribute('aria-label', 'Code with your progress'); out.onfocus = () => out.select();
  inp.rows = 3; inp.placeholder = 'Paste a code from the other device'; inp.setAttribute('aria-label', 'Code from the other device'); inp.spellcheck = false;
  void packSave(g.store.data).then((t) => { out.value = t; });
  const copy = button('Copy', () => { out.select(); const ok = () => text(copy, 'Copied'); if (navigator.clipboard) void navigator.clipboard.writeText(out.value).then(ok, () => { if (document.execCommand('copy')) ok(); }); else if (document.execCommand('copy')) ok(); }, 'plain');
  let warned = 0;
  const load = button('Use this code', () => { if (performance.now() - warned < 700) return; void unpackSave(inp.value).then((s) => { if (!s) { text(note, 'That is not a complete code. Copy all of it, from CHI- to the end.'); return; } if (s.xp < g.store.data.xp && load.textContent === 'Use this code') { text(note, `This code has ${s.xp.toLocaleString('en-US')} XP. You have ${g.store.data.xp.toLocaleString('en-US')} here, and it would be replaced.`); text(load, 'Replace it'); warned = performance.now(); return; } if (!g.store.replace(s)) { text(note, 'This browser has no room to keep progress, so nothing was changed.'); return; } location.reload(); }); }, 'plain');
  return el('div', 'move', el('p', '', 'Copy this on one device, send it to yourself, and paste it on the other.'), out, copy, inp, load, note);
}
