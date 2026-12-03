const fs = require('fs');
const A = require('./ans.js');
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).nuevas;
const INC = /incorrect|\bNO\b|falsa|no es cierta|excepto|no corresponde/i;
const cola = en => en.replace(/\s+/g, ' ').split(' ').slice(-12).join(' ').replace(/[¿?:]/g, '');
function miss(t, txt) { const C = A.corpus(t); const w = A.norm(txt).split(' '); let m = 0, n = 0; for (let i = 0; i + 3 <= w.length; i++) { n++; if (!C.set.has(w.slice(i, i + 3).join(' '))) m++; } return [m, n]; }
const res = [];
J.forEach((q, i) => {
  const t = A.temaDe(q.en); const inc = INC.test(q.en.split('.').slice(-2).join('.'));
  if (!t) { res.push({ i, t: null, pick: null }); return; }
  const ms = q.op.map(o => { const w = o.split(/\s+/).length; return w >= 8 ? miss(t, o) : miss(t, cola(q.en) + ' ' + o); });
  const m = ms.map(x => x[0]); const idx = m.map((x, k) => [x, k]).sort((a, b) => a[0] - b[0]);
  let pick = null;
  if (!inc) { if (idx[0][0] <= 1 && idx[1][0] >= idx[0][0] + 2) pick = idx[0][1]; }
  else { if (idx[3][0] >= 2 && idx[2][0] <= 1 && idx[3][0] >= idx[2][0] + 2) pick = idx[3][1]; }
  res.push({ i, t: +t, kind: inc ? 'INC' : 'COR', m, pick });
});
fs.writeFileSync('auto2.json', JSON.stringify(res));
console.log('auto', res.filter(r => r.pick !== null).length, 'de', res.length);
