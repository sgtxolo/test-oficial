/* T1: tope de 15 páginas (140 págs de temario). Se queda solo lo que lleva marca tuya (EX, EXOF, ✱, examen) + la frase que lo introduce y sus letras hermanas.
   Fuera: las filas sin marca (artículos con R enteros sin marca) y los grupos «Art. N» que se quedan sin ninguna marca; el apartado vacío se quita.
   node prompts/herramientas/clave-v5/t1-solo-marcas.js [--aplicar]     (ejecutar DESPUÉS de t1-contexto.js y t1-completar.js) */
const fs = require("fs"); const P = "repaso-t1-esquema-clave-nuevo.html"; const F = fs.readFileSync(P, "utf8"); const APLICAR = process.argv.includes("--aplicar");
const MARCA = /class="(?:as|e|ex|rsm|cmp)"/, MIA = /class="(?:as|e|ex)"/, CMP = /class="cmp"/, txt = s => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const BLOQ = /(<div class="artl">[^<]*<\/div>)|(<ul class="cl">[\s\S]*?<\/ul>)|(<table class="esq">[\s\S]*?<\/table>)/g;
let quitadas = 0, grupos = 0, vacios = 0, antes = 0, despues = 0; const quitados = [];
const out = F.split(/(?=<h3)/).map((p, n) => {
  if (n === 0) return p; const fin = p.indexOf("</h3>") + 5, cab = p.slice(0, fin), resto = p.slice(fin);
  const segs = []; let ult = 0; for (const m of resto.matchAll(BLOQ)) { if (m.index > ult) segs.push({ t: "x", h: resto.slice(ult, m.index) }); segs.push({ t: m[1] ? "art" : m[2] ? "ul" : "tb", h: m[0] }); ult = m.index + m[0].length; }
  if (ult < resto.length) segs.push({ t: "x", h: resto.slice(ult) });
  // grupos = bloques entre cabeceras «Art. N»
  const gr = []; let g = null; for (const s of segs) { if (s.t === "art") { g = { art: s, bl: [] }; gr.push(g); } else if (s.t === "ul" || s.t === "tb") { if (!g) { g = { art: null, bl: [] }; gr.push(g); } g.bl.push(s); } }
  const items = s => s.t === "ul" ? [...s.h.matchAll(/<li[^>]*>[\s\S]*?<\/li>/g)].map(m => m[0]) : [...s.h.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(m => m[0]);
  const esLead = it => /class="intro"/.test(it.slice(0, 40)) || /<td class="intro"/.test(it);
  let quedaAlgo = false;
  for (const g of gr) { const todos = g.bl.flatMap(items); antes += todos.reduce((a, i) => a + txt(i).length, 0);
    const mios = todos.filter(i => !esLead(i) && MIA.test(i) && !CMP.test(i)).length, cmps = todos.filter(i => CMP.test(i)).length, marcados = mios + cmps;
    if (!marcados) { grupos++; quitadas += todos.length; g.bl.forEach(s => s.h = ""); if (g.art) g.art.h = ""; continue; }
    for (const s of g.bl) { const its = items(s); const keep = its.filter(i => mios ? (esLead(i) || MARCA.test(i)) : CMP.test(i)); quitadas += its.length - keep.length; for (const i of its) if (!keep.includes(i)) quitados.push(txt(i).slice(0, 60));
      s.h = keep.length ? (s.t === "ul" ? '<ul class="cl">\n' + keep.join("\n") + "\n</ul>" : '<table class="esq">\n' + keep.join("\n") + "\n</table>") : ""; }
    quedaAlgo = true; despues += g.bl.flatMap(items).reduce((a, i) => a + txt(i).length, 0); }
  if (!quedaAlgo && gr.length) { vacios++; const sobra = segs.filter(s => s.t === "x").map(s => s.h).join("").match(/<h2[\s\S]*?<\/h2>/g) || []; return sobra.join("\n") + (/<span data-q/.test(resto) ? "" : ""); }
  return cab + segs.map(s => s.h).join("");
}).join("");
console.log("filas quitadas", quitadas, "| grupos «Art. N» sin marca quitados", grupos, "| apartados quitados enteros", vacios, "| texto de filas:", antes, "->", despues, "(" + (100 * despues / antes).toFixed(0) + " %)");
if (APLICAR) { fs.writeFileSync(P, out); console.log("aplicado"); }
