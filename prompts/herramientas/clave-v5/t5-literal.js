/* T5: convierte clave-t5.txt (resumen en líneas) a frases LITERALES del texto limpio (SIS, Eurodac, AEC).
   Salida: clave-t5-literal.txt (mismo formato) + informe de cobertura. Ejecutar desde la raíz. */
const fs = require("fs");
const D = "prompts/temario-limpio/tema5/";
const nk = x => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pal = x => (nk(x).match(/[a-z0-9]+/g) || []).filter(p => p.length > 3 || /^\d+$/.test(p)).map(p => p.slice(0, 6));
const BASURA = /^(ES|DO L.*|\d+\/\d+|ELI:.*|L \d+\/\d+.*|Diario Oficial.*|cve:.*|Núm\..*|BOLETÍN OFICIAL.*|Lunes.*|Sec\. III.*|\d+|\d{1,2}\.\d{1,2}\.\d{4}|L \d+\/\d+)$/;
function parse(file, artRe, finRe) {
  const arts = {}; let cur = null, u = null, tit = false;
  for (let l of fs.readFileSync(D + file, "utf8").split(/\r?\n/)) {
    l = l.trim(); if (!l || BASURA.test(l)) continue;
    const m = l.match(artRe);
    if (m) { if (arts[m[1]]) { cur = null; continue; } cur = arts[m[1]] = []; u = null; tit = file === "sis.txt"; continue; }
    if (tit) { tit = false; if (!/[.:;]$/.test(l) && l.length < 160) continue; }
    l = l.replace(/\u00AD\s*/g, "");
    if (!cur) continue;
    if (finRe && finRe.test(l)) { cur = null; continue; }
    const a = l.match(/^(\d+(?:\s?(?:bis|ter|quater))?)\.\s+(.*)$/);
    if (a) { cur.push(u = { n: a[1], t: l }); }
    else if (u && cur.length && !(cur.length === 1 && !cur[0].n && false)) { u.t += "\n" + l; }
    else cur.push(u = { n: "", t: l });
  }
  return arts;
}
const DICC = new Set(); for (const fl of ["sis.txt", "eur.txt", "vis.txt", "cv.txt", "aec.txt", "transcrito.txt"]) for (const w of nk(fs.readFileSync(D + fl, "utf8")).match(/[a-z]{3,}/g) || []) DICC.add(w);
const ok = t => t.length > 25 && limpia(t) >= 0.95 && !/[\^_~|<>\\]/.test(t) && /^(\d+(?: [a-z]+)?\.\s+)?[A-ZÁÉÍÓÚ«(a-z]/.test(t) && !/^(\d+(?: [a-z]+)?\.\s+)?[a-záéíóú]/.test(t) && !/[A-ZÁÉÍÓÚ]{5,}/.test(t);
const limpia = t => { const w = nk(t).match(/[a-z]{3,}/g) || []; return w.length ? w.filter(x => DICC.has(x)).length / w.length : 0; };
const SUF = "bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies|quindecies|sexdecies|septdecies|octodecies|novodecies|vicies";
function parseScan2(a, b) {
  const L = fs.readFileSync(D + "escaneado-paginas.txt", "utf8").split(/\r?\n/).slice(a, b);
  const occ = {}; let cur = null, u = null;
  const BAS = /^(ES|DO L.*|L \d+\/\d+.*|.*\bL \d+\/\d+$|\d{1,2}\.\d{1,2}\.\d{4}|Diario Oficial.*|=====PAG.*|\d{1,3}|prefortia|academia|BASES DE DATOS EUROPEAS|TOMO.*|Todos los derechos.*)$/;
  for (let l of L) {
    l = l.trim(); if (!l || BAS.test(l)) continue;
    const m = l.match(new RegExp("^ART[IÍ]C\\S{0,4}\\.?\\s?(?:O\\s)?(\\d+)\\s*(" + SUF + ")?\\b", "i"));
    if (m && /^ART/i.test(l)) { const id = m[1] + (m[2] ? " " + m[2].toLowerCase() : ""); cur = []; (occ[id] = occ[id] || []).push(cur); u = null; cur.skip = 2; continue; }
    if (!cur) continue;
    if (/^(CAP[IÍ]TULO|T[IÍ]TULO) /i.test(l)) { cur = null; continue; }
    const q = l.match(/^(\d+(?: (?:bis|ter|quater|quinquies|sexies|septies))?)\.?\s+([A-ZÁÉÍÓÚa-záéíóú«(].*)$/);
    if (q && /^\d/.test(l) && (+q[1] === (u ? (+u.n || 0) + 1 : 1) || q[1].includes(" ") || !u)) cur.push(u = { n: q[1], t: l });
    else if (u) u.t += /[a-záéíóú]-$/.test(u.t) ? l : " " + l;
    else if (cur.skip > 0 && !/[.:;]$/.test(l)) cur.skip--;
    else cur.push(u = { n: "", t: l });
  }
  const arts = {};
  for (const id in occ) { let best = null, bs = -1; for (const o of occ[id]) { for (const x of o) x.t = x.t.replace(/([a-záéíóú])- ?(?=[a-záéíóú])/g, "$1").replace(/\u00AD\s*/g, "").replace(/\s+/g, " "); const sc = o.length ? o.reduce((p, x) => p + limpia(x.t) * x.t.length, 0) / o.reduce((p, x) => p + x.t.length, 0) : 0; if (sc > bs) { bs = sc; best = o; } } if (best) arts[id] = best.filter(x => ok(x.t)); }
  return arts;
}
function parseScan(a, b) {
  const L = fs.readFileSync(D + "escaneado-paginas.txt", "utf8").split(/\r?\n/).slice(a, b);
  const arts = {}; let cur = null, u = null;
  const BAS = /^(ES|DO L.*|L \d+\/\d+.*|.*\bL \d+\/\d+$|\d{1,2}\.\d{1,2}\.\d{4}|Diario Oficial.*|=====PAG.*|\d{1,3})$/;
  for (let l of L) {
    l = l.trim(); if (!l || BAS.test(l)) continue;
    const m = l.match(/^Art[ií]culo (\d+(?: (?:bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies|quindecies|sexdecies|septdecies|octodecies|novodecies|vicies))?)\.\s/);
    if (m) { if (arts[m[1]]) { cur = null; continue; } cur = arts[m[1]] = []; u = null; cur.hdr = true; cur.skipTit = 3; cur.title = l; continue; }
    if (!cur) continue;
    if (/^(CAP[IÍ]TULO|T[IÍ]TULO) /i.test(l)) { cur = null; continue; }
    if (cur.skipTit > 0 && !/^\d/.test(l) && !/^[a-z]\)/.test(l) && cur.length === 0 && !/[.:;]$/.test(l)) { cur.skipTit--; continue; }
    const q = l.match(/^(\d+(?: (?:bis|ter|quater|quinquies|sexies|septies))?)\.\s+(.*)$/);
    if (q) cur.push(u = { n: q[1], t: l });
    else if (u) u.t += /[a-záéíóú]-$/.test(u.t) ? l : " " + l;
    else cur.push(u = { n: "", t: l });
  }
  for (const k in arts) for (const x of arts[k]) x.t = x.t.replace(/([a-záéíóú])- ?(?=[a-záéíóú])/g, "$1").replace(/\u00AD\s*/g, "").replace(/\s+/g, " ");
  return arts;
}
function fil(a) { for (const k in a) a[k] = a[k].filter(x => ok(x.t)); return a; }
const FUENTE = {
  2: Object.assign(parseScan2(6600, 12750), fil(parseScan(6600, 12750))),
  3: Object.assign(parseScan2(12750, 15440), fil(parseScan(12750, 15440))),
  1: parse("sis.txt", /^Artículo (\d+(?: [a-z]+)?)$/, /^CAPÍTULO /),
  5: parse("eur.txt", /^Artículo (\d+(?: [a-z]+)?)(?:\s+\S.*)?$/, /^(CAPÍTULO|Anexo) /),
  6: parse("aec.txt", /^Artículo (\d+)\.\s/, /^Anexo/),
};
const TR = fs.readFileSync(D + "transcrito.txt", "utf8").split(/\r?\n/).filter(l => /^\[\d+\]/.test(l)).map(l => { const t = l.replace(/^\[\d+\]\s*/, ""); const m = t.match(/^(\d+(?: (?:bis|ter|quater))?)\.\s/); return { n: m ? m[1] : "", t }; });
const MAN = {}; { let k = null; for (const l of fs.readFileSync("prompts/herramientas/clave-v5/manual-t5.txt", "utf8").split(/\r?\n/)) { if (!l.trim()) continue; if (l[0] === "@") { k = l.slice(1); MAN[k] = []; } else if (k) MAN[k].push(l); } }
const secs = []; let n = 0, s = null;
const head = [];
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/clave-t5.txt", "utf8").split(/\r?\n/)) {
  if (!l.trim()) continue;
  if (l.startsWith("== ")) { n = +l.slice(3); head.push(l); continue; }
  if (l[0] === "#") { const [a, pag, m, cajas, tit] = l.slice(1).split("|"); secs.push(s = { n, a, pag, m, cajas, tit, lineas: [], caps: [], raw: l }); continue; }
  if (l[0] === "!") { s.caps.push(l); continue; }
  s.lineas.push(l);
}
const out = []; let cn = 0, okS = 0, noS = [], tot = 0, hit = 0;
for (const x of secs) {
  if (x.n !== cn) { cn = x.n; out.push("== " + cn); }
  out.push(x.raw); x.caps.forEach(c => out.push(c));
  if (MAN[x.n + "|" + x.a]) { MAN[x.n + "|" + x.a].forEach(l => out.push(l)); okS++; hit += MAN[x.n + "|" + x.a].length; tot++; continue; }
  let src = (FUENTE[x.n] || {})[x.a]; tot++;
  if ((!src || !src.length) && (x.n === 2 || x.n === 3)) { const P0 = new Set(pal(x.lineas.join(" ").replace(/[{}]/g, ""))); const c = TR.filter(u => { const q = pal(u.t); return q.length && q.filter(w => P0.has(w)).length / q.length >= 0.6; }); if (c.length) { src = c; } }
  if (!src || !src.length) { x.lineas.forEach(l => out.push(l)); noS.push(x.n + "#" + x.a + " (sin texto fuente)"); continue; }
  const usadas = new Map(); let sinc = [];
  for (const l of x.lineas) {
    const marcas = [...l.matchAll(/\[(EXOF|EX|✱)\]/g)].map(q => q[0]);
    const t = l.replace(/\s*\[(EXOF|EX|✱)\]/g, "");
    let pre = t.match(/^(\d+)\.(\d+)\s*·/); pre = pre ? (pre[1] === x.a ? [0, pre[2]] : null) : t.match(/^(\d+)\s*[·.]/);
    const P = new Set(pal(t.replace(/[{}]/g, "")));
    let best = -1, bs = 0;
    src.forEach((u, i) => { if (pre && u.n === pre[1]) { best = i; bs = 9; return; } if (bs === 9) return; const q = pal(u.t), c = q.filter(w => P.has(w)).length; const sc = c / Math.max(1, Math.min(P.size, 25)); if (sc > bs) { bs = sc; best = i; } });
    if (best < 0 || bs < 0.45) { sinc.push(l); continue; }
    const e = usadas.get(best) || { hl: [], marcas: [] }; usadas.set(best, e);
    for (const y of t.matchAll(/\{([^}]*)\}/g)) e.hl.push(y[1]);
    marcas.forEach(m => { if (!e.marcas.includes(m)) e.marcas.push(m); });
  }
  [...usadas.keys()].sort((a, b) => a - b).forEach(i => {
    const e = usadas.get(i); let t = src[i].t.replace(/\n/g, " ");
    for (const h of e.hl) { const re = new RegExp(pal2(h), "i"); t = t.replace(re, m => "{" + m + "}"); }
    out.push("§" + t + (e.marcas.length ? " " + e.marcas.join(" ") : ""));
  });
  if (usadas.size) okS++;
  hit += usadas.size;
  if (sinc.length) { noS.push(x.n + "#" + x.a + " sin casar " + sinc.length + "/" + x.lineas.length); sinc.forEach(l => out.push(l)); }
}
function pal2(h) { return h.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\n]+"); }
fs.writeFileSync("prompts/herramientas/clave-v5/clave-t5-literal.txt", out.join("\n") + "\n");
console.log("apartados", tot, "con literal", okS, "unidades literales", hit);
console.log(noS.join("\n"));
