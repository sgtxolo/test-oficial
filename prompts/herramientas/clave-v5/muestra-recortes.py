# Muestra: Esquema clave T4 (arts. 5, 6 y 8) con recortes del propio temario; fuera NR y páginas tachadas.
import os, re, json
from PIL import Image
D = "expres-subrayado/img/t4/"; O = "clave-recortes/t4/"; os.makedirs(O, exist_ok=True)
ARTS = [("a-5", "Artículo 5 — Cruce de las fronteras exteriores", ["a2"], [("a-5",0,800),("a-6",2335,2425),("a-6",3800,4202)]),
 ("a-6", "Artículos 6 y 6 bis — Condiciones de entrada y SES", ["a3","a4"], [("a-6",0,915),("a-6",6765,7418),("a-6",7665,8325),("a-6",8340,8800),("a-6",8930,10115),("a-6",10215,10560)]),
 ("a-8", "Artículo 8, 8 quater y 8 quinquies — Inspecciones", ["a6","a7","a8","a10"], [("a-8",0,365),("a-8",435,1410),("a-8",1835,2705),("a-8",3195,4085),("a-8",4260,6730),("a-8",6800,7852),("a-8",8105,8482),("a-8",8560,8805),("a-8",8985,9125),("a-8",13730,14340),("a-8",14520,15705),("a-8",16270,16385),("a-8",16525,16658)])]
SEC = json.loads(re.search(r",SEC=(\{.*?\}),F=", open("repaso-t4-esquema-clave-nuevo.html", encoding="utf-8").read()).group(1))
h = ""
for p, tit, secs, trozos in ARTS:
    ids = list(dict.fromkeys(i for s in secs for i in SEC.get(s, {}).get("ids", [])))
    h += '<h2 id="%s">%s</h2><p class="b"><a href="expres-subrayado.html#t=4&p=%s&vc=a%s&muestra=1">🖍 Ir al subrayado</a> <a href="test-oficial-conocimiento.html#repasar=%s&v=1">🎯 Test (%d)</a></p>\n' % (p, tit, p, secs[0][1:], ",".join(ids), len(ids))
    for n, (src, a, b) in enumerate(trozos):
        im = Image.open(D + src + ".jpg").convert("RGB"); f = "%s-%02d.jpg" % (p, n)
        im.crop((0, a, im.width, min(b, im.height))).save(O + f, quality=85)
        h += '<img src="%s%s" alt="%s, recorte %d" width="%d" height="%d">\n' % (O, f, tit, n + 1, im.width, min(b, im.height) - a)
open("repaso-t4-muestra-recortes.html", "w", encoding="utf-8").write('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Muestra · Tema 4 con recortes</title><style>body{font:15px system-ui;max-width:900px;margin:0 auto;padding:8px;background:#fff;color:#111}h2{font-size:16px;background:#17324d;color:#fff;padding:8px 10px;border-radius:6px}img{display:block;width:100%%;height:auto;border-bottom:1px dashed #aaa}.b a{display:inline-block;border:1px solid #1d4ed8;border-radius:16px;padding:5px 12px;margin-right:6px;color:#1d4ed8;text-decoration:none;font-weight:700}@page{size:A4;margin:8mm}@media print{.b{display:none}}</style></head><body>
<h1 style="font-size:18px">Muestra · Esquema clave T4 con recortes de tu temario</h1>
%s</body></html>
''' % h)
