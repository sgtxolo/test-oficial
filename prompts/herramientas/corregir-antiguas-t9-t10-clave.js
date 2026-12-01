require("./clave-protege.js");
// Pone al día las copias de las preguntas corregidas o retiradas (29/11/2026) en los datos del Esquema clave de T9 y T10:
// clave-tests/tN*.js. Idempotente. Uso: node prompts/herramientas/corregir-antiguas-t9-t10-clave.js
const fs = require('fs');
const C = new Map(JSON.parse(fs.readFileSync('prompts/herramientas/corregir-antiguas-t9-t10.json', 'utf8')).map(q => [q.id, q]));
const FUERA = new Set(['9-59', '9-106', '9-172', '9-216', '9-248', '10-227']);
const BS = String.fromCharCode(92);
let tot = 0;
for (const f of fs.readdirSync('clave-tests').filter(f => /^t(9|10)([-.]).*js$|^t(9|10)\.js$/.test(f))) {
  const ruta = 'clave-tests/' + f; let s = fs.readFileSync(ruta, 'utf8'), cambios = 0;
  // cada literal asignado: busca los bloques JSON de primer nivel
  let out = '', i = 0;
  const re = /\]\s*=\s*(?=[\[{])/g; let m;
  while ((m = re.exec(s))) {
    const a = m.index + m[0].length; let d = 0, str = false, e = false, j = a;
    for (; j < s.length; j++) { const c = s[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{' || c === '[') d++; else if ((c === '}' || c === ']') && !--d) break; }
    let v; try { v = JSON.parse(s.slice(a, j + 1)); } catch (x) { console.log('no es JSON', ruta); continue; }
    const limpia = x => {
      if (Array.isArray(x)) return x.filter(y => !(typeof y === 'string' && FUERA.has(y)) && !(y && typeof y === 'object' && FUERA.has(y.i || y.id))).map(limpia);
      if (x && typeof x === 'object') {
        const id = x.i || x.id, q = C.get(id);
        if (q) {
          if (x.i) { Object.assign(x, { p: q.pregunta, o: q.opciones, c: q.correcta }); if ('e' in x) x.e = q.explicacion; }
          else for (const [k, val] of [['pregunta', q.pregunta], ['opciones', q.opciones], ['correcta', q.correcta], ['explicacion', q.explicacion]]) if (k in x) x[k] = val;
        }
        for (const k of Object.keys(x)) { if (FUERA.has(k)) delete x[k]; else if (x[k] && typeof x[k] === 'object') x[k] = limpia(x[k]); }
      }
      return x;
    };
    const antes = JSON.stringify(v), despues = JSON.stringify(limpia(v));
    if (antes !== despues) { out += s.slice(i, a) + despues; i = j + 1; cambios++; }
    re.lastIndex = j + 1;
  }
  if (cambios) { fs.writeFileSync(ruta, out + s.slice(i)); tot++; console.log(ruta, cambios); }
}
console.log('ficheros', tot);

// líneas impresas de las páginas del esquema clave que quedaban con la respuesta antigua o de preguntas retiradas o sin comprobar
const trozos = h => h.split(/(?=<li[ >])|(?<=<\/li>)/);
for (const [t, quitar] of [[9, ['data-q="9-246"', 'La seguridad marítima en el Golfo de Guinea']], [10, ['los rendimientos de todos de sus bienes']]]) {
  const ruta = `repaso-t${t}-esquema-clave-nuevo.html`; let n = 0;
  const h = trozos(fs.readFileSync(ruta, 'utf8')).map(x => {
    if (!x.startsWith('<li')) return x;
    if (quitar.some(k => x.includes(k))) { n++; return ''; }
    if (x.startsWith('<li data-q="9-21">') && /Ej(é|e)rcito de Tierra de m/.test(x)) { n++; return x.replace(/(→ )[\s\S]*(<\/li>)/, '$1<mark>El Jefe del Estado Mayor del Ejército de Tierra, de la Armada o del Ejército del Aire de más antigüedad.</mark>$2'); }
    return x;
  }).join('');
  fs.writeFileSync(ruta, h); console.log(ruta, 'líneas', n);
}
