# Sustituye las 31 piezas del subrayado de la Instrucción de detención (texto 1/2024) por recortes de las páginas
# escaneadas y subrayadas del temario con la 10/2025 (PDF págs. 244-306). Conserva los ids (…instruccion120).
# Uso (desde la carpeta del proyecto): py -I prompts/herramientas/tema21/recortes-instr-10-2025.py
import json, re
import pymupdf
from PIL import Image
PDF = r'C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 21 DERECHO PRECESAL NORMAS COMPLEMENTARIAS-2026-08-08.pdf'
D = 'expres-subrayado/img/t21'
FIN = None   # hasta el final de la caja de texto de la página
# id (sin el prefijo x- ni el sufijo): (página, y) de inicio y de fin, páginas como las numera el visor; y en puntos
R = {
 'preambulo': ((245, 150), (246, 280)), 'instrucciones': ((246, 280), (247, 560)),
 'anexopunto1': ((248, 105), (248, 259)), 'anexopunto2': ((248, 257), (249, 256)), 'anexopunto3': ((249, 258), (250, 690)),
 'anexopunto4': ((250, 690), (251, 534)), 'anexopunto5': ((251, 534), (252, 316)), 'anexopunto6': ((252, 316), (257, 440)),
 'anexopunto7': ((257, 440), (259, 434)), 'anexopunto8': ((259, 434), (265, 700)), 'anexopunto9': ((265, 700), (267, 670)),
 'anexopunto101': ((267, 670), (270, 114)), 'anexopunto102': ((270, 114), (283, 592)), 'anexopunto103': ((283, 592), (283, 719)),
 'anexopunto104': ((283, 719), (284, 367)), 'anexopunto105': ((284, 367), (285, 229)), 'anexopunto106': ((285, 229), (285, 622)),
 'anexopunto107': ((285, 622), (286, 384)), 'anexopunto108': ((286, 384), (288, 268)), 'anexopunto11': ((288, 268), (289, 455)),
 'anexopunto12': ((289, 455), (290, 201)), 'anexopunto13': ((290, 201), (291, 250)), 'anexopunto14': ((291, 250), (291, 509)),
 'anexopunto15': ((291, 509), (291, FIN)),
 'apendicei1': ((293, 150), (294, FIN)), 'apendicei2': ((295, 150), (295, FIN)), 'apendicei3': ((296, 117), (296, FIN)),
 'apendicei4': ((297, 148), (297, FIN)), 'apendicei': ((292, 100), (292, FIN)), 'apendiceiii': ((301, 148), (303, 330)),
 'apendiceiv': ((304, 114), (306, FIN)),
}
d = pymupdf.open(PDF)
d[289].set_rotation(0)   # la página 290 está escaneada tumbada
def caja(n):
    """zona útil: arriba, bajo la cabecera; abajo, la última fila con tinta por encima del pie de página"""
    top = 96 if n % 2 == 0 else 132
    if n == 290: return 100, 776
    pm = d[n - 1].get_pixmap(dpi=72, colorspace=pymupdf.csGRAY)
    im = Image.frombytes('L', (pm.w, pm.h), pm.samples)
    limite = 780 if n % 2 == 0 else 815
    for y in range(limite, top, -1):
        if sum(1 for x in range(75, 515) if im.getpixel((x, y)) < 185) > 3: return top, y + 6
    return top, limite
ids = {}
for f in ('expres-subrayado/datos-t21.js',):
    s = open(f, encoding='utf-8').read()
    for m in re.finditer(r'"id":"(x-([a-z0-9]+)instruccion120)"', s): ids[m.group(2)] = m.group(1)
faltan = set(ids) - set(R)
extra = set(R) - set(ids)
assert not faltan and not extra, (faltan, extra)
wh = {}
for k, ((p0, y0), (p1, y1)) in R.items():
    ims = []
    for n in range(p0, p1 + 1):
        top, bot = caja(n)
        a = y0 if n == p0 else top
        z = y1 if (n == p1 and y1) else bot
        if z - a < 8: continue
        r = d[n - 1].rect
        pm = d[n - 1].get_pixmap(dpi=130, clip=pymupdf.Rect(r.x0, a, r.x0 + 595, z))
        ims.append(Image.frombytes('RGB', (pm.w, pm.h), pm.samples))
    W = max(i.width for i in ims); o = Image.new('RGB', (W, sum(i.height for i in ims)), 'white'); y = 0
    for i in ims: o.paste(i, (0, y)); y += i.height
    o.save(f'{D}/{ids[k]}.jpg', quality=72, optimize=True); wh[ids[k]] = list(o.size); print(k, o.size)
# nombres y tamaños
f = 'expres-subrayado/datos-t21.js'; s = open(f, encoding='utf-8', newline='').read()
for i, t in wh.items():
    m = re.search(r'\{"id":"' + i + r'","nombre":"([^"]*)","img":"[^"]*","wh":\[\d+,\d+\]', s)
    nuevo = m.group(0).replace('Instrucción 1/2024', 'Instrucción 10/2025')
    nuevo = re.sub(r'"wh":\[\d+,\d+\]', '"wh":[%d,%d]' % tuple(wh[i]), nuevo)
    s = s[:m.start()] + nuevo + s[m.end():]
s = s.replace('Instrucción 1/2024', 'Instrucción 10/2025')
open(f, 'w', encoding='utf-8', newline='').write(s)
f = D + '/indice.json'; J = json.load(open(f, encoding='utf-8'))
for e in J:
    if e['id'] in wh: e['wh'] = wh[e['id']]; e['nombre'] = e['nombre'].replace('Instrucción 1/2024', 'Instrucción 10/2025')
json.dump(J, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
