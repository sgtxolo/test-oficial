require("./clave-protege.js");
/* Enlaza TODAS las preguntas del T11 o T12 con su apartado del esquema clave (misma técnica que clave-enlazar-t11-t12.js).
   El apartado sale de la norma y el artículo que cita la explicación (si no, de la ficha del esquema). Se puede repetir.
   Uso: node prompts/herramientas/clave-enlazar-t11-t12.js 11 */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
const T = +process.argv[2];
if (T === 12) { console.log("T12: el esquema clave se rehace entero con node prompts/herramientas/clave-v3-t12.js"); process.exit(0); }
if (T !== 11) throw new Error("uso: node clave-enlazar-t11-t12.js 11");
const auto = fs.readFileSync("prompts/herramientas/clave-auto.js", "utf8");
const corta = (x, y) => { const i = auto.indexOf(x), j = auto.indexOf(y, i); if (i < 0 || j < 0) throw new Error("clave-auto.js: " + x); return auto.slice(i, j); };
const { linea } = new Function(corta("const esc = ", "/* ---- trocea") + corta('const L = "ABCD";', "const claveArt") + "return {linea};")();
const w = {}; const lee = f => new Function("window", fs.readFileSync(f, "utf8"))(w);
[`clave-tests/t${T}-sec.js`, `clave-tests/t${T}-esq.js`, `clave-tests/t${T}-todo.js`].forEach(lee);

/* banco */
const app = fs.readFileSync("test-oficial-conocimiento.html", "utf8"), BS = String.fromCharCode(92);
const banco = new Map();
for (const m of app.matchAll(new RegExp('\\{"id":"(' + T + '-(?:ia-)?\\d+)","pregunta"', "g"))) {
  let d = 0, s = false, e = false, j = m.index;
  for (; j < app.length; j++) { const c = app[j]; if (s) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === "{") d++; else if (c === "}" && !--d) break; }
  banco.set(m[1], JSON.parse(app.slice(m.index, j + 1)));
}
const corto = q => ({ i: q.id, p: q.pregunta, o: q.opciones, c: q.correcta, e: q.explicacion || "" });
/* todo: añadir las que faltan, agrupadas por apartado */
const TODO = w.CLAVE_TODO[T].map(g => ({ a: g.a, q: g.q.filter(q => banco.has(q.i)) }));
const ya = new Set(TODO.flatMap(g => g.q.map(q => q.i))); let nuevas = 0;
banco.forEach((q, id) => { if (ya.has(id)) return; const a = q.apartado || "Resto del tema"; let g = TODO.find(x => x.a === a); if (!g) TODO.push(g = { a, q: [] }); g.q.push(corto(q)); nuevas++; });

const mapa = {};
for (const m of fs.readFileSync("esquemas-datos/mapa-preguntas.js", "utf8").matchAll(new RegExp('"(' + T + '-(?:ia-)?\\d+)":"' + T + '-(\\d+)', "g"))) mapa[m[1]] = +m[2];
const L = require("./enlaces-t11-t12-lib.js");
const FICHA = {}; L.unidades(T).forEach(u => { const k = +u.pid.split("-")[1]; if (!FICHA[k]) FICHA[k] = u; });
/* por norma: [hasta el artículo, nº de apartado (<h2>/<h3>) de la página]; «r» = apartado del resto (disposiciones…) */
const TABLA = {
  11: { LO3: { a: [[3, 1], [10, 2], [18, 3], [27, 4], [37, 5], [39, 6], [43, 12], [51, 7], [62, 8], [78, 9], [97, 10]], pre: 1, r: 11 },
    L39: { a: [[3, 14], [12, 15], [33, 16], [53, 17], [69, 18], [83, 19], [105, 20], [111, 21], [126, 22], [133, 23]], pre: 14, r: 24 },
    L40: { a: [[7, 26], [14, 27], [24, 28], [31, 29], [37, 30], [46, 31], [53, 32], [68, 33], [80, 34], [139, 36], [158, 35]], pre: 26, r: 36 },
    L19: { a: [[11, 38], [23, 39], [24, 40], [32, 41], [40, 42]], pre: 38, r: 43 },
    RD: { a: [[3, 45], [6, 46], [10, 47], [12, 48], [16, 49]], pre: 45, r: 50 } },
  12: { L50: { a: [[2, 2], [4, 3], [5, 4], [6, 5], [7, 8], [8, 9], [9, 10], [10, 11], [14, 13], [15, 14], [16, 15], [19, 17], [20, 18], [21, 21], [23, 24], [24, 25], [25, 26], [26, 27], [28, 28], [29, 31]], pre: 1, r: 35 } }
}[T];
const secDe = (k, q) => {
  const r = L.refDe(T, { apartado: banco.get(q.id).apartado, explicacion: q.explicacion || banco.get(q.id).explicacion, pregunta: q.pregunta });
  const u = FICHA[k];
  const n = TABLA[r.n] ? r.n : (u && TABLA[u.norma] ? u.norma : Object.keys(TABLA)[0]), x = TABLA[n];
  if (r.art === "pre") return x.pre;
  if (/^d[atdf]/.test(r.art)) return x.r;
  let num = parseInt(r.art, 10); if (!num && u) num = parseInt((u.cab.match(/^articulos? (d+)/) || [])[1], 10);
  const f = num && x.a.find(y => num <= y[0]); return f ? f[1] : x.r;
};

const PAG = `repaso-t${T}-esquema-clave-nuevo.html`;
let h = fs.readFileSync(PAG, "utf8");
/* lo añadido en una pasada anterior se quita (de la página y de los apartados) y se vuelve a calcular */
const antes = new Set([...h.matchAll(/<!--ENL-->[\s\S]*?<!--\/ENL-->/g)].flatMap(m => [...m[0].matchAll(/data-q="([^"]+)"/g)].map(x => x[1])));
w.CLAVE_SEC[T] = w.CLAVE_SEC[T].map(l => l.filter(i => !antes.has(i)));
h = h.replace(/\n?<!--ENL-->[\s\S]*?<!--\/ENL-->/g, "");
const ini = h.indexOf('<button id="btnQ"');
const pos = [...h.slice(0, ini).matchAll(/<h([23])[\s>]/g)].map(m => ({ i: m.index, n: +m[1] }));
if (pos.length !== w.CLAVE_SEC[T].length) throw new Error("los apartados de la página no cuadran (" + pos.length + ")");
const esq = new Set(w.CLAVE_ESQ[T].filter(i => banco.has(i)));
const sec = w.CLAVE_SEC[T].map(l => l.filter(i => banco.has(i)));
const extra = {};
banco.forEach((q, id) => {
  if (esq.has(id) && sec.some(l => l.includes(id))) return;
  const s = secDe(mapa[id], q);
  (extra[s] = extra[s] || []).push(q);
});
Object.keys(extra).map(Number).sort((a, b) => b - a).forEach(s => {
  const qs = extra[s], fin = s + 1 < pos.length ? pos[s + 1].i : ini;
  const trozo = h.slice(pos[s].i, fin);
  const corte = trozo.search(/\n?(<!--[^>]*-->\s*)*$/);
  const lis = qs.map(q => linea(corto(q)).replace("<li>", '<li data-q="' + q.id + '">')).join("\n");
  const bloque = '\n<!--ENL--><details class="mas"><summary>Dato de otras preguntas de este apartado (' + qs.length + ")</summary>\n<ul>\n" + lis + "\n</ul></details><!--/ENL-->";
  h = h.slice(0, pos[s].i) + trozo.slice(0, corte) + bloque + trozo.slice(corte) + h.slice(fin);
  let h2 = s; while (h2 > 0 && pos[h2].n !== 2) h2--;
  qs.forEach(q => { for (const x of [s, h2]) if (!sec[x].includes(q.id)) sec[x].push(q.id); });
});
const CSS = "<!--ENL--><style>details.mas{margin:4px 0 8px}details.mas>summary{cursor:pointer;font-size:.82em;color:#475569}li.cl-flash{outline:3px solid #f59e0b;border-radius:4px}@media print{details.mas{display:none!important}}</style><!--/ENL-->";
h = h.replace("</head>", () => "\n" + CSS + "</head>");
fs.writeFileSync(PAG, h);
const cab = "/* completado por prompts/herramientas/clave-enlazar-t11-t12.js */\n";
fs.writeFileSync(`clave-tests/t${T}-sec.js`, cab + "(window.CLAVE_SEC=window.CLAVE_SEC||{})[" + T + "]=" + JSON.stringify(sec) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-esq.js`, cab + "(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[" + T + "]=" + JSON.stringify([...esq]) + ";\n(window.CLAVE_LINK=window.CLAVE_LINK||{})[" + T + "]=" + JSON.stringify([...banco.keys()]) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-todo.js`, cab + "(window.CLAVE_TODO=window.CLAVE_TODO||{})[" + T + "]=" + JSON.stringify(TODO.filter(g => g.q.length)) + ";\n");
const enSec = new Set(sec.flat());
console.log("T" + T + " banco " + banco.size + " · en el esquema " + esq.size + " · añadidas en desplegable " + Object.values(extra).flat().length + " · sin apartado " + [...banco.keys()].filter(i => !enSec.has(i)).length + " · nuevas en todo " + nuevas);
