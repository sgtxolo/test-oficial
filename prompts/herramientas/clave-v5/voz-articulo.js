/* En los artículos con foto, el narrador lee el ARTÍCULO COMPLETO (texto oculto antes de la foto) y nada más de ese apartado. */
const fs = require("fs"), path = require("path");
require("../esq-virtual.js");
const msrc = fs.readFileSync("prompts/herramientas/mapa-preguntas.js", "utf8");
const F = new Function("fs", "require", "__dirname", msrc.slice(msrc.indexOf("const ESQ ="), msrc.indexOf("// ---------- 6. Ejecutar")) + ";return {cargarEsquemas};")(fs, require, path.resolve("prompts/herramientas") + "/");
const html = F.cargarEsquemas()[3].html;
const re = /<div class="bloque-titulo">[\s\S]*?<\/div>|<div class="articulo">([\s\S]*?<div class="txt">([\s\S]*?)<\/div>\s*(?:<div class="sello-examen">EX<\/div>)?\s*<\/div>\s*<\/div>)/g;
const ARTS = []; let m; while ((m = re.exec(html))) if (m[1] !== undefined) ARTS.push(m[2]);
const limpia = s => s.replace(/<span class="(?:m-nota[^"]*|tag-nuevo|m-ast|m-flecha)"[^>]*>[\s\S]*?<\/span>/g, " ").replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\p{Extended_Pictographic}/gu, "").replace(/\s+/g, " ").trim();
const gr = s => { const w = s.toLowerCase().match(/[\p{L}\d]+/gu) || [], g = []; for (let i = 0; i + 3 < w.length; i++) g.push(w.slice(i, i + 4).join(" ")); return g; };
function articulo(k) {
  const ps = [...ARTS[k].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(x => limpia(x[1])).filter(t => t.length > 3 && !/cuadro del temario/i.test(t));
  const out = [];   // sin repetidos: el esquema trae algunos apartados dos veces
  for (const t of ps) { const g = gr(t), ya = new Set(gr(out.join(" "))); if (g.length > 6 && g.filter(x => ya.has(x)).length / g.length > 0.7) continue; out.push(t); }
  return out;
}
const P = "repaso-t4-esquema-clave-nuevo.html"; let h = fs.readFileSync(P, "utf8"); const hecho = [];
h = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  const k = t.startsWith("<h3>") && (t.match(/id="a(\d+)"/) || [])[1]; if (!k || !t.includes('<img class="cap"')) return t;
  let s = t.replace(/<div class="solovoz">[\s\S]*?<\/div>/g, "").replace(/<(ul|table)(?![^>]*sinvoz)([^>]*)>/g, (x, tag, a) => /class="/.test(a) ? "<" + tag + a.replace('class="', 'class="sinvoz ') + ">" : "<" + tag + ' class="sinvoz"' + a + ">");
  const ps = articulo(+k), i = s.indexOf('<img class="cap"'); hecho.push(k + ":" + ps.length);
  return s.slice(0, i) + '<div class="solovoz"><ul>' + ps.map(p => "<li>" + p.replace(/&(?![a-z]+;)/g, "&amp;").replace(/</g, "&lt;") + "</li>").join("") + "</ul></div>" + s.slice(i);
}).join("");
h = h.replace(/clave-voz\.js\?v=\d+/, "clave-voz.js?v=1018");
fs.writeFileSync(P, h); console.log("artículos con foto (índice:párrafos)", hecho.join(" "));
