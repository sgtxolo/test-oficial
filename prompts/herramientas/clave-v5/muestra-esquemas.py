# Añade a la muestra los esquemas del temario subrayado y los de color del libro de Serás (recortes de página)
import pymupdf, io, sys, os
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 4 FRONTERAS DE LA UE-08-08-2026.pdf")
S = pymupdf.open(r"C:\Users\ruben\Desktop\SERAS\libro digital PDF por tema\T04 - Libro digital - Fronteras.pdf")
def corta(d, i, a, b, f):
    pm = d[i].get_pixmap(dpi=140, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im = im.crop((0, int(a * im.height), im.width, int(b * im.height))); im.save("clave-recortes/t4/" + f, quality=85)
    return '<img src="clave-recortes/t4/%s" alt="%s" width="%d" height="%d">\n' % (f, f, im.width, im.height)
# (libro, página, desde, hasta, título)
L = [("S",13,.255,.485,"Art. 2 · Fronteras interiores y exteriores"), ("S",17,.54,.765,"Art. 6 · Condiciones de entrada"), ("S",27,.075,.445,"Art. 8 · Inspección minuciosa"),
     ("T",53,.585,.86,"Art. 25 · Espacio sin controles"), ("T",56,.13,.565,"Arts. 25 y 25 bis · Restablecimiento de controles"), ("T",62,.295,.725,"Art. 28 · Emergencia de salud pública")]
p = "repaso-t4-muestra-recortes.html"; h = open(p, encoding="utf-8").read().split("<!--ESQ-->")[0].replace("</body></html>", "")
x = "<!--ESQ-->\n"
for n, (lib, i, a, b, t) in enumerate(L):
    x += "<h2>%s · %s</h2>\n" % ("Esquema Serás" if lib == "S" else "Esquema de tu temario", t) + corta(S if lib == "S" else T, i, a, b, "esq-%02d.jpg" % n)
open(p, "w", encoding="utf-8").write(h + x + "</body></html>\n")
