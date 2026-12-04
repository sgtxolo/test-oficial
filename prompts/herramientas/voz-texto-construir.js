// Uso: node prompts/herramientas/voz-texto-construir.js <carpeta con oN.json> <need.json>
// Convierte el texto reconocido (OCR) de las fotos del temario subrayado en expres-subrayado/voz-texto-tN.js,
// que voz.js lee cuando el Exprés no trae el texto de un artículo.  window.VOZ_T[tema][idRecorte] = párrafos separados por \n
// - oN.json: { "N/id": "texto OCR" }   - need.json: { "N": ["id", ...] } (recortes que lo necesitan)
const fs = require("fs"), path = require("path");
const dir = process.argv[2], need = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const OUT = path.join(__dirname, "..", "..", "expres-subrayado");

function limpia(raw) {
  let L = String(raw || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  // fuera pie de página y cabeceras de la academia
  L = L.filter(l => !/prefortia|derechos reservados|academiaprefortia|^TEMARIO DE$|ASCENSO A OFICIAL|^NUEVO$/i.test(l));
  // fuera líneas basura (garabatos del boli, notas al pie rotas): poca proporción de palabras normales
  L = L.filter(l => {
    const toks = l.split(/\s+/), buenas = toks.filter(t => /^[«“"(¿¡]?[A-Za-záéíóúüñÁÉÍÓÚÑ]{2,}[»”")?!.,;:]*$|^\d+[.)º]?$|^[a-z]\)$|^[A-Za-z]$/.test(t)).length;
    return toks.length && buenas / toks.length >= 0.6;
  });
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

let n = 0, tot = 0;
for (const t of Object.keys(need)) {
  const f = path.join(dir, "o" + t + ".json"); if (!fs.existsSync(f)) { console.log("falta", f); continue; }
  const o = JSON.parse(fs.readFileSync(f, "utf8")), res = {};
  for (const id of need[t]) { const tx = limpia(o[t + "/" + id]).join("\n"); if (tx.length > 20) { res[id] = tx; n++; tot += tx.length; } }
  fs.writeFileSync(path.join(OUT, "voz-texto-t" + t + ".js"),
    "/* Texto reconocido de las fotos del temario subrayado, para narrar los artículos que el Exprés no trae (voz.js). Generado por prompts/herramientas/voz-texto-construir.js */\n(window.VOZ_T = window.VOZ_T || {})[" + t + "] = " + JSON.stringify(res) + ";\n", "utf8");
}
console.log(n + " recortes con texto, " + Math.round(tot / 1024) + " KB");
