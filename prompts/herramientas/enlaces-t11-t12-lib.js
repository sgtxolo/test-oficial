// Enlaces T11/T12: ficha del esquema (par) y pieza del subrayado (pz). Usar con cwd = proyecto.
const fs = require('fs');
const P = process.cwd() + '/prompts/herramientas/';
require(P + 'esq-virtual.js');
const src = fs.readFileSync(P + 'mapa-preguntas.js', 'utf8');
const F = new Function('fs', 'require', '__dirname', src.slice(src.indexOf('const ESQ ='), src.indexOf('// ---------- 6. Ejecutar')) + ';return {cargarEsquemas,unidades,norm,puntuar,cargarPreguntas};')(fs, require, P);
const ESQ = F.cargarEsquemas();
const grams = t => { const w = F.norm(t).split(' ').filter(Boolean); const s = new Set(); for (let i = 0; i + 4 <= w.length; i++) s.add(w.slice(i, i + 4).join(' ')); return s; };
const US = {};
const NOMS = { 11: ['LO3', 'L39', 'L40', 'L19', 'RD'], 12: ['L50'] };
function unidades(t) {
  if (US[t]) return US[t];
  const us = F.unidades(ESQ[t - 1], t);
  const h = ESQ[t - 1].html, re = /<div class="bloque-titulo">([\s\S]*?)<\/div>|<div class="articulo">/g; let m, k = -1, M = NOMS[t][0]; const may = [], bl = []; let tit = '';
  while ((m = re.exec(h))) {
    if (m[1] !== undefined) { tit = m[1].replace(/<[^>]+>/g, ''); const x = tit.match(/^\s*11\.(\d)/); if (t === 11 && x) M = NOMS[11][+x[1] - 1]; }
    else { may[++k] = M; bl[k] = tit; }
  }
  us.forEach(u => { const k = +u.pid.split('-')[1]; u.norma = may[k]; u.bloque = bl[k] || ''; u.g = grams(u.T); });
  return US[t] = us;
}
const NOMBRE = { LO3: /protecci[oó]n de datos|3\/2018/i, L39: /39\/2015|procedimiento administrativo/i, L40: /40\/2015|r[ée]gimen jur[ií]dico/i, L19: /19\/2013|transparencia/i, RD: /179\/2005|prevenci[oó]n de riesgos/i, L50: /./ };
const DISP = { da: 'adicional', dt: 'transitoria', dd: 'derogatoria', df: 'final' };
const artNum = a => String(a || '').toLowerCase().replace('quáter', 'quater').replace(/\s+/g, ' ').trim();
// norma y artículo de una pregunta antigua
function refDe(t, q) {
  let n = 'L50';
  if (t === 11) { n = null; for (const s of [q.apartado || '', (q.explicacion || '').replace(/<[^>]+>/g, ' '), q.pregunta]) { for (const k of ['LO3', 'L19', 'RD', 'L40', 'L39']) if (NOMBRE[k].test(s)) { n = k; break; } if (n) break; } }
  let art = '';
  for (const s of [(q.explicacion || '').replace(/<[^>]+>/g, ' '), q.pregunta]) {
    const m = s.match(/(?:art(?:[ií]culos?|s?\.)|Art\.)\s*(\d+(?:\s+(?:bis|ter|qu[aá]ter)\b)?)/i);
    const d = s.match(/disposici[oó]n(?:es)?\s+(adicional|transitoria|derogatoria|final)(?:es)?\s*([a-záéíóú]+)?/i);
    if (m && (!d || m.index < d.index)) { art = artNum(m[1]); break; }
    if (d) { art = Object.keys(DISP).find(k => DISP[k] === d[1].toLowerCase()) + ' ' + (d[2] || ''); break; }
    if (/pre[áa]mbulo|exposici[óo]n de motivos/i.test(s)) { art = 'pre'; break; }
  }
  return { n, art };
}
function enlaza(t, q, ref, cita) {
  const us = unidades(t);
  let cand = ref.n ? us.filter(u => u.norma === ref.n) : us; if (!cand.length) cand = us;
  const texto = String(cita || q.explicacion || '').replace(/<[^>]+>/g, ' ');
  const gc = grams(texto), gr = grams(q.opciones[q.correcta]);
  const esDisp = /^d[atdf]\b/.test(ref.art || '');
  let best = null, bs = -1e9, bc = 0;
  for (const u of cand) {
    const s = F.puntuar({ pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, explicacion: texto, apartado: q.apartado }, u);
    let enU = 0; if (u.g.size) { let h = 0; for (const x of u.g) if (gc.has(x)) h++; enU = h / u.g.size; }
    let c2 = 0; if (gr.size) { let h = 0; for (const x of gr) if (u.g.has(x)) h++; c2 = h / gr.size; }
    let cov = 0; if (gc.size) { let h = 0; for (const x of gc) if (u.g.has(x)) h++; cov = h / gc.size; }
    const conArt = ref.art && !esDisp && [...u.arts].some(a => artNum(a) === ref.art);
    const disp = esDisp && /disposici/.test(F.norm(u.bloque + ' ' + u.cab));
    const tot = s.s + 3 * enU + 2 * c2 + 6 * cov + (conArt ? 4 : 0) + (disp ? 3 : 0);
    if (tot > bs) { bs = tot; best = u; bc = Math.max(cov, enU, c2); }
  }
  const sc = F.puntuar({ pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, explicacion: texto, apartado: q.apartado }, best);
  return { par: best.pid.slice(String(t).length + 1) + (sc.mark >= 0 ? '-' + sc.mark : ''), conf: bc, cab: best.cab, u: best, conArt: ref.art && [...best.arts].some(a => artNum(a) === ref.art) };
}
const DS = {};
function piezas(t) { if (!DS[t]) { const w = {}; new Function('window', fs.readFileSync('expres-subrayado/datos-t' + t + '.js', 'utf8'))(w); DS[t] = w.EXSUB[t]; } return DS[t]; }
const LETRA = { LO3: 'd', L39: 'a', L40: 'b', L19: 't', RD: 'r', L50: 'a' };
function pieza(t, ref) {
  const ids = new Set(piezas(t).piezas.map(p => p.id)); const l = LETRA[ref.n]; if (!l || !ref.art) return null;
  const a = ref.art;
  const intentos = [];
  if (/^d[atdf]\b/.test(a)) { const [k, ord] = [a.slice(0, 2), a.slice(3)]; const n = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima'].indexOf(ord) + 1; intentos.push(l + '-' + k + n, l + '-' + k, l + '-fin', l + '-d'); }
  else if (a === 'pre') intentos.push(l + '-pre');
  else intentos.push(l + '-' + a.replace(/\s+/g, ''), l + '-' + a.replace(/\s+/g, '-'));
  return intentos.find(i => ids.has(i)) || null;
}
module.exports = { F, unidades, enlaza, pieza, piezas, refDe, ESQ, LETRA, artNum };
