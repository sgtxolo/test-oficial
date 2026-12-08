/* Resumen, cuadros y botones al subrayado (08/12/2026): cambios en memoria sobre clave-v4.js; lo llama hacer.js */
module.exports = function (rep, fs) {
  process.env.CLAVE_SIN_RECORTE = "1";
  rep("function genera(N) {", require("./extra.js").toString() + "\nfunction genera(N) {");
  const pe = require("./render.js");
  rep("function genera(N) {", pe.toString() + "\nconst SINREP = " + pe.sinRepetidos.toString() + ";\nfunction genera(N) {");
  rep("function pinta(u, respuestas, roja) {", "function pinta(u, respuestas, roja) {\n  return pintaEsq(u, esc);");
  rep("alinear(arts, PAL, incl);", "SINREP(arts, incl);\n  alinear(arts, PAL, incl);");
  rep("${COLOR}", "");
  rep("<mark>letra roja</mark> lo que ha sido respuesta · <span class=\"am\">recuadro rojo</span> límites y negaciones · ", "");

  rep('const SEC = {}; let h = "", ultN', `const EXT = PREPARA(fs, esc, N); let previoArt = null;
  const marca = us => { const ids = [...new Set(us.flatMap(u => [...u.q]))], n = cuenta(ids), ms = us.flatMap(u => u.marcas), rojo = ms.includes("EXOF") || n >= 3; ids.forEach(i => enlazadas.add(i)); const ins = insig(ms, us.flatMap(u => u.r)); return (ins ? " " + ins : "") + (n ? ' <span class="q' + (rojo ? " rj" : "") + '" data-q="' + ids.join(",") + '">×' + n + "</span>" : (ids.length ? '<span data-q="' + ids.join(",") + '"></span>' : "")); };
  const SEC = {}; let h = "", ultN`);
  rep("nArts++; nUnid += sel.length;", "nArts++; nUnid += sel.length; if (previoArt) h += EXT.cuadros(previoArt); previoArt = a;");
  rep('boton("a" + a.k, ids) + "</h3>\\n";', 'boton("a" + a.k, ids) + EXT.boton(a, ids, normaDe(a)) + "</h3>\\n";\n    { const r = EXT.resumen(a, sel, insig, marca); if (r !== null) { h += r; continue; } }');
  rep("/* cuadros comparativos del esquema anterior */", "if (previoArt) h += EXT.cuadros(previoArt);\n  /* cuadros comparativos del esquema anterior */");

  const VIS = fs.readFileSync("prompts/herramientas/clave-v5/cuadros.css", "utf8");
  const COL = { y: "#f4ef75", o: "#f5c5aa", p: "#daaadc", v: "#b0e2aa", n: "#66bfb3" };   // medidos en el escaneado
  const CSSX = Object.entries(COL).map(([k, c]) => "b." + k + ",mark.mc." + k + "{background:" + c + "!important;color:#111!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}").join("") + "h4{margin:8px 0 3px;font:800 13px system-ui;border-bottom:2px solid #17324d}.ray{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:2px}.cua{border:1.5px solid #4a3a9c;border-radius:3px;padding:0 1px}ul.fr{margin:1px 0}.om{color:#777}table.esq td em{font-style:normal;font-weight:700}.idas .bt{font-size:11px}@media print{.idas{display:none}}";
  rep("</style></head><body>", "\n:root{--card:#fff;--line:#c9d3df;--txt:#111;--ink:#111;--muted:#555;--panel:#fff;--borde:#c9d3df;--radio-sm:8px}\n" + VIS + CSSX + "</style></head><body>");

  rep("window.addEventListener('load',function(){setTimeout(ir,900);});", "function vuelve(){var m=null;try{m=/[#&]va=(a[0-9]+)/.exec(window.parent.location.hash);}catch(e){}if(!m)m=/[#&]va=(a[0-9]+)/.exec(location.hash);var el=m&&document.getElementById(m[1]);if(!el)return;el=el.closest('h3');if(window.parent!==window)parent.postMessage({claveScroll:el.getBoundingClientRect().top+window.pageYOffset},'*');else el.scrollIntoView();}\n window.addEventListener('load',function(){setTimeout(ir,900);setTimeout(vuelve,1500);setTimeout(vuelve,3200);});");
};
