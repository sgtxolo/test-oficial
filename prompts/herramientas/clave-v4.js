/* Esquema clave v4 (criterio del 30/11/2026, mismo que el T12): marcas del temario + banco OFICIAL, sin preguntas de IA.
   Fuente: esquemas.html (texto literal con tu subrayado y tus marcas data-ex / data-r en cada párrafo) y esquemas-datos/mapa-preguntas.js
   (a qué párrafo responde cada pregunta). Diseño de cuadros, colores, botones y narrador (clave-voz.js).
   Salida: repaso-tN-esquema-clave-nuevo.html (el anterior se guarda en repaso-tN-previo-v4.html) y clave-tests/tN-esq.js.
   Uso: node prompts/herramientas/clave-v4.js 1 2 3 …   (T12 tiene su propio generador: clave-v3-t12.js) */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
require("./esq-virtual.js");
const msrc = fs.readFileSync("prompts/herramientas/mapa-preguntas.js", "utf8");
const F = new Function("fs", "require", "__dirname", msrc.slice(msrc.indexOf("const ESQ ="), msrc.indexOf("// ---------- 6. Ejecutar")) + ";return {cargarEsquemas,cargarPreguntas};")(fs, require, __dirname + "/");
const ESQS = F.cargarEsquemas();
const MAPA = JSON.parse(fs.readFileSync("esquemas-datos/mapa-preguntas.js", "utf8").match(/MAPA_PREG=(\{[^}]*\})/)[1]);
const FIJOS = fs.existsSync("prompts/herramientas/clave-v4-fijos.json") ? JSON.parse(fs.readFileSync("prompts/herramientas/clave-v4-fijos.json", "utf8")) : {};
const PROPIAS = new Set(JSON.parse(fs.readFileSync("prompts/herramientas/clave-v4-propias.json", "utf8")));

/* diseño (común a todos los temas): se toma del esquema anterior del T12 */
const base = fs.readFileSync("repaso-t12-anterior.html", "utf8");
const CSS_BASE = base.match(/<style>[\s\S]*?<\/style>/)[0];
const scripts = [...base.matchAll(/<script>[\s\S]*?<\/script>/g)].map(m => m[0]);
const AUD = scripts.find(s => s.includes("speechSynthesis"));
const MARCO = "<script>\n" + AUD.slice(AUD.indexOf("// ---- Cuando la app"));
let COLOR = scripts.find(s => s.includes("COLORES-INICIO"));
const reH2 = /if\(t==='H2'\)\{var x=[^}]*\}/;
if (!MARCO.includes("repasoListo") || !reH2.test(COLOR)) throw new Error("no encuentro los scripts base");
COLOR = COLOR.replace(reH2, () => "if(t==='H2'){n=(n%7)+1;}").replace(".cq-quiz", ".cq-quiz,.om,.bt,.qa");
const v3 = fs.readFileSync("prompts/herramientas/clave-v3-t12.js", "utf8").replace(/\r/g, "");
const VOZ = "clave-voz.js?v=940";   // subir aquí y en service-worker.js cuando cambie clave-voz.js
const EXTRA = v3.slice(v3.indexOf("const EXTRA = `") + 15, v3.indexOf("</style>`;", v3.indexOf("const EXTRA = `")) + 8);

const norm = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, " ").trim();
const STOP = new Set("para como esta este estos estas sobre entre desde hasta cuando donde segun sera seran podra podran todos todas cada otro otra otros otras".split(" "));
const words = t => [...new Set(norm(t).split(" ").filter(w => (w.length >= 4 || /^\d+$/.test(w)) && !STOP.has(w)))];
const cubre = (op, texto) => { const w = words(op); if (!w.length) return 0; const s = new Set(words(texto)); return w.filter(x => s.has(x)).length / w.length; };
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const desent = s => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const CLS = { "m-autoridad": "v", "m-plazo": "n", "m-accion": "p", "m-destacable": "o", "m-personalizado": "y" };

/* párrafo del esquema → texto + color de cada letra (se quitan notas a boli, etiquetas «NUEVO» y adornos) */
function parte(html) {
  html = html.replace(/<span class="(?:m-nota[^"]*|tag-nuevo|m-ast|m-flecha)"[^>]*>[\s\S]*?<\/span>/g, " ").replace(/<br\s*\/?>/g, " ").replace(/<\/(li|div|tr)>/g, " </$1>");
  let t = ""; const c = []; const pila = [];
  for (const x of html.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g)) {
    if (x[4] !== undefined) { const s = desent(x[4]).replace(/\s+/g, " "); const col = [...pila].reverse().find(Boolean) || null; for (const ch of s) { if (ch === " " && (t.endsWith(" ") || !t)) continue; t += ch; c.push(col); } }
    else if (x[2] === "mark") { if (x[1]) pila.pop(); else pila.push(CLS[(x[3].match(/m-(autoridad|plazo|accion|destacable|personalizado)/) || [])[0]] || null); }
  }
  while (t.endsWith(" ")) { t = t.slice(0, -1); c.pop(); }
  return { t, c };
}

/* completado de colores (24/12 criterio del usuario): solo AÑADE sobre su subrayado, nunca quita */
const AUTORIDADES = /(Consejo de Ministros|Presidente(?:s)? del Gobierno|Presidente(?:s)? del Congreso(?: de los Diputados)?|Presidente(?:s)? del Senado|Presidente(?:s)? del Tribunal (?:Supremo|Constitucional)|Presidente(?:s)? de la Audiencia Nacional|Ministro(?:s)?(?: de(?:l)? [A-ZÁÉÍÓÚ][\wáéíóúñ]+(?: [A-ZÁÉÍÓÚ][\wáéíóúñ]+)?)?|Ministerio Fiscal|Fiscal General del Estado|Cortes Generales|Congreso de los Diputados|Senado|Tribunal Supremo|Tribunal Constitucional|Tribunal de Cuentas|Defensor del Pueblo|Consejo de Estado|Consejo General del Poder Judicial|Consejo de Gobierno|Director(?:a)? General(?: de [A-ZÁÉÍÓÚ][\wáéíóúñ]+(?: [A-ZÁÉÍÓÚ][\wáéíóúñ]+)?)?|Secretari[oa](?:s)? de Estado|Secretari[oa](?:s)? General(?:es)?|Subsecretari[oa](?:s)?|Delegad[oa](?:s)? del Gobierno|Subdelegad[oa](?:s)? del Gobierno|Vicepresidente(?:s)?|Rey|Reina|Jefe del Estado|Príncipe de Asturias|Heredero de la Corona|Regente(?:s)?|Gobierno|Comunidades Autónomas|Administración General del Estado|Administración Local|Administración Pública|Juez(?:es)?|Magistrad[oa](?:s)?|Letrad[oa](?:s)? de la Administración de Justicia|Parlamento Europeo|Consejo Europeo|Comisión Europea|Tribunal de Justicia|Alto Representante|Consejo de la Unión Europea|Asamblea General|Consejo de Seguridad|Fiscalía Europea|Eurojust|Europol|Frontex|Banco Central Europeo|Banco Europeo de Inversiones|Comité Económico y Social|Comité de las Regiones|Tribunal General|Abogad[oa]s? Generales?|Defensor del Pueblo Europeo|Tribunal de Cuentas Europeo|Guardia Civil|Policía Nacional|Cuerpo Nacional de Policía|Fuerzas y Cuerpos de Seguridad(?: del Estado)?|Policía Judicial|Ministerio del Interior|Ministerio de Justicia|Ministerio de Defensa|Juez(?:es)? de Instrucción|Audiencia Nacional|Audiencia Provincial|Tribunal Superior de Justicia|Alcaldes?|Ayuntamientos?|Diputación Permanente|Mesa del (?:Congreso|Senado)|Junta de Gobierno|Secretaría General|Comisario|Fiscal)(?![a-záéíóúñ])/g;
const MODAL = "podr[áa]n?|deber[áa]n?|habr[áa]n? de|corresponder[áa]|corresponde|estar[áa]n?|ser[áa]n?";
const INF = "[a-záéíóúñ]{3,}(?:ar|er|ir|ír)(?:se|lo|la|los|las)?";
const LILA = new RegExp("(?<![a-záéíóúñ])(?:no )?(?:" + MODAL + ")(?: (?:no )?" + INF + ")(?:(?:, | y | e | o | y/o )(?:no )?(?:(?:" + MODAL + ") )?" + INF + ")*(?![a-záéíóúñ])", "gi");
const NARANJA = /(?<![a-záéíóúñ])(mayor[ií]a (?:absoluta|simple|cualificada|de (?:dos|tres|cuatro|cinco)[a-zéó ]{0,12})|(?:dos|tres|cuatro) (?:tercios|quintos|cuartos)|únicamente|exclusivamente|preceptivo|vinculante|no vinculante|irrenunciable|inviolable|inamovibles?|improrrogable|indelegable|necesariamente|en todo caso|en ningún caso|de oficio)(?![a-záéíóúñ])/gi;
function completa(u) {
  const t = u.t, c = u.c;
  const pinta1 = (re, col, solo) => { for (const m of t.matchAll(re)) { const a = m.index, b = a + m[0].length; for (let i = a; i < b; i++) if (!c[i] || (solo && solo.includes(c[i]))) c[i] = col; } };
  pinta1(AUTORIDADES, "v"); pinta1(LILA, "p", ["p"]);
  /* lila que acaba en verbo auxiliar («será», «podrá», «estarán»…) → se alarga al participio o infinitivo que sigue («será elegido») */
  for (const m of t.matchAll(/(?<![a-záéíóúñ])(?:no )?(?:se )?(?:ser[áa]n?|estar[áa]n?|podr[áa]n?|deber[áa]n?|quedar[áa]n?|habr[áa]n?(?: de)?)( (?:[a-záéíóúñ]+(?:ad|id|it|ech|uest|iert|ist|uelt|ort|ert)[oa]s?|[a-záéíóúñ]{3,}(?:ar|er|ir)(?:se)?))(?![a-záéíóúñ])/gi)) { const a = m.index, b = a + m[0].length; if (c[a] === "p" || c[a + m[0].length - m[1].length - 1] === "p") for (let i = a; i < b; i++) if (!c[i] || c[i] === "p") c[i] = "p"; } pinta1(NARANJA, "o");
  /* si un tramo lila queda separado de otro lila solo por «, » o « y », se unen (verbos seguidos) */
  for (let i = 1; i < t.length - 2; i++) if (!c[i] && c[i - 1] === "p") { const m = /^(, | y | e | o )/.exec(t.slice(i)); if (m && c[i + m[0].length] === "p") for (let k = 0; k < m[0].length; k++) c[i + k] = "p"; }
}
/* recorte de párrafos largos sin EXOF: se dejan las frases con subrayado o con la respuesta y el resto queda «(…)» */
function recorta(u, respuestas, max) {
  const t = u.t; if (t.length <= max) return;
  const frases = []; let ini = 0;
  for (const m of t.matchAll(/[.;] (?=[A-ZÁÉÍÓÚÑ0-9a-z]\)?)/g)) { frases.push([ini, m.index + 1]); ini = m.index + 2; }
  frases.push([ini, t.length]); if (frases.length < 3) return;
  const resp = respuestas.map(r => words(r)).filter(w => w.length);
  const quedan = frases.map(([a, b], i) => {
    const s = t.slice(a, b), sw = new Set(words(s));
    const subr = u.c.slice(a, b).some(x => x && x !== "M");
    const trae = resp.some(w => w.filter(x => sw.has(x)).length / w.length >= 0.5);
    return i === 0 || subr || trae;
  });
  if (quedan.filter(Boolean).length === frases.length) return;
  let nt = "", nc = [], omit = false;
  frases.forEach(([a, b], i) => {
    if (quedan[i]) { if (nt && !nt.endsWith(" ")) { nt += " "; nc.push(null); } nt += t.slice(a, b); nc.push(...u.c.slice(a, b)); omit = false; }
    else if (!omit) { if (nt && !nt.endsWith(" ")) { nt += " "; nc.push(null); } nt += "(…)"; nc.push(null, null, null); omit = true; }
  });
  u.t = nt; u.c = nc;
}
function pinta(u, respuestas, roja) {
  const t = u.t, c = u.c.slice();
  if (roja) for (const r of respuestas) { const x = r.trim().replace(/[.;:]+$/, "").toLowerCase(); if (x.length < 6 || x.length > 110 || x.length > t.length * 0.8) continue; const i = t.toLowerCase().indexOf(x); if (i >= 0) c.fill("M", i, i + x.length); }
  for (let i = 1; i < t.length - 1; i++) if (t[i] === " " && !c[i] && c[i - 1] && c[i - 1] === c[i + 1]) c[i] = c[i - 1];
  let ini = 0, out = "";
  const m = t.match(/^(\d+(?: ?(?:bis|ter|quater|quáter))?\.(?:\d+\.?)*|[a-zñ]\)|[ivxl]+\)|\d+\.?º\)?|Art(?:ículo|\.) \d+[^.:]{0,12}[.:])(?= |$)/);
  if (m) { out = "<strong>" + esc(m[0]) + "</strong>"; ini = m[0].length; }
  for (let i = ini; i < t.length;) { let j = i; while (j < t.length && c[j] === c[i]) j++; const s = esc(t.slice(i, j)); out += c[i] === "M" ? "<mark>" + s + "</mark>" : c[i] ? '<b class="' + c[i] + '">' + s + "</b>" : s; i = j; }
  return out;
}

function genera(N) {
  const E = ESQS[N - 1];
  /* 1. trocear el esquema: bloque → artículo → párrafos (mismo índice que el mapa de preguntas) */
  const arts = []; const unidades = new Map(); let norma = null, sub = null, k = -1;
  const re = /<div class="bloque-titulo">([\s\S]*?)<\/div>|<div class="articulo">([\s\S]*?<div class="txt">([\s\S]*?)<\/div>\s*(?:<div class="sello-examen">EX<\/div>)?\s*<\/div>\s*<\/div>)/g;
  let m;
  while ((m = re.exec(E.html))) {
    if (m[1] !== undefined) { const t = parte(m[1]).t; if (/^\d+\.\d+/.test(t)) { norma = t; sub = null; } else sub = t; continue; }
    k++;
    const cab = parte((m[2].match(/<div class="articulo-head">([\s\S]*?)<\/div>/) || ["", ""])[1].replace(/<span class="[^"]*sello[^"]*"[^>]*>[\s\S]*?<\/span>/g, "")).t;
    const ps = [...m[3].matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)];
    const lista = (ps.length ? ps.map((x, j) => ({ at: x[1], h: x[2], pid: N + "-" + k + "-" + j })) : [{ at: "", h: m[3], pid: N + "-" + k + "-x" }])
      .map(x => { const u = parte(x.h); u.pid = x.pid; u.marcas = ((x.at.match(/data-ex="([^"]*)"/) || [])[1] || "").split(",").filter(Boolean); u.r = ((x.at.match(/data-r="([^"]*)"/) || [])[1] || "").split(/[, ]+/).filter(Boolean); u.q = new Set(); u.letra = /^([a-zñ]|[ivx]{2,4})\)\s/.test(u.t) || /^[-•·–]\s/.test(u.t); u.hijos = []; u.padre = null; unidades.set(u.pid, u); return u; });
    let p = null; for (const u of lista) { if (u.letra && p) { u.padre = p; p.hijos.push(u); } else p = u; }
    arts.push({ k, cab, norma, sub, us: lista });
  }
  if (process.env.CLAVE_ARTS) { for (const a of arts) console.log(a.us[0].pid, a.cab.slice(0, 90), "|", a.us.map(u => u.pid + ":" + u.t.slice(0, 50)).join(" ¦ ").slice(0, 600)); process.exit(0); }
  /* texto oculto de los «(…)» (huecos desplegables): cuenta para saber si la respuesta está en el párrafo */
  { const w = {}; new Function("window", require("fs").readFileSync("esquemas-datos/huecos.js", "utf8"))(w); const H = (w.HUECOS || {})[N] || {};
    const nk = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const ent = Object.entries(H).map(([k, v]) => [k.split("|")[0], v]).filter(x => x[0].length >= 15);
    for (const u of unidades.values()) { const n = nk(u.t); u.oc = ent.filter(x => n.includes(x[0])).map(x => x[1]).join(" "); } }
  /* 2. preguntas oficiales → párrafo */
  const banco = F.cargarPreguntas(N).filter(q => !/-ia-/.test(q.id));
  const porId = new Map(banco.map(q => [q.id, q]));
  const esFalsa = q => /incorrect|fals|no es correct|no es ciert|\bNO\b|excepto/.test(q.pregunta.slice(-220));
  const generica = o => /^(todas|todos|ambas|ambos|ningun|(las? )?(respuestas? |opciones? )?[abcd] y )/i.test(o.trim());
  const familia = u => { const p = u.padre || u; return [p, ...p.hijos]; };
  const textoFam = u => familia(u).map(x => x.t + " " + (x.oc || "")).join(" ");
  const artDe = new Map(); arts.forEach(a => a.us.forEach(u => artDe.set(u.pid, a)));
  const dudosas = [], sinSitio = [], detalle = []; let recolocadas = 0;
  for (const q of banco) {
    const ok = q.opciones[q.correcta] || "";
    const lila = ((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "";
    const num = (lila.match(/art[^\d]{0,12}(\d+)/i) || [])[1];
    const mp = MAPA[q.id] ? MAPA[q.id].split("-").slice(0, 3).join("-") : null;
    const fj = FIJOS[q.id]; if (fj && unidades.get(fj)) { unidades.get(fj).q.add(q.id); continue; }
    let u = mp ? unidades.get(mp) : null;
    const comprobable = !esFalsa(q) && !generica(ok) && words(ok).length >= 2;
    const consulta = comprobable ? ok : (esFalsa(q) ? q.opciones.filter((o, i) => i !== q.correcta).join(" ") : q.opciones.filter(o => !generica(o)).join(" "));
    const nota = x => 2 * cubre(consulta, textoFam(x)) + cubre(consulta, x.t) + 0.6 * cubre(q.pregunta, textoFam(x) + " " + artDe.get(x.pid).cab) + (num && new RegExp("art[^0-9]{0,12}" + num + "(?![0-9])", "i").test(artDe.get(x.pid).cab) ? 0.8 : 0);
    const mejor = () => { let b = null, v = -1; for (const x of unidades.values()) { const n = nota(x); if (n > v) { v = n; b = x; } } return b; };
    let extra = null;
    if (!u) { u = mejor(); recolocadas++; }
    else if (comprobable && cubre(ok, textoFam(u)) < 0.45) { const b = mejor(); if (b && cubre(ok, textoFam(b)) >= cubre(ok, textoFam(u)) + 0.35) { extra = b; recolocadas++; } }
    if (!u) { sinSitio.push(q.id); continue; }
    for (const x of [u, extra].filter(Boolean)) x.q.add(q.id);
    const fin = extra || u;
    if (comprobable && cubre(ok, textoFam(fin) + " " + artDe.get(fin.pid).cab) < 0.5) {
      /* si el párrafo enlazado no contiene la respuesta, se añade además el que sí la contiene (a igualdad, el del artículo citado) */
      let b = null, v = 0; for (const x of unidades.values()) { const c = cubre(ok, x.t + " " + (x.oc || "")); if (c < 0.75) continue; const n = c + (num && new RegExp("art[^0-9]{0,12}" + num + "(?![0-9])", "i").test(artDe.get(x.pid).cab) ? 0.5 : 0) + 0.3 * cubre(q.pregunta, textoFam(x) + " " + artDe.get(x.pid).cab); if (n > v) { v = n; b = x; } }
      if (b) { b.q.add(q.id); recolocadas++; } else { dudosas.push(q.id); detalle.push({ id: q.id, preg: q.pregunta, resp: ok, art: artDe.get(fin.pid).cab, pid: fin.pid, par: textoFam(fin).slice(0, 500), cands: [...unidades.values()].map(x => [nota(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([n, x]) => ({ pid: x.pid, art: artDe.get(x.pid).cab.slice(0, 90), t: (x.t + " " + (x.oc || "")).slice(0, 300) })) }); }
    }
  }
  /* 3. qué entra: marca o pregunta; las listas arrastran su encabezado y, si hace falta, sus letras */
  const incl = new Set();
  for (const a of arts) for (const p of a.us.filter(u => !u.padre)) {
    const marcado = u => u.marcas.length || u.r.length;
    const MINQ = +(process.env.CLAVE_MINQ || 2);
    if (marcado(p) || p.q.size >= MINQ) incl.add(p);
    for (const h of p.hijos) if (marcado(h) || h.q.size >= MINQ) { incl.add(h); incl.add(p); }
    if (p.hijos.length && /:$/.test(p.t)) {
      let todas = marcado(p);
      for (const id of p.q) { const q = porId.get(id), ok = q.opciones[q.correcta]; if (esFalsa(q) || generica(ok)) todas = true; else { const c = p.hijos.filter(h => cubre(ok, h.t) >= 0.6); if (c.length) c.forEach(h => incl.add(h)); else if (cubre(ok, p.t) < 0.6) todas = true; } }
      if (todas) p.hijos.forEach(h => incl.add(h));
    }
  }
  /* 4. página */
  const NOMBRE = { "EXOF": ["ex", "EXOF"], "*": ["as", "✱"], "EX": ["e", "EX"] };
  const insig = (ms, rs) => [...new Set(ms)].map(x => '<span class="' + (NOMBRE[x] ? NOMBRE[x][0] : "e") + '">' + (NOMBRE[x] ? NOMBRE[x][1] : esc(x)) + "</span>").concat([...new Set(rs || [])].map(r => '<span class="r">' + esc(r) + "</span>")).join(" ");
  const cuenta = ids => [...new Set(ids)].filter(i => !PROPIAS.has(i)).length;
  const enlazadas = new Set();
  const texto = u => {
    const ids = [...u.q], n = cuenta(ids), rojo = u.marcas.includes("EXOF") || n >= 3; ids.forEach(i => enlazadas.add(i));
    const ins = insig(u.marcas, u.r);
    completa(u); u.full = { t: u.t, c: u.c.slice() };
    if (!process.env.CLAVE_SIN_RECORTE && !u.marcas.includes("EXOF")) recorta(u, ids.map(i => porId.get(i)).map(q => q.opciones[q.correcta] || ""), +(process.env.CLAVE_MAX || 200));
    return pinta(u, ids.map(i => porId.get(i)).filter(q => !esFalsa(q)).map(q => q.opciones[q.correcta]), rojo || n >= 2) + (ins ? " " + ins : "") +
      (n ? ' <span class="q' + (rojo ? " rj" : "") + '" data-q="' + ids.join(",") + '">×' + n + "</span>" : (ids.length ? '<span data-q="' + ids.join(",") + '"></span>' : ""));
  };
  const SEC = {}; let h = "", ultN = null, ultS = null, nUnid = 0, nCuadros = 0, nArts = 0;
  const boton = (key, ids) => ids.length ? ' <a class="bt" target="_top" href="test-oficial-conocimiento.html#repasar=' + ids.join(",") + '&v=1">🎯 ' + ids.length + '</a> <button class="bt pr" data-k="' + key + '">❓ P&amp;R ' + ids.length + "</button>" : "";
  for (const a of arts) {
    const sel = a.us.filter(u => incl.has(u)); if (!sel.length) continue; nArts++; nUnid += sel.length;
    if (a.norma !== ultN) { if (a.norma) h += "<h2>" + esc(a.norma) + "</h2>\n"; ultN = a.norma; ultS = null; }
    if (a.sub !== ultS) { if (a.sub) h += "<h2>" + esc(a.sub) + "</h2>\n"; ultS = a.sub; }
    const ids = [...new Set(sel.flatMap(u => [...u.q]))]; SEC["a" + a.k] = { t: a.cab, ids };
    h += "<h3>" + esc(a.cab) + boton("a" + a.k, ids) + "</h3>\n";
    const raices = sel.filter(u => !u.padre);
    const om = p => { const f = p.hijos.length - p.hijos.filter(x => incl.has(x)).length; return f > 0 && p.hijos.some(x => incl.has(x)) ? ' <span class="om">(' + f + " punto" + (f > 1 ? "s" : "") + " sin marca ni pregunta)</span>" : ""; };
    /* cuadro: apartados numerados cortos sin sublistas */
    if (raices.length >= 3 && raices.every(u => !u.hijos.some(x => incl.has(x)) && /^\d+\.\s/.test(u.t) && u.t.length < 330)) {
      nCuadros++;
      h += '<table>\n<tr><th style="width:9%">Apdo.</th><th>Regla</th></tr>\n' + raices.map(u => { const n = u.t.match(/^(\d+)\.\s/)[1]; return "<tr><td><strong>" + n + "</strong></td><td>" + texto(u).replace(/^<strong>\d+\.<\/strong>\s*/, "") + "</td></tr>"; }).join("\n") + "\n</table>\n"; continue;
    }
    let lista = [];
    const cierra = () => { if (lista.length) { h += "<ul>\n" + lista.join("\n") + "\n</ul>\n"; lista = []; } };
    for (const p of raices) {
      const hs = p.hijos.filter(x => incl.has(x));
      if (hs.length >= 3 && hs.every(x => /^([a-zñ]|[ivx]{2,4})\)\s/.test(x.t))) {
        cierra(); nCuadros++;
        h += '<table>\n<tr><th colspan="2">' + texto(p) + om(p) + "</th></tr>\n" + hs.map(x => { const l = x.t.match(/^([a-zñ]+)\)/)[1]; return '<tr><td style="width:6%"><strong>' + l + ")</strong></td><td>" + texto(x).replace(/^<strong>[a-zñ]+\)<\/strong>\s*/, "") + "</td></tr>"; }).join("\n") + "\n</table>\n";
      } else lista.push("<li>" + texto(p) + (hs.length ? "\n<ul>\n" + hs.map(x => "<li>" + texto(x) + "</li>").join("\n") + "\n</ul>" : "") + om(p) + "</li>");
    }
    cierra();
  }
  /* cuadros comparativos del esquema anterior */
  const previo = "repaso-t" + N + "-previo-v4.html", actual = process.env.CLAVE_SALIDA ? process.env.CLAVE_SALIDA.replace("{N}", N) : "repaso-t" + N + "-esquema-clave-nuevo.html";
  if (!fs.existsSync(previo) && !process.env.CLAVE_SALIDA) fs.copyFileSync(actual, previo);
  let old = fs.readFileSync(previo, "utf8");
  const ini = old.indexOf("<h2"), finQ = old.indexOf('<button id="btnQ"');
  old = old.slice(ini, finQ > ini ? finQ : old.indexOf('<div id="aud"')).replace(/<details[\s\S]*?<\/details>/g, " ").replace(/<!--(ENL|OFN)-->[\s\S]*?<!--\/\1-->/g, " ").replace(/<div class="tr"[\s\S]*$/g, " ");
  let titulo = "", puestos = 0, cuadros = ""; const vistos = new Set();
  for (const x of old.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>|<table[\s\S]*?<\/table>/g)) {
    if (x[1]) { titulo = x[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/^Cuadro: /, "").trim(); continue; }
    if (/Falsas? típicas|Más preguntas|Pregunta \(resumida\)|Opción FALSA/i.test(titulo + x[0].slice(0, 300))) continue;
    const t = x[0].replace(/ data-[a-z]+="[^"]*"/g, "").replace(/<button[\s\S]*?<\/button>/g, ""); const key = norm(t.replace(/<[^>]+>/g, " ")).slice(0, 200); if (vistos.has(key)) continue; vistos.add(key);
    if (puestos >= +(process.env.CLAVE_MAXCUADROS || 999)) continue;
    cuadros += "<h3>" + (titulo || "Cuadro") + "</h3>\n" + t + "\n"; puestos++;
  }
  if (cuadros && !process.env.CLAVE_SIN_CUADROS) h += "<h2>CUADROS · para repasar y comparar</h2>\n" + cuadros;
  /* tabla de plazos y cifras: todo lo que lleva tu color azul (plazo) en los párrafos que han entrado */
  { const filas = [];
    const PLZ = /\d|(?<![a-záéíóúñ])(un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte|treinta|cuarenta|sesenta|noventa|cien|ciento)(?![a-záéíóúñ])|d[ií]as|meses|años|horas|semanas|mayor[ií]a|tercios|quintos|inmediat|plazo/i;
    for (const a of arts) for (const u of a.us.filter(x => incl.has(x))) {
      const t = (u.full || u).t, c = (u.full || u).c; const cortes = [0];
      for (const m of t.matchAll(/[.;] (?=[A-ZÁÉÍÓÚÑ0-9a-z]\)?)/g)) cortes.push(m.index + 2); cortes.push(t.length + 1);
      for (let k = 0; k < cortes.length - 1; k++) {
        const x0 = cortes[k], x1 = Math.min(t.length, cortes[k + 1] - (cortes[k + 1] > t.length ? 1 : 0));
        let azul = false; for (let i = x0; i < x1;) { if (c[i] !== "n") { i++; continue; } let j = i; while (j < x1 && c[j] === "n") j++; const fr = t.slice(i, j); if (PLZ.test(fr) && !/^Art/i.test(fr.trim())) azul = true; i = j; }
        if (!azul || x1 - x0 < 25) continue;
        let tt = t.slice(x0, x1).trim(), cc = c.slice(x0, x1 - (x1 - x0 - tt.length > 0 ? x1 - x0 - tt.length : 0));
        if (tt.length > 420) { tt = tt.slice(0, 420).replace(/\s\S*$/, "") + " (…)"; cc = cc.slice(0, tt.length - 4).concat([null, null, null, null]); }
        filas.push([a.cab, pinta({ t: tt, c: cc }, [], false)]);
      } }
    if (filas.length) h += "<h2>PLAZOS Y CIFRAS · lo que más se confunde</h2>\n<table>\n<tr><th style=\"width:24%\">Dónde</th><th>Frase completa (plazos, cifras y mayorías en azul)</th></tr>\n" + filas.map(f => "<tr><td><strong>" + esc(f[0]) + "</strong></td><td>" + f[1] + "</td></tr>").join("\n") + "\n</table>\n"; }
  const falsas = []; const yaF = new Set();
  for (const q of banco) { const f = (q.opciones[q.correcta] || "").trim(); if (!esFalsa(q) || generica(f)) continue; const key = words(f).join(" "); if (yaF.has(key)) continue; yaF.add(key); falsas.push([(((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "").split(" · ")[0], f]); }
  /* respuestas autosuficientes para el coche: «A y B» → sus textos */
  const QA = {}; banco.forEach(q => {
    let ok = (q.opciones[q.correcta] || "").trim(), extra = "";
    if (/^(las? )?((respuestas?|opciones?) )?[abcd][)]?( ?(,| y| e) ?[abcd][)]?)+(?![a-záéíóú])/i.test(ok)) { const l = [...ok.split(/ son | es /i)[0].matchAll(/(?<![a-záéíóú])([abcd])(?![a-záéíóú])/gi)].map(x => "abcd".indexOf(x[1].toLowerCase())).filter(i => i !== q.correcta && q.opciones[i]); if (l.length > 1) ok = (/incorrect|fals/i.test(ok) ? "Eran incorrectas: " : "Eran correctas: ") + l.map(i => q.opciones[i].trim()).join(" Y también: "); }
    else if (/^(todas|todos|ambas|ambos)\b[^.]*(incorrect|fals)|^ningun/i.test(ok)) ok += " Las descartadas eran: " + q.opciones.filter((o, i) => i !== q.correcta).join(" · ");
    else if (/^(todas|todos|ambas|ambos)\b/i.test(ok)) extra = q.opciones.filter((o, i) => i !== q.correcta).join(" · ");
    QA[q.id] = [q.pregunta.trim(), ok, esFalsa(q) && !generica(q.opciones[q.correcta] || "") ? 1 : 0, extra]; });
  /* preguntas oficiales cuyo párrafo no ha entrado en el cuerpo (tope de páginas): van a P&R y al test, aparte */
  const resto = banco.map(q => q.id).filter(i => !enlazadas.has(i));
  if (resto.length) { SEC.z = { t: "Otras preguntas oficiales (su párrafo no está arriba)", ids: resto }; h += "<h2 class=\"qa-fin\">Otras preguntas oficiales" + boton("z", resto) + "</h2>\n"; resto.forEach(i => enlazadas.add(i)); }
  const uno = id => { const q = QA[id]; return "<p>" + esc(q[0]) + ' <span class="a">→ ' + (q[2] ? "FALSO: " : "") + esc(q[1]) + (q[3] ? " (" + esc(q[3]) + ")" : "") + "</span></p>"; };
  const PYR = '<div class="qa" id="pyr"><div class="pyh">❓ PREGUNTAS Y RESPUESTAS OFICIALES (' + banco.length + ') · aparte, no cuentan en las páginas</div>' + Object.keys(SEC).filter(k => SEC[k].ids.length).map(k => "<p class=\"pyt\"><strong>" + esc(SEC[k].t) + "</strong></p>" + SEC[k].ids.filter(i => QA[i]).map(uno).join("")).join("") + "</div>";
  const todos = [...enlazadas];
  const nombre = String(E.titulo || E.nombre || "").replace(/<[^>]+>/g, "").replace(/^Tema \d+\s*[·.:—-]*\s*/i, "") || [...new Set(arts.map(a => a.norma).filter(Boolean))].map(x => x.split("—")[1] || x).slice(0, 1)[0] || "";
  const titular = nombre.replace(/^[0-9]+ *[—·:-] */, "").replace(/ con las respuestas.*$/i, "").trim();
  const J = o => JSON.stringify(o).replace(/</g, "\\u003c");
  const JS = `<script>
(function(){
 var QA=${J(QA)},SEC=${J(SEC)},F=${J(falsas)};
 window.CLAVE_VOZ_QA={QA:QA,SEC:SEC};
 function e(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
 function una(id){var q=QA[id];return '<p>'+e(q[0])+' <span class="a">→ '+(q[2]?'FALSO: ':'')+e(q[1])+(q[3]?' ('+e(q[3])+')':'')+'</span></p>';}
 function caja(tras,html){var s=tras.nextElementSibling;if(s&&s.className==='qa'){s.remove();}else{var d=document.createElement('div');d.className='qa';d.innerHTML=html;tras.after(d);}if(window.__reset)window.__reset();}
 document.addEventListener('click',function(ev){
  var b=ev.target.closest('button.bt');if(!b)return;ev.stopPropagation();
  if(b.dataset.k){caja(b.closest('h3'),SEC[b.dataset.k].ids.map(una).join(''));return;}
  if(b.id==='btnQ'){var s=document.getElementById('pyr');if(s){if(window.parent!==window)parent.postMessage({claveScroll:s.getBoundingClientRect().top+window.pageYOffset},'*');else s.scrollIntoView(true);}}
  if(b.id==='btnT'){caja(b.parentNode,F.map(function(f){return '<p><strong>'+e(f[0])+'</strong> · FALSO: <span class="a">'+e(f[1])+'</span></p>';}).join(''));}
  if(b.id==='btnP')window.print();
 },true);
 function ir(){var m=/[#&]q=([0-9a-z-]+)/.exec(location.hash);if(!m)return;
  var s=Array.prototype.find.call(document.querySelectorAll('[data-q]'),function(x){return x.dataset.q.split(',').indexOf(m[1])>=0;});if(!s)return;
  var el=s.closest('li,tr,h3')||s;document.querySelectorAll('.leyendo').forEach(function(x){x.classList.remove('leyendo')});el.classList.add('leyendo');
  if(window.parent!==window)parent.postMessage({claveScroll:el.getBoundingClientRect().top+window.pageYOffset},'*');else el.scrollIntoView({block:'center'});}
 window.addEventListener('load',function(){setTimeout(ir,900);});window.addEventListener('hashchange',ir);
})();
</script>`;
  const pagina = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema ${N} · Esquema clave</title>
<!--clave-v4: generado por prompts/herramientas/clave-v4.js; no editar a mano-->
${CSS_BASE}${EXTRA}<style>.pyh{font:800 16px system-ui;background:#17324d;color:#fff;border-radius:8px;padding:10px 14px;margin:18px 0 6px}.pyt{margin:12px 0 2px!important;background:#e8f0ff!important;border-color:#1d4ed8!important}@page{size:A4;margin:9mm}@media print{.qa-fin,#pyr{display:none!important}body{font-size:${process.env.CLAVE_FUENTE || 11.5}px;line-height:1.3}table{font-size:${process.env.CLAVE_FUENTE || 11.5}px}h2{font-size:14px}h3{font-size:12px}}</style></head><body>
<h1>Tema ${N} · ESQUEMA CLAVE${titular ? " — " + esc(titular) : ""}</h1>
<div class="leyenda">Entra lo que lleva <b>marca en tu temario</b> o <b>pregunta del banco oficial</b>. Letra negra con fondo = tu subrayado · <mark>letra roja</mark> lo que ha sido respuesta · <span class="am">recuadro rojo</span> límites y negaciones · <span class="ex">EXOF</span> <span class="as">✱</span> <span class="e">EX</span> <span class="r">R1</span> tus marcas · <span class="q rj">×4</span> veces preguntado (rojo: 3 o más, o EXOF)</div>
<div class="top"><a class="bt" target="_top" href="test-oficial-conocimiento.html#repasar=${todos.join(",")}&v=1">🧠 Test del esquema (${todos.length})</a><button class="bt pr" id="btnQ">❓ Preguntas y respuestas (${banco.length})</button><button class="bt" id="btnT">⚠ Opciones falsas (${falsas.length})</button><button class="bt" id="btnP">🖨 Imprimir</button></div>
${h}
${PYR}
<div id="aud"></div>
${MARCO}
${JS}
${COLOR}
<script src="${VOZ}"></script>
</body></html>
`;
  fs.writeFileSync(actual, [...pagina].filter(c => c.charCodeAt(0) >= 32 || c === "\n" || c === "\r" || c === "\t").join(""));   // sin caracteres de control
  fs.writeFileSync("clave-tests/t" + N + "-esq.js", "/* generado por prompts/herramientas/clave-v4.js; no editar a mano */\n(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[" + N + "]=" + JSON.stringify(todos) + ";\n");
  const marcadas = [...unidades.values()].filter(u => u.marcas.length || u.r.length);
  console.log("T" + N + " | oficiales " + banco.length + " enlazadas " + enlazadas.size + " | recolocadas " + recolocadas + " | a revisar " + dudosas.length + " | marcas " + marcadas.length + " dentro " + marcadas.filter(u => incl.has(u)).length + " | artículos " + nArts + "/" + arts.length + " párrafos " + nUnid + "/" + unidades.size + " | cuadros " + nCuadros + "+" + puestos);
  fs.writeFileSync(path.join(require("os").tmpdir(), "clave-v4-t" + N + "-revisar.json"), JSON.stringify({ dudosas, sinSitio, detalle }));
}
process.argv.slice(2).map(Number).filter(Boolean).forEach(genera);
