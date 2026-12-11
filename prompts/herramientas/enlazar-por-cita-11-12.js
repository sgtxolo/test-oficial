// Enlaza por la cita lila (artículo + norma) las preguntas sin pieza. Uso: node enlazar-por-cita-11-12.js  (idempotente)
const fs = require('fs'); process.chdir(__dirname + '/../..');
const app = fs.readFileSync('test-oficial-conocimiento.html', 'utf8');
const NORMAS = { 1: [[/Estatuto de Roma/, 'e'], [/18\/2003/, 'l'], [/Carta de los Derechos Fundamentales/, 'k'], [/Consejo de Europa/, 'n'], [/Privilegios/, 'p'], [/Protocolo adicional/i, 'q-ad'], [/Protocolo n\.?º ?(\d+)/i, 'q'], [/Convenio Europeo/, 'h']],
  22: [[/9\/1983/, 'a'], [/4\/2015/, 'c']] };
for (const t of [1, 22]) {
  const DS = `expres-subrayado/datos-t${t}.js`, s = fs.readFileSync(DS, 'utf8'), w = {}; new Function('window', s)(w); const E = w.EXSUB[t], P = new Set(E.piezas.map(p => p.id));
  const add = {}, sin = [];
  for (const m of app.matchAll(new RegExp('\\{"id":"(' + t + '-ia-\\d+)","pregunta"', 'g'))) {
    const id = m[1]; if (E.preg[id]) continue; const seg = app.slice(m.index, m.index + 2500);
    const l = (seg.match(/ref-norma[^>]*>([^<]{0,160})/) || [])[1] || ''; let pz = null;
    if (t === 1) {
      const n = (l.match(/Art\.?\s*(\d+)/i) || [])[1]; let L = null;
      for (const [re, c] of NORMAS[1]) { const mm = l.match(re); if (mm) { L = c === 'q' ? 'q-' + mm[1] : c; break; } }
      if (L && L.startsWith('q-')) pz = L; else if (L === 'q-ad') pz = 'q-ad'; else if (/exposici/i.test(l) && L === 'l') pz = 'l-pre'; else if (/Pre[áa]mbulo/i.test(l) && L === 'k') pz = 'k-pre'; else if (L && n) pz = L + '-' + n;
    } else {
      const c = /9\/1983/.test(l) ? 'a' : /4\/2015/.test(l) ? 'c' : null;
      if (c) { if (/Exposici|Pre[áa]mbulo/i.test(l)) pz = c + '-pre'; else if (/transitoria/i.test(l)) pz = c === 'a' ? 'a-dt' : 'c-dt'; else if (/adicional/i.test(l) && c === 'a') pz = 'a-da'; }
    }
    if (pz && P.has(pz)) add[id] = pz; else sin.push(id + '(' + l.slice(0, 40) + ')');
  }
  const k = s.indexOf('"preg":{'); fs.writeFileSync(DS, s.slice(0, k + 8) + Object.entries(add).map(([i, z]) => `"${i}":"${z}",`).join('') + s.slice(k + 8));
  const PE = `expres-subrayado/t${t}-preg-extra.json`, pe = JSON.parse(fs.readFileSync(PE, 'utf8')); Object.assign(pe, add); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
  console.log('T' + t, 'enlazadas', Object.keys(add).length, 'sin pieza', sin.length, '\n ', sin.join('\n  '));
}
