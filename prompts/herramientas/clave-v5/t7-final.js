/* T7: sobre repaso-t7-prueba-colores.html añade los botones «🖍 Art. N» (al subrayado, ids a-N LOTC / c-N LO 1/1982), cambia P&R por «⚡ Rápidas»
   (expres/q7.js) y pone al inicio el recuento de preguntas del banco. Uso: node prompts/herramientas/clave-v5/t7-final.js */
const fs = require("fs"); const P = "repaso-t7-prueba-colores.html"; let h = fs.readFileSync(P, "utf8");
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/datos-t7.js", "utf8"))(w);
const ids = new Set(w.EXSUB[7].piezas.map(p => p.id));
const corte = h.indexOf("<h2>7.2"); let botones = 0;
h = h.split(/(?=<h3[ >])/).map(t => {
  if (!t.startsWith("<h3")) return t;
  const off = h.indexOf(t.slice(0, 120)); const pre = off > corte && corte > 0 ? "c" : "a";
  const m = t.match(/^<h3>Art[ií]culo (\d+)(?![\d])/); if (!m) return t;
  const id = pre + "-" + m[1], k = (t.match(/data-k="(a\d+)"/) || [])[1];
  if (!k || !ids.has(id) || /class="idas"/.test(t.slice(0, t.indexOf("</h3>") + 5))) return t;
  botones++;
  return t.replace("</h3>", () => ' <span class="idas" id="' + k + '"><a class="bt" target="_top" href="expres-subrayado.html#t=7&p=' + id + "&vc=" + k + '">🖍 Art. ' + m[1] + "</a></span></h3>");
}).join("");
/* ⚡ Rápidas */
const q = {}; new Function("window", fs.readFileSync("expres/q7.js", "utf8"))(q); const Q = q.EXPRES_Q[7];
const src = fs.readFileSync("prompts/herramientas/preguntas-rapidas.js", "utf8").split(String.fromCharCode(13)).join("");
const corta = new Function(src.slice(src.indexOf("const limpia"), src.indexOf("function corta")) + src.slice(src.indexOf("function corta"), src.indexOf("\n}\n", src.indexOf("function corta")) + 3) + ";return corta;")();
const m = h.match(/var QA=(\{.*?\}),SEC=/); let ya = 0, cort = 0;
if (m) { const QA = JSON.parse(m[1]); for (const id in QA) { if (Q[id]) { QA[id] = [Q[id][0], Q[id][1], Q[id][2] & 2 ? 1 : 0, ""]; ya++; } else { QA[id][0] = corta(QA[id][0]); cort++; } }
  h = h.replace(m[0], () => "var QA=" + JSON.stringify(QA).replace(/</g, "\\u003c") + ",SEC="); }
h = h.replace("SEC[b.dataset.k].ids.map(una).join('')", "SEC[b.dataset.k].ids.map(una).filter(function(x,i,a){return a.indexOf(x)===i}).join('')");
h = h.replace(/❓ P&amp;R /g, "⚡ Rápidas ");
/* recuento del banco */
let x = h.replace(/<div id="nbanco"[\s\S]*?<\/div>\n?/, ""); const idsq = [...new Set([...x.slice(x.indexOf("<body")).matchAll(/data-q="([^"]+)"/g)].flatMap(y => y[1].split(",")))]; const fo = idsq.filter(i => /forma/.test(i)).length;
x = x.replace("</h1>", () => '</h1>\n<div id="nbanco" style="margin:6px 0;padding:8px 12px;border:2px solid #1d4ed8;border-radius:8px;background:#eef4ff;font-size:14px">🎯 <b>' + idsq.length + " preguntas</b> del banco enlazadas a este esquema: <b>" + (idsq.length - fo) + "</b> del banco oficial y <b>" + fo + "</b> de Forma.</div>");
fs.writeFileSync(P, x); console.log("botones Art.", botones, "| rápidas del exprés", ya, "acortadas", cort, "| banco", idsq.length, "oficial", idsq.length - fo, "forma", fo);
