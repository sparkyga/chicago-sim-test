import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { QUESTS } from '../../game/quests';
import { button, el, show, text } from '../../ui/dom';
import './jobs.css';

/** What the line above the prompt says while a run is on. */
export interface Status {
  /** Seconds on the clock. */
  time?: number;
  /** Seconds to stay under. Shown next to the clock. */
  limit?: number;
  /** How much is done or left: "3 of 9". */
  left: string;
  /** One short line, only while it helps. */
  hint?: string;
  /** The hint is about something that went wrong. */
  hot?: boolean;
  /** Direction to the next thing: 0 is straight ahead, positive to the right. */
  turn?: number;
  /** 0..1 along the bottom edge. */
  p: number;
}
export interface Run {
  id: string; name: string;
  /** One frame. Give what to show, or null once it is over. */
  tick(dt: number): Status | null;
  /** What the soundtrack should make of it. Against the clock it is a race. */
  music?: 'race';
  /** Clean up, whatever ended it. */
  over?(): void;
}

/** 62.4 seconds as 1:02.4 */
export const clock = (s: number) => { const t = Math.floor(s * 10) / 10, m = Math.floor(t / 60); return `${m}:${(t - m * 60).toFixed(1).padStart(4, '0')}`; };
/** 120 as 2:00 */
export const round = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const wrap = (a: number) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

/** Runs one thing at a time and shows how it goes. A menu pauses it; a teleport, Backspace or the run itself ends it. */
export class Runner {
  current: Run | null = null;
  private root = el('div', 'job');
  private name = el('b'); private time = el('span', 'clock2'); private left = el('span', 'left'); private turn = el('i', 'turn'); private hint = el('p'); private bar = el('i'); private keys = el('small', '', 'Backspace stops'); private stopBtn = button('Stop', () => this.stop(true));
  private at: [number, number] = [0, 0];
  /** Seconds this one has been on. */
  private age = 0;

  constructor(private g: Game) {
    this.root.append(this.name, this.time, this.left, this.turn, this.hint, this.keys, this.stopBtn, el('span', 'bar2', this.bar));
    this.root.hidden = true;
    // While a thumb steers, a second finger gets no click on some phones. So the button listens for the finger itself.
    const b = this.stopBtn;
    b.addEventListener('pointerup', (e) => { const r = b.getBoundingClientRect(); if (e.pointerType === 'touch' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) this.stop(true); });
    b.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    g.hud.mid.insertBefore(this.root, g.hud.mid.lastElementChild);
    g.each.push((dt) => this.update(dt));
    g.music.ask.push(() => this.current?.music);
  }

  /** Begin. During the tutorial only if the player asked for it, which ends the tutorial. */
  start(r: Run, asked = false): boolean {
    const { g } = this;
    if (g.tutorial.running) { if (!asked) return false; g.tutorial.stop(false); }
    if (this.current) this.stop();
    this.current = r;
    this.age = 0;
    this.at = [g.player.x, g.player.z];
    return true;
  }

  stop(say = false) {
    const r = this.current;
    if (!r) return;
    this.current = null;
    show(this.root, false);
    r.over?.();
    if (say) { this.g.hud.say(`${r.name} stopped`, 2.4); audio.play('click'); }
  }

  private update(dt: number) {
    const { g, current: r } = this, P = g.player;
    if (!r) return;
    if (!g.settled || Math.hypot(P.x - this.at[0], P.z - this.at[1]) > 30) { this.stop(); return; }
    this.at = [P.x, P.z];
    if (!g.input.active || !dt) return;
    if (g.input.hit('Backspace') && g.question.root.hidden) { g.input.eat('Backspace'); this.stop(true); return; }
    this.age += dt;
    const s = r.tick(dt);
    if (this.current !== r) return;
    if (!s) { this.stop(); return; }
    show(this.root, true);
    text(this.name, r.name);
    show(this.time, s.time !== undefined); if (s.time !== undefined) { const c = g.hud.touch ? round(Math.floor(s.time)) : clock(s.time); text(this.time, s.limit ? `${c} / ${round(s.limit)}` : c); }
    text(this.left, s.left);
    show(this.turn, s.turn !== undefined); if (s.turn !== undefined) this.turn.style.transform = `rotate(${s.turn.toFixed(2)}rad)`;
    show(this.hint, !!s.hint); text(this.hint, s.hint ?? ''); this.hint.classList.toggle('hot', !!s.hot);
    text(this.keys, g.hud.how('Backspace stops', '')); show(this.keys, !g.hud.touch && this.age < 8); show(this.stopBtn, g.hud.touch);
    this.bar.style.transform = `scaleX(${Math.min(1, Math.max(0, s.p)).toFixed(3)})`;
  }
}

let runner: Runner | null = null;
export const runs = (g: Game) => (runner ??= new Runner(g));

/** Best time so far, or null. */
export const best = (g: Game, id: string): number | null => { const b = g.store.data.best[id]; return typeof b === 'number' && Number.isFinite(b) && b > 0 ? b : null; };

/** Once there is a best time, the journal lists it among the games, with the way back to the start. Copies of the game
 *  without that list simply go on. */
export function shelve(g: Game, id: string) {
  const G = (g as unknown as { games?: { list: { id: string }[]; add(p: object): void } }).games, q = QUESTS.find((v) => v.id === id)!;
  if (G && best(g, id) !== null && !G.list.some((v) => v.id === id)) G.add({ id, name: q.name, low: true, x: q.x, z: q.z, look: q.look, say: clock });
}

/** Write down a finished run and say how it went. */
export function finish(g: Game, id: string, name: string, s: number, counts: boolean, note = '') {
  const was = best(g, id), record = was === null || s < was;
  if (record) { g.store.data.best[id] = Math.round(s * 100) / 100; g.store.touch(); shelve(g, id); }
  g.hud.say(`${name}: ${clock(s)}.${note ? ` ${note}` : ''}${was === null ? '' : record ? ` ${clock(was - s).replace(/^0:0?/, '')} s better than before.` : ` Best ${clock(was)}.`}`, 7);
  if (counts && !g.quests.has(id)) g.quests.complete(id); else audio.play(record ? 'level' : 'found');
}

/** Where a walked or driven step crosses a line on the ground: 1 forward, -1 backward, 0 not at all.
 *  The line runs through (x, z) with `n` pointing the way to go, and is `half` metres wide to each side. */
export function crossed(a: [number, number], b: [number, number], x: number, z: number, n: [number, number], half: number): number {
  const u = (a[0] - x) * n[0] + (a[1] - z) * n[1], v = (b[0] - x) * n[0] + (b[1] - z) * n[1];
  if (u < 0 === v < 0) return 0;
  const t = u / (u - v), px = a[0] + (b[0] - a[0]) * t - x, pz = a[1] + (b[1] - a[1]) * t - z;
  return Math.abs(-px * n[1] + pz * n[0]) <= half ? (v >= 0 ? 1 : -1) : 0;
}

/** A line of [x, z] points with distances along it. */
export class Line {
  readonly s: number[] = [0];
  constructor(readonly p: readonly (readonly number[])[]) { for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  get length() { return this.s[this.s.length - 1]; }
  /** Point, and any further columns, at a distance. */
  at(d: number): number[] { const { s, p } = this; let i = 1; while (i < p.length - 1 && d > s[i]) i++; const t = Math.min(1, Math.max(0, (d - s[i - 1]) / (s[i] - s[i - 1] || 1))); return p[i].map((v, k) => p[i - 1][k] + (v - p[i - 1][k]) * t); }
  /** Direction of travel at a distance. */
  dir(d: number): [number, number] { const a = this.at(Math.max(0, d - 1)), b = this.at(Math.min(this.length, d + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
  /** Nearest place on the line: distance along it, and how far away it is. */
  near(x: number, z: number): { s: number; d: number } {
    let best = { s: 0, d: Infinity };
    for (let i = 1; i < this.p.length; i++) { const [ax, az] = this.p[i - 1], [bx, bz] = this.p[i], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - ax - ex * t, z - az - ez * t); if (d < best.d) best = { s: this.s[i - 1] + (this.s[i] - this.s[i - 1]) * t, d }; }
    return best;
  }
}
