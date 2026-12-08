/* Narración del esquema clave T4: que se VEA qué está leyendo en los esquemas y que no lea iconos. Se puede repetir. */
const fs = require("fs"); const P = "repaso-t4-esquema-clave-nuevo.html"; let h = fs.readFileSync(P, "utf8");
h = h.replace(/<div class="solovoz">[\s\S]*?<\/div>/g, b => b.replace(/🧩 /g, "").replace(/[🌳➜⏱📊🔀▦•]/gu, ""));
if (!h.includes('id="vozesq"')) {
  h = h.replace("</head>", "<style>table.esq tr.leyendo td{background:#ffe97a!important;border-color:#d97706!important}img.cap.leyendo-cap{outline:5px solid #f59e0b;outline-offset:2px}</style></head>");
  const js = '<script id="vozesq">(function(){new MutationObserver(function(){var l=document.querySelector(".solovoz .leyendo"),c=null;if(l){var n=l.closest(".solovoz").nextElementSibling;while(n&&!(n.tagName==="IMG"&&n.classList.contains("cap")))n=n.nextElementSibling;c=n;}[].forEach.call(document.querySelectorAll("img.leyendo-cap"),function(i){if(i!==c)i.classList.remove("leyendo-cap")});if(c&&!c.classList.contains("leyendo-cap"))c.classList.add("leyendo-cap");}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});})();</script>';
  const i = h.lastIndexOf("</body>"); h = h.slice(0, i) + js + h.slice(i);
}
/* el texto oculto va justo ANTES de la captura: así la pantalla se coloca al principio del dibujo */
h = h.split(/(?=<h3>|<h2[ >]|<div class="qa" id="pyr")/).map(t => { const v = t.match(/<div class="solovoz">[^]*?<\/div>/g); const i = t.indexOf('<img class="cap"'); if (!v || i < 0) return t; let s = t; v.forEach(b => s = s.replace(b, "")); const j = s.indexOf('<img class="cap"'); return s.slice(0, j) + v.join("") + s.slice(j); }).join("");
const vi = h.indexOf('<script id="vozesq">'), vf = h.indexOf("</script>", vi); h = h.slice(0, vi) + h.slice(vi, vf).split("previousElementSibling").join("nextElementSibling") + h.slice(vf);
fs.writeFileSync(P, h); console.log("bloques de voz", (h.match(/class="solovoz"/g) || []).length);
