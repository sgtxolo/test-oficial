/* T2: rellena «CUADROS · para repasar y comparar» y «PLAZOS Y CIFRAS · lo que más se confunde» (no cuentan como páginas del esquema).
   - Cuadros: los de expres-subrayado/cuadros-t2.js (los ya hechos del tema) de los artículos que están en el esquema, con el CSS de vis-clave.css.
   - Plazos y cifras: frases LITERALES (con sus colores; el azul = plazo/cifra) de los apartados del tema que llevan plazo, cifra o mayoría. Nada redactado de nuevo.
   node prompts/herramientas/clave-v5/t1-cuadros-plazos.js     (ejecutar al final, después de t1-solo-marcas.js) */
const fs = require("fs"); const P = "repaso-t2-esquema-clave-nuevo.html"; let F = fs.readFileSync(P, "utf8");
const { NORMA, artsDe, txt } = require("./t2-R.js");
const U2 = fs.readFileSync("tmp-t2/prueba-sin-filtrar.html", "utf8");
const MAPA = { a: "ley19", b: "conv196", c: "ley10", d: "palermo", e: "trata", f: "migrantes", g: "armas" }, ORD = ["ley19", "conv196", "ley10", "palermo", "trata", "migrantes", "armas"];
// artículos que hay en el esquema, por norma
const hay = {}, pts = {}; let norma = null;
for (const t of F.split(/(?=<h3|<h2)/)) { if (t.startsWith("<h2")) { norma = NORMA(txt(t)) || norma; continue; } if (!t.startsWith("<h3") || !norma) continue;
  const tit = txt(t.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].replace(/<(a|button)[\s\S]*?<\/(a|button)>/g, ""));
  const mk = (t.match(/class="(?:as|e|ex)"/g) || []).length; (hay[norma] = hay[norma] || new Set()); artsDe(tit).forEach(a => { hay[norma].add(a); pts[norma + a] = (pts[norma + a] || 0) + mk; }); for (const m of t.matchAll(/<div class="artl">Art\. ([^<]*)<\/div>/g)) hay[norma].add(m[1]); }
// cuadros
const w = { EXSUB_C: {} }; new Function("window", fs.readFileSync("expres-subrayado/cuadros-t2.js", "utf8"))(w); const CU = w.EXSUB_C[2] || {};
const cuad = []; for (const k of Object.keys(CU)) { const m = k.match(/^([a-z])-(\d+\w*)/); if (!m) continue; const nm = MAPA[m[1]]; if (!nm || !(hay[nm] && hay[nm].has(m[2]))) continue; for (const x of CU[k]) cuad.push({ nm, art: +m[2], t: x.t, h: x.h, p: pts[nm + m[2]] || 0 }); }
const TOPE_CUADROS = +(process.argv[2] || 16), TOPE_PLAZOS = +(process.argv[3] || 28);
const top = new Set([...cuad].sort((a, b) => b.p - a.p).slice(0, TOPE_CUADROS)); for (let i = cuad.length - 1; i >= 0; i--) if (!top.has(cuad[i])) cuad.splice(i, 1);
cuad.sort((a, b) => ORD.indexOf(a.nm) - ORD.indexOf(b.nm) || a.art - b.art);
const vistos = new Set(), cuadros = cuad.filter(c => !vistos.has(c.t) && vistos.add(c.t)).map(c => '<div class="cuadro-cl">' + c.h + "</div>").join("\n");
// plazos y cifras: filas literales con color azul (n) y palabra de plazo/cifra, de TODAS las filas del tema (también las que no entran en las 15 págs)
const RE = /\b(plazo|d[ií]as?|horas?|semanas?|meses|mes|años?|mayoría|tercios|unanimidad|veinte|treinta|nueve|doce|quince|sesenta|setenta|cuarenta)\b/i;
const NOMBRE = { ley19: "Ley 19/2003", conv196: "Convenio CoE 196", ley10: "Ley 10/2010", palermo: "Convención de Palermo", trata: "Protocolo de trata", migrantes: "Protocolo de migrantes", armas: "Protocolo de armas de fuego" };
const filas = []; let nrm = null;
for (const t of U2.split(/(?=<h3|<h2)/)) { if (t.startsWith("<h2")) { nrm = NORMA(txt(t)) || nrm; continue; } if (!t.startsWith("<h3")) continue;
  const tit = txt(t.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].replace(/<(a|button)[\s\S]*?<\/(a|button)>/g, "")).replace(/ · R\d*.*$/, "").replace(/\s+·\s+R\b.*$/, "").replace(/ \(texto completo\).*$/, "").replace(/\s+nuevo\b.*$/, "");
  for (const m of t.matchAll(/<tr><td[^>]*>([\s\S]*?)<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>|<li[^>]*>([\s\S]*?)<\/li>/g)) { const h = (m[3] !== undefined ? m[3] : m[2]).replace(/<span class="(?:q|as|e|ex|om)[^"]*"[^>]*>[\s\S]*?<\/span>/g, "").trim(); const x = txt(h);
    if (/class="n"/.test(h) && RE.test(x) && x.length < 600) filas.push({ tit: (NOMBRE[nrm] ? NOMBRE[nrm] + " · " : "") + tit, h, x }); } }
const vx = new Set(), plazos0 = filas.filter(r => !vx.has(r.x.slice(0, 80)) && vx.add(r.x.slice(0, 80))); const enEsq = r => F.includes(r.x.slice(0, 40)) ? 1 : 0; const plazos = plazos0.map((r, i) => ({ r, i })).sort((a, b) => enEsq(b.r) - enEsq(a.r) || a.i - b.i).slice(0, TOPE_PLAZOS).sort((a, b) => a.i - b.i).map(o => o.r);
const tabla = '<table>\n<tr><th style="width:24%">Dónde</th><th>Frase completa (plazos, cifras y mayorías en azul)</th></tr>\n' + plazos.map(r => "<tr><td><strong>" + r.tit + "</strong></td><td>" + r.h + "</td></tr>").join("\n") + "\n</table>";
const css = fs.readFileSync("prompts/herramientas/clave-v5/vis-clave.css", "utf8") + ".cuadro-cl{margin:8px 0}.vis{break-inside:avoid}";
F = F.replace(/<h2>CUADROS · para repasar y comparar<\/h2>[\s\S]*?(?=<h2>PLAZOS Y CIFRAS)/, () => "<h2>CUADROS · para repasar y comparar</h2>\n" + cuadros + "\n");
F = F.replace(/<h2>PLAZOS Y CIFRAS · lo que más se confunde<\/h2>[\s\S]*?(?=<div class="qa")/, () => "<h2>PLAZOS Y CIFRAS · lo que más se confunde</h2>\n" + tabla + "\n\n");
if (!/\.cuadro-cl\{/.test(F)) F = F.replace("</style></head>", () => css + "</style></head>");
fs.writeFileSync(P, F); console.log("cuadros", cuad.length, "(únicos " + vistos.size + ") | filas de plazos y cifras", plazos.length);
