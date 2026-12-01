# Rellena los huecos del PDF escaneado del T24 con el «Extracto oficial» (permiso del usuario, 1/12/2026):
# genera fuente-e.txt (texto) y los recortes de ese PDF para el subrayado (sin colores: no es su temario).
# Uso (desde la raíz): /c/Users/ruben/bin/py -I prompts/herramientas/tema24/extracto-t24.py
import os, re, json, pymupdf
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
PDF = r'C:\Users\ruben\Desktop\OFICIAL 2026-27\ACTUALIZACIONES\TEMARIO COMPLETO PDF 2026\TEMA 24 - Estructuras Organicas Basicas (Extracto oficial).pdf'
OUT = os.path.join(RAIZ, 'expres-subrayado', 'img', 't24')
d = pymupdf.open(PDF)
L = []   # (pagina, y0, y1, x0, texto)
for pn, p in enumerate(d):
    H = p.rect.height
    for b in p.get_text('dict')['blocks']:
        if b.get('type') != 0: continue
        for l in b['lines']:
            t = ''.join(s['text'] for s in l['spans']).strip()
            x0, y0, x1, y1 = l['bbox']
            if not t or y0 > H - 45 or y1 < 40: continue                     # cabecera y pie
            L.append((pn, y0, y1, x0, t))
L.sort(key=lambda z: (z[0], round(z[1]), z[3]))
# unir trozos de una misma línea
U = []
for z in L:
    if U and U[-1][0] == z[0] and abs(U[-1][1] - z[1]) < 3: a = U[-1]; U[-1] = (a[0], a[1], max(a[2], z[2]), a[3], a[4] + ' ' + z[4])
    else: U.append(z)

def busca(patron, desde=0):
    for i in range(desde, len(U)):
        if re.match(patron, U[i][4]): return i
    raise SystemExit('no encuentro ' + patron)

rd207 = busca(r'REAL DECRETO 207/2024')
og25 = busca(r'ORDEN GENERAL NÚMERO 25/2023')
rd1009 = busca(r'REAL DECRETO 1009/2023')
a = lambda n, desde=rd207: busca(r'Artículo %s\. ' % n, desde)
EXTRA = ' (del Extracto oficial)'
# (sección, título, ficha tras la que va, id de pieza, inicio, fin, texto inicial que se descarta)
art2 = a(2); d2 = busca(r'd\) La dirección y coordinación de la cooperación', art2)
art4 = a(4); a8 = a(8)
tres8 = busca(r'3\. Corresponde', a8)
o8 = busca(r'Artículo 8\. Concepto', og25); o9 = busca(r'Artículo 9\. Comandante', og25); cap4 = busca(r'CAPÍTULO IV', o9)
dt4 = busca(r'Disposición transitoria cuarta', rd1009)
dd = busca(r'Disposición derogatoria única', dt4)
firma = busca(r'(Dado en|FELIPE)', dd)
FICHAS = [
 ('rd207', 'Artículo 2.1, letras d) y siguientes, y resto del artículo 2 · RD 207/2024' + EXTRA, 'Artículo 2. Secretaría', 'x-2', d2, a(3)),
 ('rd207', 'Artículo 3. Dirección General de la Policía · RD 207/2024' + EXTRA, 'x-2', 'x-3', a(3) , art4),
 ('rd207', 'Artículo 4, apartados 1 a 7. Dirección General de la Guardia Civil · RD 207/2024' + EXTRA, 'x-3', 'x-4', art4, busca(r'8\. El Mando de Fronteras', art4)),
 ('rd207', 'Artículo 5. Dirección General de Relaciones Internacionales y Extranjería · RD 207/2024' + EXTRA, 'Artículo 4.10', 'x-5', a(5), a(6)),
 ('rd207', 'Artículo 6. Dirección General de Coordinación y Estudios · RD 207/2024' + EXTRA, 'x-5', 'x-6', a(6), a(7)),
 ('rd207', 'Artículo 7. Secretaría General de Instituciones Penitenciarias · RD 207/2024' + EXTRA, 'x-6', 'x-7', a(7), a8),
 ('rd207', 'Artículo 8, apartados 1 y 2. Dirección General de Ejecución Penal y Reinserción Social · RD 207/2024' + EXTRA, 'x-7', 'x-8', a8, tres8),
 ('rd207', 'Artículo 11. Dirección General de Política Interior · RD 207/2024' + EXTRA, 'Artículo 10. Secretaría', 'x-11', a(11), a(12)),
 ('rd207', 'Artículo 12. Dirección General de Tráfico · RD 207/2024' + EXTRA, 'x-11', 'x-12', a(12), busca(r'Artículo 13\. ', a(12))),
 ('og25', 'Artículo 8. Concepto de Puesto territorial · OG 25/2023' + EXTRA, 'Artículo 7. Plana Mayor', 'y-8', o8, o9),
 ('og25', 'Artículo 9. Comandante de Puesto · OG 25/2023' + EXTRA, 'y-8', 'y-9', o9, cap4),
 ('rd1009', 'Disposiciones transitorias cuarta y quinta · RD 1009/2023' + EXTRA, 'Disposiciones transitorias primera', 'z-dt', dt4, dd),
 ('rd1009', 'Disposición derogatoria y disposiciones finales · RD 1009/2023' + EXTRA, 'z-dt', 'z-df', dd, firma),
]
NUEVO = re.compile(r'^(\d{1,2}\.(º)?\s|[a-zñ]\)\s|Disposición |Artículo |CAPÍTULO|El Puesto territorial)')
lineas_txt, piezas, sec = [], [], None
for s, titulo, tras, pid, i, j in FICHAS:
    seg = U[i:j]
    # párrafos: marcador de apartado/letra, sangría de primera línea o punto final en la línea anterior
    base = min(z[3] for z in seg)
    ps, prev = [], None
    for z in seg:
        t = z[4]
        if re.match(r'^(Artículo \d|CAPÍTULO|El Puesto territorial$|El Puesto territorial\b)', t) and not ps: prev = t; continue
        if re.match(r'^(CAPÍTULO|El Puesto territorial$)', t): continue
        corta = not ps or NUEVO.match(t) or (z[3] > base + 12 and re.search(r'[.:;]$', ps[-1]))
        if corta: ps.append(t)
        else: ps[-1] = (ps[-1][:-1] + t) if re.search(r'[a-záéíóúñ]-$', ps[-1]) else ps[-1] + ' ' + t
    if s != sec: lineas_txt.append('## ' + s); sec = s
    lineas_txt.append('F %s ||| %s ||| %s' % (titulo, tras, pid))
    lineas_txt += [re.sub(r'\s+', ' ', p) for p in ps]
    # recorte
    trozos = []
    for pn in sorted({z[0] for z in seg}):
        zs = [z for z in seg if z[0] == pn]; pg = d[pn]
        pm = pg.get_pixmap(dpi=130, clip=pymupdf.Rect(0, min(z[1] for z in zs) - 4, pg.rect.width, max(z[2] for z in zs) + 4))
        trozos.append(Image.frombytes('RGB', (pm.w, pm.h), pm.samples))
    W = max(t.width for t in trozos); H = sum(t.height for t in trozos)
    c = Image.new('RGB', (W, H), 'white'); y = 0
    for t in trozos: c.paste(t, (0, y)); y += t.height
    c.save(os.path.join(OUT, pid + '.jpg'), quality=80, optimize=True)
    piezas.append({'id': pid, 'nombre': titulo, 'img': pid + '.jpg', 'wh': [W, H]})
    print(pid, len(ps), 'párrafos · págs', sorted({z[0] + 1 for z in seg}))
open(os.path.join(AQUI, 'fuente-e.txt'), 'w', encoding='utf-8').write('\n'.join(lineas_txt) + '\n')
json.dump(piezas, open(os.path.join(AQUI, 'piezas-extracto.json'), 'w', encoding='utf-8'), ensure_ascii=False)
