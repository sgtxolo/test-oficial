/* Esquema clave v3 · Tema 12 (criterio del 30/11/2026): marcas del temario (sello de examen, EXOF, ✱, EX, R) + banco OFICIAL. Sin preguntas de IA.
   Texto literal de prompts/temario-limpio/tema12/ley50.txt (exposición de motivos: temario.txt), con los colores del subrayado que trae expres/t12.js.
   Salida: repaso-t12-esquema-clave-nuevo.html (botón ⭐; el anterior queda en repaso-t12-anterior.html) y clave-tests/t12-esq.js. Informe de cobertura por consola. Uso: node prompts/herramientas/clave-v3-t12.js */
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

for (const a of arts) for (const p of a.ap) { const n = {}; p.sub.forEach((x, i) => { x.k = x.l ? x.l + "'".repeat(n[x.l] = (n[x.l] === undefined ? 0 : n[x.l] + 1)) : "·" + i; }); }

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
function pinta(k, t, respuestas, roja) {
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
  if (roja) for (const r of respuestas || []) { const x = r.trim().replace(/[.;:]+$/, "").toLowerCase(); if (x.length < 6 || x.length > 110 || x.length > t.length * 0.8) continue; const i = t.toLowerCase().indexOf(x); if (i >= 0) usado.fill("M", i, i + x.length); }
  let out = "", i = 0;
  while (i < t.length) { let j = i; while (j < t.length && usado[j] === usado[i]) j++; const s = esc(t.slice(i, j)); out += usado[i] === "M" ? "<mark>" + s + "</mark>" : usado[i] ? '<b class="' + usado[i] + '">' + s + "</b>" : s; i = j; }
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
      if (letras.length) { if (l && letras.length > 1) { const mx = Math.max(...letras.map(x => cubre(q.opciones[q.correcta], x.t))); if (mx > 0) letras = letras.filter(x => cubre(q.opciones[q.correcta], x.t) === mx); }
        const una = letras.length === 1;   // si toca varias letras, la pregunta cuenta en el apartado, no en cada letra
        marca(uk(a, ap.n, ""), una ? null : q.id); letras.forEach(s => { marca(uk(a, ap.n, s.k), una ? q.id : null); textos.push(s.t); }); }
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
    subs.forEach(s => marca(uk(a, ap.n, s.k)));
  }
  const donde = l ? uk(a, aps[0].n, l) : p ? uk(a, p, "") : a;
  (marcaUnidad[donde] = marcaUnidad[donde] || []).push(...v.split(" "));
}

/* 5. Página: diseño del esquema clave anterior (cuadros, colores, recuadros, audio) con el contenido nuevo */
const viejo = fs.readFileSync("repaso-t12-anterior.html", "utf8");
const CSS_VIEJO = viejo.match(/<style>[\s\S]*?<\/style>/)[0];
const scripts = [...viejo.matchAll(/<script>[\s\S]*?<\/script>/g)].map(m => m[0]);
let AUDIO = scripts.find(s => s.includes("speechSynthesis"));
const COLOR = scripts.find(s => s.includes("COLORES-INICIO"));
if (!AUDIO || !COLOR) throw new Error("no encuentro los scripts del esquema anterior");
const iM = AUDIO.indexOf("// ---- Cuando la app"); if (iM < 0) throw new Error("no está el bloque del marco");
AUDIO = "<script>\n" + AUDIO.slice(iM);
const COLOR2 = COLOR.replace('.cq-quiz', '.cq-quiz,.om,.bt,.qa');
const BARRA = viejo.slice(viejo.indexOf('<div id="aud">'), viejo.indexOf("</div>", viejo.indexOf('<div id="aud">')) + 6);

const NOMBRE = { S: ["ex", "SELLO EXAMEN"], O: ["ex", "EXOF"], A: ["as", "✱"], E: ["e", "EX"] };
const insig = m => (m || []).map(x => '<span class="' + (NOMBRE[x] ? NOMBRE[x][0] : "r") + '">' + (NOMBRE[x] ? NOMBRE[x][1] : x) + "</span>").join(" ");
const cuenta = ids => [...new Set(ids)].filter(i => !MIAS.has(i)).length;
const nivel = (m, n) => (m || []).some(x => x === "S" || x === "O") || n >= 3;
const porId = new Map(banco.map(q => [q.id, q]));
const enlazadas = new Set(); const falsas = []; let nUnid = 0, nCuadros = 0;
/* texto de una unidad: colores del subrayado + letra roja en lo que ha sido respuesta + marcas + veces */
function unidad(art, texto, ids, marcas, nivelRojo) {
  ids.forEach(i => enlazadas.add(i)); nUnid++;
  const n = cuenta(ids);
  let t = pinta(art.k, texto, ids.map(i => porId.get(i)).filter(q => q && !esFalsa(q)).map(q => q.opciones[q.correcta]), nivelRojo || n >= 2);
  return t + (marcas && marcas.length ? " " + insig(marcas) : "") + (n ? ' <span class="q' + (nivel(marcas, n) ? " rj" : "") + '" data-q="' + ids.join(",") + '">×' + n + "</span>" : (ids.length ? '<span data-q="' + ids.join(",") + '"></span>' : ""));
}
const TIT = { pre: "12.1 · LEY 50/1997, DEL GOBIERNO · Exposición de motivos y Gobierno (arts. 1-6)", "7": "12.2 · Órganos de colaboración y apoyo (arts. 7-10)", "11": "12.3 · Estatuto de los miembros del Gobierno, Secretarios de Estado y Directores de Gabinete (arts. 11-16)", "17": "12.4 · Funcionamiento, delegación y Gobierno en funciones (arts. 17-21)", "22": "12.5 · Iniciativa legislativa y potestad reglamentaria (arts. 22-28)", "29": "12.6 · Control del Gobierno y disposiciones adicionales" };
const TABLA_ART = new Set(["12", "15", "16", "18", "25", "29"]);
const SEC = {}; let h = "";
const boton = (clave, ids) => ids.length ? ' <a class="bt" target="_top" href="test-oficial-conocimiento.html#repasar=' + ids.join(",") + '&v=1">🎯 ' + ids.length + '</a> <button class="bt pr" data-k="' + clave + '">❓ P&amp;R ' + ids.length + "</button>" : "";
for (const art of arts) {
  const ks = [...sel.keys()].filter(k => k.startsWith(art.k + "|")); if (!ks.length) continue;
  if (TIT[art.k]) h += "<h2>" + TIT[art.k] + "</h2>\n";
  const idsArt = [...new Set(ks.flatMap(k => [...sel.get(k).q]))]; SEC[art.k] = { t: art.t, ids: idsArt };
  const mArt = marcaUnidad[art.k] || [];
  h += "<h3>" + esc(art.t) + " " + insig(mArt) + boton(art.k, idsArt) + "</h3>\n";
  const aps = art.ap.filter(ap => sel.has(uk(art.k, ap.n, ""))).map(ap => {
    const g = sel.get(uk(art.k, ap.n, ""));
    const subs = ap.sub.filter(s => sel.has(uk(art.k, ap.n, s.k))).map(s => ({ s, ids: [...sel.get(uk(art.k, ap.n, s.k)).q], m: marcaUnidad[uk(art.k, ap.n, s.k)] }));
    const mAp = ap.n ? marcaUnidad[uk(art.k, ap.n, "")] : null;
    const rojo = nivel([...mArt, ...(mAp || [])], cuenta([...g.q, ...subs.flatMap(x => x.ids)]));
    const om = ap.sub.filter(s => s.l).length - subs.filter(x => x.s.l).length;
    const num = ap.n ? "<strong>" + ap.n + ".</strong> " : "";
    return { ap, subs, num, rojo, cab: unidad(art, ap.t, [...g.q], mAp, rojo), om: om > 0 ? ' <span class="om">(' + om + " letra" + (om > 1 ? "s" : "") + " sin marca ni pregunta)</span>" : "" };
  });
  if (TABLA_ART.has(art.k) && aps.length >= 2 && aps.every(x => !x.subs.length)) {
    nCuadros++;
    h += '<table>\n<tr><th style="width:9%">Apdo.</th><th>Regla</th></tr>\n' + aps.map(x => "<tr><td><strong>" + (x.ap.n || "—") + "</strong></td><td>" + x.cab + "</td></tr>").join("\n") + "\n</table>\n"; continue;
  }
  let lista = [];
  const cierra = () => { if (lista.length) { h += "<ul>\n" + lista.join("\n") + "\n</ul>\n"; lista = []; } };
  for (const x of aps) {
    const fila = y => ({ l: y.s.l, t: unidad(art, y.s.t, y.ids, y.m, x.rojo || nivel(y.m, cuenta(y.ids))) });
    if (x.subs.filter(y => y.s.l).length >= 3) {
      cierra(); nCuadros++;
      h += '<table>\n<tr><th colspan="2">' + x.num + x.cab + x.om + "</th></tr>\n" + x.subs.map(fila).map(f => f.l ? '<tr><td style="width:6%"><strong>' + f.l + ")</strong></td><td>" + f.t + "</td></tr>" : '<tr><td colspan="2">' + f.t + "</td></tr>").join("\n") + "\n</table>\n";
    } else lista.push("<li>" + x.num + x.cab + (x.subs.length ? "\n<ul>\n" + x.subs.map(fila).map(f => "<li>" + (f.l ? "<strong>" + f.l + ")</strong> " : "") + f.t + "</li>").join("\n") + "\n</ul>" : "") + x.om + "</li>");
  }
  cierra();
}
/* cuadro final: plazos (repite a propósito; datos literales de la ley) */
const PLAZOS = [["12.2 bis", "Presencia equilibrada en Vicepresidencias y Ministerios", "cada sexo, mínimo el <b class=\"n\">cuarenta por ciento</b>"], ["23", "Entrada en vigor de normas con nuevas obligaciones", "<b class=\"n\">2 de enero</b> o <b class=\"n\">1 de julio</b>"], ["25.4", "Aprobación del Plan Anual Normativo", "<b class=\"n\">antes del 30 de abril</b>"], ["26.2", "Consulta pública", "nunca inferior a <mark>quince días naturales</mark>"], ["26.5", "Informes preceptivos", "<mark>diez días</mark>; <mark>un mes</mark> si se piden a otra Administración u organismo de especial independencia"], ["26.5", "Informes urgentes", "no superior a la <b class=\"n\">mitad</b>"], ["26.5", "Aprobación previa de Hacienda (se entiende concedida)", "<b class=\"n\">15 días</b>"], ["26.6", "Audiencia e información públicas", "<mark>15 días hábiles</mark>; reducible a <mark>siete días hábiles</mark>"], ["27.2", "Tramitación urgente", "plazos a la <b class=\"n\">mitad</b>; audiencia o información pública, <b class=\"n\">siete días</b>"], ["28.1", "Informe anual de evaluación", "<b class=\"n\">antes del 30 de abril</b> de cada año"]];
nCuadros++;
h += '<h2>COMPARATIVAS · plazos y cifras del tema</h2>\n<table>\n<tr><th style="width:10%">Art.</th><th style="width:45%">Qué</th><th>Plazo o cifra</th></tr>\n' + PLAZOS.map(p => "<tr><td><strong>" + p[0] + "</strong></td><td>" + p[1] + "</td><td>" + p[2] + "</td></tr>").join("\n") + "\n</table>\n";
const vistas = new Set();
for (const q of banco) {
  if (!esFalsa(q) || /^(todas|ningun)/i.test(q.opciones[q.correcta])) continue;
  const f = q.opciones[q.correcta].trim(), k = words(f).join(" "); if (vistas.has(k)) continue; vistas.add(k);
  falsas.push([(((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "").split(/ de la | · /)[0], f]);
}
/* respuestas autosuficientes (en el coche no se ven las opciones): «A y B» → sus textos */
const QA = {}; banco.forEach(q => {
  let ok = q.opciones[q.correcta].trim(), extra = "";
  if (/^(las? )?((respuestas?|opciones?) )?[abcd][)]?( ?(,| y| e) ?[abcd][)]?)+(?![a-záéíóú])/i.test(ok)) { const l = [...ok.split(/ son | es /i)[0].matchAll(/(?<![a-záéíóú])([abcd])(?![a-záéíóú])/gi)].map(x => "abcd".indexOf(x[1].toLowerCase())).filter(k => k !== q.correcta && q.opciones[k]); if (l.length > 1) ok = (/incorrect|fals/i.test(ok) ? "Eran incorrectas: " : "Eran correctas: ") + l.map(k => q.opciones[k].trim()).join(" Y también: "); }
  else if (/^(todas|todos|ambas|ambos)[^.]*(incorrect|fals)|^ningun/i.test(ok)) ok += " Las descartadas eran: " + q.opciones.filter((o, i) => i !== q.correcta).join(" · ");
  else if (/^(todas|todos|ambas|ambos)/i.test(ok)) extra = q.opciones.filter((o, i) => i !== q.correcta).join(" · ");
  QA[q.id] = [q.pregunta.replace(/^(Ley (50.1997[^.]*|del Gobierno)[.] *)+/i, "").trim(),ok, esFalsa(q) && !/^(todas|ningun|ambas|las |[abcd] y )/i.test(q.opciones[q.correcta].trim()) ? 1 : 0, extra]; });
const todos = banco.map(q => q.id);
const EXTRA = `<style>
.e,.r,.q{display:inline-block;font-size:9.5px;font-weight:800;border-radius:99px;padding:0 5px;vertical-align:1px}
.e{border:1.5px solid #db2777;color:#db2777}.r{background:#334155;color:#fff}.q{background:#eef2f6;color:#475569}.q.rj{background:#c8102e;color:#fff}.om{font-size:10px;color:#777}
.ex{background:#fff}
.bt{display:inline-block;font:700 10.5px system-ui;border:1.5px solid #1d4ed8;color:#1d4ed8;background:#fff;border-radius:99px;padding:0 7px;margin-left:5px;text-decoration:none;cursor:pointer}.bt.pr{border-color:#7e22ce;color:#7e22ce}
.qa{border:1.5px solid #7e22ce;border-radius:8px;background:#faf5ff;padding:4px 10px;margin:3px 0;font-size:11.8px}.qa p{margin:3px 0}.qa .a{font-weight:800;color:#1d3fa8}
.top{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.top .bt{font-size:13px;padding:4px 12px;margin:0}
th b,th strong{font-weight:700}
@media (max-width:700px){body{font-size:15px;line-height:1.45;-webkit-text-size-adjust:100%;text-size-adjust:100%}table{font-size:13.5px}h3{font-size:14.5px}.bt{font-size:12px}}
@media print{.bt,.qa,.top{display:none!important}}
</style>`;
const JS = `<script>
(function(){
 var QA=${JSON.stringify(QA).replace(/</g, "\\u003c")},SEC=${JSON.stringify(SEC).replace(/</g, "\\u003c")},F=${JSON.stringify(falsas).replace(/</g, "\\u003c")};
 window.CLAVE_VOZ_QA={QA:QA,SEC:SEC};
 function e(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
 function una(id){var q=QA[id];return '<p>'+e(q[0])+' <span class="a">→ '+(q[2]?'FALSO: ':'')+e(q[1])+(q[3]?' ('+e(q[3])+')':'')+'</span></p>';}
 function caja(tras,html){var s=tras.nextElementSibling;if(s&&s.className==='qa'){s.remove();}else{var d=document.createElement('div');d.className='qa';d.innerHTML=html;tras.after(d);}if(window.__reset)window.__reset();}
 document.addEventListener('click',function(ev){
  var b=ev.target.closest('button.bt');if(!b)return;ev.stopPropagation();
  if(b.dataset.k){caja(b.closest('h3'),SEC[b.dataset.k].ids.map(una).join(''));return;}
  if(b.id==='btnQ'){var h='';for(var k in SEC)if(SEC[k].ids.length)h+='<p><strong>'+e(SEC[k].t)+'</strong></p>'+SEC[k].ids.map(una).join('');caja(b.parentNode,h);}
  if(b.id==='btnT'){caja(b.parentNode,F.map(function(f){return '<p><strong>'+e(f[0])+'</strong> · FALSO: <span class="a">'+e(f[1])+'</span></p>';}).join(''));}
  if(b.id==='btnP')window.print();
 },true);
 /* #q=ID (botón ⭐ de la app): va a la línea de esa pregunta */
 function ir(){var m=/[#&]q=([0-9a-z-]+)/.exec(location.hash);if(!m)return;
  var s=Array.prototype.find.call(document.querySelectorAll('[data-q]'),function(x){return x.dataset.q.split(',').indexOf(m[1])>=0;});if(!s)return;
  var el=s.closest('li,tr,h3')||s;document.querySelectorAll('.leyendo').forEach(function(x){x.classList.remove('leyendo')});el.classList.add('leyendo');
  if(window.parent!==window)parent.postMessage({claveScroll:el.getBoundingClientRect().top+window.pageYOffset},'*');else el.scrollIntoView({block:'center'});}
 window.addEventListener('load',function(){setTimeout(ir,700);});window.addEventListener('hashchange',ir);
})();
</script>`;
const pagina = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema 12 · Esquema clave</title>
${CSS_VIEJO}${EXTRA}</head><body>
<h1>Tema 12 · ESQUEMA CLAVE — Gobierno (Ley 50/1997, de 27 de noviembre, del Gobierno)</h1>
<div class="leyenda">Entra lo que lleva <b>marca en tu temario</b> o <b>pregunta del banco oficial</b>. Letra negra con fondo = tu subrayado · <mark>letra roja</mark> lo que ha sido respuesta · <span class="am">recuadro rojo</span> límites y negaciones · <span class="ex">SELLO EXAMEN</span> <span class="ex">EXOF</span> <span class="as">✱</span> <span class="e">EX</span> <span class="r">R1</span> tus marcas · <span class="q rj">×4</span> veces preguntado (rojo: 3 o más, sello o EXOF)</div>
<div class="top"><a class="bt" target="_top" href="test-oficial-conocimiento.html#repasar=${todos.join(",")}&v=1">🧠 Test del esquema (${todos.length})</a><button class="bt pr" id="btnQ">❓ Preguntas y respuestas (${todos.length})</button><button class="bt" id="btnT">⚠ Opciones falsas (${falsas.length})</button><button class="bt" id="btnP">🖨 Imprimir</button></div>
${h}
${BARRA}
${AUDIO}
${JS}
${COLOR2}
<script src="clave-voz.js?v=936"></script>
</body></html>
`;
fs.writeFileSync("repaso-t12-esquema-clave-nuevo.html", pagina);
/* el botón ⭐ «Ver en el esquema clave» de la app solo sale en las preguntas que están aquí (las del banco oficial) */
fs.writeFileSync("clave-tests/t12-esq.js", "/* generado por prompts/herramientas/clave-v3-t12.js; no editar a mano */\n(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[12]=" + JSON.stringify([...enlazadas]) + ";\n");
console.log("artículos " + arts.length + " · líneas " + nUnid + " · cuadros " + nCuadros + " · preguntas " + banco.length + " · enlazadas " + enlazadas.size + " · falsas " + falsas.length);
console.log("sin referencia:", sinRef.length, "| sin enlazar:", banco.filter(q => !enlazadas.has(q.id)).map(q => q.id).join(" "), "| dudosas:", dudosas.length);
