// For her openings on lamp 2 and lamp 6: which first answers let the player force the trap (blind peck on lamp 3), and one full line for the builder's test.
const W = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win = (b: string) => { for (const [a, c, d] of W) if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a]; return ''; };
const put = (b: string, i: number, c: string) => b.slice(0, i) + c + b.slice(i + 1), E = (b: string) => [...b].map((c, i) => (c === '.' ? i : -1)).filter((i) => i >= 0);
const memo = new Map<string, number>();
function val(b: string, x: boolean): number { const k = b + x; if (memo.has(k)) return memo.get(k)!; const w = win(b); let v: number; if (w) v = w === 'X' ? 1 : -1; else if (!b.includes('.')) v = 0; else { v = x ? -2 : 2; for (const i of E(b)) { const q = val(put(b, i, x ? 'X' : 'O'), !x); v = x ? Math.max(v, q) : Math.min(v, q); } } memo.set(k, v); return v; }
const TOP = 2, trap = (b: string) => b[TOP] === '.' && val(put(b, TOP, 'X'), false) === -1;
const best = (b: string) => { const vs = E(b).map((i) => val(put(b, i, 'X'), false)), t = Math.max(...vs); return E(b).filter((_, k) => vs[k] === t); };
// b with the hen to move; n = her peck number
function steer(b: string, n: number): boolean { if (win(b) || !b.includes('.')) return false; if (n >= 2 && trap(b)) return true; return best(b).every((i) => { const c = put(b, i, 'X'); return !win(c) && E(c).some((j) => { const d = put(c, j, 'O'); return val(d, true) <= 0 && steer(d, n + 1); }); }); }
const show = (b: string) => `${b.slice(0, 3)}/${b.slice(3, 6)}/${b.slice(6)}`;
function tell(b: string, n: number, pad: string) { if (n >= 2 && trap(b)) { console.log(`${pad}${show(b)}  <- wait for the cow here (peck ${n})`); return; } for (const i of best(b)) { const c = put(b, i, 'X'), j = E(c).find((k) => { const d = put(c, k, 'O'); return val(d, true) <= 0 && steer(d, n + 1); })!; console.log(`${pad}she pecks ${i + 1}, you take ${j + 1}`); tell(put(c, j, 'O'), n + 1, pad + '  '); } }
for (const o of [1, 5]) { const c = put('.........', o, 'X'), ok = E(c).filter((j) => { const d = put(c, j, 'O'); return val(d, true) <= 0 && steer(d, 2); }); console.log(`she opens on ${o + 1}: answers that force it: ${ok.map((k) => k + 1).join(', ')}`); if (ok.length) { console.log(`  you take ${ok[0] + 1}`); tell(put(c, ok[0], 'O'), 2, '    '); } }
// After the blind peck: is it truly won for the player, by force?
