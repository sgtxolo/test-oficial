/* Arma repaso30-tN.html copiando la cabecera (CSS) y los scripts de repaso30-t2.html y poniendo el cuerpo de tmp-tN/r30-body.html.
   node r30-armar.js N "Título corto del tema"                                                      */
const fs = require("fs"); const N = process.argv[2], T = process.argv[3] || "Tema " + N;
const base = fs.readFileSync("repaso30-t2.html", "utf8"); const cuerpo = fs.readFileSync("tmp-t" + N + "/r30-body.html", "utf8");
const i0 = base.indexOf("<body>") + 6, i1 = base.indexOf("<script>\ndocument.addEventListener");
let out = base.slice(0, i0).replace("Repaso 30 min · Tema 2", "Repaso 30 min · Tema " + N) + "\n" + cuerpo.replace("{{BARRA}}", "") + "\n" + base.slice(i1);
fs.writeFileSync("repaso30-t" + N + ".html", out); console.log("repaso30-t" + N + ".html", out.length);
