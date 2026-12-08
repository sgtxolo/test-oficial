# Muestra T4: esquemas PROPIOS (redactados desde el Reglamento, diseño propio) + esquemas del temario subrayado.
# Ejecutar después de muestra-recortes.py. No usa material de ninguna academia salvo el temario del usuario ya publicado.
import pymupdf, re
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 4 FRONTERAS DE LA UE-08-08-2026.pdf")
def caja(tit, cuerpo): return '<div class="es"><div class="est">🧩 %s</div>%s</div>\n' % (tit, cuerpo)
def fila(et, txt): return '<div class="f"><div class="e">%s</div><div>%s</div></div>' % (et, txt)
A2 = caja("Art. 2 · ¿Frontera interior o exterior?",
  '<div class="dos"><div><h4 class="v">INTERIOR</h4>🚧 <b>Tierra</b>: comunes entre Estados miembros (también ríos y lagos)<br>✈️ <b>Aire</b>: aeropuertos, en vuelos interiores<br>⛴️ <b>Agua</b>: puertos, en transbordadores regulares interiores</div>'
  '<div><h4 class="o">EXTERIOR</h4>🚧 <b>Tierra, río, lago y mar</b><br>✈️ <b>Aeropuertos</b><br>⛴️ <b>Puertos</b> marítimos, fluviales y lacustres<br>👉 <mark class="y">siempre que no sean interiores</mark></div></div>')
A6 = caja("Art. 6.1 · Entrar para una estancia corta: máximo <mark class=\"n\">90 días en cada 180</mark>",
  fila("📘 Pasaporte", 'válido <mark class="n">3 meses</mark> más allá de la salida · expedido en los últimos <mark class="n">10 años</mark>') +
  fila("🎫 Permiso para venir", 'visado o autorización de viaje · <mark class="y">salvo</mark> permiso de residencia o visado de larga duración') +
  fila("💶 Motivo y dinero", 'justificar a qué viene · medios para la estancia <b>y el regreso</b>') +
  fila("⛔ SIS", '<b>no</b> estar inscrito como no admisible') +
  fila("🛡️ Sin amenaza", 'orden público · seguridad interior · salud pública · relaciones internacionales') +
  fila("🖐️ Biometría", 'para el expediente del SES y las inspecciones'))
A8 = caja("Art. 8.3 a) · Inspección minuciosa a la ENTRADA (terceros países)",
  fila("① Documento", 'válido y no caducado, con visado, autorización de viaje o residencia si se exigen') +
  fila("② Identidad", 'registrados en el SES: se comprueba la identidad') +
  fila("③ Tiempo", '<b>no</b> haber superado la <mark class="n">estancia máxima</mark> · visado de 1 o 2 entradas: <b>número de entradas</b>') +
  fila("④ Viaje", 'de dónde viene, a dónde va y para qué, con justificantes') +
  fila("⑤ Dinero", 'suficiente para estancia y regreso (o tránsito), o posibilidad de obtenerlo legalmente') +
  fila("⑥ Amenaza", 'persona, <b>vehículo y objetos</b>: orden público, seguridad interior, salud pública, relaciones internacionales'))
CSS = '<style>.es{border:2px solid #17324d;border-radius:10px;margin:10px 0;overflow:hidden}.est{background:#17324d;color:#fff;font-weight:800;padding:8px 10px}.f{display:flex;gap:10px;border-top:1px solid #c9d3df;padding:7px 10px}.f .e{flex:0 0 130px;font-weight:800}.dos{display:flex;gap:8px;padding:8px;flex-wrap:wrap}.dos>div{flex:1 1 240px;border:1px solid #c9d3df;border-radius:8px;padding:8px;line-height:1.7}h4{margin:0 0 4px;padding:3px 8px;border-radius:5px;text-align:center}.v{background:#b0e2aa}.o{background:#f5c5aa}mark.y{background:#f4ef75}mark.n{background:#9ddbd3}.es,mark,h4,.est{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>'
p = "repaso-t4-muestra-recortes.html"; h = open(p, encoding="utf-8").read().replace("</head>", CSS + "</head>")
for ancla, bloque in (('<h2 id="a-5">', A2), ('<h2 id="a-8">', A6)):
    h = h.replace(ancla, bloque + ancla, 1)
x = A8
L = [(53,.585,.86,"Art. 25 · Espacio sin controles"), (56,.13,.565,"Arts. 25 y 25 bis · Restablecimiento de controles"), (62,.295,.725,"Art. 28 · Emergencia de salud pública")]
for n, (i, a, b, t) in enumerate(L):
    pm = T[i].get_pixmap(dpi=140, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im = im.crop((0, int(a * im.height), im.width, int(b * im.height))); f = "clave-recortes/t4/temario-%d.jpg" % n; im.save(f, quality=85)
    x += '<h2>Esquema de tu temario · %s</h2>\n<img src="%s" alt="%s" width="%d" height="%d">\n' % (t, f, t, im.width, im.height)
open(p, "w", encoding="utf-8").write(h.replace("</body></html>", x + "</body></html>"))
