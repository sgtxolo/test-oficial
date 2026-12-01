// esquemas-datos/lila-t24.js: texto literal de la respuesta dentro de su párrafo (para subrayarlo en lila al llegar desde el test).
// Uso: node prompts/herramientas/tema24/lila-t24-gen.js <q24.json> <fichas.json>   · crea también revision-t24.js (sin recortes que revisar)
const fs = require('fs'), path = require('path');
const [, , qf, ff] = process.argv, Q = JSON.parse(fs.readFileSync(qf, 'utf8')), FI = JSON.parse(fs.readFileSync(ff, 'utf8'));
process.chdir(path.join(__dirname, '..', '..', '..'));
const M = JSON.parse(fs.readFileSync('prompts/herramientas/tema24/mapa-fijo-t24.json', 'utf8')), out = {};
for (const q of Q) {
  if (/incorrect|fals|\bNO\b|excepto/.test(q.pregunta)) continue;
  const r = q.opciones[q.correcta].trim().replace(/[.;:]+$/, ''); if (r.length < 5) continue;
  const [k, j] = M[q.id].split('-').map(Number), ps = FI[k].ps;
  for (const t of [ps[j], ...ps]) { const i = t.toLowerCase().indexOf(r.toLowerCase()); if (i >= 0) { out[q.id] = t.slice(i, i + r.length); break; } }
}
fs.writeFileSync('esquemas-datos/lila-t24.js', 'window.LILA_Q=Object.assign(window.LILA_Q||{},' + JSON.stringify(out) + ');\n');
fs.writeFileSync('expres-subrayado/revision-t24.js', '// T24: piezas enteras por ficha (sin Exprés), no hay recortes por apartados que revisar.\n(window.EXSUB_REV=window.EXSUB_REV||{})[24]={"todos":[],"hechos":[]};\n');
console.log('respuestas en lila:', Object.keys(out).length);
