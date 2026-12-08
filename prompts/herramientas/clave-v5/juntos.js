/* Muestra: en cada artículo, resumen en esquema + el Esquema clave (texto con subrayado). El resumen toma los colores del clave. */
const fs = require("fs");
const clave = fs.readFileSync("repaso-t4-esquema-clave-nuevo.html", "utf8");
const R = {}; let k = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/resumen-t4.txt", "utf8").split(/\r?\n/)) { const x = l.match(/^@(\d+)/); if (x) R[k = +x[1]] = []; else if (l.trim() && k !== null) R[k].push(l); }
const des = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nk = w => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
/* palabras del clave de un artículo con su color y negrita */
function palabras(html) {
  const out = []; const pila = [];
  for (const x of html.replace(/<(span|button|a) class="(?:q[^"]*|ex|as|e|r|om|bt[^"]*|idas)"[^>]*>[\s\S]*?<\/\1>/g, " ").matchAll(/<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/g)) {
    if (x[4] !== undefined) { const col = [...pila].reverse().find(p => p.c), neg = pila.some(p => p.t === "strong"); for (const w of des(x[4]).match(/[A-Za-zÀ-ÿ0-9]+/g) || []) out.push({ w: nk(w), c: col ? col.c : "", n: neg }); }
    else if (x[2] === "b" || x[2] === "strong") { if (x[1]) pila.pop(); else pila.push({ t: x[2], c: x[2] === "b" ? (x[3].match(/class="(\w)"/) || [])[1] || "" : "" }); }
  }
  return out;
}
function pinta(t, P) {
  const T = [...t.matchAll(/[A-Za-zÀ-ÿ0-9]+/g)].map(m => ({ a: m.index, b: m.index + m[0].length, w: nk(m[0]) })), col = [], neg = [];
  for (let i = 0; i < T.length;) {
    let mejor = 0, en = 0, val = -1;
    for (let j = 0; j < P.length; j++) { let n = 0; while (i + n < T.length && j + n < P.length && T[i + n].w === P[j + n].w) n++; if (!n) continue; const v = n * 10 + P.slice(j, j + n).filter(p => p.c).length; if (v > val) { val = v; mejor = n; en = j; } }
    if (!mejor || (mejor === 1 && T[i].w.length < 4 && !/^\d+$/.test(T[i].w))) { i++; continue; }
    for (let n = 0; n < mejor; n++) { const d = T[i + n], p = P[en + n], fin = n < mejor - 1 && p.c && p.c === P[en + n + 1].c ? T[i + n + 1].a : d.b; for (let c = d.a; c < fin; c++) { col[c] = p.c; neg[c] = p.n; } }
    i += mejor;
  }
  let o = "";
  for (let i = 0; i < t.length;) { let j = i; while (j < t.length && (col[j] || "") === (col[i] || "") && !neg[j] === !neg[i]) j++; let s = esc(t.slice(i, j)); if (neg[i]) s = "<strong>" + s + "</strong>"; o += col[i] ? '<b class="' + col[i] + '">' + s + "</b>" : s; i = j; }
  return o;
}
function caja(k, P) {
  let h = "", f = [], cab = "Resumen";
  const cierra = () => { if (f.length) h += '<div class="rs"><div class="rst">📌 ' + esc(cab) + "</div>" + f.join("") + "</div>"; f = []; };
  for (const l of R[k]) {
    if (l.startsWith("## ")) { cierra(); cab = l.slice(3); }
    else if (l.startsWith("= ")) { cierra(); cab = l.slice(2).split("|").join(" · "); }
    else { const x = l.match(/^([\d,]+)([|>#]) (.*)$/); if (x[2] === "#") { const c = x[3].split("|"); f.push('<div class="rf"><div class="re">' + pinta(c[0], P) + "</div><div>" + c.slice(1).map(z => pinta(z, P)).join("<br>") + "</div></div>"); } else f.push('<div class="rf' + (x[2] === ">" ? " sub" : "") + '"><div>' + pinta(x[3], P) + "</div></div>"); }
  }
  cierra(); return h;
}
const trozos = clave.slice(0, clave.indexOf('<div class="qa" id="pyr"')).split(/(?=<h3>|<h2>)/).slice(1);
let cuerpo = "", n = 0;
for (const t of trozos) {
  if (t.startsWith("<h2>")) { if (/4\.[12] /.test(t) || /4\.[12] —/.test(t)) cuerpo += t; else if (/4\.[3-6]/.test(t)) break; continue; }
  const m = t.match(/id="a(\d+)"/); if (!m) continue; const k = +m[1]; if (k > 39) break; if (!R[k]) { cuerpo += t; continue; }
  /* artículos unidos en un mismo bloque del clave: los colores salen de todos los suyos */
  const fin = t.indexOf("</h3>") + 5; n++;
  cuerpo += t + '<details class="rd"><summary>📌 Resumen</summary>' + caja(k, palabras(t.slice(fin))) + ({ 23: [0, 1], 24: [2] }[k] || []).map(i => `<img class="ti" src="clave-recortes/t4/temario-${i}.jpg" alt="Esquema del temario">`).join("") + "</details>";
}
/* narrador, preguntas y marcas: la misma cola del Esquema clave */
const COLA = clave.slice(clave.indexOf('<div class="qa" id="pyr"'), clave.lastIndexOf("</body>"));
const NEG = require("./negritas.js");
const css = clave.match(/<style>[\s\S]*?<\/style>/g).join("") + "<style>.rd>summary{cursor:pointer;font-weight:800;color:#fff;background:#2f5a85;border-radius:8px;padding:7px 12px;margin:6px 0}strong.k{color:#111!important;font-weight:800;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}strong.k-o{background:#f5c5aa}strong.k-v{background:#b0e2aa}strong.k-n{background:#8fd6cd}strong.k-p{background:#daaadc}b:has(>strong.k),b:has(>span>strong.k){background:transparent!important}.rs{border:2px solid #17324d;border-radius:10px;margin:8px 0;overflow:hidden}.rst{background:#17324d;color:#fff;font-weight:800;padding:6px 10px}.rf{display:flex;gap:10px;border-top:1px solid #c9d3df;padding:5px 10px}.re{flex:0 0 140px;font-weight:800}.rf.sub{padding-left:32px}.tx summary{cursor:pointer;font-weight:800;margin:6px 0;color:#17324d}.rs b{font-weight:400}.rs b strong,.rs strong{font-weight:800;color:#111!important}.ti{width:100%;display:block;border:2px solid #17324d;border-radius:10px;margin:8px 0}</style>";
fs.writeFileSync("repaso-t4-juntos.html", '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema 4 · Resumen y clave</title>' + css + '</head><body><h1>Tema 4 · Muestra: resumen + esquema clave (4.1 y primeros artículos del 4.2)</h1><p><button class="bt" id="verRs">📌 Abrir / cerrar todos los resúmenes</button></p>' + NEG(cuerpo) + COLA + '<script>document.getElementById("verRs").onclick=function(){var d=[].slice.call(document.querySelectorAll(".rd")),a=d.some(function(x){return !x.open});d.forEach(function(x){x.open=a})}</script></body></html>\n');
console.log("artículos con resumen", n, "bytes", cuerpo.length);
