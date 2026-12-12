/* Colores del compañero con NUESTROS colores: léxico de frases coloreadas del propio esquema (una palabra = un color) + TODAS las mayúsculas
   (plazo/cifra azul, autoridad verde, resto amarillo) + recuadro de negaciones.   const { colorea, esc } = require("./colorea-compa.js")(htmlDelEsquema) */
module.exports = function (F) {
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cnt = {}; for (const m of F.matchAll(/(?:<b class="([yopvn])">[^<]+<\/b>\s*){1,12}/g)) { const cls = m[1]; const frase = [...m[0].matchAll(/<b class="[yopvn]">([^<]+)<\/b>/g)].map(x => x[1].trim()).join(" ").toLowerCase().replace(/[,.;:]+$/, ""); if (frase.length < 3 || /^\d+$/.test(frase)) continue; (cnt[frase] = cnt[frase] || {})[cls] = (cnt[frase][cls] || 0) + 1; }
const lex = Object.entries(cnt).map(([f, c]) => [f, Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]]).filter(([f]) => f.length >= 4 || /^[a-záéíóú]{3}$/.test(f) && false);
lex.sort((a, b) => b[0].length - a[0].length);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); const mapa = new Map(lex); const reLex = lex.length ? new RegExp("(?<![\\p{L}\\d])(" + lex.map(x => reEsc(x[0])).join("|") + ")(?![\\p{L}\\d])", "giu") : null;
const AUT = /(MINISTERIO|MINISTRO|JUEZ|JUZGADO|SALA|FISCAL|GOBIERNO|CONSEJO|COMIT[EÉ]|ASAMBLEA|SECRETARI[OA]|TRIBUNAL|CORTE|PRESIDENTE|AUDIENCIA|PLENO|COLEGIO|PARLAMENT|ESTADOS?\b|ABOGADO|AGENTE|AUTORIDAD|MIEMBROS?\b|REPRESENTANTES?|MAGISTRADOS?|[OÓ]RGANO|COMISI[OÓ]N|UNI[OÓ]N|EUROPOL|EUROJUST|FRONTEX|MESA\b|PARTES?\b)/;
const PLA = /(D[IÍ]AS?\b|MESES|\bMES\b|A[ÑN]OS?\b|HORAS?\b|SEMANAS?|TERCIOS|MAYOR[IÍ]A|UNANIMIDAD|PLAZO|INSTRUMENTOS|JUECES|CUARTAS|^\d|\d$)/;
const colorea = t => { let h = esc(t); if (reLex) h = h.replace(reLex, (m) => '<b class="' + (mapa.get(m.toLowerCase()) || "y") + '">' + m + "</b>");
  // negaciones y límites
  let dentro = 0; h = h.split(/(<[^>]+>)/).map(seg => { if (/^<\/(b|span)>/.test(seg)) { dentro = Math.max(0, dentro - 1); return seg; } if (/^<(b|span)\b/.test(seg)) { dentro++; return seg; } if (/^</.test(seg) || dentro) return seg;
    return seg.replace(/(?<![\p{L}\d])(sin perjuicio|no|ni|salvo|únicamente|solo|solamente|siempre que|además|mínimo|máximo|exceder|todos)(?![\p{L}\d])/giu, '<span class="cua">$1</span>')
      // MAYÚSCULAS del compañero = importante: siempre con color (plazo/cifra azul, autoridad verde, el resto amarillo)
      .replace(/(?<![\p{L}\d])((?:[A-ZÁÉÍÓÚÑ]{2,}|\d+)(?:\s+(?:DE|DEL|LA|LAS|LOS|EL|Y|EN|A|AL|POR|CON|SU|O|[A-ZÁÉÍÓÚÑ]{2,}|\d+))*)(?![\p{L}\d])/gu, (m) => { const r = m.replace(/(\s+(?:DE|DEL|LA|LAS|LOS|EL|Y|EN|A|AL|POR|CON|SU|O))+$/, ""); const resto = m.slice(r.length); if (/^(NO|NI|SIN)$/.test(r)) return '<span class="cua">' + r + "</span>" + resto; const c = PLA.test(r) ? "n" : AUT.test(r) ? "v" : "y"; return '<b class="' + c + '">' + r + "</b>" + resto; }); }).join("");
  return h; };
  return { colorea, esc };
};
