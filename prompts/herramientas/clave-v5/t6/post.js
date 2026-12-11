/* T6, tras literal-gen: quita los bloques RECUERDA y CUADROS sueltos, y pone los artículos en el orden de la ley (los «bis» y «ter» quedaban al final).
   Uso: node post.js  (lee y escribe repaso-t6-prueba-colores.html) */
const fs = require("fs"), F = "repaso-t6-prueba-colores.html";
let h = fs.readFileSync(F, "utf8");
const qa = h.indexOf('<div class="qa" id="pyr"'), rec = h.search(/<h2>RECUERDA DEL TEMARIO/);
if (rec > 0 && qa > rec) h = h.slice(0, rec) + h.slice(qa);
const ini = h.indexOf("<h2>6.1"), fin = h.indexOf('<div class="qa" id="pyr"');
const cuerpo = h.slice(ini, fin);
const partes = cuerpo.split(/(?=<h3[ >]|<h2[ >])/);
const rango = { bis: 1, ter: 2, quater: 3, quinquies: 4, sexies: 5 };
const clave = t => { const m = t.match(/^<h3>Art[ií]culo (\d+)(?: (bis|ter|qu[aá]ter|quinquies|sexies))?/); if (m) return +m[1] * 10 + (rango[(m[2] || "").replace("á", "a")] || 0); const d = t.match(/^<h3>Disposici[oó]n (adicional|transitoria|derogatoria|final) (\w+)/); if (d) return 100000 + ({ adicional: 0, transitoria: 1000, derogatoria: 2000, final: 3000 }[d[1]]) + ["primera","segunda","tercera","cuarta","quinta","sexta","séptima","octava","novena","décima","undécima","única"].indexOf(d[2]) + 1; return null; };
const SPEC = require("./spec-R.js");
const idDe = t => { const m = t.match(/^<h3>Art[ií]culo (\d+)(?: (bis|ter|qu[aá]ter|quinquies))?/); return m ? m[1] + (m[2] || "").replace("á", "a") : null; };
const out = []; let norma = 0; const grupos = [{ h2: [], items: [] }, { h2: [], items: [] }]; let cap = null;
for (const p of partes) {
  if (p.startsWith("<h2>6.1")) { norma = 0; grupos[0].cab = p; continue; }
  if (p.startsWith("<h2>6.2")) { norma = 1; grupos[1].cab = p; continue; }
  if (p.startsWith("<h2")) { const t = p.replace(/<[^>]+>/g, ""); const rg = t.match(/arts?\.\s*(\d+)(?:\s*(?:bis|ter))?\s*(?:a|y)\s*(\d+)/) || t.match(/arts?\.\s*(\d+)/); const g = grupos[norma]; if (!g.h2.some(x => x.t === p)) g.h2.push({ t: p, lo: rg ? +rg[1] : null, hi: rg ? +(rg[2] || rg[1]) : null, da: /DISPOSICIONES/.test(t) }); continue; }
  if (p.startsWith("<h3")) { const k = clave(p); grupos[norma].items.push({ p, k: k === null ? 99999 : k }); }
  else if (grupos[norma].items.length) grupos[norma].items[grupos[norma].items.length - 1].p += p; else grupos[norma].pre = (grupos[norma].pre || "") + p;
}
let res = "";
grupos.forEach((g, gi) => {
  res += g.cab + (g.pre || "");
  const antes = g.items.length; g.items = g.items.filter(x => { const id = idDe(x.p); return !(id && SPEC[gi ? "b" : "a"][id] === "N"); }); if (antes !== g.items.length) console.log("NR quitados en", gi ? "6.2" : "6.1", antes - g.items.length);
  g.items.sort((a, b) => a.k - b.k);
  const usados = new Set();
  for (const c of g.h2) {
    const its = g.items.filter(x => !usados.has(x) && (c.da ? x.k >= 100000 : (c.lo !== null && x.k < 100000 && x.k >= c.lo * 10 && x.k < (c.hi + 1) * 10)));
    if (!its.length) continue; its.forEach(x => usados.add(x)); res += c.t + its.map(x => x.p).join("");
  }
  const resto = g.items.filter(x => !usados.has(x)); if (resto.length) { console.log("sin capítulo:", resto.map(x => x.p.slice(0, 50)).join(" | ")); res += resto.map(x => x.p).join(""); }
});
h = h.slice(0, ini) + res + h.slice(fin);
fs.writeFileSync(F, h);
console.log("ordenado; h3:", (h.match(/<h3[ >]/g) || []).length);
