/* T1, paso 2 (tras t1-contexto.js): ningún fragmento empieza a mitad de párrafo.
   - un trozo suelto («En caso de urgencia…», «Dicho acuerdo habilitará…») se une al párrafo del que sale (texto literal de tmp-t1/prueba-sin-filtrar.html)
   - todos los apartados quedan agrupados bajo «Art. N» (lista y filas con la misma forma)                node prompts/herramientas/clave-v5/t1-completar.js */
const fs = require("fs");
const P = "repaso-t1-esquema-clave-nuevo.html", F = fs.readFileSync(P, "utf8"), U2 = fs.readFileSync("tmp-t1/prueba-sin-filtrar.html", "utf8");
const MARCAS = /<span class="(?:q|as|e|ex|om)[^"]*"[^>]*>[\s\S]*?<\/span>/g;
const txt = s => s.replace(MARCAS, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const key = s => txt(s).replace(/^Art\.\s*\d+\w*\.\s*/, "").replace(/^(?:\d+\.|[a-z]\)|[ivxl]+\))\s*/, "").toLowerCase().replace(/\(…\)/g, "").replace(/[^a-záéíóúñü]/g, "").slice(0, 45);
const titulo = p => txt(p.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].replace(/<(a|button)[\s\S]*?<\/(a|button)>/g, "")).replace(/ · R\s*$/, "").slice(0, 60);
const MARK = /^(?:Art\.\s*\d+\w*\.\s*)?(?:\d+\.|[a-z]\)|[ivxl]+\))/;
const marker = h => { const m = txt(h).match(/^(?:Art\.\s*\d+\w*\.\s*)?(\d+\.|[a-z]\)|[ivxl]+\))/); return m ? m[1] : ""; };
const artDe = (h, lab) => { let m = txt(h).match(/^Art\.\s*(\d+\w*)\./) || (lab || "").match(/Art\.\s*(\d+\w*)/) || (lab || "").match(/^(\d+)\.\d+/); return m ? m[1] : null; };
const items = p => { let a0 = null; const o = []; for (const m of p.matchAll(/<div class="artl">Art\. ([^<]*)<\/div>|<tr><td[^>]*>([\s\S]*?)<\/td><td([^>]*)>([\s\S]*?)<\/td><\/tr>|<li[^>]*>([\s\S]*?)<\/li>/g)) { if (m[1] !== undefined) { a0 = m[1].trim(); continue; } if (m[5] !== undefined) o.push({ lab: "", html: m[5], li: 1, art0: a0 }); else o.push({ lab: txt(m[2]), html: m[4], lead: /intro/.test(m[3]), art0: a0 }); } return o; };
const artsU = u => { let aL = null; return u.map(i => { if (i.li) { const a = artDe(i.html); if (a) aL = a; return aL; } return artDe(i.html, i.lab); }); };
const su2 = {}; for (const p of U2.split(/(?=<h3)/).slice(1)) su2[titulo(p)] = items(p);
const esX = it => !MARK.test(txt(it.html)) && (!it.lab || it.lab === "·");
const ART_FIX = [[/objeción de conciencia de acuerdo con las leyes nacionales/i, "10"]];
/* apartados cuyas filas con etiqueta venían antes que su lista: se reordenan por párrafo y letra (el resto ya está en el orden del artículo) */
const ORDENAR = ["Artículo 9 — De la imp", "Artículos 2, 4 y 5 — Vida", "Artículo 26 — Renuncia", "Artículos 39, 41 y 42", "Artículos 8, 9 y 10", "Artículos 20, 23 y 24", "Artículos 43, 45 y 46", "Artículos 25 y 26 — Pleno"];
let unidos = 0, secs = 0;
const out = F.split(/(?=<h3)/).map((p, n) => {
  if (n === 0 || !/<h3/.test(p)) return p;
  let fi = items(p); if (!fi.length) return p;
  const u2 = su2[titulo(p)] || []; const uk = u2.map(i => key(i.html)); const au = artsU(u2);
  // 1) unir trozos sueltos con su párrafo
  const res = [];
  for (const it of fi) {
    if (esX(it) && u2.length) {
      const j = uk.indexOf(key(it.html));
      if (j >= 0) { let q = j, cont = []; while (q > 0 && !MARK.test(txt(u2[q].html)) && j - q < 5) { cont.unshift(u2[q]); q--; }
        const base = u2[q]; if (MARK.test(txt(base.html)) || base.lab) {
          const kb = key(base.html); const ya = res.findIndex(r => key(r.html) === kb);
          const add = cont.slice(0, -1).map(c => " " + c.html.replace(MARCAS, "").trim()).join("");
          if (ya >= 0) { res[ya] = Object.assign({}, res[ya], { html: res[ya].html + " " + it.html + (/\s$/.test(res[ya].html) ? "" : "") }); unidos++; continue; }
          res.push({ lab: base.lab || marker(base.html), html: base.html.replace(MARCAS, "").trim() + add + " " + it.html, lead: false, art: artDe(base.html, base.lab) || au[q] }); unidos++; continue; } }
    }
    { const j = uk.indexOf(key(it.html)); res.push(Object.assign({}, it, { art: artDe(it.html, it.lab) || (j >= 0 ? au[j] : null) || it.art0 })); }
  }
  // sin duplicados (mismo texto con otra etiqueta)
  for (let a = 0; a < res.length; a++) for (let b = res.length - 1; b > a; b--) if (key(res[a].html) === key(res[b].html) && txt(res[a].html).length > 40) res.splice(b, 1);
  const tT = titulo(p).match(/^Artículo (\d+)\s+—/); const artT = tT ? tT[1] : null;
  for (const r of res) for (const [re, a] of ART_FIX) if (re.test(txt(r.html))) r.art = a;
  // 2) agrupar por artículo
  let art = artT; for (const r of res) { const a = r.art || artDe(r.html, r.lab); if (a) art = a; if (artT) { r.art = artT; art = artT; } else r.art = art; if (!r.lab || r.lab === "·") r.lab = marker(r.html) || "·"; }
  const quita = f => /^(?:\d+\.|[a-z]\)|[ivxl]+\))$/.test(f.lab) ? f.html.replace(/^\s*<b[^>]*>Art\.\s*\d+\w*\.<\/b>\s*/, "").replace(/^(\s*<b[^>]*>)?\s*(?:Art\.\s*\d+\w*\.\s*)?(?:<\/b>)?\s*(?:\d+\.|[a-z]\)|[ivxl]+\))\s*/, "$1") : f.html;
  const num = a => a === null ? -1 : parseInt(a) + (/bis/.test(a) ? .5 : /ter/.test(a) ? .7 : 0);
  const ordenA = [...new Set(res.map(r => r.art))].sort((a, b) => num(a) - num(b)); const res0 = res.slice(); res.length = 0; for (const a of ordenA) for (const r of res0) if (r.art === a) res.push(r);
  /* dentro de cada artículo, en el orden de sus párrafos (las filas con etiqueta venían antes que la lista) */
  if (ORDENAR.some(t => titulo(p).startsWith(t))) { let i = 0, cur = null, artC = undefined; const minPn = {};
    for (const r of res) { const m = txt(r.html).match(/^(?:Art\.\s*\d+\w*\.\s*)?(\d+)\.\s/), ml = (r.lab || "").match(/\b\d+\.(\d+)\b/); if (r.art !== artC) { artC = r.art; cur = null; }
      const lp = (r.lab || "").match(/^(\d+)\.$/); r.pn = m ? +m[1] : lp ? +lp[1] : ml ? +ml[1] : null; if (r.pn !== null) { cur = r.pn; minPn[r.art] = Math.min(minPn[r.art] === undefined ? 99 : minPn[r.art], r.pn); } else r.pn = cur;
      const mk = marker(r.html) || (r.lab || ""); r.k2 = /^[a-z]\)$/.test(mk) ? mk.charCodeAt(0) - 96 : 0; r.i = i++; }
    for (const r of res) if (r.pn === null) r.pn = minPn[r.art] === undefined ? 1 : minPn[r.art];
    const nA = a => a === null ? -1 : parseInt(a) + (/bis/.test(a) ? .5 : /ter/.test(a) ? .7 : 0);
    res.sort((x, y) => nA(x.art) - nA(y.art) || x.pn - y.pn || x.k2 - y.k2 || x.i - y.i); }
  const grupos = []; let g = null; for (const r of res) { if (!g || g.art !== r.art) { g = { art: r.art, filas: [] }; grupos.push(g); } g.filas.push(r); }
  /* filas con etiqueta propia («Embarazo forzado», «Art. 101 · Especialidad») -> tabla; las que solo llevan número o letra -> lista compacta */
  const pelada = f => /^(?:·|\d+\.|[a-z]\)|[ivxl]+\))$/.test(f.lab);
  const li = f => '<li' + (f.lead ? ' class="intro"' : "") + ">" + (f.lab && f.lab !== "·" ? '<b class="mk">' + f.lab + "</b> " : "") + quita(f) + "</li>";
  const filas = fs2 => { let o = "", ul = [], tb = []; const volcar = () => { if (ul.length) { o += '<ul class="cl">\n' + ul.join("\n") + "\n</ul>\n"; ul = []; } if (tb.length) { o += '<table class="esq">\n' + tb.join("\n") + "\n</table>\n"; tb = []; } };
    let modo = ""; for (const f of fs2) { const m = pelada(f) ? "ul" : "tb"; if (m !== modo) { volcar(); modo = m; } if (m === "ul") ul.push(li(f)); else tb.push("<tr><td><strong>" + f.lab + "</strong></td><td" + (f.lead ? ' class="intro"' : "") + ">" + quita(f) + "</td></tr>"); } volcar(); return o; };
  const tabla = grupos.map(g => (g.art && !artT ? '<div class="artl">Art. ' + g.art + "</div>\n" : "") + filas(g.filas)).join("");
  let puesto = false; secs++;
  return p.replace(/(?:<div class="artl">[^<]*<\/div>\s*)?(?:<table class="esq">[\s\S]*?<\/table>|<ul[^>]*>[\s\S]*?<\/ul>)/g, () => { if (puesto) return ""; puesto = true; return tabla; });
}).join("");
const CSS2 = "ul.cl{list-style:none;margin:4px 0;padding-left:6px}ul.cl li{margin:3px 0;line-height:1.45}ul.cl li.intro{font-weight:600}.mk{color:#14532d;font-weight:800;margin-right:2px}";
const fin = /ul\.cl\{/.test(out) ? out : out.replace("</style></head>", () => CSS2 + "</style></head>");
fs.writeFileSync(P, fin); console.log("secciones", secs, "| trozos unidos a su párrafo", unidos);
