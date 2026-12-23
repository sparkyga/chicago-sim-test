import { boot } from './boot.mjs';
const s = await boot({ radius: 160 });
const { game: G, player: P } = s, PR = G.prompts, offer = PR.offer.bind(PR);
let log = false;
PR.offer = (o) => { if (log) console.log(o.label, o.dist.toFixed(2), new Error().stack.split('\n').slice(2, 5).join(' | ').slice(0, 300)); offer(o); };
await s.put(-326.6, -3133.2); log = true; s.frame(); log = false;
console.log(P.x, P.y, P.z, [...G.sites.live.keys()].filter((k) => /hunt|goat|wrig/.test(k)).join(' '));
await s.put(-365.4, -3110); log = true; s.frame(); s.frame(); log = false;
for (const q of [[-365.4, -3110], [-365.4, -3111.5], [-365.4, -3108.6]]) { await s.put(...q); log = true; s.frame(); log = false; console.log('--', q, PR.current?.label); }
process.exit(0);
