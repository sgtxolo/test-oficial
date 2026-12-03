// Propuesta automática de respuesta por cobertura literal en el temario. Uso: node auto.js rall.json  -> auto.json + auto.txt
// Solo propone cuando UNA opción se separa claramente (correcta: la única literal; incorrecta: la única que no lo es).
const fs = require('fs');
const A = require('./ans.js');
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).nuevas;
const INC = /incorrect|\bNO\b|falsa|no es cierta|excepto|no corresponde/i;
function cola(en) { const s = en.replace(/\s+/g, ' '); const ws = s.split(' '); return ws.slice(-12).join(' ').replace(/[¿?:]/g, ''); }
const res = [];
J.forEach((q, i) => {
  const t = A.temaDe(q.en); const inc = INC.test(q.en.split(/[.]/).slice(-2).join('.'));
  if (!t) { res.push({ i, t: null, kind: inc ? 'INC' : 'COR', pick: null, why: 'sin tema' }); return; }
  const sc = q.op.map(o => { const w = o.split(/\s+/).length; return +(w >= 8 ? A.cov(t, o) : A.cov(t, cola(q.en) + ' ' + o)).toFixed(2); });
  const idx = sc.map((s, k) => [s, k]).sort((a, b) => b[0] - a[0]);
  let pick = null, why = '';
  if (!inc) { if (idx[0][0] >= 0.9 && idx[0][0] - idx[1][0] >= 0.2) pick = idx[0][1]; else why = 'sin separación'; }
  else { const lo = idx[3], nx = idx[2]; if (lo[0] <= 0.8 && nx[0] - lo[0] >= 0.2) pick = lo[1]; else why = 'sin separación'; }
  res.push({ i, t: +t, kind: inc ? 'INC' : 'COR', sc, pick, why });
});
fs.writeFileSync('auto.json', JSON.stringify(res));
const ok = res.filter(r => r.pick !== null), no = res.filter(r => r.pick === null);
console.log('total', res.length, 'auto', ok.length, 'sin propuesta', no.length, 'sin tema', res.filter(r => r.t === null).length);
const pt = {}; res.forEach(r => { const k = 'T' + r.t; pt[k] = pt[k] || [0, 0]; pt[k][r.pick !== null ? 0 : 1]++; }); console.log(JSON.stringify(pt));
