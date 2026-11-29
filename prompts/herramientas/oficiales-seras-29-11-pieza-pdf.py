# Pieza del subrayado (normas troceadas por páginas) para un lote: localiza la cita en la capa de texto del PDF subrayado
# y elige la pieza manual del tema cuyo tramo [página, desde, hasta] la contiene. Idempotente; respeta pzFija.
# Uso (desde la carpeta del proyecto): py -I prompts/herramientas/oficiales-seras-29-11-pieza-pdf.py <tema> <pdf> <lote.json> [NORMA1,NORMA2]
import sys, json, re, unicodedata, collections
import pymupdf
T, pdf, FL = sys.argv[1], sys.argv[2], sys.argv[3]
normas = sys.argv[4].split(',') if len(sys.argv) > 4 else None
def plano(s):
    s = unicodedata.normalize('NFD', re.sub(r'<[^>]+>', ' ', s).lower())
    return re.sub('[^a-z0-9]', '', s)
cfg = json.load(open(f'expres-subrayado/t{T}-config.json', encoding='utf-8'))
w = open(f'expres-subrayado/datos-t{T}.js', encoding='utf-8').read()
ids = set(re.findall(r'\{"id":"([^"]+)"', w))
P = [(m['id'], pg, a, b) for m in cfg.get('manual', []) for pg, a, b in m['piezas'] if m['id'] in ids and not re.match(r'^f(77|78|79|80)$|.*-rec$|^a-\d', m['id'])]
d = pymupdf.open(pdf)
import os
EXTRA = f'prompts/herramientas/oficiales-seras-29-11-piezas-t{T}.json'
nombre_extra = {}
if os.path.exists(EXTRA):
    for b in json.load(open(EXTRA, encoding='utf-8')):
        (p0, y0), (p1, y1) = b['ini'], b['fin']; nombre_extra[b['id']] = b['nombre']
        for pg in range(p0, p1 + 1):
            H = d[pg].rect.height; P.append((b['id'], pg, y0 / H if pg == p0 else 0.05, y1 / H if pg == p1 else 0.95))
pags = sorted({p[1] for p in P}); K = 10
NOMB = {'R05': ('Resolución 2005', 'Acuerdo CGPJ'), 'I125': ('Instrucción 1/2025',), 'I521': ('Instrucción 5/2021',), 'TEL': ('Protocolo pulseras', 'Protocolo telem'), 'NTF': ('NTF',), 'I1218': ('Instrucción 12/2018',)}
nombre = {m['id']: m.get('nombre', '') for m in cfg.get('manual', [])}; nombre.update(nombre_extra)
idx = collections.defaultdict(list)   # trozo -> [(página, y relativa)]
for n in pags:
    p = d[n]; H = p.rect.height; txt = ''; pos = []
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = plano(''.join(s['text'] for s in l['spans']))
            txt += t; pos += [l['bbox'][1] / H] * len(t)
    for i in range(0, len(txt) - K + 1):
        idx[txt[i:i + K]].append((n, pos[i]))
L = json.load(open(FL, encoding='utf-8')); sin = []; flojas = []
for q in L:
    if q.get('pzFija') or (normas and q['refs'][0]['n'] not in normas): continue
    c = plano(q['rojo'].split('<br>')[0]) ; r = plano(q['opciones'][q['correcta']])
    votos = collections.Counter(); ys = collections.defaultdict(list)
    pref = NOMB.get(q['refs'][0]['n'])
    ok = [p for p in P if not pref or nombre[p[0]].startswith(pref)]
    for texto, peso, largo in ((plano(q.get('head', '')), 6, 70), (r, 3, 400), (c, 1, 500)):
        s = texto[:largo]
        for i in range(0, max(1, len(s) - K + 1), 3):
            h = idx.get(s[i:i + K])
            if not h or len(h) > 4: continue
            for n, y in h:
                for pid, pg, a, b in ok:
                    if pg == n and a - 0.012 <= y <= b + 0.012: votos[pid] += peso / len(h); break
    if not votos: sin.append(q['i']); continue
    best, v = votos.most_common(1)[0]
    if v < 4: flojas.append(f"{q['i']}:{best}:{v:.1f}")
    q['pz'] = best
json.dump(L, open(FL, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('sin localizar', len(sin), sin); print('flojas', len(flojas), flojas)
