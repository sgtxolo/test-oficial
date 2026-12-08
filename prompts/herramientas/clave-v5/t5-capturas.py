# T5: capturas REALES de los esquemas del resumen (líneas «!pág y0 y1» de clave-t5.txt). Ejecutar desde la raíz.
import pymupdf, os
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 5- BASE DE DATOS PARTE 1.pdf")
os.makedirs("clave-recortes/t5", exist_ok=True)
n = 0
for l in open("prompts/herramientas/clave-v5/clave-t5.txt", encoding="utf-8"):
    if not l.startswith("!"): continue
    p, a, b = l[1:].split()
    pm = T[int(p)-1].get_pixmap(dpi=150, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im.crop((0, int(float(a)*im.height), im.width, int(float(b)*im.height))).save("clave-recortes/t5/%s-%s.jpg" % (p, a[1:]), quality=85); n += 1
print("capturas", n)
