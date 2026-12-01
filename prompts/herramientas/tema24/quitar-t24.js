// Retira preguntas del T24 sin renumerar (guarda una copia en retiradas-t24.json) y limpia sus enlaces y citas.
// Después: datos-t24-gen.js, lila-t24-gen.js, mapa-solo-t24.js, clave-v4.js 24 y bump-cache.js.
// Uso: node prompts/herramientas/tema24/quitar-t24.js 24-27 24-52 …
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..', '..', '..'));
const ids = process.argv.slice(2), BS = String.fromCharCode(92);
const F = 'test-oficial-conocimiento.html'; let h = fs.readFileSync(F, 'utf8');
const R = 'prompts/herramientas/tema24/retiradas-t24.json';
const copia = fs.existsSync(R) ? JSON.parse(fs.readFileSync(R, 'utf8')) : [];
for (const id of ids) {
  const marca = '{"id":"' + id + '","pregunta"', i = h.indexOf(marca);
  if (i < 0) throw new Error('no está ' + id);
  if (h.indexOf(marca, i + 1) >= 0) throw new Error('aparece dos veces ' + id);
  let d = 0, str = false, e = false, j = i;
  for (; j < h.length; j++) { const c = h[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
  copia.push(JSON.parse(h.slice(i, j + 1)));
  if (h[i - 1] === ',') h = h.slice(0, i - 1) + h.slice(j + 1); else h = h.slice(0, i) + h.slice(h[j + 1] === ',' ? j + 2 : j + 1);
}
fs.writeFileSync(R, JSON.stringify(copia, null, 1));
fs.writeFileSync(F, h);
const M = 'prompts/herramientas/tema24/mapa-fijo-t24.json', o = JSON.parse(fs.readFileSync(M, 'utf8'));
ids.forEach(i => delete o[i]); fs.writeFileSync(M, JSON.stringify(o));
const C = 'esquemas-datos/citas-manual-t24.js', w = {};
let c = fs.readFileSync(C, 'utf8'); new Function('window', c)(w);
const n0 = Object.keys(w.CITAS_PREG).length;
for (const id of ids) c = c.split('\n').filter(l => !l.startsWith('"' + id + '":')).join('\n');
const w2 = {}; new Function('window', c)(w2); fs.writeFileSync(C, c);
console.log('retiradas', ids.length, '· citas quitadas', n0 - Object.keys(w2.CITAS_PREG).length);
