/* Paso 4: sustituye el texto literal de las secciones de clave-42.txt por líneas de esquema clave (con las marcas y preguntas
   de las líneas de origen). Esquemas y capturas se quedan igual. */
const fs = require("fs"); const P = "repaso-t4-prueba-esquemas.html"; let h = fs.readFileSync(P, "utf8");
const R = {}; let k = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/clave-42.txt", "utf8").split(/\r?\n/)) { const x = l.match(/^@(\d+)/); if (x) R[k = +x[1]] = []; else if (l.trim()) { const y = l.match(/^([\d,]+)\| (.*)$/); R[k].push([y[1].split(",").map(Number), y[2]]); } }
const COL = [["n", /(?:máximo |al menos |hasta )?(?:\d[\d.]*|un|una|dos|tres|cuatro|cinco) (?:horas|días?|años?|vez al año|miembros)|cada año/g], ["v", /Comisión|Parlamento Europeo|Consejo(?! de)|Agencia|Estados? miembros?|director ejecutivo/g], ["o", /máximo dos|reto migratorio desproporcionado|delito grave|buena fe|en todo momento/g]];
const pinta = t => { const m = []; for (const [c, re] of COL) for (const y of t.matchAll(re)) { if (m.slice(y.index, y.index + y[0].length).some(Boolean)) continue; for (let i = y.index; i < y.index + y[0].length; i++) m[i] = c; } let o = ""; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && m[j] === m[i]) j++; o += m[i] ? '<b class="' + m[i] + '">' + t.slice(i, j) + "</b>" : t.slice(i, j); i = j; } return o.replace(/^([^:<]{3,45}):/, "<strong>$1</strong>:"); };
const partes = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/); let n = 0;
h = partes.map(t => {
  const m = t.startsWith("<h3>") && t.match(/id="a(\d+)"/); if (!m || !R[+m[1]]) return t;
  const fin = t.indexOf("</h3>") + 5, cab = t.slice(0, fin); let cuerpo = t.slice(fin);
  /* esquemas y capturas que se conservan */
  const fijos = (cuerpo.match(/<img class="cap"[^>]*>|<div class="solovoz">[\s\S]*?<\/div>|<table class="esq">[\s\S]*?<\/table>/g) || []);
  cuerpo = cuerpo.replace(/<div class="solovoz">[\s\S]*?<\/div>|<table class="esq">[\s\S]*?<\/table>/g, "");
  const lis = [...cuerpo.matchAll(/<li>((?:(?!<li>|<ul)[\s\S])*)/g)].map(x => x[1]).filter(x => x.replace(/<[^>]+>/g, "").trim() && !x.startsWith("<strong>🧩"));
  const marcas = ii => { const s = ii.map(i => lis[i] || "").join(""); const b = [...new Set([...s.matchAll(/<span class="(?:ex|as|e)">[^<]*<\/span>/g)].map(x => x[0]))].join(" "); const q = [...new Set([...s.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))]; return (b ? " " + b : "") + (q.length ? ' <span class="q' + (q.length >= 3 ? " rj" : "") + '" data-q="' + q.join(",") + '">×' + q.length + "</span>" : ""); };
  const usadas = new Set(R[+m[1]].flatMap(x => x[0])), resto = [...new Set([...cuerpo.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
  n++;
  return cab + "\n" + fijos.join("\n") + "\n<ul>\n" + R[+m[1]].map(([ii, x]) => "<li>" + pinta(x) + marcas(ii) + "</li>").join("\n") + "\n</ul>\n" + (resto.length ? '<span data-q="' + resto.join(",") + '"></span>\n' : "");
}).join("");
fs.writeFileSync(P, h); console.log("secciones resumidas", n, "capturas", (h.match(/class="cap"/g) || []).length, "tablas", (h.match(/table class="esq"/g) || []).length);
