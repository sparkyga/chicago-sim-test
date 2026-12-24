// node at.mjs x,y,z,tx,ty,tz ...   Views for tests/tools/shot.cjs from places in the frame of the shop (into the building, up, to the west).
const C = Math.cos(-1.5483), S = Math.sin(-1.5483), f = (x, y, z) => [(-1418.94 + x * C + z * S).toFixed(2), (5.33 + y).toFixed(2), (1864.4 - x * S + z * C).toFixed(2)].join(',');
console.log(process.argv.slice(2).map((s) => { const n = s.replace(/^_/, '').split(',').map(Number); return `look:${f(...n.slice(0, 3))},${f(...n.slice(3))}`; }).join(' '));
