/* T1: ajustar el esquema clave al tope de páginas (140 págs de temario -> 15 págs). Quita los apartados con menos puntos (de menos a más; a igualdad, el más largo)
   (EXOF/EX = 3, ✱ = 2, preguntas del banco = 0,5 cada una) hasta quedarse con la fracción pedida.   node t1-recortar.js 0.62 [--aplicar] */
const fs = require("fs"); const P = "repaso-t1-esquema-clave-nuevo.html"; const F = fs.readFileSync(P, "utf8");
const FRAC = +(process.argv[2] || 0.62), APLICAR = process.argv.includes("--aplicar");
const txt = s => s.replace(/<span class="(?:q|as|e|ex|om)[^"]*"[^>]*>[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const partes = F.split(/(?=<h3)/); const sec = [];
partes.forEach((p, n) => { if (n === 0) return; const tabs = (p.match(/<table class="esq">[\s\S]*?<\/table>/g) || []).join(""); const len = txt(tabs).length;
  const as = (tabs.match(/class="as"/g) || []).length, ex = (tabs.match(/class="(?:e|ex)"/g) || []).length, q = [...tabs.matchAll(/class="q[^"]*"[^>]*>×(\d+)/g)].reduce((a, m) => a + +m[1], 0);
  sec.push({ n, len, sc: 3 * ex + 2 * as + 0.5 * q, t: txt(p.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].replace(/<(a|button)[\s\S]*?<\/(a|button)>/g, "")).slice(0, 60) }); });
const T = sec.reduce((a, s) => a + s.len, 0), meta = T * FRAC; let resto = T; const fuera = new Set();
for (const s of [...sec.filter(s => s.len > 0)].sort((a, b) => a.sc - b.sc || b.len - a.len)) { if (resto <= meta) break; fuera.add(s.n); resto -= s.len; }
console.log("texto total", T, "-> queda", resto, "(" + (100 * resto / T).toFixed(0) + " %) | quitar", fuera.size, "apartados");
console.log(sec.filter(s => fuera.has(s.n)).map(s => s.len + " car · puntos " + s.sc.toFixed(1) + " · " + s.t).join("\n"));
if (APLICAR) { const out = partes.filter((p, n) => !fuera.has(n)).join(""); fs.writeFileSync(P, out); console.log("aplicado"); }
