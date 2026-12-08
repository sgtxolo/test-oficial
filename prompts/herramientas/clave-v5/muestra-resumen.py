# -*- coding: utf-8 -*-
# Muestra T4: cada articulo con R convertido en resumen-esquema (arts. 5, 6, 8) y, donde el temario ya tiene esquema, solo ese esquema.
# Colores: {y:amarillo} {o:naranja} {v:verde} {n:azul} {p:lila}; **negrita**. Elegidos mirando las paginas subrayadas.
import re
def m(t):
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    while True:
        t2 = re.sub(r"\{([yovnp]):([^{}]*)\}", r'<mark class="\1">\2</mark>', t)
        if t2 == t: return t
        t = t2
def caja(tit, filas):
    return '<div class="es"><div class="est">%s</div>%s</div>\n' % (m(tit), "".join(
        '<div class="f"><div class="e">%s</div><div>%s</div></div>' % (m(a), "<br>".join(m(x) for x in b.split(" // "))) for a, b in filas))

A5 = caja("5.1 · Cómo se cruza", [
 ("Regla ✱", "{v:fronteras exteriores} **solo podrán** {y:cruzarse} por {o:pasos fronterizos} **y** **durante** las {o:horas de apertura}"),
 ("Horario", "indicado **claramente** si el paso {y:no abre las 24 horas}"),
 ("Lista", "{v:Estados miembros} {y:notifican} a la {v:Comisión} sus {y:pasos fronterizos}")]) + caja("5.2 · {p:Podrá} {o:eximirse} de la obligación", [
 ("a) Necesidad especial", "{y:personas o grupos} con {y:cruce ocasional}, **siempre que** tengan {y:autorizaciones} **y no** haya conflicto con {y:orden público o seguridad interior}"),
 ("b) Emergencia", "{y:situación imprevista de emergencia}"),
 ("c) Normas específicas", "{y:artículos 19 y 20} · {y:anexos VI y VII}")]) + caja("5.3 y 5.4 · Cruce no autorizado y casos graves · R2", [
 ("Sanciones", "{y:efectivas · proporcionadas · disuasorias}  → **EPD**"),
 ("En masa y con fuerza", "{o:gran número de migrantes} {y:intenten cruzar} → los Estados {p:podrán adoptar} las {o:medidas necesarias}: {y:seguridad, ley y orden}"),
 ("Instrumentalización", "{o:instrumentalización de los migrantes} → {p:podrán} {o:cerrar temporalmente pasos específicos} // medidas {p:proporcionadas}, respetando: libre circulación · residentes de larga duración · quien busque protección internacional")])

A6 = caja("6.1 · Condiciones de entrada: estancias que {n:no excedan de 90 días dentro de cualquier período de 180 días}", [
 ("Cómputo", "se tiene en cuenta el {n:período de 180 días que precede a cada día de estancia} · son condiciones para {y:nacionales de terceros países}"),
 ("a) Documento de viaje", "{o:documento de viaje válido} que dé derecho a cruzar la frontera: // válido {n:como mínimo tres meses después de la fecha prevista de partida} del territorio de los Estados miembros (en emergencia justificada {y:podrá suprimirse}) // expedido {n:dentro de los diez años anteriores}"),
 ("b) Visado ✱", "{y:visado válido} o {y:autorización de viaje válida}, **salvo** que sean titulares de un {y:permiso de residencia válido} o de un {y:visado de larga duración válido}"),
 ("c) Motivo y medios", "documentos que justifiquen el {y:objeto y las condiciones de la estancia prevista} // disponer de {y:medios de subsistencia suficientes}, para la estancia **y** para el {y:regreso} al país de origen o el tránsito a un tercer país que lo admita, o poder obtenerlos legalmente"),
 ("d) SIS", "{o:no} estar inscrito como {o:no admisible} en el **SIS** (Sistema de Información de Schengen)"),
 ("e) Sin amenaza", "no ser amenaza para el {y:orden público}, la {y:seguridad interior}, la {y:salud pública} o las {y:relaciones internacionales} de ninguno de los Estados miembros"),
 ("f) Biometría", "facilitar los {y:datos biométricos}, de ser necesario, para: la creación del {y:expediente individual en el SES} y la realización de {y:inspecciones fronterizas}")]) + caja("6.1 bis a 6.4 · Cómo se cuenta y se prueba", [
 ("SES ✱", "{v:90 días en 180}: {y:período único} para los Estados que {y:utilicen el SES} (Sistema de Entradas y Salidas); {y:por separado} para cada Estado que no lo utilice"),
 ("Días", "fecha de entrada = {y:primer día de estancia} · fecha de salida = **último día** de estancia"),
 ("No cuentan", "los períodos autorizados por {y:visado nacional de larga duración} o {y:permiso de residencia}"),
 ("Medios (R)", "en función de la {y:duración y del motivo} de la estancia; referencia: {y:precios medios} del {y:alojamiento y la alimentación} en el Estado o Estados, en hospedaje económico, {y:multiplicado} por el número de días"),
 ("Cómo se prueban", "{y:dinero efectivo · cheques de viaje · tarjetas de crédito} // también pueden ser prueba las {y:declaraciones de invitación} (si las prevé el Derecho interno) y las de {y:toma a cargo} (si se aloja en casa de una persona de acogida)")]) + caja("6.5 · {y:No obstante} lo dispuesto en el apartado 1 (R)", [
 ("a) Tránsito", "sin cumplir las condiciones pero con {y:permiso de residencia o visado de larga duración}: se podrá autorizar la entrada para {y:llegar al Estado que lo expidió}, **a no ser que** figure como no admisible en la lista nacional del Estado de la frontera con medidas que se opongan"),
 ("b) Visado en frontera", "cumple todo **excepto la letra b)**: entra si se le puede expedir un {y:visado en la frontera} · los Estados elaboran **estadísticas** // si no cabe en el documento: {o:hoja suelta} que se incorpora, usando obligatoriamente el {o:modelo uniforme de impreso}"),
 ("c) Excepción ✱", "{o:motivos humanitarios, de interés nacional u obligaciones internacionales}: **todo Estado** podrá autorizar la entrada aunque falte alguna condición // **también** si está inscrito como no admisible, pero el Estado {y:informará a los demás Estados miembros}")]) + caja("6 bis · Registro en el SES (R)", [
 ("SÍ, a entrada y salida", "{y:estancia de corta duración} (art. 6.1) · familiares de {o:ciudadano de la Unión} sin {y:tarjeta de residencia} · familiares de nacional de tercer país con libre circulación equivalente, sin tarjeta **ni** permiso de residencia"),
 ("Entrada denegada", "sus datos {y:también se introducen} en el SES"),
 ("{o:NO} · familia y permisos ✱", "familiares **con** tarjeta de residencia · titulares de permisos de residencia · de {y:visados de estancia de larga duración} · por movilidad (Directivas 2014/66 y 2016/801)"),
 ("{o:NO} · países", "nacionales de {o:Andorra, Mónaco y San Marino} y pasaporte del {o:Estado de la Ciudad del Vaticano}"),
 ("{o:NO} · exentos", "jefes de Estado y de Gobierno y miembros del Gobierno · pilotos y tripulación · {y:marinos} (anexo VII.3) y marinos que permanezcan solo durante la escala en la zona del puerto · trabajadores transfronterizos · salvamento, policía, bomberos y guardias de fronteras · trabajadores offshore // tripulación y pasajeros de {y:cruceros} · a bordo de {y:embarcaciones de recreo que **no** necesiten inspección} · exentos de cruzar por paso fronterizo · tráfico fronterizo menor · personal de trenes internacionales · documento de tránsito (ferroviario) facilitado sin desembarcar")])

A8 = caja("8.1 y 8.2 · A quién y qué ✱", [
 ("Todos", "{v:inspecciones de la guardia de fronteras}; **también** {o:medios de transporte y objetos}"),
 ("Libre circulación: a)", "{y:identidad y nacionalidad} · {y:autenticidad y validez} del documento · bases: {y:SIS} · Interpol · {y:nacionales de documentos robados}"),
 ("b)", "{y:no} es {o:amenaza}: se consulta el {y:SIS}"),
 ("Dudas", "{o:al menos uno} de los {o:identificadores biométricos}")]) + caja("8.2 bis a quinquies · Comprobaciones específicas", [
 ("Cuándo", "{o:impacto desproporcionado} en el tráfico → {y:podrá limitarse} a {y:pasos concretos}, con {y:evaluación de riesgos}"),
 ("Informar ✱", "a la {v:Comisión} y la {v:Agencia} {n:cada seis meses}"),
 ("Evaluación", "Comisión {o:antes del 8 de abril de 2019}"),
 ("Aeropuertos", "transitorio {n:máximo 6 meses} desde el 7/4/2017 · prórroga {n:máximo dieciocho meses}: pedir {n:tres meses antes}; la {v:Comisión} resuelve en {n:un mes}")]) + caja("8.3 · Terceros países: inspección {o:minuciosa} (R)", [
 ("ENTRADA", "documento válido y visado o permiso · identidad (SES) · {y:no superar la duración máxima} y nº de entradas · {y:puntos de partida y destino}, objeto · {y:medios de subsistencia} · no amenaza (persona, vehículo, objetos)"),
 ("Visado", "{y:VIS}: identidad y autenticidad (autorización de viaje: {y:SEIAV})"),
 ("VIS excepcional", "tráfico excesivo + recursos agotados + sin riesgo · decide el **responsable de la guardia de fronteras** ✱ · informe **una vez al año**"),
 ("SALIDA incluirá", "{y:identidad y nacionalidad} · documento · {y:no} haber superado la estancia · no amenaza"),
 ("SALIDA {o:podrá}", "{y:visado válido} y consulta del {y:VIS} · identificar a quien no cumpla")]) + caja("8.4, 8.5 y 8.9 · Garantías", [
 ("Privado ✱", "si hay instalaciones **y** lo solicita: {y:espacio privado}"),
 ("Segunda línea ✱", "información por **escrito**; {o:puede pedir} {o:nombre y número de identificación}, {o:paso fronterizo y fecha}"),
 ("Días autorizados", "informa la {v:guardia de fronteras}, un {y:equipo en el paso} o el {y:servicio web}")]) + caja("8 quater y 8 quinquies · Automatizado y facilitación (R)", [
 ("Automatizado", "cualquiera **excepto** {o:menores de 12 años} · {y:dignidad humana} · {y:personal suficiente}"),
 ("Programa", "{v:voluntario}; escrutinio previo; a la entrada **no** se examinan {y:partida y destino, objeto ni medios}"),
 ("Duración · R4", "{n:primer acceso máximo un año} · prórroga {n:máximo cinco años más} o fin de vigencia, **lo más corto** · se reevalúa {n:cada año}"),
 ("Comprobación", "{y:sin comparar electrónicamente} biometría: imagen facial; completa {y:aleatoria y por análisis de riesgo}"),
 ("Acuerdos ✱", "{v:dos o más Estados}; copia a la **Comisión** en {n:un mes}"),
 ("Evaluación", "{n:final del tercer año}, al {v:Parlamento y Consejo}")])

A9 = caja("Art. 9 · Flexibilización de las inspecciones (R5)", [
 ("¿Cuándo?", "{y:circunstancias excepcionales e imprevistas}: espera excesiva aun agotando medios humanos, materiales y de organización"),
 ("¿Quién?", "el **responsable de la guardia de fronteras** del paso"),
 ("¿Cómo?", "{y:temporal}, adaptada a las circunstancias y {y:gradual}"),
 ("Prioridad", "**entrada** sobre salida"),
 ("Se mantiene", "registro en el SES (manual si no hay medios); si es imposible: datos a mano **sin biométricos** y **sello**"),
 ("Informe", "**anual** al Parlamento Europeo y a la Comisión")])
A13 = caja("Art. 13 · Vigilancia de fronteras", [
 ("¿Para qué?", "impedir o detectar el {y:cruce no autorizado} · conocimiento de la situación · delincuencia transfronteriza · medidas contra quien cruce ilegalmente · **análisis de riesgos**"),
 ("¿Con qué?", "unidades {y:fijas o móviles} · medios técnicos y electrónicos"),
 ("¿Cómo?", "entre los pasos, adaptada a riesgos · {y:mapas de situación} · cambios **frecuentes y repentinos**")])
A14 = caja("Art. 14 · Denegación de entrada (R)", [
 ("¿A quién?", "a quien **no** cumpla todas las condiciones del 6.1"),
 ("¿Cómo?", "{y:resolución motivada} · autoridad habilitada · efecto {y:inmediato} · impreso normalizado"),
 ("Recurso", "sí, según Derecho interno · **sin** efecto suspensivo · puntos de contacto por escrito"),
 ("Guardia de fronteras", "vela por que **no entre**"),
 ("Estadísticas", "número, motivos, nacionalidad y tipo de frontera · **cada año** a la Comisión (Eurostat)")])
p = "repaso-t4-muestra-recortes.html"; h = open(p, encoding="utf-8").read()
CSS = '.es{border:2px solid #17324d;border-radius:10px;margin:10px 0;overflow:hidden;break-inside:avoid}.est{background:#17324d;color:#fff;font-weight:800;padding:7px 10px}.est mark{padding:0 3px}.f{display:flex;gap:10px;border-top:1px solid #c9d3df;padding:6px 10px;line-height:1.55}.f .e{flex:0 0 130px;font-weight:800}mark{color:#111;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}mark.y{background:#f4ef75}mark.o{background:#f5c5aa}mark.v{background:#b0e2aa}mark.n{background:#9ddbd3}mark.p{background:#daaadc}.est{-webkit-print-color-adjust:exact;print-color-adjust:exact}'
h = h.replace("</style>", CSS + "</style>", 1).replace("Muestra · Esquema clave T4 con recortes de tu temario", "Muestra · Esquema clave T4: resumen en esquemas")
def cambia(h, ident, esquema):
    ini = h.index('<h2 id="%s">' % ident); a = h.index("<img", ini); b = h.find("<h2", a); b = h.index("</body>") if b < 0 else b
    return h[:a] + esquema + h[b:]
for ident, e in (("a-5", A5), ("a-6", A6), ("a-8", A8)): h = cambia(h, ident, e)
open(p, "w", encoding="utf-8").write(h)
A2 = caja("Art. 2 · ¿Frontera interior o exterior?", [
 ("INTERIOR", "{v:terrestres comunes} (también fluviales y lacustres) · {v:aeropuertos} para vuelos interiores · {v:puertos} para enlaces interiores regulares de transbordadores"),
 ("EXTERIOR", "{o:terrestres, fluviales, lacustres y marítimas}, aeropuertos y puertos, {y:siempre que no sean fronteras interiores}")])
h = h.replace('<h2 id="a-5">', '<h2>Art. 2 · Definiciones</h2>' + A2 + '<h2 id="a-5">', 1)
extra = "".join("<h2>%s · mi esquema</h2>%s" % (t, e) for t, e in (("Art. 9", A9), ("Art. 13", A13), ("Art. 14", A14)))
h = h.replace("<h2>Esquema de tu temario", extra + "<h2>Esquema de tu temario", 1)
open(p, "w", encoding="utf-8").write(h)
