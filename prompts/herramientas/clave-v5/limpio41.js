/* 4.1 entero en formato limpio: tarjetas, un color por bloque, como mucho dos destacados por línea. */
const fs = require("fs");
const clave = fs.readFileSync("repaso-t4-esquema-clave-nuevo.html", "utf8");
const SEC = JSON.parse(clave.match(/,SEC=(\{.*?\}),F=/)[1]);
const R = {}; let k = null;
for (const l of fs.readFileSync("prompts/herramientas/clave-v5/resumen-t4.txt", "utf8").split(/\r?\n/)) { const x = l.match(/^@(\d+)/); if (x) R[k = +x[1]] = []; else if (l.trim() && k !== null) R[k].push(l); }
const a2 = fs.readFileSync("prompts/herramientas/clave-v5/limpio-art2.js", "utf8");
const G = new Function("return " + a2.slice(a2.indexOf("const G = [") + 10, a2.indexOf("const h = G.map")).trim().replace(/;$/, ""))();
const BLOQ = [[0, "#2e7d57", "#e4f4ea", "📘 Disposiciones generales"], [2, "#1d5fa8", "#e5effb", "🚪 Fronteras exteriores: cruce y entrada"], [5, "#8a4baf", "#f3e9f9", "🛂 Control y denegación de entrada"], [18, "#0f7c80", "#e0f3f3", "👥 Personal, cooperación y casos especiales"], [21, "#b4561d", "#fcece0", "↔️ Fronteras interiores"], [27, "#555f6d", "#eceff3", "📎 Disposiciones finales y anexos"]];
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const CLAVES = /((?:máximo |mínimo |al menos |hasta )?(?:\d+|un|una|dos|tres|cuatro|cinco|diez|catorce|treinta|veinticuatro) (?:días?(?: hábiles)?|semanas?|mes(?:es)?|años?|horas|minutos)(?: de antelación| antes)?|\b(?:NO|no|sin|salvo|excepto|nunca|último recurso|indefinido|cada año|anual)\b|\b(?:Comisión|Consejo|Parlamento(?: Europeo)?|Agencia|guardia de fronteras)\b)/g;
const marca = (t, c, f) => { let n = 0; return esc(t).replace(CLAVES, x => n++ < 2 ? `<b style="background:${f};color:${c}">${x}</b>` : x); };
const tarjeta = (c, tit, ps, ancha) => `<div class="t${ancha ? " an" : ""}" style="border-color:${c}">${tit ? `<h3 style="color:${c}">${tit}</h3>` : ""}${ps.join("")}</div>`;
function deResumen(k, c, f, quita) {
  const out = []; let tit = null, ps = [], cols = null;
  const cierra = () => { if (ps.length) out.push(tarjeta(c, tit, ps, true)); ps = []; tit = null; };
  for (const l of R[k]) {
    if (l.startsWith("## ")) { cierra(); tit = esc(l.slice(3)); }
    else if (l.startsWith("= ")) { cierra(); cols = l.slice(2).split("|"); }
    else { const x = l.match(/^([\d,]+)([|>#]) (.*)$/); if (quita && quita.test(x[3])) continue;
      if (x[2] === "#") { const v = x[3].split("|"); cierra(); out.push(tarjeta(c, esc(v[0]), v.slice(1).map((z, i) => "<p>" + (v.length > 2 ? "<em>" + esc(cols[i + 1]) + ":</em> " : "") + marca(z, c, f) + "</p>"))); }
      else ps.push(`<p class="${x[2] === ">" ? "sub" : ""}">${marca(x[3], c, f)}</p>`); }
  }
  cierra(); return out.join("");
}
const mano = (c, f, l) => l.map(([n, d]) => tarjeta(c, n, d.split("|").map(x => "<p>" + x.replace(/\*([^*]+)\*/g, `<b style="background:${f};color:${c}">$1</b>`) + "</p>"))).join("");
const A5 = [["5.1 · Cómo se cruza", "Por *pasos fronterizos*|En *horas de apertura*|Indicadas si no abre *24 horas*"], ["5.2 · Excepciones", "a) Necesidad especial de cruce *ocasional*|b) *Emergencia* imprevista|c) Normas específicas (arts. 19 y 20)"], ["5.3 · Sanciones", "*Efectivas*|*Proporcionadas*|*Disuasorias*"], ["En masa y con fuerza", "Medidas necesarias: *seguridad, ley y orden*"], ["5.4 · Instrumentalización", "Pueden *cerrar temporalmente* pasos"]];
const A6 = [["Estancia corta", "Máximo *90 días* en cualquier período de *180*|Se miran los 180 días que preceden a cada día"], ["a) Documento", "Válido *3 meses* después de la salida|Expedido en los *10 años* anteriores"], ["b) Visado", "O autorización de viaje|*Salvo* residencia o visado de larga duración"], ["c) Motivo y dinero", "Justificar la estancia|Medios para estar *y volver*"], ["d) SIS", "*No* estar como no admisible"], ["e) Sin amenaza", "Orden público · seguridad interior · salud pública · relaciones internacionales"], ["f) Biometría", "Expediente SES e inspecciones"], ["Cómo se cuenta", "Entrada = *primer día*, salida = *último*|*No cuentan*: visado nacional largo ni residencia|90/180: único para los Estados con SES; separado para los demás"], ["Medios de subsistencia", "Según *duración y motivo*|Precio medio de alojamiento y comida × días|Efectivo, cheques de viaje, tarjetas, invitación o toma a cargo"], ["6.5 · Aunque no cumpla", "a) De paso al Estado que le dio residencia o visado largo|b) *Visado en frontera* (hoja suelta si no cabe)|c) *Humanitarios, interés nacional u obligaciones internacionales*; si es no admisible, avisar a los demás"], ["SES: SÍ se registran", "Estancia corta|Familiares *sin* tarjeta de residencia|Entradas *denegadas*"], ["SES: NO se registran", "*Con* tarjeta o permiso de residencia · visado largo · movilidad|Andorra, Mónaco, San Marino, Vaticano|Jefes de Estado, tripulaciones, marinos, transfronterizos, salvamento y policía, offshore, cruceros, recreo sin inspección, tráfico menor, trenes"]];
const img = (n, t) => `<div class="t an" style="border-color:#b4561d"><h3 style="color:#b4561d">Esquema de tu temario · ${t}</h3><img src="clave-recortes/t4/temario-${n}.jpg" alt="${t}"></div>`;
const junta = { 3: [3, 4], 6: [6, 7, 8, 10] };
let h = "", bl = -1, n = 0;
for (const k of Object.keys(R).map(Number).filter(x => x <= 36).sort((a, b) => a - b)) {
  if ([4, 7, 8, 10].includes(k)) continue;
  let i = 0; BLOQ.forEach((b, j) => { if (k >= b[0]) i = j; }); const [, c, f, nb] = BLOQ[i];
  if (i !== bl) { h += `<h2 style="background:${c}">${nb}</h2>`; bl = i; }
  const ids = [...new Set((junta[k] || [k]).flatMap(z => (SEC["a" + z] || {}).ids || []))];
  let t = (SEC["a" + k] || {}).t || ""; t = t.replace(/ · R\d+$/, "").replace(/ \(apartado.*\)$/, "");
  if (k === 3) t = "Artículos 6 y 6 bis — Condiciones de entrada y SES"; if (k === 6) t = "Artículo 8 — Inspecciones de personas";
  h += `<div class="art"><span>${esc(t)}</span>${ids.length ? `<a href="test-oficial-conocimiento.html#repasar=${ids.join(",")}&v=1">🎯 ${ids.length}</a>` : ""}</div><div class="g">`;
  if (k === 1) h += G.map(g => mano(c, f, g[3])).join("");
  else if (k === 2) h += mano(c, f, A5);
  else if (k === 3) h += mano(c, f, A6);
  else if (k === 6) h += [6, 7, 8, 10].map(z => deResumen(z, c, f)).join("");
  else if (k === 23) h += img(0, "Art. 25") + img(1, "Arts. 25 y 25 bis");
  else if (k === 24) h += deResumen(24, c, f, /La Comisión propone|Hasta seis meses, renovable|Notificación inmediata/) + img(2, "Art. 28");
  else h += deResumen(k, c, f);
  h += "</div>"; n++;
}
const css = "body{font:16px/1.55 system-ui;max-width:920px;margin:0 auto;padding:12px;background:#fff;color:#1c1c1c}h1{font-size:20px}h2{color:#fff;font-size:18px;border-radius:10px;padding:12px 14px;margin:40px 0 6px}.art{display:flex;justify-content:space-between;gap:10px;align-items:center;font-weight:800;border-bottom:2px solid #d5dbe3;padding:6px 0;margin:26px 0 12px}.art a{white-space:nowrap;border:1px solid #1d4ed8;border-radius:16px;padding:3px 12px;text-decoration:none;color:#1d4ed8}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}.t{border:1px solid;border-left-width:7px;border-radius:12px;padding:12px 16px;break-inside:avoid}.an{grid-column:1/-1}h3{margin:0 0 8px;font-size:16px}p{margin:8px 0}p.sub{padding-left:18px}em{font-style:normal;font-weight:700}b{border-radius:5px;padding:1px 5px}img{width:100%;display:block}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}";
fs.writeFileSync("repaso-t4-limpio41.html", `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>4.1 limpio</title><style>${css}</style></head><body><h1>Tema 4 · 4.1 Código de Fronteras Schengen</h1>${h}</body></html>\n`);
console.log("artículos", n);
