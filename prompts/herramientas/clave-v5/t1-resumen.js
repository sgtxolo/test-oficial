/* T1, paso 2 bis (entre completar y solo-marcas): TODO lo que cita el resumen del compañero (Teniente de la Fuente) tiene que estar.
   Etapa 1: cada línea del resumen se busca (por apartado y contexto, similitud de palabras clave, no frase exacta) entre TODAS las filas del esquema
   completo (antes de quitar las sin marca); la fila que mejor la cubre se marca «📋 resumen» y solo-marcas ya no la quita.
   Las líneas sin fila equivalente se guardan en tmp-t1/resumen-sin-fila.json (etapa 2: sacarlas del texto literal del tema).
   node t1-resumen.js "<ruta .docx>" [umbral=0.6]                                                                     */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DOCX = process.argv[2], UMBRAL = +(process.argv[3] || 0.6), P = "repaso-t1-esquema-clave-nuevo.html", TMP = "tmp-t1";
const dir = path.join(TMP, "docx"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(DOCX, path.join(dir, "r.zip")); cp.execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${path.join(dir, "r.zip")}' -DestinationPath '${path.join(dir, "x")}' -Force"`);
const xml = fs.readFileSync(path.join(dir, "x", "word", "document.xml"), "utf8");
/* trámite de firma/ratificación/entrada en vigor/fechas: el usuario pidió quitarlo (12/12/2026) */
const TRAMITE = /^(HECHO EN|ENTRADA EN VIGOR|ENTRO EN VIGOR|ENTRÓ EN VIGOR|RATIFICACIONES? EN PODER|FIRMA Y RATIFICACION|El DEPOSITARIO|ENTRADA EN VIGOR,)/i;
const lineas = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(p => [...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m => m[1]).join("").replace(/\s+/g, " ").trim()).filter(s => s.length > 12).filter(s => !TRAMITE.test(s));
const MARCAS = /<span class="(?:q|as|e|ex|om|rsm)[^"]*"[^>]*>[\s\S]*?<\/span>/g, txt = s => s.replace(MARCAS, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const STOP = new Set("para,como,esta,este,será,serán,podrá,podrán,deberá,sobre,entre,desde,hasta,ante,cuando,donde,cada,todo,toda,todos,todas,pero,tendrá,tendrán,siendo,haber,hacer,solo,sino,estos,estas,otros,otras,persona,personas,derecho,derechos".split(","));
const tok = s => [...new Set(txt(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)))];
let F = fs.readFileSync(P, "utf8"); const fin = F.indexOf("<h2>CUADROS"), cuerpo = fin > 0 ? F.slice(0, fin) : F;
const RX = /(<tr><td[^>]*>[\s\S]*?<\/td><td[^>]*>)([\s\S]*?)(<\/td><\/tr>)|(<li[^>]*>)([\s\S]*?)(<\/li>)/g;
const filas = []; for (const m of cuerpo.matchAll(RX)) { const html = m[2] !== undefined ? m[2] : m[5]; filas.push({ ini: m.index, len: m[0].length, html, set: new Set(tok(html)), marcado: /class="(?:as|e|ex)"/.test(html), lead: /class="intro"/.test(m[0].slice(0, 80)) || /<td class="intro"/.test(m[0]) }); }
const mejor = (set) => { let b = 0, bi = -1; filas.forEach((f, i) => { let c = 0; for (const w of set) if (f.set.has(w)) c++; const r = c / set.size; if (r > b) { b = r; bi = i; } }); return [b, bi]; };
let ya = 0, marcadas = 0, sinFila = []; const poner = new Set();
for (const l of lineas) { const set = new Set(tok(l)); if (set.size < 3) continue; const [b, i] = mejor(set);
  if (b >= UMBRAL) { const f = filas[i]; if (f.marcado || f.lead && false) ya++; else { if (!poner.has(i)) { poner.add(i); marcadas++; } } } else sinFila.push({ linea: l, mejor: +b.toFixed(2) }); }
// aplicar de atrás adelante para no mover posiciones
for (const i of [...poner].sort((a, b) => b - a)) { const f = filas[i]; const seg = cuerpo.slice(f.ini, f.ini + f.len); const nuevo = seg.replace(/(<\/td><\/tr>|<\/li>)$/, ' <span class="rsm">📋 resumen</span>$1'); F = F.slice(0, f.ini) + nuevo + F.slice(f.ini + f.len); }
if (!/\.rsm\{/.test(F)) F = F.replace("</style></head>", () => ".rsm{display:inline-block;margin-left:6px;padding:0 6px;border-radius:9px;background:#e8eefb;color:#1d4ed8;font:700 10px system-ui;border:1px solid #9db4ee;white-space:nowrap}</style></head>");
fs.writeFileSync(P, F); fs.writeFileSync(path.join(TMP, "resumen-sin-fila.json"), JSON.stringify(sinFila, null, 1));
console.log("líneas del resumen", lineas.length, "| ya con marca tuya", ya, "| filas marcadas «📋 resumen» (ya existían, sin marca)", marcadas, "| sin fila equivalente (etapa 2)", sinFila.length);

/* ---------- ETAPA 2: las líneas del resumen sin fila equivalente se sacan del TEXTO LITERAL del tema (prompts/temario-limpio/tema1/temario.txt) ----------
   Se localiza el párrafo del tema que contiene sus palabras clave (≥ umbral) y se añade como fila literal «📋 resumen», agrupado por norma y por artículo.   */
{
  const TXT = "prompts/temario-limpio/tema" + (process.argv[4] || "1") + "/temario.txt";
  const L = fs.readFileSync(TXT, "utf8").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").split("\n");
  const NORMAS = [["lo", /^1\.1\.\s*L\s?EY ORGÁNICA 18\/2003/, "1.1 — LO 18/2003 de cooperación con la Corte Penal Internacional"], ["carta", /^CARTA DE LOS DERECHOS FUNDAMENTALES/, "1.2 — Carta de los Derechos Fundamentales de la UE"], ["cde", /^1\.3\.\s*E\s?STATUTO DEL CONSEJO DE EUROPA/, "1.3 — Estatuto del Consejo de Europa"], ["cedh", /^CONVENIO PARA LA PROTECCI/, "1.4 — Convenio Europeo de Derechos Humanos y protocolos"], ["roma", /^1\.5\.\s*E\s?STATUTO DE ROMA/, "1.5 — Estatuto de Roma"], ["acuerdo", /^ACUERDO SOBRE PRIVILEGIOS/, "1.6 — Acuerdo sobre privilegios e inmunidades de la CPI"]];
  let norma = null, proto = "", art = null, titulo = "", buf = []; const unidades = [];
  const cierra = () => { if (art !== null && norma) { const t = buf.join(" ").replace(/(\p{L})-\s+(\p{L})/gu, "$1$2").replace(/\s+/g, " ").trim(); const cuerpo = t.replace(/^ARTÍCULO\s+\d+\s*(?:bis|ter|quater)?\.?\s*/i, ""); const partes = cuerpo.split(/(?<=[.;:])\s+(?=\d{1,2}\.\s+[A-ZÁÉÍÓÚ¿«])/);
      partes.forEach((p, i) => { const m = p.match(/^(\d{1,2})\.\s+/); unidades.push({ norma, proto, art, orden: unidades.length, num: m ? m[1] + "." : "", texto: p.replace(/^(\d{1,2})\.\s+/, "").replace(/^([a-z]\)\s+)?([B-NP-XZÁÉÍÓÚ])\s([a-záéíóúñ]{2,})/, "$1$2$3").trim(), titulo: art + " " + (i ? "" : "") }); }); } buf = []; };
  L.forEach((ln, i) => { if (i < 38) return; { const mn = ln.trim().match(/^1\.([1-6])\.\s*[A-ZÁÉÍÓÚ]/); if (mn && !/\.{4,}/.test(ln)) { cierra(); norma = NORMAS[+mn[1] - 1][0]; proto = ""; art = null; return; } }
    const mp = ln.match(/^PROTOCOLO\s+(ADICIONAL|NÚMERO\s+\d+)/i); if (mp) { cierra(); proto = mp[1].replace(/NÚMERO\s+/i, "n.º ").replace(/ADICIONAL/i, "adicional"); art = null; return; }
    const ma = ln.match(/^ART[ÍI]CULO\s+(\d+(?:\s*(?:bis|ter|quater))?)/i); if (ma) { cierra(); art = ma[1].replace(/\s+/g, " ").toLowerCase(); buf.push(ln); return; }
    if (art !== null) buf.push(ln); });
  cierra();
  // cada párrafo se parte en frases/letras; se busca la ventana más corta de frases seguidas que contenga las palabras clave de la línea
  const limpia = t => t.replace(/\s*(?:\d+\s*\|\s*)?Todos los derechos reservados\.\s*©\s*academiaprefortia\.com\s*(?:\|\s*\d+)?/g, " ").replace(/\.(\d{1,2})(?=\s+[a-z]\))/g, ".").replace(/(»|\))(\d{1,2})(?=[:\s])/g, "$1").replace(/\s*\d+\s*\|\s*Todos los derechos reservados\.\s*©\s*academiaprefortia\.com/g, " ").replace(/TEMARIO DE ASCENSO A OFICIAL|\bTOMO \d+\b|\bT\d+ DERECHOS HUMANOS/g, " ").replace(/\b0{2,}\d+\b/g, " ").replace(/\s\d{1,2}\s+(?:El que vota es|[“"]Inter Alia)[^.]*\./g, " ").replace(/(art[ií]culo\s+\d+),\d{1,2}\b/gi, "$1,").replace(/\s*\d*\s*\d*\s*R\s?ECUERDA:?/g, "").replace(/\bR\s?\d{1,2}\b\s*/g, "").replace(/(\p{L})(\d{1,2})(?=[\s.,;:)])/gu, "$1").replace(/^((?:[a-z]\)\s+)?)([A-ZÁÉÍÓÚ])\s([a-záéíóúñ]{2,})/, "$1$2$3").replace(/(^|[.:;]\s+|\)\s+|\d\.\s+)([B-NP-XZÁÉÍÓÚ])\s([a-záéíóúñ]{1,})(?=[\s,.;:])/g, "$1$2$3").replace(/\s*[\d\s]*R\s?E\s?CUERDA:?/gi, "").replace(/\s+/g, " ").trim();
  const frases = t => limpia(t).split(/(?<=[.;:])\s+(?=[A-ZÁÉÍÓÚ¿«]|[a-z]\)\s)/).map(limpia).filter(x => x.length > 3);
  unidades.forEach(u => { u.fr = frases(u.texto); u.frSet = u.fr.map(x => new Set(tok(x))); });
  // recorta una frase larga a las cláusulas que contienen las palabras clave de la línea, con (…) donde se corta
  const recorta = (t, set) => { if (t.length <= 170) return t; const cl = t.split(/(?<=[,;:])\s+/); if (cl.length < 2) return t; let bc = -1, bl = 1e9, bi = 0, bj = cl.length - 1;
    for (let i = 0; i < cl.length; i++) { const uni = new Set(); for (let j = i; j < Math.min(cl.length, i + 2); j++) { tok(cl[j]).forEach(w => uni.add(w)); let c = 0; for (const w of set) if (uni.has(w)) c++; const len = cl.slice(i, j + 1).join(" ").length; if (c > bc || (c === bc && len < bl)) { bc = c; bl = len; bi = i; bj = j; } } }
    return (bi > 0 ? (cl[0].length <= 130 ? cl[0] + " " : "") + "(…) " : "") + cl.slice(bi, bj + 1).join(" ") + (bj < cl.length - 1 ? " (…)" : ""); };
  const sinFila2 = JSON.parse(fs.readFileSync(path.join(TMP, "resumen-sin-fila.json"), "utf8")); const piezas = new Map(), noLoc = [];
  const esLetra = x => /^([a-z]|[ivxl]+)\)\s/.test(x);
  for (const { linea } of sinFila2) { const set = new Set(tok(linea)); if (set.size < 2) { noLoc.push(linea); continue; }
    const busca = (maxV) => { let mc = 0, ml = 1e9, mu = null, i0 = 0, i1 = 0; for (const u of unidades) for (let i = 0; i < u.fr.length; i++) { const uni = new Set(); for (let j = i; j < Math.min(u.fr.length, i + maxV); j++) { u.frSet[j].forEach(w => uni.add(w)); let c = 0; for (const w of set) if (uni.has(w)) c++; const r = c / set.size; const len = u.fr.slice(i, j + 1).join(" ").length;
        if (r > mc + 0.001 || (Math.abs(r - mc) <= 0.001 && len < ml)) { mc = r; ml = len; mu = u; i0 = i; i1 = j; } if (r >= 0.999) break; } } return [mc, mu, i0, i1]; };
    let [mc, mu, i0, i1] = busca(1); if (mc < 0.6) [mc, mu, i0, i1] = busca(2);   // primero una frase entera; si no basta, dos seguidas
    if (mc < 0.6 || !mu) { noLoc.push(linea); continue; }
    // frases ENTERAS (sin recortar). Si cae en una letra a), b)…: la frase que la introduce y TODA la lista
    let ini = i0, fin = i1, lead = "";
    if (esLetra(mu.fr[i0])) { let ls = i0; while (ls > 0 && esLetra(mu.fr[ls])) ls--; let le = i0; while (le + 1 < mu.fr.length && esLetra(mu.fr[le + 1])) le++; lead = mu.fr[ls]; ini = ls + 1; fin = le; }
    const k = mu.orden + ":" + (lead ? "L" + ini : ini); if (!piezas.has(k)) piezas.set(k, { u: mu, ms: lead ? ini - 1 : ini, texto: ((lead ? lead + " " : "") + mu.fr.slice(ini, fin + 1).join(" ")).replace(/\s+/g, " ").trim() }); }
  let F2 = fs.readFileSync(P, "utf8"); const hay = txt(F2.slice(0, F2.indexOf("<h2>CUADROS") > 0 ? F2.indexOf("<h2>CUADROS") : F2.length)).toLowerCase().replace(/\s+/g, " ");
  const nuevas = [...piezas.values()].filter(p => !hay.includes(p.texto.replace(/^\(…\)\s*/, "").toLowerCase().replace(/\s+/g, " ").slice(0, 50))).map(p => Object.assign({}, p.u, { texto: p.texto, orden: p.u.orden * 100 + p.ms, num: p.ms === 0 ? p.u.num : "" }));
  nuevas.sort((a, b) => a.orden - b.orden); for (let i = nuevas.length - 1; i >= 0; i--) if (/Será Resolución limitada|ATRIBUCIONES DE LA GRAN \(…\) \(…\)/.test(nuevas[i].texto)) nuevas.splice(i, 1); { const vv = new Set(); for (let i = nuevas.length - 1; i >= 0; i--) { const k = nuevas[i].norma + nuevas[i].art + nuevas[i].texto.replace(/\W+/g, "").toLowerCase().slice(0, 45); if (vv.has(k)) nuevas.splice(i, 1); else vv.add(k); } }
  const porNorma = {}; nuevas.forEach(u => (porNorma[u.norma] = porNorma[u.norma] || []).push(u));
  const esc = s => s.replace(/\bA(los|las|nadie|partir|quien|cada|todo|toda|aquel|puerta|plazo)\b/g, "A $1").replace(/\bE N (PRIMER|SEGUNDO|SU DEFECTO)/g, "EN $1").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let bloque = '<h2>📋 DEL RESUMEN DEL COMPAÑERO · apartados que faltaban (literales del temario)</h2>\n';
  for (const [k, , nombre] of NORMAS) { const us = porNorma[k]; if (!us) continue; bloque += "<h3>" + nombre + ' <span class="rsm">📋 resumen</span></h3>\n'; let ga = null;
    for (const u of us) { const g = (u.proto ? "Protocolo " + u.proto + " · " : "") + "Art. " + u.art; if (g !== ga) { if (ga !== null) bloque += "</ul>\n"; bloque += '<div class="artl">' + g + '</div>\n<ul class="cl">\n'; ga = g; }
      bloque += "<li>" + (u.num ? '<b class="mk">' + u.num + "</b> " : "") + esc(u.texto) + ' <span class="rsm">📋 resumen</span></li>\n'; } bloque += "</ul>\n"; }
  const pos = F2.indexOf("<h2>CUADROS"); F2 = pos > 0 ? F2.slice(0, pos) + bloque + F2.slice(pos) : F2.replace('<div class="qa"', bloque + '<div class="qa"');
  fs.writeFileSync(P, F2); fs.writeFileSync(path.join(TMP, "resumen-no-localizadas.json"), JSON.stringify(noLoc, null, 1));
  console.log("ETAPA 2 → párrafos literales añadidos", nuevas.length, "(" + nuevas.reduce((a, u) => a + u.texto.length, 0) + " caracteres) | no localizadas", noLoc.length);
}
