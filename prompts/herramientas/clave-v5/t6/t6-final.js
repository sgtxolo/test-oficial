/* T6: sobre repaso-t6-prueba-colores.html añade los botones «🖍 Art. N» (al subrayado, ids a-N LOTC / c-N LO 1/1982), cambia P&R por «⚡ Rápidas»
   (expres/q6.js) y pone al inicio el recuento de preguntas del banco. Uso: node prompts/herramientas/clave-v5/t6-final.js */
const fs = require("fs"); const P = "repaso-t6-prueba-colores.html"; let h = fs.readFileSync(P, "utf8");
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/datos-t6.js", "utf8"))(w);
const ids = new Set(w.EXSUB[6].piezas.map(p => p.id));
const corte = h.indexOf("<h2>6.2"); let botones = 0;
h = h.split(/(?=<h3[ >])/).map(t => {
  if (!t.startsWith("<h3")) return t;
  const off = h.indexOf(t.slice(0, 120)); const pre = off > corte && corte > 0 ? "b" : "a";
  const m = t.match(/^<h3>Art[ií]culo (\d+)(?![\d])/); if (!m) return t;
  const id = pre + "-" + m[1], k = (t.match(/data-k="(a\d+)"/) || [])[1] || "s" + pre + m[1] + (t.match(/^<h3>Art[ií]culo \d+ (bis|ter|qu[aá]ter|quinquies)/) || [])[1];
  if (!k || !ids.has(id) || /class="idas"/.test(t.slice(0, t.indexOf("</h3>") + 5))) return t;
  botones++;
  return t.replace("</h3>", () => ' <span class="idas" id="' + k + '"><a class="bt" target="_top" href="expres-subrayado.html#t=6&p=' + id + "&vc=" + k + '">🖍 Art. ' + m[1] + "</a></span></h3>");
}).join("");
/* QUITAR (por defecto): desplegables 📷 y texto oculto de narración. Con ESQUEMAS=1 se ponen (solo si las imágenes son esquemas reales recortados). */
if (!process.env.ESQUEMAS) { h = h.replace(/\n?<details class="foto">[\s\S]*?<\/details>\n?/g, "\n").replace(/<div class="solovoz">[\s\S]*?<\/div>\n?/g, "").replace(/ class="sinvoz"/g, "").replace(/sinvoz /g, ""); }
/* 📷 esquema del temario: la imagen de la pieza (artículo con cuadro) en un desplegable al final del apartado */
const cu = new Set(process.env.ESQUEMAS ? w.EXSUB[6].piezas.filter(p => p.cu).map(p => p.id) : []); let fotos = 0; let pos = 0;
h = h.split(/(?=<h3[ >])/).map(t => {
  if (!t.startsWith("<h3")) return t;
  const m = t.match(/^<h3>Art[ií]culo (\d+)(?![\d])/); const k = h.indexOf(t.slice(0, 120), pos); pos = Math.max(pos, k); const pre = corte > 0 && k > corte ? "b" : "a";
  if (!m || !cu.has(pre + "-" + m[1]) || /details class="foto"/.test(t)) return t;
  fotos++;
  return t.replace(/\s*$/, "") + '\n<details class="foto"><summary>📷 Ver el esquema de tu temario</summary><img src="expres-subrayado/img/t6/' + pre + "-" + m[1] + '.jpg" alt="Esquema de tu temario"></details>\n';
}).join("");
if (!/details\.foto/.test(h)) h = h.replace("</head>", "<style>details.foto{margin:8px 0}details.foto summary{cursor:pointer;font:700 13px system-ui;color:#17324d}details.foto img{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}</style></head>");
/* 🔊 narración: en los artículos con foto el narrador lee el ARTÍCULO COMPLETO (texto oculto .solovoz antes de la foto, tomado del temario limpio); las líneas del esquema quedan visibles pero no se leen (.sinvoz) */
const PAR = []; let narr = 0; pos = 0;
const esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
h = h.split(/(?=<h3[ >])/).map(t => {
  if (!t.startsWith("<h3")) return t;
  const m = t.match(/^<h3>Art[ií]culo (\d+)(?![\d])/); const k = h.indexOf(t.slice(0, 120), pos); pos = Math.max(pos, k); const pre = corte > 0 && k > corte ? "b" : "a";
  if (!process.env.ESQUEMAS || !m || !/details class="foto"/.test(t) || /class="solovoz"/.test(t)) return t;
  const ps = PAR.filter(q => q.nm === (pre === "a" ? 1 : 2) && q.art === m[1]); if (!ps.length) return t;
  narr++;
  let u = t.replace(/<(ul|table)(?![^>]*sinvoz)([^>]*)>/g, (x, tag, at) => /class="/.test(at) ? "<" + tag + at.replace('class="', 'class="sinvoz ') + ">" : "<" + tag + ' class="sinvoz"' + at + ">");
  return u.replace('<details class="foto">', () => '<div class="solovoz"><ul>' + ps.map(q => "<li>" + esc(q.txt) + "</li>").join("") + "</ul></div>\n<details class=\"foto\">");
}).join("");
if (!/\.solovoz\{/.test(h)) h = h.replace("</head>", "<style>.solovoz{height:0;overflow:hidden}@media print{.solovoz{display:none}}</style></head>");
h = h.replace(/clave-voz\.js\?v=\d+/, "clave-voz.js?v=1018");
/* ⚡ Rápidas */
const q = {}; new Function("window", fs.readFileSync("expres/q6.js", "utf8"))(q); const Q = q.EXPRES_Q[6];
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
/* limpieza: letra repetida en las filas de cuadro (a) a) …), ✱ duplicados y notas «(n puntos sin marca ni pregunta)» */
x = x.replace(/(<td[^>]*><strong>([^<]{1,6})<\/strong><\/td><td[^>]*>)\2 /g, "$1");
x = x.replace(/(<span class="as">✱<\/span>)(?: <span class="as">✱<\/span>)+/g, "$1");
x = x.replace(/ ?<span class="om">[^<]*<\/span>/g, "");
fs.writeFileSync(P, x); console.log("narración", narr, "| fotos", fotos, "| botones Art.", botones, "| rápidas del exprés", ya, "acortadas", cort, "| banco", idsq.length, "oficial", idsq.length - fo, "forma", fo);
