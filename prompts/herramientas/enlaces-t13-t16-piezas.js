// Pieza del subrayado que corresponde a cada norma y artículo de T13-T16. cwd = proyecto.
const E = require('./enlaces-t13-t16-lib.js');
const ids = t => E.piezas(t).piezas.map(p => p.id);
const num = a => parseInt(a, 10);
// por artículo: la pieza del artículo o, si su texto va dentro de la anterior, la más cercana por debajo
function porArticulo(t, letra, art) {
  const I = ids(t); const a = E.artNum(art).replace(/ /g, '');
  if (I.includes(letra + '-' + a)) return letra + '-' + a;
  for (let x = num(art); x > 0; x--) if (I.includes(letra + '-' + x)) return letra + '-' + x;
  return null;
}
// normas troceadas por páginas: la pieza que más usan las preguntas ya enlazadas a la misma ficha del esquema (o a la ficha anterior más cercana)
const POR = {};
function porFicha(t, card) {
  if (!POR[t]) {
    const m = require('fs').readFileSync('esquemas-datos/mapa-preguntas.js', 'utf8'); const S = E.piezas(t), I = new Set(ids(t)); const c = {};
    const D = '([0-9]+)';
    for (const x of m.matchAll(new RegExp('"(' + t + '-(?:ia-)?[0-9]+)":"' + t + '-' + D, 'g'))) { const p = S.preg[x[1]]; if (p && I.has(p) && !/^f(77|78|79|80)$|-rec$/.test(p)) { (c[x[2]] = c[x[2]] || {}); c[x[2]][p] = (c[x[2]][p] || 0) + 1; } }
    POR[t] = c;
  }
  for (let d = 0; d < 4; d++) for (const k of [card - d, card + d]) if (POR[t][k]) return Object.entries(POR[t][k]).sort((a, b) => b[1] - a[1])[0][0];
  return null;
}
function pieza(t, refs, q) {
  const r = refs[0];
  if (t === 13) return porArticulo(13, 'a', r.art);
  if (t === 14) return porArticulo(14, r.n === 'RDP' ? 'b' : 'a', r.art);
  if (t === 15 && r.n === 'LO1') return porArticulo(15, 'a', r.art);
  if (t === 16 && r.n === 'LO3') return porArticulo(16, 'a', r.art);
  return q && q.par ? porFicha(t, parseInt(q.par, 10)) : null;
}
module.exports = { pieza };
