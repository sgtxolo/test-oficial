/* líneas visibles (li) de cada artículo del esquema clave T4, en orden */
module.exports = h => h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  const k = t.startsWith("<h3>") && (t.match(/id="a(\d+)"/) || [])[1]; if (!k) return { t };
  const sinOcultas = t.replace(/<div class="solovoz">[\s\S]*?<\/div>/g, "");
  const li = [...sinOcultas.matchAll(/<li>((?:(?!<li>|<ul|<\/li>)[\s\S])*)/g)].map(x => x[1]);
  return { t, k: +k, li };
});
