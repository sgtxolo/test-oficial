/* T2 (11/12/2026): esquema clave construido DIRECTAMENTE del esquema original del tema (tmp-t2/esq1.html = cargarEsquemas()[1]),
   donde cada <p> es un párrafo literal del temario con su subrayado (m-*) y su marca (data-ex = EXOF, EX, * = ✱).
   Por cada artículo con párrafos marcados se escribe un apartado con:
   - el párrafo marcado ENTERO y su cabeza (el «2.» o «Art. 5. 1.» del que sale), en el orden del artículo;
   - si la marcada es una letra a), b)…: la frase que la introduce y toda la lista;
   - colores unificados en todo el tema (colores-t4.js) y los chips ×N del banco que ya tenía la fila vieja.
   Entrada: tmp-t2/esq1.html + tmp-t2/prueba-sin-filtrar.html (esqueleto con cabeceras 🎯/⚡ y chips). Salida: repaso-t2-prueba-colores.html
   node prompts/herramientas/clave-v5/t2-gen.js */
const fs = require("fs");
process.env.TEMA = "2";
const unifica = require("./colores-t4.js");
const { conv, norm } = require("./literal-t4.js");
const ESQ = fs.readFileSync("tmp-t2/esq1.html", "utf8"), OLD = fs.readFileSync("tmp-t2/prueba-sin-filtrar.html", "utf8");
const plain = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const letras = s => plain(s).toLowerCase().replace(/\(…\)/g, "").replace(/[^a-záéíóúñü]/g, "");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* 1. artículos del esquema original, con su norma y sus párrafos */
const ARTS = []; let normaActual = null;
for (const blk of ESQ.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) {
  if (blk.startsWith('<div class="bloque-titulo">')) { const t = plain(blk.slice(0, blk.indexOf("</div>"))); const m = t.match(/^2\.(\d)\s+—/); if (m) normaActual = +m[1]; continue; }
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
function parsea(p) {
  const t = plain(colo[p.i]); let rest = t, art = null, num = null, let_ = null, rom = null, pre = 0;
  let m = rest.match(/^Art\.\s*(\d+(?:\s?(?:bis|ter|quater|quinquies))?)\.\s*/); if (m) { art = m[1].replace(/\s+/g, " "); pre += m[0].length; rest = rest.slice(m[0].length); }
  else { m = rest.match(/^(DA\s*\d+\.ª)\s*/); if (m) { art = m[1]; pre += m[0].length; rest = rest.slice(m[0].length); } }
  m = rest.match(/^(\d+)\.\s+/); if (m) { num = m[1]; pre += m[0].length; rest = rest.slice(m[0].length); }
  else if (!art) { m = rest.match(/^([a-z])\)\s+/); if (m) { let_ = m[1]; pre += m[0].length; } else { m = rest.match(/^([ivxl]+)\)\s+/); if (m) { rom = m[1]; pre += m[0].length; } } }
  const da = !art && /^(?:DA|Disposición)/.test(t);
  p.art = art; p.num = num; p.let = let_; p.rom = rom; p.pre = pre; p.tipo = let_ ? "let" : rom ? "rom" : (art || num) ? "head" : "plain"; p.da = da;
  p.cuerpo = pre ? quitaInicio(colo[p.i], pre) : colo[p.i]; p.k = letras(colo[p.i]);
  /* definiciones que el esquema original arrancaba en «a)» sin su frase introductoria (literal del temario: «Para los fines de…:») */
  if (/^a\)\s+Por «(?:grupo delictivo organizado|trata de personas|tráfico ilícito de migrantes|arma de fuego)»/.test(plain(p.cuerpo))) p.cuerpo = (/grupo delictivo/.test(plain(p.cuerpo)) ? "Para los fines de la presente Convención: " : "Para los fines del presente Protocolo: ") + p.cuerpo;
}
for (const a of ARTS) for (const p of a.ps) parsea(p);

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
/* 4. apartados */
const badge = ex => ex.map(x => x === "*" ? ' <span class="as">✱</span>' : ' <span class="e">' + x + "</span>").join("");
let totalChars = 0, nSec = 0, nFilas = 0, sinChip = 0, chipsUsados = new Set();
const SECS = [];
for (const a of ARTS) {
  const ps = a.ps; if (!ps.some(p => p.ex.length)) continue;
  /* cabeza de cada párrafo (el último con «Art.» o número) */
  let cabeza = -1; ps.forEach((p, i) => { if (p.tipo === "head") cabeza = i; p.cab = cabeza; });
  let artAct = ((a.head.match(/^Art[ií]culos?\s+(\d+(?:\s(?:bis|ter))?)/) || [])[1]) || null; ps.forEach(p => { if (p.art) artAct = p.art; p.artf = artAct; });
  const sel = new Set();
  ps.forEach((p, i) => { if (!p.ex.length) return; sel.add(i);
    if (p.tipo === "plain" && p.cab >= 0 && !p.da) sel.add(p.cab);
    if (p.tipo === "let" || p.tipo === "rom") { let a0 = i, b0 = i; while (a0 - 1 >= 0 && (ps[a0 - 1].tipo === "let" || ps[a0 - 1].tipo === "rom")) a0--; while (b0 + 1 < ps.length && (ps[b0 + 1].tipo === "let" || ps[b0 + 1].tipo === "rom")) b0++; for (let q = a0; q <= b0; q++) sel.add(q); if (a0 - 1 >= 0) sel.add(a0 - 1); else if (p.cab >= 0) sel.add(p.cab); } });
  const orden = [...sel].sort((x, y) => x - y);
  const chips = chipsPorTitulo.get(norm(a.head)) || [];
  const filas = []; let fila = null;
  for (const i of orden) { const p = ps[i];
    const ids = new Set(); if (p.ex.length || true) for (const c of chips) if (c.k.length >= 12 && p.k.includes(c.k)) c.ids.forEach(x => ids.add(x));
    ids.forEach(x => chipsUsados.add(x));
    const ins = (p.ex.length ? badge(p.ex) : "") + (ids.size && p.ex.length ? ' <span class="q" data-q="' + [...ids].join(",") + '">×' + ids.size + "</span>" : "");
    const sigueLetra = i + 1 < ps.length && (ps[i + 1].tipo === "let") && sel.has(i + 1) && p.tipo !== "let";
    if (p.tipo === "let" || p.tipo === "rom") { filas.push({ art: p.artf, lab: (p.let || p.rom) + ")", html: p.cuerpo + ins, intro: false, ex: p.ex.length }); fila = null; }
    else if (p.tipo === "plain" && fila && fila.cab === p.cab) { fila.html += " " + p.cuerpo + ins; fila.ex += p.ex.length; }
    else { fila = { art: p.artf, lab: p.num ? p.num + "." : "", html: p.cuerpo + ins, intro: sigueLetra && !p.ex.length, ex: p.ex.length, cab: p.cab }; if (p.tipo === "plain") fila.lab = ""; filas.push(fila); if (p.tipo !== "head" && p.tipo !== "plain") fila = null; }
    if (ids.size === 0 && p.ex.length) sinChip++;
  }
  SECS.push({ a, filas });
}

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
    ul.push("<li" + (f.intro ? ' class="intro"' : "") + ">" + (f.lab ? '<b class="mk">' + f.lab + "</b> " : "") + f.html + "</li>"); nFilas++; totalChars += plain(f.html).length;
  }
  flush(); nSec++; return o;
}
/* tope de páginas: si el texto pasa del límite (LIMITE caracteres de filas; ≈3.000 por página, calibrado con el T1: 42.240 car ≈ 14 págs) se quitan los apartados de menos puntos (EXOF/EX = 3, ✱ = 2, cada pregunta del banco = 0,5) */
const LIMITE = +(process.env.LIMITE || 60000); const QUITADOS = [];
for (const S of SECS) { S.chars = S.filas.reduce((n, f) => n + plain(f.html).length, 0); S.pts = 0; for (const p of S.a.ps) for (const x of p.ex) S.pts += x === "*" ? 2 : 3; S.pts += 0.5 * new Set(S.filas.flatMap(f => [...f.html.matchAll(/data-q="([^"]*)"/g)].flatMap(m => m[1].split(",")))).size; }
let tot = SECS.reduce((n, S) => n + S.chars, 0);
while (tot > LIMITE) { const S = SECS.filter(x => !x.fuera).sort((a, b) => a.pts - b.pts || b.chars - a.chars)[0]; S.fuera = true; tot -= S.chars; QUITADOS.push(S.a.head + " (" + S.chars + " car, " + S.pts + " pts)"); }
const SECS_OK = SECS.filter(x => !x.fuera);
const cuerpo = SECS_OK.map(seccion);
fs.writeFileSync("tmp-t2/quitados-tope.txt", QUITADOS.join("\n")); console.log("quitados por el tope:", QUITADOS.length); QUITADOS.forEach(q => console.log("  -", q));
/* h2: se reparten antes del primer apartado que cae dentro de su norma/capítulo (orden del esquema original) */
const bloques = []; for (const blk of ESQ.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) { if (blk.startsWith('<div class="bloque-titulo">')) bloques.push({ h2: plain(blk.slice(0, blk.indexOf("</div>"))), arts: [] }); else { const hd = plain(((blk.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || "")).replace(/\s*·\s*(?:R\d+\s*)+$/, ""); if (bloques.length && hd) bloques[bloques.length - 1].arts.push(hd); } }
const h2Old = new Map(); for (const p of partesOld) if (p.startsWith("<h2")) h2Old.set(plain(p.slice(0, p.indexOf("</h2>"))).slice(0, 40), p.slice(0, p.indexOf("</h2>") + 5));
const yaH2 = new Set(); const esNorma = b => /^2\.\d\s+—/.test(b.h2);
const body = SECS_OK.map((s, j) => {
  const bi = bloques.findIndex(b => b.arts.includes(s.a.head)); let pre = "";
  if (bi >= 0) { let qn = bi; while (qn > 0 && !esNorma(bloques[qn])) qn--;
    for (const q of [qn, bi]) { if (yaH2.has(q)) continue; const h = h2Old.get(bloques[q].h2.slice(0, 40)); if (h) pre += h + "\n"; yaH2.add(q); } }
  return pre + cuerpo[j];
}).join("\n");

const iH2 = OLD.indexOf("<h2>"), iCuad = OLD.indexOf("<h2>CUADROS");
const cabecera = OLD.slice(0, iH2).replace('<span class="r">R1</span> ', ""), cola = OLD.slice(iCuad);
const CSS = ".artl{margin:10px 0 2px;padding:3px 10px;border-left:5px solid #2a9d6a;background:#e8f5ee;font:700 13px system-ui;color:#14532d;border-radius:4px}td.intro{color:#334}ul.cl{list-style:none;margin:4px 0;padding-left:6px}ul.cl li{margin:3px 0;line-height:1.45}ul.cl li.intro{font-weight:600}.mk{color:#14532d;font-weight:800;margin-right:2px}";
let salida = cabecera + body + "\n" + cola; if (!/ul\.cl\{/.test(salida)) salida = salida.replace("</style></head>", () => CSS + "</style></head>");
fs.writeFileSync("repaso-t2-prueba-colores.html", salida);
console.log("apartados", nSec, "| filas", nFilas, "| caracteres de texto", totalChars, "(≈", (totalChars / 3200).toFixed(1), "págs) | párrafos marcados sin chip", sinChip, "| ids de banco en esquema", chipsUsados.size);
