/* PRUEBA: copia del esquema clave T4 vigente con los esquemas (temario y propios) en lugar de sus artículos.
   Los esquemas van en tablas para que el narrador los lea bajo el título de su artículo. No toca la página de la app. */
const fs = require("fs");
let h = fs.readFileSync("repaso-t4-esquema-clave-nuevo.html", "utf8");
const mk = s => s.replace(/\{([ovnpy]):([^}]*)\}/g, '<b class="$1">$2</b>').replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
const T = (titulo, cols, filas) => '<table class="esq">\n<tr>' + cols.map((c, i) => "<th>" + (i ? c : "🧩 " + titulo + (c ? " · " + c : "")) + "</th>").join("") + "</tr>\n" + filas.map(f => "<tr>" + f.split("|").map((c, i) => "<td>" + (i ? mk(c) : "<strong>" + mk(c) + "</strong>") + "</td>").join("") + "</tr>\n").join("") + "</table>\n";
/* ---- cuadros del temario (texto de verdad, con tus colores) → tabla ---- */
const w = {}; new Function("window", fs.readFileSync("expres-subrayado/cuadros-t4.js", "utf8"))(w);
function arbol(html) { const raiz = { c: "", h: [] }, pila = [raiz]; for (const x of html.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g)) { const p = pila[pila.length - 1]; if (x[5] !== undefined) p.h.push(x[5]); else if (x[1]) { if (pila.length > 1) pila.pop(); } else { const n = { t: x[2], c: (x[3].match(/class="([^"]*)"/) || [])[1] || "", a: x[3], h: [] }; p.h.push(n); if (!x[4] && !/^(br|img|hr)$/i.test(x[2])) pila.push(n); } } return raiz; }
const CL = { "m-autoridad": "v", "m-plazo": "n", "m-accion": "p", "m-destacable": "o", "m-personalizado": "y" };
const dentro = n => typeof n === "string" ? n : n.t === "br" ? "<br>" : n.t === "mark" ? '<b class="' + (CL[(n.c.match(/m-\w+/) || [])[0]] || "y") + '">' + n.h.map(dentro).join("") + "</b>" : /^(b|strong|u|em)$/.test(n.t) ? "<" + n.t + ">" + n.h.map(dentro).join("") + "</" + n.t + ">" : n.h.map(dentro).join("") + (/^(div|p|li)$/.test(n.t) ? " " : "");
function cuadro(c) {
  const filas = [];
  const busca = (n, et) => {
    if (typeof n === "string") return;
    if (/\bvt-nodo\b/.test(n.c)) { const e = n.h.find(x => x.c && /\bvt-et\b/.test(x.c)); const nueva = e ? et.concat(dentro(e).trim()) : et; n.h.forEach(x => x !== e && busca(x, nueva)); return; }
    if (/\bvt-hoja\b/.test(n.c)) { const p = n.h.find(x => x.c && /\bvt-p\b/.test(x.c)); filas.push([et.join(" › "), (p ? "<em>" + dentro(p).trim() + ":</em> " : "") + n.h.filter(x => x !== p).map(dentro).join("").trim()]); return; }
    n.h.forEach(x => busca(x, et));
  };
  const a = arbol(c.h); busca(a, []);
  const tit = c.t.replace(/\s*\((cuadro del temario|\d\/\d)[^)]*\)\s*$/i, "").replace(/\s*\(cuadro del temario[^)]*\)/i, "");
  if (!filas.length) {
    /* otros tipos de cuadro (arbol, flujo): una linea por cada bloque */
    const li = [];
    const hojas = x => { if (typeof x === "string") return; if (/vis-t/.test(x.c)) return; if (x.h.some(y => typeof y !== "string" && /^(div|ul|ol|li|p)$/.test(y.t))) return x.h.forEach(hojas); const t = dentro(x).replace(/\s+/g, " ").trim(); if (t.replace(/<[^>]+>/g, "").length > 1 && !/cuadro del temario/.test(t)) li.push(t); };
    a.h.forEach(hojas);
    return "<ul><li><strong>🧩 Tu temario · " + tit + "</strong></li>" + li.map(t => "<li>" + t + "</li>").join("") + "</ul>";
  }
  const junto = []; for (const f of filas) { const u = junto[junto.length - 1]; if (u && u[0] === f[0]) u[1] += "<br>" + f[1]; else junto.push(f.slice()); }
  return '<table class="esq">\n<tr><th>🧩 Tu temario</th><th>' + tit + "</th></tr>\n" + junto.map(f => "<tr><td><strong>" + (f[0] || "·") + "</strong></td><td>" + f[1] + "</td></tr>\n").join("") + "</table>\n";
}
const TEM = p => (w.EXSUB_C[4][p] || []).map(cuadro).join("");
/* ---- esquemas propios (redactados desde la norma) ---- */
const E = {};
E[1] = T("Art. 2 · Fronteras", ["", "Cuáles son"], ["Interiores|{v:terrestres comunes} (también ríos y lagos) · aeropuertos en {y:vuelos interiores} · puertos en {y:transbordadores regulares} interiores", "Exteriores|terrestres, fluviales, lacustres y marítimas, aeropuertos y puertos, {o:siempre que no sean interiores}"]);
E[3] = T("Art. 6 · Condiciones de entrada", ["{n:90 días en 180}", "Hay que cumplir todo"], ["a) Documento|válido {n:3 meses} tras la salida · expedido en los {n:10 años} anteriores", "b) Visado|visado o autorización de viaje, {o:salvo} permiso de residencia o visado de larga duración", "c) Motivo y dinero|justificar la estancia · medios para estar y {y:volver}", "d) SIS|{o:no} estar como no admisible", "e) Sin amenaza|orden público · seguridad interior · salud pública · relaciones internacionales", "f) Biometría|expediente del SES e inspecciones"]);
E[11] = T("Art. 9 · Flexibilización", ["", "Regla"], ["Cuándo|{o:circunstancias excepcionales e imprevistas}: espera excesiva pese a agotar los medios", "Quién|el {v:responsable de la guardia de fronteras} del paso", "Cómo|{o:temporal}, adaptada y {o:gradual}", "Prioridad|la entrada sobre la salida", "Informe|{n:anual} al {v:Parlamento Europeo} y a la {v:Comisión}"]);
E[16] = T("Art. 13 · Vigilancia", ["", "Contenido"], ["Para qué|impedir o detectar el {o:cruce no autorizado} · conocimiento de la situación · delincuencia transfronteriza · análisis de riesgos", "Con qué|unidades {y:fijas o móviles} · medios técnicos", "Cómo|{y:mapas de situación} · cambios {o:frecuentes y repentinos}"]);
E[17] = T("Art. 14 · Denegación de entrada", ["", "Regla"], ["A quién|quien {o:no} cumpla todas las condiciones del 6.1", "Forma|{y:resolución motivada} · efecto {n:inmediato} · impreso normalizado", "Recurso|sí · {o:sin} efecto suspensivo", "Estadísticas|{n:cada año} a la {v:Comisión} (Eurostat): número, motivos, nacionalidad y tipo de frontera"]);
E[37] = T("Arts. 1 y 2 · Para qué la Guardia Europea", ["", ""], ["Objetivo|gestión europea integrada de las fronteras exteriores, respetando derechos fundamentales", "Retorno|aumentar la eficiencia de la política de retorno"]);
E[39] = T("Arts. 4 y 5 · Quién la compone", ["", ""], ["Autoridades|nacionales de gestión de fronteras (con guardacostas) y de retorno", "Agencia|la {v:Agencia} Europea de la Guardia de Fronteras y Costas", "Cuerpo permanente|hasta {n:10.000} miembros de personal operativo", "Cuentas|ante el {v:Parlamento Europeo} y el {v:Consejo}"]);
E[43] = T("Arts. 11, 13 y 14 · Cooperar", ["", ""], ["Buena fe|{v:Agencia} y autoridades nacionales: obligación de cooperar e intercambiar información", "Punto de contacto|uno por Estado, localizable en todo momento", "Enlaces|{o:máximo dos} miembros como funcionarios de enlace en la Agencia", "Red|comunicación segura, en tiempo cuasirreal, {n:24 horas} todos los días"]);
E[51] = T("Arts. 31 y 32 · Vulnerabilidad", ["", ""], ["Enlaces|expertos del personal estatutario nombrados por el {v:director ejecutivo}; aprueba el consejo de administración", "Frecuencia|supervisión y evaluación {n:al menos una vez al año}", "A quién se comunica|{v:Parlamento Europeo}, {v:Consejo} y {v:Comisión}"]);
E[55] = T("Art. 39 · Intervención fronteriza rápida", ["Plazos", ""], ["Decidir la solicitud|el director ejecutivo, {n:2 días hábiles}", "Plan operativo|de inmediato, máximo {n:3 días hábiles} desde la decisión", "Despliegue|como máximo {n:5 días hábiles} desde el plan"]);
E[62] = T("Art. 52 · Equipos de retorno", ["", ""], ["Cómo se despliegan|por iniciativa de la {v:Agencia} con consentimiento del Estado, o a petición de este", "Reglas|arts. 40.2 a 5 y 43 a 45, {y:mutatis mutandis}"]);
E[76] = T("Art. 83 · Documento de acreditación", ["", ""], ["Quién lo expide|la {v:Agencia} con el Estado de acogida", "Idiomas|oficial del Estado de acogida y otra de la Unión", "Datos|nombre y nacionalidad · rango o cargo · foto digital · tareas autorizadas", "Al terminar|se {p:devuelve} a la Agencia"]);
E[77] = T("Arts. 90 y 91 · Borrado de datos", ["Datos", "Plazo"], ["Al transmitirlos|se eliminan en cuanto se hayan transmitido; máximo {n:90 días} desde la recogida", "Retorno|en cuanto se logre el objetivo; máximo {n:30 días} tras terminar las tareas", "Análisis de riesgos|resultados {o:anonimizados}"]);
E[79] = T("Art. 93 · La Agencia", ["", ""], ["Naturaleza|organismo de la Unión con {y:personalidad jurídica}", "Independencia|en su mandato técnico y operativo", "Representa|el {v:director ejecutivo}", "Sede|{o:Varsovia} (Polonia)"]);
E[83] = T("Arts. 101 a 103 · Consejo de administración", ["", ""], ["Composición|un representante por Estado y {o:dos} de la {v:Comisión}, con voto", "Mandato|{n:4 años}", "Presidente y vice|elegidos por mayoría de {o:dos tercios}; cesan si dejan de ser miembros", "Programación|documento único a más tardar el {n:30 de noviembre} de cada año"]);
E[96] = T("Art. 28 Prüm · Uniforme, armas y equipos", ["", ""], ["Uniforme|el de servicio nacional", "Armas, munición y equipo|los permitidos por su Derecho; el Estado del territorio {p:puede prohibir} algunos", "Uso de armas|{o:solo en legítima defensa}, incluido el auxilio necesario"]);
E[92] = T("Arts. 13, 14 y 16 Prüm · Qué datos y para qué", ["", ""], ["No personales|grandes eventos: prevenir delitos y amenazas para seguridad y orden", "Personales|condenas firmes o indicios de que delinquirán o serán amenaza; se borran como máximo en {n:1 año}", "Atentados|sin petición previa: nombre, apellidos, fecha y lugar de nacimiento y hechos"]);
E[106] = E[92].replace("Prüm", "Decisión 2008/615");
/* qué se sustituye: true = el artículo entero; expresión = solo las líneas que cubre el esquema */
const PLAN = { 1: /fronteras (interiores|exteriores)/i, 3: /./, 11: true, 16: true, 17: true, 23: true, 24: /La Comisión propone|Hasta seis meses, renovable|Notificación inmediata/, 76: true, 55: /./, 62: true };
E[23] = T("Art. 25 · Cuándo se restablecen controles", ["", ""], ["Motivo|{o:amenaza grave} para el orden público o la seguridad interior", "Ejemplos|terrorismo y delincuencia organizada · emergencia sanitaria · movimientos repentinos no autorizados · grandes acontecimientos", "Límite|{o:último recurso}, lo estrictamente necesario"]) + TEM("a-25");
E[24] = TEM("a-26"); E[49] = TEM("b-20"); E[63] = TEM("b-54"); E[64] = TEM("b-56"); E[68] = TEM("b-67");
const trozos = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/); let puestos = [];
const sal = trozos.map(t => {
  const m = t.startsWith("<h3") && t.match(/id="a(\d+)"/); if (!m) return t; const k = +m[1]; if (!E[k]) return t;
  const fin = t.indexOf("</h3>") + 5, cab = t.slice(0, fin), cuerpo = t.slice(fin), plan = PLAN[k]; puestos.push(k);
  /* se conservan las marcas de preguntas del texto sustituido */
  const qs = s => [...new Set([...s.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
  if (plan === true || String(plan) === "/./") { const ids = qs(cuerpo); return cab + "\n" + E[k] + (ids.length ? '<span data-q="' + ids.join(",") + '"></span>\n' : ""); }
  return cab + "\n" + E[k] + cuerpo;
}).join("");
h = sal.replace("</head>", "<style>table.esq th{text-align:left}table.esq td:first-child{width:24%}</style></head>").replace("<title>Tema 4 · Esquema clave</title>", "<title>Tema 4 · PRUEBA con esquemas</title>").replace(/<h1>([^<]*)<\/h1>/, "<h1>PRUEBA con esquemas · $1</h1>");
fs.writeFileSync("repaso-t4-prueba-esquemas.html", h);
console.log("artículos con esquema", puestos.length, puestos.join(","), "| tablas temario", (h.match(/Tu temario<\/th>/g) || []).length);
