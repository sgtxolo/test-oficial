// Uso: node prompts/herramientas/voz-texto-construir.js <carpeta con oN.json> <need.json>
// Convierte el texto reconocido (OCR) de las fotos del temario subrayado en expres-subrayado/voz-texto-tN.js,
// que voz.js lee cuando el Exprés no trae el texto de un artículo.  window.VOZ_T[tema][idRecorte] = párrafos separados por \n
// - oN.json: { "N/id": "texto OCR" }   - need.json: { "N": ["id", ...] } (recortes que lo necesitan)
const fs = require("fs"), path = require("path");
const dir = process.argv[2], dir2 = process.argv[4], need = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const OUT = path.join(__dirname, "..", "..", "expres-subrayado");


// ---- corrector: vocabulario sacado de los propios textos de la app (Exprés + esquemas) ----
const V = new Map();
(function () {
  const dirs = [path.join(__dirname, "..", "..", "expres"), path.join(__dirname, "..", "..", "esquemas-datos")];
  for (const d of dirs) for (const fn of fs.readdirSync(d)) if (/^t\d+\.js$/.test(fn)) {
    const tx = fs.readFileSync(path.join(d, fn), "utf8").replace(/<[^>]+>/g, " ").replace(/\\u[0-9a-f]{4}/gi, c => String.fromCharCode(parseInt(c.slice(2), 16)));
    for (const w of tx.match(/[A-Za-záéíóúüñÁÉÍÓÚÜÑ]{2,}/g) || []) { const k = w.toLowerCase(); V.set(k, (V.get(k) || 0) + 1); }
  }
  for (const [k, n] of [...V]) if (n < 3) V.delete(k);
})();
const CH = "abcdefghijklmnopqrstuvwxyzáéíóúüñ";
function edits1(w) {
  const o = [];
  for (let i = 0; i <= w.length; i++) {
    if (i < w.length) { o.push(w.slice(0, i) + w.slice(i + 1)); if (i < w.length - 1) o.push(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); }
    for (const c of CH) { o.push(w.slice(0, i) + c + w.slice(i)); if (i < w.length) o.push(w.slice(0, i) + c + w.slice(i + 1)); }
  }
  return o;
}
const CORTAS = new Set("a e o u y de la el en no se su al un lo es le me te mi tu yo si ni su las los una por con del que sus más muy ha han fue son hay".split(" "));
function conCaso(orig, nuevo) { return orig === orig.toUpperCase() ? nuevo.toUpperCase() : orig[0] === orig[0].toUpperCase() ? nuevo[0].toUpperCase() + nuevo.slice(1) : nuevo; }
// devuelve { texto, total, malas }
function arregla(linea) {
  let total = 0, malas = 0; const out = [];
  for (const tk of linea.split(/\s+/)) {
    const m = tk.match(/^([^A-Za-záéíóúüñÁÉÍÓÚÜÑ0-9]*)(.*?)([^A-Za-záéíóúüñÁÉÍÓÚÜÑ0-9]*)$/), pre = m[1], core = m[2], post = m[3]; total++;
    if (!core || /^\d+([.,º°ª]\d+)*$/.test(core) || /^[a-z]$/i.test(core) && /\)/.test(post)) { out.push(tk); continue; }
    if (!/^[A-Za-záéíóúüñÁÉÍÓÚÜÑ]+$/.test(core)) { malas++; continue; }
    const k = core.toLowerCase();
    if (V.has(k) || CORTAS.has(k)) { out.push(tk); continue; }
    let mejor = null, nm = 0;
    if (k.length >= 4) for (const e of edits1(k)) { const n = V.get(e); if (n && n > nm) { nm = n; mejor = e; } }
    if (mejor) out.push(pre + conCaso(core, mejor) + post); else malas++;
  }
  return { texto: out.join(" "), total, malas };
}

function limpia(raw) {
  let L = String(raw || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  // fuera pie de página y cabeceras de la academia
  L = L.filter(l => !/prefortia|derechos reservados|academiaprefortia|^TEMARIO DE$|ASCENSO A OFICIAL|^NUEVO$/i.test(l));
  // corrector por palabras; se tiran las líneas donde casi todo es basura
  let tTot = 0, tMal = 0;
  L = L.map(l => { const r = arregla(l); tTot += r.total; tMal += r.malas; return r.total && r.malas / r.total > 0.5 ? "" : r.texto; }).filter(Boolean);
  limpia.mala = tTot ? tMal / tTot : 0;
  // párrafos: una línea que empieza en mayúscula/número tras otra que acaba en punto abre párrafo nuevo
  const P = []; let cur = "";
  for (const l of L) {
    if (cur && /[.:;]$/.test(cur) && /^(\d+[.)º]|[a-z]\)|[A-ZÁÉÍÓÚÑ«“"(])/.test(l) && !/-$/.test(cur)) { P.push(cur); cur = l; }
    else if (/[a-záéíóúñ]-$/.test(cur)) cur = cur.slice(0, -1) + l;      // palabra partida al final de línea
    else cur = cur ? cur + " " + l : l;
  }
  if (cur) P.push(cur);
  return P.map(p => p.replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1")
    .replace(/\bEI\b(?= [a-záéíóúñ])/g, "El").replace(/\bei\b(?= [a-záéíóúñ])/g, "el").replace(/ 10 (?=(sucesivo|siguiente|que se|dispuesto|previsto|establecido))/g, " lo ")
    .trim()).filter(p => p.replace(/[^A-Za-záéíóúñ]/g, "").length > 8);
}

let n = 0, tot = 0, avisos = 0;
for (const t of Object.keys(need)) {
  const f = path.join(dir, "o" + t + ".json"); if (!fs.existsSync(f)) { console.log("falta", f); continue; }
  const o = JSON.parse(fs.readFileSync(f, "utf8")), res = {};
  const f2 = dir2 && path.join(dir2, "o" + t + ".json"), o2 = f2 && fs.existsSync(f2) ? JSON.parse(fs.readFileSync(f2, "utf8")) : {};
  for (const id of need[t]) {
    // dos lecturas de la misma foto (normal y sin colores de subrayado): vale la que tenga menos palabras rotas y más texto
    let par = limpia(o[t + "/" + id]), mala = limpia.mala, len = par.join(" ").length;
    if (o2[t + "/" + id]) { const p2 = limpia(o2[t + "/" + id]), m2 = limpia.mala, l2 = p2.join(" ").length; if (m2 < mala - 0.03 || (m2 <= mala + 0.03 && l2 > len)) { par = p2; limpia.mala = m2; } else limpia.mala = mala; }
    else limpia.mala = mala;
    if (par.length && limpia.mala > 0.12) { par.unshift("Ojo: esta foto tiene muchas marcas y el texto puede salir incompleto o con errores; mírala en la imagen."); avisos++; } const tx = par.join("\n"); if (tx.length > 20) { res[id] = tx; n++; tot += tx.length; } }
  fs.writeFileSync(path.join(OUT, "voz-texto-t" + t + ".js"),
    "/* Texto reconocido de las fotos del temario subrayado, para narrar los artículos que el Exprés no trae (voz.js). Generado por prompts/herramientas/voz-texto-construir.js */\n(window.VOZ_T = window.VOZ_T || {})[" + t + "] = " + JSON.stringify(res) + ";\n", "utf8");
}
console.log(avisos + " con aviso de mala lectura; " + n + " recortes con texto, " + Math.round(tot / 1024) + " KB");
