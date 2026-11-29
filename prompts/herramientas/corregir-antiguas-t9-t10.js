// Aplica las correcciones de las preguntas ANTIGUAS de T9 y T10 revisadas el 29/11/2026 contra el temario
// (corregir-antiguas-t9-t10.json: respuesta, erratas y explicación con cita literal). Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/corregir-antiguas-t9-t10.js
const fs = require('fs');
const L = JSON.parse(fs.readFileSync('prompts/herramientas/corregir-antiguas-t9-t10.json', 'utf8'));
const BS = String.fromCharCode(92), F = 'test-oficial-conocimiento.html';
let h = fs.readFileSync(F, 'utf8'), n = 0;
for (const c of L) {
  const i = h.indexOf('{"id":"' + c.id + '","pregunta"'); if (i < 0) throw new Error('no está ' + c.id);
  let d = 0, str = false, e = false, j = i;
  for (; j < h.length; j++) { const x = h[j]; if (str) { if (e) e = false; else if (x === BS) e = true; else if (x === '"') str = false; continue; } if (x === '"') str = true; else if (x === '{') d++; else if (x === '}' && !--d) break; }
  const q = JSON.parse(h.slice(i, j + 1));
  Object.assign(q, { pregunta: c.pregunta, opciones: c.opciones, correcta: c.correcta, explicacion: c.explicacion });
  h = h.slice(0, i) + JSON.stringify(q) + h.slice(j + 1); n++;
}
fs.writeFileSync(F, h);
console.log('corregidas', n);
