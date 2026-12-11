/* Muestra del T4 con las frases LITERALES del temario subrayado en cada artículo y en cada cuadro.
   MODO=marcas (por defecto): colores de las marcas del esquema original.  MODO=escaneado: colores y negritas leídos del escaneado.
   Entrada: repaso-t4-muestra-completa.html (cuadros, fotos, cajas, marcas). Salida: repaso-t4-muestra-literal[-escaneado].html.
   Cada línea antigua cede sus marcas (EX, ✱, ×n con sus preguntas) a la frase literal más parecida.
   Cada fila de un cuadro pasa a llevar la frase literal completa del artículo que mejor le corresponde. */
const fs = require("fs");
const MODO = process.env.MODO || "marcas";
const TEMA = process.env.TEMA || "4";   /* otro tema: ESQ4=<esquema original volcado> TEMA=n COLORES=1 node literal-gen.js (entrada repaso-tN-base.html) */
const { ART, HEAD, norm, frases } = require("./literal-t4.js");
const esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const limpia = x => x.replace(/<span class="(?:m-nota[^"]*|tag-nuevo|m-ast|m-flecha)"[^>]*>[\s\S]*?<\/span>/g, " ").replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const FR = {}, MK = {}, PL = {};   /* MK: marcas del propio temario (✱, EX, EXOF) de cada frase */
if (MODO === "escaneado") {
  const alin = require("./alinear.js"), pintaEsq = require("./render.js");
  const PAL = JSON.parse(fs.readFileSync("prompts/herramientas/clave-v5/t4-palabras.json", "utf8"));
  const ARTS = Object.keys(ART).map(k => ({ k, us: [...ART[k].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(p => ({ t: limpia(p[1]) })).filter(u => u.t.length > 3) }));
  alin(ARTS, PAL, new Set(ARTS.flatMap(a => a.us)));
  for (const a of ARTS) FR[a.k] = a.us.flatMap(u => { const r = pintaEsq(u, esc); const m = r.match(/^([\s\S]*?)(?:<ul class="fr">([\s\S]*)<\/ul>)?$/); return [m[1], ...(m[2] ? [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1]) : [])]; }).filter(f => /<(?:b|strong)[ >]/.test(f) || /class="(?:cua|ray)"/.test(f));
} else for (const k of Object.keys(ART)) { FR[k] = frases(ART[k], !!process.env.RPLANO); MK[k] = FR[k].marks; PL[k] = FR[k].plain; }
let T45 = null;
if (process.env.COLORES) {
  if (TEMA === "4") { T45 = require("./t45-limpia.js"); T45.forEach((x, i) => { FR["t45:" + i] = x.frases; }); }
  const U = require("./colores-t4.js")(FR); for (const k in U) if (!k.startsWith("t45:")) FR[k] = U[k];
  if (T45) T45 = T45.map((x, i) => ({ titulo: x.titulo, frases: U["t45:" + i] }));
}
const inserta45 = html => !T45 ? html : html.replace("<h2>4.6", '<h2>4.5 — REGLAMENTO (UE) 2024/1349 DEL PARLAMENTO EUROPEO Y DEL CONSEJO, DE 14 DE MAYO DE 2024: PROCEDIMIENTO FRONTERIZO DE RETORNO (NUEVO)</h2>\n' + T45.filter(x => !/^Considerandos/.test(x.titulo)).map(x => "<h3>" + x.titulo + "</h3>\n<ul>\n" + x.frases.map(f => "<li>" + f + "</li>").join("\n") + "\n</ul>\n").join("\n") + "\n<h2>4.6");
const plano = x => x.replace(/<[^>]+>/g, " ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const raices = x => new Set((plano(x).match(/[a-z0-9]{4,}/g) || []).map(w => w.length > 5 ? w.slice(0, w.length - 2) : w));
let h = fs.readFileSync(TEMA === "4" ? "repaso-t4-muestra-completa.html" : "repaso-t" + TEMA + "-base.html", "utf8");
const partes = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/).filter(p => !(p.startsWith("<h3>") && /marcado en tu temario<\/span><\/h3>/.test(p.slice(0, 600))));   /* los apartados nuevos de una pasada anterior se rehacen */
let cambiadas = 0, filas = 0, filasTot = 0, sinFrases = [];
const insignias = b => (b.e.size ? " " + [...b.e].map(x => '<span class="e">' + x + "</span>").join(" ") : "") + (b.as ? ' <span class="as">✱</span>' : "") + (b.ids.size ? ' <span class="q" data-q="' + [...b.ids].join(",") + '">×' + b.ids.size + "</span>" : "");
const usada = {};   /* clave de artículo -> índice de la parte donde ya está */
const numsDe0 = t => [...((t.match(/^articulos?((?: \d+(?: bis| ter| quater| quinquies)?(?: y| a)?)+)/) || [])[1] || "").matchAll(/\d+/g)].map(x => x[0]);
const clavesAll = Object.keys(ART), exactas = new Set(partes.filter(p => p.startsWith("<h3>")).map(p => norm((p.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1] || "")).filter(k => ART[k]));
const out = partes.map((t, idx) => {
  if (!t.startsWith("<h3>")) return t;
  const titulo = (t.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1]; if (!titulo) return t;
  let kk = norm(titulo);
  if (!ART[kk]) {   /* título distinto al del esquema: si su número de artículo es único en el esquema (y ese artículo no tiene ya apartado propio), es el mismo artículo */
    const nn = numsDe0(kk)[0], c = nn ? clavesAll.filter(k => numsDe0(k)[0] === nn && !exactas.has(k)) : [];
    if (c.length === 1 && usada[c[0]] === undefined) kk = c[0]; else return t;
  }
  usada[kk] = idx;
  const F = FR[kk]; if (!F.length) { sinFrases.push(titulo.trim()); return t; }
  const quitadas = []; let primero = -1;
  let sinUl = t.replace(/<ul(?! class="comp")[^>]*>[\s\S]*?<\/ul>(?:\s*<\/li>\s*<\/ul>)*/g, (m, off) => { if (primero < 0) primero = off; quitadas.push(m); return primero === off ? "@@UL@@" : ""; });
  /* lista anidada: lo que queda del <li> exterior tras la primera </ul> (resto de puntos del artículo) se trata como lista quitada */
  sinUl = sinUl.replace(/@@UL@@((?:\s*<span class="om">[^<]*<\/span>)?\s*<\/li>(?:\s*<li>(?:(?!<ul|<\/li>)[\s\S])*<\/li>)*\s*<\/ul>)/, (m, r) => { quitadas.push(r); return "@@UL@@"; });
  const lis = []; for (const u of quitadas) for (const li of u.matchAll(/<li>((?:(?!<li>|<ul|<\/li>)[\s\S])*)/g)) lis.push(li[1]);
  const R = F.map(raices); const PLN = PL[kk] || [];
  const B = F.map(() => ({ e: new Set(), as: false, ids: new Set() }));
  const asigna = (txt, extra) => {
    const idsL = [...new Set([...extra.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
    const ex = [...extra.matchAll(/<span class="(?:e|ex)">([^<]*)<\/span>/g)].map(x => x[1]);
    const as = /<span class="as">/.test(extra);
    if (!idsL.length && !ex.length && !as) return;
    const r = raices(txt); let best = 0, bs = -1;
    R.forEach((s, i) => { if (PLN[i]) return; let c = 0; for (const w of r) if (s.has(w)) c++; const sc = c / Math.sqrt(1 + s.size); if (sc > bs) { bs = sc; best = i; } });
    ex.forEach(x => B[best].e.add(x)); if (as) B[best].as = true; idsL.forEach(x => B[best].ids.add(x));
  };
  (MK[kk] || []).forEach((m, i) => { if (PLN[i]) return; for (const x of m.split(",")) { if (x === "*") B[i].as = true; else if (x) B[i].e.add(x); } });   /* las marcas del temario mandan: la frase de un párrafo marcado entra siempre */
  for (const li of lis) asigna(li.replace(/<span[\s\S]*?<\/span>/g, ""), li);
  /* cuadros: cada fila lleva la frase literal más parecida; esa frase sale de la lista para no repetirla */
  const usadas = new Set();
  let cuerpo = sinUl.replace(/<tr>(<td[^>]*>[\s\S]*?<\/td>)<td([^>]*)>([\s\S]*?)<\/td><\/tr>/g, (fila, c1, a2, c2) => {
    filasTot++;
    const marcas = (c2.match(/<span[^>]*(?:class="(?:q[^"]*|e|ex|as)"|data-q)[^>]*>[^<]*<\/span>/g) || []).join(" ");
    const celda = c2.replace(/<span[^>]*>[^<]*<\/span>/g, "");
    const rl = raices(c1), rcel = raices(celda); if (rcel.size < 1 && rl.size < 1) return fila;
    let best = -1, bs = 0;
    /* la frase que contiene el rótulo de la fila y/o las palabras de su celda; puede servir a varias filas */
    R.forEach((s, i) => { if (PLN[i]) return; let l = 0, c = 0; for (const w of rl) if (s.has(w)) l++; for (const w of rcel) if (s.has(w)) c++;
      const L = rl.size ? l / rl.size : 0, C = rcel.size ? c / rcel.size : 0; const sc = 1.5 * L + C - 0.002 * s.size; if ((L >= 0.6 || C >= 0.5) && l + c >= 2 && sc > bs) { bs = sc; best = i; } });
    if (best < 0) return fila;
    usadas.add(best); filas++;
    const b = B[best]; const m0 = marcas ? " " + marcas : "";
    return "<tr>" + c1 + "<td" + a2 + ">" + F[best] + insignias(b) + m0 + "</td></tr>";
  });
  /* criterio del esquema clave: solo lo marcado (EXOF, EX, ✱) o con pregunta del banco; los artículos con R se resumen aparte desde el temario subrayado (CON_R=1 los deja enteros) */
  const conR = /(?:^|\s)R\d+\b|·\s*R\s*$/.test(titulo.replace(/<[^>]+>/g, " ").trim()), marcada = b => b.e.size || b.as || b.ids.size;
  const li = F.map((f, i) => usadas.has(i) || !(process.env.TODAS || (process.env.CON_R && conR) || marcada(B[i])) ? "" : "<li>" + f + insignias(B[i]) + "</li>").filter(Boolean);
  const ul = li.length ? "<ul>\n" + li.join("\n") + "\n</ul>" : "";
  cambiadas++;
  if (primero >= 0) return cuerpo.replace("@@UL@@", ul);
  /* apartado de solo cuadros: las frases marcadas que no cupieron en filas van debajo, antes de la captura */
  if (!ul) return cuerpo;
  const fd = cuerpo.indexOf('<details class="foto">');
  return fd >= 0 ? cuerpo.slice(0, fd) + ul + "\n" + cuerpo.slice(fd) : cuerpo.replace(/\s*$/, "\n") + ul + "\n";
});
/* artículos del temario con párrafos marcados (✱, EX, EXOF) que no tienen apartado en el esquema clave: apartado nuevo solo con sus frases marcadas */
{
  const claves = Object.keys(ART), titulosApp = partes.filter(p => p.startsWith("<h3>")).map(p => norm((p.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1] || ""));
  /* un apartado de la app llamado solo "Artículo 25" cubre al artículo del esquema "Artículo 25 — título" si es el único */
  const cubierta = new Set(); for (const tt of titulosApp) { if (ART[tt]) continue; const c = claves.filter(k => k.startsWith(tt + " ")); if (c.length === 1) cubierta.add(c[0]); }
  /* un apartado de la app que no casó pero lleva el mismo número de artículo ya cubre ese artículo: no se duplica (si hay normas con numeración repetida, se prefiere no crear a duplicar) */
  const numsDe = t => [...((t.match(/^articulos?((?: \d+(?: bis| ter| quater| quinquies)?(?: y| a)?)+)/) || [])[1] || "").matchAll(/\d+/g)].map(x => x[0]);
  const numsApp = new Set(titulosApp.filter(t => !ART[t]).flatMap(numsDe));
  for (const k of claves) if (usada[k] === undefined && numsDe(k).some(n => numsApp.has(n))) cubierta.add(k);
  const nuevas = {}; let creadas = 0, frasesNuevas = 0;
  claves.forEach((k, pos) => {
    if (usada[k] !== undefined || cubierta.has(k)) return;
    const idx = process.env.NUEVAS_TODO && (!process.env.NUEVAS_FILTRO || require(require("path").resolve(process.env.NUEVAS_FILTRO))(k)) ? FR[k].map((_, i) => i) : (MK[k] || []).map((m, i) => m ? i : -1).filter(i => i >= 0); if (!idx.length) return;
    let prev = -1; for (let j = pos - 1; j >= 0; j--) if (usada[claves[j]] !== undefined) { prev = usada[claves[j]]; break; }
    const lis = idx.map(i => { const b = { e: new Set(), as: false, ids: new Set() }; for (const x of MK[k][i].split(",")) { if (x === "*") b.as = true; else if (x) b.e.add(x); } return "<li>" + FR[k][i] + insignias(b) + "</li>"; });
    (nuevas[prev] = nuevas[prev] || []).push("<h3>" + esc(HEAD[k]) + ' <span class="ex">nuevo · marcado en tu temario</span></h3>\n<ul>\n' + lis.join("\n") + "\n</ul>\n");
    creadas++; frasesNuevas += lis.length;
  });
  const primeraH3 = out.findIndex(p => p.startsWith("<h3>"));
  for (const k of Object.keys(nuevas).map(Number).sort((x, y) => y - x)) { const donde = k < 0 ? primeraH3 : k + 1; out.splice(donde, 0, ...nuevas[k]); }
  console.log("apartados nuevos por párrafos marcados:", creadas, "| frases:", frasesNuevas);
}
const sal = process.env.COLORES ? "repaso-t" + TEMA + "-prueba-colores.html" : MODO === "escaneado" ? "repaso-t4-muestra-literal-escaneado.html" : "repaso-t4-muestra-literal.html";
/* listas anidadas: si al quitar la lista exterior sobran cierres </li></ul>, se quitan (solo en apartados descuadrados) */
for (let i = 0; i < out.length; i++) if (out[i].startsWith("<h3>")) { const c = r => (out[i].match(r) || []).length; if (c(/<\/ul>/g) > c(/<ul[ >]/g)) out[i] = out[i].replace(/(<\/ul>\s*<span class="om">[^<]*<\/span>)<\/li>\s*<\/ul>/g, "$1"); }
fs.writeFileSync(sal, inserta45(out.join("")).replace("</head>", "<style>.cua{border:1.5px solid #c1121f;border-radius:4px;padding:0 3px;font-weight:700}.ray{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px}b.k{background:none}</style></head>").replace("MUESTRA en frases completas", ""));
if (TEMA === "4") { /* muestra solo del 4.1: cabecera + 4.1 + cierre de la página (sin 4.2 en adelante ni el bloque de preguntas oficiales) */
  const todo = fs.readFileSync(sal, "utf8"), b = todo.indexOf("<h2>4.2"), a = todo.indexOf('<div id="aud">');
  if (b > 0 && a > b) { let corte = b, n = 0; for (const m of todo.slice(0, b).matchAll(/<h3>/g)) if (++n === 16) { corte = m.index; break; }
  fs.writeFileSync((process.env.COLORES ? "repaso-t4-prueba-colores-4-1.html" : sal.replace("muestra-literal", "muestra-4-1")), todo.slice(0, corte) + todo.slice(a)); }
}
if (sinFrases.length) console.log("SIN FRASES:", sinFrases.join(" || "));
console.log(MODO, "| secciones", cambiadas, "| filas de cuadro con frase literal", filas, "de", filasTot, "| sin frases:", sinFrases.length);
