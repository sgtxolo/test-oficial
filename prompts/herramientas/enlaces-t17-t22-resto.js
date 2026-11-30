// Completa el enlace al esquema (mapa-preguntas.js y mapa-fijo) de las preguntas de T18-T20 y T22 que no lo tenían.
// Primero la ficha del artículo citado; si no, el párrafo que mejor puntúa. Se puede repetir. cwd = proyecto.
// Uso: node prompts/herramientas/enlaces-t17-t22-resto.js
const fs = require('fs'), path = require('path');
const E = require('./enlaces-t13-t16-lib.js');
const s = fs.readFileSync('test-oficial-conocimiento.html', 'utf8'), BS = String.fromCharCode(92);
const MP = 'esquemas-datos/mapa-preguntas.js';
let mp = fs.readFileSync(MP, 'utf8');
const nuevos = [];
for (const t of [18, 19, 20, 22]) {
  const us = E.F.unidades(E.ESQ[t - 1], t);
  const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`;
  const mf = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {};
  for (const m of s.matchAll(new RegExp('\\{"id":"(' + t + '-(?:ia-)?\\d+)","pregunta"', 'g'))) {
    const id = m[1]; if (mp.includes('"' + id + '":')) continue;
    let d = 0, str = false, e = false, j = m.index;
    for (; j < s.length; j++) { const c = s[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) break; }
    const q = JSON.parse(s.slice(m.index, j + 1));
    const ref = ((q.explicacion || '').match(/ref-norma">([^<]*)/) || [])[1] || String(q.explicacion || '').replace(/<[^>]+>/g, ' ');
    const a = (ref + ' ¦ ' + q.pregunta).match(/(?:art(?:\.|[íi]culos?))\s*(\d+(?:\s*(?:bis|ter|quater|quáter|quinquies|sexies|septies|octies))?)/i);
    let cand = us;
    if (a) { const n = a[1].toLowerCase().replace('á', 'a').replace(/\s+/g, ' '); const c = us.filter(u => u.cab.startsWith('articulo ' + n + ' ') || u.cab === 'articulo ' + n); const c2 = c.length ? c : us.filter(u => [...u.arts].includes(n)); if (c2.length) cand = c2; }
    let best = null, bs = -1e9, bm = -1;
    for (const u of cand) { const r = E.F.puntuar(q, u); if (r.s > bs) { bs = r.s; best = u; bm = r.mark; } }
    const par = best.pid.slice(String(t).length + 1) + (bm >= 0 ? '-' + bm : '');
    mf[id] = par; mp = mp.replace('window.MAPA_PREG={', () => `window.MAPA_PREG={"${id}":"${t}-${par}",`); nuevos.push(id);
  }
  fs.writeFileSync(MF, JSON.stringify(mf, null, 1));
}
fs.writeFileSync(MP, mp);
fs.writeFileSync(path.join(__dirname, 'enlaces-t17-t22-resto.json'), JSON.stringify([...new Set([...(fs.existsSync(path.join(__dirname, 'enlaces-t17-t22-resto.json')) ? require('./enlaces-t17-t22-resto.json') : []), ...nuevos])]));
console.log('enlazadas', nuevos.length);
