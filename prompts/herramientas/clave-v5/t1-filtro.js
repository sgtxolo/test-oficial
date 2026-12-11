/* hook de literal-gen (NUEVAS_FILTRO): solo crea apartados nuevos para los bloques del esquema original con algún artículo con R */
const fs = require("fs"); const { NORMA, artsDe, tieneR, txt } = require("./t1-R.js"); const { norm } = require("./literal-t4.js");
const esq = fs.readFileSync(process.env.ESQ4, "utf8"); const OK = new Set(); let norma = null;
for (const blk of esq.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) {
  if (blk.startsWith('<div class="bloque-titulo">')) { norma = NORMA(txt(blk.slice(0, 300))) || norma; continue; }
  const head = txt((blk.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || ""); const k = norm(head);
  if (norma && artsDe(head).some(a => tieneR(norma, a))) OK.add(k);
}
module.exports = k => OK.has(k);
