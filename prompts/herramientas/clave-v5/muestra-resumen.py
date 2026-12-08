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

A6 = caja("6.1 · Entrar: {n:no exceda de 90 días en cualquier período de 180} (nacionales de terceros países)", [
 ("a) Documento", "{o:documento de viaje válido}: {n:mínimo tres meses después} de la partida (emergencia: {y:podrá suprimirse}) · expedido {n:dentro de los diez años anteriores}"),
 ("b) Visado ✱", "{y:visado} o {y:autorización de viaje} · **salvo** {y:permiso de residencia} o {y:visado de larga duración}"),
 ("c) Motivo y medios", "{y:objeto y condiciones} de la estancia · {y:medios de subsistencia} (estancia y {y:regreso})"),
 ("d) SIS", "{o:no} estar inscrito como {o:no admisible}"),
 ("e) Sin amenaza", "{y:orden público · seguridad interior · salud pública · relaciones internacionales}"),
 ("f) Biometría", "{y:datos biométricos}: {y:expediente individual} en el SES e {y:inspecciones fronterizas}")]) + caja("6.1 bis a 6.4 · Cómo se cuenta", [
 ("SES ✱", "{v:90 días en 180}: {y:período único} para quienes {y:utilicen el SES}; {y:por separado} para el que no"),
 ("Días", "entrada = {y:primer día} · salida = último día"),
 ("No cuentan", "{y:visado nacional de larga duración} o {y:permiso de residencia}"),
 ("Medios (R)", "según {y:duración y motivo}; {y:precios medios} de {y:alojamiento y alimentación}, hospedaje económico {y:multiplicado} por los días // prueba: {y:efectivo · cheques de viaje · tarjetas} · invitación o toma a cargo")]) + caja("6.5 · {y:No obstante} (R)", [
 ("a)", "{y:permiso de residencia o visado de larga duración}: entra para {y:llegar al Estado que lo expidió}, **a no ser que** figure como no admisible"),
 ("b)", "{y:visado en la frontera}; estadísticas; si no cabe, {o:hoja suelta} y {o:modelo uniforme de impreso}"),
 ("c) ✱", "{o:motivos humanitarios, interés nacional u obligaciones internacionales}; si es {y:no admisible}, {y:informará a los demás Estados}")]) + caja("6 bis · SES (R)", [
 ("SÍ se registran", "{y:estancia de corta duración} · familiares de {o:ciudadano de la Unión} sin {y:tarjeta de residencia} · familiares de tercer país con libre circulación equivalente, sin tarjeta **ni** permiso"),
 ("Entrada denegada", "{y:también se introducen}"),
 ("{o:NO} se registran ✱", "familiares **con** tarjeta · permisos de residencia · {y:visados de larga duración} · movilidad · {o:Andorra, Mónaco, San Marino y Vaticano} · exentos o con normas especiales (jefes de Estado, tripulaciones, marinos, transfronterizos, salvamento y policía, offshore, cruceros, recreo, tráfico menor, trenes)")])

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

p = "repaso-t4-muestra-recortes.html"; h = open(p, encoding="utf-8").read()
CSS = '.es{border:2px solid #17324d;border-radius:10px;margin:10px 0;overflow:hidden;break-inside:avoid}.est{background:#17324d;color:#fff;font-weight:800;padding:7px 10px}.est mark{padding:0 3px}.f{display:flex;gap:10px;border-top:1px solid #c9d3df;padding:6px 10px;line-height:1.55}.f .e{flex:0 0 130px;font-weight:800}mark{color:#111;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}mark.y{background:#f4ef75}mark.o{background:#f5c5aa}mark.v{background:#b0e2aa}mark.n{background:#9ddbd3}mark.p{background:#daaadc}.est{-webkit-print-color-adjust:exact;print-color-adjust:exact}'
h = h.replace("</style>", CSS + "</style>", 1).replace("Muestra · Esquema clave T4 con recortes de tu temario", "Muestra · Esquema clave T4: resumen en esquemas")
def cambia(h, ident, esquema):
    ini = h.index('<h2 id="%s">' % ident); a = h.index("<img", ini); b = h.find("<h2", a); b = h.index("</body>") if b < 0 else b
    return h[:a] + esquema + h[b:]
for ident, e in (("a-5", A5), ("a-6", A6), ("a-8", A8)): h = cambia(h, ident, e)
open(p, "w", encoding="utf-8").write(h)
