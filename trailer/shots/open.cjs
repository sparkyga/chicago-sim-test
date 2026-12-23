// Two shots to copy from: a flight without the interface, and play with it.
module.exports = [
  { id: 'lake', seconds: 5, fly: true, date: '2026-06-21T05:32:00-05:00', caption: { text: 'A walkable Chicago', sub: 'Western Avenue to the lake, Irving Park Road to Oak Street', from: 1.3 }, fadeIn: 1.2,
    async setup() { await R.go(2330, 1500); },
    camera(t) { const [x, y, z, a, b, c] = R.at([[0, 2430, 3, 1400, 2050, 24, 2200], [5, 2300, 15, 1580, 1910, 57, 2470]], t); R.look([x, y, z], [a, b, c], 46); } },
  { id: 'bike', seconds: 4, hud: true, date: '2026-06-20T10:20:00-05:00', caption: { text: 'Walk or ride anywhere', at: 'high' },
    points: [{ text: 'Chicago time and weather', box: [760, 250], to: [1046, 120], from: 1 }],
    async setup() { await R.go(2067, 655, -2.95); sim.garage.summon('bike'); sim.advance(1, 1 / 30); },
    frame() { R.keys('KeyW', 'ShiftLeft'); } },
];
