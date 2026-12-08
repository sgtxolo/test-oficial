/* T1, paso 3: líneas de esquema clave (clave-t6.txt) en lugar del texto; preguntas rápidas de expres/q6.js; comprueba respuestas. */
const fs = require("fs"); const P = "repaso-t6-prueba-esquemas.html"; let h = fs.readFileSync(P, "utf8");
const R = {}; let k = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/clave-t6.txt", "utf8").split(/\r?\n/)) { const x = l.match(/^([@?])(\w+)/); if (x) R[k = x[2]] = []; else if (l.trim()) { const y = l.match(/^([\d,]*)\| (.*)$/); const marcas = (y[2].match(/\[(EXOF|EX|✱)\]/g) || []).map(m => m.slice(1, -1)); R[k].push([y[1] ? y[1].split(",").map(Number) : [], y[2].replace(/\s*\[(EXOF|EX|✱)\]/g, ""), marcas]); } }
const COL = [["n", /(?:(?:máximo|mínimo)(?: de)? |al menos |hasta )?(?:\d+|un|una|dos|tres|cuatro|cinco|seis|siete|nueve|diez|quince|veinte|treinta|setenta y dos|ciento ochenta|diecisiete)(?: (?:primeros|últimos))? (?:horas|días|meses|mes|años?|jueces|instrumentos|Estados Partes|tercios|terceras partes)|\d{1,2}(?: de |-)\w+(?: de |-)\d{4}/g], ["v", /Sala de Cuestiones Preliminares|Sala de Primera Instancia|Consejo de Seguridad|Consejo de Ministros|Comité de Ministros|Asamblea (?:Consultiva|Parlamentaria|General)|Ministerio de (?:Justicia|Asuntos Exteriores)|Juez Central de Instrucción|Juzgado Central de Instrucción|Audiencia Nacional|Parlamento Europeo|Secretario General|Gran Sala|Presidencia|Gobierno|fiscal|Corte/g], ["p", /\b(?:puede[n]?|suspende|decide|resuelve|notifica|prohibid[oa]s?|inviolables)\b/g], ["o", /de oficio|excepcional(?:es|mente)?|salvo [^,;·:()]{3,30}|solo|unanimidad|irrevocable|exclusivamente|mayoría absoluta/g]];
const pinta = t => { const m = []; for (const [c, re] of COL) for (const y of t.matchAll(re)) { if (m.slice(y.index, y.index + y[0].length).some(Boolean)) continue; for (let i = y.index; i < y.index + y[0].length; i++) m[i] = c; } let o = ""; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && m[j] === m[i]) j++; o += m[i] ? '<b class="' + m[i] + '">' + t.slice(i, j) + "</b>" : t.slice(i, j); i = j; } return o.replace(/^([^:<]{3,55}):/, "<strong>$1</strong>:"); };
/* amarillo: las palabras de la línea que en ese artículo están en amarillo en el temario (sin tocar otros colores ni la etiqueta) */
const raiz = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 6);
const amarillo = (htmlLinea, ya) => { let dentro = 0; return htmlLinea.split(/(<[^>]+>)/).map(x => {
  if (x.startsWith("<")) { if (/^<(b|strong)[ >]/.test(x)) dentro++; else if (/^<\/(b|strong)>/.test(x)) dentro--; return x; }
  if (dentro) return x;
  return x.replace(/[\p{L}\d]+(?:[ ,]+[\p{L}\d]+)*/gu, tramo => { const p = tramo.split(/([ ,]+)/); const si = p.map((w, i) => i % 2 === 0 && w.length > 3 && ya.has(raiz(w))); let o = "", i = 0;
    while (i < p.length) { if (!si[i]) { o += p[i++]; continue; } let j = i; for (let k = i + 2; k < p.length && k - j <= 6; k += 2) if (si[k]) j = k; o += '<b class="y">' + p.slice(i, j + 1).join("") + "</b>"; i = j + 1; }
    return o; });
}).join(""); };
const QA = JSON.parse(h.match(/var QA=(\{.*?\}),SEC=/)[1]);
const nk = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const pal = s => (nk(s).match(/[a-z0-9]+/g) || []).filter(w => w.length > 3 || /^\d+$/.test(w)).map(w => w.slice(0, 6));
let n = 0; const sinResumen = [], faltan = [], usados = new Set();
h = h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  if (!t.startsWith("<h3")) return t;
  const fin = t.indexOf("</h3>") + 5, cab = t.slice(0, fin), cuerpo = t.slice(fin);
  const dk = (cab.match(/data-k="a(\d+)"/) || [])[1], tit = cab.replace(/<(a|button)[\s\S]*?<\/\1>|<[^>]+>/g, "");
  const T={"Artículo 7":"t7","Artículo 11":"t11","Artículo 63":"t63","Artículo 68":"t68","Artículo 72":"t72","Disposición adicional octava":"tDAo","Artículo 29":"t29b","Artículo 41":"t41","Artículo 48":"t48","Disposición adicional primera":"tDA1"};
  let key = dk && R[dk] ? dk : !dk ? T[tit.split("—")[0].trim()] : null;
  if (!key || !R[key]) { if (dk) sinResumen.push(dk + " " + tit.slice(0, 40)); return t; }
  usados.add(key); n++;
  const lis = [...cuerpo.matchAll(/<li>((?:(?!<li>|<ul)[\s\S])*)/g)].map(x => x[1]).filter(x => x.replace(/<[^>]+>/g, "").trim());
  const qids = [...new Set([...cuerpo.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
  const marcas = (ii, extra) => { const s = ii.map(i => lis[i] || "").join(""); const b = [...new Set([...[...s.matchAll(/<span class="(?:ex|as|e)">([^<]*)<\/span>/g)].map(x => x[1]), ...extra])].map(m => '<span class="' + (m === "EXOF" ? "ex" : m === "✱" ? "as" : "e") + '">' + m + "</span>").join(" "); const q = [...new Set([...s.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))]; return (b ? " " + b : "") + (q.length ? ' <span class="q' + (q.length >= 3 ? " rj" : "") + '" data-q="' + q.join(",") + '">×' + q.length + "</span>" : ""); };
  const am = new Set([...cuerpo.matchAll(/<b class="y">([\s\S]*?)<\/b>/g)].flatMap(x => x[1].replace(/<[^>]+>/g, " ").match(/[\p{L}\d]{4,}/gu) || []).map(raiz));
  const texto = new Set(pal(tit + " " + R[key].map(x => x[1]).join(" ")));
  for (const id of qids) { const q = QA[id]; if (!q || q[2]) continue; const w = pal(q[1]); if (w.length && w.filter(p => texto.has(p)).length / w.length < 0.6) faltan.push(key + " | " + q[0].replace(/<[^>]+>/g, "").slice(0, 110) + " → " + q[1].replace(/<[^>]+>/g, "").slice(0, 110)); }
  return cab + "\n<ul>\n" + R[key].map(([ii, x, e]) => "<li>" + amarillo(pinta(x), am) + marcas(ii, e) + "</li>").join("\n") + "\n</ul>\n" + (qids.length ? '<span data-q="' + qids.join(",") + '"></span>\n' : "");
}).join("");
/* preguntas rápidas */
const w = {}; new Function("window", fs.readFileSync("expres/q6.js", "utf8"))(w); const Q = w.EXPRES_Q[6];
const m = h.match(/var QA=(\{.*?\}),SEC=/); let ya = 0; const src = fs.readFileSync("prompts/herramientas/preguntas-rapidas.js", "utf8").split(String.fromCharCode(13)).join(""); const corta = new Function(src.slice(src.indexOf("const limpia"), src.indexOf("function corta")) + src.slice(src.indexOf("function corta"), src.indexOf("\n}\n", src.indexOf("function corta")) + 3) + ";return corta;")(); for (const id in QA) { if (Q[id]) { QA[id] = [Q[id][0], Q[id][1], Q[id][2] & 2 ? 1 : 0, ""]; ya++; } else QA[id][0] = corta(QA[id][0]); }
h = h.replace(m[0], () => "var QA=" + JSON.stringify(QA).replace(/</g, "\u003c") + ",SEC=").replace(/❓ P&amp;R /g, "⚡ Rápidas ")
  .replace("<title>Tema 6 · Esquema clave</title>", "<title>Tema 6 · PRUEBA esquema clave</title>").replace(/<h1>/, "<h1>PRUEBA · ");
h = h.replace("articulado literal", "resumen en esquema").replace("Entra lo que lleva <b>marca en tu temario</b> o <b>pregunta del banco oficial</b>.","Entran los artículos con <b>R, EXOF, EX o ✱</b> en tu temario, resumidos.");
fs.writeFileSync(P, h);
fs.writeFileSync(process.argv[2], faltan.join("\n"));
console.log("resumidas", n, "rápidas", ya, "de", Object.keys(QA).length, "| respuestas a revisar", faltan.length, "| sin resumen:", sinResumen.join(" · "), "| bloques sin usar:", Object.keys(R).filter(x => !usados.has(x)).join(","));
