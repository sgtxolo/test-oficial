# Lee del PDF escaneado cada palabra con su color de subrayado y si va en negrita. Salida: t4-palabras.json  [[palabra, color|"" , 0|1], ...]
import pymupdf, json, re, os, unicodedata, colorsys
from statistics import median
d = pymupdf.open(r"C:\Users\ruben\Desktop\OFICIAL 2026-27\TEMARIO ESCANEADO 2026-27\TEMA 4 FRONTERAS DE LA UE-08-08-2026.pdf")
Z = 2.0
def clase(r, g, b):
    h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
    if v < 0.65 or s < (0.12 if 0.62 < h < 0.93 else 0.18): return None
    h *= 360
    if h < 42 or h >= 335: return "o"
    if h < 75: return "y"
    if h < 160: return "v"
    if h < 225: return "n"
    if h < 335: return "p"
out = []
for i in list(range(10, 96)) + list(range(100, 242)) + list(range(252, 346)):
    p = d[i]; pm = p.get_pixmap(matrix=pymupdf.Matrix(Z, Z), alpha=False); S, W, st = pm.samples, pm.width, pm.stride
    pag = []
    for x0, y0, x1, y1, w, *_ in p.get_text("words"):
        if y0 < 50 or y1 > 800: continue
        cnt = {}; tot = 0; runs = []
        for y in range(int(y0*Z)+2, min(int(y1*Z)-1, pm.height)):
            run = 0
            for x in range(int(x0*Z), min(int(x1*Z), W)):
                k = y*st + x*3; r, g, b = S[k], S[k+1], S[k+2]; tot += 1
                if r+g+b < 300: run += 1
                else:
                    if run: runs.append(run); run = 0
                    c = clase(r, g, b)
                    if c: cnt[c] = cnt.get(c, 0)+1
        col = ""
        if cnt and tot:
            c = max(cnt, key=cnt.get)
            if cnt[c]/tot > 0.30: col = c
        grosor = sum(runs)/len(runs) if runs else 0
        pag.append([w, col, grosor, y1-y0])
    med = median([g for _, _, g, _ in pag if g]) if pag else 0
    for w, col, g, h in pag: out.append([w, col, 1 if med and g > med*1.22 and len(w) > 1 else 0, i])
json.dump(out, open(os.path.join(os.path.dirname(__file__), "t4-palabras.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
from collections import Counter
print(len(out), Counter(x[1] for x in out), sum(x[2] for x in out))
print("NEGRITA p11:", " ".join(x[0] for x in out if x[3] == 11 and x[2])[:700])
print("COLOR p10:", " ".join(x[0]+"/"+x[1] for x in out if x[3] == 10 and x[1])[:900])
