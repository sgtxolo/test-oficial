require("./clave-protege.js");
/* Enlaza TODAS las preguntas del T13-T16 con su apartado del esquema clave (misma técnica que clave-enlazar-t11-t12.js).
   El apartado sale de la ficha del esquema (mapa-preguntas.js): norma y artículo o apartado. Se puede repetir.
   Uso: node prompts/herramientas/clave-enlazar-t13-t16.js 13 */
const fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
const T = +process.argv[2];
if (![13, 14, 15, 16].includes(T)) throw new Error("uso: node clave-enlazar-t13-t16.js 13|14|15|16");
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
const E = require("./enlaces-t13-t16-lib.js");
const FICHA = {}; E.unidades(T).forEach(u => { const k = +u.pid.split("-")[1]; if (!FICHA[k]) FICHA[k] = u; });

/* por norma: [hasta el artículo, nº de apartado (<h2>/<h3>) de la página] */
const ART = {
  LJ: [[1, 1], [2, 2], [5, 3], [7, 6], [8, 7], [9, 8], [10, 9], [12, 10], [17, 11], [19, 14], [22, 15], [24, 16], [28, 19], [30, 20], [42, 21], [44, 23], [46, 24], [48, 25], [66, 28], [73, 26], [77, 27], [102, 28], [105, 30], [108, 31], [111, 32], [113, 33], [116, 36], [121, 37], [999, 38]],
  LODP: [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [7, 6], [8, 7], [11, 10], [14, 11], [18, 14], [21, 15], [22, 16], [27, 17], [30, 20], [33, 21], [999, 22]],
  RDP: [[7, 25], [11, 26], [16, 27], [18, 28], [22, 31], [26, 32], [30, 33], [35, 36], [38, 37], [999, 38]],
  LO1: [[1, 1], [2, 2], [10, 3], [14, 4], [16, 5], [28, 6], [32, 7], [999, 8]],
  LO3: [[1, 1], [2, 25], [3, 2], [4, 3], [6, 4], [7, 5], [8, 6], [12, 7], [13, 8], [14, 9], [15, 10], [17, 11], [18, 12], [20, 13], [21, 14], [22, 15], [51, 16], [55, 17], [57, 18], [58, 19], [59, 20], [60, 21], [61, 22], [62, 23], [68, 24], [999, 25]],
};
/* normas sin artículos: [patrón sobre la cabecera de la ficha, apartado]; el último es el resto de la norma */
const CAB = {
  R05: [[/alejamiento|^ii [abc]\b/, 11], [/comunicacion|fiscal|estadistica/, 12], [/anexo|acuerdo reglamentario/, 13], [/introduccion|investigacion/, 10], [/./, 14]],
  I125: [[/protocolo cero|plan de seguridad|anexo/, 18], [/situacion|inactiv|supervision|traspaso/, 17], [/\bvpr\b|valoracion policial|\balta\b|\bcaso\b|riesgo/, 16], [/./, 19]],
  I521: [[/./, 21]],
  TEL: [[/dispositivo|sistema|instalacion/, 24], [/./, 25]],
  NTF: [[/organizacion|cometido/, 27], [/./, 28]],
  I1218: [[/primera|segunda/, 30], [/./, 31]],
  RD247: [[/preambulo/, 27], [/parte dispositiva/, 28], [/introduccion/, 30], [/2 5 1/, 34], [/2 5 2/, 35], [/politica de prevencion 2 1\b|principios rectores/, 31], [/\b2 3\b|garantias/, 32], [/\b2 4\b|definiciones/, 33], [/\b4 3\b/, 36], [/\b4 4\b/, 37], [/anexo vi\b/, 40], [/anexo v\b/, 39], [/anexo i\b/, 38], [/./, 42]],
};
const secDe = k => {
  const u = FICHA[k], c = E.F.norm(u.cab);
  if (u.norma === "REC") {
    if (T === 16) return 41;
    const r = +((c.match(/\br(\d+)/) || [])[1] || 1);
    return r <= 7 ? 8 : r <= 11 ? 14 : r <= 16 ? 25 : r <= 21 ? 28 : 31;
  }
  if (CAB[u.norma]) return (CAB[u.norma].find(x => x[0].test(c)) || CAB[u.norma][CAB[u.norma].length - 1])[1];
  const t = ART[u.norma];
  if (!t) throw new Error("norma sin tabla: " + u.norma);
  let n = parseInt((c.match(/^articulos? (\d+)/) || [])[1] || [...(u.arts || [])][0], 10);
  if (/^disposicion|exposicion|preambulo/.test(c)) n = 999;
  return t.find(x => (n || 999) <= x[0])[1];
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
const cab = "/* completado por prompts/herramientas/clave-enlazar-t13-t16.js */\n";
fs.writeFileSync(`clave-tests/t${T}-sec.js`, cab + "(window.CLAVE_SEC=window.CLAVE_SEC||{})[" + T + "]=" + JSON.stringify(sec) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-esq.js`, cab + "(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[" + T + "]=" + JSON.stringify([...esq]) + ";\n(window.CLAVE_LINK=window.CLAVE_LINK||{})[" + T + "]=" + JSON.stringify([...banco.keys()]) + ";\n");
fs.writeFileSync(`clave-tests/t${T}-todo.js`, cab + "(window.CLAVE_TODO=window.CLAVE_TODO||{})[" + T + "]=" + JSON.stringify(TODO.filter(g => g.q.length)) + ";\n");
const enSec = new Set(sec.flat());
console.log("T" + T + " banco " + banco.size + " · en el esquema " + esq.size + " · añadidas en desplegable " + Object.values(extra).flat().length + " · sin apartado " + [...banco.keys()].filter(i => !enSec.has(i)).length + " · nuevas en todo " + nuevas);
