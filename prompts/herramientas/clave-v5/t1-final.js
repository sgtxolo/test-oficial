/* T1: sobre repaso-t1-prueba-colores.html: quita «nuevo · marcado», añade «🖍 Art. N» (ids e/l/k/n/h/p-N de datos-t1.js), ⚡ Rápidas (expres/q1.js) y el recuento del banco. */
const fs = require("fs"); const P = "repaso-t1-prueba-colores.html"; let h = fs.readFileSync(P, "utf8");
const { NORMA, artsDe, tieneR, txt } = require("./t1-R.js");
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/datos-t1.js", "utf8"))(w);
const ids = new Set(w.EXSUB[1].piezas.map(p => p.id));
const PRE = { roma: "e", lo: "l", carta: "k", cde: "n", cedh: "h", acuerdo: "p" };
let norma = null, botones = 0, k0 = 9000;
h = h.split(/(?=<h3>|<h2[ >])/).map(t => {
  if (t.startsWith("<h2")) { norma = NORMA(txt(t)) || norma; return t; }
  if (!t.startsWith("<h3>")) return t;
  const fin = t.indexOf("</h3>"); let head = t.slice(0, fin), resto = t.slice(fin);
  const t0 = (head.match(/^<h3>([\s\S]*?)(?:<a class="bt"|$)/) || [])[1] || "";
  const arts = artsDe(t0);
  if (/nuevo · marcado en tu temario/.test(head)) { head = head.replace(/ ?<span class="ex">nuevo · marcado en tu temario<\/span>/, ""); if (norma && arts.some(a => tieneR(norma, a)) && !/ · R\b/.test(head)) head += " · R"; }
  if (norma && PRE[norma] && !/class="idas"/.test(head)) {
    const bs = arts.filter(a => /^\d+$/.test(a) && ids.has(PRE[norma] + "-" + a)).map(a => ' <a class="bt" target="_top" href="expres-subrayado.html#t=1&p=' + PRE[norma] + "-" + a + '">🖍 Art. ' + a + "</a>");
    if (bs.length) { botones += bs.length; head += ' <span class="idas">' + bs.join("") + "</span>"; }
  }
  return head + resto;
}).join("");
const q = {}; new Function("window", fs.readFileSync("expres/q1.js", "utf8"))(q); const Q = q.EXPRES_Q[1];
const m = h.match(/var QA=(\{.*?\}),SEC=/); let ya = 0;
if (m) { const QA = JSON.parse(m[1]); for (const id in QA) if (Q && Q[id]) { QA[id] = [Q[id][0], Q[id][1], Q[id][2] & 2 ? 1 : 0, ""]; ya++; } h = h.replace(m[0], () => "var QA=" + JSON.stringify(QA).replace(/</g, "\\u003c") + ",SEC="); }
h = h.replace(/❓ P&amp;R /g, "⚡ Rápidas ");
let x = h.replace(/<div id="nbanco"[\s\S]*?<\/div>\n?/, ""); const idsq = [...new Set([...x.slice(x.indexOf("<body")).matchAll(/data-q="([^"]+)"/g)].flatMap(y => y[1].split(",")))]; const fo = idsq.filter(i => /forma/.test(i)).length;
x = x.replace("</h1>", () => '</h1>\n<div id="nbanco" style="margin:6px 0;padding:8px 12px;border:2px solid #1d4ed8;border-radius:8px;background:#eef4ff;font-size:14px">🎯 <b>' + idsq.length + " preguntas</b> del banco enlazadas a este esquema: <b>" + (idsq.length - fo) + "</b> del banco oficial y <b>" + fo + "</b> de Forma.</div>");
x = x.replace(/(<td[^>]*><strong>([^<]{1,6})<\/strong><\/td><td[^>]*>)\2 /g, "$1").replace(/(<span class="as">✱<\/span>)(?: <span class="as">✱<\/span>)+/g, "$1").replace(/ ?<span class="om">[^<]*<\/span>/g, "");
x = x.replace(/\n?<details class="foto">[\s\S]*?<\/details>\n?/g, "\n").replace(/<div class="solovoz">[\s\S]*?<\/div>\n?/g, "");
fs.writeFileSync(P, x); console.log("botones Art.", botones, "| rápidas del exprés", ya, "| banco", idsq.length, "oficial", idsq.length - fo, "forma", fo);
