// What is written over the picture: captions, chapter names, key caps, pointers, a thumb on the phone. It is a layer of its own, so a word
// can be changed without filming again: rig.cjs draws it into quick looks, text.cjs draws it alone for the film.
const css = `
  .film { position: fixed; inset: 0; pointer-events: none; z-index: 99; color: #fff; font-family: var(--display); }
  .film .cap { position: absolute; left: 0; right: 0; margin: 0 auto; width: max-content; display: grid; justify-items: center; text-align: center; white-space: nowrap; text-shadow: 0 2px 5px #0e1a20b0, 0 0 26px #0e1a2090; }
  .film .cap.low { bottom: 58px; } .film .cap.high { top: 84px; } .film .cap.mid { top: 50%; }
  .film .cap b { font: 800 62px/1 var(--display); letter-spacing: .2px; }
  .film .cap span { font: 600 21px/1.35 var(--body); margin-top: 7px; }
  .film .cap.mid span { font-size: 31px; margin-top: 14px; }
  .film .cap i { display: block; height: 5px; width: 74px; border-radius: 3px; background: var(--flag-red); margin-bottom: 13px; }
  .film .cap.plate { background: #17252fe8; border-radius: 8px; padding: 13px 24px 11px; text-shadow: none; }
  .film .chapter { position: absolute; left: 34px; top: 50%; display: flex; align-items: center; gap: 11px; font: 800 33px/1 var(--display); letter-spacing: .3px; text-shadow: 0 2px 5px #0e1a20b0, 0 0 26px #0e1a2090; }
  .film .chapter.plate { background: #17252fe8; border-radius: 8px; padding: 10px 18px 9px 14px; text-shadow: none; }
  .film .chapter svg { position: static; width: 25px; height: 25px; filter: drop-shadow(0 1px 2px #0e1a2070); }
  .film .keys { position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: center; align-items: flex-end; gap: 14px; }
  .film .keys.side { right: 46px; bottom: 46px; justify-content: flex-end; } /* without the interface that corner is free, and the caption keeps its place */
  .film .keys .four { display: grid; grid-template-columns: repeat(3, auto); gap: 6px; } .film .keys .four > :first-child { grid-column: 2; } .film .keys .four > :nth-child(2) { grid-column: 1; }
  .film .key { box-sizing: border-box; min-width: 46px; height: 44px; padding: 3px 13px 0; border-radius: 7px; background: #f7f5ee; color: #17252f; font: 700 20px/38px var(--body); text-align: center; box-shadow: 0 5px 0 #b9b6a8, 0 8px 16px #0e1a2066; }
  .film .key.wide { min-width: 78px; } .film .key.bar { min-width: 210px; }
  .film .key.on { transform: translateY(4px); background: #b3ddf2; box-shadow: 0 1px 0 #7fa9bd, 0 3px 8px #0e1a2066; }
  .film .key.rat { width: 38px; min-width: 38px; height: 54px; padding: 0; border-radius: 19px; position: relative; } .film .key.rat::before { content: ''; position: absolute; left: 17px; top: 9px; width: 4px; height: 12px; border-radius: 2px; background: #17252f; }
  .film .point { position: absolute; font: 700 23px/1.2 var(--body); background: #17252fe8; border-radius: 5px; padding: 8px 14px 7px; white-space: nowrap; }
  .film > svg { position: absolute; inset: 0; width: 100%; height: 100%; } .film line { stroke: #fff; stroke-width: 2.5; } .film circle { fill: none; stroke: #fff; stroke-width: 2.5; }
  .film .thumb { position: absolute; width: 74px; height: 74px; margin: -37px 0 0 -37px; border-radius: 50%; background: #ffffff5c; border: 2.5px solid #ffffffd9; box-sizing: border-box; box-shadow: 0 3px 14px #0e1a2066; }
  .film .shade { position: absolute; inset: 0; background: #0b1216; }`;

/** Runs in the page. FILM.write(t, S, press) draws what shot S says at second t. press: [picture, key, 1 or 0] in order. */
const LAYER = (css) => {
  const film = document.createElement('div'), style = document.createElement('style'); film.className = 'film'; style.textContent = css; document.body.append(film); document.head.append(style);
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, px = (v) => `${v.toFixed(1)}px`, div = (c, on = film) => { const e = document.createElement('div'); e.className = c; on.append(e); return e; };
  const CODE = { Shift: 'ShiftLeft', Space: 'Space', Mouse: 'Mouse', Esc: 'Escape' }, code = (k) => CODE[k] ?? (/^\d$/.test(k) ? `Digit${k}` : `Key${k}`);
  /** Is this key down in picture f? A short tap stays down for a sixth of a second, so that one sees it. */
  const down = (press, c, f) => { let on = 0, at = -99; for (const [g, k, v] of press) { if (g > f) break; if (k !== c) continue; on = v; if (v) at = g; } return on || f - at < 5; };
  const STAR = Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 4.6 : 12, a = (i * Math.PI) / 6; return `${(12 + r * Math.sin(a)).toFixed(2)},${(12 - r * Math.cos(a)).toFixed(2)}`; }).join(' ');
  const write = (t, S, press = []) => {
    film.replaceChildren();
    const f = Math.round(t * 30), end = S.seconds, fades = (a, b, i = 0.3, o = 0.2) => Math.min(ease((t - a) / i), ease((b - t) / o));
    if (S.keys?.length) {
      const row = div(S.hud && S.caption?.at !== 'low' && S.keysAt !== 'side' ? 'keys' : 'keys side'), cap = (k, on) => { const e = div(`key${k === 'Space' ? ' bar' : k === 'Shift' ? ' wide' : k === 'Mouse' ? ' rat' : ''}${k !== 'Mouse' && down(press, code(k), f) ? ' on' : ''}`, on); if (k !== 'Mouse') e.textContent = k; else if (down(press, 'Mouse', f)) e.style.transform = `translate(${px(9 * Math.sin(t * 5.2))}, ${px(4 * Math.cos(t * 3.7))})`; };
      if (S.keysBottom != null) row.style.bottom = px(S.keysBottom);
      row.style.opacity = fades(S.keysFrom ?? 0, S.keysTo ?? end, 0.18, 0.12);
      const four = ['W', 'A', 'S', 'D'].every((k) => S.keys.includes(k)); if (four) { const g = div('four', row); for (const k of 'WASD') cap(k, g); }
      for (const k of S.keys) if (!four || !'WASD'.includes(k)) cap(k, row);
    }
    if (S.chapter && S.chapterName !== false) {
      const a = S.chapterFrom ?? 0.1, b = Math.min(S.chapterTo ?? 1.9, end); if (t >= a && t <= b) { const e = div(`chapter${S.chapterPlate ? ' plate' : ''}`); e.style.opacity = fades(a, b, 0.25, 0.25); e.style.transform = `translate(${px((1 - ease((t - a) / 0.35)) * -16)}, -50%)`; e.innerHTML = `<svg viewBox="0 0 24 24"><polygon points="${STAR}" fill="#e4002b"/></svg>`; e.append(S.chapter); }
    }
    for (const c of [S.caption ?? []].flat()) {
      const a = c.from ?? (end <= 1.5 ? 0 : 0.2), b = c.to ?? end, quick = end <= 1.5; if (t < a || t > b) continue;
      const at = c.at ?? (S.hud ? 'high' : 'low'), i = ease((t - a) / (quick ? 0.16 : 0.3)), o = Math.min(i, b >= end ? 1 : ease((b - t) / 0.2)), e = div(`cap ${at}${c.plate ? ' plate' : ''}`); e.style.opacity = o; e.style.transform = `translateY(${px((1 - i) * 16)})${at === 'mid' ? ' translateY(-50%)' : ''}`;
      if (c.bottom != null) e.style.bottom = px(c.bottom); if (c.top != null) e.style.top = c.top;
      if (c.bar !== false) { const n = document.createElement('i'); n.style.width = px(74 * ease((t - a - 0.06) / 0.3)); e.append(n); }
      const w = document.createElement('b'); w.textContent = c.text; if (c.size) w.style.fontSize = px(c.size); e.append(w); if (c.sub) { const s = document.createElement('span'); s.textContent = c.sub; e.append(s); }
    }
    for (const p of S.points ?? []) {
      const a = p.from ?? 0, b = p.until ?? end; if (t < a || t > b) continue;
      const k = ease((t - a) / 0.25), o = Math.min(1, ease((b - t) / 0.15)), e = div('point'); e.textContent = p.text; e.style.left = px(p.box[0]); e.style.top = px(p.box[1]); e.style.opacity = o * ease((t - a) / 0.18);
      const r = e.getBoundingClientRect(), x0 = Math.min(r.right, Math.max(r.left, p.to[0])), y0 = Math.min(r.bottom, Math.max(r.top, p.to[1])), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), x = x0 + (p.to[0] - x0) * k, y = y0 + (p.to[1] - y0) * k; s.style.opacity = o; s.innerHTML = `<line x1="${x0}" y1="${y0}" x2="${x}" y2="${y}"/>${k > 0.98 ? `<circle cx="${p.to[0]}" cy="${p.to[1]}" r="7"/>` : ''}`; film.append(s);
    }
    const g = Math.max(S.fadeIn ? 1 - t / S.fadeIn : 0, S.fadeOut ? 1 - (end - t) / S.fadeOut : 0); if (g > 0) { const e = document.createElement('div'); e.className = 'shade'; e.style.opacity = Math.min(1, g); film.prepend(e); }
  };
  /** A thumb on the glass of the phone at x, y (points of the phone's own screen). It is drawn into the picture itself. */
  const thumb = (x, y) => { const e = div('thumb'); e.style.left = px(x); e.style.top = px(y); };
  window.FILM = { write, thumb, film };
};
module.exports = { css, LAYER };
