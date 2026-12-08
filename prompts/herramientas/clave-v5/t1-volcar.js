const fs = require("fs"), os = require("os");
const h = fs.readFileSync("repaso-t1-prueba-esquemas.html", "utf8");
let o = "";
for (const t of h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/)) {
  const k = t.startsWith("<h3") && (t.match(/data-k="a(\d+)"/) || [])[1];
  if (t.startsWith("<h2")) o += "\n## " + t.replace(/<[^>]+>/g, "").slice(0, 60) + "\n";
  if (!t.startsWith("<h3")) continue;
  const fin = t.indexOf("</h3>"), c = t.slice(fin + 5);
  o += "@" + (k || "?") + " " + t.slice(0, fin).replace(/<(a|button)[\s\S]*?<\/\1>|<[^>]+>/g, "").split("—")[0].trim() + "\n";
  const lis = [...c.matchAll(/<li>((?:(?!<li>|<ul)[\s\S])*)/g)].map(x => x[1]).filter(x => x.replace(/<[^>]+>/g, "").trim());
  const txt = s => s.replace(/<span class="q[^>]*>[^<]*<\/span>|<span class="(r|om)">[^<]*<\/span>/g, "").replace(/<span class="(ex|as|e)">([^<]*)<\/span>/g, "[$2]").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  lis.forEach((l, i) => o += i + "| " + txt(l) + "\n");
  (c.match(/<table[\s\S]*?<\/table>/g) || []).forEach(tb => o += "TABLA " + [...tb.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => txt(r[0])).join(" / ") + "\n");
}
fs.writeFileSync(process.argv[2], o); console.log(o.length);
