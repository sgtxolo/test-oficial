/* T8, paso 1: copia del esquema clave vigente dejando solo los apartados cuyos artículos tienen R, EXOF, EX o ✱.
   Pone id y botones «🖍 Art.» y vuelca las líneas de cada apartado para resumirlas. No toca la página de la app. */
const fs = require("fs"), os = require("os"), path = require("path");
let h = fs.readFileSync("repaso-t8-anterior-v1033.html", "utf8");
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/datos-t8.js", "utf8"))(w);
const P = new Map(w.EXSUB[8].piezas.map(p => [p.id, p]));
const norma = t => /RECUERDA DEL/.test(t) ? "" : /CUADROS|PLAZOS Y CIFRAS/.test(t) ? "x" : /Otras preguntas/.test(t) ? "" : "a";   /* las fichas RECUERDA no van como apartado: la R queda como insignia en el título */
let N = "", fuera = [], dentro = 0;
const partes = h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/);
h = partes.map(t => {
  if (t.startsWith("<h2")) { const n = norma(t.slice(0, t.indexOf("</h2>"))); if (n !== null) N = n; return N ? t : ""; }
  if (!t.startsWith("<h3")) return t;
  if (!N) return "";
  if (N === "x") return t;
  const fin = t.indexOf("</h3>") + 5; let cab = t.slice(0, fin); const tit = cab.replace(/<(a|button)[\s\S]*?<\/\1>|<[^>]+>/g, "").split("—")[0];
  let nums = [];
  const r = tit.match(/(\d+) a (\d+)/); if (r) for (let i = +r[1]; i <= +r[2]; i++) nums.push(String(i));
  nums.push(...(tit.match(/\d+(?: bis| ter| qu[aá]ter| quinquies)?/g) || []));
  const ids = [...new Set(nums.map(x => "a-" + x.replace(" ", "").replace("á", "a")))].filter(i => P.has(i));
  const marc = ids.filter(i => Object.keys(P.get(i).m || {}).length);
  const R = /· R\d/.test(cab) || /class="(ex|as|e|r)"/.test(t);
  const rn = [...new Set(ids.flatMap(i => (P.get(i).m || {}).r || []))].sort((a, b) => a - b);
  const conQ = /repasar=|data-q=/.test(t);   /* con pregunta del banco: entra la frase si está subrayada */
  if (!marc.length && !R && !conQ) { fuera.push(N + " " + tit.trim()); return ""; }
  if (rn.length && !/· R\d/.test(cab)) cab = cab.replace(/^(<h3>[^<]*?)\s*(?=<a class="bt"|<button|<\/h3>)/, (m, a) => a + " · " + rn.map(x => "R" + x).join(" ") + " ");
  const k = (cab.match(/data-k="(a\d+)"/) || [])[1];
  dentro++;
  if (k && marc.length) cab = cab.replace("</h3>", ' <span class="idas" id="' + k + '">' + marc.map(i => '<a class="bt" target="_top" href="expres-subrayado.html#t=8&p=' + i + "&vc=" + k + '">🖍 Art. ' + i.slice(2).replace(/(bis|ter|quater|quinquies)/, " $1") + "</a>").join(" ") + "</span></h3>");
  return cab + t.slice(fin);
}).join("");
fs.writeFileSync("repaso-t8-prueba-esquemas.html", h);
console.log("dentro", dentro, "fuera", fuera.length, fuera.join(" · "));
