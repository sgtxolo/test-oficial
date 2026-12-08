/* Prueba limpia del art. 2: una tarjeta por definición, un color por grupo, sin copiar el escaneado. */
const fs = require("fs");
const G = [
 ["#2e7d57", "#e4f4ea", "🗺️ Fronteras y trayectos", [
  ["Fronteras interiores", "Terrestres comunes (también ríos y lagos)|Aeropuertos: *vuelos interiores*|Puertos: *transbordadores regulares* interiores"],
  ["Fronteras exteriores", "Terrestres, fluviales, lacustres y marítimas; aeropuertos y puertos|*Siempre que no sean interiores*"],
  ["Vuelo interior", "Solo dentro de los Estados miembros|*Sin aterrizar* en un tercer país"],
  ["Enlaces regulares de transbordadores", "Mismos dos o más puertos|Sin escala fuera|Con *horario publicado*"]]],
 ["#1d5fa8", "#e5effb", "🧍 Personas", [
  ["Beneficiarios de la libre circulación", "*Ciudadanos de la Unión*|Su familia de terceros países|Quienes tengan derechos equivalentes por *acuerdos*"],
  ["Nacional de un tercer país", "*No* es ciudadano de la Unión ni beneficiario"],
  ["Persona no admisible", "Inscrita en el *SIS*"],
  ["Guardia de fronteras", "*Funcionario público* con misiones de control fronterizo"],
  ["Transportista", "Persona física o jurídica que transporta personas como profesión"],
  ["Trabajador offshore", "Trabaja en instalación en el mar y *regresa regularmente*"]]],
 ["#8a4baf", "#f3e9f9", "🛂 Control", [
  ["Control fronterizo", "*Inspecciones* + *vigilancia*"],
  ["Inspecciones fronterizas", "*En* los pasos: personas, vehículos y objetos, a la entrada o salida"],
  ["Vigilancia de fronteras", "*Entre* los pasos, y en ellos *fuera de horario*"],
  ["Paso fronterizo", "Habilitado por las *autoridades competentes* para cruzar fronteras exteriores"],
  ["Paso fronterizo conjunto", "Un Estado miembro y un tercer Estado|Inspecciones *sucesivas*|*Acuerdo bilateral*"],
  ["Segunda línea", "Nueva inspección en *lugar aparte*"]]],
 ["#b4561d", "#fcece0", "🚢 Barcos, salud y documentos", [
  ["Crucero", "Programa turístico|En principio *nadie embarca ni desembarca* en la travesía"],
  ["Navegación de recreo", "Fines *deportivos o turísticos*"],
  ["Pesca de bajura", "Vuelve a diario o en *36 horas*, sin escala en terceros países"],
  ["Amenaza para la salud pública", "Enfermedad con potencial *epidémico* (OMS) y otras contagiosas"],
  ["Permiso de residencia", "Modelo uniforme, tarjetas y otros documentos notificados|*NO*: temporales en trámite ni visados"],
  ["Centros de transporte", "Aeropuertos, puertos, estaciones de tren o autobús y terminales de carga"]]]];
const h = G.map(([c, f, t, l]) => `<h2 style="background:${c}">${t}</h2><div class="g">` + l.map(([n, d]) => `<div class="t" style="border-color:${c}"><h3 style="color:${c}">${n}</h3>` + d.split("|").map(x => "<p>" + x.replace(/\*([^*]+)\*/g, `<b style="background:${f};color:${c}">$1</b>`) + "</p>").join("") + "</div>").join("") + "</div>").join("");
fs.writeFileSync("repaso-t4-limpio-art2.html", '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Art. 2 limpio</title><style>body{font:16px/1.55 system-ui;max-width:900px;margin:0 auto;padding:12px;background:#fff;color:#1c1c1c}h1{font-size:20px}h2{color:#fff;font-size:17px;border-radius:10px;padding:10px 14px;margin:30px 0 14px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}.t{border:1px solid;border-left-width:7px;border-radius:12px;padding:12px 16px;break-inside:avoid}h3{margin:0 0 8px;font-size:16px}p{margin:7px 0}b{border-radius:5px;padding:1px 5px}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body><h1>Artículo 2 · Definiciones</h1>' + h + "</body></html>\n");
