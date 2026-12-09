/* Limpieza del 4.5 leído del escaneado: títulos, comienzos de frase perdidos y errores típicos del OCR. */
const fs = require("fs");
const S = JSON.parse(fs.readFileSync("prompts/herramientas/clave-v5/t45-secciones.json", "utf8"));
const TITULOS = ["Considerandos (preámbulo)", "Objeto y ámbito de aplicación", "Referencias al Reglamento (UE) 2024/1348", "Definiciones", "Procedimiento fronterizo de retorno", "Internamiento", "Cuadro: regla general del procedimiento fronterizo de retorno", "Cuadro: plazos y condiciones", "Situaciones de crisis: excepciones", "Disposiciones procedimentales (crisis)", "Disposiciones específicas y garantías", "Modificación del Reglamento (UE) 2021/1148", "Impugnación por autoridades públicas", "Cómputo de los plazos", "Seguimiento y evaluación", "Entrada en vigor y aplicación"];
/* primera palabra(s) que el OCR dejó pegadas al rótulo */
const INICIO = { 3: ["los efectos", "A los efectos"], 5: ["internamiento solo", "El internamiento solo"], 10: ["Estado miembro que", "El Estado miembro que"], 12: ["presente Reglamento", "El presente Reglamento"], 14: ["más tardar", "A más tardar"], 15: ["presente Reglamento", "El presente Reglamento"] };
const ERR = [[/\bE[I!l]\b/g, "El"], [/\be[Il]\b/g, "el"], [/\bdei\b/g, "del"], [/\bRegiamento\b|\bReglarruetxto\b|\bReglamentp\b/g, "Reglamento"], [/\bintemamiento\b/g, "internamiento"], [/\bfrontert\?o\b|\bfrontenzo\b|\bfronterizo\?\b/g, "fronterizo"], [/\b10 sucesivo\b/g, "lo sucesivo"], [/\bcns;s\b/g, "crisis"], [/\béctuar\b/g, "efectuar"], [/\bios\b/g, "los"], [/\bfa Unión\b/g, "la Unión"], [/\beo el\b/g, "en el"], [/presente\.Reglamento/g, "presente Reglamento"], [/\bdei\b/g, "del"], [/\bia\b(?= [a-z])/g, "la"], [/\bde fa\b/g, "de la"], [/\bsolicitucl\b/g, "solicitud"]];
const clean = (h, i, k) => {
  for (const [a, b] of ERR) h = h.replace(a, b);
  if (k === 0 && INICIO[i]) { const [a, b] = INICIO[i]; h = h.replace(new RegExp("^((?:<b[^>]*>)?)" + a.replace(/ /g, "(?:</b>)? ?(?:<b[^>]*>)?"), "i"), "$1" + b); }
  return h;
};
module.exports = S.map((s, i) => ({ titulo: TITULOS[i] || s.titulo, frases: s.frases.map((f, k) => clean(f, i, k)) }));
