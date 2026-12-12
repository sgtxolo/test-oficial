/* Marca class="dup" en las filas del compañero que ya dice nuestro esquema (mismo artículo): en «Todo» no se ven (para no leer dos veces lo mismo),
   en «Solo el del compañero» sí. Se ejecuta DESPUÉS de solo-marcas (para comparar con lo que de verdad queda).   node t1-resumen-dup.js [tema=1] [umbral=0.65] */
const fs = require("fs"); const TEMA = process.argv[2] || "1", UMBRAL = +(process.argv[3] || 0.65), P = "repaso-t" + TEMA + "-esquema-clave-nuevo.html";
const MARCAS = /<span class="(?:q|as|e|ex|om|rsm|cmp-tag)[^"]*"[^>]*>[\s\S]*?<\/span>/g, txt = s => s.replace(MARCAS, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const STOP = new Set("para,como,esta,este,será,serán,podrá,podrán,deberá,sobre,entre,desde,hasta,ante,cuando,donde,cada,todo,toda,todos,todas,pero,tendrá,tendrán,siendo,haber,hacer,solo,sino,estos,estas,otros,otras,persona,personas,derecho,derechos".split(","));
const NUM = { 1: "uno", 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete", 8: "ocho", 9: "nueve", 10: "diez", 12: "doce", 15: "quince", 20: "veinte", 24: "veinticuatro", 30: "treinta", 72: "setenta", 180: "ciento" };
const tok = s => [...new Set(txt(s).replace(/\b(\d{1,3})\b/g, (m, n) => NUM[n] ? NUM[n] : m).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)))];
let F = fs.readFileSync(P, "utf8"); const fin = F.indexOf("<h2>CUADROS") > 0 ? F.indexOf("<h2>CUADROS") : F.length; let cuerpo = F.slice(0, fin); const cola = F.slice(fin);
let dup = 0, total = 0;
cuerpo = cuerpo.split(/(?=<h3[ >])/).map(sec => {
  // grupos «Art. N» dentro del apartado (o todo el apartado si no hay cabeceras)
  return sec.split(/(?=<div class="artl">)/).map(g => {
    const mios = new Set(); for (const m of g.matchAll(/<li(?! class="cmp")[^>]*>([\s\S]*?)<\/li>|<tr><td[^>]*>[\s\S]*?<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>/g)) tok(m[1] !== undefined ? m[1] : m[2]).forEach(w => mios.add(w));
    if (!mios.size) return g;
    return g.replace(/<li class="cmp">([\s\S]*?)<\/li>/g, (m, h) => { total++; const set = new Set(tok(h)); if (set.size < 1) return m; let c = 0; for (const w of set) if (mios.has(w)) c++; if (c / set.size >= UMBRAL) { dup++; return '<li class="cmp dup">' + h + "</li>"; } return m; });
  }).join("");
}).join("");
fs.writeFileSync(P, cuerpo + cola); console.log("líneas del compañero", total, "| ya las dice nuestro esquema (solo se ven en «Solo el del compañero»)", dup, "| nuevas (se ven en «Todo»)", total - dup);
