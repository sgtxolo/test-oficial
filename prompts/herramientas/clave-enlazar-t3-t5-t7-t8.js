require("./clave-protege.js");
/* Enlaza TODAS las preguntas del T3, T5, T7 o T8 con su apartado del esquema clave (misma técnica que clave-enlazar-t2-t6.js).
   El apartado sale de la ficha del esquema (mapa-preguntas.js): norma y primer artículo. Se puede repetir.
   Uso: node prompts/herramientas/clave-enlazar-t3-t5-t7-t8.js 3 */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
const T = +process.argv[2];
/* PAGINA-NUEVA */ if (require("fs").readFileSync(require("path").resolve(__dirname, "..", "..", "repaso-t" + T + "-esquema-clave-nuevo.html"), "utf8").includes("clave-voz.js")) { console.log("T" + T + ": esquema clave nuevo; rehacer con node prompts/herramientas/clave-v4.js " + T); process.exit(0); }
if (![3, 5, 7, 8].includes(T)) throw new Error("uso: node clave-enlazar-t3-t5-t7-t8.js 3|5|7|8");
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
const L = require("./enlaces-t3-t5-t7-t8-lib.js");
const FICHA = {}; L.unidades(T).forEach(u => { const k = +u.pid.split("-")[1]; if (!FICHA[k]) FICHA[k] = u; });
/* por norma: [hasta el artículo, nº de apartado (<h2>/<h3>) de la página]; el último es el apartado «resto» */
const TABLA = {
  3: { TUE: [[3, 1], [5, 2], [7, 3], [12, 4], [13, 7], [15, 8], [16, 9], [17, 10], [19, 11], [22, 14], [41, 15], [46, 16], [999, 5]],
    TFUE: [[44, 40], [48, 19], [62, 20], [66, 21], [77, 24], [80, 25], [86, 26], [89, 27], [222, 40], [234, 30], [243, 31], [250, 32], [257, 36], [268, 37], [281, 38], [299, 40], [307, 33], [999, 40]] },
  5: { SIS: [[6, 1], [8, 2], [22, 3], [34, 4], [50, 5], [59, 6], [999, 7]],
    VIS: [[7, 9], [8, 10], [9, 11], [13, 9], [22, 13], [27, 14], [43, 15], [999, 16]],
    CV: [[3, 18], [11, 19], [21, 20], [31, 21], [37, 22], [999, 23]],
    EUR: [[7, 25], [14, 30], [28, 26], [31, 27], [44, 28], [60, 29], [999, 31]] },
  7: { LOTC: [[3, 1], [4, 2], [8, 3], [9, 5], [11, 6], [13, 3], [14, 4], [15, 5], [30, 7], [34, 8], [37, 9], [40, 10], [47, 11], [52, 12], [999, 13]],
    LOH: [[1, 15], [6, 16], [7, 17], [8, 18], [999, 19]] },
  8: { LOPJ: [[4, 1], [7, 2], [8, 4], [9, 3], [19, 4], [23, 8], [25, 9], [36, 12], [54, 13], [59, 16], [61, 17], [69, 18], [79, 21], [82, 22], [98, 23], [103, 24], [377, 14], [388, 27], [397, 28], [427, 29], [540, 30], [541, 32], [546, 33], [550, 34], [999, 35]] }
}[T];
const secDe = k => {
  const u = FICHA[k], n0 = TABLA[u.norma] ? u.norma : Object.keys(TABLA)[0], r = TABLA[n0];
  const m = u.cab.match(/articulos? (d+)( bis| ter| quater| quinquies| sexies| septies| octies| nonies| decies| undecies| duodecies| terdecies)?/);
  const n = m ? +m[1] : parseInt([...u.arts][0], 10), suf = m && m[2] ? m[2].trim() : "";
  if (!n) return /preambulo/.test(u.cab) ? r[0][1] : r[r.length - 1][1];
  if (T === 8 && n >= 20 && n <= 22) return 7;
  if (T === 5 && n0 === "VIS") { if (n === 7 && suf) return 10; if (n === 9) return !suf ? 13 : /undecies|duodecies|terdecies/.test(suf) ? 12 : 11; }
  return r.find(x => n <= x[0])[1];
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
  const k = mapa[id]; if (k === undefined) throw new Error("sin ficha en mapa-preguntas: " + id);
  (extra[secDe(k)] = extra[secDe(k)] || []).push(q);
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
const cab = "/* completado por prompts/herramientas/clave-enlazar-t3-t5-t7-t8.js */\n";
fs.writeFileSync(`clave-tests/t${T}-sec.js`, cab + "(window.CLAVE_SEC=window.CLAVE_SEC||{})[" + T + "]=" + JSON.stringify(sec) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-esq.js`, cab + "(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[" + T + "]=" + JSON.stringify([...esq]) + ";\n(window.CLAVE_LINK=window.CLAVE_LINK||{})[" + T + "]=" + JSON.stringify([...banco.keys()]) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-todo.js`, cab + "(window.CLAVE_TODO=window.CLAVE_TODO||{})[" + T + "]=" + JSON.stringify(TODO.filter(g => g.q.length)) + ";\n");
const enSec = new Set(sec.flat());
console.log("T" + T + " banco " + banco.size + " · en el esquema " + esq.size + " · añadidas en desplegable " + Object.values(extra).flat().length + " · sin apartado " + [...banco.keys()].filter(i => !enSec.has(i)).length + " · nuevas en todo " + nuevas);
