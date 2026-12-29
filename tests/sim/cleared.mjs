// Started by tests/tools/cleared.mjs.
import { writeFileSync } from 'node:fs';
import { boot, pause } from './boot.mjs';
const { world: W } = await boot({ radius: 200, settings: { life: 0 } });
for (let i = 0; i < 40; i++) await pause(25);
const R = W.asked[0].filter((c) => c.what & 8).map((c) => c.ring.map(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10]));
writeFileSync(process.argv[2], JSON.stringify(R)); console.log(R.length, 'outlines'); process.exit(0);
