/* T2 (11/12/2026): esquema clave construido DIRECTAMENTE del esquema original del tema (tmp-t4/esq1.html = cargarEsquemas()[1]),
   donde cada <p> es un párrafo literal del temario con su subrayado (m-*) y su marca (data-ex = EXOF, EX, * = ✱).
   Por cada artículo con párrafos marcados se escribe un apartado con:
   - el párrafo marcado ENTERO y su cabeza (el «2.» o «Art. 5. 1.» del que sale), en el orden del artículo;
   - si la marcada es una letra a), b)…: la frase que la introduce y toda la lista;
   - colores unificados en todo el tema (colores-t4.js) y los chips ×N del banco que ya tenía la fila vieja.
   Entrada: tmp-t4/esq1.html + tmp-t4/prueba-sin-filtrar.html (esqueleto con cabeceras 🎯/⚡ y chips). Salida: repaso-t4-prueba-colores.html
   node prompts/herramientas/clave-v5/t2-gen.js */
const fs = require("fs");
process.env.TEMA = "4";
const unifica = require("./colores-t4.js");
const { conv, norm } = require("./literal-t4.js");
const ESQ = fs.readFileSync("tmp-t4/esq1.html", "utf8"), OLD = fs.readFileSync("tmp-t4/prueba-sin-filtrar.html", "utf8");
const plain = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const letras = s => plain(s).toLowerCase().replace(/\(…\)/g, "").replace(/[^a-záéíóúñü]/g, "");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* 1. artículos del esquema original, con su norma y sus párrafos */
const ARTS = []; let normaActual = null;
for (const blk of ESQ.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) {
  if (blk.startsWith('<div class="bloque-titulo">')) { const t = plain(blk.slice(0, blk.indexOf("</div>"))); const m = t.match(/^4\.(\d)\s+—/); if (m) normaActual = +m[1]; continue; }
  const head0 = ((blk.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || ""); const head = plain(head0).replace(/\s*·\s*(?:R\d+\s*)+$/, "");
  const txt = (blk.match(/<div class="txt">([\s\S]*?)<\/div>\s*(?:<div class="sello-examen">[\s\S]*?<\/div>\s*)?<\/div>\s*<\/div>/) || [])[1]; if (!head || !txt) continue;
  const ps = [...txt.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map(m => ({ ex: ((m[1].match(/data-ex="([^"]*)"/) || [])[1] || "").split(",").filter(Boolean), raw: m[2] }));
  ARTS.push({ norma: normaActual, head, ps });
}

/* 2. colores: se convierte cada párrafo y se unifican los colores de todo el tema */
const todos = []; for (const a of ARTS) for (const p of a.ps) { p.i = todos.length; if ((p.raw.match(/Informar, con las excepciones/g) || []).length > 1) p.raw = p.raw.replace(/j\)(?:\s|<[^>]*>)*Informar, con las excepciones[\s\S]*?\(…\);\s*\(…\)\s*(?=(?:<[^>]*>)*c\))/, ""); todos.push(conv(p.raw.replace(/<span class="tag-nuevo">[\s\S]*?<\/span>\s*/g, ""))); }
const colo = unifica({ t: todos }).t;
/* quita los n primeros caracteres de TEXTO (etiqueta «Art. 4.» o «1.») conservando las etiquetas */
function quitaInicio(html, n) {
  let out = "", quedan = n;
  for (const tok of html.match(/<[^>]+>|[^<]+/g) || []) {
    if (tok[0] === "<" || quedan <= 0) { out += tok; continue; }
    const dec = tok.replace(/&amp;/g, "&"); if (dec.length <= quedan) { quedan -= dec.length; continue; }
    out += tok.slice(quedan); quedan = 0;
  }
  return out.replace(/<b(?: class="[a-z]+")?><\/b>/g, "").replace(/^(?:\s|<b(?: class="[a-z]+")?>\s*<\/b>)+/, "");
}

/* artículos que cita el título de un apartado «Artículos 26 a 28 — …», «GEFC arts. 28.3, 70.4 y 89 — …» */
function headArts(head) {
  if (!/^(?:Art[ií]culos|\S+\s+arts\.)\s/.test(head)) return null;
  let h = head.split(" — ")[0].replace(/^(?:Art[ií]culos|\S+\s+arts\.)\s+/, ""); const out = new Set();
  h = h.replace(/(\d+)\s+a\s+(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b; i++) out.add(String(i)); return " "; });
  for (const m of h.matchAll(/(\d+)(?:\.\d+)?(?:\s+(bis|ter|quater|quinquies))?/g)) out.add(m[1] + (m[2] ? " " + m[2] : ""));
  return out;
}
function parsea(p, A) {
  const t = plain(colo[p.i]); let rest = t, art = null, num = null, let_ = null, rom = null, pre = 0;
  const HA = A && headArts(A.head); let mt = HA ? rest.match(/^(\d{1,3}(?:\s(?:bis|ter|quater|quinquies))?)(?:\.(\d{1,2}))?\.\s+/) : null; if (mt && !HA.has(mt[1])) mt = null;
  let m = mt ? null : rest.match(/^Art\.\s*(\d+(?:\s?(?:bis|ter|quater|quinquies))?)\.\s*/); if (mt) { art = mt[1]; num = mt[2] || null; pre += mt[0].length; rest = rest.slice(mt[0].length); } else if (m) { art = m[1].replace(/\s+/g, " "); pre += m[0].length; rest = rest.slice(m[0].length); }
  else { m = rest.match(/^(DA\s*\d+\.ª)\s*/); if (m) { art = m[1]; pre += m[0].length; rest = rest.slice(m[0].length); } }
  m = mt ? null : rest.match(/^(\d+)\.\s+/); if (m) { num = m[1]; pre += m[0].length; rest = rest.slice(m[0].length); }
  else if (!art) { m = rest.match(/^([a-z])\)\s+/); if (m) { let_ = m[1]; pre += m[0].length; } else { m = rest.match(/^([ivxl]+)\)\s+/); if (m) { rom = m[1]; pre += m[0].length; } } }
  const da = !art && /^(?:DA|Disposición)/.test(t);
  p.art = art; p.num = num; p.let = let_; p.rom = rom; p.pre = pre; p.tipo = let_ ? "let" : rom ? "rom" : (art || num) ? "head" : "plain"; p.da = da;
  p.cuerpo = pre ? quitaInicio(colo[p.i], pre) : colo[p.i]; p.k = letras(colo[p.i]);
  /* definiciones que el esquema original arrancaba en «a)» sin su frase introductoria (literal del temario: «Para los fines de…:») */
  if (/^a\)\s+Por «(?:grupo delictivo organizado|trata de personas|tráfico ilícito de migrantes|arma de fuego)»/.test(plain(p.cuerpo))) p.cuerpo = (/grupo delictivo/.test(plain(p.cuerpo)) ? "Para los fines de la presente Convención: " : "Para los fines del presente Protocolo: ") + p.cuerpo;
}
for (const a of ARTS) for (const p of a.ps) parsea(p, a);

/* 3. chips ×N que ya tenían las filas viejas (por apartado) */
const partesOld = OLD.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/);
const keyOld = h => letras(h.replace(/<span class="(?:q|as|e|ex|om)[^"]*"[^>]*>[\s\S]*?<\/span>/g, "")).replace(/^(?:art\w*\d*|\d+|[a-z])/, "").slice(0, 45);
const h3Old = new Map(), chipsPorTitulo = new Map();
for (const p of partesOld) if (p.startsWith("<h3>")) {
  const tit = (p.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1]; const k = norm(tit);
  if (!h3Old.has(k)) h3Old.set(k, p.slice(0, p.indexOf("</h3>") + 5));
  const arr = chipsPorTitulo.get(k) || []; for (const li of p.matchAll(/<li>([\s\S]*?)<\/li>/g)) { const q = li[1].match(/<span class="q" data-q="([^"]*)"/); if (q) arr.push({ k: keyOld(li[1]), ids: q[1].split(",") }); } chipsPorTitulo.set(k, arr);
}

/* 3b. marcas que la fila vieja del esquema llevaba y el párrafo del esquema original no (✱, EX, EXOF): se suman al párrafo que la contiene */
let sumadas = 0;
for (const p of partesOld) if (p.startsWith("<h3>")) {
  const k = norm((p.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1]); const a = ARTS.find(x => norm(x.head) === k); if (!a) continue;
  for (const li of p.matchAll(/<li>([\s\S]*?)<\/li>/g)) { const ms = [...li[1].matchAll(/<span class="(as|e|ex)"[^>]*>([^<]*)<\/span>/g)].map(m => m[1] === "as" ? "*" : m[2].trim()); if (!ms.length) continue;
    const kk = keyOld(li[1]); if (kk.length < 12) continue; const par = a.ps.find(q => q.k && q.k.includes(kk)); if (!par) continue;
    for (const m of ms) if (!par.ex.includes(m)) { par.ex.push(m); sumadas++; } } }
console.log("marcas sumadas de filas viejas:", sumadas);
/* 3c. RESUMEN del compañero (A1 bis): cada línea se busca por apartado y contexto (palabras clave) entre los párrafos literales de su norma; el párrafo se marca p.res */
const DOCX = process.env.RESUMEN || "C:/Users/ruben/Desktop/OFICIAL 2026-27/resumenes oficial TENIENTE DE LA FUENTE/TEMA 4.docx";
const STOPR = new Set("para,como,esta,este,será,serán,podrá,podrán,deberá,sobre,entre,desde,hasta,ante,cuando,donde,cada,todo,toda,todos,todas,pero,tendrá,tendrán,siendo,haber,hacer,solo,sino,estos,estas,otros,otras,persona,personas,derecho,derechos,mínimo,máximo".split(","));
const tokR = x => [...new Set(plain(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !STOPR.has(w)).map(w => w.replace(/(?:es|s)$/, "")))];
const RESUMEN = { lineas: 0, tramite: 0, ya: 0, nuevas: 0, sin: [] };
if (process.env.CON_RESUMEN) {   /* versión anterior (bloque con texto del temario): RECHAZADA el 12/12; el resumen va con t2-resumen.js */
  const dir = process.env.TEMP + "/r2x"; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(DOCX, dir + "/r.zip");
  require("child_process").execSync('powershell -NoProfile -Command "Expand-Archive -Path \'' + dir + "/r.zip\' -DestinationPath \'" + dir + '/x\' -Force"');
  const xml = fs.readFileSync(dir + "/x/word/document.xml", "utf8");
  const raw = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(p => [...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m => m[1]).join("").replace(/\s+/g, " ").trim()).filter(Boolean);
  const TRAMITE = /^(HECHO EN|ENTRADA EN VIGOR|ENTRO EN VIGOR|ENTRÓ EN VIGOR|RATIFICACIONES? EN PODER|FIRMA Y RATIFICACION|El DEPOSITARIO|DEPOSITARIO)/i;
  let norma = 1, cab = "";
  for (const l0 of raw) {
    const mh = l0.match(/^4\.(\d)\s+[A-ZÁÉÍÓÚ]/); if (mh) { norma = +mh[1]; cab = ""; continue; }
    if (/^COMUN DE LA CONVENCION/i.test(l0)) { norma = 4; cab = "convención protocolos "; continue; }
    if (/^TEMA 2/i.test(l0)) continue;
    const esB = /^-\s/.test(l0); const l = l0.replace(/^-\s*/, ""); if (esB) cab = l.replace(/:\s*$/, "") + " ";
    if (l.length < 12 && !esB) continue; RESUMEN.lineas++;
    if (TRAMITE.test(l)) { RESUMEN.tramite++; continue; }
    const set = new Set(tokR((esB ? "" : cab) + l)); if (set.size < 3) continue;
    const pool = ARTS.filter(a => a.norma === norma || (norma === 4 && /^Convención de las Naciones Unidas/.test(a.head) === false && false));
    let b = 0, bp = null; const cand = norma === 4 && cab.startsWith("convención") ? ARTS.filter(a => a.norma >= 4) : pool;
    for (const a of cand) for (const p of a.ps) { if (!p.tk) p.tk = new Set(tokR(p.cuerpo)); let c = 0; for (const w of set) if (p.tk.has(w)) c++; const r = c / set.size - 0.0005 * Math.max(0, p.tk.size - 40) / 10; if (r > b) { b = r; bp = p; } }
    if (process.env.LOGRES && bp) console.log((b>=0.62?"OK ":"NO ")+b.toFixed(2)+" | "+l.slice(0,70)+" => "+plain(bp.cuerpo).slice(0,60));
    if (bp && b >= 0.62) { if (bp.ex.length) { if (!bp.res) RESUMEN.ya++; } else if (!bp.res) RESUMEN.nuevas++; bp.res = true; bp.resN = (bp.resN || 0) + 1; } else RESUMEN.sin.push(Math.round(b * 100) + "% " + (esB ? "" : cab.slice(0, 30) + "/ ") + l.slice(0, 110));
  }
  console.log("resumen: líneas", RESUMEN.lineas, "| trámite omitido", RESUMEN.tramite, "| ya con marca tuya", RESUMEN.ya, "| párrafos añadidos", RESUMEN.nuevas, "| sin párrafo", RESUMEN.sin.length);
  fs.writeFileSync("tmp-t4/resumen-sin-parrafo.txt", RESUMEN.sin.join("\n"));
}

/* 3d. Líneas del resumen cuyo apartado NO está en el esquema original (esq1): se sacan LITERALES de prompts/temario-limpio/tema4/temario.txt y entran como filas «📋 resumen» */
const TEM = fs.readFileSync("prompts/temario-limpio/tema4/temario.txt", "utf8").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[\u2000-\u200a\u00a0]/g, " ").split("\n");
const BASURA = /^(Todos los derechos reservados|TOMO 1|T2 TERRORISMO|TEMARIO DE ASCENSO|A OFICIAL|\d{6}$|\s*$)/;
function sacar(re, min, hasta, desde) {
  let i = TEM.findIndex((l, k) => k >= min && re.test(l)); if (i < 0) { console.log("EXTRA NO ENCONTRADO:", String(re)); return ""; }
  const ls = []; for (let k = i; k < Math.min(TEM.length, i + 16); k++) { const l = TEM[k]; if (BASURA.test(l)) continue; if (k > i && /^(\s*\d{1,2}\.\s+\S|R\d+\s+\d+\.|ARTÍCULO|DISPOSICIÓN|\s*[a-z]\)\s{2})/.test(l) && !hasta) break; ls.push(l); }
  let t = ls.join("\n").replace(/-\n/g, "").replace(/\n+/g, " ").replace(/\s+/g, " ");
  t = t.replace(/\bR\d{1,2}\s+/g, "").replace(/(^|[\s.;:(«])([BCDFGHJKLMNPQRSTVWXZ]) (?=[a-záéíóúñ])/g, "$1$2").replace(/\b(E) (n|l|s)\b/g, "$1$2").replace(/\b(U) (n|na)\b/g, "$1$2");
  if (desde) { const m = t.match(desde); if (m) t = t.slice(m.index + m[0].length); }
  if (hasta) { const m = t.match(hasta); if (m) t = t.slice(0, m.index + (m[2] ? m[0].length : 0)); }
  return t.replace(/[«»]/g, "").trim();
}
const EXTRAS = [
  { n: 1, sect: /^Disposición adicional primera/, antes: true, lab: "1.", re: /^\s*«\s*1\. Esta ley regula/, min: 290, desde: /^«?1\.\s*/ },
  { n: 1, sect: /^Disposición adicional primera/, antes: true, lab: "4.", re: /^\s*4\. Estarán sujetas al cumplimiento/, min: 290, desde: /^\s*4\.\s*/, hasta: /\sb\)\s+Movimientos/ },
  { n: 2, sect: /^Artículo 20 —/, lab: "5.", re: /^\s*5\. L as reservas formuladas serán válidas/, min: 700, desde: /^\s*5\.\s*/ },
  { n: 3, sect: /^Artículos 45 y 46/, art: "45", tras: /^1\. La Comisión/, lab: "3.", re: /^\s*3\. E l Servicio Ejecutivo de la Comisión es un órgano dependiente/, min: 1700, desde: /^\s*3\.\s*/ },
  { n: 3, sect: /^Artículos 60 y 61/, art: "61", lab: "1.", re: /^ARTÍCULO 61\. PROCEDIMIENTO SANCIONADOR/, min: 2100, desde: /\s1\.\s+/ },
  { n: 3, sect: /^Artículos 60 y 61/, art: "61", lab: "3.", re: /^\s*3\. Será competente para imponer las sanciones por infracciones muy graves/, min: 2100, desde: /^\s*3\.\s*/ },
  { n: 3, sect: /^Artículos 60 y 61/, art: "61", lab: "4.", re: /^\s*4\. E n los procedimientos sancionadores instruidos/, min: 2100, desde: /^\s*4\.\s*/ },
  { n: 3, sect: /^Artículos 60 y 61/, art: "61", lab: "5.", re: /^R22\s+5\. L a ejecución de las resoluciones/, min: 2100, desde: /^\s*5\.\s*/ },
  { n: 3, sect: /^Disposición adicional — Registro/, lab: "1.", re: /^\s*1\. Mediante real decreto se creará en el Ministerio de Justicia/, min: 2300, desde: /^\s*1\.\s*/ },
  { n: 3, sect: /^Disposición adicional — Registro/, lab: "3.", re: /^\s*3\. La información se conservará y actualizará durante la vida/, min: 2300, desde: /^\s*3\.\s*/ },
  { n: 4, sect: /^Artículos 29 y 32/, art: "32", lab: "1.", re: /^ARTÍCULO 32\. CONFERENCIA DE LAS PARTES/, min: 3000, desde: /\s1\.\s+/ },
  { n: 4, sect: /^Artículos 36, 38, 39, 40 y 41/, art: "40", lab: "1.", re: /^ARTÍCULO 40\. DENUNCIA/, min: 3000, desde: /\s1\.\s+/, hasta: /\s2\.\s+Las organizaciones/ },
  { n: 7, sect: /^Artículos 7, 8 y 9/, art: "9", antes: /^\(…\) a\) todas las piezas/, intro: true, lab: "", re: /^Todo Estado Parte que, de conformidad con su derecho interno, no reconozca/, min: 3800, hasta: /(principios generales de desactivación:)/ },
  { n: 7, sect: /^Artículos 7, 8 y 9/, art: "9", tras: /^\(…\) a\) todas las piezas/, lab: "b)", re: /^b\)\s+S e adoptarán disposiciones para que una autoridad competente/, min: 3800, desde: /^b\)\s*/ },
  { n: 7, sect: /^Artículos 7, 8 y 9/, art: "9", tras: /^Se adoptarán disposiciones para que una autoridad/, lab: "c)", re: /^c\)\s+La verificación por una autoridad competente/, min: 3800, desde: /^c\)\s*/ },
  { n: 7, sect: /^Artículos 12, 13 y 15/, art: "13", lab: "1.", re: /^ARTÍCULO 13\. COOPERACIÓN/, min: 3900, desde: /\s1\.\s+/ },
  { n: 6, nueva: "Artículo 15 — Otras medidas de prevención", clave: 15, art: "15", lab: "3.", re: /^\s*3\. Cada Estado Parte promoverá o reforzará, según proceda, los programas y la cooperación/, min: 3600, desde: /^\s*3\.\s*/ },
  { n: 6, nueva: "Artículo 17 — Acuerdos y arreglos", clave: 17, art: "17", lab: "", intro: true, re: /^Los Estados Parte considerarán la posibilidad de celebrar acuerdos bilaterales o regionales/, min: 3600, hasta: /(con miras a:)/ },
  { n: 6, nueva: "Artículo 17 — Acuerdos y arreglos", clave: 17, art: "17", lab: "a)", re: /^a\)\s+Adoptar las medidas más apropiadas y eficaces para prevenir y combatir las conductas/, min: 3700, desde: /^a\)\s*/ },
  { n: 6, nueva: "Artículo 17 — Acuerdos y arreglos", clave: 17, art: "17", lab: "b)", re: /^b\)\s+Contribuir conjuntamente a reforzar las disposiciones/, min: 3700, desde: /^b\)\s*/ }
];
if (!process.env.CON_RESUMEN) EXTRAS.length = 0;
for (const x of EXTRAS) { x.html = esc(sacar(x.re, x.min, x.hasta, x.desde)); } for (let i = EXTRAS.length - 1; i >= 0; i--) if (!EXTRAS[i].html) EXTRAS.splice(i, 1);
/* 4. apartados */
const badge = ex => ex.map(x => x === "*" ? ' <span class="as">✱</span>' : ' <span class="e">' + x + "</span>").join("");
let totalChars = 0, nSec = 0, nFilas = 0, sinChip = 0, chipsUsados = new Set();
const SECS = [];
function build(a, conRes) {
  const ps = a.ps; const SP = p => p.ex.length > 0 || (conRes && p.res); if (!ps.some(SP)) return null;
  /* cabeza de cada párrafo (el último con «Art.» o número) */
  let cabeza = -1; ps.forEach((p, i) => { if (p.tipo === "head") cabeza = i; p.cab = cabeza; });
  let artAct = ((a.head.match(/^Art[ií]culos?\s+(\d+(?:\s(?:bis|ter))?)/) || [])[1]) || null; ps.forEach(p => { if (p.art) artAct = p.art; p.artf = artAct; });
  const sel = new Set();
  ps.forEach((p, i) => { if (!SP(p)) return; sel.add(i);
    if (p.tipo === "plain" && p.cab >= 0 && !p.da) sel.add(p.cab);
    if (p.tipo === "let" || p.tipo === "rom") { let a0 = i, b0 = i; while (a0 - 1 >= 0 && (ps[a0 - 1].tipo === "let" || ps[a0 - 1].tipo === "rom")) a0--; while (b0 + 1 < ps.length && (ps[b0 + 1].tipo === "let" || ps[b0 + 1].tipo === "rom")) b0++; for (let q = a0; q <= b0; q++) sel.add(q); if (a0 - 1 >= 0) sel.add(a0 - 1); else if (p.cab >= 0) sel.add(p.cab); } });
  const orden = [...sel].sort((x, y) => x - y);
  const chips = chipsPorTitulo.get(norm(a.head)) || [];
  const filas = []; let fila = null;
  for (const i of orden) { const p = ps[i];
    const ids = new Set(); if (p.ex.length || true) for (const c of chips) if (c.k.length >= 12 && p.k.includes(c.k)) c.ids.forEach(x => ids.add(x));
    ids.forEach(x => chipsUsados.add(x));
    const ins = (p.ex.length ? badge(p.ex) : "") + (ids.size && SP(p) ? ' <span class="q" data-q="' + [...ids].join(",") + '">×' + ids.size + "</span>" : "");
    const sigueLetra = i + 1 < ps.length && (ps[i + 1].tipo === "let") && sel.has(i + 1) && p.tipo !== "let";
    if (p.tipo === "let" || p.tipo === "rom") { filas.push({ art: p.artf, lab: (p.let || p.rom) + ")", html: p.cuerpo + ins, intro: false, ex: p.ex.length, hasRes: !!p.res }); fila = null; }
    else if (p.tipo === "plain" && fila && fila.cab === p.cab) { fila.html += " " + p.cuerpo + ins; fila.ex += p.ex.length; if (p.res) fila.hasRes = true; }
    else { fila = { art: p.artf, lab: p.num ? p.num + "." : "", html: p.cuerpo + ins, intro: sigueLetra && !p.ex.length, ex: p.ex.length, cab: p.cab, hasRes: !!p.res }; if (p.tipo === "plain") fila.lab = ""; filas.push(fila); if (p.tipo !== "head" && p.tipo !== "plain") fila = null; }
    if (ids.size === 0 && p.ex.length && !conRes) sinChip++;
  }
  filas.forEach(f => { f.resAny = !!f.hasRes; f.res = f.ex === 0 && !!f.hasRes; });
  return { a, filas };
}
for (const a of ARTS) { const r = build(a, false); if (r) SECS.push(r); }

/* 5. salida: esqueleto del archivo viejo + apartados nuevos */
const unArt = t => /^Art[ií]culo\s+\d+\w*(?:\s+(?:bis|ter))?\s+—/.test(t);
function seccion(s) {
  const { a, filas } = s; const k = norm(a.head); const h3 = h3Old.get(k);
  let cab = h3 ? h3.replace(/\s*·\s*(?:R\d+\s*)+/g, " ").replace(/\s+(<a class="bt"|<button|<\/h3>)/g, " $1") : "<h3>" + esc(a.head) + "</h3>";
  if (h3) cab = cab.replace(/\s{2,}/g, " ");
  let o = cab + "\n", art = Symbol("x"), ul = [];
  const flush = () => { if (ul.length) { o += '<ul class="cl">\n' + ul.join("\n") + "\n</ul>\n"; ul = []; } };
  for (const f of filas) {
    if (!unArt(a.head) && f.art && f.art !== art) { flush(); o += '<div class="artl">' + (/^DA/.test(f.art) ? "" : "Art. ") + f.art + "</div>\n"; art = f.art; }
    ul.push("<li" + (f.intro ? ' class="intro"' : "") + ">" + (f.lab ? '<b class="mk">' + f.lab + "</b> " : "") + f.html + (f.res ? ' <span class="rsm">📋 resumen</span>' : "") + "</li>"); nFilas++; totalChars += f.res ? 0 : plain(f.html).length;
  }
  flush(); nSec++; return o;
}
/* tope de páginas: si el texto pasa del límite (LIMITE caracteres de filas; ≈3.000 por página, calibrado con el T1: 42.240 car ≈ 14 págs) se quitan los apartados de menos puntos (EXOF/EX = 3, ✱ = 2, cada pregunta del banco = 0,5) */
const LIMITE = +(process.env.LIMITE || 60000); const QUITADOS = [];
for (const S of SECS) { S.chars = S.filas.reduce((n, f) => n + plain(f.html).length, 0); S.pts = 0; for (const p of S.a.ps) for (const x of p.ex) S.pts += x === "*" ? 2 : 3; S.pts += 0.5 * new Set(S.filas.flatMap(f => [...f.html.matchAll(/data-q="([^"]*)"/g)].flatMap(m => m[1].split(",")))).size; }
let tot = SECS.reduce((n, S) => n + S.chars, 0);
while (tot > LIMITE) { const S = SECS.filter(x => !x.fuera).sort((a, b) => a.pts - b.pts || b.chars - a.chars)[0]; S.fuera = true; tot -= S.chars; QUITADOS.push(S.a.head + " (" + S.chars + " car, " + S.pts + " pts)"); }
const cortado = new Set(SECS.filter(x => x.fuera).map(x => x.a));
const SECS_OK = []; let resFilas = 0, extraFilas = 0; const usados = new Set();
const keyArt = h => { const m = h.match(/^Art[ií]culos?\s+(\d+)/); return m ? +m[1] : 1e9; };
const aplicaExtras = (r) => { const hd = r.a.head; for (const x of EXTRAS) { if (x.nueva || !x.sect.test(hd) || r.a.norma !== x.n) continue; usados.add(x);
    const fila = { art: x.art, lab: x.lab, html: x.html, intro: !!x.intro, ex: 0, res: true, resAny: true };
    let pos = r.filas.length;
    if (x.antes === true) pos = (r._ant = (r._ant || 0) + 1) - 1; else if (x.antes) { const i = r.filas.findIndex(q => x.antes.test(plain(q.html))); if (i >= 0) pos = i; }
    else if (x.tras) { const i = r.filas.findIndex(q => x.tras.test(plain(q.html))); if (i >= 0) pos = i + 1; }
    else if (x.art) { const nA = v => parseFloat(v) + (/bis/.test(v) ? .5 : /ter/.test(v) ? .7 : 0), kx = [nA(x.art), parseInt(x.lab) || 0]; let ord = 0; const ks = r.filas.map(q => { if (q.lab && parseInt(q.lab)) ord = parseInt(q.lab); return [q.art ? nA(q.art) : -1, ord]; }); const i = ks.findIndex(k => k[0] > kx[0] || (k[0] === kx[0] && k[1] > kx[1])); if (i >= 0) pos = i; }
    r.filas.splice(pos, 0, fila); extraFilas++; } return r; };
for (const a of ARTS) { let r = build(a, true); if (!r) r = { a, filas: [] };
  if (r.filas.length && cortado.has(a)) { r.filas = r.filas.filter((f, i) => f.resAny || (f.intro && r.filas[i + 1] && r.filas[i + 1].resAny)); r.filas.forEach(f => { if (f.resAny) f.res = true; }); }
  else if (!r.filas.length || SECS.every(z => z.a !== a)) { /* sin marcas del usuario: solo filas del resumen */ }
  aplicaExtras(r); if (!r.filas.length) continue; r.norma = a.norma; r.k = keyArt(a.head);
  resFilas += r.filas.filter(f => f.res).length; SECS_OK.push(r); }
for (const x of EXTRAS.filter(q => q.nueva)) { let r = SECS_OK.find(z => z.nuevaT === x.nueva); if (!r) { r = { a: { head: x.nueva, norma: x.n, ps: [] }, filas: [], nuevaT: x.nueva, norma: x.n, k: x.clave }; let i = SECS_OK.findIndex(z => z.norma === x.n && z.k > x.clave); if (i < 0) { const ult = SECS_OK.map(z => z.norma).lastIndexOf(x.n); i = ult + 1; } SECS_OK.splice(i, 0, r); }
  r.filas.push({ art: x.art, lab: x.lab, html: x.html, intro: !!x.intro, ex: 0, res: true, resAny: true }); extraFilas++; usados.add(x); }
console.log("filas del resumen (📋): de párrafos del esquema", resFilas, "| literales del temario sin apartado previo", extraFilas);
const cuerpo = SECS_OK.map(seccion);
fs.writeFileSync("tmp-t4/quitados-tope.txt", QUITADOS.join("\n")); console.log("quitados por el tope:", QUITADOS.length); QUITADOS.forEach(q => console.log("  -", q));
/* h2: se reparten antes del primer apartado que cae dentro de su norma/capítulo (orden del esquema original) */
const bloques = []; for (const blk of ESQ.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) { if (blk.startsWith('<div class="bloque-titulo">')) bloques.push({ h2: plain(blk.slice(0, blk.indexOf("</div>"))), arts: [] }); else { const hd = plain(((blk.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || "")).replace(/\s*·\s*(?:R\d+\s*)+$/, ""); if (bloques.length && hd) bloques[bloques.length - 1].arts.push(hd); } }
const h2Old = new Map(); for (const p of partesOld) if (p.startsWith("<h2")) h2Old.set(plain(p.slice(0, p.indexOf("</h2>"))).slice(0, 40), p.slice(0, p.indexOf("</h2>") + 5));
const yaH2 = new Set(); const esNorma = b => /^4\.\d\s+—/.test(b.h2);
const body = SECS_OK.map((s, j) => {
  const bi = bloques.findIndex(b => b.arts.includes(s.a.head)); let pre = "";
  if (bi >= 0) { let qn = bi; while (qn > 0 && !esNorma(bloques[qn])) qn--;
    for (const q of [qn, bi]) { if (yaH2.has(q)) continue; const h = h2Old.get(bloques[q].h2.slice(0, 40)); if (h) pre += h + "\n"; yaH2.add(q); } }
  return pre + cuerpo[j];
}).join("\n");

const iH2 = OLD.indexOf("<h2>"), iCuad = OLD.indexOf("<h2>CUADROS");
const cabecera = OLD.slice(0, iH2).replace('<span class="r">R1</span> ', ""), cola = OLD.slice(iCuad);
const CSS = ".rsm{display:inline-block;margin-left:6px;padding:0 6px;border-radius:9px;background:#e8eefb;color:#1d4ed8;font:700 10px system-ui;border:1px solid #9db4ee;white-space:nowrap}.artl{margin:10px 0 2px;padding:3px 10px;border-left:5px solid #2a9d6a;background:#e8f5ee;font:700 13px system-ui;color:#14532d;border-radius:4px}td.intro{color:#334}ul.cl{list-style:none;margin:4px 0;padding-left:6px}ul.cl li{margin:3px 0;line-height:1.45}ul.cl li.intro{font-weight:600}.mk{color:#14532d;font-weight:800;margin-right:2px}";
let salida = cabecera + body + "\n" + cola; if (!/ul\.cl\{/.test(salida)) salida = salida.replace("</style></head>", () => CSS + "</style></head>");
fs.writeFileSync("repaso-t4-prueba-colores.html", salida);
console.log("apartados", nSec, "| filas", nFilas, "| caracteres de texto", totalChars, "(≈", (totalChars / 3200).toFixed(1), "págs) | párrafos marcados sin chip", sinChip, "| ids de banco en esquema", chipsUsados.size);
