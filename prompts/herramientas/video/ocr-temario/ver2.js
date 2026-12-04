// Ficha compacta para decidir. Uso: node ver2.js <tema> <desde> <n> [rall.json]   (desde = posición dentro de las preguntas de ese tema)
// Muestra índice global (i), enunciado, opciones con nº de trigramas que NO están en el temario, y los 2 mejores párrafos [tema:id].
const fs = require('fs');
const A = require('./ans.js');
const [t, d, n, rf] = [process.argv[2], +process.argv[3] || 0, +process.argv[4] || 10, process.argv[5] || 'rall-f.json'];
const J = JSON.parse(fs.readFileSync(rf, 'utf8')).nuevas;
const au = JSON.parse(fs.readFileSync('auto2.json', 'utf8'));
const done = {}; for (const f of fs.readdirSync(".").filter(f => /^s[0-9]+[a-z]?.js$/.test(f))) for (const d of require("./" + f).d) done[d[0]] = 1;
const mias = au.filter(r => String(r.t) === String(t) && !done[r.i]);
const C = A.corpus(t);
const STOP = new Set('de la el los las que en y a un una por con para se del al es o no su sus lo como mas'.split(' '));
function mejores(txt, k) {
  const w = new Set(A.norm(txt).split(' ').filter(x => x.length > 3 && !STOP.has(x)));
  const sc = C.lines.map((x, i) => { let s = 0; for (const y of new Set(x.n.split(' '))) if (w.has(y)) s++; return [s / Math.sqrt(x.n.split(' ').length + 8), i]; }).sort((a, b) => b[0] - a[0]).slice(0, k);
  return sc.map(([s, i]) => `[${t}:${i}] ${C.lines[i].l.slice(0, +process.env.LEN || 380)}`);
}
mias.slice(d, d + n).forEach(r => {
  const q = J[r.i];
  console.log(`\n#${r.i} ${r.kind || ''}${r.pick !== null && r.pick !== undefined ? ' (auto ' + 'ABCD'[r.pick] + ')' : ''} m=${(r.m || []).join(',')}\n${q.en}`);
  q.op.forEach((o, k) => console.log(' ' + 'ABCD'[k] + ') ' + o));
  mejores(q.en.split(/[.]/).slice(1).join('.') + ' ' + q.op.join(' '), +process.env.K || 2).forEach(x => console.log('  > ' + x));
});
console.log('\n--- ' + mias.length + ' preguntas en T' + t);
