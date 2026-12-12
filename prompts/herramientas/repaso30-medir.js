// Mide un «Repaso 30 min»: altura del contenido de cada hoja y nº de páginas al imprimir.
// Uso (desde la raíz del proyecto):  node prompts/herramientas/repaso30-medir.js repaso30-t1.html
// Necesita Chrome instalado. Resultado esperado: 2 hojas, columnas <= ~1050 px, PDF = 2 páginas.
const { execFileSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const file = path.resolve(process.argv[2] || "");
if (!fs.existsSync(file)) { console.error("Uso: node repaso30-medir.js <archivo.html>"); process.exit(1); }
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(fs.existsSync);
if (!chrome) { console.error("No encuentro Chrome/Edge"); process.exit(1); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r30-"));
const url = p => "file:///" + p.replace(/\\/g, "/");
// 1) alturas
const html = fs.readFileSync(file, "utf8").replace("</body>", '<script>document.body.insertAdjacentHTML("beforeend","<pre id=r>"+JSON.stringify({hojas:[...document.querySelectorAll(".hoja")].length,columnas:[...document.querySelectorAll(".col")].map(c=>c.scrollHeight),test:[...document.querySelectorAll(".test")].map(c=>c.offsetHeight)})+"</pre>")</script></body>');
const m = path.join(tmp, "m.html"); fs.writeFileSync(m, html);
const dom = execFileSync(chrome, ["--headless", "--disable-gpu", "--window-size=1000,1400", "--dump-dom", url(m)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const r = JSON.parse((dom.match(/<pre id="r">([^<]*)/) || [])[1].replace(/&quot;/g, '"'));
console.log("Hojas:", r.hojas, "| altura de columnas (px):", r.columnas.join(", "), "| autotest:", r.test.join(", "), "| límite ≈ 1050 por hoja (A4 = 1123 px menos márgenes)");
// 2) páginas impresas
const pdf = path.join(tmp, "o.pdf");
execFileSync(chrome, ["--headless", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf=" + pdf, url(file)], { stdio: "ignore" });
const n = (fs.readFileSync(pdf, "latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log("Páginas al imprimir:", n, n === 2 ? "✔" : "✘ (debe ser 2)");
