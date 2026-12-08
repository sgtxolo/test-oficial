# Tras prueba.js: los esquemas del temario se ven como CAPTURA real de la pagina (el texto queda oculto solo para el narrador)
# y los propios se dibujan como esquema de cajas.
import pymupdf, re
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 4 FRONTERAS DE LA UE-08-08-2026.pdf")
def corta(f, i, a, b):
    pm = T[i].get_pixmap(dpi=150, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im.crop((0, int(a * im.height), im.width, int(b * im.height))).save("clave-recortes/t4/" + f, quality=85)
    return f
CAP = {23: ["temario-0.jpg", "temario-1.jpg"], 24: ["temario-2.jpg"],
       49: [corta("eurosur-%d.jpg" % n, i, .055, b) for n, (i, b) in enumerate([(96, .93), (97, .93), (98, .93), (99, .55)])],
       63: [corta("cuerpo.jpg", 167, .29, .69)], 64: [corta("contrib.jpg", 172, .055, .52)], 65: [corta("financia.jpg", 177, .27, .64)], 68: [corta("investiga.jpg", 185, .055, .60)]}
p = "repaso-t4-prueba-esquemas.html"; h = open(p, encoding="utf-8").read()
def imgs(k): return "".join('<img class="cap" src="clave-recortes/t4/%s" alt="Esquema de tu temario">\n' % f for f in CAP[k])
partes = re.split(r'(?=<h3>|<h2[ >]|<div class="qa" id="pyr")', h)
for n, t in enumerate(partes):
    m = re.search(r'id="a(\d+)"', t) if t.startswith("<h3") else None
    if not m or int(m.group(1)) not in CAP: continue
    k = int(m.group(1)); fin = t.index("</h3>") + 5; cab, c = t[:fin], t[fin:]
    # tablas o listas del temario en texto: ocultas (las lee el narrador)
    c = re.sub(r'(<table class="esq">\s*<tr><th>🧩 Tu temario.*?</table>|<ul><li><strong>🧩 Tu temario.*?</ul>)', r'<div class="solovoz">\1</div>', c, flags=re.S)
    partes[n] = cab + "\n" + imgs(k) + c
h = "".join(partes)
CSS = """<style>.cap{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}.solovoz{height:0;overflow:hidden}
table.esq{border:0!important;border-collapse:separate!important;border-spacing:14px 8px!important;width:100%;margin:8px -14px!important}
table.esq th{background:#17324d!important;color:#fff!important;border:0!important;border-radius:10px;text-align:center!important;padding:8px!important}
table.esq td{border:2px solid #b9c8da!important;border-radius:12px;padding:8px 12px!important;position:relative;background:#fff!important;vertical-align:middle}
table.esq td:first-child{background:#e4f4ea!important;border-color:#2e7d57!important;text-align:center;width:22%}
table.esq td:nth-child(2)::before{content:"▶";position:absolute;left:-14px;top:50%;transform:translateY(-50%);color:#2e7d57;font-size:11px}
table.esq td,table.esq th{-webkit-print-color-adjust:exact;print-color-adjust:exact}@media print{.solovoz{display:none}}</style></head>"""
open(p, "w", encoding="utf-8").write(h.replace("</head>", CSS, 1))
print("capturas", sum(map(len, CAP.values())), "ocultos", h.count('class="solovoz"'))
