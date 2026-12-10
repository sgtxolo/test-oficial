/* Esquema clave T5 (formato T4/T1): arma repaso-t5-prueba-esquemas.html desde el esquema anterior guardado y clave-t5.txt.
   Solo el resumen del usuario (SIS, VIS, Código de visados) y Eurodac 2024/1358. Ejecutar desde la raíz: node prompts/herramientas/clave-v5/t5-hacer.js
   Después: py prompts/herramientas/clave-v5/t5-capturas.py */
const fs = require("fs");
const h = fs.readFileSync("repaso-t5-esquema-clave-nuevo.html", "utf8");
const corte = /(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/;
const partes = h.split(corte);
const NUM = { "5.1": 1, "5.2": 2, "5.3": 3, "5.5": 5, "5.6": 6 };
const viejo = {}, h2 = {}; let N = 0, resto = [], enResto = false;
for (const t of partes.slice(1)) {
  if (t.startsWith("<h2")) { const m = t.match(/<h2>(5\.\d)/); N = m ? NUM[m[1]] || 0 : 0; if (N) h2[N] = t; if (/<h2>(5\.7|CUADROS)/.test(t)) enResto = true; }
  if (t.startsWith('<div class="qa"')) enResto = true;
  if (enResto) { resto.push(t); continue; }
  if (N && t.startsWith("<h3")) { const a = t.match(/<h3[^>]*>Artículo (\d+(?: [a-z]+)?) —/); if (a) viejo[N + "#" + a[1]] = t; else if (/<h3[^>]*>Anexo I /.test(t)) viejo[N + "#Anexo I"] = t; }
}
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/datos-t5.js", "utf8"))(w);
const piezas = new Set(w.EXSUB[5].piezas.map(p => p.id));
const EUR = JSON.parse(fs.readFileSync("expres-subrayado/t5-eurodac-paginas.json", "utf8"));
const QA = JSON.parse(h.match(/var QA=(\{.*?\}),SEC=/)[1]);

const secs = []; let n = 0, s = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/clave-t5-literal.txt", "utf8").split(/\r?\n/)) {
  if (!l.trim()) continue;
  if (l.startsWith("== ")) { n = +l.slice(3); continue; }
  if (l[0] === "#") { const [a, pag, m, cajas, tit] = l.slice(1).split("|"); secs.push(s = { n, a, pag, m, cajas: cajas === "*", tit, lineas: [], caps: [] }); continue; }
  if (l[0] === "!") { s.caps.push(l.slice(1).split(" ")); continue; }
  s.lineas.push(l);
}
const COL = [["n", /(?:(?:máximo|mínimo)(?: de)? |al menos |cada )?(?:\d[\d.]*|un|una|dos|tres|cuatro|cinco|seis|siete|nueve|diez|doce|quince|sesenta)(?: o más)? (?:horas?|días(?: naturales| laborables| hábiles)?|meses|mes|años?|veces al año|EUR|millones de euros)/g], ["v", /eu-LISA|Europol|Supervisor Europeo(?: de Protección de Datos)?|Guardia Europea de Fronteras y Costas|Parlamento(?: Europeo)?|Comisión|Consejo(?! de Europa)|Estados? miembros?(?: emisor)?|oficinas? SIRENE|autoridades de control|consulados?|autoridades centrales/g], ["p", /\b(?:puede[n]?|podrá[n]?|no se transmiten|no se transfieren|se suprime[n]?)\b/g], ["o", /excepcional(?:es|mente)?|salvo [^,;·:()]{3,30}|solo|únicamente|exclusivamente|mayoría simple|nunca/g]];
const pintaTrozo = t => { const m = []; for (const [c, re] of COL) for (const y of t.matchAll(re)) { if (m.slice(y.index, y.index + y[0].length).some(Boolean)) continue; for (let i = y.index; i < y.index + y[0].length; i++) m[i] = c; } let o = ""; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && m[j] === m[i]) j++; o += m[i] ? '<b class="' + m[i] + '">' + t.slice(i, j) + "</b>" : t.slice(i, j); i = j; } return o; };
/* lo que va entre {} es amarillo salvo que sea un plazo/cifra (azul) o autoridad (verde) entera */
const pinta = t => t.split(/(\{[^}]*\})/).map(x => { if (x[0] !== "{") return pintaTrozo(x); const y = x.slice(1, -1), p = pintaTrozo(y); return /^<b class="[nv]">[^<]*<\/b>$/.test(p) ? p : '<b class="y">' + y + "</b>"; }).join("");
const linea = l => { if (l[0] === "§") { const marcas0 = [...l.matchAll(/\[(EXOF|EX|✱)\]/g)].map(x => x[1]); const t0 = l.slice(1).replace(/\s*\[(EXOF|EX|✱)\]/g, ""); return pinta(t0) + marcas0.map(x => ' <span class="' + (x === "EXOF" ? "ex" : x === "✱" ? "as" : "e") + '">' + x + "</span>").join(""); } const marcas = [...l.matchAll(/\[(EXOF|EX|✱)\]/g)].map(x => x[1]); const t = l.replace(/\s*\[(EXOF|EX|✱)\]/g, ""); const m = t.match(/^([^:{]{3,70}):\s*(.*)$/); const b = marcas.map(x => ' <span class="' + (x === "EXOF" ? "ex" : x === "✱" ? "as" : "e") + '">' + x + "</span>").join(""); return m ? "<strong>" + m[1] + "</strong>: " + pinta(m[2]) + b : pinta(t) + b; };
const nk = x => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pal = x => (nk(x).match(/[a-z0-9]+/g) || []).filter(p => p.length > 3 || /^\d+$/.test(p)).map(p => p.slice(0, 6));

const usadas = new Set(), faltan = [], sinPieza = [], SECids = new Set(); let k = 0, cur = 0, cuerpoNuevo = "";
const TIT = { "2 bis": "Arquitectura" };
for (const x of secs) {
  if (x.n !== cur) { cur = x.n; cuerpoNuevo += h2[cur].replace(/\s*—\s*texto del temario[^<]*(?=<\/h2>)/, ""); }
  const key = x.n + "#" + x.a, v = viejo[key]; usadas.add(key);
  let cab, qids = [], dk;
  if (v) { cab = v.slice(0, v.indexOf("</h3>") + 5).replace(/<span class="idas"[\s\S]*?<\/span>/, ""); qids = [...new Set([...v.matchAll(/data-q="([^"]+)"/g)].flatMap(y => y[1].split(",")))]; dk = (cab.match(/data-k="(a\d+)"/) || [])[1]; }
  else cab = "<h3>" + (x.a.startsWith("Anexo") ? "" : "Artículo ") + x.a + (x.tit ? " — " + x.tit : "") + "</h3>";
  const id = dk || "t5n" + (++k); qids.forEach(q => SECids.add(q));
  const L = { 1: "s", 2: "v", 3: "c" }[x.n];
  const pz = L ? L + "-" + x.pag : x.n === 5 ? "e-" + Object.keys(EUR).find(p => EUR[p].includes(+x.a)) : "";
  const marcas = (x.m || "").split(" ").filter(Boolean).map(m => ' <span class="' + (m === "EXOF" ? "ex" : m === "✱" ? "as" : "e") + '">' + m + "</span>").join("");
  const bot = piezas.has(pz) ? ' <span class="idas" id="' + id + '"><a class="bt" target="_top" href="expres-subrayado.html#t=5&p=' + pz + "&vc=" + id + '">🖍 Art. ' + x.a + "</a></span>" : (sinPieza.push(key), ' <span id="' + id + '"></span>');
  const li = x.lineas.map(linea);
  /* las R del temario: van en la línea nueva que más se parece a la del esquema anterior, y en el título */
  const erres = [];
  for (const y of (v || "").matchAll(/<li>((?:(?!<li>)[\s\S])*?)<\/li>/g)) {
    const rs = [...y[1].matchAll(/<span class="r">([^<]*)<\/span>/g)].map(q => q[1]); if (!rs.length) continue;
    const p = new Set(pal(y[1].replace(/<[^>]+>/g, " ")));
    const nota = x.lineas.map(l => pal(l).filter(q => p.has(q)).length / (pal(l).length || 1)), i = nota.indexOf(Math.max(...nota));
    for (const r of rs) if (!erres.includes(r)) { erres.push(r); li[i] += ' <span class="r">' + r + "</span>"; }
  }
  cab = cab.replace(/<h3>(.*?)(?= <a | <button |<\/h3>)/, (t, a) => "<h3>" + a.replace(/ <span class="(ex|as|e)">[^<]*<\/span>/g, "") + marcas + erres.map(r => ' <span class="r">' + r + "</span>").join("")).replace("</h3>", bot + "</h3>");
  const lista = x.cajas && li.length > 1 ? '<table class="esq">\n' + li.map(l => { const m = l.match(/^<strong>([\s\S]*?)<\/strong>:\s*([\s\S]*)$/); let c, r; if (m) [, c, r] = m; else { const a = l.match(/^([\d.\-]+(?: bis| ter| quater| quinquies| sexies| septies)*(?: [a-e](?:-[a-e])?\))?) · ([\s\S]*)$/); [c, r] = a ? [a[1], a[2]] : ["", l]; } return c ? "<tr><td><strong>" + c + "</strong></td><td>" + r + "</td></tr>" : '<tr><td colspan="2" class="solo">' + r + "</td></tr>"; }).join("\n") + "\n</table>" : "<ul>\n" + li.map(l => "<li>" + l + "</li>").join("\n") + "\n</ul>";
  /* capturas del temario: el texto va oculto antes (narrador) y el resumen queda a la vista debajo */
  const plano = t => t.replace(/\[[^\]]*\]|[{}]/g, "").replace(/ · /g, ", ");
  const caps = x.caps.length ? '<div class="solovoz"><ul>' + x.lineas.map(l => "<li>" + plano(l) + "</li>").join("") + "</ul></div>\n" + x.caps.map(c => '<img class="cap" src="clave-recortes/t5/' + c[0] + "-" + c[1].slice(1) + '.jpg" alt="Esquema de tu temario">\n').join("") : "";
  const texto = new Set(pal(x.lineas.join(" ")));
  for (const q of qids) { const z = QA[q]; if (!z || z[2]) continue; const p = pal(z[1]); if (p.length && p.filter(y => texto.has(y)).length / p.length < 0.5) faltan.push(x.n + " art " + x.a + " | " + z[0].replace(/<[^>]+>/g, "").slice(0, 120) + " → " + z[1].replace(/<[^>]+>/g, "").slice(0, 130)); }
  cuerpoNuevo += cab + "\n" + caps + (caps ? '<div class="sinvoz">' + lista + "</div>" : lista) + "\n" + (qids.length ? '<span data-q="' + qids.join(",") + '"></span>\n' : "");
}
let cola = resto.join("");
const colaCuerpo = cola.slice(0, cola.indexOf('<div class="qa" id="pyr"'));
for (const y of colaCuerpo.matchAll(/data-q="([^"]+)"/g)) y[1].split(",").forEach(q => SECids.add(q));
let cabeza = partes[0];
const ids = [...SECids];
cabeza = cabeza.replace(/(<div class="top">[\s\S]*?#repasar=)[^&"]*/, (t, a) => a + ids.join(","))
  .replace(/<title>[^<]*<\/title>/, "<title>Tema 5 · PRUEBA esquema clave</title>")
  .replace(/<div id="nbanco"[^>]*>[\s\S]*?<\/div>\s*/g, "").replace(/<h1>[\s\S]*?<\/h1>/, "<h1>PRUEBA · Tema 5 · ESQUEMA CLAVE — SIS, VIS, Código de visados y Orden AEC (tu resumen) y Eurodac 2024/1358</h1>\n" +
    '<div id="nbanco" style="margin:6px 0;padding:8px 12px;border:2px solid #1d4ed8;border-radius:8px;background:#eef4ff;font-size:14px">🎯 <b>' + ids.length + " preguntas</b> del banco enlazadas a este esquema: <b>" + ids.filter(i => !/forma/.test(i)).length + "</b> del banco oficial y <b>" + ids.filter(i => /forma/.test(i)).length + "</b> de Forma.</div>")
  .replace(/<div class="leyenda">Entra[^<]*<b>[^<]*<\/b>[^<]*<b>[^<]*<\/b>\./, '<div class="leyenda">Entra <b>tu resumen</b> (SIS, VIS, Código de visados, Orden AEC) y Eurodac subrayado, en <b>frases literales del temario</b> (las líneas en gris claro, aún resumidas, esperan su literal), con tus marcas.');
let o = (cabeza + cuerpoNuevo + cola).replace("Eurodac completo, resumido en líneas, con tus marcas.", "Eurodac, en frases literales del temario cuando las hay (las líneas sin literal siguen resumidas), con tus marcas.");
/* preguntas rápidas */
const z = {}; new Function("window", fs.readFileSync("expres/q5.js", "utf8"))(z); const Q = z.EXPRES_Q[5];
const m = o.match(/var QA=(\{.*?\}),SEC=/); let ya = 0;
const src = fs.readFileSync("prompts/herramientas/preguntas-rapidas.js", "utf8").split("\r").join("");
const corta = new Function(src.slice(src.indexOf("const limpia"), src.indexOf("function corta")) + src.slice(src.indexOf("function corta"), src.indexOf("\n}\n", src.indexOf("function corta")) + 3) + ";return corta;")();
for (const id in QA) { if (Q[id]) { QA[id] = [Q[id][0], Q[id][1], Q[id][2] & 2 ? 1 : 0, ""]; ya++; } else QA[id][0] = corta(QA[id][0]); }
o = o.replace(m[0], () => "var QA=" + JSON.stringify(QA).replace(/</g, "\\u003c") + ",SEC=").replace(/❓ P&amp;R /g, "⚡ Rápidas ");
const CSS = '<style>table.esq{border:0!important;border-collapse:separate!important;border-spacing:0 7px!important;width:100%;table-layout:fixed;margin:6px 0!important}table.esq tr{break-inside:avoid}table.esq td{border:2px solid #b9c8da!important;border-radius:12px;padding:7px 14px!important;overflow-wrap:anywhere;position:relative;background:#fff!important;vertical-align:middle;-webkit-print-color-adjust:exact;print-color-adjust:exact}table.esq td:first-child{background:#e4f4ea!important;border-color:#2e7d57!important;text-align:center;width:24%}table.esq td:nth-child(2)::before{content:"▶";position:absolute;left:2px;top:50%;transform:translateY(-50%);color:#2e7d57;font-size:11px}table.esq td.solo{background:#fff!important;border-color:#b9c8da!important;text-align:left;width:auto}table.esq tr.leyendo td{background:#ffe97a!important;border-color:#d97706!important}.cap{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}.solovoz{height:0;overflow:hidden}img.cap.leyendo-cap{outline:5px solid #f59e0b;outline-offset:2px}@media print{.solovoz{display:none}}</style></head>';
o = o.replace("</head>", () => CSS);
const v = fs.readFileSync("prompts/herramientas/clave-v5/voz-esquemas.js", "utf8");
const js = v.match(/const js = '(<script id="vozesq">.*?<\/script>)';/)[1].split("previousElementSibling").join("nextElementSibling");
const fin = o.lastIndexOf("</body>"); o = o.slice(0, fin) + js + o.slice(fin);
fs.writeFileSync("repaso-t5-prueba-literal.html", o);
if (process.argv[2]) fs.writeFileSync(process.argv[2], faltan.join("\n"));
console.log("apartados", secs.length, "nuevos", k, "| preguntas", ids.length, "| rápidas", ya, "| amarillo en líneas", (cuerpoNuevo.match(/class="y"/g) || []).length, "| respuestas a revisar", faltan.length);
console.log("R en artículos:", [...new Set([...cuerpoNuevo.matchAll(/<span class="r">([^<]*)</g)].map(q => q[1]))].join(" "));
console.log("sin botón 🖍:", sinPieza.join(" ") || "-", "\nartículos del anterior que salen:", Object.keys(viejo).filter(x => !usadas.has(x)).join(" "));
