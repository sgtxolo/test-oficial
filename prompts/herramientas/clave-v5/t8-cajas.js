/* T6: esquemas PROPIOS en cajas (concepto → dato) en los apartados donde el libro de Serás trae esquema. Se hacen con las líneas
   ya resumidas (nada de su libro). Los apartados con captura del temario no se tocan. */
const fs = require("fs"); const P = "repaso-t8-prueba-esquemas.html"; let h = fs.readFileSync(P, "utf8");
const TIT = new Set(["6","12","17","18","22 octies","23","25","32","35","55","57","58","65","73","82","88","101","389"]);   /* artículos con «esquema de refuerzo» en el libro de Serás */
let n = 0, filas = 0;
h = h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/).map(t => {
  if (!t.startsWith("<h3")) return t; const cb = t.slice(0, t.indexOf("</h3>")), tt = (cb.match(/^<h3>Artículo (\d+(?: [a-z]+)?)/) || [])[1]; if (!TIT.has(tt)) return t;
  return t.replace(/<ul>\r?\n([\s\S]*?)\r?\n<\/ul>/, (todo, cuerpo) => {
    const L = [...cuerpo.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1]); if (L.length < 1) return todo;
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
/* al inicio: cuántas preguntas del banco tiene enlazadas el esquema (se puede repetir sobre cualquier archivo: node t1-cajas.js) */
const cuenta = f => { let x = fs.readFileSync(f, "utf8").replace(/<div id="nbanco"[\s\S]*?<\/div>\n?/, ""); const ids = [...new Set([...x.slice(x.indexOf("<body")).matchAll(/data-q="([^"]+)"/g)].flatMap(y => y[1].split(",")))]; const fo = ids.filter(i => /forma/.test(i)).length;
  fs.writeFileSync(f, x.replace("</h1>", () => '</h1>\n<div id="nbanco" style="margin:6px 0;padding:8px 12px;border:2px solid #1d4ed8;border-radius:8px;background:#eef4ff;font-size:14px">🎯 <b>' + ids.length + " preguntas</b> del banco enlazadas a este esquema: <b>" + (ids.length - fo) + "</b> del banco oficial y <b>" + fo + "</b> de Forma.</div>")); console.log(f, ids.length, "oficial", ids.length - fo, "forma", fo); };
cuenta(P); if (process.argv[2]) cuenta(process.argv[2]);
