/* Esquema clave T4 (criterio 08/12/2026): artículos y apartados con R + EXOF / EXAMEN / EX / ✱; los «NR» fuera salvo marca.
   Colores y negrita leídos del temario escaneado (colores-escaneado.py). Uso: node prompts/herramientas/clave-v5/hacer.js
   Parte de clave-v4.js sin tocarlo: aplica los cambios en memoria y genera repaso-t4-esquema-clave-nuevo.html */
const fs = require("fs"), path = require("path"); const RAIZ = path.resolve(__dirname, "..", "..", "..");
let s = fs.readFileSync(path.join(RAIZ, "prompts/herramientas/clave-v4.js"), "utf8").replace(/\r/g, "");
const rep = (a, b) => { if (!s.includes(a)) throw new Error("falta: " + a.slice(0, 70)); s = s.replace(a, () => b); };

/* ---- qué artículos NO llevan R y qué apartados llevan «NR» (leído a ojo en el escaneado) ---- */
const REGLAS = `
const SIN_R = { CFS: ["4","8 bis","8 ter","22","23","23 bis","24","25","25 bis","26","27","27 bis","28","38","44","45","37 bis"], GEFC: ["36","79","122","123","124"], PRUM: [], DEC: [] };
const NR = {
 CFS: {"8":["2 sexies","2 septies","6","7","8"],"8 quinquies":["7","8","10"],"10":["3 ter"],"14":["6"],"17":["4"]},
 GEFC: {"21":["5","6"],"26":["4","5","6"],"29":["3","4","7","8"],"31":["5","7"],"32":["4","5","6","8","9","10"],"34":["5"],"37":["4"],"38":["1"],"39":["9","10","11","12","13"],"42":["8"],"44":["4"],"45":["2"],"48":["3"],"50":["5"],"52":["2"],"53":["5"],"54":["3"],"57":["3","6","11"],"58":["3"],"60":["2"],"62":["1","2","4","5"],"63":["5","6"],"64":["4","5","7","11","14"],"68":["2","3","5"],"72":["2"],"73":["4"],"74":["5"],"75":["2"],"76":["3"],"82":["3","5"],"86":["1","2"],"92":["1","2","3"],"96":["1"],"100":["3","5","8"],"102":["4","5","6","7"],"104":["5"],"105":["3"],"113":["1","2"],"114":["1","3"],"115":["7","8","9","11","12","13"],"116":["6","10"]},
 PRUM: {"2":["3"],"15":["1"]}, DEC: {"28":["2"],"35":["2"],"36":["4"]} };
const normaDe = a => a.k >= 132 ? (/^CFS/.test(a.cab) ? "CFS" : /^GEFC/.test(a.cab) ? "GEFC" : /^Prüm/.test(a.cab) ? "PRUM" : null)
  : /^(Anexo|Considerandos)/.test(a.cab) ? null : a.k <= 36 ? "CFS" : a.k <= 88 ? "GEFC" : a.k <= 102 ? "PRUM" : a.k <= 111 ? "DEC" : null;
const NUM = "\\\\d+(?: (?:bis|ter|quater|quáter|quinquies|sexies|septies))?";
function conR(a) {
  const n = normaDe(a), res = new Set(); if (!n) return res;
  const uno = (a.cab.match(new RegExp("(?:^Artículo|arts?\\\\.) (" + NUM + ")(?![0-9])")) || [])[1];
  const unico = /^Artículo /.test(a.cab);
  let art = uno || null, ap = null;
  for (const u of a.us) {
    if (!u.padre) {
      let m = u.t.match(new RegExp("^Art\\\\. (" + NUM + ")\\\\.?\\\\s*\\\\(?(" + NUM + ")?"));
      if (m) { art = m[1]; ap = m[2] || null; }
      else if ((m = u.t.match(new RegExp("^\\\\((" + NUM + ")\\\\)")))) ap = m[1];
      else if ((m = u.t.match(new RegExp("^(" + NUM + ")\\\\.(?:(" + NUM + "))?")))) { if (unico) ap = m[1]; else { art = m[1]; ap = m[2] || null; } }
    }
    if (!art || SIN_R[n].includes(art)) continue;
    if (ap && ((NR[n][art] || []).includes(ap))) continue;
    res.add(u.pid);
  }
  return res;
}
`;
rep("function genera(N) {", REGLAS + "\n/* colores y negrita del escaneado → letras del párrafo */\nconst PAL = JSON.parse(fs.readFileSync(\"prompts/herramientas/clave-v5/t4-palabras.json\", \"utf8\"));\n" + require("./alinear.js").toString() + "\nfunction genera(N) {");
/* criterio de entrada: R o marca (ya no basta con tener preguntas) */
rep(`  for (const a of arts) for (const p of a.us.filter(u => !u.padre)) {
    const marcado = u => u.marcas.length || u.r.length;
    const MINQ = +(process.env.CLAVE_MINQ || 2);
    if (marcado(p) || p.q.size >= MINQ) incl.add(p);
    for (const h of p.hijos) if (marcado(h) || h.q.size >= MINQ) { incl.add(h); incl.add(p); }
    if (p.hijos.length && /:$/.test(p.t)) {
      let todas = marcado(p);
      for (const id of p.q) { const q = porId.get(id), ok = q.opciones[q.correcta]; if (esFalsa(q) || generica(ok)) todas = true; else { const c = p.hijos.filter(h => cubre(ok, h.t) >= 0.6); if (c.length) c.forEach(h => incl.add(h)); else if (cubre(ok, p.t) < 0.6) todas = true; } }
      if (todas) p.hijos.forEach(h => incl.add(h));
    }
  }`, `  let porR = 0, porMarca = 0;
  for (const a of arts) {
    const R = conR(a);
    for (const u of a.us) if (u.marcas.length || R.has(u.pid)) { incl.add(u); if (u.padre) incl.add(u.padre); if (u.marcas.length) porMarca++; else porR++; }
  }
  alinear(arts, PAL, incl);
  console.log("por marca", porMarca, "| por R", porR);`);
rep("completa(u); u.full", "u.full");
rep('const t = u.t, c = u.c.slice();\n  if (roja)', 'const t = u.t, c = u.c.slice(), neg = u.neg || [];\n  if (roja)');
rep("while (j < t.length && c[j] === c[i]) j++; const s = esc(t.slice(i, j));", "while (j < t.length && c[j] === c[i] && !neg[j] === !neg[i]) j++; let s = esc(t.slice(i, j)); if (neg[i]) s = \"<strong>\" + s + \"</strong>\";");
/* el recorte «(…)» conserva la negrita */
rep("let nt = \"\", nc = [], omit = false;", "let nt = \"\", nc = [], omit = false, nn = [];");
rep("nt += t.slice(a, b); nc.push(...u.c.slice(a, b));", "nn.length = nt.length; nt += t.slice(a, b); nc.push(...u.c.slice(a, b)); for (let i = a; i < b; i++) nn.push((u.neg || [])[i] || 0);");
rep("u.t = nt; u.c = nc;", "u.t = nt; u.c = nc; u.neg = nn;");
/* fuera las secciones que repiten o que no salen de tus marcas */
rep("if (cuadros && !process.env.CLAVE_SIN_CUADROS)", "if (false)");
rep("if (filas.length) h +=", "if (false) h +=");
rep("if (resto.length) { SEC.z", "if (false) { SEC.z");
rep("n >= 3; ids.forEach", "n >= 3; ids.forEach");
rep("Entra lo que lleva <b>marca en tu temario</b> o <b>pregunta del banco oficial</b>. Letra negra con fondo = tu subrayado", "Entra lo que lleva <b>R</b> en tu temario o marca EXOF, examen, EX o ✱. Colores y negrita = los de tu temario");
rep('punto" + (f > 1 ? "s" : "") + " sin marca ni pregunta)', 'punto" + (f > 1 ? "s" : "") + " sin R ni marca)');
rep("<script src=\"${VOZ}\"></script>", "<script src=\"${VOZ}\"></script>\n<script src=\"clave-marcas.js?v=2\" defer></script>");
rep("</style></head><body>", "b.o{background:rgba(244,162,97,.6)!important}b.v{background:rgba(143,207,157,.65)!important}b.n{background:rgba(120,191,232,.6)!important}b.p{background:rgba(185,155,232,.55)!important}b.y{background:rgba(243,220,98,.65)!important}b.o,b.v,b.n,b.p,b.y{color:#111!important;font-weight:400;-webkit-print-color-adjust:exact;print-color-adjust:exact}li strong,td strong{font-weight:800;color:#111!important}th strong{font-weight:800}mark strong{color:inherit!important}</style></head><body>");
require("./inyecta.js")(rep, fs);
const mod = new (require("module"))(path.join(RAIZ, "prompts/herramientas/clave-v4.js"));
mod.filename = mod.id; mod.paths = require("module")._nodeModulePaths(path.dirname(mod.id));
process.argv = [process.argv[0], mod.id, "4"]; mod._compile(s, mod.id);
