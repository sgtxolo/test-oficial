/* T1: esquema clave hecho con CAPTURAS de tu temario escaneado (marcas ✱ EX EXOF examen en el margen).
   1) powershell batch.ps1 (recortes en clave-recortes/t1c, ver manifest.json)  2) node capturas-t1.js -> repaso-t1-capturas-prueba.html */
const fs = require("fs");
const man0 = JSON.parse(fs.readFileSync("clave-recortes/t1c/manifest.json", "utf8").replace(/^\uFEFF/, "")).filter(x => x.n > 0);
/* EXPRÉS DEL EXPRÉS: tope de páginas A4 (1075 px de ancho = 1 página de 1520 px). Orden de importancia revisado a ojo. */
const cu = {}; (function () { const w = { EXSUB_C: {} }; new Function("window", fs.readFileSync("expres-subrayado/cuadros-t1.js", "utf8"))(w); Object.assign(cu, w.EXSUB_C[1] || {}); })();
const tinta = {}; for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("clave-recortes/t1c/tinta.json", "utf8").replace(/^\uFEFF/, "")))) tinta[k] = v.split(",").map(Number);
const PAGS = +(process.argv[2] || 16), TOPE = PAGS * 1520;
const tam = f => { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xC3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [1075, 0]; };
const base = fs.readFileSync("repaso-t1-esquema-clave-nuevo.html", "utf8");
const enClave = new Set((base.match(/p=([a-z]-[a-z0-9]+)&/g) || []).map(x => x.slice(2, -1)));
/* Revisado a ojo página por página (11/12): A = EX/EXAMEN/EXOF, B = ✱, +1 = plazos o autoridades muy subrayados. Sin marca clara = fuera. */
const A = "l-6 l-7 l-12 l-14 l-17 l-25 k-pre k-10 n-4 n-14 h-2 h-13 h-25 h-26 e-6 e-7 e-15 e-19 e-57 e-58 e-61 e-89 p-10".split(" ");
const Bq = "l-4 l-5 l-9 l-13 k-4 k-41 k-51 k-52 n-23 n-25 n-28 n-29 n-36 n-42 h-6 h-28 h-35 h-39 h-46 h-57 e-5 e-12 e-15bis e-17 e-18 e-55 e-56 e-59 e-90 e-93 e-98 e-99 p-8 p-9 p-11 p-15 k-47".split(" ");
const PLAZO = new Set("l-12 e-15 e-15bis e-18 e-19 e-61 e-89 h-35 h-26 n-26 e-58 e-99 e-59".split(" "));
for (const x of man0) { x.alto = tam("clave-recortes/t1c/" + x.img + ".jpg")[1]; const dn = (tinta[x.img] ? tinta[x.img][0] / tinta[x.img][1] : 0); x.flechas = Math.min(2, dn / 0.002); const t = A.includes(x.img) ? 4.5 : Bq.includes(x.img) ? 2 : 0; /* solo EX/EXAMEN/✱ entran (R sola, notas, flechas o esquema sin marca: fuera) */ /* un esquema coloreado tuyo = importante */ x.score = t ? (t + (PLAZO.has(x.img) ? 1 : 0) + (cu[x.img] ? 1.5 : 0) + x.flechas) / Math.pow(x.alto, 0.5) : 0; }
let acc = 0; const elegido = new Set();
for (const x of [...man0].filter(x => x.score > 0).sort((a, b) => b.score - a.score)) { if (acc + x.alto + 40 > TOPE) continue; acc += x.alto + 40; elegido.add(x.img); }
const man = man0.filter(x => elegido.has(x.img)).map(x => x.img === 'k-4' ? Object.assign({}, x, { src: 'k-4b' }) : x);
const src = fs.readFileSync("repaso-t1-esquema-clave-nuevo.html", "utf8");
const css = (src.match(/<style[\s\S]*?<\/style>/g) || []).join("\n");
const preg = {}; for (const p of base.split(/(?=<h3)/).slice(1)) { const m = p.match(/p=([a-z]-[a-z0-9]+)&/), r = p.match(/href="(test-oficial-conocimiento\.html#repasar=[^"]*)"/); if (m && r && !preg[m[1]]) preg[m[1]] = r[1]; }
const NORMAS = [["l", "1.1 · LO 18/2003 de cooperación con la Corte Penal Internacional"], ["k", "1.2 · Carta de los Derechos Fundamentales de la UE"], ["n", "1.3 · Estatuto del Consejo de Europa"], ["h", "1.4 · Convenio Europeo de Derechos Humanos"], ["e", "1.5 · Estatuto de Roma"], ["p", "1.6 · Acuerdo sobre privilegios e inmunidades de la CPI"], ["q", "Otros"]];
const num = s => { const m = s.match(/^[a-z]-(\d+)(bis|ter)?/); return m ? +m[1] + (m[2] ? .5 : 0) : s.includes("pre") ? 0 : 999; };
const lab = s => { const m = s.match(/^[a-z]-(\d+)(bis|ter)?$/); return m ? "Artículo " + m[1] + (m[2] ? " " + m[2] : "") : /pre$/.test(s) ? "Preámbulo" : /ad$/.test(s) ? "Disposiciones adicionales" : s; };
const COL = { l: "#2a9d6a", k: "#3b6fd4", n: "#8e5bd0", h: "#d9822b", e: "#c1121f", p: "#0e8a9a", q: "#777" };
const chip = (t, c) => '<span class="ch" style="--c:' + c + '">' + t + '</span>';
let body = "", idx = "", tot = 0, totc = 0;
for (const [k, tit] of NORMAS) {
  const L = man.filter(x => x.img[0] === k).sort((a, b) => num(a.img) - num(b.img)); if (!L.length) continue;
  idx += '<a href="#n-' + k + '" style="--c:' + COL[k] + '">' + tit.split(" · ")[0] + " · " + L.length + "</a>";
  body += '<h2 id="n-' + k + '" style="--c:' + COL[k] + '">' + tit + "</h2>\n";
  if (k === "k") for (const f of ["carta1", "carta2"]) body += '<section class="card" style="--c:' + COL[k] + '"><header><b>Esquema de tu temario · Títulos de la Carta</b>' + chip("🧩 esquema", "#2a9d6a") + chip("EXAMEN", "#c1121f") + '</header><img class="cap" loading="lazy" src="clave-recortes/t1/' + f + '.jpg" alt="Esquema de la Carta"></section>\n';
  for (const x of L) {
    const cs = cu[x.img] || []; tot++; totc += cs.length;
    const ch = [A.includes(x.img) ? chip("EX · EXAMEN", "#c1121f") : "", Bq.includes(x.img) ? chip("✱ asterisco", "#d9822b") : "", cs.length ? chip("🧩 esquema", "#2a9d6a") : "", PLAZO.has(x.img) ? chip("⏱ plazos", "#3b6fd4") : "", x.flechas > 1 ? chip("➤ flechas", "#8e5bd0") : ""].join("");
    body += '<section class="card" id="' + x.img + '" style="--c:' + COL[k] + '"><header><b>' + lab(x.img) + '</b>' + ch + (preg[x.img] ? '<a class="bt pq" target="_top" href="' + preg[x.img] + '">🎯 preguntas</a>' : "") + '<label class="vi"><input type="checkbox" data-k="' + x.img + '"> visto</label></header>\n<img class="cap" loading="lazy" src="clave-recortes/t1c/' + (x.src || x.img) + '.jpg" alt="' + lab(x.img) + ' con tus marcas">\n';
    body += "</section>\n";
  }
}
const CSS = `<style>
body{max-width:1120px;margin:0 auto;padding:0 12px 60px;background:#f3f6fa;font-family:system-ui,Segoe UI,sans-serif}
.hero{margin:0 -12px 14px;padding:22px 18px;background:linear-gradient(135deg,#0f2742,#1c4d8c);color:#fff}
.hero h1{margin:0 0 6px;font-size:24px;color:#fff;border:0}.hero p{margin:0;opacity:.9;font-size:14px}
.idx{position:sticky;top:0;z-index:20;display:flex;gap:6px;flex-wrap:wrap;padding:8px 0;background:#f3f6fa}
.idx a{padding:5px 10px;border-radius:16px;background:var(--c);color:#fff;font:700 12px system-ui;text-decoration:none}
h2{margin:26px 0 10px;padding:8px 12px;border-left:8px solid var(--c);background:#fff;border-radius:8px;font-size:17px;color:#10243d}
.card{margin:14px 0;background:#fff;border:1px solid #d8e1ec;border-left:7px solid var(--c);border-radius:12px;padding:10px 12px;box-shadow:0 1px 4px rgba(20,40,70,.08);break-inside:avoid-page}
.card header{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px}.card header b{font-size:17px;color:#10243d;margin-right:4px}
.ch{padding:2px 8px;border-radius:12px;background:var(--c);color:#fff;font:700 11px system-ui}
.pq{padding:2px 9px;border-radius:12px;background:#1d4ed8;color:#fff;font:700 11px system-ui;text-decoration:none}.vi{margin-left:auto;font:12px system-ui;color:#456;cursor:pointer}.card.ok{opacity:.45}
.cap{display:block;width:100%;max-width:1075px;height:auto;margin:6px 0;border:1px solid #cdd8e5;border-radius:8px;cursor:zoom-in}
.cuadro-t{margin:10px 0}
#zm{position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.85);display:none;overflow:auto;cursor:zoom-out}#zm img{width:max(100%,1000px);display:block}
@media print{@page{size:A4;margin:8mm}.idx,.vi{display:none}.hero{background:#fff;color:#000;padding:0}.hero h1{color:#000}body{background:#fff}.card{box-shadow:none}}
</style>`;
const JS = `<div id="zm"></div><script>(function(){var K="capt-t1-visto",v={};try{v=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
document.querySelectorAll(".vi input").forEach(function(i){i.checked=!!v[i.dataset.k];i.closest(".card").classList.toggle("ok",i.checked);i.onchange=function(){v[i.dataset.k]=i.checked;i.closest(".card").classList.toggle("ok",i.checked);try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}}});
var z=document.getElementById("zm");document.querySelectorAll(".cap").forEach(function(im){im.onclick=function(){z.innerHTML='<img src="'+im.src+'">';z.style.display="block"}});z.onclick=function(){z.style.display="none"}})();</script>`;
const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema 1 · Esquema clave con capturas</title>
${css}
${CSS}</head><body>
<div class="hero"><h1>Tema 1 · Esquema clave de recortes</h1><p>Solo recortes de tu temario escaneado: los párrafos con EX, EXAMEN o ✱, enteros y con todas sus letras. Cada uno enlaza a sus preguntas del banco (🎯). <b>${tot}</b> artículos · unas <b>${PAGS + 1}</b> páginas · para repasar en media hora. Toca una imagen para ampliarla.</p></div>
<nav class="idx">${idx}</nav>
${body}${JS}</body></html>`;
fs.writeFileSync("repaso-t1-capturas-prueba.html", html); console.log("artículos", tot, "cuadros", totc, "bytes", html.length);
