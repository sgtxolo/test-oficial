/* Base de un tema para la cadena «frases literales + colores»: parte de la página de la app (repaso-tN-esquema-clave-nuevo.html),
   quita el texto oculto de narración de los artículos con foto (el narrador leerá las frases) y pasa las capturas del temario
   a un desplegable «📷 Ver el esquema de tu temario». Uso: node base-clave.js N  ->  repaso-tN-base.html */
const fs = require("fs");
const N = process.argv[2]; if (!N) throw new Error("falta el número de tema");
let h = fs.readFileSync(process.env.IN || ("repaso-t" + N + "-esquema-clave-nuevo.html"), "utf8");
const partes = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/);
let fotos = 0;
h = partes.map(t => {
  if (!t.startsWith("<h3>")) return t;
  t = t.replace(/<div class="solovoz">[\s\S]*?<\/div>/g, "").replace(/ class="sinvoz"/g, "").replace(/sinvoz /g, "");
  const imgs = t.match(/<img class="cap"[^>]*>/g) || [];
  if (!imgs.length) return t;
  t = t.replace(/<img class="cap"[^>]*>\s*/g, ""); fotos += imgs.length;
  return t.replace(/\s*$/, "") + '\n<details class="foto"><summary>📷 Ver el esquema de tu temario</summary>' + imgs.join("").replace(/class="cap" /g, "") + "</details>\n";
}).join("");
/* estilo del desplegable (el mismo de la muestra del Tema 4) */
if (!/details\.foto/.test(h)) h = h.replace("</head>", "<style>details.foto{margin:8px 0}details.foto summary{cursor:pointer;font:700 13px system-ui;color:#17324d}details.foto img{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}</style></head>");
fs.writeFileSync("repaso-t" + N + "-base.html", h);
console.log("base del tema", N, "| capturas en desplegable:", fotos, "| h3:", (h.match(/<h3>/g) || []).length);
