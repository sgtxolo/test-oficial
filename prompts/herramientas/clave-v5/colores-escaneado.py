# Lee del PDF escaneado cada palabra (OCR de Windows sobre la pagina con los fosforitos borrados, para que no se pierdan)
# con su color, negrita, raya y cuadro. Salida t4-palabras.json: [palabra, color|"", negrita 0|1, pagina, 0|1 raya|2 cuadro]
import os, sys, json, subprocess, tempfile, shutil, importlib.util
import numpy as np, pymupdf
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); H_ = os.path.dirname(AQUI)
spec = importlib.util.spec_from_file_location("sp", os.path.join(H_, "subrayado-pdf.py")); sp = importlib.util.module_from_spec(spec); spec.loader.exec_module(sp)
PDF = r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 4 FRONTERAS DE LA UE-08-08-2026.pdf"
DPI = 260; K = DPI / 72
COD = ["k", "o", "y", "v", "n", "n", "p"]
PAGS = list(range(10, 96)) + list(range(100, 242)) + list(range(252, 346))
d = pymupdf.open(PDF); tmp = tempfile.mkdtemp(prefix="clave_")
def pagina(pn):
    pm = d[pn].get_pixmap(dpi=DPI)
    return np.frombuffer(pm.samples, np.uint8).reshape(pm.h, pm.w, pm.n)[:, :, :3].astype(float) / 255
try:
    for pn in PAGS:
        v = pagina(pn).max(2)
        Image.fromarray((np.clip((v - 0.30) / 0.45, 0, 1) * 255).astype(np.uint8)).save(os.path.join(tmp, "p%03d.png" % pn))
    js = os.path.join(tmp, "ocr.json")
    subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", os.path.join(H_, "ocr-windows.ps1"), tmp, js], check=True, stdout=subprocess.DEVNULL)
    ocr = json.load(open(js, encoding="utf-8-sig"))
    out = []; muestras = {}
    for pn in PAGS:
        im = pagina(pn); h, s, v = sp.hsv(im); C = sp.clases(h, s, v); C[(s < 0.17) & (C != 6)] = -1
        H, W = v.shape; oscuro = v < 0.55; pag = []; r_, g_, b_ = im[..., 0], im[..., 1], im[..., 2]; azul = (v < .75) & (b_ > r_ + .09) & (b_ > g_ + .07); rojo = (r_ > .6) & (g_ < .35) & (b_ < .35)
        for w in ocr.get("%03d" % pn) or []:
            X0 = max(0, int(w["x"])); X1 = min(W, int(w["x"] + w["w"]) + 1); Y0 = int(w["y"]); Y1 = int(w["y"] + w["h"]) + 1
            if Y0 < 50 * K or Y1 > 800 * K or X1 - X0 < 3: continue
            al = max(4, Y1 - Y0); col = ""
            ya, yb = Y0 + int(al * .1), Y0 + int(al * .95)
            sc = C[ya:yb, X0:X1]; tinta = v[ya:yb, X0:X1] < .45
            cnt = np.bincount(sc[sc >= 0].ravel(), minlength=7)
            if cnt.sum():
                i = int(cnt.argmax())
                if cnt[i] / max(1, sc.size - int(tinta.sum())) >= .25:
                    col = COD[i]; muestras.setdefault(col, []).append(np.median(im[ya:yb, X0:X1][sc == i], axis=0))
            z = oscuro[Y0:Y1, X0:X1].astype(np.int8); dif = np.diff(np.pad(z, ((0, 0), (1, 1))), axis=1)
            largos = np.where(dif == -1)[1] - np.where(dif == 1)[1]; largos = largos[largos < al * .6]
            g = float(largos.mean()) / al if len(largos) else 0
            def raya(a, b):
                a, b = max(0, a), min(H, b)
                f = oscuro[a:b, X0 + 1:X1 - 1]
                if b - a < 2 or not f.size: return False
                return bool(((f[:-1] | f[1:]).mean(1) >= .84).any())
            und = len(w["t"]) > 1 and raya(Y1 - int(al * .18), Y1 + int(al * .55))
            box = und and raya(Y0 - int(al * .55), Y0 + int(al * .12))
            cob = lambda m, a, b: float(m[max(0, a):min(H, b), X0:X1].any(0).mean()) if min(H, b) > max(0, a) else 0
            boli = cob(azul, Y0 - int(al * .40), Y0 + int(al * .15)) > .6 and cob(azul, Y1 - int(al * .15), Y1 + int(al * .40)) > .6
            if cob(rojo, Y1 - int(al * .20), Y1 + int(al * .50)) > .6: und = True
            pag.append([w["t"], col, g, 3 if boli else 2 if box else 1 if und else 0])
        gs = sorted(x[2] for x in pag if x[2] and len(x[0]) > 2); med = gs[len(gs) // 2] if gs else 0
        out += [[t, c, 1 if med and g > med * 1.27 and len(t) > 1 else 0, pn, u] for t, c, g, u in pag]
finally:
    shutil.rmtree(tmp, ignore_errors=True)
json.dump(out, open(os.path.join(AQUI, "t4-palabras.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for c, m in muestras.items(): print(c, len(m), "#%02x%02x%02x" % tuple(int(255 * x) for x in np.median(np.array(m), axis=0)))
print(len(out), "negrita", sum(x[2] for x in out), "raya", sum(x[4] == 1 for x in out), "cuadro", sum(x[4] == 2 for x in out))
p = [x for x in out if x[3] == 14]
for n, f in (("COLOR", lambda x: x[1]), ("NEG", lambda x: x[2]), ("RAYA", lambda x: x[4] == 1), ("CUADRO", lambda x: x[4] == 2)):
    sys.stdout.buffer.write((n + ": " + " ".join((x[0] + ("/" + x[1] if n == "COLOR" else "")) for x in p if f(x)) + "\n").encode("utf-8"))
