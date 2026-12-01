// Corrige oficiales del T21 que abrían otro apartado de la Instrucción en el subrayado, y la referencia de la 21-802
// (está en el Apéndice III, no en el apartado 1). Se puede repetir. cwd = proyecto.
const fs = require('fs');
const M = { '21-60': 'instrucciones', '21-188': 'instrucciones', '21-77': 'anexopunto8', '21-229': 'anexopunto106', '21-243': 'anexopunto102', '21-802': 'apendiceiii' };
const cambia = (f, fn) => { const s = fs.readFileSync(f, 'utf8'), r = fn(s); if (r !== s) fs.writeFileSync(f, r); };
for (const f of ['expres-subrayado/datos-t21.js', 'expres-subrayado/t21-preg-extra.json', 'prompts/herramientas/oficiales-seras-1-12-t21.json'])
  cambia(f, s => {
    for (const id in M) {
      const pz = 'x-' + M[id] + 'instruccion120';
      if (f.endsWith('t21.json')) { const i = s.indexOf('"id": "' + id + '"'); if (i < 0) continue; const a = s.lastIndexOf('"pz": "', i); s = s.slice(0, a) + s.slice(a).replace(/"pz": "[^"]*"/, '"pz": "' + pz + '"'); }
      else s = s.replace(new RegExp('("' + id + '": ?)"x-[a-z0-9]+instruccion120"', 'g'), '$1"' + pz + '"');
    }
    return s;
  });
const V = 'Apartado 1 · Instrucción 10/2025', N = 'Apéndice III.1 · Instrucción 10/2025';
cambia('test-oficial-conocimiento.html', s => { const a = s.indexOf('{"id":"21-802","pregunta"'), i = s.indexOf(V, a); return a >= 0 && i > a && i - a < 3000 ? s.slice(0, i) + N + s.slice(i + V.length) : s; });
cambia('prompts/herramientas/oficiales-seras-1-12-t21.json', s => { const a = s.indexOf('está embarazada, adoptarán'); const i = s.lastIndexOf(V, s.indexOf('"id": "21-802"')); return i >= 0 && s.indexOf('"id": "21-802"') - i < 4000 ? s.slice(0, i) + N + s.slice(i + V.length) : s; });
const T = fs.readFileSync('expres-subrayado/datos-t21.js', 'utf8'), E = fs.readFileSync('expres-subrayado/t21-preg-extra.json', 'utf8'), L = JSON.parse(fs.readFileSync('prompts/herramientas/oficiales-seras-1-12-t21.json', 'utf8'));
for (const id in M) console.log(id, (T.match(new RegExp('"' + id + '": ?"([^"]*)"')) || [])[1], (E.match(new RegExp('"' + id + '": ?"([^"]*)"')) || [])[1]);
const q = L.find(q => q.id === '21-802'); console.log(q.pz, q.lila.slice(0, 40));
