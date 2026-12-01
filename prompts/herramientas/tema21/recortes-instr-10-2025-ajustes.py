# Se pasa después de recortes-instr-10-2025.py (se puede repetir). La geometría antigua de esas 31 piezas
# (cortes y márgenes, medidas sobre el texto 1/2024) se quita; el recorte lateral se recalcula sobre las
# imágenes nuevas y se actualiza el nombre. Si se regenera el subrayado del T21 desde t21-config.json,
# volver a pasar los dos scripts. Uso: py -I prompts/herramientas/tema21/recortes-instr-10-2025-ajustes.py
import json, re
from PIL import Image
D = 'expres-subrayado/img/t21'
def lee(f): return open(f, encoding='utf-8', newline='').read()
def graba(f, s):
    if s != lee(f): open(f, 'w', encoding='utf-8', newline='').write(s)
ids = sorted(set(re.findall(r'"id":"(x-[a-z0-9]+instruccion120)"', lee('expres-subrayado/datos-t21.js'))))
assert len(ids) == 31, len(ids)
dec = json.JSONDecoder()
def sin_entradas(f, patron):
    s = lee(f); n = 0
    while True:
        m = re.search(patron, s)
        if not m: break
        _, fin = dec.raw_decode(s, m.end())
        a = m.start()
        if s[fin:fin + 1] == ',': fin += 1
        elif s[a - 1] == ',': a -= 1
        s = s[:a] + s[fin:]; n += 1
    graba(f, s); print(f, 'entradas quitadas', n)
sin_entradas('expres-subrayado/cortes-t21.js', r'"x-[a-z0-9]+instruccion120":')
sin_entradas('expres-subrayado/margen-t21.js', r'"x-[a-z0-9]+instruccion120\.jpg":')
f = 'expres-subrayado/recortes.js'; s = lee(f)
for i in ids:
    im = Image.open(f'{D}/{i}.jpg').convert('L'); W, H = im.size; px = im.load()
    cols = [x for x in range(20, W - 20) if sum(1 for y in range(0, H, 3) if px[x, y] < 140) > 2]
    a, b = max(0, cols[0] / W - .015), min(1, cols[-1] / W + .015)
    s, n = re.subn('t21/' + i + r'=[0-9.]+,[0-9.]+', 't21/%s=%.3f,%.3f' % (i, a, b), s); assert n >= 1, i
    print(i, round(a, 3), round(b, 3))
graba(f, s)
for f in ('expres-subrayado/mapa-t21.js', 'expres-subrayado/t21-config.json', 'expres-subrayado/t21-manual.json', 'expres-subrayado/t21-instrumentos.json'):
    graba(f, lee(f).replace('Instrucción 1/2024', 'Instrucción 10/2025'))
