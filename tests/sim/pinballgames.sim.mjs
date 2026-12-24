// Whole games of NORTH SIDE by three made-up players (pinbot.mjs): do they end, does aim pay, are the medals where they belong? `node tests/tools/making/go.mjs tests/tools/making/pinball/stats.mjs 150` plays more of them, on all cores.
import './env.mjs';
import { suite } from './boot.mjs';
import { MEDALS } from '../../src/landmarks/pinball/play';
import { PAY } from '../../src/landmarks/pinball/rules';
import { game, pick, SKILL } from './pinbot.mjs';

const t = suite('pinballgames');
{
  const out = {}; let still = 0, gone = 0, open = 0;
  for (const [who, n] of [['beginner', 14], ['middle', 12], ['good', 12]]) out[who] = Array.from({ length: n }, (_, i) => { const r = game(SKILL[who], i + 101); still += r.still; gone += r.gone; if (!r.over) open++; return r; });
  const mid = (w, k) => pick(out[w].map((r) => r[k]), 0.5), part = (w, m) => out[w].filter((r) => r.score >= m).length / out[w].length;
  t.ok(!open && !gone, `38 games by three made-up players all come to an end, no ball is lost (${still} kicks)`);
  t.ok(mid('beginner', 'score') < mid('middle', 'score') && mid('beginner', 'score') * 1.5 < mid('good', 'score'), `who aims better has more: ${['beginner', 'middle', 'good'].map((w) => mid(w, 'score')).join(', ')}`);
  t.ok(mid('middle', 'time') > 75 && mid('middle', 'time') < 270, `a game takes ${Object.keys(out).map((w) => (mid(w, 'time') / 60).toFixed(1)).join(', ')} minutes`);
  t.ok(part('middle', MEDALS[0]) > 0.5 && part('good', MEDALS[1]) > 0.3 && part('beginner', MEDALS[1]) < 0.2 && part('middle', MEDALS[2]) < 0.2, `medals: beginners bronze ${(part('beginner', MEDALS[0]) * 100).toFixed(0)}%, some practice silver ${(part('middle', MEDALS[1]) * 100).toFixed(0)}%, good ones silver ${(part('good', MEDALS[1]) * 100).toFixed(0)}% and gold ${(part('good', MEDALS[2]) * 100).toFixed(0)}%`);
  const all = [...out.beginner, ...out.middle, ...out.good], paid = Object.keys(PAY).length; t.ok(all.every((r) => r.score === Object.values(r.pays).reduce((a, b) => a + b, 0)) && paid > 10, 'every point on the drums was announced');
}
t.done();
