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
function pieza(t, refs) {
  const r = refs[0];
  if (t === 13) return porArticulo(13, 'a', r.art);
  if (t === 14) return porArticulo(14, r.n === 'RDP' ? 'b' : 'a', r.art);
  if (t === 15 && r.n === 'LO1') return porArticulo(15, 'a', r.art);
  if (t === 16 && r.n === 'LO3') return porArticulo(16, 'a', r.art);
  return null;   // normas por páginas (T15 resto, Protocolo del T16): la pieza se fija en el lote
}
module.exports = { pieza };
