/* T2: utilidades (sin inventario de R: no se han leído las 348 imágenes una a una; la etiqueta « · R» no se pone).
   NORMA: a=Ley 19/2003, b=Convenio 196, c=Ley 10/2010, d=Palermo, e=Trata, f=Migrantes, g=Armas. */
const ALL = "all";
const NORMA = t => /^2\.1/.test(t) ? "ley19" : /^2\.2/.test(t) ? "conv196" : /^2\.3/.test(t) ? "ley10" : /^2\.4/.test(t) ? "palermo" : /^2\.5/.test(t) ? "trata" : /^2\.6/.test(t) ? "migrantes" : /^2\.7/.test(t) ? "armas" : null;
const txt = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
function artsDe(titulo) {
  let head = txt(titulo).split(" — ")[0].replace(/\s*·.*$/, "");
  if (/^Pre[aá]mbulo/i.test(head)) return ["pre"];
  if (!/^Art[ií]culos?\s/i.test(head)) return [];
  head = head.replace(/^Art[ií]culos?\s/i, "").replace(/art[ií]culo\s/gi, "");
  const out = []; head = head.replace(/(\d+)\s+a\s+(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b; i++) out.push(String(i)); return " "; });
  for (const m of head.matchAll(/(\d+)(?:\s+(bis|ter))?/g)) out.push(m[1] + (m[2] || ""));
  return out;
}
const tieneR = () => false;
module.exports = { INV: {}, NORMA, artsDe, tieneR, txt };
