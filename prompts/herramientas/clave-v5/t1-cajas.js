/* T1: esquemas PROPIOS en cajas (concepto → dato) en los apartados donde el libro de Serás trae esquema. Se hacen con las líneas
   ya resumidas (nada de su libro). Los apartados con captura del temario no se tocan. */
const fs = require("fs"); const P = "repaso-t1-prueba-esquemas.html"; let h = fs.readFileSync(P, "utf8");
const SI = new Set([0,1,2,7,10,17,20,21,27,34, 40,41,42,44,46,48,50,51,59,60, 64,67,69,73,78,79,87,88,90,92, 97,101,104,116,121, 123,135,136,150, 191,197,209,210,213,216]);
let n = 0, filas = 0;
h = h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  const m = t.startsWith("<h3") && t.slice(0, t.indexOf("</h3>")).match(/data-k="a(\d+)"/); if (!m || !SI.has(+m[1])) return t;
  return t.replace(/<ul>\n([\s\S]*?)\n<\/ul>/, (todo, cuerpo) => {
    const L = [...cuerpo.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1]); if (L.length < 2) return todo;
    n++; filas += L.length;
    return '<table class="esq">\n' + L.map(l => {
      let c, r; const s = l.match(/^<strong>([\s\S]*?)<\/strong>:\s*([\s\S]*)$/);
      if (s) [, c, r] = s; else { const a = l.match(/^((?:Art\. )?[\d.]+(?: bis| ter)?(?: [a-e]\))?|Art\. \d+(?: bis| ter)?) · ([\s\S]*)$/); if (a) [, c, r] = a; else { c = ""; r = l; } }
      return c ? "<tr><td><strong>" + c + "</strong></td><td>" + r + "</td></tr>" : "<tr><td colspan=\"2\" class=\"solo\">" + r + "</td></tr>";
    }).join("\n") + "\n</table>";
  });
}).join("");
const CSS = '<style>table.esq{border:0!important;border-collapse:separate!important;border-spacing:0 7px!important;width:100%;table-layout:fixed;margin:6px 0!important;break-inside:auto}table.esq tr{break-inside:avoid}table.esq td{border:2px solid #b9c8da!important;border-radius:12px;padding:7px 14px!important;overflow-wrap:anywhere;position:relative;background:#fff!important;vertical-align:middle}table.esq td:first-child{background:#e4f4ea!important;border-color:#2e7d57!important;text-align:center;width:24%}table.esq td:nth-child(2)::before{content:"▶";position:absolute;left:2px;top:50%;transform:translateY(-50%);color:#2e7d57;font-size:11px}table.esq td.solo{background:#fff!important;border-color:#b9c8da!important;text-align:left;width:auto}table.esq tr.leyendo td{background:#ffe97a!important;border-color:#d97706!important}table.esq td{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head>';
fs.writeFileSync(P, h.replace("</head>", () => CSS)); console.log("esquemas propios en cajas", n, "filas", filas);
