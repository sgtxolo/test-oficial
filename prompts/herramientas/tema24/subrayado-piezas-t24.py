# Tema 24 · Exprés subrayado: recorta del PDF escaneado una pieza por ficha del esquema y genera datos-t24.js + mapa-t24.js.
# El tema no tiene Exprés: las piezas van enteras. Uso (desde la raíz):
#   /c/Users/ruben/bin/py -I prompts/herramientas/tema24/subrayado-piezas-t24.py <ocr.json> <fichas.json>
# ocr.json = salida de ocr-windows.ps1 sobre las páginas a 220 ppp; fichas.json = [{k,cab,ps}] del esquema.
import sys, json, re, os, unicodedata, pymupdf
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PDF = r'C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 24 ESTRUCTURA ORGANICA BASICA-2026-08-08.pdf'
OUT = os.path.join(RAIZ, 'expres-subrayado', 'img', 't24')
os.makedirs(OUT, exist_ok=True)
o = json.load(open(sys.argv[1], encoding='utf-8-sig'))
FI = json.load(open(sys.argv[2], encoding='utf-8'))
ALTO = 2572.0
d = pymupdf.open(PDF)

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))

def lineas(p):
    W = o.get('%03d' % (p - 1)) or []
    if isinstance(W, dict): W = [W]
    L, prev = [], None
    for w in W:
        if prev is None or w['x'] < prev['x'] or abs((w['y'] + w['h'] / 2) - (prev['y'] + prev['h'] / 2)) > max(w['h'], prev['h']) * .8:
            L.append([w['y'] / ALTO, ''])
        L[-1][1] += norm(w['t']); prev = w
    return sorted(L)

# Rangos de cada norma: páginas (1-based) en orden de lectura; las tachadas o sustituidas (30, 51, 76, 83 art. 9, 101…) no entran
NORMAS = {
    'a': ('Real Decreto 367/1997', [5, 6, 7, 8, 9]),
    'b': ('OG 23/1998', [11, 12, 13, 14]),
    'c': ('OG 19/2000', [15, 17, 18, 19, 20, 21, 22, 23, 24, 25]),
    'd': ('OG 25/2023', [27, 28, 29, 31, 32, 33]),
    'e': ('Real Decreto 207/2024', [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 52, 53, 55, 56, 57]),
    'q': ('Cuadros RD 207/2024', [59, 60, 61, 62, 63, 64]),
    'p': ('Preámbulo RD 1009/2023', [69, 70, 71, 72]),
}
TOP, BOT = .066, .915

def busca(pags, patron, desde=(0, 0.0), pref=True):
    for i, p in enumerate(pags):
        if i < desde[0]: continue
        for y, t in lineas(p):
            if i == desde[0] and y <= desde[1]: continue
            if y < .05 or y > .93: continue
            if (t.startswith(patron) if pref else patron in t): return (i, y)
    return None

# marcador de comienzo de cada ficha: índice de ficha -> (patrón normalizado, ¿al principio de línea?) o (página, fracción)
M = {
 # RD 367
 0: (5, .06), 1: 'articulo1', 2: 'articulo2', 3: 'articulo3', 4: 'articulo4', 5: 'articulo5', 6: 'articulo6', 7: 'disposiciontransitoriaprimera', 8: 'disposicionderogatoria', 9: 'disposicionfinalprimera',
 # OG 23
 10: (11, .06), 11: '22primero', 12: '231', 13: '232plana', 14: '2321', 15: '2322', 16: '233', 17: '234', 18: '235', 19: '236', 20: '237', 21: '24tercero', 22: (13, .655), 23: '26quinto', 24: '27sexto',
 # OG 19
 25: (15, .06), 26: '32primero', 27: '33segundo', 28: '34tercero', 29: '342', 30: '35cuarto', 31: '361', 32: '362', 33: '363', 34: '364', 35: '37sexto', 36: '38septimo', 37: '39octavo', 38: '310noveno', 39: '311disp', 40: '3112disp', 41: '3113disp',
 # OG 25
 42: (27, .06), 43: 'articulo1ob', 44: 'articulo2amb', 45: 'articulo3amb', 46: 'articulo4con', 47: 'articulo5org', 48: 'articulo6', 49: (29, .80), 50: (31, TOP), 51: 'articulo10', 52: 'articulo11', 53: 'articulo12', 54: 'articulo13', 55: 'articulo14', 56: 'disposiciontransitoriaprimera', 57: 'disposicionderogatoria', 58: 'disposicionfinalprimera',
 # RD 207 (artículos)
 59: (36, .06), 60: 'articulo1', 61: 'articulo2', 62: (39, TOP), 63: (39, .43), 64: (39, .665), 65: (40, .36), 66: (41, TOP), 67: (41, .345), 68: 'articulo8bis', 69: 'articulo8ter', 70: 'articulo9', 71: (45, .245), 72: (46, .54), 73: 'articulo10', 74: 'articulo13', 75: 'articulo14', 76: 'articulo15', 77: 'disposicionadicionalprimera', 78: 'disposiciontransitoriaprimera', 79: '33disposiciones',
}
# cuadros y preámbulo del 1009: página entera
PAGS_ENTERAS = {80: [59], 81: [60], 82: [61], 83: [62], 84: [63], 85: [64], 86: [69], 87: [70, 71], 88: [71, 72]}
# articulado RD 1009: segmentos a mano (las páginas Prefortia sustituyen a las antiguas)
MANUAL = {
 89: [(73, .515, BOT), (74, TOP, .538)], 90: [(74, .538, BOT), (75, TOP, .268)], 91: [(75, .268, BOT)],
 92: [(77, .095, .568)], 93: [(77, .568, BOT), (79, TOP, .495)], 94: [(81, .33, .93)], 95: [(82, .072, .397)],
 96: [(85, .10, .381)], 97: [(85, .381, .655)], 98: [(85, .655, .92), (87, TOP, .555)], 99: [(87, .555, .93)],
 100: [(84, .59, BOT), (89, TOP, .364), (91, TOP, .205)], 101: [(91, .566, .752)], 102: [(91, .752, .93), (93, TOP, .227)],
 103: [(93, .227, .56)], 104: [(93, .56, .92)], 105: [(95, .072, .503)], 106: [(95, .503, .915)],
 107: [(96, .078, .39)], 108: [(96, .39, .93)], 109: [(97, .068, .556)], 110: [(97, .556, .75)], 111: [(97, .75, .915), (98, TOP, .62)],
 112: [(99, .09, .92)], 113: [(103, .09, .93), (105, .09, .24)], 114: [(105, .24, .93)], 115: [(73, .08, .515)],
}
# piezas de final de norma: sin el recuadro vacío de «Anotaciones del alumno»
CORTA = {24: .085, 41: .075}

def letra(k):
    return 'a' if k <= 9 else 'b' if k <= 24 else 'c' if k <= 41 else 'd' if k <= 58 else 'e' if k <= 79 else 'q' if k <= 85 else 'p' if k <= 88 else 'f'

pos, avisos = {}, []
for L, (nom, pags) in NORMAS.items():
    ult = (0, 0.0)
    for k in sorted(M):
        if letra(k) != L: continue
        m = M[k]
        if isinstance(m, tuple): r = (pags.index(m[0]), m[1])
        else:
            r = busca(pags, m, ult) or busca(pags, m, ult, False)
            if r is None: avisos.append((k, m)); continue
        pos[k] = r; ult = (r[0], r[1])

segs = {}
for L, (nom, pags) in NORMAS.items():
    ks = [k for k in sorted(pos) if letra(k) == L]
    for n, k in enumerate(ks):
        i0, y0 = pos[k]
        i1, y1 = pos[ks[n + 1]] if n + 1 < len(ks) else (len(pags) - 1, BOT)
        res = []
        for i in range(i0, i1 + 1):
            a = max(y0 - .013, TOP - .015) if i == i0 else TOP
            b = (y1 - .013) if i == i1 else BOT
            if i == i1 and i != i0 and b - a < .02: continue
            if b - a < .012: continue
            res.append((pags[i], round(a, 4), round(b, 4)))
        segs[k] = res
for k, P in PAGS_ENTERAS.items(): segs[k] = [(p, .05, .93) for p in P]
segs.update(MANUAL)
for k, alto in CORTA.items(): p0, a, b = segs[k][0]; segs[k] = [(p0, a, min(b, a + alto))]

DPI = 130
def recorte(p, a, b):
    pg = d[p - 1]; r = pg.rect
    pm = pg.get_pixmap(dpi=DPI, clip=pymupdf.Rect(r.x0, r.height * a, r.x1, r.height * b))
    return Image.frombytes('RGB', (pm.w, pm.h), pm.samples)
piezas = []
for k, f in enumerate(FI):
    if not segs.get(k): avisos.append((k, 'sin segmentos')); continue
    ims = [recorte(*s) for s in segs[k]]
    W = max(i.width for i in ims); H = sum(i.height for i in ims)
    c = Image.new('RGB', (W, H), 'white'); y = 0
    for i in ims: c.paste(i, (0, y)); y += i.height
    pid = '%s-%d' % (letra(k), k)
    c.save(os.path.join(OUT, pid + '.jpg'), quality=78, optimize=True)
    piezas.append({'k': k, 'id': pid, 'nombre': f['cab'], 'img': pid + '.jpg', 'wh': [W, H], 'segs': segs[k]})
json.dump(piezas, open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])), 'piezas24.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(piezas), 'piezas; avisos:', avisos)
