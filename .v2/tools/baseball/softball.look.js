! await Y.at('south', { seed: 7 });
a lob | Y.phase('pitch'); X.to(X.B.plate.pitch.time - 0.32);
off to first | Y.phase('ready'); Y.on(true, false, false); Y.phase('pitch'); Y.S.plate.speed = 74; X.swing(0.0, 0, -0.045); let n = 0; while (!Y.S.what && n++ < 200) X.step(1/60); Y.since(0.62);
go for second? | Y.S.what = { call: 'safe', bases: 1, dropped: false, pick: 3.4, to: 2, clear: 3.3, dare: { base: 2, seen: 6.2, comes: 6.7 } }; Y.S.goal = 1; Y.since(3.1);
a ghost scores | Y.phase('ready'); Y.on(true, true, true); Y.phase('pitch'); Y.S.plate.speed = 104; X.swing(0, 0, 0.05); Y.S.plate.speed = 104; let n = 0; while (!Y.S.what && n++ < 200) X.step(1/60); let m = 0; while (Y.S.phase !== 'hero' && m++ < 900) X.step(1/60); X.step(1.0);
Trebes Park | Y.S.leave(); X.step(0.3); await Y.at('trebes', { seed: 7 }); Y.phase('ready'); X.step(0.8);
Wicker Park | Y.S.leave(); X.step(0.3); await Y.at('wicker', { seed: 7 }); Y.phase('ready'); X.step(0.8);
