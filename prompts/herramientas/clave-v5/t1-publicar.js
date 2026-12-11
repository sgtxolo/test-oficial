/* T1: pasa repaso-t1-prueba-colores.html a la app (repaso-t1-esquema-clave-nuevo.html) y regenera clave-tests/t1-esq.js con los data-q únicos de la página */
const fs = require("fs"); let o = fs.readFileSync("repaso-t1-prueba-colores.html", "utf8");
const body = o.slice(o.indexOf("<body"));
const ids = [...new Set([...body.matchAll(/data-q="([^"]+)"/g)].flatMap(m => m[1].split(",")))];
o = o.replace(/#repasar=[^&"]*/g, "#repasar=" + ids.join(",")).replace(/Test del esquema \(\d+\)/g, "Test del esquema (" + ids.length + ")");
fs.writeFileSync("repaso-t1-esquema-clave-nuevo.html", o);
fs.writeFileSync("clave-tests/t1-esq.js", "/* preguntas del esquema clave T1; no editar a mano */\n(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[1]=" + JSON.stringify(ids) + ";\n");
console.log("ids únicos:", ids.length);
