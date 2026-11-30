// Mete en datos-tN.js las piezas del subrayado recortadas del PDF el 30/11/2026 para T19 y T20
// (bloques en oficiales-seras-30-11-piezas-tN.json, recortadas con expres-subrayado-anadir-piezas.py). Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/oficiales-seras-30-11-piezas-t13a16.js 13
const fs = require('fs');
const H = 'prompts/herramientas/';
const T = +process.argv[2];
const B = JSON.parse(fs.readFileSync(H + `oficiales-seras-30-11-piezas-t${T}.json`, 'utf8'));
const IND = JSON.parse(fs.readFileSync(`expres-subrayado/img/t${T}/indice.json`, 'utf8'));
const DS = `expres-subrayado/datos-t${T}.js`;
let s = fs.readFileSync(DS, 'utf8');
const w = {}; new Function('window', s)(w); const P = w.EXSUB[T].piezas;
const BS = String.fromCharCode(92);
let n0 = 0;
for (const b of B) {
  if (P.some(p => p.id === b.id)) continue;
  const wh = IND.find(e => e.id === b.id).wh;
  const n = { id: b.id, nombre: b.nombre, img: b.id + '.jpg', wh, m: {}, fx: b.ini[0] };
  // detrás de la pieza indicada, o del artículo anterior más cercano de la misma letra
  let ant = b.tras ? P.find(p => p.id === b.tras) : null;
  if (!ant) { const m = b.id.match(/^([a-z])-(\d+)/); if (m) ant = P.filter(p => new RegExp('^' + m[1] + '-\\d+$').test(p.id) && +p.id.slice(2) < +m[2]).sort((x, y) => +y.id.slice(2) - +x.id.slice(2))[0]; }
  if (!ant) ant = P[P.length - 1];
  const a = s.indexOf('{"id":"' + ant.id + '"'); if (a < 0) throw new Error('sin ancla ' + ant.id);
  let d = 0, str = false, e = false, j = a;
  for (; j < s.length; j++) { const c = s[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
  s = s.slice(0, j + 1) + ',' + JSON.stringify(n) + s.slice(j + 1);
  P.splice(P.indexOf(ant) + 1, 0, n); n0++;
}
fs.writeFileSync(DS, s);
console.log('T' + T + ': piezas nuevas', n0);
