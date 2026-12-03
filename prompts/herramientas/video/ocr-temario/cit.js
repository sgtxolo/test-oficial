const { arts, lineas, limpia } = require('./temario.js');
const EXTRA = {};
function preambulo(){throw new Error('pre')}
const cache = {};
function cita(ref) {
  const n = ref.slice(0, ref.indexOf(' ')), a = ref.slice(ref.indexOf(' ') + 1);
  if (EXTRA[ref]) return { n, art: a.split('.')[0], ap: null, txt: EXTRA[ref] };
  if (/^pre/.test(a)) return { n, art: 'pre', txt: preambulo(n, +a.slice(3)) };
  cache[n] = cache[n] || arts(n);
  const [art, ap] = a.replace('_', ' ').split('.');
  const x = cache[n][art]; if (!x) throw new Error('sin artículo ' + ref);
  let t = x.txt;
  if (ap) {
    const marcas = []; let desde = 0;
    for (let k = 1; k < 40; k++) { const re = /^T/.test(n) ? new RegExp('(^| )' + k + '\\. (?=[A-ZÁÉÍÓÚ])', 'g') : new RegExp('(^|[.:;»)] )' + k + '\\. ?(?=\\S)', 'g'); re.lastIndex = desde; const m = re.exec(t); if (!m) break; marcas.push(m.index + m[1].length); desde = m.index + m[0].length; }
    const k = +ap - 1; if (marcas[k] === undefined) throw new Error('sin apartado ' + ref);
    t = t.slice(marcas[k], marcas[k + 1]).trim();
  }
  if (/^T[F]?UE/.test(n)) t = t.replace(/ T3 TRATADOS DELA? UNIÓN EUROPEA\.?(?= [a-záéíóú])/g, '').split(/ (?:T3 TRATADOS|VALORES DE RESPETO|La DELIMITACIÓN de|EL FUNCIONAMIENTO DE|EL CONSEJO PREVIA|EL CONSEJO EUROPEO PRESIDENTE|EL CONSEJO EUROPEO POR |PARLAMENTO EUROPEO FUNCIONES|Parlamento Europeo FUNCIÓN|MAYORÍA CUALIFICADA)/)[0].replace(/\bApetición/g, 'A petición').replace(/\bApropuesta/g, 'A propuesta').replace(/\bAtal fin/g, 'A tal fin').replace(/\bAefectos/g, 'A efectos').replace(/ yserá /g, ' y será ').trim();
  return { n, art, ap: ap || null, txt: t };
}

module.exports = cita;
