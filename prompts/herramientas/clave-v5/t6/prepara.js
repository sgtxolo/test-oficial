/* T6: parte de la base completa (clave-v4, tmp-t6/full-6.html), quita los artículos NR, añade « · R» a los de R manuscrita (entera o por apartados),
   crea el apartado vacío de los artículos con R que no estaban, y escribe repaso-t6-base.html + tmp-t6/aps.json (apartados con R por artículo). */
const fs = require("fs"), SPEC = require("./spec-R.js"), { ART, HEAD, norm } = require("./literal-t6.js");
const h = fs.readFileSync("tmp-t6/full-6.html", "utf8");
const partes = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/);
const idDe = (t, n) => { const m = t.match(/^Art[ií]culo (\d+)(?: (bis|ter|qu[aá]ter|quinquies))?/); if (m) return m[1] + (m[2] || "").replace("á", "a"); const d = t.match(/^Disposici[oó]n adicional (\w+)/); return d ? "DA" + d[1] : null; };
const ordenId = id => { const m = id.match(/^(\d+)(bis|ter|quater|quinquies)?$/); if (!m) return 9999; return +m[1] * 10 + ["", "bis", "ter", "quater", "quinquies"].indexOf(m[2] || ""); };
let n = "a", APS = {}, quitadas = [], marcadas = [], vistos = { a: new Set(), b: new Set() };
const sal = [];
for (const p of partes) {
  if (p.startsWith("<h2") && /^<h2>6\.2/.test(p)) n = "b";
  if ((p.startsWith("<h2") && /^<h2>RECUERDA/.test(p)) || p.startsWith('<div class="qa"')) n = "x";
  if (!p.startsWith("<h3>")) { sal.push({ t: p, n }); continue; }
  const cab = (p.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1] || ""; const tit = cab.replace(/<[^>]+>/g, "").trim();
  if (n === "x") { sal.push({ t: p, n }); continue; }
  const id = idDe(tit, n); const s = id && SPEC[n][id];
  if (id) vistos[n].add(id);
  if (s === "N") { quitadas.push(n + " " + id); continue; }
  if (s) {
    marcadas.push(n + " " + id);
    if (s !== "E") APS[norm(tit)] = s.map(String);
    sal.push({ t: p.replace(cab, cab.replace(/\s*$/, "") + " · R "), n, id }); continue;
  }
  sal.push({ t: p, n, id });
}
/* artículos con R que no estaban en la base: apartado vacío en su sitio (literal-gen lo rellena con las frases del temario) */
const nuevos = [];
const claves = Object.keys(ART);
for (const nn of ["a", "b"]) for (const id in SPEC[nn]) {
  if (SPEC[nn][id] === "N" || vistos[nn].has(id)) continue;
  const num = id.replace(/^(\d+)(bis|ter|quater|quinquies)?$/, "$1 $2").trim();
  const norma = nn === "a" ? claves.slice(0, claves.findIndex(k => /^articulo 1 objeto de la ley/.test(k))) : claves.slice(claves.findIndex(k => /^articulo 1 objeto de la ley/.test(k)));
  const k = norma.find(k => { const m = k.match(/^articulo (\d+)(?: (bis|ter|quater|quinquies))? /) || k.match(/^disposicion adicional (\w+) /); if (!m) return false; return id.startsWith("DA") ? ("DA" + m[1]) === id && /^disposicion/.test(k) : (m[1] + (m[2] || "")) === id && /^articulo/.test(k); });
  if (!k) { console.log("SIN TEXTO EN EL ESQUEMA:", nn, id); continue; }
  nuevos.push({ nn, id, k, t: "<h3>" + HEAD[k].replace(/&/g, "&amp;") + " · R </h3>\n<ul>\n</ul>\n" });
  if (Array.isArray(SPEC[nn][id])) APS[k] = SPEC[nn][id].map(String);
}
for (const x of nuevos) {   /* insertar tras el último apartado de su norma cuyo número sea menor */
  let pos = -1;
  sal.forEach((s, i) => { if (s.n === x.nn && s.id && ordenId(s.id) < ordenId(x.id) && !/^DA/.test(s.id)) pos = i; });
  if (/^DA/.test(x.id)) { sal.forEach((s, i) => { if (s.n === x.nn && s.id && /^DA/.test(s.id)) pos = i; }); if (pos < 0) sal.forEach((s, i) => { if (s.n === x.nn && /^<h2>DISPOSICIONES/.test(s.t)) pos = i; }); }
  if (pos < 0) { pos = sal.findIndex(s => s.n === x.nn && s.t.startsWith("<h3>")); pos = pos < 0 ? sal.length - 1 : pos - 1; }
  sal.splice(pos + 1, 0, { t: x.t, n: x.nn, id: x.id });
}
fs.writeFileSync("repaso-t6-base.html", sal.map(s => s.t).join(""));
fs.writeFileSync("tmp-t6/aps.json", JSON.stringify(APS));
console.log("R marcadas", marcadas.length, "| NR quitadas", quitadas.join(","), "| nuevos vacíos", nuevos.length, nuevos.map(x => x.nn + x.id).join(","));
