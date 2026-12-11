/* T1: cada fragmento del esquema clave se entiende solo. Reconstruye cada apartado con tmp-t1/prueba-sin-filtrar.html (texto literal en orden):
   - mantiene los elementos que ya estaban,  - les añade la frase que los introduce (el «1. El fiscal podrá:» de las letras a), b)…; la letra de los i), ii)…),
   - los pone en el orden del artículo y los agrupa bajo «Art. N».   node prompts/herramientas/clave-v5/t1-contexto.js */
const fs = require("fs");
const P = "repaso-t1-esquema-clave-nuevo.html", F = fs.readFileSync(P, "utf8"), U = fs.readFileSync("tmp-t1/esq1.html", "utf8");
const MARCAS = /<span class="(?:q|as|e|ex|om)[^"]*"[^>]*>[\s\S]*?<\/span>/g;
const txt = s => s.replace(MARCAS, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const key = s => txt(s).replace(/^Art\.\s*\d+\w*\.\s*/, "").replace(/^(?:\d+\.|[a-z]\)|[ivxl]+\))\s*/, "").toLowerCase().replace(/\(…\)/g, "").replace(/[^a-záéíóúñü]/g, "").slice(0, 45);
const titulo = p => txt(p.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].replace(/<(a|button)[\s\S]*?<\/(a|button)>/g, "")).replace(/ · R\s*$/, "").slice(0, 60);
const items = p => [...p.matchAll(/<tr><td[^>]*>([\s\S]*?)<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>|<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[3] !== undefined ? { html: m[3] } : { lab: txt(m[1]), html: m[2] });
const MARK = /^(?:Art\.\s*\d+\w*\.\s*)?(?:(\d+)\.|([a-z])\)|([ivxl]+)\))/;
const marker = h => { const t = txt(h), m = t.match(MARK); return m ? (m[1] ? m[1] + "." : m[2] ? m[2] + ")" : m[3] + ")") : ""; };
const tipo = h => { const m = txt(h).match(MARK); return !m ? "x" : m[1] ? "p" : /^[ivxl]+$/.test(m[3] || "") && m[3] ? "r" : "l"; };
const artDe = h => { const m = txt(h).match(/^Art\.\s*(\d+\w*)\./); return m ? m[1] : null; };
const quita = f => /^(?:\d+\.|[a-z]\)|[ivxl]+\))$/.test(f.lab) ? f.html.replace(/^(\s*<b[^>]*>)?\s*(?:Art\.\s*\d+\w*\.\s*)?(?:\d+\.|[a-z]\)|[ivxl]+\))\s*/, "$1") : f.html;
const U2 = fs.readFileSync("tmp-t1/prueba-sin-filtrar.html", "utf8"); const su2 = {};
for (const p of U2.split(/(?=<h3)/).slice(1)) su2[titulo(p)] = items(p);
const MAPA = new Map(); for (const k in su2) for (const it of su2[k]) { const kk = key(it.html); if (!MAPA.has(kk)) MAPA.set(kk, it.html); }
const limpio = h => { const m = MAPA.get(key(h)); return (m || h.replace(/<\/?u[^>]*>|<span class="m-[^"]*">|<\/span>/g, "")).replace(MARCAS, "").trim(); };
const PU = [...U.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => ({ html: m[1] })); const PK = PU.map(i => key(i.html)); let ultimo = 0;
const ARTP = (() => { let a = null; return PU.map(i => { const m = txt(i.html).match(/^Art\.\s*(\d+\w*)\./); if (m) a = m[1]; return a; }); })();
const cierra = h => /[:;]\s*$/.test(txt(h)) || /\bsiguientes?\b|\bpodr[aá]\b\s*:|\bcuando:/.test(txt(h));
const render = (grupos) => grupos.map(g => (g.art ? '<div class="artl">Art. ' + g.art + "</div>\n" : "") + '<table class="esq">\n' + g.filas.map(f => '<tr><td><strong>' + f.lab + "</strong></td><td" + (f.lead ? ' class="intro"' : "") + ">" + quita(f) + "</td></tr>").join("\n") + "\n</table>").join("\n");
let sec = 0, anad = 0, fuera = 0;
const out = F.split(/(?=<h3)/).map((p, n) => {
  if (n === 0) return p;
  const u = PU;
  const fi = items(p); if (!fi.length) return p;
  const uk = PK; const keep = new Map(); let mal = 0, ancla = -1;
  const cand = k => { const o = []; let i = -1; while ((i = uk.indexOf(k, i + 1)) >= 0) o.push(i); return o; };
  for (const it of fi) { const c = cand(key(it.html)); let j = -1;
    if (ancla < 0) { j = c.find(x => x >= ultimo - 5); if (j === undefined) j = -1; if (j >= 0) ancla = j; }
    else { let mejor = 1e9; for (const x of c) if (Math.abs(x - ancla) < mejor) { mejor = Math.abs(x - ancla); j = x; } if (mejor > 450) j = -1; }
    if (j < 0 || keep.has(j)) { mal++; continue; } keep.set(j, it); }
  const sinCtx = [...keep.keys()].some(j => { const t = tipo(u[j].html); if (t !== "l" && t !== "r") return false;
    for (let q = j - 1; q >= 0 && j - q <= 25 && ARTP[q] === ARTP[j]; q--) if (tipo(u[q].html) === (t === "r" ? "l" : "p")) return false;
    const h1 = j + 1 < u.length && ARTP[j + 1] === ARTP[j] && tipo(u[j + 1].html) === t, h0 = j > 0 && ARTP[j - 1] === ARTP[j] && tipo(u[j - 1].html) === t; return !(h0 || h1); });
  const tt = titulo(p).split(" — ")[0]; const artsT = new Set(); if (/^Art[ií]culos?\s/i.test(tt)) { const h = tt.replace(/^Art[ií]culos?\s/i, "").replace(/(\d+)\s+a\s+(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b; i++) artsT.add(String(i)); return " "; }); for (const m of h.matchAll(/(\d+)(?:\s+(bis|ter))?/g)) artsT.add(m[1] + (m[2] || "")); }
  const malArt = artsT.size === 1 && [...keep.keys()].some(j => ARTP[j] && !artsT.has(ARTP[j]));
  if ((sinCtx && artsT.size === 1) || malArt) mal++;
  if (keep.size) ultimo = Math.max(0, Math.min(...keep.keys()));
  if (mal) {
    const u2 = su2[titulo(p)]; if (!u2) { fuera++; return p; }
    const uk2 = u2.map(i => key(i.html)); let art2 = null; const arts2 = u2.map(i => { const a = artDe(i.html); if (a) art2 = a; return art2; });
    const seq = []; const vistos = new Set(); let ok = true, ins = 0;
    for (const it of fi) {
      const k = key(it.html); const j = uk2.indexOf(k); if (j < 0) { ok = false; break; }
      const t = tipo(it.html); const pend = [];
      if (t === "l" || t === "r") { let q = j - 1, cadena = [], buscando = t === "r" ? "l" : "p";
        for (; q >= 0 && j - q <= 14; q--) { const tq = tipo(u2[q].html); if ((tq === buscando || (buscando === "p" && tq === "x")) && cierra(u2[q].html)) { cadena.push(q); if (buscando === "l") { buscando = "p"; continue; } break; } if (tq === "p" && buscando === "l") break; }
        for (const c of cadena.reverse()) pend.push(c); }
      for (const c of pend) { const kc = key(u2[c].html); if (!vistos.has(kc) && !fi.some(x => key(x.html) === kc)) { vistos.add(kc); seq.push({ art: arts2[c], lab: marker(u2[c].html) || "·", html: u2[c].html.replace(MARCAS, "").trim(), lead: true }); ins++; } }
      if (pend.length && (t === "l" || t === "r")) { const L = pend[pend.length - 1]; for (let q = L + 1; q < Math.min(u2.length, L + 16); q++) { const tq = tipo(u2[q].html); if (tq === "p" || (t === "r" && tq === "l")) break; if (tq === t && q < j) { const kq = key(u2[q].html); if (!vistos.has(kq) && !fi.some(x => key(x.html) === kq)) { vistos.add(kq); seq.push({ art: arts2[q], lab: marker(u2[q].html) || "·", html: u2[q].html.replace(MARCAS, "").trim(), lead: true }); ins++; } } } }
      let despues = [];
      if (!pend.length && (t === "l" || t === "r")) { let a = j, b = j;
        while (a - 1 >= 0 && tipo(u2[a - 1].html) === t && marker(u2[a - 1].html) < marker(u2[a].html)) a--;
        while (b + 1 < u2.length && tipo(u2[b + 1].html) === t && marker(u2[b + 1].html) > marker(u2[b].html)) b++;
        const dd = q => { const kq = key(u2[q].html); if (!vistos.has(kq) && !fi.some(x => key(x.html) === kq)) { vistos.add(kq); return { art: arts2[q], lab: marker(u2[q].html) || "·", html: u2[q].html.replace(MARCAS, "").trim(), lead: true }; } return null; };
        for (let q = a; q < j; q++) { const r = dd(q); if (r) { seq.push(r); ins++; } }
        for (let q = j + 1; q <= b; q++) { const r = dd(q); if (r) { despues.push(r); ins++; } } }
      seq.push({ art: arts2[j], lab: it.lab || marker(it.html) || "·", html: it.html, lead: false }); despues.forEach(r => seq.push(r));
    }
    if (!ok || !ins) { fuera++; return p; }
    const grupos = []; let g = null; for (const f of seq) { if (!g || g.art !== f.art) { g = { art: f.art, filas: [] }; grupos.push(g); } g.filas.push(f); }
    anad += ins; sec++; let puesto = false; const tabla = render(grupos);
    return p.replace(/<table class="esq">[\s\S]*?<\/table>|<ul>[\s\S]*?<\/ul>/g, () => { if (puesto) return ""; puesto = true; return tabla; });
  }
  const K2 = su2[titulo(p)] ? new Set(su2[titulo(p)].map(i => key(i.html))) : null;
  const need = new Set(keep.keys()); const poner = q => { need.add(q); };
  const prev = (j, t) => { for (let q = j - 1; q >= 0 && j - q <= 25; q--) { if (ARTP[q] !== ARTP[j]) return -1; if (tipo(u[q].html) === t) return q; } return -1; };
  for (const j of [...keep.keys()]) {
    let q = j;
    if (tipo(u[q].html) === "r") { q = prev(q, "l"); if (q >= 0) poner(q); }
    if (q >= 0 && tipo(u[q].html) === "l") { const pq = prev(q, "p"); if (pq >= 0) poner(pq); }
  }
  for (const j of [...keep.keys()]) { const t = tipo(u[j].html); if (t !== "l" && t !== "r") continue;
    const L = prev(j, t === "r" ? "l" : "p");
    if (L < 0) { let a = j, b = j; while (a - 1 >= 0 && ARTP[a - 1] === ARTP[j] && tipo(u[a - 1].html) === t && marker(u[a - 1].html) < marker(u[a].html)) a--; while (b + 1 < u.length && ARTP[b + 1] === ARTP[j] && tipo(u[b + 1].html) === t && marker(u[b + 1].html) > marker(u[b].html)) b++; for (let q = a; q <= b; q++) poner(q); continue; }
    let visto = "", saltos = 0;
    for (let q = L + 1; q < Math.min(u.length, L + 40); q++) { if (ARTP[q] !== ARTP[j]) break; const tq = tipo(u[q].html); if (tq === "p" || (t === "r" && tq === "l")) break; if (tq === "x") { if (++saltos > 2) break; continue; } saltos = 0; if (tq === t) { const mk = marker(u[q].html); if (visto && mk <= visto && t === "l") break; visto = mk; poner(q); } } }
  // artículo de cada elemento (último «Art. N.» visto)
  let art = null; const arts = u.map(i => { const a = artDe(i.html); if (a) art = a; return art; });
  const ord = [...need].sort((a, b) => a - b); const grupos = []; let g = null;
  for (const j of ord) { if (!g || g.art !== arts[j]) { g = { art: arts[j], filas: [] }; grupos.push(g); } const k = keep.get(j); const lab = (k && k.lab) || (u[j].lab && !keep.has(j) ? u[j].lab : "") ;
    g.filas.push({ lab: k && k.lab ? k.lab : marker(u[j].html) || "·", html: k ? k.html : limpio(u[j].html), lead: !k }); anad += k ? 0 : 1; }
  const tabla = grupos.map(g => (g.art ? '<div class="artl">Art. ' + g.art + "</div>\n" : "") + '<table class="esq">\n' + g.filas.map(f => '<tr><td><strong>' + f.lab + "</strong></td><td" + (f.lead ? ' class="intro"' : "") + ">" + quita(f) + "</td></tr>").join("\n") + "\n</table>").join("\n");
  let puesto = false; sec++;
  return p.replace(/<table class="esq">[\s\S]*?<\/table>|<ul>[\s\S]*?<\/ul>/g, () => { if (puesto) return ""; puesto = true; return tabla; });
}).join("");
const css = ".artl{margin:10px 0 2px;padding:3px 10px;border-left:5px solid #2a9d6a;background:#e8f5ee;font:700 13px system-ui;color:#14532d;border-radius:4px}td.intro{color:#334}";
let res = out.includes('class="artl"{') ? out : out.replace("</style></head>", () => css + "</style></head>");
if (res === out && !/\.artl\{/.test(out)) res = out.replace("</head>", () => "<style>" + css + "</style></head>");
fs.writeFileSync(P, res); console.log("apartados reconstruidos", sec, "| filas de contexto añadidas", anad, "| apartados sin tocar por no casar", fuera);
