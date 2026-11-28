// Enlace de preguntas T3/T5/T7/T8 con el esquema (párrafo) y el subrayado (pieza). Usar con cwd = proyecto.
const fs = require('fs');
const P = process.cwd() + '/prompts/herramientas/';
require(P + 'esq-virtual.js');
const src = fs.readFileSync(P + 'mapa-preguntas.js', 'utf8');
const F = new Function('fs', 'require', '__dirname', src.slice(src.indexOf('const ESQ ='), src.indexOf('// ---------- 6. Ejecutar')) + ';return {cargarEsquemas,unidades,norm,puntuar,cargarPreguntas};')(fs, require, P);
const ESQ = F.cargarEsquemas();
const grams = t => { const w = F.norm(t).split(' ').filter(Boolean); const s = new Set(); for (let i = 0; i + 4 <= w.length; i++) s.add(w.slice(i, i + 4).join(' ')); return s; };
const US = {};
// norma de cada ficha: por el último título de bloque que nombra la norma
const NORMAS = {
  3: [['TUE', /^\s*3\.1\b|tratado de la union europea \(maastricht/], ['TFUE', /tratado de funcionamiento|^\s*3\.[4-9]\b/]],
  5: [['SIS', /2018\/1861|^\s*5\.1\b/], ['VIS', /767\/2008|^\s*5\.2\b|informacion de visados/], ['CV', /810\/2009|^\s*5\.3\b|codigo de visados/], ['EUR', /2024\/1358|^\s*5\.[45]\b|eurodac/]],
  7: [['LOTC', /2\/1979|^\s*7\.1\b/], ['LOH', /1\/1982|^\s*7\.2\b/]],
  8: [['LOPJ', /6\/1985|^\s*8\.1\b/]],
};
function unidades(t) {
  if (US[t]) return US[t];
  const us = F.unidades(ESQ[t - 1], t);
  const h = ESQ[t - 1].html, re = /<div class="bloque-titulo">([\s\S]*?)<\/div>|<div class="articulo">/g; let m, k = -1, M = NORMAS[t][0][0]; const may = [];
  while ((m = re.exec(h))) {
    if (m[1] !== undefined) { const x = m[1].replace(/<[^>]+>/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); if (/^\s*\d\.\d/.test(x)) { for (const [n, r] of NORMAS[t]) if (r.test(x)) { M = n; break; } } }
    else may[++k] = M;
  }
  us.forEach(u => { u.norma = may[+u.pid.split('-')[1]]; u.g = grams(u.T); });
  return US[t] = us;
}
const artNum = a => String(a || '').toLowerCase().replace('quáter', 'quater').replace(/\s+/g, ' ').trim();
function enlaza(t, q, refs, cita) {
  const us = unidades(t);
  const n = refs && refs.length ? refs[0].n : null;
  const arts = new Set((refs || []).filter(r => r.n === n).map(r => artNum(r.art)));
  let cand = n ? us.filter(u => u.norma === n) : us; if (!cand.length) cand = us;
  const texto = String(cita || q.explicacion || '').replace(/<[^>]+>/g, ' ');
  const gc = grams(texto), correcta = q.opciones[q.correcta], gr = grams(correcta);
  let best = null, bs = -1e9, bm = null, bc = 0;
  for (const u of cand) {
    const s = F.puntuar({ pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, explicacion: texto, apartado: q.apartado }, u);
    let enU = 0; if (u.g.size) { let h = 0; for (const x of u.g) if (gc.has(x)) h++; enU = h / u.g.size; }
    let c2 = 0; if (gr.size) { let h = 0; for (const x of gr) if (u.g.has(x)) h++; c2 = h / gr.size; }
    const conArt = arts.size && [...u.arts].some(a => arts.has(artNum(a)));
    const tot = s.s + 3 * enU + 2 * c2 + (conArt ? 3 : 0) + ([...arts][0] && u.arts.has([...arts][0]) ? .5 : 0);
    if (tot > bs) { bs = tot; best = u; bm = s; bc = Math.max(enU, c2, s.fT) + (conArt ? 1 : 0); }
  }
  return { par: best.pid.slice(String(t).length + 1) + (bm.mark >= 0 ? '-' + bm.mark : ''), conf: bc, cab: best.cab, u: best };
}
const DS = {};
function piezas(t) { if (!DS[t]) { const w = {}; new Function('window', fs.readFileSync('expres-subrayado/datos-t' + t + '.js', 'utf8'))(w); DS[t] = w.EXSUB[t]; } return DS[t]; }
const LETRA = { TUE: 'a', TFUE: 'b', LOTC: 'a', LOH: 'c', LOPJ: 'a', SIS: 's', VIS: 'v', CV: 'c', EUR: 'e' };
const suf = a => artNum(a).replace(/ /g, '');
function pieza(t, refs) {
  const ids = new Set(piezas(t).piezas.map(p => p.id));
  const r = (refs || []).find(r => LETRA[r.n] && parseInt(r.art, 10)) || (refs || [])[0]; if (!r) return null;
  const l = LETRA[r.n], a = suf(r.art), num = parseInt(a, 10);
  if (t === 5) {
    // piezas por página: el nombre dice qué artículos trae
    const ps = piezas(t).piezas.filter(p => p.id.startsWith(l + '-'));
    const trae = p => { const m = String(p.nombre).match(/Arts?\.?\s*(.*)$/i); if (!m) return false; return m[1].split(/[,;]| y /).some(x => { const g = x.match(/^\s*(\d+)(?:\s*[-–a]\s*(\d+))?/); if (!g) return false; return g[2] ? num >= +g[1] && num <= +g[2] : num === +g[1]; }); };
    const hit = ps.find(trae); if (hit) return hit.id;
    if (!num) return ps.length ? ps[0].id : null;
    let ant = null; for (const p of ps) { const nums = (String(p.nombre).split(/Arts?\.?/i)[1] || '').match(/\d+/g); if (nums && Math.min(...nums.map(Number)) <= num) ant = p; }
    return ant ? ant.id : (ps[0] ? ps[0].id : null);
  }
  if (!num) return ids.has(l + '-pre') ? l + '-pre' : ids.has(l + '-1') ? l + '-1' : null;
  if (ids.has(l + '-' + a)) return l + '-' + a;
  for (let x = num; x > 0; x--) if (ids.has(l + '-' + x)) return l + '-' + x;
  return [...ids].find(i => i.startsWith(l + '-')) || null;
}
module.exports = { F, unidades, enlaza, pieza, piezas, ESQ, LETRA };
