/* Sustituye las tablas de repaso de un apartado por frases (frases-tablas-t4.txt). Devuelve el HTML nuevo del apartado o null. */
const fs = require("fs");
const T = {}; let kk = null;
for (const l of fs.readFileSync(__dirname + "/frases-tablas-t4.txt", "utf8").split(/\r?\n/)) {
  const x = l.match(/^@(\d+)$/); if (x) { T[kk = +x[1]] = []; continue; }
  if (l.trim()) T[kk].push(l.trim());
}
module.exports = function (k, t, pinta) {
  if (T[k] === undefined) return null;
  const fin = t.indexOf("</h3>") + 5, resto = t.slice(fin);
  const tablas = (resto.match(/<table class="esq">[\s\S]*?<\/table>/g) || []).join("");
  const marcas = [...new Set(tablas.match(/<span class="(?:ex|as|e)">[^<]*<\/span>/g) || [])].join(" ");
  const q = [...new Set([...tablas.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
  const r = resto.replace(/<table class="esq">[\s\S]*?<\/table>/g, "").replace(/<h4>[^<]*<\/h4>\s*/g, "");
  let lista = "", abierta = false;
  T[k].forEach((x, i) => {
    if (x.startsWith("## ")) { if (abierta) lista += "</ul>"; lista += "<h4>" + x.slice(3) + "</h4><ul>"; abierta = true; return; }
    if (!abierta) { lista += "<ul>"; abierta = true; }
    lista += "<li>" + pinta(x) + (i === 0 && marcas ? " " + marcas : "") + "</li>";
  });
  if (abierta) lista += "</ul>";
  if (q.length) lista += '<span data-q="' + q.join(",") + '"></span>';
  return t.slice(0, fin) + "\n" + lista + "\n" + r;
};
