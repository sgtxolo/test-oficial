/* id de pregunta del T4 -> textos de la respuesta correcta y de las marcas clave de su explicación */
const fs = require("fs");
const s = fs.readFileSync("test-oficial-conocimiento.html", "utf8");
const R = {};
const re = /\{"id":"(4-\d+)","pregunta":"(?:[^"\\]|\\.)*","opciones":\[((?:"(?:[^"\\]|\\.)*",?)+)\],"correcta":(\d+),"explicacion":"((?:[^"\\]|\\.)*)"/g;
let m;
while ((m = re.exec(s))) {
  let ops; try { ops = JSON.parse("[" + m[2] + "]"); } catch (e) { continue; }
  let ex = ""; try { ex = JSON.parse('"' + m[4] + '"'); } catch (e) {}
  const keys = [...ex.matchAll(/<mark class="ex-key">([\s\S]*?)<\/mark>/g)].map(x => x[1].replace(/<[^>]+>/g, ""));
  R[m[1]] = [ops[+m[3]] || "", ...keys].filter(Boolean);
}
module.exports = R;
