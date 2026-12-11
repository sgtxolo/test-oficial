/* Frases enteras LITERALES del temario subrayado (esquema original del T4) con sus colores, convertidas a los de la app.
   Uso: node literal-t4.js  -> escribe repaso-t4-muestra-literal.html partiendo de repaso-t4-muestra-completa.html */
const fs = require("fs"), path = require("path");
const SC = process.env.ESQ4 || "C:/Users/ruben/AppData/Local/Temp/claude/s/710434076378/scratchpad/esq4.html";
const esq = fs.readFileSync(SC, "utf8");
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/<[^>]+>/g, "").replace(/\s*·\s*r\d*\s*$/i, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/(?:\s+(?:exof|ex|examen|r\d+))+$/, "");   /* marcas al final del título (EXOF, EX, ✱, R3…) no cuentan */
const MAPA = { "m-personalizado": "y", "m-destacable": "o", "m-autoridad": "v", "m-plazo": "n", "m-accion": "p", "m-resp": "o", "m-clave": "o" };
const ART = {}, HEAD = {};   /* HEAD: título original del artículo en el esquema del temario */
for (const a of esq.split('<div class="articulo">').slice(1)) {
  const h = ((a.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); if (!h) continue;   /* título completo (algunos llevan etiquetas dentro) */
  const txt = (a.match(/<div class="txt">([\s\S]*?)<\/div>\s*(?:<div class="sello-examen">[\s\S]*?<\/div>\s*)?<\/div>\s*<\/div>/) || [])[1]; if (!txt) continue;
  const k = norm(h); if (!ART[k]) { ART[k] = txt; HEAD[k] = ((a.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || h).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/\s*·\s*R\d+\s*$/, "").trim(); }
}
/* naranja = palabras sueltas o 2-4 juntas: se juntan los tramos naranjas seguidos y los que pasan de 4 palabras se vuelven amarillos */
function naranjaCorto(h) {
  h = h.replace(/<\/b>(\s*)<b class="o">/g, "$1");
  return h.replace(/<b class="o">([\s\S]*?)<\/b>/g, (m, t) => (t.replace(/<[^>]+>/g, "").trim().split(/\s+/).length > 4 ? '<b class="y">' + t + "</b>" : m));
}
const conv = x => naranjaCorto(x
  .replace(/<span class="(?:m-nota[^"]*|tag-nuevo|m-ast|m-flecha)"[^>]*>[\s\S]*?<\/span>/g, "")
  .replace(/<mark class="?(m-[a-z]+)"?>([\s\S]*?)<\/mark>/g, (_, c, t) => '<b class="' + (MAPA[c] || "y") + '">' + t + "</b>")
  .replace(/<u class="?m-clave"?>([\s\S]*?)<\/u>/g, '<b class="o">$1</b>')
  .replace(/<br\s*\/?>/g, " ").replace(/<(?!\/?b[ >])[^>]+>/g, "").replace(/\s+/g, " ").trim());
/* frases de un artículo: cada párrafo troceado en frases; solo las que llevan subrayado */
function frases(txt, plano) {
  const out = []; out.marks = []; out.plain = [];   /* out.marks[i]: marca del temario en el párrafo de la frase i ("*", "EX", "EXOF"…) */
  for (const p of txt.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)) {
    const t = conv(p[2]), mk = (p[1].match(/data-ex="([^"]*)"/) || [])[1] || ""; const sinSub = !/<b class=/.test(t); if (sinSub && !plano) continue;   /* sin subrayado en el temario no entra, aunque el párrafo lleve marca */
    for (const f of t.split(/(?<=[.;:])\s+(?=(?:<b[^>]*>)?[A-ZÁÉÍÓÚ0-9])/)) if (/<b class=/.test(f) || plano) { out.push(f.trim()); out.marks.push(mk); out.plain.push(!/<b class=/.test(f)); }
  }
  if (plano) for (let i = out.length - 2; i >= 0; i--) if (out[i].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().length <= 18) { out[i + 1] = (out[i] + " " + out[i + 1]).trim(); if (!out.marks[i + 1]) out.marks[i + 1] = out.marks[i]; out[i + 1] = out[i + 1]; out.plain[i + 1] = out.plain[i + 1] && out.plain[i]; out.splice(i, 1); out.marks.splice(i, 1); out.plain.splice(i, 1); }
  return out;
}
module.exports = { ART, HEAD, frases, norm, conv };
if (require.main === module) {
  const h = fs.readFileSync("repaso-t4-muestra-completa.html", "utf8");
  const tit = [...h.matchAll(/<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/g)].map(x => x[1].trim());
  let ok = 0; const no = [];
  for (const t of tit) { if (ART[norm(t)]) ok++; else no.push(t); }
  console.log("h3:", tit.length, "con texto literal:", ok); console.log(no.slice(0, 40).join("\n"));
}
