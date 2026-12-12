const fs = require("fs"), path = require("path");
require(path.resolve("prompts/herramientas/esq-virtual.js"));
const msrc = fs.readFileSync("prompts/herramientas/mapa-preguntas.js", "utf8");
const F = new Function("fs", "require", "__dirname", msrc.slice(msrc.indexOf("const ESQ ="), msrc.indexOf("// ---------- 6. Ejecutar")) + ";return {cargarEsquemas};")(fs, require, path.resolve("prompts/herramientas") + "/");
fs.writeFileSync("tmp-t3/esq1.html", F.cargarEsquemas()[2].html); console.log(F.cargarEsquemas()[2].html.length);
