/* T1: criterio R manuscrita (inventario en notas-t1-R.md).  node t1-R.js pre  -> pone « · R» a los apartados con R en repaso-t1-base.html
   (quita las R impresas «· Rn»).  node t1-R.js post -> filtra repaso-t1-prueba-colores.html: en cada apartado solo quedan los apartados con R,
   o con marca (✱/EX/EXOF) o con pregunta del banco.  Los cuadros se dejan. Esquema original volcado en tmp-t1/esq1.html. */
const fs = require("fs");
const ALL = "all";
const INV = {
  roma: { "5": [1], "6": ALL, "7": [1, 2], "8bis": [1, 2], "9": [2, 3], "11": [1], "12": [3], "13": ALL, "15": [1, 3, 4, 5], "15bis": [2, 4, 5, 6, 7, 8], "15ter": [2], "16": ALL, "18": [1, 2, 3, 6, 7], "19": [2, 6, 9], "21": ALL, "53": [1, 4], "54": [1, 3], "56": [1], "58": [1, 7], "59": [2, 4, 5, 7], "61": [6, 7, 9], "86": ALL, "87": [1, 5], "89": [3], "91": [1], "92": [1], "94": [1], "99": [1, 2, 3, 4], "100": ALL },
  lo: { "1": ALL, "3": ALL, "4": ALL, "5": ALL, "6": ALL, "7": ALL, "8": ALL, "9": ALL, "11": ALL, "12": [1, 3, 4], "14": ALL, "15": [1, 2, 3], "16": [1, 2], "17": [1], "20": [2], "21": ALL, "25": ALL },
  carta: { "pre": ["#2"], "17": [1], "33": [1], "34": [1], "48": [1], "49": [1], "50": ALL, "51": [1], "52": [1, 5] },
  cde: { "1": ["a", "d"], "25": ALL, "28": ["a", "b"], "29": ["#1"], "40": ["a"], "41": ["c", "d"] },
  cedh: { "6": [1, 3], "10": [1], "29": [1, 2], "36": [1, 3] },
  acuerdo: { "6": [1], "8": [1, 2], "10": [1, 2], "13": [1, 2], "15": [1, 6, 7] }
};
for (const a of [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 14, 15, 19, 23, 24, 27, 28, 29, 32, 35, 37, 38, 39, 40, 41, 42, 43, 44, 47]) INV.carta[a] = ALL;
for (const a of [2, 3, 4, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 22, 32, 33, 34, 35, 36, 37, 38, 39]) INV.cde[a] = ALL;
for (const a of [2, 4, 5, 12, 13, 15, 19, 20, 22, 23, 25, 26, 27, 28, 30, 31, 34, 35, 39, 42, 43, 45, 46, 47, 50, 51]) INV.cedh[a] = ALL;
for (const a of [2, 3, 4, 11, 26, 28, 29, 30, 32]) INV.acuerdo[a] = ALL;
const NORMA = t => /^1\.5/.test(t) ? "roma" : /^1\.1/.test(t) ? "lo" : /^1\.2/.test(t) ? "carta" : /^1\.3/.test(t) ? "cde" : /^1\.4/.test(t) ? "cedh" : /^1\.6/.test(t) ? "acuerdo" : null;
const txt = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/* artículos que cita el título de un apartado de la app */
function artsDe(titulo) {
  let head = txt(titulo).split(" — ")[0].replace(/\s*·.*$/, "");
  if (/^Pre[aá]mbulo/i.test(head)) return ["pre"];
  if (!/^Art[ií]culos?\s/i.test(head)) return [];
  head = head.replace(/^Art[ií]culos?\s/i, "").replace(/art[ií]culo\s/gi, "");
  const out = []; head = head.replace(/(\d+)\s+a\s+(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b; i++) out.push(String(i)); return " "; });
  for (const m of head.matchAll(/(\d+)(?:\s+(bis|ter))?/g)) out.push(m[1] + (m[2] || ""));
  return out;
}
const cubre = (n, a, ap) => { const v = (INV[n] || {})[a]; return v === ALL || (Array.isArray(v) && (ap === undefined || v.includes(ap))); };
const tieneR = (n, a) => !!(INV[n] || {})[a];
if (require.main !== module) { module.exports = { INV, NORMA, artsDe, tieneR, txt }; return; }

/* rellena los «(…)» interiores de una frase con el texto literal del temario limpio (solo si los dos extremos se localizan sin duda) */
let TEM = null; const stats = { llenos: 0, sinCasar: 0 };
const bajo = x => x.toLowerCase().replace(/\s+/g, " ").trim();
function rellena(liHtml) {
  if (!/\(…\)/.test(liHtml)) return liHtml;
  if (!TEM) TEM = bajo(fs.readFileSync("prompts/temario-limpio/tema1/temario.txt", "utf8").replace(/=====PAG \d+=====/g, " ").replace(/(\p{L})-\s*\n\s*(\p{L})/gu, "$1$2"));
  const plano = txt(liHtml.replace(/<span class="(?:as|e|ex|q)[^>]*>[^<]*<\/span>/g, ""));
  const segs = plano.split("(…)"); const huecos = [];
  for (let i = 0; i < segs.length - 1; i++) {
    const L = bajo(segs[i]).split(" ").filter(Boolean).slice(-6).join(" "), R = bajo(segs[i + 1]).replace(/^[\s.,;:]+/, "").split(" ").filter(Boolean).slice(0, 6).join(" ");
    if (!L || !R || L.length < 12 || R.length < 12) { huecos.push(null); continue; }
    let found = null, p = -1;
    while ((p = TEM.indexOf(L, p + 1)) >= 0) { const a = p + L.length, b = TEM.indexOf(R, a); if (b >= 0 && b - a < 2500 && b - a > 3) { if (found) { found = "dup"; break; } found = TEM.slice(a, b).trim(); } }
    huecos.push(found && found !== "dup" && !/temario|ascenso a oficial|derechos humanos \||tomo 1/.test(found) ? found : null);
  }
  let k = 0, ok = 0;
  const out = liHtml.replace(/\(…\)/g, m => { const x = huecos[k++]; if (!x) return m; ok++; return x.replace(/&/g, "&amp;").replace(/</g, "&lt;"); });
  stats.llenos += ok; stats.sinCasar += huecos.length - ok; return out;
}

/* apartados con R reescritos a mano con el texto íntegro del temario limpio (t1-completos.json: [inicio del li, texto]) */
const COMP = JSON.parse(fs.readFileSync(__dirname + "/t1-completos.json", "utf8")); const compStats = { hechos: 0 };
const insign = c => (c.match(/<span class="(?:as|e|ex|q)[^>]*>[^<]*<\/span>/g) || []).join(" ");
function completa(li) {
  if (!/\(…\)/.test(li)) return li; const p = txt(li.replace(/<span class="(?:as|e|ex|q)[^>]*>[^<]*<\/span>/g, ""));
  for (const [k, v] of COMP) if (p.startsWith(k)) { compStats.hechos++; const b = insign(li); return "<li>" + v.replace(/&/g, "&amp;").replace(/</g, "&lt;") + (b ? " " + b : "") + "</li>"; }
  return li;
}
const modo = process.argv[2];
if (modo === "pre") {
  let h = fs.readFileSync("repaso-t1-base.html", "utf8"), norma = null, n = 0;
  h = h.split(/(?=<h3>|<h2[ >])/).map(t => {
    if (t.startsWith("<h2")) { norma = NORMA(txt(t)) || norma; return t; }
    if (!t.startsWith("<h3>")) return t;
    const k = t.indexOf("</h3>"); let head = t.slice(0, k + 5);
    const t0 = (head.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1] || "";
    head = head.replace(/ · (?:R\d+\s*)+/g, " ");
    if (norma && artsDe(t0).some(a => tieneR(norma, a))) { n++; head = head.replace(/\s*(<a class="bt"|<\/h3>)/, " · R $1"); }
    return head + t.slice(k + 5);
  }).join("");
  fs.writeFileSync("repaso-t1-base.html", h); console.log("apartados con R:", n);
} else if (modo === "post") {
  /* trozos del esquema original: norma, artículo, apartado */
  const esq = fs.readFileSync("tmp-t1/esq1.html", "utf8"); const TR = []; let norma = null;
  for (const blk of esq.split(/(?=<div class="bloque-titulo">|<div class="articulo">)/)) {
    if (blk.startsWith('<div class="bloque-titulo">')) { norma = NORMA(txt(blk.slice(0, 300))) || norma; continue; }
    const head = txt((blk.match(/articulo-head">([\s\S]*?)<\/div>/) || [])[1] || ""); let art = /^Pre[aá]mbulo/i.test(head) ? "pre" : ((head.match(/^Art[ií]culo (\d+(?: bis| ter)?)(?!\d)(?! y| a|,)/) || [])[1] || "").replace(" ", "") || null, ap, chunk = 0;
    for (const p of blk.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
      let t = txt(p[1]); chunk++;
      const ma = t.match(/^Art\. (\d+(?: bis| ter)?)\.\s*/); if (ma) { art = ma[1].replace(" ", ""); ap = undefined; t = t.slice(ma[0].length); }
      let ultimo = ap; const partes = [];
      /* marcadores internos «2. Texto» solo si siguen la numeración */
      const re = /(?:^|\s)(\d{1,2})\.\s+(?=[A-ZÁÉÍÓÚ¿«(…])|(?:^|\s)([a-z])\)\s+(?=[A-ZÁÉÍÓÚa-z¿«(…])/g; let last = 0, m; const marks = [];
      while ((m = re.exec(t))) { marks.push({ i: m.index + (m[0].match(/^\s/) ? 1 : 0), n: m[1] ? +m[1] : m[2] }); }
      let cur = ap, pos = 0, prev = typeof ap === "number" ? ap : 0;
      const trozos = [];
      for (const mk of marks) {
        if (typeof mk.n === "number") { if (mk.n === prev + 1 || (mk.n === 1 && prev === 0)) { if (mk.i > pos) trozos.push({ ap: cur, t: t.slice(pos, mk.i) }); cur = mk.n; prev = mk.n; pos = mk.i; } }
        else if (typeof cur !== "number" && typeof prev === "number" && prev === 0) { if (mk.i > pos) trozos.push({ ap: cur, t: t.slice(pos, mk.i) }); cur = mk.n; pos = mk.i; }
      }
      trozos.push({ ap: cur, t: t.slice(pos) }); ap = cur;
      for (const z of trozos) if (z.t.trim()) TR.push({ n: norma, art, ap: z.ap, ch: chunk, t: z.t });
    }
  }
  const gr = s => { const w = s.toLowerCase().match(/[\p{L}\d]+/gu) || [], g = []; for (let i = 0; i + 2 < w.length; i++) g.push(w.slice(i, i + 3).join(" ")); return g; };
  TR.forEach(x => x.g = new Set(gr(x.t)));
  let h = fs.readFileSync("repaso-t1-prueba-colores.html", "utf8"), nrm = null, quit = 0, queda = 0, sin = 0;
  h = h.split(/(?=<h3>|<h2[ >])/).map(t => {
    if (t.startsWith("<h2")) { nrm = NORMA(txt(t)) || nrm; return t; }
    if (!t.startsWith("<h3>") || !nrm) return t;
    const t0 = (t.match(/^<h3>([\s\S]*?)(?:<a class="bt"|<\/h3>)/) || [])[1] || ""; const arts = artsDe(t0); if (!arts.length) return t;
    t = t.replace(/<tr>((?:(?!<tr>|<\/tr>)[\s\S])*)<\/tr>/g, (tr, cont) => {
      if (/data-q=|class="(?:as|e|ex)"/.test(cont)) return tr;
      const g = new Set(gr(txt(cont))); let best = null, bs = 0;
      for (const x of TR) if (x.n === nrm && arts.includes(x.art)) { let c = 0; for (const w of g) if (x.g.has(w)) c++; const sc = c / Math.max(1, g.size); if (sc > bs) { bs = sc; best = x; } }
      if (!best || bs < 0.3) return tr;
      const v = (INV[nrm] || {})[best.art]; const ok = v === ALL || (Array.isArray(v) && (v.includes(best.ap) || v.includes("#" + best.ch)));
      return ok ? tr.replace(/^<tr>/, "<tr><!--rc-->") : "";
    });
    t = t.replace(/<table[^>]*>(?:\s*<tbody>)?\s*(?:<\/tbody>\s*)?<\/table>/g, "");
    return t.replace(/<li>((?:(?!<li>|<\/li>)[\s\S])*)<\/li>/g, (li, cont) => {
      if (/data-q=|class="(?:as|e|ex)"/.test(cont)) return li;
      const g = new Set(gr(txt(cont))); let best = null, bs = 0;
      for (const x of TR) if (x.n === nrm && arts.includes(x.art)) { let c = 0; for (const w of g) if (x.g.has(w)) c++; const s = c / Math.max(1, g.size); if (s > bs) { bs = s; best = x; } }
      if (!best || bs < 0.3) { sin++; return li; }
      const v = (INV[nrm] || {})[best.art];
      const ok = v === ALL || (Array.isArray(v) && (v.includes(best.ap) || v.includes("#" + best.ch)));
      if (ok) { queda++; const r = completa(rellena(li)); if (/\(…\)/.test(r)) (global.PEND = global.PEND || []).push({ n: nrm, art: best.art, ap: best.ap, li: r }); return r.replace(/^<li>/, "<li><!--rc-->"); } quit++; return "";
    });
  }).join("");
  h = h.split(/(?=<h3>|<h2[ >])/).map(t => {
    if (!t.startsWith("<h3>")) return t;
    const lis = [...t.matchAll(/<li>((?:(?!<li>|<\/li>)[\s\S])*)<\/li>/g)].map(m => ({ raw: m[0], c: m[1], p: txt(m[1].replace(/<span class="(?:as|e|ex|q)[^>]*>[^<]*<\/span>/g, "")).toLowerCase() }));
    const comp = lis.filter(l => COMP.some(([k, v]) => l.c.startsWith(v.replace(/&/g, "&amp;").slice(0, 25))));
    if (!comp.length) return t;
    let out = t;
    for (const l of lis) { if (comp.includes(l) || l.p.length < 20) continue; const host = comp.find(c => c.p.replace(/\s+/g, " ").includes(l.p.replace(/\s+/g, " "))); if (!host) continue; const b = insign(l.c); out = out.replace(l.raw, ""); if (b) out = out.replace(host.raw, host.raw.replace("</li>", " " + b + "</li>")); host.raw = host.raw.replace("</li>", " " + b + "</li>"); }
    return out;
  }).join("");
  h = h.replace(/<ul>\s*<\/ul>/g, "");
  /* apartados nuevos (artículos que el esquema de la app no tenía): sin li ni cuadro se quitan; con R pierden la etiqueta «nuevo» */
  h = h.split(/(?=<h3>|<h2[ >])/).map(t => {
    if (!t.startsWith("<h3>") || !/nuevo · marcado en tu temario/.test(t.slice(0, 400))) return t;
    if (!/<li>|<table/.test(t)) return "";
    return t;
  }).join("");

  /* A1 bis: el esquema debe caber en el tramo de páginas del tema (BUDGET = caracteres de texto de li+filas; ≈4.500 por página impresa).
     Se quita primero lo de menos peso: sin R ni EXOF/EX/examen (solo ✱ o pregunta), después las frases con R menos subrayadas. */
  if (process.env.BUDGET) {
    const B = +process.env.BUDGET, L = x => x.replace(/<[^>]+>/g, "").length;
    const it = []; h.replace(/<(li|tr)>((?:(?!<li>|<tr>|<\/li>|<\/tr>)[\s\S])*)<\/\1>/g, (m, k, c) => { const rc = /^<!--rc-->/.test(c), E = /class="e"[^>]*>(?:EXOF|EX|examen)/i.test(c) || /class="e"/.test(c);
      const col = (c.match(/<b class="[nvpoy]">[^<]*/g) || []).join("").replace(/<[^>]+>/g, "").length, d = col / Math.max(1, L(c));
      it.push({ m, len: L(c), sc: (() => { const ids = [...new Set([...c.matchAll(/data-q="([^"]+)"/g)].flatMap(y => y[1].split(",")))], of = ids.filter(i => !/forma/.test(i)).length;
        /* prioridad del usuario: examen/EXOF/EX > banco oficial > Forma > ✱ > R sin marca */
        if (E) return 100 + (rc ? 5 : 0) + Math.min(of, 5); if (of >= 2) return 80 + Math.min(of, 10); if (of) return 55 + 4 * d;   /* banco oficial con una sola pregunta va por debajo de la R */ if (ids.length) return 35 + 10 * d; if (rc) return 60 + 10 * d; if (/class="as"/.test(c)) return 40; return 10; })()}); return m; });
    /* reserva para la R manuscrita: las frases con R sin marca más subrayadas conservan un cupo (RESERVA_R, por defecto 10 % del presupuesto) por encima del banco */
    { let cupo = +(process.env.RESERVA_R || 0.15) * B; for (const x of it.filter(y => y.sc >= 60 && y.sc < 71).sort((p, q) => q.sc - p.sc)) { if (cupo <= 0) break; x.sc = 95; cupo -= x.len; } }
    if (process.env.DBG) { const bk = {}; it.forEach(x => { const k = x.sc >= 100 ? "E" : x.sc >= 80 ? "of>=2/Rres" : x.sc >= 60 ? "R" : x.sc >= 55 ? "of1" : x.sc >= 40 ? "as" : x.sc >= 35 ? "forma" : "otro"; bk[k] = (bk[k] || 0) + x.len; }); console.log(bk); }
    let tot = it.reduce((a, x) => a + x.len, 0); const ord = [...it].sort((a, x) => a.sc - x.sc); const kill = new Set(); let i = 0;
    while (tot > B && i < ord.length) { kill.add(ord[i]); tot -= ord[i].len; i++; }
    const dead = new Set([...kill].map(x => x.m)); let q = 0;
    h = h.replace(/<(li|tr)>((?:(?!<li>|<tr>|<\/li>|<\/tr>)[\s\S])*)<\/\1>/g, m => dead.has(m) ? (q++, "") : m);
    h = h.replace(/<ul>\s*<\/ul>/g, "").replace(/<table[^>]*>(?:\s*<tbody>)?\s*(?:<\/tbody>\s*)?<\/table>/g, "");
    h = h.split(/(?=<h3>|<h2[ >])/).map(t => t.startsWith("<h3>") && !/<li>|<li |<tr>|<table|<details/.test(t.slice(t.indexOf("</h3>"))) ? "" : t).join("");
    console.log("recorte por páginas: quitadas", q, "| caracteres ahora", tot);
  }
  h = h.replace(/<!--rc-->/g, "");
  fs.writeFileSync("repaso-t1-prueba-colores.html", h); if (global.PEND) fs.writeFileSync("tmp-t1/pend-R.json", JSON.stringify(global.PEND, null, 1)); console.log("apartados R completados a mano:", compStats.hechos); console.log("(…) rellenados:", stats.llenos, "| sin poder rellenar:", stats.sinCasar); console.log("li quitadas:", quit, "| con R o marca:", queda, "| sin casar (se dejan):", sin);
} else console.log("uso: node t1-R.js pre|post");
