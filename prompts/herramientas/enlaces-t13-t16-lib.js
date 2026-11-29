// Enlace de preguntas T13-T16 con el esquema (párrafo) y la norma de cada ficha. Usar con cwd = proyecto.
const fs = require('fs');
const P = process.cwd() + '/prompts/herramientas/';
require(P + 'esq-virtual.js');
const src = fs.readFileSync(P + 'mapa-preguntas.js', 'utf8');
const F = new Function('fs', 'require', '__dirname', src.slice(src.indexOf('const ESQ ='), src.indexOf('// ---------- 6. Ejecutar')) + ';return {cargarEsquemas,unidades,norm,puntuar,cargarPreguntas};')(fs, require, P);
const ESQ = F.cargarEsquemas();
const grams = t => { const w = F.norm(t).split(' ').filter(Boolean); const s = new Set(); for (let i = 0; i + 4 <= w.length; i++) s.add(w.slice(i, i + 4).join(' ')); return s; };
// norma de cada ficha: por el título mayor «N.M» del bloque (empieza la norma)
const NORMAS = {
  13: { 1: 'LJ' }, 14: { 1: 'LODP', 2: 'RDP' },
  15: { 1: 'LO1', 2: 'R05', 3: 'I125', 4: 'I521', 5: 'TEL', 6: 'NTF', 7: 'I1218' },
  16: { 1: 'LO3', 2: 'RD247', 3: 'RD247' },
};
const US = {};
function unidades(t) {
  if (US[t]) return US[t];
  const us = F.unidades(ESQ[t - 1], t);
  const h = ESQ[t - 1].html, re = /<div class="bloque-titulo">([\s\S]*?)<\/div>|<div class="articulo">/g; let m, k = -1, M = NORMAS[t][1]; const may = [];
  while ((m = re.exec(h))) {
    if (m[1] !== undefined) { const x = m[1].replace(/<[^>]+>/g, '').match(new RegExp('^\\s*' + t + '\\.(\\d)')); if (x && NORMAS[t][x[1]]) M = NORMAS[t][x[1]]; if (/RECUERDA/.test(m[1])) M = 'REC'; }
    else may[++k] = M;
  }
  us.forEach(u => { u.norma = may[+u.pid.split('-')[1]]; u.g = grams(u.T); });
  return US[t] = us;
}
const artNum = a => String(a || '').toLowerCase().replace('quáter', 'quater').replace(/\s+/g, ' ').trim();
function enlaza(t, q, refs, cita) {
  const us = unidades(t);
  const n = refs && refs.length ? refs[0].n : null;
  const arts = new Set((refs || []).filter(r => r.n === n && r.art).map(r => artNum(r.art)));
  let cand = n ? us.filter(u => u.norma === n) : us; if (!cand.length) cand = us;
  const texto = String(cita || q.explicacion || '').replace(/<[^>]+>/g, ' ');
  const gc = grams(texto), correcta = q.opciones[q.correcta], gr = grams(correcta);
  let best = null, bs = -1e9, bm = null, bc = 0;
  for (const u of cand) {
    const s = F.puntuar({ pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, explicacion: texto, apartado: q.apartado }, u);
    let enU = 0; if (u.g.size) { let h = 0; for (const x of u.g) if (gc.has(x)) h++; enU = h / u.g.size; }
    let c2 = 0; if (gr.size) { let h = 0; for (const x of gr) if (u.g.has(x)) h++; c2 = h / gr.size; }
    let cov = 0; if (gc.size) { let h = 0; for (const x of gc) if (u.g.has(x)) h++; cov = h / gc.size; }
    const conArt = arts.size && [...u.arts].some(a => arts.has(artNum(a)));
    const tot = s.s + 3 * enU + 2 * c2 + 6 * cov + (conArt ? 4 : 0);
    if (tot > bs) { bs = tot; best = u; bm = s; bc = Math.max(enU, c2, cov); }
  }
  return { par: best.pid.slice(String(t).length + 1) + (bm.mark >= 0 ? '-' + bm.mark : ''), conf: bc, cab: best.cab, u: best };
}
const DS = {};
function piezas(t) { if (!DS[t]) { const w = {}; new Function('window', fs.readFileSync('expres-subrayado/datos-t' + t + '.js', 'utf8'))(w); DS[t] = w.EXSUB[t]; } return DS[t]; }
module.exports = { F, unidades, enlaza, piezas, ESQ, artNum };
