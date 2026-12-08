/* Muestra del formato «más completo»: frases enteras, el esquema del temario contado con palabras propias y su foto en un desplegable. */
const fs = require("fs");
const h = fs.readFileSync("repaso-t4-esquema-clave-nuevo.html", "utf8");
const mk = s => s.replace(/\{([ovnpy]):([^}]*)\}/g, '<b class="$1">$2</b>').replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
const bloque = (t, l) => (t ? "<h4>" + t + "</h4>\n" : "") + "<ul>\n" + l.map(x => "<li>" + mk(x) + "</li>").join("\n") + "\n</ul>\n";
const foto = (...f) => '<details class="foto"><summary>📷 Ver el esquema de tu temario</summary>' + f.map(x => '<img src="clave-recortes/t4/' + x + '.jpg" alt="Esquema de tu temario">').join("") + "</details>\n";
const C = {
 23: bloque("Cuándo se pueden restablecer los controles (art. 25)", [
  "Un Estado miembro {p:podrá restablecer} de forma excepcional los controles en sus fronteras interiores cuando exista una {o:amenaza grave para el orden público o la seguridad interior}. Puede hacerlo en una parte de esas fronteras o en todas.",
  "Se considera amenaza grave, en particular: el *terrorismo* y la delincuencia organizada; una *emergencia de salud pública* a gran escala; *movimientos repentinos* y no autorizados de nacionales de terceros países entre Estados; y *grandes acontecimientos* internacionales.",
  "Solo se restablecen como {o:medida de último recurso}, y su alcance y duración no pueden pasar de lo estrictamente necesario."]) +
  bloque("Si la amenaza es IMPREVISIBLE y exige actuar ya", [
  "El Estado restablece los controles {n:inmediatamente} y lo notifica en ese mismo momento al {v:Parlamento Europeo}, al {v:Consejo}, a la {v:Comisión} y a los demás Estados miembros.",
  "Los controles se pueden mantener {n:un mes como máximo}; si la amenaza sigue, se prorrogan por períodos adicionales {n:hasta un máximo de tres meses}."]) +
  bloque("Si la amenaza es PREVISIBLE", [
  "El Estado lo notifica {n:al menos cuatro semanas antes} del restablecimiento, o lo antes posible si conoce las circunstancias con menos antelación.",
  "Los controles duran {n:hasta seis meses}, renovables por períodos de {n:hasta seis meses}, con un {n:máximo de dos años}.",
  "Si hay una situación excepcional importante, puede prorrogar {n:seis meses} más, avisando {n:cuatro semanas antes}; la {v:Comisión} emite un dictamen en {n:tres meses}. Después cabe una última prórroga {o:definitiva} de {n:hasta seis meses}."]) + foto("temario-0", "temario-1"),
 24: bloque("Criterios y notificación (arts. 26 y 27)", [
  "La notificación de un restablecimiento o prórroga debe indicar: los motivos, el alcance (qué fronteras), los pasos fronterizos autorizados, la fecha y duración, la valoración de necesidad y proporcionalidad y, si procede, las medidas que deban tomar otros Estados.",
  "El Estado {o:no está obligado} a facilitar toda la información cuando haya motivos de seguridad pública, teniendo en cuenta la confidencialidad de investigaciones en curso."]) +
  bloque("Emergencia de salud pública a gran escala (art. 28)", [
  "Cuando la {v:Comisión} determina que hay una emergencia que afecta a varios Estados, puede proponer al {v:Consejo} una *decisión de ejecución* que autorice restablecer los controles.",
  "Esa decisión cubre {n:hasta seis meses} y se renueva, a propuesta de la Comisión, por períodos de {n:hasta seis meses} mientras dure la emergencia.",
  "Los Estados que restablezcan controles lo notifican {n:inmediatamente} al Parlamento Europeo, al Consejo, a la Comisión y a los demás Estados."]) + foto("temario-2"),
 55: bloque("Cómo se pone en marcha una intervención fronteriza rápida (art. 39)", [
  "Cuando un Estado miembro pide una intervención rápida, el {v:director ejecutivo} informa de inmediato al consejo de administración.",
  "El director ejecutivo decide sobre la solicitud en {n:dos días hábiles} desde que la recibe.",
  "El director ejecutivo y el Estado miembro de acogida redactan y acuerdan el *plan operativo* de inmediato, como máximo en {n:tres días hábiles} desde la decisión.",
  "Los primeros equipos de gestión de fronteras se despliegan como máximo en {n:cinco días hábiles} desde que se acuerda el plan operativo."]),
 63: bloque("El cuerpo permanente y sus cuatro categorías (art. 54)", [
  "La Agencia cuenta con un *cuerpo permanente* de la Guardia Europea de Fronteras y Costas, con la capacidad que fija el anexo I. Lo forman cuatro categorías:",
  "*Categoría 1:* personal estatutario de la propia Agencia desplegado en los equipos, y el responsable de la unidad central SEIAV.",
  "*Categoría 2:* personal que los Estados envían a la Agencia en comisión de servicios de {n:larga duración}.",
  "*Categoría 3:* personal de los Estados preparado para ser puesto a disposición de la Agencia en despliegues de {n:corta duración}.",
  "*Categoría 4:* una {o:reserva de reacción rápida} de personal de los Estados para las intervenciones fronterizas rápidas.",
  "El consejo de administración decide cada año, {n:a más tardar el 31 de marzo}, los perfiles y el número de efectivos. La Agencia puede contratar personal estatutario de apoyo {n:hasta el 4 %} del cuerpo permanente."]) +
  bloque("Personal estatutario (art. 55)", [
  "En la contratación la Agencia selecciona {o:únicamente} candidatos con un alto grado de profesionalidad, valores éticos estrictos y competencias lingüísticas adecuadas."]) + foto("cuerpo")
};
const trozos = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/);
let cuerpo = "";
for (const k of [23, 24, 55, 63]) {
  const t = trozos.find(x => x.startsWith("<h3>") && x.includes('id="a' + k + '"')), fin = t.indexOf("</h3>") + 5;
  const ids = [...new Set([...t.matchAll(/data-q="([^"]+)"/g)].flatMap(x => x[1].split(",")))];
  cuerpo += t.slice(0, fin) + "\n" + C[k] + (ids.length ? '<span data-q="' + ids.join(",") + '"></span>\n' : "");
}
const head = h.slice(0, h.indexOf("<h1>")).replace("</head>", "<style>body{max-width:860px;margin:0 auto;padding:10px}li{margin:9px 0;line-height:1.65}h4{margin:18px 0 4px;font-size:15px;border-bottom:2px solid #17324d}.foto{margin:10px 0 24px}.foto summary{cursor:pointer;font-weight:800;color:#17324d;border:2px solid #b9c8da;border-radius:10px;padding:8px 12px}.foto img{width:100%;margin-top:8px}</style></head>");
fs.writeFileSync("repaso-t4-muestra-completa.html", head + "<h1>Muestra · formato más completo</h1>\n" + cuerpo + h.slice(h.indexOf('<div class="qa" id="pyr"')));
console.log("ok");
