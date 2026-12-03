// Busca párrafos del temario de un tema. Uso: node p.js <tema> <palabras clave separadas por espacio> [max]
const A = require('./ans.js');
const [t, kw, max] = [process.argv[2], process.argv[3] || '', +process.argv[4] || 4];
const ks = A.norm(kw).split(' ').filter(Boolean);
const C = A.corpus(t);
const sc = C.lines.map((x, i) => ({ i, f: x.f, l: x.l, s: ks.filter(k => x.n.includes(k)).length })).filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, max);
for (const x of sc) console.log(`[${t}:${x.i}|${x.f}|${x.s}/${ks.length}] ${x.l.slice(0, 700)}\n`);
