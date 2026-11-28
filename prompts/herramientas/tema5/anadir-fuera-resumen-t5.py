# Añade al Exprés subrayado del T5 las páginas del PDF del temario donde están las preguntas que no caen en el resumen.
# Lee prompts/temario-limpio/tema5/fuera-resumen-paginas.json ({id: {p: página 1-based del PDF, n: norma, art}}),
# crea las imágenes que falten en expres-subrayado/img/t5/ y las piezas y enlaces en datos-t5.js y t5-preg-extra.json.
# Se puede repetir. Volver a pasarlo si se regenera datos-t5.js.
# Uso (desde la carpeta del proyecto): py -I prompts/herramientas/tema5/anadir-fuera-resumen-t5.py
import json, os, collections
import pymupdf
from PIL import Image
B = 'C:/Users/ruben/Desktop/HTML OFICIAL/'
PDF = 'C:/Users/ruben/Desktop/OFICIAL 2026-27/TEMARIO ESCANEADO 2026-27/TEMA 5  BASE DE DATOS-08-08-2026.pdf'
M = json.load(open(B + 'prompts/temario-limpio/tema5/fuera-resumen-paginas.json', encoding='utf-8'))
LETRA = {'SIS': 's', 'VIS': 'v', 'CV': 'c', 'EUR': 'e', 'AEC': 'a', '977': 'n'}
NOM = {'s': 'SIS · Rgto. 2018/1861', 'v': 'VIS · Rgto. 767/2008', 'c': 'Código de visados · Rgto. 810/2009', 'e': 'Eurodac · Rgto. 2024/1358', 'a': 'Orden AEC/240/2011', 'n': 'RD 977/2011 y normas del VIS'}
d = pymupdf.open(PDF)
# {"limpio": true} = la respuesta solo está en el PDF «Normativa completa» (no en el escaneado); su pieza es pág. + 9000
PDF2 = 'C:/Users/ruben/Desktop/OFICIAL 2026-27/ACTUALIZACIONES/TEMARIO COMPLETO PDF 2026/TEMA 5 - Bases de Datos Europeas (Normativa completa).pdf'
d2 = pymupdf.open(PDF2)
porpag = collections.defaultdict(list)
for i, q in M.items():
    porpag[q['p'] + (9000 if q.get('limpio') else 0)].append(q)
pid = {}; nuevas = []
for p in sorted(porpag):
    qs = porpag[p]
    l = LETRA[collections.Counter(q['n'] for q in qs).most_common(1)[0][0]]
    k = f'{l}-{p}'; pid[p] = k
    ruta = B + f'expres-subrayado/img/t5/{k}.jpg'
    if not os.path.exists(ruta):
        pg = d2[p - 9001] if p > 9000 else d[p - 1]; dpi = int(1075 / pg.rect.width * 72)
        pm = pg.get_pixmap(dpi=dpi); im = Image.frombytes('RGB', (pm.w, pm.h), pm.samples)
        im.save(ruta, quality=68, optimize=True)
    wh = list(Image.open(ruta).size)
    arts = sorted({q['art'] for q in qs if q['art']}, key=lambda a: (int(''.join(c for c in a if c.isdigit()) or 0), a))
    nombre = f'{NOM[l]} · pág. {p % 9000} de tu PDF{" «Normativa completa»" if p > 9000 else ""} (fuera del resumen)' + (f' · Arts. {", ".join(arts)}' if arts else '')
    nuevas.append({'id': k, 'nombre': nombre, 'img': k + '.jpg', 'wh': wh, 'm': {}, 'fr': 1})
F = B + 'expres-subrayado/datos-t5.js'
s = open(F, encoding='utf-8').read()
i = s.index('=', s.index('[5]')) + 1
D = json.loads(s[i:s.rindex(';')])
piezas = [p for p in D['piezas'] if not p.get('fr')] + nuevas
orden = 'svceanx'
piezas.sort(key=lambda p: (orden.index(p['id'][0]) if p['id'][0] in orden else 9, int(p['id'].split('-')[1]) if p['id'].split('-')[1].isdigit() else 0))
D['piezas'] = piezas
for l, re_ in (('a', 'AEC/240'), ('n', '977/2011')):
    if not any(c['p'] == l for c in D['cit']):
        D['cit'].append({'p': l, 'nombre': NOM[l], 're': re_, 'pre': None, 'pre_re': None, 'proto': 0})
PE = B + 'expres-subrayado/t5-preg-extra.json'
pe = json.load(open(PE, encoding='utf-8'))
for i_, q in M.items():
    D['preg'][i_] = pid[q['p'] + (9000 if q.get('limpio') else 0)]; pe[i_] = D['preg'][i_]
D['cob']['e'] = len(D['preg'])
open(F, 'w', encoding='utf-8', newline='\n').write('(window.EXSUB=window.EXSUB||{})[5]=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
json.dump(pe, open(PE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('páginas añadidas', len(nuevas), '· preguntas enlazadas', len(M))
