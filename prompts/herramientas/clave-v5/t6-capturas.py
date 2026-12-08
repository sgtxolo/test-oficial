# T6, paso 4: capturas REALES de los esquemas del temario, con texto oculto para el narrador.
import pymupdf, re, os
from PIL import Image
T = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 6 EXTRANJERIA -08-08-2026.pdf")
os.makedirs("clave-recortes/t6", exist_ok=True)
def corta(f, p, a, b):
    pm = T[p-1].get_pixmap(dpi=150, alpha=False); im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    im.crop((0, int(a*im.height), im.width, int(b*im.height))).save("clave-recortes/t6/"+f, quality=85); return f
CAP = {
 73: ([("visados.jpg",17,.11,.70)], ["Tabla de visados: tránsito, estancia hasta tres meses por semestre, residencia sin trabajar, residencia y trabajo hasta tres meses, temporada hasta nueve meses en doce, estudios e investigación."]),
 27: ([("situaciones.jpg",23,.12,.27)], ["Estancia: no superior a 90 días. Residencia temporal: superior a 90 días e inferior a cinco años. Larga duración: residir y trabajar indefinidamente."]),
 35: ([("autoriz.jpg",33,.56,.67)], ["Residencia: corresponde al Estado.", "Autorización inicial de trabajo: Comunidades Autónomas, en coordinación con el Estado."]),
 52: ([("competencia.jpg",46,.52,.85)], ["Quién instruye y quién sanciona las infracciones leves, graves y muy graves."]),
 53: ([("prescrip1.jpg",47,.75,.90),("prescrip2.jpg",48,.12,.29)], ["Infracciones: muy graves tres años, graves dos años, leves seis meses.", "Sanciones: muy graves cinco años, graves dos años, leves un año."]),
 54: ([("expulsion.jpg",55,.12,.65)], ["Tabla de infracciones: procedimiento, multa, expulsión e internamiento."]),
 59: ([("juez.jpg",56,.41,.64)], ["Autorizar el internamiento: juez de instrucción del lugar de la detención.", "Controlar la estancia: juez de instrucción del lugar del centro."]),
 63: ([("preferente.jpg",60,.12,.535)], ["Procedimiento preferente: alegaciones en 48 horas, prueba en máximo tres días, audiencia en 48 horas y propuesta de resolución."]),
 85: ([("voluntario.jpg",61,.11,.42)], ["Plazo de cumplimiento voluntario entre siete y treinta días desde la notificación, prorrogable."]),
 119: ([("asilo.jpg",92,.37,.81)], ["Admisión a trámite: urgencia tres meses, ordinario seis meses. Instruye la Oficina de Asilo y Refugio; propone la Comisión Interministerial."]),
}
p = "repaso-t6-prueba-esquemas.html"; h = open(p, encoding="utf-8").read()
partes = re.split(r'(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")', h); n = 0
for i, t in enumerate(partes):
    if not t.startswith("<h3"): continue
    cb = t[:t.find("</h3>")]; m = re.search(r'data-k="a(\d+)"', cb)
    k = int(m.group(1)) if m else (63 if "Artículo 63 —" in cb else None)
    if k not in CAP: continue
    fs, voz = CAP[k]; fin = t.index("</h3>")+5
    img = "".join('<img class="cap" src="clave-recortes/t6/%s" alt="Esquema de tu temario">\n' % corta(*f) for f in fs)
    partes[i] = t[:fin] + '\n<div class="solovoz"><ul>' + "".join("<li>%s</li>" % v for v in voz) + "</ul></div>\n" + img + t[fin:]; n += 1
h = "".join(partes)
CSS = "<style>.cap{display:block;width:100%;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}.solovoz{height:0;overflow:hidden}img.cap.leyendo-cap{outline:5px solid #f59e0b;outline-offset:2px}@media print{.solovoz{display:none}}</style></head>"
h = h.replace("</head>", CSS, 1)
v = open("prompts/herramientas/clave-v5/voz-esquemas.js", encoding="utf-8").read()
js = re.search(r"const js = '(<script id=\"vozesq\">.*?</script>)';", v).group(1).replace("previousElementSibling", "nextElementSibling")
i = h.rfind("</body>"); h = h[:i] + js + h[i:]
open(p, "w", encoding="utf-8").write(h); print("apartados con captura", n)
