// Monta un lote (formato oficiales-seras-*.js) desde un fichero de respuestas.
// Uso: node bl.js <rall.json> <respuestas.js> <salida.json>
// respuestas.js exporta { d: [[i, 'C', 't:idPárrafo[+idPárrafo…]', 'explicación', [[buscar, poner]…]?]…], fuera: {i: 'motivo'} }
//   los ids de párrafo salen de p.js / ver.js ([tema:id]); varios párrafos separados por «+».
const fs = require('fs'), path = require('path');
const A = require('./ans.js');
const banco = require('./banco.js')();
const [rf, af, out] = process.argv.slice(2);
const J = JSON.parse(fs.readFileSync(rf, 'utf8')).nuevas;
const D = require(path.resolve(af));
const LIST = /^([a-zñ]\)|[ivx]+\)|[-•·])\s?/;
const JUNK = [/TOMO \d+ T\d+ [A-ZÁÉÍÓÚÑ ,]{6,}/g, /TEMARIO DE ASCENSO A OFICIAL/g, /ejemplo de subrayado/gi, /\d{0,3} ?\|? ?Todos los derechos reservados\.? ?© ?academiaprefortia\.(com|es)( ?\| ?\d+)?/g, /©? ?academiaprefortia\.(com|es)/g];
const quitaArt = t => t.replace(/^Art[ií]culo\s+(?:\d+(?:\s+(?:bis|ter|quater))?|[a-záéíóú]+(?:\s+y\s+[a-záéíóú]+|\s+[a-záéíóú]+)?)\s*\.\s*/i, '');
const limp0 = t => JUNK.reduce((a, r) => a.replace(r, ' '), t);
const limp = t => quitaArt(limp0(t)).replace(/=====PAG \d+ ?=====/g, '').replace(/[\x00-\x08\x0b-\x1f\x7f­]/g, '').replace(/\s+/g, ' ').replace(/([a-záéíóú])- (?=[a-záéíóú])/g, '$1').replace(/\bR\d{1,2}\b ?/g, '').replace(/^ART[ÍI]CULO \d+\.[^a-z]*?(?=\d+\. |[A-ZÁÉÍÓÚ][a-záéíóú])/, '').replace(/(^|[.:;»)] |\b\d+\. )([B-DF-HJ-NP-TV-XZ]|[EAOU](?= [bcdfghjklmnpqrstvwxz]{1,2}[a-záéíóú])) (?=[a-záéíóúñ])/g, '$1$2').replace(/ ([,.;:])/g, '$1').trim();
// apartado (norma) de cada prefijo según el banco
const apar = {}; for (const [t, a] of Object.entries(banco)) for (const q of a) { const p = q.pregunta.split(/[.:?]/)[0].slice(0, 45).toLowerCase(); (apar[p + '|' + t] = apar[p + '|' + t] || {})[q.apartado] = ((apar[p + '|' + t] || {})[q.apartado] || 0) + 1; }
function aparDe(en, t) { const p = en.split(/[.:?]/)[0].slice(0, 45).toLowerCase(); const m = apar[p + '|' + t]; if (m) return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; const k = Object.keys(apar).find(x => x.endsWith('|' + t) && x.slice(0, 25) === p.slice(0, 25)); return k ? Object.entries(apar[k]).sort((a, b) => b[1] - a[1])[0][0] : null; }
function bloque(t, id) {
  const L = A.corpus(t).lines; const f = L[id].f;
  const lst = k => k >= 0 && k < L.length && L[k].f === f && LIST.test(L[k].l);
  const ini = k => lst(k) && /^(a\)|i\))/.test(L[k].l);
  let a = id, b = id;
  if (lst(id)) {
    let s0 = id; while (!ini(s0) && lst(s0 - 1)) s0--;
    a = (s0 > 0 && L[s0 - 1].f === f && !lst(s0 - 1)) ? s0 - 1 : s0;
    b = s0; while (lst(b + 1) && !ini(b + 1)) b++;
  } else if (lst(id + 1) && ini(id + 1)) {
    b = id + 1; while (lst(b + 1) && !ini(b + 1)) b++;
  }
  let txt = limp(L.slice(a, b + 1).map(x => x.l).join(' ')); 
  return { a, b, txt, f };
}
const U = { uno: 1, primero: 1, dos: 2, segundo: 2, tres: 3, tercero: 3, cuatro: 4, cuarto: 4, cinco: 5, quinto: 5, seis: 6, sexto: 6, siete: 7, séptimo: 7, ocho: 8, octavo: 8, nueve: 9, noveno: 9, diez: 10, décimo: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciséis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidós: 22, veintitrés: 23, veinticuatro: 24, veinticinco: 25, veintiséis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100 };
function numEs(w) { w = w.toLowerCase().trim(); if (/^\d+/.test(w)) return w; const ps = w.split(/\s+y\s+|\s+/); let t = 0; for (const x of ps) { if (U[x] === undefined) return null; t += U[x]; } return String(t); }
function articulo(t, id) {
  const L = A.corpus(t).lines;
  for (let k = id; k >= Math.max(0, id - 60); k--) {
    const m = L[k].l.match(/^Art[ií]culo\s+(\d+(?:\s+(?:bis|ter|quater))?)/i); if (m) return m[1];
    const w = L[k].l.match(/^Art[ií]culo\s+([a-záéíóú]+(?:\s+y\s+[a-záéíóú]+|\s+[a-záéíóú]+)?)\s*\./i); if (w) { const n = numEs(w[1]); if (n) return n; }
    if (L[k].f !== L[id].f) break;
  }
  return null;
}
const salida = [];
const errs = [];
for (const [i, letra, refs, exp, fixes] of D.d) { try {
  const q = J[i]; if (!q) throw new Error('sin pregunta ' + i);
  const ocr = t => t.replace(/([a-záéíóúñ])\. (?=[a-záéíóúñ])/g, '$1, ').replace(/\bLOS\b(?= [a-záéíóú])/g, 'Los').replace(/\bOtra\b(?= [a-z]+,)/g, 'otra').replace(/ 0 (?=[a-záéíóú])/g, ' o ').replace(/\bIJnidas\b/g, 'Unidas').replace(/\bintemacional/g, 'internacional').replace(/\bIntemacional/g, 'Internacional').replace(/\bdc\b/g, 'de').replace(/\bcl\b(?= [a-záéíóú])/g, 'el').replace(/[-]$/, '.');
  let en = ocr(q.en), op = q.op.map(ocr);
  for (const [a, b] of fixes || []) { let n = 0; if (en.includes(a)) { en = en.split(a).join(b); n++; } op = op.map(o => { if (o.includes(a)) { n++; return o.split(a).join(b); } return o; }); if (!n) console.log('AVISO fix sin efecto', i, a); }
  const bs = refs.split('+').map(r => { if (r.startsWith('L:')) { const [tx, ar] = r.slice(2).split('|'); return { t: 26, txt: tx.trim(), art: ar || '', f: 'mio' }; } if (r.startsWith('C:')) { const c = require('./cit.js')(r.slice(2)); return { t: /^T/.test(r.slice(2)) ? 3 : 1, txt: limp(c.txt), art: c.art + (c.ap ? '.' + c.ap : ''), f: 'cit' }; } let t, id; if (r.includes('~')) { t = r.split('~')[0]; const sub = A.norm(r.slice(t.length + 1)); const L = A.corpus(t).lines; const hs = L.map((x, k) => x.n.includes(sub) ? k : -1).filter(k => k >= 0); if (!hs.length) throw new Error('no hallado ' + i + ' ' + r); if (hs.length > 1) console.log('AVISO varios (' + hs.length + ') ' + i + ' ' + r); id = hs[0]; } else { [t, id] = r.split(':'); id = +id; } return { t: +t, ...bloque(t, id), art: articulo(t, id) }; });
  const t = bs[0].t; let norma = aparDe(q.en, t) || '?'; const OVR = { 12: 'General / Gobierno y Administración', 13: 'Ley 29/1998, de 13 de julio, reguladora de la Jurisdicción Contencioso-administrativa', 19: 'General / Derecho Penal - Parte Especial', 20: 'General / Derecho Procesal Penal', 23: 'General / Seguridad Privada' }; if (OVR[t]) norma = OVR[t]; if (t === 10) norma = (+bs[0].art <= 16) ? 'Título Preliminar: Normas Jurídicas, su Aplicación y Eficacia' : 'De las Personas';
  const arts = bs.map(b => b.art).filter((v, k, a) => v && a.indexOf(v) === k);
  const lila = (arts.length ? arts.map(x => 'Art. ' + x).join(' y ') + ' · ' : '') + norma;
  const rojo = bs.map((b, k) => ((k > 0 && bs[k - 1].art === b.art) ? ' ' : (k > 0 ? '<br>' : '') + (bs.length > 1 && b.art ? 'Art. ' + b.art + '. ' : '')) + b.txt).filter((v, k, a2) => a2.indexOf(v) === k).join('');
  salida.push({ lote: path.basename(af), i, v: q.v, t, pregunta: en, opciones: op.map(o => /[.:?;…»")]$/.test(o) ? o : o + '.'), correcta: 'ABCD'.indexOf(letra), lila, rojo, exp, apartado: norma, refs: bs.map(b => ({ t: b.t, art: b.art, f: b.f })) });
 } catch (e) { errs.push(e.message); } }
if (errs.length) console.log('ERRORES: ' + errs.join(' || '));
fs.writeFileSync(out, JSON.stringify(salida, null, 1));
let tx = ''; for (const s of salida) tx += `\n#${s.i} T${s.t} [${s.lila}] ${s.pregunta.slice(0, 80)}\n R: ${s.opciones[s.correcta].slice(0, 120)}\n C(${s.rojo.length}): ${s.rojo.slice(0, 260)} … ${s.rojo.slice(-90)}\n`;
fs.writeFileSync(out.replace(/\.json$/, '-citas.txt'), tx);
console.log('preguntas', salida.length, 'sin norma', salida.filter(s => s.apartado === '?').length);
