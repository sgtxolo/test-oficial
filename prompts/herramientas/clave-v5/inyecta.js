/* Resumen, cuadros y botones al subrayado (08/12/2026): cambios en memoria sobre clave-v4.js; lo llama hacer.js */
module.exports = function (rep, fs) {
  rep("function genera(N) {", require("./extra.js").toString() + "\nfunction genera(N) {");

  rep('const SEC = {}; let h = "", ultN', `const EXT = PREPARA(fs, esc, N); let previoArt = null;
  const marca = us => { const ids = [...new Set(us.flatMap(u => [...u.q]))], n = cuenta(ids), ms = us.flatMap(u => u.marcas), rojo = ms.includes("EXOF") || n >= 3; ids.forEach(i => enlazadas.add(i)); const ins = insig(ms, us.flatMap(u => u.r)); return (ins ? " " + ins : "") + (n ? ' <span class="q' + (rojo ? " rj" : "") + '" data-q="' + ids.join(",") + '">×' + n + "</span>" : (ids.length ? '<span data-q="' + ids.join(",") + '"></span>' : "")); };
  const SEC = {}; let h = "", ultN`);
  rep("nArts++; nUnid += sel.length;", "nArts++; nUnid += sel.length; if (previoArt) h += EXT.cuadros(previoArt); previoArt = a;");
  rep('boton("a" + a.k, ids) + "</h3>\\n";', 'boton("a" + a.k, ids) + EXT.boton(a, ids, normaDe(a)) + "</h3>\\n";\n    { const r = EXT.resumen(a, sel, insig, marca); if (r !== null) { h += r; continue; } }');
  rep("/* cuadros comparativos del esquema anterior */", "if (previoArt) h += EXT.cuadros(previoArt);\n  /* cuadros comparativos del esquema anterior */");

  const VIS = fs.readFileSync("prompts/herramientas/clave-v5/cuadros.css", "utf8");
  const COL = { y: "#efe972", o: "#f0b594", p: "#d1a9dd", v: "#afe2a8", n: "#7ecfc2" };   // medidos en el escaneado
  const CSSX = Object.entries(COL).map(([k, c]) => "b." + k + ",mark.mc." + k + "{background:" + c + "!important;color:#111!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}").join("") + "h4{margin:8px 0 3px;font:800 13px system-ui;border-bottom:2px solid #17324d}table.esq td em{font-style:normal;font-weight:700}.idas .bt{font-size:11px}@media print{.idas{display:none}}";
  rep("</style></head><body>", "\n:root{--card:#fff;--line:#c9d3df;--txt:#111;--ink:#111;--muted:#555;--panel:#fff;--borde:#c9d3df;--radio-sm:8px}\n" + VIS + CSSX + "</style></head><body>");

  rep("window.addEventListener('load',function(){setTimeout(ir,900);});", "function vuelve(){var m=null;try{m=/[#&]va=(a[0-9]+)/.exec(window.parent.location.hash);}catch(e){}if(!m)m=/[#&]va=(a[0-9]+)/.exec(location.hash);var el=m&&document.getElementById(m[1]);if(!el)return;el=el.closest('h3');if(window.parent!==window)parent.postMessage({claveScroll:el.getBoundingClientRect().top+window.pageYOffset},'*');else el.scrollIntoView();}\n window.addEventListener('load',function(){setTimeout(ir,900);setTimeout(vuelve,1500);setTimeout(vuelve,3200);});");
};
