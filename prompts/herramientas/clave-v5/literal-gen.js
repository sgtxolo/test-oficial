/* Muestra del T4 con las frases LITERALES del temario subrayado (con tus colores) en cada artículo.
   Entrada: repaso-t4-muestra-completa.html (cuadros, fotos, cajas, marcas). Salida: repaso-t4-muestra-literal.html.
   Cada línea antigua cede sus marcas (EX, ✱, ×n con sus preguntas) a la frase literal más parecida. */
const fs = require("fs");
const { ART, norm } = require("./literal-t4.js");
const alin = require("./alinear.js"), pintaEsq = require("./render.js");
const PAL = JSON.parse(fs.readFileSync("prompts/herramientas/clave-v5/t4-palabras.json", "utf8"));
const esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const limpia = x => x.replace(/<span class="(?:m-nota[^"]*|tag-nuevo|m-ast|m-flecha)"[^>]*>[\s\S]*?<\/span>/g, " ").replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/* colores y negritas REALES del temario escaneado (OCR) sobre el texto literal de cada artículo */
const ARTS = Object.keys(ART).map(k => ({ k, us: [...ART[k].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(p => ({ t: limpia(p[1]) })).filter(u => u.t.length > 3) }));
alin(ARTS, PAL, new Set(ARTS.flatMap(a => a.us)));
const FR = {};
for (const a of ARTS) FR[a.k] = a.us.flatMap(u => { const r = pintaEsq(u, esc); const m = r.match(/^([\s\S]*?)(?:<ul class="fr">([\s\S]*)<\/ul>)?$/); return [m[1], ...(m[2] ? [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1]) : [])]; }).filter(f => /<(?:b|strong)[ >]/.test(f) || /class="(?:cua|ray)"/.test(f));
const plano = x => x.replace(/<[^>]+>/g, " ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const raices = x => new Set((plano(x).match(/[a-z0-9]{4,}/g) || []).map(w => w.length > 5 ? w.slice(0, w.length - 2) : w));
let h = fs.readFileSync("repaso-t4-muestra-completa.html", "utf8");
const partes = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/);
let cambiadas = 0, sinFrases = [];
const out = partes.map(t => {
  if (!t.startsWith("<h3>")) return t;
  const titulo = (t.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1]; if (!titulo) return t;
  const kk = norm(titulo); if (!ART[kk]) return t;
  const F = FR[kk]; if (!F.length) { sinFrases.push(titulo.trim()); return t; }
  /* marcas de las líneas antiguas (solo de las listas de la sección, no de los datos del compañero) */
  const quitadas = []; let primero = -1;
  const sinUl = t.replace(/<ul(?! class="comp")[^>]*>[\s\S]*?<\/ul>(?:\s*<\/li>\s*<\/ul>)*/g, (m, off) => { if (primero < 0) primero = off; quitadas.push(m); return primero === off ? "@@UL@@" : ""; });
  if (primero < 0) return t;
  const lis = []; for (const u of quitadas) for (const li of u.matchAll(/<li>((?:(?!<li>|<ul|<\/li>)[\s\S])*)/g)) lis.push(li[1]);
  const R = F.map(raices);
  const B = F.map(() => ({ e: new Set(), as: false, ids: new Set() }));
  for (const li of lis) {
    const idsL = [...new Set([...li.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
    const ex = [...li.matchAll(/<span class="(?:e|ex)">([^<]*)<\/span>/g)].map(x => x[1]);
    const as = /<span class="as">/.test(li);
    if (!idsL.length && !ex.length && !as) continue;
    const r = raices(li.replace(/<span[\s\S]*?<\/span>/g, ""));
    let best = 0, bs = -1; R.forEach((s, i) => { let c = 0; for (const w of r) if (s.has(w)) c++; const sc = c / Math.sqrt(1 + s.size); if (sc > bs) { bs = sc; best = i; } });
    ex.forEach(x => B[best].e.add(x)); if (as) B[best].as = true; idsL.forEach(x => B[best].ids.add(x));
  }
  const ul = "<ul>\n" + F.map((f, i) => { const b = B[i]; return "<li>" + f + (b.e.size ? " " + [...b.e].map(x => '<span class="e">' + x + "</span>").join(" ") : "") + (b.as ? ' <span class="as">✱</span>' : "") + (b.ids.size ? ' <span class="q" data-q="' + [...b.ids].join(",") + '">×' + b.ids.size + "</span>" : "") + "</li>"; }).join("\n") + "\n</ul>";
  cambiadas++;
  return sinUl.replace("@@UL@@", ul);
});
fs.writeFileSync("repaso-t4-muestra-literal.html", out.join("").replace("</head>", "<style>.cua{border:1.5px solid #c1121f;border-radius:4px;padding:0 3px;font-weight:700}.ray{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px}b.k{background:none}</style></head>").replace("MUESTRA en frases completas", "MUESTRA con las frases de tu temario subrayado"));
console.log("secciones cambiadas", cambiadas, "| sin frases:", sinFrases.length, sinFrases.slice(0, 8).join(" | "));
