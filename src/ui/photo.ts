import { U } from '../render/materials';
import { audio } from '../core/audio';
import { chicago, chicagoHour, clockText, sunDay } from '../core/clock';
import { key } from '../core/input';
import { cap, onLayout } from '../core/keys';
import { conditions, type Weather } from '../core/live';
import { handheld, saveSettings, type Settings } from '../core/settings';
import type { Conditions } from '../render/atmosphere';
import type { Game } from '../game/game';
import { gridAt } from '../game/grid';
import { el, press, show, text } from './dom';
import { icon } from './live';
import { DISPLAY, INK, PAPER, RED, star } from './map';

/** How far the camera may go from the figure, in metres. A vehicle whose camera starts further out keeps that room. */
const REACH = 6;
const SKIES: ['now' | Exclude<Settings['weather'], 'live'>, string, Weather['kind'] | null][] = [['now', 'As it is', null], ['clear', 'Clear', 'clear'], ['cloudy', 'Cloudy', 'cloudy'], ['rain', 'Rain', 'rain'], ['storm', 'Storm', 'storm'], ['snow', 'Snow', 'snow'], ['fog', 'Fog', 'fog']];
/** Round buttons for a phone. */
const ROUND = [key('KeyK', 'K', 'Picture'), key('KeyE', 'E', 'Up'), key('KeyQ', 'Q', 'Down')];
const DATE = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Chicago' });
const YMD = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });

/** A button that also hears a second finger, while a thumb is on the stick. */
const button = (label: string, act: () => void, cls = '') => { const b = el('button', cls, label); b.type = 'button'; press(b, act); return b; };

/** Photo mode. The world stands still, the camera moves freely around the figure, and hour, weather and field of view are only for the picture. */
export class Booth {
  readonly root = el('div', 'photo');
  /** The controls. */
  readonly panel = el('div', 'booth');
  on = false;
  /** Somebody asked for it. It opens when the frame is over: until then the game still moves the figure and the camera. */
  asked = false;
  /** Runs when it opens and when it is over. */
  onOpen: () => void = () => {};
  onClose: () => void = () => {};
  /** The big button. A controller starts here. */
  readonly shutter: HTMLButtonElement;

  private hour = el('input'); private hourT = el('b');
  private lens = el('input'); private lensT = el('b');
  private sky = new Map<string, HTMLButtonElement>();
  private you: HTMLButtonElement; private rim: HTMLButtonElement;
  /** Brown, with soft edges, as on a postcard: for whoever has delivered all of those from 1909. */
  private brown: HTMLButtonElement; private old = false;
  private said = el('p'); private shot = el('div', 'shot', this.said); private help = el('div', 'boothkeys');
  private yaw = 0; private pitch = 0; private vx = 0; private vy = 0; private vz = 0; private reach = REACH;
  private was: { q: Conditions; zoom: number; seen: boolean } | null = null;
  private kind: (typeof SKIES)[number][0] = 'now';
  /** The hour was moved. */
  private moved = false;
  /** The figure is in the picture. */
  private shown = true;
  /** Lamps and shop windows have to catch up with the hour. */
  private stale = false;
  private busy = false;

  constructor(private g: Game) {
    const dial = (name: string, i: HTMLInputElement, t: HTMLElement, min: number, max: number, step: number, set: (v: number) => void) => {
      i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.setAttribute('aria-label', name);
      i.addEventListener('input', () => { set(Number(i.value)); });
      return el('label', 'dial', el('span', '', name, t), i);
    };
    const hour = dial('Hour', this.hour, this.hourT, 0, 23.75, 0.25, (v) => { this.moved = true; this.light(); text(this.hourT, clockText(this.time(v))); }); hour.classList.add('hour');
    const lens = dial('Field of view', this.lens, this.lensT, 16, 110, 1, (v) => this.angle(v));
    const skies = el('div', 'skies', ...SKIES.map(([id, name, k]) => { const b = button('', () => { this.kind = id; this.light(); }); b.title = name; b.setAttribute('aria-label', name); b.append(k ? icon(k, false) as unknown as Node : el('span', '', 'Now')); this.sky.set(id, b); return b; }));
    skies.setAttribute('role', 'group'); skies.setAttribute('aria-label', 'Weather');
    this.you = button('You', () => { this.shown = !this.shown; if (this.shown) this.back(); this.marks(); });
    this.rim = button('Frame', () => { g.settings.photoFrame = !g.settings.photoFrame; saveSettings(g.settings); this.marks(); });
    this.you.title = 'Show or hide your figure'; this.rim.title = 'A white edge with the address and the date';
    this.brown = button('1909', () => { this.old = !this.old; U.uAged.value = this.old ? 1 : 0; this.marks(); }); this.brown.title = 'As on an old postcard';
    this.shutter = button('', () => { void this.take(); }, 'go');
    const k = el('kbd', '', cap('K')); this.shutter.append('Take the picture', k); onLayout(() => { text(k, cap('K')); this.padded = null; });
    const done = button('', () => this.close(), 'quit'); done.append('Done', el('kbd', '', 'Esc'));
    this.panel.append(hour, skies, lens, el('div', 'yes', this.you, this.rim, this.brown), this.shutter, done);
    this.panel.setAttribute('role', 'dialog'); this.panel.setAttribute('aria-label', 'Photo mode');
    // A click leaves no focus behind, or Space would press the button again instead of moving the camera up.
    this.panel.addEventListener('click', (e) => { if (e.detail) (document.activeElement as HTMLElement | null)?.blur?.(); });
    for (const i of [this.hour, this.lens]) i.addEventListener('pointerup', () => i.blur());
    this.said.setAttribute('role', 'status');
    this.root.append(this.panel, this.help, this.shot);
    this.root.hidden = true;
  }

  /** The chosen hour on the day it is in the game. */
  private time(h = Number(this.hour.value)) {
    if (!this.moved) return this.was!.q.time;
    const [m, d, y] = YMD.format(this.was!.q.time).split('/').map(Number);
    return chicago(y, m, d, Math.floor(h), Math.round((h % 1) * 60));
  }

  open() {
    const { g } = this, { stage, avatar, player: P } = g, cam = stage.camera;
    this.asked = false;
    if (this.on || !g.settled) return;
    this.on = true;
    this.brown.hidden = !g.quests.has('postcards'); this.old = false;
    this.was = { q: stage.conditions, zoom: stage.zoom, seen: avatar.root.visible };
    this.kind = 'now'; this.moved = false; this.vx = this.vy = this.vz = 0;
    // From one's own eyes the figure would be in the way, so it starts without it.
    this.shown = !g.first && avatar.root.visible;
    this.yaw = cam.rotation.y; this.pitch = cam.rotation.x;
    this.reach = Math.max(REACH, Math.hypot(cam.position.x - P.x, cam.position.y - P.y - 1, cam.position.z - P.z) + 1.5);
    const t = stage.conditions.time, sun = sunDay(t), at = (ms: number) => `${((chicagoHour(new Date(ms)) / 24) * 100).toFixed(1)}%`;
    this.hour.value = String(Math.round(chicagoHour(t) * 4) / 4); text(this.hourT, clockText(t));
    this.hour.style.setProperty('--rise', at(sun.rise)); this.hour.style.setProperty('--set', at(sun.set));
    const f = Math.round(g.settings.fov + stage.zoom); this.lens.value = String(f); this.angle(f);
    show(this.root, true); text(this.said, '');
    g.input.loose = true; g.input.unlock(); g.input.clear();
    g.hud.root.classList.add('shooting');
    g.beacon.mesh.visible = false; g.finder.trail.mesh.visible = false;
    avatar.whole(); stage.clip();
    this.marks();
    this.onOpen();
    P.autoRun = false;
  }

  close() {
    if (!this.on) return;
    const { stage, avatar, input, hud } = this.g, w = this.was!;
    this.on = false; this.was = null; if (this.old) { this.old = false; U.uAged.value = 0; }
    stage.conditions = w.q; stage.zoom = w.zoom; stage.lens();
    avatar.root.visible = w.seen;
    show(this.root, false);
    hud.root.classList.remove('shooting');
    input.loose = false; input.clear();
    stage.air.apply(w.q, stage.camera.position, 0); this.g.frozen(0, true); // or streets would stay wet for a while, and lamps lit
    this.g.rig.cut();
    this.onClose();
  }

  private padded: boolean | null = null;
  /** The line at the top names keys, or buttons while a controller is in use. */
  private keys(pad: boolean) {
    if (pad === this.padded) return;
    this.padded = pad;
    const l: [string[], string][] = pad ? [[['Right stick'], 'Look'], [['Left stick'], 'Move'], [['RT', 'LT'], 'Up, down'], [['LB', 'RB'], 'Closer, wider'], [['Cross'], 'Choose, change'], [['A'], 'Press'], [['B'], 'Done']] : [[['Mouse'], 'Hold and look'], [['W', 'A', 'S', 'D'], 'Move'], [['E', 'Q'], 'Up, down'], [['Wheel'], 'Closer, wider']];
    this.help.replaceChildren(...l.map(([k, t]) => el('span', '', ...k.map((q) => el('kbd', '', pad ? q : cap(q))), t)));
  }

  private marks() {
    for (const [b, on] of [[this.you, this.shown], [this.rim, this.g.settings.photoFrame], [this.brown, this.old], ...SKIES.map(([id]) => [this.sky.get(id)!, id === this.kind])] as [HTMLElement, boolean][]) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
    this.g.avatar.root.visible = this.shown;
  }

  private light() {
    const { g } = this, d = g.live.data;
    g.stage.conditions = this.kind === 'now' && !this.moved ? this.was!.q : conditions(this.time(), g.live.age < 180 ? d.weather : null, d.waves, { weather: this.kind === 'now' ? g.settings.weather : this.kind });
    this.stale = true;
    this.marks();
  }

  private angle(v: number) { const s = this.g.stage; text(this.lensT, `${Math.round(v)}°`); s.zoom = v - this.g.settings.fov; s.lens(); }

  private free(x: number, y: number, z: number) { const R = this.g.rig, r = 0.24; return R.clear(x, y, z) && R.clear(x + r, y, z) && R.clear(x - r, y, z) && R.clear(x, y, z + r) && R.clear(x, y, z - r); }

  /** Step back far enough that the figure is not in the lens. */
  private back() {
    const p = this.g.stage.camera.position, R = this.g.avatar.root.position, sx = Math.sin(this.yaw), sz = Math.cos(this.yaw);
    if (Math.hypot(p.x - R.x, p.z - R.z) > 1.1) return;
    let r = 0.6;
    while (r < 2.8 && this.free(R.x + sx * (r + 0.2), p.y, R.z + sz * (r + 0.2))) r += 0.2;
    p.x = R.x + sx * r; p.z = R.z + sz * r;
  }

  frame(dt: number) {
    const { g } = this, { input: I, stage } = g, cam = stage.camera, p = cam.position, R = g.avatar.root.position, C = g.player, own = this.panel.contains(document.activeElement);
    if (I.hit('Backspace') || I.pressed.has(1)) { this.close(); return; }
    if (I.hit('KeyK') || (!own && I.hit('Enter'))) void this.take();
    g.frozen(dt, this.stale); this.stale = false;
    g.onKeys(ROUND, ''); // with fingers the thumbs keep their places
    this.keys(I.padded && !I.touch);
    // Look. A long lens turns slower.
    const [mx, my] = I.look(), s = 0.0021 * g.settings.sensitivity * Math.min(1.2, Number(this.lens.value) / 72);
    this.yaw -= mx * s; this.pitch = Math.max(-Math.PI / 2, Math.min(1.5, this.pitch + (g.settings.invertY ? my : -my) * s));
    cam.rotation.set(this.pitch, this.yaw, 0);
    const wide = I.wheel * 0.0009 + ((I.held('KeyF') ? 1 : 0) - (I.held('KeyH') ? 1 : 0)) * dt * 0.9;
    if (wide) { const v = Math.max(16, Math.min(110, Number(this.lens.value) * Math.exp(wide))); this.lens.step = 'any'; this.lens.value = String(v); this.lens.step = '1'; this.angle(v); }
    // Move, eased in and out, along the way one looks. While a control has the focus, Space belongs to it.
    const [f, r] = I.move(false), up = Math.max(-1, Math.min(1, (I.held('KeyE') || (!own && I.held('Space')) ? 1 : 0) - (I.held('KeyQ', 'KeyC') ? 1 : 0) + I.trigger(7) - I.trigger(6))), v = I.held('ShiftLeft') ? 5 : 2, k = 1 - Math.exp(-10 * dt);
    this.vx += ((-Math.sin(this.yaw) * f + Math.cos(this.yaw) * r) * v - this.vx) * k; this.vz += ((-Math.cos(this.yaw) * f - Math.sin(this.yaw) * r) * v - this.vz) * k; this.vy += (up * v * 0.7 - this.vy) * k;
    const ok = (x: number, y: number, z: number) => {
      const d = Math.hypot(x - C.x, y - C.y - 1, z - C.z);
      if (d > this.reach && d > Math.hypot(p.x - C.x, p.y - C.y - 1, p.z - C.z)) return false;
      if (this.shown && Math.hypot(x - R.x, z - R.z) < 0.55 && Math.abs(y - R.y - 0.95) < 1.15 && Math.hypot(x - R.x, z - R.z) < Math.hypot(p.x - R.x, p.z - R.z)) return false;
      return this.free(x, y, z) || (!this.free(p.x, p.y, p.z) && g.rig.clear(x, y, z));
    };
    // Along a wall it slides: each direction for itself.
    const dx = this.vx * dt, dy = this.vy * dt, dz = this.vz * dt;
    if (ok(p.x + dx, p.y + dy, p.z + dz)) p.set(p.x + dx, p.y + dy, p.z + dz);
    else { if (dx && ok(p.x + dx, p.y, p.z)) p.x += dx; else this.vx = 0; if (dz && ok(p.x, p.y, p.z + dz)) p.z += dz; else this.vz = 0; if (dy && ok(p.x, p.y + dy, p.z)) p.y += dy; else this.vy = 0; }
  }

  /** Save what the camera sees: to the share sheet on phones, else as a download. */
  async take() {
    if (this.busy) return;
    this.busy = true;
    try {
      const { g } = this, { stage } = g, R = stage.renderer, height = stage.camera.position.y - g.world.surface(g.player.x, g.player.z).y, size = R.getPixelRatio(), want = Math.min(3, (handheld() ? 2048 : 2560) / Math.max(innerWidth, innerHeight));
      // Sharper than the screen. The canvas can only be read in the same task that drew it.
      if (want > size) R.setPixelRatio(want);
      stage.render(0, height);
      const c = document.createElement('canvas'), o = R.domElement;
      if (this.old) this.card(c, o); else if (g.settings.photoFrame) this.print(c, o); else { c.width = o.width; c.height = o.height; c.getContext('2d')!.drawImage(o, 0, 0); }
      if (want > size) { stage.resize(); stage.render(0, height); }
      const blob = await new Promise<Blob | null>((done) => c.toBlob(done, 'image/png'));
      if (!blob) { text(this.said, 'That did not work'); return; }
      const flash = el('div', 'flash'); document.body.append(flash); setTimeout(() => flash.remove(), 420);
      audio.hush(false); audio.play('shutter'); setTimeout(() => { if (this.on) audio.hush(true); }, 500);
      this.prove(blob);
      const n = new Date(), two = (v: number) => String(v).padStart(2, '0');
      const file = new File([blob], `chicago-${n.getFullYear()}-${two(n.getMonth() + 1)}-${two(n.getDate())}-${two(n.getHours())}${two(n.getMinutes())}${two(n.getSeconds())}.png`, { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
      }
      const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      text(this.said, 'Picture saved'); setTimeout(() => text(this.said, ''), 3500);
    } finally { this.busy = false; }
  }

  /** The picture itself, small, for a few seconds. */
  private prove(blob: Blob) {
    const u = URL.createObjectURL(blob), i = el('img', 'proof');
    this.shot.querySelectorAll('.proof').forEach((e) => e.remove());
    i.src = u; i.alt = 'The picture just taken';
    this.shot.prepend(i);
    setTimeout(() => i.classList.add('out'), 4200); setTimeout(() => { i.remove(); URL.revokeObjectURL(u); }, 4700);
  }

  /** A postcard: soft edges that fade into a pale rim, and in the rim, if there is to be a frame, the place in italics. */
  private card(c: HTMLCanvasElement, o: HTMLCanvasElement) {
    const { g } = this, W = o.width, H = o.height, m = Math.round(Math.min(W, H) * 0.05), foot = g.settings.photoFrame ? Math.round(m * 1.9) : m, x = c.getContext('2d')!, P = g.player, rim = '#efe4c9';
    c.width = W + 2 * m; c.height = H + m + foot; x.fillStyle = rim; x.fillRect(0, 0, c.width, c.height); x.drawImage(o, m, m);
    x.save(); x.translate(m + W / 2, m + H / 2); x.scale(W / H, 1); const q = x.createRadialGradient(0, 0, H * 0.36, 0, 0, H * 0.74); q.addColorStop(0, 'rgba(239,228,201,0)'); q.addColorStop(0.55, 'rgba(226,206,168,.20)'); q.addColorStop(1, 'rgba(239,228,201,.96)'); x.fillStyle = q; x.fillRect(-H / 2, -H / 2, H, H); x.restore();
    if (!g.settings.photoFrame) return;
    const place = [g.explore.place?.n, g.explore.area].filter(Boolean).join(', ') || gridAt(P.x, P.z).text; x.fillStyle = '#5c3d26'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `italic 500 ${Math.round(m * 0.82)}px Georgia, 'Times New Roman', serif`; x.fillText(`${place}, Chicago`, c.width / 2, m + H + foot * 0.62, W);
  }

  /** A print with a white edge: address and place at the left, date and hour at the right, the four stars of the flag between them. */
  private print(c: HTMLCanvasElement, o: HTMLCanvasElement) {
    const { g } = this, t = g.stage.conditions.time, W = o.width, m = Math.round(Math.min(W, o.height) * 0.04), u = Math.min(m * 1.25, W / 17), foot = Math.round(u * 2.75), P = g.player, x = c.getContext('2d')!;
    c.width = W + 2 * m; c.height = o.height + m + foot;
    x.fillStyle = PAPER; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(o, m, m);
    const y = m + o.height, place = [g.explore.place?.n, g.explore.area].filter(Boolean).join(', ');
    x.fillStyle = INK; x.textBaseline = 'alphabetic';
    x.font = `800 ${u}px ${DISPLAY}`; x.textAlign = 'left'; x.fillText(gridAt(P.x, P.z).text, m, y + u * 1.24); x.textAlign = 'right'; x.fillText(DATE.format(t), c.width - m, y + u * 1.24);
    x.font = `600 ${u * 0.46}px Overpass, sans-serif`; x.globalAlpha = 0.78; x.fillText(clockText(t), c.width - m, y + u * 1.95); x.textAlign = 'left'; x.fillText(place, m, y + u * 1.95, c.width * 0.6); x.globalAlpha = 1;
    if (W > u * 21) for (let i = 0; i < 4; i++) star(x, c.width / 2 + (i - 1.5) * u * 1.02, y + u * 1.22, u * 0.36, RED, RED, 0.01);
  }
}
