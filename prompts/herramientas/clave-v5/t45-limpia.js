/* Limpieza del 4.5 leído del escaneado: títulos, comienzos de frase perdidos y errores típicos del OCR. */
const fs = require("fs");
const S = JSON.parse(fs.readFileSync("prompts/herramientas/clave-v5/t45-secciones.json", "utf8"));
const TITULOS = ["Considerandos (preámbulo)", "Objeto y ámbito de aplicación", "Referencias al Reglamento (UE) 2024/1348", "Definiciones", "Procedimiento fronterizo de retorno", "Internamiento", "Cuadro: regla general del procedimiento fronterizo de retorno", "Cuadro: plazos y condiciones", "Situaciones de crisis: excepciones", "Disposiciones procedimentales (crisis)", "Disposiciones específicas y garantías", "Modificación del Reglamento (UE) 2021/1148", "Impugnación por autoridades públicas", "Cómputo de los plazos", "Seguimiento y evaluación", "Entrada en vigor y aplicación"];
/* primera palabra(s) que el OCR dejó pegadas al rótulo */
const INICIO = { 3: ["los efectos", "A los efectos"], 5: ["internamiento solo", "El internamiento solo"], 10: ["Estado miembro que", "El Estado miembro que"], 12: ["presente Reglamento", "El presente Reglamento"], 14: ["más tardar", "A más tardar"], 15: ["presente Reglamento", "El presente Reglamento"] };
const ERR = [[/\bE[I!l]\b/g, "El"], [/\be[Il]\b/g, "el"], [/\bdei\b/g, "del"], [/\bRegiamento\b|\bReglarruetxto\b|\bReglamentp\b/g, "Reglamento"], [/\bintemamiento\b/g, "internamiento"], [/\bfrontert\?o\b|\bfrontenzo\b|\bfronterizo\?\b/g, "fronterizo"], [/\b10 sucesivo\b/g, "lo sucesivo"], [/\bcns;s\b/g, "crisis"], [/\béctuar\b/g, "efectuar"], [/\bios\b/g, "los"], [/\bfa Unión\b/g, "la Unión"], [/\beo el\b/g, "en el"], [/presente\.Reglamento/g, "presente Reglamento"], [/\bdei\b/g, "del"], [/\bia\b(?= [a-z])/g, "la"], [/\bde fa\b/g, "de la"], [/\bsolicitucl\b/g, "solicitud"],
  /* revisión 10/12: errores de OCR vistos al repasar el 4.5 frase a frase */
  [/\bpbjetjvo\b/g, "objetivo"], [/\btos\b/g, "los"], [/\b[Ee]as\b/g, "las"], [/\btas\b/g, "las"], [/\bias\b/g, "las"], [/\bei\b/g, "el"], [/\bej\b/g, "el"],
  [/\bretomo\b/g, "retorno"], [/\bretome\b/g, "retorne"], [/\bdirec\wiva\b/gi, "directiva"], [/\binternamiefr\b/g, "internamiento"], [/\bfacilitart\b/g, "facilitar"],
  [/\bpaises\b/g, "países"], [/\bcuaiquier\b/g, "cualquier"], [/\bnecesanas\b/g, "necesarias"], [/\beiecución\b/g, "ejecución"], [/\bolazo\b/g, "plazo"],
  [/\bresoectivamente\b/g, "respectivamente"], [/\bqarantizar\b/g, "garantizar"], [/\bacciónt\b/g, "acción,"], [/\baltemativas\b/g, "alternativas"], [/\bintemados\b/g, "internados"],
  [/\bimposibilíte\b/g, "imposibilite"], [/\bSituaciMies\b/g, "Situaciones"], [/\bsituacimies\b/g, "situaciones"], [/\bdefinicionest\b/g, "definiciones,"], [/\bexpulsiónr\b/g, "expulsión y"],
  [/\binduirá\b/g, "incluirá"], [/\bcuestion\b/g, "cuestión"], [/\bartícu- 10 1 1\b/g, "artículo 11"], [/\bartícu(?:ios|-)\b/g, "artículos"], [/\btal como 10 regule\b/g, "tal como lo regule"],
  [/\b1 2 de diciembre\b/g, "12 de diciembre"], [/\b2021\/1 148\b/g, "2021/1148"], [/\bartículos 1 9 y 20\b/g, "artículos 19 y 20"], [/\b8 a 1 1\b/g, "8 a 11"], [/\bartículo 1 1\b/g, "artículo 11"], [/(\d) ,/g, "$1,"],
  [/^((?:<b[^>]*>)?)Estados miem- ?/i, "$1"], [/\bcon los bros y con\b/g, "con los Estados miembros y con"], [/\bDELA UNIóN MEDIDAS TRANSITORIAS\./g, "Medidas transitorias:"], [/^((?:<b[^>]*>)?)DELA /, "$1"], [/\bdela\b/g, "de la"],
  [/CONSEJO LA UNIÓN/g, "CONSEJO DE LA UNIÓN"], [/\bPor 10 tanto\b/g, "Por lo tanto"], [/\ben 10 que\b/g, "en lo que"], [/\b[dD]irectiva\b/g, "Directiva"], [/11 5\/CE/g, "115/CE"], [/\bT FUE\b/g, "TFUE"],
  [/(?<![\p{L}])éctuar(?![\p{L}])/gu, "efectuar"], [/(?<![\p{L}])induirá(?![\p{L}])/gu, "incluirá"], [/(?<![\p{L}])direcüva(?![\p{L}])/gu, "Directiva"], [/\blos bros\b/g, "los Estados miembros"], [/\b10 (dispuesto|anterior|siguiente|previsto|establecido)\b/g, "lo $1"],
  [/(?<![\d\/])\b10 (?!días|semanas|meses|años|horas|de |por |millones|y )(?=[a-záéíóú])/g, "lo "],
  [/\b10((?:<\/b>)?) regule\b/g, "lo$1 regule"],
  [/\b7 r apartados/g, "7, apartados"], [/\bentregara\b/g, "entregar a"], [/«1 1\)/g, "«11)"],
  /* apartado de referencias al Reglamento 2024/1348: el OCR dejó la frase desordenada */
  [/^<b>2024\/1348\.<\/b> 2024\/1348, las referencias del <b>En<\/b> el <b>caso de<\/b> los (.*?) por el Reglamento \(UE\) <b class="y">presente Reglamento<\/b> a las /, '<b>En</b> el <b>caso de</b> los $1 por el Reglamento (UE) 2024/1348, las referencias del <b class="y">presente Reglamento</b> a las ']];
const clean = (h, i, k) => {
  for (const [a, b] of ERR) h = h.replace(a, b);
  if (k === 0 && INICIO[i]) { const [a, b] = INICIO[i]; h = h.replace(new RegExp("^((?:<b[^>]*>)?)" + a.replace(/ /g, "(?:</b>)? ?(?:<b[^>]*>)?"), "i"), "$1" + b); }
  return h;
};
module.exports = S.map((s, i) => ({ titulo: TITULOS[i] || s.titulo, frases: s.frases.map((f, k) => clean(f, i, k)) }));
