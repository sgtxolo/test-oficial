/* Muestra del T4 entero en frases completas: mismas líneas y marcas, redacción de frases-t4.txt; fotos del temario en desplegable. */
const fs = require("fs");
const F = {}; let k = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/frases-t4.txt", "utf8").split(/\r?\n/)) { const x = l.match(/^@(\d+)$/); if (x) F[k = +x[1]] = []; else if (l.trim()) F[k].push(l.trim()); }
const BLOQ = (() => { const s = fs.readFileSync("prompts/herramientas/clave-v5/muestra-completa.js", "utf8"); const a = s.indexOf("const mk ="), b = s.indexOf("const trozos ="); return new Function(s.slice(a, b) + ";return C;")(); })();
const COL = [["n", /(?:(?:como )?(?:máximo|mínimo)(?: de)? |al menos |hasta |a más tardar (?:el )?|cada )?(?:\d[\d.]*|un|una|dos|tres|cuatro|cinco|seis|diez|doce|quince|veinte|veintiún|veinticuatro|treinta|cuarenta(?: y cinco)?|sesenta|noventa) (?:%|días?(?: hábiles| naturales)?|semanas|mes(?:es)?|años?|horas)|\d+ de (?:enero|marzo|junio|julio|septiembre|noviembre|diciembre|mayo)(?: de \d{4})?|\d+ %/g],
  ["v", /Comisión|Parlamento(?: Europeo)?|Consejo(?: de administración| Europeo)?|consejo de administración|Agencia|AGENCIA|Estados? miembros?|guardia de fronteras|director ejecutivo|Secretaría General|Comité de Ministros/g],
  ["p", /\b(?:pueden?|podrán|debe[n]?|DISPONDRÁN|PODRÁN DISPONERLAS)\b(?: [a-záéíóúñ]+(?:ar|er|ir|rse))?/g],
  ["o", /carácter excepcional|excepcionalmente|excepcional(?:es)?|obligatori[oa]s?|prohibid[oa]s?|en ningún caso|únicamente|exclusivamente|siempre que|siempre y cuando|sin perjuicio|proporcionad[oa]s?|estrictamente|grave amenaza|amenaza grave|orden público|seguridad interior|motivos? (?:de|imperiosos|graves)[a-záéíóúñ ]{0,25}|de inmediato|inmediatamente|con urgencia|por escrito|sin demora|en todo caso|en cualquier momento|último recurso|legítima defensa(?: propia)?|unanimidad|dos tercios|mayoría cualificada|autorización previa|aprobación previa|sin autorización|solo|ÚNICAMENTE|nunca|excepto|salvo|tiempo indefinido|duración indefinida|reto[s]? (?:migratorio )?desproporcionado[s]?/g],
  ["y", /fronteras? (?:interiores?|exteriores?)|controles? fronterizos?|libre circulación|protección internacional|refugiados|solicitantes? de (?:asilo|protección)|Reglamento(?: \(UE\))?(?: \d{4}\/\d+)?|Directiva(?: \d{4}\/\d+\/CE)?|\bSIS\b|Schengen|visados?|EUROSUR|Frontex|retorno|nacionales? de (?:un )?terceros? países?|paso fronterizo|vigilancia fronteriza|gestión europea integrada|cuerpo permanente|operaci[oó]n(?:es)? conjunta[s]?|intervenci[oó]n(?:es)? rápida[s]?|derechos fundamentales|datos personales|análisis de riesgos?|evaluaci[oó]n de (?:la )?vulnerabilidad|funcionarios? de enlace|presupuesto|contribución|uso de la fuerza|armas?|equipos? técnicos?/gi]];
const strip = x => x.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RESP = require("./respuestas-t4.js");
const norm = w => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const VACIAS = new Set("de la el los las del al en y o que se su sus un una por con para no es son a lo como o u e".split(" "));
const raiz = w => { const n = norm(w); return n.length > 5 ? n.slice(0, n.length - 2) : n; };
/* palabras/frases de la frase que también salen en la respuesta correcta o en la marca clave de sus preguntas */
const solapa = (t, ids) => {
  const textos = ids.flatMap(id => RESP[id] || []); if (!textos.length) return [];
  const R = new Set(); for (const x of textos) for (const w of x.split(/[^A-Za-zÁÉÍÓÚáéíóúñÑüÜ0-9]+/)) if (w.length > 3 && !VACIAS.has(norm(w))) R.add(raiz(w));
  const pal = [...t.matchAll(/[A-Za-zÁÉÍÓÚáéíóúñÑüÜ0-9]+/g)].map(x => ({ i: x.index, l: x[0].length, w: x[0], ok: x[0].length > 3 && !VACIAS.has(norm(x[0])) && R.has(raiz(x[0])) }));
  const out = []; let a = 0;
  while (a < pal.length) { if (!pal[a].ok) { a++; continue; } let b = a; while (b + 1 < pal.length && (pal[b + 1].ok || VACIAS.has(norm(pal[b + 1].w)) && b + 2 < pal.length && pal[b + 2].ok) && /^[ ]+$/.test(t.slice(pal[b].i + pal[b].l, pal[b + 1].i))) b++;
    const ini = pal[a].i, fin = pal[b].i + pal[b].l; const n = b - a + 1; if (n >= 2 || pal[a].l >= 8) out.push([ini, fin]); a = b + 1; }
  return out;
};
const pinta = (t, orig, ids) => { const m = [];
  if (orig) for (const y of orig.matchAll(/<b class="([nvpoy])">([\s\S]*?)<\/b>/g)) { const c = y[1], tx = strip(y[2]).trim(); if (!tx) continue;
    const r = new RegExp(esc(tx), "i").exec(t);
    const pon = (i, l) => { if (m.slice(i, i + l).some(Boolean)) return false; for (let j = i; j < i + l; j++) m[j] = c; return true; };
    if (r && pon(r.index, r[0].length)) continue;
    for (const w of tx.split(/\s+/).filter(w => w.length >= 5)) { const q = new RegExp("\\b" + esc(w.slice(0, Math.max(5, w.length - 2))) + "[a-záéíóúñ]*", "i").exec(t); if (q) pon(q.index, q[0].length); } }
   for (const [c, re] of COL) for (const y of t.matchAll(re)) { if (m.slice(y.index, y.index + y[0].length).some(Boolean)) continue; for (let i = y.index; i < y.index + y[0].length; i++) m[i] = c; } if (ids) for (const [ini, fin] of solapa(t, ids)) { if (!m.slice(ini, fin).some(Boolean)) for (let j = ini; j < fin; j++) m[j] = "o"; }
  
  let o = ""; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && m[j] === m[i]) j++; const s = t.slice(i, j).replace(/&/g, "&amp;"); o += m[i] ? '<b class="' + m[i] + '">' + s + "</b>" : s; i = j; } return o; };
let h = fs.readFileSync("repaso-t4-esquema-clave-nuevo.html", "utf8");
const P = require("./lineas.js")(h); const falta = []; let n = 0;
h = P.map(s => {
  if (s.k === undefined) return s.t;
  let t = s.t.replace(/<div class="solovoz">[\s\S]*?<\/div>/g, "").replace(/ class="sinvoz"/g, "").replace(/sinvoz /g, "");
  const imgs = t.match(/<img class="cap"[^>]*>/g) || []; t = t.replace(/<img class="cap"[^>]*>\s*/g, "");
  const marcas = li => (li.match(/<span class="(?:q[^"]*|ex|as|e)"[^>]*>[^<]*<\/span>|<span data-q[^>]*><\/span>/g) || []).join(" ");
  if (BLOQ[s.k]) {   /* apartados ya redactados enteros (25, 28, 39, 54) */
    const fin = t.indexOf("</h3>") + 5, ids = [...new Set([...t.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
    n++; return t.slice(0, fin) + "\n" + BLOQ[s.k] + (ids.length ? '<span data-q="' + ids.join(",") + '"></span>\n' : "");
  }
  if (F[s.k]) {
    if (F[s.k].length !== s.li.length) falta.push(s.k + " (" + F[s.k].length + "/" + s.li.length + ")");
    let i = 0;
    t = t.replace(/<li>((?:(?!<li>|<ul|<\/li>)[\s\S])*)/g, (x, dentro) => { const f = F[s.k][i++]; return f ? "<li>" + pinta(f, dentro, [...new Set([...dentro.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))]) + " " + marcas(dentro) : x; });
    n++;
  } else if (s.li.length) falta.push(s.k + " sin redactar");
//  { const nuevo = require("./tablas-a-frases.js")(s.k, t, pinta); if (nuevo) { t = nuevo; n++; const i = falta.indexOf(s.k + " sin redactar"); if (i >= 0) falta.splice(i, 1); } }
  if (imgs.length) t = t.replace(/\s*$/, "") + '\n<details class="foto"><summary>📷 Ver el esquema de tu temario</summary>' + imgs.join("").replace(/class="cap" /g, "") + "</details>\n";
  return t;
}).join("");
h = h.replace(/<script id="vozesq">[\s\S]*?<\/script>/, "").replace("</head>", "<style>li{margin:8px 0;line-height:1.65}h4{margin:18px 0 4px;font-size:15px;border-bottom:2px solid #17324d}.foto{margin:10px 0 24px}.foto summary{cursor:pointer;font-weight:800;color:#17324d;border:2px solid #b9c8da;border-radius:10px;padding:8px 12px}.foto img{width:100%;margin-top:8px}</style></head>").replace(/<h1>/, "<h1>MUESTRA en frases completas · ");
fs.writeFileSync("repaso-t4-muestra-completa.html", h);
console.log("apartados", n, "| revisar:", falta.join(", ") || "nada");
