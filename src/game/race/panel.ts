import * as THREE from 'three';
import { audio } from '../../core/audio';
import { saveSettings, type Settings } from '../../core/settings';
import { button, el, press, show, text } from '../../ui/dom';
import { medal } from '../../ui/kit';
import type { Game } from '../game';
import { gap, MEDALS, stamp, wrap, type Course, type Race, type Races, type Result } from '../race';
import { byId } from '../vehicles';
import { sketch } from './sketch';

const MILE = 1609.34, FT = 3.28084;
/** What one has done with a course afterwards. */
export const DONE = { water: 'driven', ground: 'driven', air: 'flown', foot: 'run' } as const;
export const RIVALS: Settings['raceAgainst'][] = ['best', 'gold', 'off'];
/** Length of a course from gate to gate, all laps. */
export function length(c: Course) {
  let l = 0, p: { x: number; z: number } = c.start;
  for (let k = 0; k < (c.laps ?? 1); k++) for (const g of c.gates) { l += Math.hypot(g.x - p.x, g.z - p.z); p = g; }
  return l;
}
/** "2 laps, 0.9 miles, motorboat" */
export function facts(c: Course) {
  const m = length(c), n = c.laps ?? 1, who = c.rides.map((i) => byId(i).name.toLowerCase());
  return [n > 1 ? `${n} laps` : '', m < 500 ? `${Math.round((m * FT) / 50) * 50} ft` : `${(m / MILE).toFixed(1)} miles`, who.length > 2 ? `${who[0]} or others` : who.join(' or ') || 'on foot'].filter(Boolean).join(', ');
}
/** The medals and what they ask for, the ones one has in full colour. The fourth is not talked about before gold. */
export function medals(c: Course, have: number) {
  return el('div', 'racemedals', ...c.medals.map((t, i) => (i === 3 && have < 3 ? null : el('span', have > i ? 'on' : '', medal(i + 1, 30), el('b', '', stamp(t)), el('small', '', MEDALS[i + 1])))));
}

/** What races put on the screen: the clock at the top, the arrow at the edge, and the two cards. */
export class Panel {
  private top = el('div', 'race'); private time = el('strong'); private lap = el('span', 'lap'); private gate = el('span', 'gates'); private bar = el('div', 'racebar'); private me = el('i', 'me'); private other = el('i', 'other');
  private place = el('small'); private diff = el('b'); private delta = el('div', 'racesplit', this.place, this.diff); private hint = el('p'); private hold = el('div', 'racehold', el('i'), el('span')); private told = -9; private lampRow = el('div', 'racelights', el('i'), el('i'), el('i'));
  private arrow = el('div', 'racearrow', el('i'), el('span'));
  readonly card = el('div', 'ask racecard');
  private deltaT = 0; private cardAge = 0;
  private v = new THREE.Vector3();

  constructor(private g: Game, private races: Races) {
    this.bar.append(this.other, this.me);
    this.top.append(el('div', 'racerow', this.lap, this.time, this.gate), this.bar, this.delta, this.hint, this.hold);
    for (const e of [this.top, this.lampRow, this.arrow, this.card, this.delta, this.hint, this.hold]) e.hidden = true;
    this.card.setAttribute('role', 'group');
    g.hud.root.append(this.top, this.lampRow, this.arrow);
    g.hud.mid.insertBefore(this.card, g.hud.mid.lastElementChild);
  }

  // ------------------------------------------------------------ the race --
  begin(r: Race) {
    show(this.top, false); show(this.card, false); show(this.delta, false); this.deltaT = 0;
    show(this.lap, (r.course.laps ?? 1) > 1); show(this.other, !!r.rival); this.other.classList.toggle('gold', this.g.settings.raceAgainst === 'gold'); this.card.classList.remove('done');
  }
  end() { for (const e of [this.top, this.lampRow, this.arrow, this.card]) show(e, false); }

  run(r: Race, hint: { text: string; hot: boolean } | null, held: number, key: string) {
    const over = r.state === 'over', n = r.plan.length, laps = r.course.laps ?? 1, H = this.g.hud;
    show(this.top, !over && r.state !== 'fly');
    text(this.time, stamp(Math.floor(r.time * 100) / 100));
    if (laps > 1) text(this.lap, `Lap ${Math.min(laps, Math.floor(r.next / n) + 1)} of ${laps}`);
    text(this.gate, laps > 1 ? `${Math.min(n, (r.next % n) + 1)} / ${n}` : `Gate ${Math.min(n, r.next + 1)} / ${n}`);
    const at = (e: HTMLElement, p: number) => { e.style.transform = `translateX(${(p * 100).toFixed(1)}%)`; };
    at(this.me, r.along(r.spot.x, r.spot.z, r.next));
    if (r.rival) { const p = r.rival.at(r.time); let k = 0; while (k < r.total && (r.rival.split(k) ?? 1e9) <= r.time) k++; at(this.other, r.along(p.x, p.z, k)); }
    show(this.hint, !!hint); if (hint) { text(this.hint, hint.text); this.hint.classList.toggle('hot', hint.hot); }
    if (!hint && r.state === 'lights' && !this.races.runs(r.course.id)) { show(this.hint, true); this.hint.classList.remove('hot'); text(this.hint, H.how(`${H.name('KeyW', 'W')} just as they turn green gives a clean start`, 'Push the stick just as they turn green for a clean start')); }
    // Nobody has to take the lesson first. Whoever did not is told how a plane is steered, while it still runs along the water.
    if (!hint && r.state === 'run' && r.course.kind === 'air' && r.time > 0.8 && r.time < 7 && !this.races.runs(r.course.id) && !this.g.quests.has('solo')) { show(this.hint, true); this.hint.classList.remove('hot'); text(this.hint, H.how(this.g.settings.flyByMouse ? 'It takes off by itself. The mouse steers.' : 'It takes off by itself. A and D steer.', 'It takes off by itself. Your left thumb steers.', 'It takes off by itself. The left stick steers.')); }
    // Who only tapped the button reads what it wants, too.
    if (held > 0.02) this.told = r.clock + 1.4;
    const tell = held > 0.02 || (this.told > r.clock && this.told < r.clock + 1.5);
    show(this.hold, tell); if (tell) { (this.hold.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.min(1, held).toFixed(2)})`; text(this.hold.lastElementChild as HTMLElement, key === 'KeyR' ? 'Hold to restart' : 'Hold to leave'); }
    const L = r.lamps;
    show(this.lampRow, L >= 0);
    if (L >= 0) { this.lampRow.classList.toggle('go', L > 3); [...this.lampRow.children].forEach((e, i) => e.classList.toggle('on', i < L)); }
    this.point(r);
  }

  /** The arrow at the edge of the picture while the next gate is out of view. */
  private point(r: Race) {
    this.g.stage.camera.updateMatrixWorld(); // or it would point from where the camera was a frame ago
    const l = r.next < r.total && (r.state === 'run' || r.state === 'lights') ? r.plan[r.next % r.plan.length] : null, cam = this.g.stage.camera;
    if (!l) { show(this.arrow, false); return; }
    const k = l.mark === 'left' ? 4 : l.mark === 'right' ? -4 : 0, x = l.x + l.rx * k, z = l.z + l.rz * k, v = this.v.set(x, r.spot.y + 1.5, z).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert()), d = Math.hypot(x - r.spot.x, z - r.spot.z);
    const in3 = v.z < -0.5, half = Math.tan((cam.fov * Math.PI) / 360) * cam.aspect, off = !in3 || Math.abs(v.x / -v.z) > half * 0.94;
    show(this.arrow, off);
    if (!off) return;
    const a = wrap(Math.atan2(v.x, -v.z)), side = Math.sign(a) || 1, behind = Math.abs(a) > 2.2;
    this.arrow.classList.toggle('left', side < 0);
    this.arrow.style.transform = `translate(calc(${side < 0 ? '0vw' : '100vw'} - ${side < 0 ? '0' : '100'}%), 0)`;
    (this.arrow.firstElementChild as HTMLElement).style.transform = `rotate(${(behind ? side * 2.6 : side * 1.5708).toFixed(2)}rad)`;
    text(this.arrow.lastElementChild as HTMLElement, `${Math.round((d * FT) / 10) * 10} ft`);
  }

  /** Behind or ahead at a gate, against whoever one races or the best time. Where the gate has a name, that comes with it. */
  split(r: Race) {
    const i = r.next - 1, b = r.base(i), name = r.plan[i % r.plan.length].g.name ?? '';
    if (b === undefined && !name) return;
    const d = b === undefined ? 0 : r.splits[i] - b, good = d <= 0;
    text(this.place, name); show(this.place, !!name); text(this.diff, b === undefined ? stamp(r.splits[i]) : gap(d));
    this.delta.classList.toggle('good', b !== undefined && good); this.delta.classList.toggle('bad', !good);
    show(this.delta, true); this.deltaT = 2.4;
    this.delta.classList.remove('in'); void this.delta.offsetWidth; this.delta.classList.add('in');
    if (b !== undefined && r.next % Math.max(1, Math.round(r.plan.length / 6)) === 0) audio.tone(good ? 1568 : 392, 0.05, 0.25, 'sine', 0.12);
  }

  tick(dt: number) { this.cardAge += dt; if (this.deltaT > 0 && (this.deltaT -= dt) <= 0) show(this.delta, false); }

  // ----------------------------------------------------------- the cards --
  /** A line one can press: the key on a keyboard, a tap on a phone. */
  private act(key: string, label: string, act: () => void, cls = '') { const b = button('', () => {}, cls); b.onclick = null; b.append(el('kbd', '', key), el('span', '', label)); press(b, act); return b; }

  open(c: Course) {
    const { races: R, g } = this, H = g.hud, b = R.best(c.id), m = R.medal(c.id), who = g.settings.raceAgainst;
    // My own best run, whoever drives at the pace of the next medal, or nobody.
    const label = { best: 'My best', gold: m >= 3 ? `Skyline, ${stamp(R.pace(c.id))}` : `${MEDALS[m + 1]}, ${stamp(R.pace(c.id))}`, off: 'Nobody' };
    const row = el('div', 'racewho', el('span', '', 'Race against'), ...RIVALS.map((id, i) => { const q = this.act(String(i + 1), label[id], () => this.pick(c, id), id === who ? 'on' : ''); q.disabled = !this.can(c, id); q.setAttribute('aria-pressed', String(id === who)); return q; }));
    this.card.classList.remove('done');
    const map = el('canvas'), other = R.other(c), shut = other && R.locked(other.id);
    map.width = 240; map.height = 180; map.setAttribute('aria-hidden', 'true'); sketch(map.getContext('2d')!, c, 16, 16, 208, 148, '#8fcbe8', '#ffc83a');
    this.card.replaceChildren(
      el('div', 'racehead', el('div', '', el('b', '', c.name), el('p', '', c.line), el('p', 'racefacts', facts(c))), map),
      medals(c, m),
      el('p', 'racebest', [b === null ? `You have not ${DONE[c.kind]} it yet.` : `Your best: ${stamp(b)}${m ? `, ${MEDALS[m].toLowerCase()}` : ''}.`, shut ? 'Gold opens it the other way around.' : ''].filter(Boolean).join(' ')),
      this.can(c, 'best') || this.can(c, 'gold') ? row : '',
      el('div', 'answers', this.act(H.name('KeyE', 'E'), 'Start', () => R.begin(c.id), 'go2'), other && !shut ? this.act(H.name('KeyV', 'N'), c.after ? 'The first way around' : 'The other way around', () => R.open(other.id)) : null, this.act(H.name('Backspace', 'Backspace'), 'Not now', () => R.close(), 'leave')));
    this.cardAge = 0;
    show(this.card, true);
  }
  private can(c: Course, id: Settings['raceAgainst']) { const R = this.races; return id === 'best' ? !!R.shelf.get(c.id) && R.best(c.id) !== null : id === 'off' || !!R.gold[c.id]; }
  private pick(c: Course, id: Settings['raceAgainst']) { const s = this.g.settings; s.raceAgainst = id; saveSettings(s); audio.play('click'); this.open(c); }
  close() { show(this.card, false); }

  cardKeys(c: Course) {
    const I = this.g.input, hit = (k: string) => I.hit(k) && (I.eat(k), true);
    if (this.cardAge < 0.12) return;
    for (let i = 0; i < 3; i++) if (hit(`Digit${i + 1}`)) { if (this.can(c, RIVALS[i])) this.pick(c, RIVALS[i]); return; }
    if (I.padded && (I.pressed.has(14) || I.pressed.has(15))) { const l = RIVALS.filter((q) => this.can(c, q)), i = l.indexOf(this.g.settings.raceAgainst); if (l.length > 1) this.pick(c, l[(i + (I.pressed.has(15) ? 1 : l.length - 1) + l.length) % l.length]); return; }
    if (hit('KeyE') || hit('Enter') || (I.padded && hit('Space'))) { this.races.begin(c.id); return; }
    const other = this.races.other(c);
    if (other && !this.races.locked(other.id) && (hit('KeyN') || (I.padded && hit('KeyV')))) { this.races.open(other.id); return; }
    if (hit('Backspace') || (I.padded && hit('KeyC'))) this.races.close();
    for (const k of ['KeyN', 'KeyV']) I.eat(k);
  }

  result(r: Race, q: Result) {
    const c = q.course, H = this.g.hud, d = q.was === null ? null : q.time - q.was, next = this.races.after(c), up = q.medal > q.had, have = Math.max(q.medal, q.had), goal = c.medals[have]; // the next medal one does not have yet
    show(this.lampRow, false); show(this.arrow, false);
    const bars = q.splits.map((s, i) => { const b = r.base(i), b0 = i ? r.base(i - 1) : 0; return b === undefined || b0 === undefined ? null : s - (i ? q.splits[i - 1] : 0) - (b - b0); }), most = Math.max(0.4, ...bars.map((v) => Math.abs(v ?? 0)));
    const lap = q.laps.length > 1 ? Math.min(...q.laps) : 0;
    this.card.classList.add('done');
    this.card.replaceChildren(
      el('div', 'racetime', q.medal ? medal(q.medal, 58) : null, el('div', '', el('small', '', c.name), el('strong', '', stamp(q.time))), d === null ? null : el('em', d <= 0 ? 'good' : 'bad', gap(d))),
      el('p', '', q.enough === false ? `${q.misses} of ${q.splits.length} gates missed, so the time does not count. Make at least half of them.` : [up ? `${MEDALS[q.medal]}.` : '', q.was === null ? 'First time around.' : q.record ? 'New best.' : `Your best is ${stamp(q.was)}.`, q.misses ? `${q.misses} missed.` : '', lap ? `Best lap ${stamp(lap)}.` : '', !goal ? '' : have < 3 ? `${MEDALS[have + 1]} is ${(q.time - goal).toFixed(2)} s away.` : `There is one more, ${(q.time - goal).toFixed(2)} s away.`].filter(Boolean).join(' ')),
      bars.some((v) => v !== null) ? el('div', 'racebars', ...bars.map((v) => { const e = el('i', (v ?? 0) <= 0 ? 'good' : 'bad'); e.style.setProperty('--h', String(Math.min(1, Math.abs(v ?? 0) / most))); return e; })) : '',
      q.xp ? el('p', 'racexp', `+${q.xp} XP`) : '',
      el('div', 'answers', this.act(H.name('KeyR', 'R'), 'Again', () => r.again(), 'go2'), next ? this.act(H.name('KeyV', 'N'), `Next: ${next.name}`, () => { this.races.leave(); this.races.visit(next.id); }) : '', this.act(H.name('KeyE', 'E'), 'Leave', () => this.races.leave(), 'leave')));
    this.cardAge = 0;
    show(this.card, true);
  }

  overKeys(r: Race) {
    const I = this.g.input, hit = (k: string) => I.hit(k) && (I.eat(k), true), next = this.races.after(r.course);
    if (this.cardAge < 0.5) { for (const k of ['KeyR', 'KeyE', 'KeyN', 'Space', 'Enter', 'Backspace', 'KeyV']) I.eat(k); return; }
    if (hit('KeyR') || hit('Enter') || (I.padded && this.cardAge > 1 && hit('Space'))) { r.again(); return; }
    if (next && (hit('KeyN') || (I.padded && hit('KeyV')))) { this.races.leave(); this.races.visit(next.id); return; }
    if (hit('KeyE') || hit('Backspace')) this.races.leave();
    for (const k of ['KeyV', 'KeyN', 'Space']) I.eat(k);
  }
}
