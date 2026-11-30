/* PILOTO Esquema clave v3 · Tema 12 (criterio del 30/11/2026): marcas del temario (sello de examen, EXOF, ✱, EX, R) + banco OFICIAL. Sin preguntas de IA.
   Texto literal de prompts/temario-limpio/tema12/ley50.txt (exposición de motivos: temario.txt), con los colores del subrayado que trae expres/t12.js.
   Salida: repaso-t12-piloto.html (no sustituye a nada). Informe de cobertura por consola. Uso: node prompts/herramientas/clave-v3-t12.js */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));

/* 1. Marcas leídas a ojo en las páginas del PDF escaneado (30/11/2026). S=sello de examen, O=EXOF, A=✱, E=EX */
const MARCAS = {
  "pre": "E",
  "1.1": "A", "2.2": "A E", "4.1": "E", "5.1.f": "A", "5.2": "A", "6.4.b": "A", "7.1": "A", "8.1": "A", "8.2": "A", "8.3": "E A", "8.4": "E",
  "8.5.a": "S", "9.1.e": "A", "9.2.b": "E", "9.3": "A", "10.1": "E A", "16.1": "E", "17.a": "E", "20.2": "O", "20.3": "O", "21.4": "E", "21.5": "E",
  "23": "A", "24.1": "S", "24.2": "A", "25.4": "E", "26": "O", "26.2": "S A", "26.3.f": "A", "26.5": "A", "26.6": "A", "27.1": "A", "27.2.b": "A",
  "29": "E", "29.3": "A", "DA2": "A"
};
const R = { "1.2": "R1", "3.2": "R2", "6.1": "R3", "8.1": "R4", "8.4": "R5", "10.1": "R6", "25.1": "R7", "26.5": "R8", "28.1": "R9", "29.2": "R10" };
const MIAS = new Set(["12-172", "12-173", "12-174", "12-175", "12-176", "12-177", "12-178"]);   // redactadas por Claude para marcas: dan contenido, no cuentan

/* 2. Texto literal troceado: artículo → apartado → letra */
const ORD = { primera: 1, segunda: 2, tercera: 3, cuarta: 4 };
const arts = []; let A = null, P = null;
for (const raw of fs.readFileSync("prompts/temario-limpio/tema12/ley50.txt", "utf8").split(/\r?\n/)) {
  const l = raw.trim(); if (!l) continue; let m;
  if ((m = l.match(/^Artículo (\d+)\.\s*(.*)$/))) { arts.push(A = { k: m[1], t: "Artículo " + m[1] + " · " + m[2].replace(/\.$/, ""), ap: [] }); P = null; continue; }
  if ((m = l.match(/^Disposición (adicional|derogatoria|final) (\S+?)\.\s*(.*)$/i))) { const k = m[1][0] === "a" ? "DA" + ORD[m[2].toLowerCase()] : "D" + m[1][0] + m[2]; arts.push(A = { k, t: "Disposición " + m[1] + " " + m[2] + (m[3] ? " · " + m[3] : ""), ap: [] }); P = null; continue; }
  if (/^(TÍTULO|CAPÍTULO)\b/i.test(l)) { A = null; continue; }
  if (!A) continue;
  if ((m = l.match(/^(\d+(?: bis)?)\.\s+(.*)$/))) { A.ap.push(P = { n: m[1], t: m[2], sub: [] }); continue; }
  if (!P) A.ap.push(P = { n: "", t: "", sub: [] });
  if ((m = l.match(/^([a-zñ])\)\s+(.*)$/))) P.sub.push({ l: m[1], t: m[2] }); else if (P.sub.length) P.sub.push({ l: "", t: l }); else P.t += (P.t ? " " : "") + l;
}
const tem = fs.readFileSync("prompts/temario-limpio/tema12/temario.txt", "utf8").replace(/\r?\n/g, " ").replace(/\s+/g, " ");
const ip = tem.search(/Tres principios configuran/);
if (ip >= 0) { const fin = tem.indexOf("Desde estos planteamientos", ip); arts.unshift({ k: "pre", t: "Exposición de motivos · Tres principios", ap: [{ n: "", t: tem.slice(ip, fin > ip ? fin : ip + 700).trim(), sub: [] }] }); }

/* 3. Colores del subrayado (Exprés) */
global.window = {}; eval(fs.readFileSync("expres/t12.js", "utf8"));
const CLS = { "m-autoridad": "v", "m-plazo": "n", "m-accion": "p", "m-destacable": "o", "m-personalizado": "y" };
const limpia = t => t.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
const colores = {};
/* primero el esquema literal (tiene tu subrayado en todas las letras) y, de refuerzo, el Exprés */
require("./esq-virtual.js");
const msrc = fs.readFileSync("prompts/herramientas/mapa-preguntas.js", "utf8");
const F = new Function("fs", "require", "__dirname", msrc.slice(msrc.indexOf("const ESQ ="), msrc.indexOf("// ---------- 6. Ejecutar")) + ";return {cargarEsquemas};")(fs, require, __dirname + "/");
const fichas = F.cargarEsquemas()[11].html.split('<div class="articulo">').slice(1).concat(window.EXPRES_T[12].html.split('<div class="ex-ficha">').slice(1));
for (const ficha of fichas) {
  const cab = limpia((ficha.match(/<div class="(?:articulo-head|ex-fh)">([\s\S]*?)<\/div>/) || ["", ""])[1]);
  const k = (cab.match(/Artículo (\d+)/) || [])[1] || (/adicional segunda/i.test(cab) ? "DA2" : /motivos/i.test(cab) ? "pre" : /adicional tercera/i.test(cab) ? "DA3" : /adicional primera/i.test(cab) ? "DA1" : null); if (!k) continue;
  const pila = [];
  for (const x of ficha.matchAll(/<(\/?)([a-z]+)([^>]*)>|([^<]+)/g)) {
    if (x[4] !== undefined) { const c = [...pila].reverse().find(y => y.c); const s = x[4].replace(/&nbsp;/g, " ").trim(); if (c && s.length >= 3 && !/🎯/.test(s)) (colores[k] = colores[k] || []).push([s, c.c]); }
    else if (x[2] === "mark") { if (x[1]) pila.pop(); else pila.push({ c: CLS[(x[3].match(/m-(autoridad|plazo|accion|destacable|personalizado)/) || [])[0]] }); }
  }
}
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function pinta(k, t) {
  const usado = new Array(t.length).fill(null);
  for (const [s, c] of [...(colores[k] || [])].sort((a, b) => b[0].length - a[0].length)) {
    let i = t.indexOf(s);
    while (i >= 0) {
      const borde = !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(t[i - 1] || " ") && !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(t[i + s.length] || " ");
      if (borde && !usado.slice(i, i + s.length).some(Boolean)) { usado.fill(c, i, i + s.length); break; }
      i = t.indexOf(s, i + 1);
    }
  }
  for (let i = 1; i < t.length - 1; i++) if (t[i] === " " && !usado[i] && usado[i - 1] && usado[i - 1] === usado[i + 1]) usado[i] = usado[i - 1];
  let out = "", i = 0;
  while (i < t.length) { let j = i; while (j < t.length && usado[j] === usado[i]) j++; const s = esc(t.slice(i, j)); out += usado[i] ? '<b class="' + usado[i] + '">' + s + "</b>" : s; i = j; }
  return out;
}

/* 4. Banco oficial */
const app = fs.readFileSync("test-oficial-conocimiento.html", "utf8"), BS = String.fromCharCode(92), banco = [];
for (const m of app.matchAll(/\{"id":"(12-\d+)","pregunta"/g)) { let d = 0, s = false, e = false, j = m.index; for (; j < app.length; j++) { const c = app[j]; if (s) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === "{") d++; else if (c === "}" && !--d) break; } banco.push(JSON.parse(app.slice(m.index, j + 1))); }
const STOP = new Set("para como esta este sobre entre desde hasta cuando donde segun sera seran podra podran todos todas cada otro otra otros otras gobierno ministros".split(" "));
const words = t => [...new Set(String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(w => (w.length >= 4 || /^\d+$/.test(w)) && !STOP.has(w)))];
const cubre = (op, texto) => { const w = words(op); if (!w.length) return 0; const s = new Set(words(texto)); return w.filter(x => s.has(x)).length / w.length; };
const sel = new Map();   // clave de unidad -> {q:Set}
const marca = (k, id) => { if (!sel.has(k)) sel.set(k, { q: new Set() }); if (id) sel.get(k).q.add(id); };
const uk = (a, p, l) => a + "|" + p + "|" + l;
const sinRef = [], dudosas = [];
const esFalsa = q => /incorrect|fals|no es correcta|no es cierta|\bNO\b|excepto/.test(q.pregunta.slice(-220));
for (const q of banco) {
  const lila = ((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "";
  const refs = [];
  for (const x of lila.matchAll(/art[íi]?(?:culo|\.)?\s*(\d+)(?:\.(\d+(?: bis)?))?(?:\.?([a-zñ])\))?/gi)) refs.push([x[1], x[2] || "", x[3] || ""]);
  if (/motivos/i.test(lila)) refs.push(["pre", "", ""]);
  const da = lila.match(/disposici[óo]n adicional (primera|segunda|tercera)/i); if (da) refs.push(["DA" + ORD[da[1].toLowerCase()], "", ""]);
  let puestas = 0; const textos = [];
  for (const [a, p, l] of refs) {
    const art = arts.find(z => z.k === a); if (!art) continue;
    const aps = p ? art.ap.filter(z => z.n === p) : (l ? art.ap.filter(z => z.sub.some(s => s.l === l)) : art.ap);
    for (const ap of aps) {
      let letras = l ? ap.sub.filter(s => s.l === l) : [];
      if (!letras.length && ap.sub.length) {
        const ops = esFalsa(q) || /^(todas|todos|ambas|ningun|las? (respuestas?|opciones) )|^[abc] y [bcd]/i.test(q.opciones[q.correcta]) ? q.opciones : [q.opciones[q.correcta]];
        letras = ap.sub.filter(s => s.l && ops.some(o => cubre(o, s.t) >= 0.6 || cubre(s.t, o) >= 0.7));
        if (!letras.length && !(ap.t && cubre(q.opciones[q.correcta], ap.t) >= 0.7)) letras = ap.sub;
      }
      if (letras.length) { const una = l || letras.length === 1;   // si toca varias letras, la pregunta cuenta en el apartado, no en cada letra
        marca(uk(a, ap.n, ""), una ? null : q.id); letras.forEach(s => { marca(uk(a, ap.n, s.l || "·" + ap.sub.indexOf(s)), una ? q.id : null); textos.push(s.t); }); }
      else marca(uk(a, ap.n, ""), q.id);
      textos.push(ap.t, art.t); puestas++;
    }
  }
  if (!puestas) sinRef.push(q.id + " [" + lila + "]");
  else if (!esFalsa(q) && !/^(todas|todos|ambas|ningun)|^[abc] y [bcd]/i.test(q.opciones[q.correcta]) && cubre(q.opciones[q.correcta], textos.join(" ")) < 0.6) dudosas.push(q.id + " [" + lila.split("de la")[0].trim() + "] " + q.opciones[q.correcta].slice(0, 90));
}
/* marcas y R: meten contenido aunque no haya pregunta */
const marcaUnidad = {};
for (const [k, v] of [...Object.entries(MARCAS), ...Object.entries(R)]) {
  const [a, p, l] = /^(DA\d|pre)$/.test(k) ? [k, "", ""] : (k.match(/^(\d+)\.([a-z])$/) ? [k.split(".")[0], "", k.split(".")[1]] : [k.split(".")[0], k.split(".")[1] || "", k.split(".")[2] || ""]);
  const art = arts.find(z => z.k === a); if (!art) throw new Error("marca sin artículo " + k);
  const aps = p ? art.ap.filter(z => z.n === p) : (l ? art.ap.filter(z => z.sub.some(s => s.l === l)) : art.ap); if (!aps.length) throw new Error("marca sin apartado " + k);
  for (const ap of aps) {
    marca(uk(a, ap.n, ""));
    const subs = l ? ap.sub.filter(s => s.l === l) : (p || !k.includes(".") && k !== "26" ? ap.sub : []);
    if (l && !subs.length) throw new Error("marca sin letra " + k);
    subs.forEach(s => marca(uk(a, ap.n, s.l || "·" + ap.sub.indexOf(s))));
  }
  const donde = l ? uk(a, aps[0].n, l) : p ? uk(a, p, "") : a;
  (marcaUnidad[donde] = marcaUnidad[donde] || []).push(...v.split(" "));
}

/* 5. Página */
const NOMBRE = { S: ["ex", "SELLO EXAMEN"], O: ["ex", "EXOF"], A: ["as", "✱"], E: ["e", "EX"] };
const insig = m => (m || []).map(x => '<span class="' + (NOMBRE[x] ? NOMBRE[x][0] : "r") + '">' + (NOMBRE[x] ? NOMBRE[x][1] : x) + "</span>").join(" ");
const cuenta = ids => ids.filter(i => !MIAS.has(i)).length;
const nivel = (m, n) => (m || []).some(x => x === "S" || x === "O") || n >= 3 ? "rojo" : "ama";
const veces = n => n ? ' <span class="q">×' + n + "</span>" : "";
let h = "", nUnid = 0; const falsas = []; const enlazadas = new Set();
const TIT = [["pre", "Exposición de motivos"], ["1", "Título I · Gobierno: composición, órganos y apoyo"], ["11", "Título II · Estatuto de miembros, Secretarios de Estado y Directores de Gabinete"], ["17", "Títulos III y IV · Funcionamiento, delegación y Gobierno en funciones"], ["22", "Título V · Iniciativa legislativa y potestad reglamentaria"], ["29", "Título VI y disposiciones · Control del Gobierno"]];
for (const art of arts) {
  const ks = [...sel.keys()].filter(k => k.startsWith(art.k + "|")); if (!ks.length) continue;
  const t = TIT.find(x => x[0] === art.k); if (t) h += "<h2>" + t[1] + "</h2>\n";
  const idsArt = new Set(ks.flatMap(k => [...sel.get(k).q]));
  const mArt = marcaUnidad[art.k] || [];
  h += "<h3>" + esc(art.t) + " " + insig(mArt) + (idsArt.size ? ' <span class="q">' + cuenta([...idsArt]) + " preg.</span>" : "") + "</h3>\n<ul>\n";
  for (const ap of art.ap) {
    const g = sel.get(uk(art.k, ap.n, "")); if (!g) continue;
    const mAp = ap.n ? marcaUnidad[uk(art.k, ap.n, "")] : null;
    const subs = ap.sub.map((s, i) => ({ s, k: uk(art.k, ap.n, s.l || "·" + i) })).filter(x => sel.has(x.k));
    const todosIds = [...g.q];
    const nAp = cuenta([...new Set([...todosIds, ...subs.flatMap(x => [...sel.get(x.k).q])])]);
    todosIds.forEach(i => enlazadas.add(i)); nUnid++;
    h += '<li class="' + nivel([...mArt, ...(mAp || [])], nAp) + '" data-q="' + todosIds.join(",") + '">' + (ap.n ? "<strong>" + ap.n + ".</strong> " : "") + pinta(art.k, ap.t) + " " + insig(mAp) + veces(cuenta(todosIds));
    if (subs.length) {
      h += "\n<ul>\n" + subs.map(({ s, k }) => { const ids = [...sel.get(k).q]; ids.forEach(i => enlazadas.add(i)); nUnid++; const ms = marcaUnidad[k]; return '<li class="' + nivel([...mArt, ...(mAp || []), ...(ms || [])], cuenta(ids)) + '" data-q="' + ids.join(",") + '">' + (s.l ? "<strong>" + s.l + ")</strong> " : "") + pinta(art.k, s.t) + " " + insig(ms) + veces(cuenta(ids)) + "</li>"; }).join("\n") + "\n</ul>";
      const om = ap.sub.filter(s => s.l).length - subs.filter(x => x.s.l).length; if (om > 0) h += '<span class="om">(' + om + " letra" + (om > 1 ? "s" : "") + " sin marca ni pregunta)</span>";
    }
    h += "</li>\n";
  }
  h += "</ul>\n";
}
const vistas = new Set();
for (const q of banco) {
  if (!esFalsa(q) || /^(todas|ningun)/i.test(q.opciones[q.correcta])) continue;
  const f = q.opciones[q.correcta].trim(), k = words(f).join(" "); if (vistas.has(k)) continue; vistas.add(k);
  const ref = (((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "").split(/ de la | · /)[0];
  falsas.push("<li><strong>" + esc(ref) + "</strong> · FALSO: <mark>" + esc(f) + "</mark></li>");
}
const pagina = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PILOTO · Esquema clave T12 · marcas + banco oficial</title><style>
body{font:15px/1.45 "Segoe UI",system-ui,sans-serif;color:#111;background:#fff;max-width:900px;margin:0 auto;padding:12px}
h1{font-size:1.25em;margin:0 0 6px}h2{background:#14532d;color:#fff;font-size:1.05em;padding:6px 10px;border-radius:6px;margin:14px 0 6px}
h3{font-size:1em;background:#ecfdf5;border-left:5px solid #16a34a;padding:4px 8px;margin:10px 0 4px;break-after:avoid}
ul{list-style:none;padding:0;margin:0}li{margin:3px 0;padding:1px 0 1px 8px;border-left:5px solid #facc15}li.rojo{border-left-color:#dc2626}li ul{margin:3px 0 0 6px}
strong{font-weight:800}b{font-weight:600;border-radius:3px;padding:0 1px}b.v{background:#bbf7d0}b.n{background:#bfdbfe}b.p{background:#e9d5ff}b.o{background:#fed7aa}b.y{background:#fef08a}mark{background:none;color:#c8102e;font-weight:700}
span.ex,span.as,span.e,span.r,span.q{display:inline-block;font-size:.72em;font-weight:800;border-radius:10px;padding:0 6px;vertical-align:middle}
span.ex{background:#dc2626;color:#fff}span.as{border:1.5px solid #2563eb;color:#2563eb}span.e{border:1.5px solid #db2777;color:#db2777}span.r{background:#334155;color:#fff}span.q{background:#f1f5f9;color:#475569}
.om{font-size:.75em;color:#64748b}.ley{font-size:.85em;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:6px 10px}
button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;margin:10px 6px 0 0;cursor:pointer}#trampas{display:none}
@media (prefers-color-scheme:dark){}@media print{body{font-size:11.5px;max-width:none;padding:0}button,#trampas{display:none!important}h2,h3,b,span,li{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<h1>Tema 12 · ESQUEMA CLAVE (PILOTO) · Ley 50/1997, del Gobierno</h1>
<div class="ley">Entra lo que lleva <b>marca en tu temario</b> o <b>pregunta del banco oficial</b>. Barra <b style="background:#fecaca">roja</b>: sello de examen, EXOF o 3 o más preguntas · barra <b class="y">amarilla</b>: ✱, EX, R o 1-2 preguntas. <span class="q">×2</span> = veces preguntado. Colores del texto = tu subrayado.</div>
<button onclick="window.print()">🖨 Imprimir</button><button onclick="var t=document.getElementById('trampas');t.style.display=t.style.display==='block'?'none':'block'">⚠ Opciones falsas que han preguntado (${falsas.length})</button>
${h}
<div id="trampas"><h2>Opciones falsas de «señale la incorrecta» (banco oficial)</h2><ul>
${falsas.join("\n")}
</ul></div></body></html>
`;
fs.writeFileSync("repaso-t12-piloto.html", pagina);
console.log("artículos " + arts.length + " · líneas " + nUnid + " · preguntas " + banco.length + " · enlazadas " + enlazadas.size + " · falsas " + falsas.length);
console.log("sin referencia:", sinRef.length, sinRef.join(" | "));
console.log("sin enlazar:", banco.filter(q => !enlazadas.has(q.id)).map(q => q.id).join(" "));
console.log("respuesta que no se ve en su texto (revisar): " + dudosas.length + "\n" + dudosas.join("\n"));
const total = arts.reduce((n, a) => n + a.ap.reduce((m, p) => m + 1 + p.sub.length, 0), 0); console.log("unidades de la ley " + total + " · incluidas " + sel.size);
console.log("fuera:", arts.filter(a => ![...sel.keys()].some(k => k.startsWith(a.k + "|"))).map(a => a.k).join(" "), "| colores por artículo:", Object.keys(colores).length);
