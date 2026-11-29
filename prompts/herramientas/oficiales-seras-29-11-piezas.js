// Mete en datos-t10.js las piezas del subrayado recortadas del PDF el 29/11/2026 (oficiales-seras-29-11-piezas.json,
// recortadas con expres-subrayado-anadir-piezas.py) y pone la pieza en las preguntas del lote que no la tenían. Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/oficiales-seras-29-11-piezas.js
const fs = require('fs');
const H = 'prompts/herramientas/';
const B = JSON.parse(fs.readFileSync(H + 'oficiales-seras-29-11-piezas.json', 'utf8'));
const IND = JSON.parse(fs.readFileSync('expres-subrayado/img/t10/indice.json', 'utf8'));
const DS = 'expres-subrayado/datos-t10.js', FL = H + 'oficiales-seras-29-11-t10.json';
let s = fs.readFileSync(DS, 'utf8');
const w = {}; new Function('window', s)(w); const P = w.EXSUB[10].piezas;
const L = JSON.parse(fs.readFileSync(FL, 'utf8'));
for (const q of L) { const id = 'a-' + q.refs[0].art; if (!q.pz && B.some(b => b.id === id)) q.pz = id; }
fs.writeFileSync(FL, JSON.stringify(L, null, 1));
const BS = String.fromCharCode(92);
for (const b of B) {
  if (P.some(p => p.id === b.id)) continue;
  const wh = IND.find(e => e.id === b.id).wh, num = parseInt(b.id.slice(2), 10);
  const q = L.find(q => q.pz === b.id);
  const n = { id: b.id, nombre: b.nombre, img: b.id + '.jpg', wh, m: {}, fx: b.ini[0] };
  // va detrás de la pieza del artículo anterior más cercano
  const ant = P.filter(p => /^a-\d+$/.test(p.id) && +p.id.slice(2) < num).sort((x, y) => +y.id.slice(2) - +x.id.slice(2))[0];
  const a = s.indexOf('{"id":"' + ant.id + '"'); if (a < 0) throw new Error('sin ancla ' + ant.id);
  let d = 0, str = false, e = false, j = a;
  for (; j < s.length; j++) { const c = s[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
  if (q && q.id) n.q1 = q.id;
  s = s.slice(0, j + 1) + ',' + JSON.stringify(n) + s.slice(j + 1);
  P.push(n);
}
fs.writeFileSync(DS, s);
console.log('piezas', B.length, '· lote sin pieza', L.filter(q => !q.pz).length);
