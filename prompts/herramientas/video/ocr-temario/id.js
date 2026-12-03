const A = require('./ans.js'); const t = process.argv[2]; const C = A.corpus(t);
for (const x of process.argv.slice(3)) { const [a, b] = x.split('-').map(Number); for (let i = a; i <= (b || a); i++) console.log(`[${t}:${i}] ${C.lines[i].l.slice(0, +process.env.LEN || 900)}`); }
