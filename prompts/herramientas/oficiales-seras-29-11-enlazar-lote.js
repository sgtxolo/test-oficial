// Pone par (esquema) y pz (subrayado) a un lote de vídeos de T13-T16 antes de insertarlo. cwd = proyecto.
// Uso: node prompts/herramientas/oficiales-seras-29-11-enlazar-lote.js prompts/herramientas/oficiales-seras-29-11-t13.json
// Si el lote ya trae pz (o par) puesto a mano, se respeta.
const fs = require('fs');
const E = require('./enlaces-t13-t16-lib.js');
const { pieza } = require('./enlaces-t13-t16-piezas.js');
const FL = process.argv[2]; const L = JSON.parse(fs.readFileSync(FL, 'utf8'));
const sinPz = [], flojas = [];
for (const q of L) {
  if (!q.par) { const x = E.enlaza(q.t, q, q.refs, q.rojo); q.par = x.par; if (x.conf < 0.5) flojas.push(q.i + ' ' + q.refs[0].n + ' ' + q.refs[0].art + ' → ' + x.cab.slice(0, 40) + ' ' + x.conf.toFixed(2)); }
  if (!q.pz) q.pz = pieza(q.t, q.refs, q);
  if (!q.pz) sinPz.push(q.i + ' ' + q.refs[0].n + ' ' + q.refs[0].art);
}
fs.writeFileSync(FL, JSON.stringify(L, null, 1));
console.log('preguntas', L.length, '| sin subrayado', sinPz.length, sinPz.join(' | '));
console.log('flojas', flojas.length); flojas.forEach(x => console.log(' ', x));
