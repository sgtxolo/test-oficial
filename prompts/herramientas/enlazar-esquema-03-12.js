// Enlaza con el esquema (párrafo exacto) las oficiales de los lotes oficiales-seras-03-12-t*.json: mejor unidad del tema por «puntuar».
// Escribe el par en el lote, en tema{N}/mapa-fijo-t{N}.json y en esquemas-datos/mapa-preguntas.js (sin regenerarlo entero). Idempotente.
// Uso (cwd = proyecto): node prompts/herramientas/enlazar-esquema-03-12.js
const fs = require('fs');
const P = process.cwd() + '/prompts/herramientas/';
require(P + 'esq-virtual.js');
const src = fs.readFileSync(P + 'mapa-preguntas.js', 'utf8');
const cuerpo = src.slice(src.indexOf('const ESQ ='), src.indexOf('// ---------- 6. Ejecutar'));
const F = new Function('fs', 'require', '__dirname', cuerpo + ';return {cargarEsquemas,unidades,norm,puntuar};')(fs, require, P);
const E = F.cargarEsquemas();
const lotes = fs.readdirSync(P).filter(f => /^oficiales-seras-03-12-t\d+[a-z]\.json$/.test(f));
const cache = {};
const MP = 'esquemas-datos/mapa-preguntas.js';
let mp = fs.readFileSync(MP, 'utf8');
let nuevas = '', sin = [], tot = 0;
for (const f of lotes) {
  const L = JSON.parse(fs.readFileSync(P + f, 'utf8'));
  for (const q of L) {
    if (!q.id) continue; tot++;
    const t = q.t;
    if (!cache[t]) cache[t] = { us: F.unidades(E[t - 1], t), mf: null };
    const C = cache[t];
    if (!C.mf) { const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`; C.MF = MF; C.mf = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {}; }
    if (C.mf[q.id] || mp.includes('"' + q.id + '":')) { q.par = q.par || C.mf[q.id]; continue; }
    const art = q.refs && q.refs[0] && q.refs[0].art ? q.refs[0].art : '';
    const fake = { pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, explicacion: 'art. ' + art, apartado: q.apartado };
    let best = null, bs = -1, bm = null;
    for (const u of C.us) { const s = F.puntuar(fake, u); if (s.s > bs) { bs = s.s; best = u; bm = s; } }
    if (!best || bs <= 0) { sin.push(q.id); continue; }
    q.par = best.pid.slice(String(t).length + 1) + (bm.mark >= 0 ? '-' + bm.mark : '');
    C.mf[q.id] = q.par;
    nuevas += `"${q.id}":"${t}-${q.par}",`;
  }
  fs.writeFileSync(P + f, JSON.stringify(L, null, 1));
}
for (const t of Object.keys(cache)) fs.writeFileSync(cache[t].MF, JSON.stringify(cache[t].mf, null, 1));
if (nuevas) fs.writeFileSync(MP, mp.replace('window.MAPA_PREG={', () => 'window.MAPA_PREG={' + nuevas));
console.log('preguntas', tot, 'enlazadas ahora', (nuevas.match(/":"/g) || []).length, 'sin esquema', sin.length, sin.join(','));
