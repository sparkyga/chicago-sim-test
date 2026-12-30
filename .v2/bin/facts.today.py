"""Takes the names that the drawn fronts carry themselves out of today.ts ($OUT/facts/moved.json of facts.fronts.py), and puts back those they no longer do. What is out stands in .v2/new/fronts-moved.json."""
import json, os
f, m = 'src/landmarks/hoods/today.ts', '.v2/new/fronts-moved.json'; s = open(f).read(); old = json.load(open(m)) if os.path.exists(m) else []; new = json.load(open(os.environ['OUT'] + '/facts/moved.json'))
back = [q for q in old if q not in new and q not in s]; s = s.replace('const ROWS: Row[] = [\n', 'const ROWS: Row[] = [\n' + ''.join(q + '\n' for q in back), 1); n = 0
for q in new:
    if q + '\n' in s: s = s.replace(q + '\n', '', 1); n += 1
open(f, 'w').write(s); json.dump(new, open(m, 'w'), indent=0, ensure_ascii=False); print(n, 'names moved,', len(back), 'back')
