/* Auditoría de los esquemas clave (solo lectura, 3/12/2026). Uso: node prompts/herramientas/auditoria-clave.js [N ...] > salida.json\n   Comprueba por tema: técnica de la página, lectura del narrador (clave-voz.js) y enlace pregunta oficial → línea del esquema. */
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
process.chdir(ROOT);
const TEST = fs.readFileSync("test-oficial-conocimiento.html", "utf8");
const BS = String.fromCharCode(92);

function cargarPreguntas(tema) {
  const res = new Map(); const re = new RegExp('\\{"id":"' + tema + '-[^"]*"', "g"); let m;
  while ((m = re.exec(TEST))) {
    let d = 0, inS = false, esc = false, j = m.index;
    for (; j < TEST.length; j++) { const c = TEST[j]; if (inS) { if (esc) esc = false; else if (c === BS) esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === "{") d++; else if (c === "}") { d--; if (d === 0) break; } }
    try { const q = JSON.parse(TEST.slice(m.index, j + 1)); if (q.opciones) res.set(q.id, q); } catch (e) {}
  }
  return [...res.values()];
}
const desent = s => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const norm = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, " ").trim();
const STOP = new Set("para como esta este estos estas sobre entre desde hasta cuando donde segun sera seran podra podran todos todas cada otro otra otros otras".split(" "));
const words = t => [...new Set(norm(t).split(" ").filter(w => (w.length >= 4 || /^\d+$/.test(w)) && !STOP.has(w)))];
const cubre = (op, texto) => { const w = words(op); if (!w.length) return 1; const s = new Set(words(texto)); return w.filter(x => s.has(x)).length / w.length; };

/* mini DOM */
const VOID = new Set(["br", "img", "hr", "input", "meta", "link"]);
function parse(html) {
  const root = { tag: "root", ch: [], at: "" }; const pila = [root];
  for (const x of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (x[5] !== undefined) { pila[pila.length - 1].ch.push({ txt: desent(x[5]) }); continue; }
    if (!x[2]) continue;
    const tag = x[2].toLowerCase();
    if (x[1]) { for (let k = pila.length - 1; k > 0; k--) if (pila[k].tag === tag) { pila.length = k; break; } continue; }
    const n = { tag, at: x[3], ch: [], par: pila[pila.length - 1] }; pila[pila.length - 1].ch.push(n);
    if (!VOID.has(tag) && !x[4]) pila.push(n);
  }
  return root;
}
const cls = n => ((n.at.match(/class="([^"]*)"/) || [])[1] || "").split(/\s+/);
function texto(n, skip) { if (n.txt !== undefined) return n.txt; if (skip && skip(n)) return ""; return n.ch.map(c => texto(c, skip)).join(" "); }
const SKIPL = n => n.tag === "ul" || n.tag === "button" || n.tag === "script" || ["bt", "om", "q", "e", "as", "r", "ex"].some(c => cls(n).includes(c));
const limpio = n => texto(n, SKIPL).replace(/\s+/g, " ").trim();
const completo = n => texto(n, x => x.tag === "button" || x.tag === "script" || cls(x).includes("bt") || cls(x).includes("om")).replace(/\s+/g, " ").trim();
function todos(n, f, out = []) { if (n.tag && f(n)) out.push(n); for (const c of n.ch || []) if (c.tag) todos(c, f, out); return out; }

function habla(t) {
  return t.replace(/[✱⚠▲🎯❓🧠🖨]/g, " ").replace(/[123].º/g, "primero,")
    .replace(/(\d+)\/(\d{4})/g, "$1 barra $2").replace(/\barts\./gi, "artículos").replace(/\bart\./gi, "artículo")
    .replace(/(\d+)\.([a-zñ])\)/g, "$1 letra $2").replace(/≠/g, " distinto de ").replace(/≥/g, " al menos ").replace(/→/g, ", ").replace(/×/g, " por ")
    .replace(/\s*·\s*/g, ", ").replace(/\s+([,.;:])/g, "$1").replace(/\s+/g, " ").trim();
}

function audita(N) {
  const f = "repaso-t" + N + "-esquema-clave-nuevo.html";
  const H = fs.readFileSync(f, "utf8");
  const R = { tema: N, bytes: H.length, tecnico: [], enlace: {}, lectura: {}, ejemplos: {} };
  const ej = (k, v) => { (R.ejemplos[k] = R.ejemplos[k] || []).length < 6 && R.ejemplos[k].push(v); };
  /* ---- técnico ---- */
  const ctl = (H.match(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g) || []).length; if (ctl) R.tecnico.push("caracteres de control: " + ctl);
  [...H.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); } catch (e) { R.tecnico.push("script " + i + " no compila: " + e.message); } });
  const tit = (H.match(/<title>([^<]*)/) || [])[1] || ""; if (!new RegExp("Tema " + N + "\\b").test(tit)) R.tecnico.push("título sin «Tema " + N + "»: " + tit);
  for (const t of ["table", "ul", "li", "tr", "h2", "h3"]) { const a = (H.match(new RegExp("<" + t + "[ >]", "g")) || []).length, b = (H.match(new RegExp("</" + t + ">", "g")) || []).length; if (a !== b) R.tecnico.push("etiquetas <" + t + "> sin cerrar: " + a + " abiertas / " + b + " cerradas"); }
  if (/undefined|NaN|\[object/.test(H.replace(/<script[\s\S]*?<\/script>/g, ""))) R.tecnico.push("aparece «undefined/NaN/[object» en el texto visible");
  const cuerpo = H.slice(H.indexOf("<body"));
  const ini = cuerpo.indexOf("<h2");
  const fin = (() => { const a = cuerpo.indexOf('<div id="aud"'); return a > 0 ? a : cuerpo.length; })();
  const dom = parse(cuerpo);
  const arbol = todos(dom, n => ["h2", "h3", "li", "tr"].includes(n.tag) && !(todos({ ch: [n] }, x => false), false));
  /* ---- banco oficial ---- */
  const banco = cargarPreguntas(N).filter(q => !/-ia-/.test(q.id)); const porId = new Map(banco.map(q => [q.id, q]));
  R.enlace.oficiales = banco.length;
  /* ---- recorrer en orden de lectura ---- */
  const items = []; let h2 = "", h3 = "", art = 0; const idsEnlace = new Map(); const secciones = [];
  let h3Actual = null, h2Actual = null;
  for (const el of arbol) {
    if (el.tag === "h2") { h2 = limpio(el); h2Actual = { h2, h3s: [], n: 0 }; secciones.push(h2Actual); items.push({ t: habla(h2), tag: "h2" }); h3Actual = null; continue; }
    if (el.tag === "h3") { art++; h3 = limpio(el); h3Actual = { h3, items: 0, el }; if (h2Actual) h2Actual.h3s.push(h3Actual); else { h2Actual = { h2: "(sin h2)", h3s: [h3Actual] }; secciones.push(h2Actual); } items.push({ t: habla(h3), tag: "h3", h3 }); continue; }
    if (el.tag === "tr") { const ths = el.ch.filter(c => c.tag === "th"), tds = el.ch.filter(c => c.tag === "td"); if (ths.length > 1) continue; }
    let txt;
    if (el.tag === "tr") {
      const ths = el.ch.filter(c => c.tag === "th"), tds = el.ch.filter(c => c.tag === "td");
      if (ths.length === 1) txt = limpio(ths[0]); else txt = tds.map(limpio).join(". ");
    } else txt = limpio(el);
    const crudo = txt;
    txt = habla(txt.replace(/^(\d+(?: bis)?)\.\s+/, "Apartado $1. ").replace(/^([a-zñ])\)\s*/, "Letra $1. "));
    if (txt.length < 2) continue;
    if (h3Actual) h3Actual.items++;
    items.push({ t: txt, tag: el.tag, crudo, h3, h2 });
    /* enlaces */
    const comp = completo(el); const secKey = h3Actual || h2Actual; if (secKey) secKey.sec = (secKey.sec || "") + " " + comp;
    for (const q of todos(el, n => n.at && /data-q="/.test(n.at))) { const ids = (q.at.match(/data-q="([^"]*)"/) || [])[1].split(",").filter(Boolean); ids.forEach(id => { if (!idsEnlace.has(id)) idsEnlace.set(id, []); idsEnlace.get(id).push({ txt: comp, h3, h2, sk: secKey }); }); }
  }
  R.lectura.items = items.length; R.lectura.h2 = secciones.length; R.lectura.h3 = items.filter(i => i.tag === "h3").length;
  R.lectura.palabras = items.reduce((s, i) => s + i.t.split(/\s+/).length, 0);
  /* ---- chequeos de lectura ---- */
  const cnt = {}; const suma = (k, v) => { cnt[k] = (cnt[k] || 0) + 1; if (v) ej(k, v); };
  let prev = null; let ultN = null, ultL = null, ultH3 = null;
  for (const it of items) {
    if (it.tag === "h2" || it.tag === "h3") { ultN = null; ultL = null; prev = it; continue; }
    const body = it.t.replace(/^(Apartado \d+(?: bis)?\.|Letra [a-zñ]\.)\s*/, "");
    if (/^[a-zñáéíóú]/.test(body) && !/^(Letra|Apartado|artículos? \d|artículo [a-z]+|primero|segundo|tercero)/.test(body) && !/^[a-z]{1,4}\)/.test(body)) suma("empieza en minúscula (frase cortada)", it.h3 + " » " + it.t.slice(0, 90));
    if (/(^|\s)(\*|#|§|≈|±|_{2,})/.test(it.t)) suma("símbolo que la voz lee mal", it.t.slice(0, 90));
    if (/&[a-z]+;|<|>/.test(it.t)) suma("resto de HTML en el texto", it.t.slice(0, 90));
    if (/\.\.\.|…/.test(it.t)) suma("puntos suspensivos / hueco", it.t.slice(0, 90));
    if (/\b[A-ZÁÉÍÓÚ]{2,}\b\.[A-Z]/.test(it.t)) suma("siglas con puntos", it.t.slice(0, 90));
    if (it.t.length > 650) suma("línea muy larga (>650 car.)", it.h3 + " » " + it.t.length + " car.");
    if (it.t.length < 12) suma("línea muy corta (<12 car.)", it.h3 + " » " + it.t);
    if (prev && prev.t === it.t && prev.tag === it.tag) suma("línea repetida seguida", it.t.slice(0, 80));
    if (/^artículo \d+/i.test(it.t) && it.h3 && /^Art/i.test(it.h3)) suma("la línea repite «artículo N» que ya dijo el título", it.h3.slice(0,50) + " » " + it.t.slice(0,50));
    if (/^(\(…\)|…)\s*$/.test(it.t.trim())) suma("línea que es solo «(…)»", it.h3);
    if (/\b(con|de|a los|del|en) (…|\.{2,})/.test(it.t)) suma("hueco (…) dentro de una frase (la voz no dice qué falta)", it.t.slice(0,90));
    const mN = it.t.match(/^Apartado (\d+)/), mL = it.t.match(/^Letra ([a-zñ])\./);
    if (mN) { if (ultH3 === it.h3 && ultN !== null && +mN[1] > ultN + 1) suma("salto de apartados (se omiten sin avisar)"); else if (ultH3 === it.h3 && ultN !== null && +mN[1] < ultN) suma("apartados fuera de orden", it.h3 + " » " + ultN + "→" + mN[1]); ultN = +mN[1]; ultL = null; }
    if (mL) { const c = mL[1].charCodeAt(0); if (ultL !== null && ultH3 === it.h3 && c > ultL + 1) suma("salto de letras (se omiten sin avisar)"); ultL = c; } else if (!mN) ultL = null;
    if (it.tag === "li" || it.tag === "tr") { if (ultH3 !== it.h3) { ultN = null; ultL = null; } ultH3 = it.h3; }
    if (/^(Letra [a-zñ]\.)\s*$/.test(it.t)) suma("letra sin texto", it.h3);
    prev = it;
  }
  for (const s of secciones) { if (!s.h3s.length && s.h2 !== "(sin h2)") suma("título h2 sin ningún artículo debajo", s.h2); for (const h of s.h3s) if (!h.items) suma("artículo (h3) sin contenido debajo", h.h3); }
  const hv = new Map(); items.filter(i => i.tag === "h3").forEach(i => { hv.set(i.h3, (hv.get(i.h3) || 0) + 1); }); for (const [k, v] of hv) if (v > 1) suma("cabecera h3 repetida", k + " ×" + v);
  /* h3 con arts fuera de orden dentro de una norma */
  
  const freq = new Map(); for (const it of items) for (const w of it.t.toLowerCase().match(/[a-záéíóúñü]{3,}/g) || []) freq.set(w, (freq.get(w) || 0) + 1);
  for (const it of items) { if (it.tag === "h2" || it.tag === "h3") continue; const b = it.t.replace(/^(Apartado d+(?: bis)?.|Letra [a-zñ].)s*/, ""); const w = (b.match(/^([a-záéíóúñü]{3,})/) || [])[1]; if (w && freq.get(w) === 1 && !/^(primero|segundo|tercero)/.test(w)) suma("texto cortado por el principio (empieza a media palabra)", (it.h3 || it.h2 || "").slice(0, 40) + " » " + it.t.slice(0, 100)); }
  for (const it of items) if (/(^|[^a-z])(data-[a-z]+=|class=)/.test(it.t)) suma("fuga de código HTML en el texto", it.t.slice(0, 100));
  for (const s of secciones) for (const h of s.h3s) if (!h.h3) suma("título h3 vacío (solo botones)", s.h2.slice(0, 50));
  R.lectura.avisos = cnt;
  /* ---- enlace con el banco oficial ---- */
  const esFalsa = q => /incorrect|fals|no es correct|no es ciert|\bNO\b|excepto/.test(q.pregunta.slice(-220));
  const generica = o => /^(todas|todos|ambas|ambos|ningun|(las? )?(respuestas? |opciones? )?[abcd] y )/i.test(o.trim());
  let sinEnlace = [], flojos = [], sinNum = [], ok = 0, fantasma = [], numDistinto = [];
  for (const q of banco) {
    const enl = idsEnlace.get(q.id);
    if (!enl) { sinEnlace.push(q.id); continue; }
    const okTxt = q.opciones[q.correcta] || ""; const falsa = esFalsa(q), gen = generica(okTxt);
    const lila = ((q.explicacion || "").match(/ref-norma">([^<]*)/) || [])[1] || "";
    const num = (lila.match(/art[^\d]{0,12}(\d+)/i) || [])[1];
    let mejor = 0, quien = "", snip = "";
    for (const e of enl) {
      let c;
      const ctx = e.txt + " " + e.h3 + " " + ((e.sk && e.sk.sec) || "");
      if (!falsa && !gen) { const w = words(okTxt); c = w.length >= 2 ? cubre(okTxt, ctx) : 0.5 * (w.length ? cubre(okTxt, ctx) : 1) + 0.5 * cubre(q.pregunta.replace(/^.*?(. )/, ""), ctx); }
      else { const otras = q.opciones.filter(o => !generica(o)); c = otras.length ? otras.reduce((s, o) => s + cubre(o, ctx), 0) / otras.length : 1; }
      if (c > mejor) { mejor = c; quien = e.h3; snip = e.txt.slice(0, 220); }
    }
    if (!falsa && !gen ? mejor < 0.5 : mejor < 0.4) flojos.push({ snip, tipo: falsa?"incorrecta":gen?"generica":"directa", id: q.id, cob: +mejor.toFixed(2), donde: quien, resp: okTxt.slice(0, 80), pregunta: q.pregunta.slice(0, 80) }); else ok++;
    if (num && !enl.some(e => new RegExp("(?:art|Artículo)[^0-9]{0,14}" + num + "(?![0-9])", "i").test(e.h3 + " " + e.txt.slice(0, 40)))) numDistinto.push({ id: q.id, lila: lila.slice(0, 70), donde: enl[0].h3.slice(0, 60) });
  }
  for (const id of idsEnlace.keys()) if (!porId.has(id) && !/-ia-/.test(id)) fantasma.push(id);
  R.enlace.enlazadas = banco.length - sinEnlace.length; R.enlace.sinEnlace = sinEnlace; R.enlace.cobOk = ok; R.enlace.flojos = flojos; R.enlace.idsInexistentes = fantasma; R.enlace.citaOtroArticulo = numDistinto.length; R.enlace.citaOtroArticuloEj = numDistinto.slice(0, 8);
  /* P&R/trampas: QA y SEC del script */
  const mq = H.match(/var QA=(\{[\s\S]*?\}),SEC=(\{[\s\S]*?\}),F=(\[[\s\S]*?\]);\n/);
  if (mq) { try { const QA = JSON.parse(mq[1]), SEC = JSON.parse(mq[2]); R.enlace.paresPR = Object.keys(QA).length; const sinQA = [...idsEnlace.keys()].filter(i => !QA[i] && !/-ia-/.test(i)); R.enlace.enlaceSinPR = sinQA.length; let vacias = 0, ptr = 0; for (const [id, v] of Object.entries(QA)) { if (!v[0] || !v[1]) vacias++; if (/_{3,}/.test(v[0]) === false && /\b___\b/.test(v[1])) ptr++; } R.enlace.PRvacias = vacias; R.enlace.trampasFalsas = JSON.parse(mq[3]).length; const sc = Object.values(SEC).filter(s => s.ids.length).length; R.enlace.articulosConPR = sc; } catch (e) { R.tecnico.push("QA/SEC no parseable: " + e.message); } } else R.tecnico.push("sin bloque QA/SEC (P&R no funcionará)");
  /* test esq: coherencia tN-esq.js */
  try { const s = fs.readFileSync("clave-tests/t" + N + "-esq.js", "utf8"); const ids = (s.match(/"[0-9]+-[^"]+"/g) || []).map(x => x.slice(1, -1)); R.enlace.esqIds = ids.length; const aus = ids.filter(i => !idsEnlace.has(i)); R.enlace.esqSinEnlazar = aus.length; } catch (e) { R.tecnico.push("sin clave-tests/t" + N + "-esq.js"); }
  R.enlace.sinNumeracionNota = undefined;
  return R;
}
const args = process.argv.slice(2).map(Number); const lista = args.length ? args : Array.from({ length: 27 }, (_, i) => i + 1);
const out = lista.map(n => { try { return audita(n); } catch (e) { return { tema: n, error: e.stack }; } });
console.log(JSON.stringify(out, null, 1));
