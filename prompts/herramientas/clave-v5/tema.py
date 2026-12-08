# -*- coding: utf-8 -*-
# Esquema clave T4 en resumen-esquema. De momento: reglamento 4.1 (Codigo de Fronteras). Salida: repaso-t4-resumen.html
import re, json
src = open("prompts/herramientas/clave-v5/muestra-resumen.py", encoding="utf-8").read()
exec(src.split('p = "repaso-t4-muestra-recortes.html"')[0].replace("# -*- coding: utf-8 -*-", ""))
MARCAS = json.load(open("prompts/herramientas/clave-v5/t4-marcas.json"))
CLAVE = open("repaso-t4-esquema-clave-nuevo.html", encoding="utf-8").read()
SEC = json.loads(re.search(r",SEC=(\{.*?\}),F=", CLAVE).group(1))
R = {}; k = None
for l in open("prompts/herramientas/clave-v5/resumen-t4.txt", encoding="utf-8").read().splitlines():
    x = re.match(r"^@(\d+)", l)
    if x: k = int(x.group(1)); R[k] = []
    elif l.strip() and k is not None: R[k].append(l)
# codigo de color de la app: azul plazo/cifra, verde autoridad, naranja destacable, lila accion
REGLAS = [("n", r"(?:(?:como )?(?:máximo|mínimo)(?: de)? |al menos |hasta |cada |en )?(?:\d+|un|una|dos|tres|cuatro|cinco|diez|doce|catorce|treinta|veinticuatro|noventa) (?:días?(?: hábiles)?|semanas?|mes(?:es)?|años?|horas|minutos)(?: de antelación| antes| como máximo| como mínimo)?|cada año|anual(?:mente)?|indefinido|una vez al año"),
  ("v", r"Comisión|Parlamento(?: Europeo)?|Consejo|Agencia|Estados? miembros?|guardia de fronteras|Eurostat|Comité"),
  ("o", r"\b(?:NO|no|nunca|salvo|excepto|sin|únicamente|solo|último recurso|siempre que)\b"),
  ("p", r"\b(?:podrán?|deberán?|DISPONDRÁN|PODRÁN DISPONER|velará|se negará|notificará|informará|autoriza)\b(?: [a-záéíóúñ]+(?:ar|er|ir|rse))?"),
  ("y", r"«[^»]+»|fronteras (?:interiores|exteriores)|pasos? fronterizos?|SES|SIS|VIS|anexos? [IVX]+(?: [A-E])?|actos? delegados?|mutatis mutandis|orden público|seguridad (?:interior|pública)|salud pública|visados?|permiso de residencia|resolución motivada|autoridades competentes|terrestres comunes|aterrizaje en un tercer país|terceros países|tercer país|horario publicado|actividad profesional|autorización de viaje|sello de entrada|cheques de viaje|tarjetas de crédito|efectivo|inspecciones fronterizas|vigilancia de fronteras|actividades turísticas|deportivas o turísticas|análisis de riesgos?|responsabilidad del capitán|con prioridad|peatones|Derecho interno|acuerdos bilaterales|seguridad y la ley")]
def color(t):
    marc = [None] * len(t)
    for c, rx in REGLAS:
        for m_ in re.finditer(rx, t):
            if not any(marc[m_.start():m_.end()]): marc[m_.start():m_.end()] = [(c, m_.start())] * (m_.end() - m_.start())
    o = ""; i = 0
    while i < len(t):
        j = i
        while j < len(t) and marc[j] == marc[i]: j += 1
        o += "{%s:%s}" % (marc[i][0], t[i:j]) if marc[i] else t[i:j]; i = j
    return o
def insig(k, pids):
    s = set(x for p in pids.split(",") for x in MARCAS.get("%d-%s" % (k, p), []))
    return "".join(' <span class="bg">%s</span>' % ("✱" if x == "*" else x) for x in ("EXOF", "EX", "*") if x in s)
def deresumen(k, quita=()):
    out = ""; filas = []; tit = None; cab = None
    def cierra():
        nonlocal filas, out, cab
        if filas: out += '<div class="es">%s%s</div>\n' % (('<div class="est">%s</div>' % cab) if cab else "", "".join(filas))
        filas = []; cab = None
    for l in R[k]:
        if l.startswith("## "):
            cierra(); cab = l[3:]
        elif l.startswith("= "):
            c = cab; cierra(); cab = c or " · ".join(l[2:].split("|"))
        else:
            x = re.match(r"^([\d,]+)([|>#]) (.*)$", l); p, tipo, t = x.groups()
            if any(t.startswith(q) for q in quita): continue
            if tipo == "#":
                c = t.split("|")
                filas.append('<div class="f"><div class="e">%s%s</div><div>%s</div></div>' % (m("{v:%s}" % c[0] if k == 1 else "{y:%s}" % c[0]), insig(k, p), "<br>".join(m(color(z)) for z in c[1:])))
            else:
                filas.append('<div class="f%s"><div>%s%s</div></div>' % (" sub" if tipo == ">" else "", m(color(t)), insig(k, p)))
    cierra(); return out
def img(n, t): return '<div class="es"><div class="est">Esquema de tu temario · %s</div><img src="clave-recortes/t4/temario-%d.jpg" alt="%s"></div>\n' % (t, n, t)
def cab(k, titulo=None, ks=None):
    ids = list(dict.fromkeys(i for z in (ks or [k]) for i in SEC.get("a%d" % z, {}).get("ids", [])))
    h3 = re.search(r'id="a%d">(.*?)</span></h3>' % k, CLAVE, re.S)
    ir = re.findall(r'href="(expres-subrayado\.html#[^"]+)">([^<]+)</a>', h3.group(1)) if h3 else []
    t = titulo or re.sub(r" · R\d+$", "", SEC["a%d" % k]["t"])
    b = "".join('<a href="%s&muestra=1">%s</a>' % (u, x) for u, x in ir)
    if ids: b += '<a href="test-oficial-conocimiento.html#repasar=%s&v=1">🎯 Test (%d)</a>' % (",".join(ids), len(ids))
    return '<h2 id="a%d">%s</h2><p class="b">%s</p>\n' % (k, t, b)
H = ""
orden = sorted(k for k in R if k <= 36)
for k in orden:
    if k in (4, 7, 8, 10): continue
    if k == 2: H += cab(2) + A5
    elif k == 3: H += cab(3, "Artículos 6 y 6 bis — Condiciones de entrada y SES", [3, 4]) + A6
    elif k == 6: H += cab(6, "Artículos 8, 8 quater y 8 quinquies — Inspecciones", [6, 7, 8, 10]) + A8
    elif k == 11: H += cab(11) + A9
    elif k == 16: H += cab(16) + A13
    elif k == 17: H += cab(17) + A14
    elif k == 23: H += cab(23) + img(0, "Art. 25") + img(1, "Arts. 25 y 25 bis")
    elif k == 24: H += cab(24) + deresumen(24, quita=("La Comisión propone", "Hasta seis meses, renovable", "Notificación inmediata")).replace('<div class="es"><div class="est">28 Emergencia de salud pública</div></div>', "") + img(2, "Art. 28")
    else: H += cab(k) + deresumen(k)
base = open("repaso-t4-muestra-recortes.html", encoding="utf-8").read()
css = re.search(r"<style>.*?</style>", base, re.S).group(0)
extra = "<style>.es img{width:100%;border:0}.f.sub{padding-left:34px}.bg{font-size:11px;font-weight:800;color:#a3195b;border:1px solid #a3195b;border-radius:9px;padding:0 5px}</style>" + "<style>" + ".es{border:2px solid #17324d;border-radius:10px;margin:10px 0;overflow:hidden}.est{background:#17324d;color:#fff;font-weight:800;padding:7px 10px}.f{display:flex;gap:10px;border-top:1px solid #c9d3df;padding:6px 10px;line-height:1.55}.f .e{flex:0 0 130px;font-weight:800}mark{color:#111;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}mark.y{background:#f4ef75}mark.o{background:#f5c5aa}mark.v{background:#b0e2aa}mark.n{background:#9ddbd3}mark.p{background:#daaadc}</style>"
open("repaso-t4-resumen.html", "w", encoding="utf-8").write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema 4 · Resumen en esquemas</title>%s%s</head><body>\n<h1 style="font-size:18px">Tema 4 · Esquema clave — 4.1 Código de Fronteras Schengen</h1>\n%s<script src="clave-marcas.js?v=2" defer></script></body></html>\n' % (css, extra, H))
print(len(H), H.count('class="es"'), H.count("<h2"), "sin sustituir:", len(re.findall(r"\{[yovnp]:", H)))
