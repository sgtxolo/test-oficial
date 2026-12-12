/* RESUMEN DEL COMPAÑERO INTEGRADO (regla del usuario, 12/12/2026) — entre completar y solo-marcas.
   Cada línea del resumen de Teniente de la Fuente se pone LITERAL (sus palabras, su mayúscula) en el apartado que le corresponde del esquema,
   con NUESTROS colores (léxico sacado del propio esquema: una palabra = un color) y la etiqueta «📋 compañero». Nada de bloque aparte.
   Arriba hay un selector: Todo / Solo el mío / Solo el del compañero.
   Dónde va cada línea: (A) la fila del esquema que mejor la cubre → su norma y artículo; (B) si no, el párrafo del temario (temario.txt) que la contiene;
   (C) si no, el mismo sitio que la línea anterior. Si el artículo no tiene apartado en el esquema, se crea uno en su norma y en su orden.
   node t1-resumen.js "<ruta .docx>" [tema=1]                                                                                   */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DOCX = process.argv[2], TEMA = process.argv[3] || "3", P = "repaso-t" + TEMA + "-esquema-clave-nuevo.html", TMP = "tmp-t" + TEMA;
// ---------- 1) líneas del resumen ----------
const dir = path.join(TMP, "docx"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(DOCX, path.join(dir, "r.zip")); cp.execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${path.join(dir, "r.zip")}' -DestinationPath '${path.join(dir, "x")}' -Force"`);
const xml = fs.readFileSync(path.join(dir, "x", "word", "document.xml"), "utf8");
const TRAMITE = /^(HECHO EN|ENTRADA EN VIGOR|ENTRO EN VIGOR|ENTRÓ EN VIGOR|RATIFICACIONES? EN PODER|FIRMA Y RATIFICACION|El DEPOSITARIO)/i;
const TITULO = /^(TEMA \d+|3\.[1-2]\s)/i;
const CTX = [[/^3\.1\s/, "1", ""], [/^3\.2\s/, "2", ""]];
const paras = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(p => ({ t: [...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m => m[1]).join("").replace(/\s+/g, " ").trim(), num: +((p[0].match(/w:numId w:val="(\d+)"/) || [])[1] || 0) })).filter(x => x.t.length > 3);
/* docx de este tema: la CABECERA es un párrafo con numId 1 (o sin lista); los ELEMENTOS cortos son los párrafos de listas con otro numId. BUL = índices de cabecera (nuevo bloque). */
const todas = paras.map(x => x.t); const BUL = new Set(paras.map((x, i) => x.num <= 1 ? i : -1).filter(i => i >= 0));
const lineas = todas.filter(s => !TRAMITE.test(s) && !TITULO.test(s));
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MARCAS = /<span class="(?:q|as|e|ex|om|rsm|cmp-tag)[^"]*"[^>]*>[\s\S]*?<\/span>/g, txt = s => s.replace(MARCAS, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const STOP = new Set("para,como,esta,este,será,serán,podrá,podrán,deberá,sobre,entre,desde,hasta,ante,cuando,donde,cada,todo,toda,todos,todas,pero,tendrá,tendrán,siendo,haber,hacer,solo,sino,estos,estas,otros,otras,persona,personas,derecho,derechos".split(","));
const NUM = { 0: "cero", 6: "seis", 1: "uno", 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete", 8: "ocho", 9: "nueve", 10: "diez", 12: "doce", 15: "quince", 20: "veinte", 24: "veinticuatro", 30: "treinta", 72: "setenta", 180: "ciento" };
const tok = s => [...new Set(txt(s).replace(/\b(\d{1,3})\b/g, (m, n) => NUM[n] ? NUM[n] : m).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)))];
const cob = (set, otro) => { let c = 0; for (const w of set) if (otro.has(w)) c++; return set.size ? c / set.size : 0; };
// ---------- 2) estructura del esquema: normas, apartados, grupos «Art. N» ----------
let F = fs.readFileSync(P, "utf8"); const fin = F.indexOf("<h2>CUADROS") > 0 ? F.indexOf("<h2>CUADROS") : F.indexOf('<div class="qa"');
let cuerpo = F.slice(0, fin), cola = F.slice(fin);
const normaDe = h2 => { const m = txt(h2).match(new RegExp("^" + TEMA + "\\.(\\d+)")); return m ? m[1] : null; };
const artsDeTitulo = t => { const h = txt(t).split(" — ")[0].replace(/\s*·.*$/, ""); if (!/^Art[ií]culos?\s/i.test(h)) return []; const o = []; let r = h.replace(/^Art[ií]culos?\s/i, "").replace(/(\d+)\s+a\s+(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b; i++) o.push(String(i)); return " "; }); for (const m of r.matchAll(/(\d+)(?:\s+(bis|ter|quater))?/g)) o.push(m[1] + (m[2] ? " " + m[2] : "")); return o; };
const partes = cuerpo.split(/(?=<h2[ >]|<h3[ >])/); const secs = []; let norma = null;
partes.forEach((p, i) => { if (/^<h2/.test(p)) { norma = normaDe(p.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1]) || norma; return; } if (!/^<h3/.test(p)) return;
  const h3 = p.match(/<h3[^>]*>[\s\S]*?<\/h3>/)[0], tit = txt(h3.replace(/<(a|button|span)[\s\S]*?<\/\1>/g, "")).replace(/\s*·\s*R\d*.*$/, "");
  secs.push({ i, norma, h3, tit, arts: artsDeTitulo(tit) }); });
// filas del esquema (para ubicar por contenido)
const filas = []; secs.forEach((s, si) => { const p = partes[s.i]; let art = s.arts.length === 1 ? s.arts[0] : null;
  for (const m of p.matchAll(/<div class="artl">(?:Protocolo ([^·<]*)·\s*)?Art\. ([^<]*)<\/div>|<tr><td[^>]*>[\s\S]*?<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>|<li[^>]*>([\s\S]*?)<\/li>/g)) { if (m[2] !== undefined) { art = m[2].trim().toLowerCase(); continue; } const h = m[3] !== undefined ? m[3] : m[4]; filas.push({ si, norma: s.norma, art, set: new Set(tok(h)) }); } });
// ---------- 3) texto literal del tema (para saber de qué artículo habla una línea) ----------
const NORMAS_TXT = {}; const L = fs.readFileSync("prompts/temario-limpio/tema" + TEMA + "/temario.txt", "utf8").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").replace(/\r/g, "").split("\n");
const unidades = []; { let nm = null, proto = "", art = null, titArt = "", buf = [];
  const cierra = () => { if (art !== null && nm) { const t = buf.join(" ").slice(0, 12000).replace(/(\p{L})-\s+(\p{L})/gu, "$1$2").replace(/\s+/g, " ").trim(); unidades.push({ norma: nm, proto, art, tit: titArt, set: new Set(tok(t)), n: unidades.length }); } buf = []; };
  L.forEach((ln, i) => { if (i < 38) return; const mn = ln.trim().match(new RegExp("^" + TEMA + "\\.(\\d+)\\.\\s*[A-ZÁÉÍÓÚ]")); if (mn && !/\.{4,}/.test(ln)) { cierra(); nm = mn[1]; proto = ""; art = null; return; }
    const mp = ln.match(/^PROTOCOLO\s+(ADICIONAL|NÚMERO\s+\d+)/i); if (mp) { cierra(); proto = mp[1].replace(/NÚMERO\s+/i, "n.º ").replace(/ADICIONAL/i, "adicional"); art = null; return; }
    const md = ln.match(/^DISPOSICI[ÓO]N\s+(ADICIONAL|FINAL)\s+(PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA|SEXTA|ÚNICA)/i); if (md) { cierra(); art = ("disposición " + md[1] + " " + md[2]).toLowerCase(); titArt = ""; buf.push(ln); return; }
    const ma = ln.match(/^ART[ÍI]CULO\s+(\d+(?:\s*(?:bis|ter|quater))?)\.?\s*(.*)$/i); if (ma) { cierra(); art = ma[1].replace(/\s+/g, " ").toLowerCase(); titArt = (ma[2] || "").split(/\s{2,}/)[0].split(/\.(?:\s|\d)/)[0].replace(/\s*\bR\d+\b.*$/i, "").replace(/\.\s*$/, "").slice(0, 110); buf.push(ln); return; }
    if (art !== null) buf.push(ln); }); cierra(); }
// ---------- 4) colores (módulo compartido con cuadros-plazos) ----------
const { colorea } = require("./colorea-compa.js")(F);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// ---------- 5) dónde va cada línea ----------
const n3307 = true; const dest = []; let ant = null, ctx = null, ultArt = -1;
const numA = a => /^disp/.test(a) ? 0 : parseInt(a) + (/bis/.test(a) ? .5 : /ter/.test(a) ? .7 : 0);
const OVR = [[/^No será aplicable a los empleos de la ADMINISTRACION PUBLICA/, "2", "45"], [/^(Se fundamenta en los VALORES DE RESPETO|VALORES COMUNES en una sociedad)/, "1", "2"], [/^La UNION desarrollará con los PAISES VECINOS/, "1", "8"], [/^La UNION respetará el PRINCIPIO DE IGUALDAD DE SUS CIUDADANOS/, "1", "9"], [/^El funcionamiento de la UNION se basa en la DEMOCRACIA REPRESENTATIVA/, "1", "10"], [/^El PARLAMENTO elige a su PRESIDENTE Y A LA MESA/, "1", "14"], [/^(CONSEJO, ejercerá|Formado por un REPRESENTANTE DE CADA ESTADO|Se pronunciará por MAYORIA CUALIFICADA \(Al menos 55|CONSEJO DE ASUNTOS GENERALES|CONSEJO DE ASUNTOS EXTERIORES|COMITÉ DE REPRESENTANTES PERMANENTES|El CONSEJO se REUNIRA en PUBLICO|PRESIDENCIA de las FORMACIONES)/, "1", "16"], [/^El ALTO REPRESENTANTE presidirá el CONSEJO DE ASUNTOS EXTERIORES/, "1", "18"], [/^(TRIBUNAL DE JUSTICIA DE LA UNION EUROPEA, comprenderá|TRIBUNAL DE JUSTICIA, compuesto|TRIBUNAL GENERAL, dispondrá|Serán nombrados , de común|Se pronunciará:)/, "1", "19"], [/^Estados Miembros COOPERACION REFORZADA/, "1", "20"], [/^(Relaciones con TERCEROS PAISES|El CONSEJO Y LA COMISION, asistidos por el ALTO)/, "1", "21"]];   /* correcciones revisadas a ojo (T2) */
const palabras = l => l.split(/\s+/).length, mayus = l => !/[a-záéíóúñ]/.test(l);
const bloques = []; { let cur = null, c2 = null;
  for (const [li0, linea] of todas.entries()) { let es = false; for (const [re, nm, pr] of CTX) { const m = linea.match(re); if (m && TITULO.test(linea)) { c2 = { norma: nm, proto: pr.replace("$1", m[1] || "") }; cur = null; es = true; break; } } if (es || TRAMITE.test(linea) || TITULO.test(linea)) continue;
    if (cur && !BUL.has(li0) && cur.ctx === c2) cur.items.push(linea);   /* items = lista con otro numId */
    else { cur = { head: linea, items: [], ctx: c2 }; bloques.push(cur); } } }
// títulos sueltos seguidos (cabeceras de columnas de su tabla) -> un solo bloque; elementos idénticos seguidos -> «elemento ×n»
for (let i = bloques.length - 2; i >= 0; i--) { const A = bloques[i], B = bloques[i + 1]; if (!A.items.length && !B.items.length && palabras(A.head) <= 7 && palabras(B.head) <= 7 && A.ctx === B.ctx) { A.items.push(B.head); bloques.splice(i + 1, 1); } }
for (const bl of bloques) { const o = []; for (const it of bl.items) { const k = it.trim().toLowerCase(); const u = o.find(x => x.k === k); if (u) u.n++; else o.push({ k, t: it.trim(), n: 1 }); } bl.items = o.map(u => u.n > 1 ? u.t + " ×" + u.n : u.t); }
for (let bi = bloques.length - 1; bi >= 0; bi--) if (!bloques[bi].items.length && mayus(bloques[bi].head) && palabras(bloques[bi].head) <= 4) bloques.splice(bi, 1);   /* títulos de sección sueltos: no llevan contenido */
for (const bl of bloques) { ctx = bl.ctx; const texto = bl.head + " " + bl.items.join(" "); const set = new Set(tok(texto)); let t = null;
  if (set.size >= 1) {
    let bf = 0, bfi = -1; filas.forEach((f, i) => { if (ctx && (f.norma !== ctx.norma || ctx.proto)) return; const r = cob(set, f.set); if (r > bf) { bf = r; bfi = i; } });
    let bu = 0, bui = -1; unidades.forEach((u, i) => { if (ctx && (u.norma !== ctx.norma || (u.proto || "") !== ctx.proto)) return; let r = cob(set, u.set); if (numA(u.art) < ultArt - 0.1) r -= 0.25; if (/^disp/.test(u.art)) r -= 0.15;
      if (r > bu + 1e-9 || (Math.abs(r - bu) < 1e-9 && bui >= 0 && u.set.size < unidades[bui].set.size)) { bu = r; bui = i; } });
    if (bf >= 0.75 && filas[bfi].art) t = { norma: filas[bfi].norma, art: filas[bfi].art, proto: "" };
    else if (bu >= 0.4) { const u = unidades[bui]; t = { norma: u.norma, art: u.art, proto: u.proto, tit: u.tit }; }
    else if (bf >= 0.6 && filas[bfi].art) t = { norma: filas[bfi].norma, art: filas[bfi].art, proto: "" }; }
  if (t && ant && ant.norma === t.norma && (ant.proto || "") === (t.proto || "") && (n3307 && t.art === "307")) t = Object.assign({}, ant);   /* saltos atrás grandes = coincidencia falsa: se queda donde la línea anterior */
for (const [re, n, a] of OVR) if (re.test(bl.head) && ctx && ctx.norma === n) t = { norma: n, art: a, proto: "" };
  if (!t) t = ant && ant.norma === (ctx && ctx.norma) && (ant.proto || "") === ((ctx && ctx.proto) || "") ? Object.assign({}, ant) : null; if (!t) continue; ant = t; ultArt = numA(t.art); bl.t = t; bl.prev = (dest.length ? dest[dest.length - 1].bloque.head : ""); dest.push({ bloque: bl, t }); }
fs.writeFileSync(path.join(TMP, "resumen-bloques.json"), JSON.stringify(bloques.filter(x => x.t).map(x => ({ head: x.head, items: x.items, t: x.t, prev: x.prev || "" })), null, 1));
// ---------- 6) insertar ----------
const clave = t => t.norma + "|" + (t.proto || "") + "|" + t.art; const porClave = new Map(); for (const d of dest) { const k = clave(d.t); if (!porClave.has(k)) porClave.set(k, { t: d.t, lineas: [] }); porClave.get(k).lineas.push(d.bloque); }
const li = b => '<li class="cmp"><span class="cmp-tag">📋 compañero</span> <span class="cmp-head">' + colorea(b.head) + "</span>" + (b.items.length ? ' <span class="sbs">' + b.items.map(x => '<span class="sb">' + colorea(x) + "</span>").join("") + "</span>" : "") + "</li>";
const numArt = a => /^disp/.test(a) ? 9000 + (/final/.test(a) ? 100 : 0) : parseInt(a) + (/bis/.test(a) ? .5 : /ter/.test(a) ? .7 : /quater/.test(a) ? .8 : 0);
const ordProto = p => !p ? 0 : /adicional/.test(p) ? 1 : 1 + parseInt((p.match(/\d+/) || [0])[0]);
let creadas = 0, puestas = 0; const nuevas = [];
for (const { t, lineas: ls } of porClave.values()) {
  // apartado existente de esa norma que incluye el artículo (y no es de protocolo)
  const s = !t.proto && secs.find(x => x.norma === t.norma && (x.arts.includes(t.art) || (x.arts.length === 0 && false)));
  if (s) { let p = partes[s.i]; const lis = ls.map(li).join("\n");
    const rx = new RegExp('(<div class="artl">Art\\. ' + reEsc(t.art.replace(/ /g, " ")) + '</div>\\s*(?:<ul class="cl">[\\s\\S]*?</ul>\\s*|<table class="esq">[\\s\\S]*?</table>\\s*)*)', "i");
    if (s.arts.length === 1) { const cola2 = (p.match(/(\s*(?:<span data-q[^>]*><\/span>\s*)*)$/) || ["", ""])[1]; const base = p.slice(0, p.length - cola2.length);
      p = /<\/ul>\s*$/.test(base) ? base.replace(/<\/ul>\s*$/, "\n" + lis + "\n</ul>") + cola2 : base + '\n<ul class="cl">\n' + lis + "\n</ul>" + cola2; }
    else if (rx.test(p)) p = p.replace(rx, (m) => m + '<ul class="cl">\n' + lis + "\n</ul>\n"); else { const grupo = '<div class="artl">Art. ' + t.art + '</div>\n<ul class="cl">\n' + lis + "\n</ul>\n"; const gs = [...p.matchAll(/<div class="artl">Art\. ([^<]*)<\/div>/g)]; const sig = gs.find(g => numArt(g[1].trim().toLowerCase()) > numArt(t.art)); if (sig) p = p.slice(0, sig.index) + grupo + p.slice(sig.index); else p = p.replace(/(\s*(?:<span data-q[^>]*><\/span>\s*)?)$/, (m, z) => "\n" + grupo.trimEnd() + z); }
    partes[s.i] = p; puestas += ls.length; }
  else { nuevas.push({ t, ls }); } }
const antes = {};
// apartados nuevos (artículos que el esquema no traía, y protocolos): en su norma y en su orden
for (const { t, ls } of nuevas.sort((a, b) => ordProto(a.t.proto) - ordProto(b.t.proto) || numArt(a.t.art) - numArt(b.t.art))) {
  const u = unidades.find(x => x.norma === t.norma && x.art === t.art && x.proto === (t.proto || "")); const tit = ((t.proto ? "Protocolo " + t.proto + " — " : "") + (/^disp/.test(t.art) ? t.art.charAt(0).toUpperCase() + t.art.slice(1) : "Artículo " + t.art) + (u && /^[A-ZÁÉÍÓÚ]{3}/.test(u.tit || "") && u.tit.length > 6 ? " — " + (u.tit.charAt(0) + u.tit.slice(1).toLowerCase()).replace(/\b(corte|españa|estatuto|convenio|tribunal|asamblea consultiva|asamblea|consejo de europa|consejo|comité de ministros|comité|estados?|gran sala|protocolo)\b/gi, m => m.charAt(0).toUpperCase() + m.slice(1).toLowerCase()) : "")).replace(/\s+/g, " ");
  const bloque = "<h3>" + esc(tit.replace(/\s+\S*R\d+\S*$/i, "")) + ' <span class="rsm">📋 compañero</span></h3>\n<ul class="cl">\n' + ls.map(li).join("\n") + "\n</ul>\n";
  // posición: detrás del apartado de esa norma con el artículo más cercano por debajo (los protocolos, al final de la norma); si no hay, delante del primero
  const misma = secs.filter(x => x.norma === t.norma); const kNew = ordProto(t.proto) * 1000 + numArt(t.art); const kx = x => (x.tit.match(/^Protocolo/) ? 1000 : 0) + Math.min(...(x.arts.length ? x.arts.map(numArt) : [9999]));
  let pred = null; if (t.proto) { const hp = partes.findIndex(x => /^<h2[^>]*>\s*PROTOCOLOS?\b/i.test(x)); pred = hp >= 0 ? { i: hp } : misma[misma.length - 1]; } else for (const x of misma) { if (kx(x) <= kNew && (!pred || kx(x) >= kx(pred))) pred = x; }
  if (pred) partes[pred.i] = partes[pred.i].replace(/(\s*)$/, "\n" + bloque + "$1"); else if (misma[0]) (antes[misma[0].i] = antes[misma[0].i] || []).push(bloque); else cola = bloque + cola;
  creadas++; puestas += ls.length; }
for (const k in antes) partes[k] = antes[k].join("") + partes[k];
F = partes.join("") + cola;
// ---------- 7) CSS, selector y script ----------
const CSS = ".cmp-tag{display:inline-block;margin-right:6px;padding:0 6px;border-radius:9px;background:#e8eefb;color:#1d4ed8;font:700 10px system-ui;border:1px solid #9db4ee;white-space:nowrap}.rsm{display:inline-block;margin-left:6px;padding:0 6px;border-radius:9px;background:#e8eefb;color:#1d4ed8;font:700 10px system-ui;border:1px solid #9db4ee;white-space:nowrap}li.cmp{border-left:3px solid #3b82f6;padding-left:6px}.cmp-head{font-size:.97em}.sbs{display:block;margin:3px 0 2px 10px}.sb{display:inline-block;margin:2px 4px 2px 0;padding:1px 8px;border:1px solid #cdd8e5;border-radius:10px;background:#fff;font-size:.93em}#vistas{margin:8px 0;padding:6px 10px;border:2px solid #3b82f6;border-radius:10px;background:#eef4ff;font:600 13px system-ui}#vistas button{margin:0 3px;padding:4px 10px;border:1px solid #3b82f6;border-radius:14px;background:#fff;color:#1d4ed8;font:700 12px system-ui;cursor:pointer}#vistas button.on{background:#1d4ed8;color:#fff}body.v-mio li.cmp{display:none}body:not(.v-cmp):not(.v-mio) li.cmp.dup{display:none}body.v-cmp ul.cl>li:not(.cmp),body.v-cmp table.esq>tbody>tr,body.v-cmp table.esq>tr{display:none}.vh{display:none!important}@media print{#vistas{display:none}}";
const BAR = '<div id="vistas">Ver: <button data-v="todo" class="on">Todo (mío + lo nuevo del compañero)</button><button data-v="mio">Solo el mío</button><button data-v="cmp">Solo el del compañero</button></div>';
const JS = "<script>(function(){var K='clave-vista-t" + TEMA + "';function vis(li,v){var c=li.classList.contains('cmp'),d=li.classList.contains('dup');return v==='cmp'?c:v==='mio'?!c:(!c||!d)}\n"
 + "function filas(e){var o=[];if(e.matches&&e.matches('li,tr'))o.push(e);if(e.querySelectorAll)[].push.apply(o,e.querySelectorAll('li,tr'));return o}\n"
 + "function aplica(v){document.body.classList.remove('v-mio','v-cmp');if(v!=='todo')document.body.classList.add('v-'+v);document.querySelectorAll('#vistas button').forEach(function(b){b.classList.toggle('on',b.dataset.v===v)});document.querySelectorAll('.vh').forEach(function(e){e.classList.remove('vh')});\n"
 + "[].slice.call(document.querySelectorAll('h3')).forEach(function(h){var seg=[h],n=h.nextElementSibling;while(n&&!/^H[23]$/.test(n.tagName)&&!(n.classList&&n.classList.contains('qa'))){seg.push(n);n=n.nextElementSibling}\n"
 + "var tiene=false,grupo=[];function cierra(){if(grupo.length>1){var ok=grupo.some(function(e){return filas(e).some(function(r){return vis(r,v)})});if(!ok)grupo.forEach(function(e){e.classList.add('vh')})}}\n"
 + "seg.slice(1).forEach(function(e){if(e.classList&&e.classList.contains('artl')){cierra();grupo=[e]}else grupo.push(e);if(filas(e).some(function(r){return vis(r,v)}))tiene=true});cierra();if(!tiene)seg.forEach(function(e){e.classList.add('vh')})})}\n"
 + "var bar=document.getElementById('vistas');if(bar){bar.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;try{localStorage.setItem(K,b.dataset.v)}catch(e){}aplica(b.dataset.v)});var g='todo';try{g=localStorage.getItem(K)||'todo'}catch(e){}setTimeout(function(){aplica(g)},1200)}})();</script>";
if (!/id="vistas"/.test(F)) { F = F.replace(/(<div id="nbanco"[\s\S]*?<\/div>)/, (m) => m + "\n" + BAR); if (!/id="vistas"/.test(F)) F = F.replace("</h1>", "</h1>\n" + BAR); F = F.replace("</style></head>", () => CSS + "</style></head>"); F = F.replace("</body>", () => JS + "\n</body>"); }
fs.writeFileSync(P, F);
console.log("líneas del resumen", lineas.length, "| colocadas", puestas, "| apartados nuevos creados", creadas);
