/* Sobre el esquema clave T4 vigente (formato v993): P&R → preguntas rápidas de Esquemas, y repaso de verde, azul, lila y naranja.
   Se puede ejecutar más de una vez. */
const fs = require("fs");
const P = "repaso-t4-esquema-clave-nuevo.html"; let h = fs.readFileSync(P, "utf8");
const w = {}; new Function("window", fs.readFileSync("expres/q4.js", "utf8"))(w); const Q = w.EXPRES_Q[4];
const src = fs.readFileSync("prompts/herramientas/preguntas-rapidas.js", "utf8").split(String.fromCharCode(13)).join("");
const corta = new Function(src.slice(src.indexOf("const limpia"), src.indexOf("function corta")) + src.slice(src.indexOf("function corta"), src.indexOf("\n}\n", src.indexOf("function corta")) + 3) + ";return corta;")();
/* ---- preguntas rápidas ---- */
const m = h.match(/var QA=(\{.*?\}),SEC=/); const QA = JSON.parse(m[1]); let ya = 0, cortadas = 0;
for (const id in QA) { if (Q[id]) { QA[id] = [Q[id][0], Q[id][1], Q[id][2] & 2 ? 1 : 0, ""]; ya++; } else { QA[id][0] = corta(QA[id][0]); cortadas++; } }
h = h.replace(m[0], () => "var QA=" + JSON.stringify(QA).replace(/</g, "\u003c") + ",SEC=");
h = h.replace("SEC[b.dataset.k].ids.map(una).join('')", "SEC[b.dataset.k].ids.map(una).filter(function(x,i,a){return a.indexOf(x)===i}).join('')");
h = h.replace(/❓ P&amp;R /g, "⚡ Rápidas ");
/* ---- colores ---- */
const REGLAS = [
  ["n", /(?:(?:como )?(?:máximo|mínimo)(?: de)? |al menos |hasta |a más tardar |cada )?(?:\d+|un|una|dos|tres|cuatro|cinco|seis|diez|doce|catorce|quince|veinte|treinta|noventa|veinticuatro) (?:días?(?: hábiles)?|semanas?|mes(?:es)?|años?|horas|minutos)(?: de antelación| antes)?|cada año|anual(?:mente)?|\b10\.000\b|tiempo indefinido|por un período indefinido/g],
  ["v", /Comisión(?: Europea)?|Parlamento(?: Europeo)?|Consejo(?: de administración| Europeo)?|Agencia|Estados? miembros?|[Gg]uardia de fronteras|director ejecutivo|Eurostat|Europol|Eurojust|SECRETARÍA GENERAL|Secretaría General/g],
  ["p", /\b(?:podrán?|deberán?|DISPONDRÁN|PODRÁN DISPONER|velará|se negará|notificarán?|informarán?|adoptará|autorizará|presentarán?|transmitirá|garantizarán?|comunicarán?|decidirá|nombrará)\b(?: (?:no )?(?:ser )?[a-záéíóúñ]+(?:ar|er|ir|rse)\b)?/g],
  ["o", /último recurso|motivos humanitarios|interés nacional|obligaciones internacionales|no discriminar\w*|dignidad humana|vulnerables|efectivas, proporcionadas y disuasorias|efecto suspensivo|amenaza grave|excepcional(?:es|mente)?|imprevistas?|temporal(?:mente)?|gradual/g]];
const ini = h.indexOf("<h2"), fin = h.indexOf('<div class="qa" id="pyr"');
let cuerpo = h.slice(ini, fin), out = "", pila = [], cuenta = {};
for (const x of cuerpo.matchAll(/<[^>]+>|[^<]+/g)) {
  const t = x[0];
  if (t[0] === "<") { const c = t.match(/^<(\/?)([a-z0-9]+)/i); if (c && !/^(br|img|input|hr)$/.test(c[2])) { if (c[1]) pila.pop(); else pila.push({ tag: c[2], cls: (t.match(/class="([^"]*)"/) || [])[1] || "", abre: t }); } out += t; continue; }
  const fuera = pila.some(p => /^(h2|h3|th|a|button)$/.test(p.tag) || (p.tag === "span" && p.cls) || (p.tag === "b" && /^[ovnp]$/.test(p.cls)) || p.tag === "mark");
  if (fuera) { out += t; continue; }
  const marc = [];
  for (const [c, re] of REGLAS) for (const y of t.matchAll(re)) { let libre = true; for (let i = y.index; i < y.index + y[0].length; i++) if (marc[i]) libre = false; if (libre) { for (let i = y.index; i < y.index + y[0].length; i++) marc[i] = c; cuenta[c] = (cuenta[c] || 0) + 1; } }
  if (!marc.length) { out += t; continue; }
  /* dentro de amarillo o negrita: se cierra, se pinta y se vuelve a abrir */
  const k = pila.findIndex(p => p.tag === "b" && p.cls === "y"), dentro = k >= 0 ? pila.slice(k) : [];
  const cierra = dentro.slice().reverse().map(p => "</" + p.tag + ">").join(""), reabre = dentro.map(p => p.abre).join("");
  const negr = dentro.some(p => p.tag === "strong");
  for (let i = 0; i < t.length;) { let j = i; while (j < t.length && marc[j] === marc[i]) j++; const s = t.slice(i, j); out += marc[i] ? cierra + '<b class="' + marc[i] + '">' + (negr ? "<strong>" + s + "</strong>" : s) + "</b>" + reabre : s; i = j; }
}
out = out.replace(/<b class="y"><strong><\/strong><\/b>|<b class="y"><\/b>/g, "");
h = h.slice(0, ini) + out + h.slice(fin);
fs.writeFileSync(P, h);
console.log("rápidas", ya, "acortadas", cortadas, "colores", JSON.stringify(cuenta));
