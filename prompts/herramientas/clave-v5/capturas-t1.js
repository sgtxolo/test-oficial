/* T1: esquema clave hecho con CAPTURAS de tu temario escaneado (marcas ✱ EX EXOF examen en el margen).
   1) powershell batch.ps1 (recortes en clave-recortes/t1c, ver manifest.json)  2) node capturas-t1.js -> repaso-t1-capturas-prueba.html */
const fs = require("fs");
const man0 = JSON.parse(fs.readFileSync("clave-recortes/t1c/manifest.json", "utf8").replace(/^\uFEFF/, "")).filter(x => x.n > 0);
/* EXPRÉS DEL EXPRÉS: tope de páginas A4 (1075 px de ancho = 1 página de 1520 px). Se queda lo de más marca por pixel. */
const PAGS = +(process.argv[2] || 16), TOPE = PAGS * 1520;
const tam = f => { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xC3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [1075, 0]; };
const base = fs.readFileSync("repaso-t1-esquema-clave-nuevo.html", "utf8");
const enClave = new Set((base.match(/p=([a-z]-[a-z0-9]+)&/g) || []).map(x => x.slice(2, -1)));
for (const x of man0) { x.alto = tam("clave-recortes/t1c/" + x.img + ".jpg")[1]; const ink = x.marks.filter(m => m[2] >= 60).reduce((a, m) => a + Math.min(m[2], 400), 0); x.score = (ink * (enClave.has(x.img) ? 1.5 : 1)) / Math.pow(x.alto, 0.8); }
let acc = 0; const elegido = new Set();
for (const x of [...man0].sort((a, b) => b.score - a.score)) { if (acc + x.alto + 40 > TOPE) continue; acc += x.alto + 40; elegido.add(x.img); }
const man = man0.filter(x => elegido.has(x.img));
const src = fs.readFileSync("repaso-t1-esquema-clave-nuevo.html", "utf8");
const css = (src.match(/<style[\s\S]*?<\/style>/g) || []).join("\n");
const cu = {}; (function () { const w = { EXSUB_C: {} }; new Function("window", fs.readFileSync("expres-subrayado/cuadros-t1.js", "utf8"))(w); Object.assign(cu, w.EXSUB_C[1] || {}); })();
const NORMAS = [["l", "1.1 · LO 18/2003 de cooperación con la Corte Penal Internacional"], ["k", "1.2 · Carta de los Derechos Fundamentales de la UE"], ["n", "1.3 · Estatuto del Consejo de Europa"], ["h", "1.4 · Convenio Europeo de Derechos Humanos"], ["e", "1.5 · Estatuto de Roma"], ["p", "1.6 · Acuerdo sobre privilegios e inmunidades de la CPI"], ["q", "Otros"]];
const num = s => { const m = s.match(/^[a-z]-(\d+)(bis|ter)?/); return m ? +m[1] + (m[2] ? .5 : 0) : s.includes("pre") ? 0 : 999; };
const lab = s => { const m = s.match(/^[a-z]-(\d+)(bis|ter)?$/); return m ? "Artículo " + m[1] + (m[2] ? " " + m[2] : "") : /pre$/.test(s) ? "Preámbulo" : /ad$/.test(s) ? "Disposiciones adicionales" : s; };
let body = "", tot = 0, totc = 0;
for (const [k, tit] of NORMAS) {
  const L = man.filter(x => x.img[0] === k).sort((a, b) => num(a.img) - num(b.img)); if (!L.length) continue;
  body += `<h2>${tit}</h2>\n`;
  for (const x of L) {
    const cs = cu[x.img] || []; tot++; totc += cs.length;
    body += `<h3>${lab(x.img)}</h3>\n<img class="cap" loading="lazy" src="clave-recortes/t1c/${x.img}.jpg" alt="${lab(x.img)} con tus marcas">\n`;
    for (const c of cs) body += `<div class="cuadro-t">${c.h}</div>\n`;
  }
}
const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tema 1 · Esquema clave con capturas (prueba)</title>
${css}
<style>.cap{display:block;width:100%;max-width:1075px;height:auto;margin:8px 0;border:1px solid #cdd8e5;border-radius:8px}.cuadro-t{margin:10px 0}h2{margin-top:28px}@media print{@page{size:A4;margin:8mm}.cap{max-width:100%;break-inside:avoid}h2{break-after:avoid}}</style></head><body>
<h1>Tema 1 · ESQUEMA CLAVE con capturas de tu temario (prueba)</h1>
<div class="leyenda">Cada recorte es tu página escaneada: <b>el párrafo entero</b> donde hay una marca al margen (✱, EX, EXOF, examen), con todas sus letras a), b), c)… y el título del artículo. Entre recortes, «(…)». Debajo, los cuadros de colores de ese artículo. Exprés del exprés: <b>${tot}</b> artículos · <b>${totc}</b> cuadros · unas <b>${PAGS}</b> páginas.</div>
${body}</body></html>`;
fs.writeFileSync("repaso-t1-capturas-prueba.html", html); console.log("artículos", tot, "cuadros", totc, "bytes", html.length);
