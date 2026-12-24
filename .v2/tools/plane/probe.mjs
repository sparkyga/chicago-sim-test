import { boot } from '@/tests/sim/boot.mjs';
const s = await boot({ save: { xp: 9999 } }); await s.go(2400, 1400); s.garage.summon('plane'); s.run(1.5);
const v = s.garage.current; console.log(v.y, v.model.root.position.y, v.flight.draft, v.flight.wet, v.grounded, v.flight.turnOver, v.pitch, v.roll, s.world.surface(v.x, v.z).y);
process.exit(0);
