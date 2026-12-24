// Writes trailer/plan.md from the list of shots in trailer/cut.json, so that both always say the same: node trailer/plan.cjs
const fs = require('fs'), path = require('path');
const cut = JSON.parse(fs.readFileSync(path.join(__dirname, 'cut.json'), 'utf8')), WHO = { A: 'claude/v2-film-a', B: 'claude/v2-film-b', C: 'claude/v2-film-c', D: 'claude/v2-film-d' };
const clock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
let t = 0, chapter = '';
const rows = cut.map((c) => { const at = t; t += c.seconds; if (c.chapter) chapter = c.chapter; return { ...c, at, chapter, first: !!c.chapter }; });
const out = [fs.readFileSync(path.join(__dirname, 'plan.head.md'), 'utf8').trim(), '', `${cut.length} shots, ${clock(t)}. ${Object.keys(WHO).map((w) => { const l = cut.filter((c) => c.cam === w); return `Camera ${w}: ${l.length} shots, ${l.reduce((n, c) => n + c.seconds, 0)} s`; }).join('. ')}.`];
for (const r of rows) {
  if (r.first) out.push('', `## ${r.chapter}, ${clock(r.at)}`, '');
  out.push(`- **${r.shot}** · ${clock(r.at)} · ${r.seconds} s · camera ${r.cam} · ${r.when}${r.hud ? ' · interface on' : ''}${r.phone ? ' · phone' : ''}`, `  - Where: ${r.place}`, `  - Camera: ${r.move}`, `  - What: ${r.does}`);
  if (r.caption) out.push(`  - Caption: "${r.caption.text}"${r.caption.sub ? `, below it "${r.caption.sub}"` : ''}`);
  if (r.keys) out.push(`  - Keys: ${r.keys.map((k) => `\`${k}\``).join(' ')}`);
  if (r.note) out.push(`  - Mind: ${r.note}`);
}
fs.writeFileSync(path.join(__dirname, 'plan.md'), `${out.join('\n')}\n`);
console.log(`trailer/plan.md: ${cut.length} shots, ${clock(t)}`);
