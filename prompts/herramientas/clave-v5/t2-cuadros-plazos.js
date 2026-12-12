/* «CUADROS» y «PLAZOS Y CIFRAS» (no cuentan como páginas), ESQUEMÁTICOS y hechos con las propias listas del resumen del compañero (tmp-tN/resumen-bloques.json,
   que deja t1-resumen.js): nada redactado de nuevo, colores nuestros.
   - CUADROS: cada lista de su resumen (cabecera + elementos) como una tarjeta de fichas: se lee de un vistazo.
   - PLAZOS Y AUTORIDADES: una fila por asunto con el plazo/cifra/mayoría y quién lo hace, extraídos literalmente de su línea (para leer en 3 minutos).
   node t1-cuadros-plazos.js [tema=1]  (último de la cadena)                                                                                   */
const fs = require("fs"); const TEMA = process.argv[2] || "2", P = "repaso-t" + TEMA + "-esquema-clave-nuevo.html", TMP = "tmp-t" + TEMA;
const NOMBRE = { 2: { 1: "Ley 19/2003", 2: "Convenio CoE 196", 3: "Ley 10/2010", 4: "Convención de Palermo", 5: "Protocolo de trata", 6: "Protocolo de migrantes", 7: "Protocolo de armas de fuego" } }[TEMA] || {};   // ← por tema
let F = fs.readFileSync(P, "utf8"); const { colorea } = require("./colorea-compa.js")(F);
const B = JSON.parse(fs.readFileSync(TMP + "/resumen-bloques.json", "utf8"));
const donde = t => (NOMBRE[t.norma] || "Norma " + t.norma) + (t.proto ? " · Prot. " + t.proto : "") + (/^disp/.test(t.art) ? " · " + t.art : " · art. " + t.art);
const limpia = s => s.replace(/\s+/g, " ").replace(/\s*:\s*$/, "").trim();
// ---------- CUADROS ----------
const titulo = b => { const h = limpia(b.head); const corto = h.split(/\s+/).length <= 4 || /^(Nombre de la persona|Compuesta por)/i.test(h); return corto && b.prev ? limpia(b.prev).split(/[,:.]/)[0].split(/\s+/).slice(0, 6).join(" ") + " — " + h : h; };
const cuadros = B.filter(b => b.items.length >= 3 && b.items.length <= 30).map(b => '<div class="cuad"><div class="cuad-t">' + colorea(titulo(b)) + '</div><div class="cuad-i">' + b.items.map(x => '<span class="sb">' + colorea(x) + "</span>").join("") + '</div><div class="cuad-d">' + donde(b.t) + "</div></div>").join("\n");
// ---------- PLAZOS Y AUTORIDADES ----------
const NUMP = "(?:\\d+|UN|UNA|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ|DOCE|QUINCE|VEINTE|TREINTA|SESENTA|SETENTA|CIENTO OCHENTA)";
const PL = new RegExp("(?:" + NUMP + "\\s+(?:D[IÍ]AS|MESES|MES|AÑOS|AÑO|HORAS|SEMANAS|JUECES|INSTRUMENTOS|CANDIDATOS|MIEMBROS|ESTADOS(?: PARTE)?|TERCERAS PARTES)|DOS TERCIOS|MAYOR[IÍ]A (?:ABSOLUTA|SIMPLE|QUE SE ESTABLEZCA)|UNANIMIDAD|TR[IÍ]GESIMO D[IÍ]A|PLAZO (?:NO INFERIOR A|M[AÁ]XIMO DE|DE) " + NUMP + "(?: [A-ZÁÉÍÓÚñ]{3,})?|UN MES|UN AÑO)", "gi");
const AU = /(?<![\p{L}])[A-ZÁÉÍÓÚÑ]{3,}(?:\s+(?:DE|DEL|LA|LAS|LOS|EL|Y|EN|A|AL|POR|CON|SU|O|[A-ZÁÉÍÓÚÑ]{3,}))*(?![\p{L}])/gu;
const AUK = /(MINISTERIO|MINISTRO|JUEZ|JUZGADO|SALA|FISCAL|GOBIERNO|CONSEJO|COMIT[EÉ]|ASAMBLEA|SECRETARI[OA]|TRIBUNAL|CORTE|PRESIDENTE|AUDIENCIA|PLENO|COLEGIO|PARLAMENT|ABOGADO|AGENTE|AUTORIDAD|MAGISTRADO|[OÓ]RGANO|COMISI[OÓ]N|EUROPOL|EUROJUST|FRONTEX|MESA\b)/;
const uniq = a => { const v = new Set(); return a.filter(x => { const k = x.toLowerCase(); return v.has(k) ? false : v.add(k); }); };
const filas = []; for (const b of B) { const txt = b.head + " " + b.items.join(" "); const pl = uniq([...txt.matchAll(PL)].map(m => limpia(m[0]))); if (!pl.length) continue;
  const au = uniq([...txt.matchAll(AU)].map(m => limpia(m[0].replace(/(\s+(?:DE|DEL|LA|LAS|LOS|EL|Y|EN|A|AL|POR|CON|SU|O))+$/, ""))).filter(x => AUK.test(x) && x.length < 60)).slice(0, 5);
  const asunto = limpia(b.head.split(/[,:.]/)[0]).split(/\s+/).slice(0, 8).join(" ").replace(/\s+(de|del|la|las|los|el|por|su|a|al|en|y|o|con|que)$/i, ""); filas.push({ asunto, pl, au, t: b.t }); }
const tabla = '<table class="plz">\n<tr><th style="width:27%">Asunto</th><th style="width:34%">Plazo · cifra · mayoría</th><th>Quién</th></tr>\n' + filas.map(f => "<tr><td><strong>" + colorea(f.asunto) + '</strong><div class="cuad-d">' + donde(f.t) + "</div></td><td>" + f.pl.map(x => '<span class="sb">' + colorea(x) + "</span>").join("") + "</td><td>" + f.au.map(x => '<span class="sb">' + colorea(x) + "</span>").join("") + "</td></tr>").join("\n") + "\n</table>";
const CSS = ".cuad{display:inline-block;vertical-align:top;width:calc(50% - 10px);margin:5px;border:2px solid #17324d;border-radius:8px;background:#fff;break-inside:avoid}.cuad-t{background:#17324d;color:#fff;font-weight:800;padding:5px 8px;border-radius:5px 5px 0 0}.cuad-t,.cuad-t b,.cuad-t span{color:#fff!important}.cuad-t b,.cuad-t span.cua{background:transparent!important;box-shadow:none!important;border:0!important;border-bottom:3px solid #fff;border-radius:0!important;padding:0 1px}.cuad-t b.y{border-bottom-color:#f4ef75}.cuad-t b.o{border-bottom-color:#f5a97a}.cuad-t b.p{border-bottom-color:#d49be0}.cuad-t b.v{border-bottom-color:#8fdc96}.cuad-t b.n{border-bottom-color:#7fd0ff}.cuad-t span.cua{border-bottom-color:#ff8a8a}.cuad-i{padding:6px 8px}.cuad-d{font:600 10px system-ui;color:#5b6b7c;margin-top:2px;padding:0 8px 4px}.plz .cuad-d{padding:0}table.plz{border-collapse:collapse;width:100%}table.plz td,table.plz th{border:1px solid #c9d3df;padding:5px 7px;vertical-align:top}table.plz th{background:#17324d;color:#fff}@media(max-width:760px){.cuad{width:100%}}";
F = F.replace(/<h2>CUADROS · para repasar y comparar<\/h2>[\s\S]*?(?=<h2>PLAZOS Y)/, () => "<h2>CUADROS · para repasar y comparar</h2>\n" + cuadros + "\n");
F = F.replace(/<h2>PLAZOS Y [^<]*<\/h2>[\s\S]*?(?=<div class="qa")/, () => "<h2>PLAZOS Y AUTORIDADES · para leer en 3 minutos</h2>\n" + tabla + "\n\n");
if (!/\.cuad\{/.test(F)) F = F.replace("</style></head>", () => CSS + "</style></head>");
fs.writeFileSync(P, F); console.log("cuadros", B.filter(b => b.items.length >= 3 && b.items.length <= 30).length, "| filas de plazos y autoridades", filas.length);
