/* Paso 3 de la prueba: dentro de lo que hay, solo párrafos con marca (EXOF, examen, EX, ✱) o pregunta oficial; sin repetidos;
   los largos, acortados a las frases preguntadas o marcadas. LOS ESQUEMAS NO SE TOCAN, tengan o no preguntas. */
const fs = require("fs"); const P = "repaso-t8-prueba-esquemas.html"; const h = fs.readFileSync(P, "utf8");
const QA = JSON.parse(h.match(/var QA=(\{.*?\}),SEC=/)[1]);
function arbol(s) {
  const raiz = { h: [] }, pila = [raiz];
  for (const x of s.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9]+)((?:"[^"]*"|[^>"])*?)(\/?)>|([^<]+)/g)) {
    const p = pila[pila.length - 1];
    if (x[2] === undefined) p.h.push(x[0]);
    else if (x[1]) { let i = pila.length - 1; while (i > 0 && pila[i].t !== x[2]) i--; if (i) pila.length = i; }
    else { const n = { t: x[2], a: x[3], abre: x[0], h: [] }; p.h.push(n); if (!x[4] && !/^(br|img|hr|input|meta)$/i.test(x[2])) pila.push(n); }
  }
  return raiz;
}
const ser = n => typeof n === "string" ? n : (n.abre || "") + n.h.map(ser).join("") + (n.t && !/^(br|img|hr|input|meta)$/i.test(n.t) ? "</" + n.t + ">" : "");
const cls = n => ((n.a || "").match(/class="([^"]*)"/) || [])[1] || "";
const INSIG = n => n.t === "span" && (/^(ex|as|e|r|q( rj)?|om)$/.test(cls(n)) || /data-q=/.test(n.a));
const texto = n => typeof n === "string" ? n : INSIG(n) || n.t === "ul" ? "" : n.h.map(texto).join("");
const todos = (n, f, o = []) => { if (typeof n !== "string") { if (f(n)) o.push(n); n.h.forEach(x => todos(x, f, o)); } return o; };
const marcado = n => todos(n, x => x.t === "span" && (/^(ex|as|e)$/.test(cls(x)) || /data-q=/.test(x.a))).length > 0;
const ids = n => [...new Set(todos(n, x => /data-q=/.test(x.a || "")).flatMap(x => x.a.match(/data-q="([^"]*)"/)[1].split(",")))];
const nk = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pal = s => (nk(s).match(/[a-z0-9]+/g) || []).filter(w => w.length > 3 || /^\d+$/.test(w));
const gramas = s => { const w = nk(s).match(/[a-z0-9]+/g) || [], g = new Set(); for (let i = 0; i + 3 < w.length; i++) g.add(w.slice(i, i + 4).join(" ")); return g; };
let quitados = 0, repes = 0, cortados = 0, antes = 0, despues = 0;
/* acortar: se parte en frases y quedan la primera, las preguntadas (respuesta oficial) y las que llevan marca */
function acorta(li) {
  const cuerpo = li.h.filter(x => !(typeof x !== "string" && (x.t === "ul" || INSIG(x)))), cola = li.h.filter(x => typeof x !== "string" && (x.t === "ul" || INSIG(x)));
  const L = []; const baja = (n, w) => { if (typeof n === "string") for (const c of n) L.push([c, w]); else if (INSIG(n)) L.push([null, w, n]); else n.h.forEach(x => baja(x, w.concat(n))); };
  cuerpo.forEach(x => baja(x, []));
  const t = L.map(x => x[0] || "").join(""); if (t.length < 260) return;
  const fr = []; let ini = 0;
  for (let i = 0; i < L.length; i++) if (/[.;:]/.test(L[i][0] || "") && /^ +(?:[A-ZÁÉÍÓÚÑ«(]|[a-zñ]\) |[ivx]+\) |•)/.test(L.slice(i + 1, i + 5).map(x => x[0] || "").join("")) && !/\b(?:art|n|núm|apdo)$/i.test(L.slice(Math.max(0, i - 5), i).map(x => x[0] || "").join(""))) { fr.push(L.slice(ini, i + 1)); ini = i + 1; }
  fr.push(L.slice(ini)); if (fr.length < 3) return;
  const resp = ids(li).map(i => QA[i]).filter(q => q && !q[2]).map(q => pal(q[1])).filter(w => w.length);
  const quedan = fr.map((f, i) => { const s = new Set(pal(f.map(x => x[0] || "").join(""))); return i === 0 || f.some(x => x[2]) || resp.some(w => w.filter(p => s.has(p)).length / w.length >= 0.6); });
  /* si no se reconoce ninguna respuesta, quedan las dos primeras frases */
  if (quedan.filter(Boolean).length === 1) quedan[1] = true;
  if (quedan.every(Boolean)) return;
  const sale = []; let hueco = false;
  fr.forEach((f, i) => { if (quedan[i]) { sale.push(...f); hueco = false; } else if (!hueco) { for (const c of " (…)") sale.push([c, []]); hueco = true; } });
  const rehace = (lista, nivel) => { const o = []; for (let i = 0; i < lista.length;) { const [c, w, ins] = lista[i]; if (w.length === nivel) { o.push(ins ? ins : c); i++; continue; } const n = w[nivel]; let j = i; while (j < lista.length && lista[j][1][nivel] === n) j++; o.push({ t: n.t, a: n.a, abre: n.abre, h: rehace(lista.slice(i, j), nivel + 1) }); i = j; } return o; };
  li.h = [...rehace(sale, 0), ...cola]; cortados++;
}
function seccion(s) {
  const a = arbol(s);
  const esEsquema = n => n.t === "table" && /\besq\b/.test(cls(n)) || /\bsolovoz\b/.test(cls(n)) || /\bcap\b/.test(cls(n)) || (n.t === "ul" && /🧩/.test(texto(n.h.find(x => typeof x !== "string") || "")));
  const sueltas = [];
  /* repetidos: líneas cuyo texto ya está en otra más larga o igual */
  const hojas = []; const busca = n => { if (typeof n === "string" || esEsquema(n)) return; if (n.t === "li") hojas.push(n); n.h.forEach(busca); }; busca(a);
  hojas.forEach(n => antes++);
  const G = new Map(hojas.map(n => [n, gramas(texto(n))])), fuera = new Set();
  [...hojas].sort((x, y) => texto(x).length - texto(y).length).forEach(corto => {
    const g = G.get(corto); if (g.size < 4 || corto.h.some(x => x.t === "ul")) return;
    const otro = hojas.find(o => o !== corto && !fuera.has(o) && texto(o).length >= texto(corto).length && [...g].filter(x => G.get(o).has(x)).length / g.size >= 0.75);
    if (!otro) return;
    /* el resumen largo repetido (el «Art. X.» que vuelve a copiar) cae antes que el apartado numerado */
    const cae = /^\s*Art\./.test(texto(otro)) && !/^\s*Art\./.test(texto(corto)) && texto(otro).length > texto(corto).length * 1.5 ? null : corto;
    if (cae) { fuera.add(cae); sueltas.push(...ids(cae)); repes++; }
  });
  /* un «Art. …» largo cuyo contenido ya está repartido en apartados */
  for (const n of hojas) { if (fuera.has(n) || !/^\s*Art\./.test(texto(n))) continue; const g = G.get(n); if (g.size < 12) continue; const otros = new Set(hojas.filter(o => o !== n && !fuera.has(o) && !/^\s*Art\./.test(texto(o))).flatMap(o => [...G.get(o)])); if ([...g].filter(x => otros.has(x)).length / g.size >= 0.45) { fuera.add(n); sueltas.push(...ids(n)); repes++; } }
  const poda = n => {
    if (typeof n === "string" || esEsquema(n)) return true;
    if (n.t === "li") { if (fuera.has(n)) return false; if (!marcado(n)) { quitados++; return false; } n.h = n.h.filter(poda); despues++; acorta(n); return true; }
    if (n.t === "tr" && !n.h.some(x => x.t === "th") && !marcado(n)) { quitados++; return false; }
    n.h = n.h.filter(poda);
    if (n.t === "ul" && !n.h.some(x => x.t === "li")) return false;
    if (n.t === "table" && !n.h.some(function f(x) { return typeof x !== "string" && ((x.t === "tr" && !x.h.some(y => y.t === "th")) || x.h.some(f)); })) return false;
    if (n.t === "h4") return true;
    return true;
  };
  a.h = a.h.filter(poda);
  let o = a.h.map(ser).join("").replace(/<h4>[^<]*<\/h4>\s*(?=<h4>|<h3|$)/g, "");
  if (sueltas.length) o += '<span data-q="' + [...new Set(sueltas)].join(",") + '"></span>\n';
  return o;
}
const partes = h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/);
let vacios = 0;
const sal = partes.map((t, i) => {
  if (!t.startsWith("<h3") || !/id="a\d+"/.test(t)) return t;
  const fin = t.indexOf("</h3>") + 5, cab = t.slice(0, fin), cuerpo = seccion(t.slice(fin));
  if (!cuerpo.replace(/<[^>]+>/g, "").trim() && !/<img/.test(cuerpo)) { vacios++; return cuerpo; }
  return cab + "\n" + cuerpo;
}).join("");
fs.writeFileSync(P, sal);
console.log("líneas", antes, "→", despues, "| sin marca ni pregunta", quitados, "| repetidas", repes, "| acortadas", cortados, "| artículos que quedan vacíos", vacios);
console.log("capturas", (sal.match(/class="cap"/g) || []).length, "tablas de esquema", (sal.match(/table class="esq"/g) || []).length, "· antes", (h.match(/table class="esq"/g) || []).length, "KB", Math.round(h.length / 1024), "→", Math.round(sal.length / 1024));
