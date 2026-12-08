# T1, paso 4: capturas REALES de los esquemas del temario, con texto oculto para el narrador.
import pymupdf, re, os
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 1 DERECHOS HUMANOS-08-08-2026.pdf")
os.makedirs("clave-recortes/t1", exist_ok=True)
def corta(f, p, a, b):
    pm = T[p-1].get_pixmap(dpi=150, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im.crop((0, int(a*im.height), im.width, int(b*im.height))).save("clave-recortes/t1/"+f, quality=85); return f
CAP = {
 13: ([("art19.jpg",17,.485,.67)], ["Antes de la confirmación de los cargos, la impugnación se asigna a la Sala de Cuestiones Preliminares.", "Después de confirmados los cargos, a la Sala de Primera Instancia.", "Las decisiones podrán ser recurridas ante la Sala de Apelaciones."]),
 62: ([("carta1.jpg",51,.07,.90),("carta2.jpg",52,.08,.78)], ["Carta de 7 de diciembre de 2000. Adoptada el 12 de diciembre de 2007 en Estrasburgo. Publicada en el DOCE de 14 de diciembre de 2007.", "Título primero, Dignidad, artículos 1 a 5. Segundo, Libertades, 6 a 19. Tercero, Igualdad, 20 a 26.", "Cuarto, Solidaridad, 27 a 38. Quinto, Ciudadanía, 39 a 46. Sexto, Justicia, 47 a 50. Séptimo, Disposiciones generales, 51 a 54."]),
 112: ([("repres.jpg",71,.54,.90)], ["Representantes en la Asamblea Consultiva. España 12. Francia, Italia, Alemania y Reino Unido 18. Turquía 12."]),
 133: ([("tedh.jpg",84,.09,.39)], ["Elección por la Asamblea Parlamentaria, mayoría absoluta, de una lista de tres candidatos.", "Número de jueces igual al de las Altas Partes. Nueve años, no reelegibles. Relevo por decisión de los demás jueces, mayoría de dos tercios."]),
 143: ([("demandas.jpg",88,.09,.52)], ["Agotar las vías internas y plazo de cuatro meses.", "No admite la demanda anónima ni la esencialmente igual a otra ya examinada.", "Inadmisible si es incompatible con el Convenio, mal fundada o abusiva, o sin perjuicio importante.", "Puede rechazar en cualquier fase."]),
}
p = "repaso-t1-prueba-esquemas.html"; h = open(p, encoding="utf-8").read()
partes = re.split(r'(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")', h); n = 0
for i, t in enumerate(partes):
    m = re.search(r'data-k="a(\d+)"', t[:t.find("</h3>")]) if t.startswith("<h3") else None
    if not m or int(m.group(1)) not in CAP: continue
    fs, voz = CAP[int(m.group(1))]; fin = t.index("</h3>")+5
    img = "".join('<img class="cap" src="clave-recortes/t1/%s" alt="Esquema de tu temario">\n' % corta(*f) for f in fs)
    partes[i] = t[:fin] + '\n<div class="solovoz"><ul>' + "".join("<li>%s</li>" % v for v in voz) + "</ul></div>\n" + img + t[fin:]; n += 1
h = "".join(partes)
CSS = "<style>.cap{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}.solovoz{height:0;overflow:hidden}img.cap.leyendo-cap{outline:5px solid #f59e0b;outline-offset:2px}@media print{.solovoz{display:none}}</style></head>"
h = h.replace("</head>", CSS, 1)
v = open("prompts/herramientas/clave-v5/voz-esquemas.js", encoding="utf-8").read()
js = re.search(r"const js = '(<script id=\"vozesq\">.*?</script>)';", v).group(1).replace("previousElementSibling", "nextElementSibling")
i = h.rfind("</body>"); h = h[:i] + js + h[i:]
open(p, "w", encoding="utf-8").write(h); print("apartados con captura", n)
