// Completa los enlaces al esquema y al subrayado de las preguntas de T3, T5, T7 y T8 que no los tenían (28/11/2026). Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/enlaces-t3-t5-t7-t8-resto.js
// En el T5 las preguntas «fuera del resumen» (no están en el PDF subrayado) se quedan sin pieza.
const fs = require('fs');
const E = require('./enlaces-t3-t5-t7-t8-lib.js');
const w = {}; const lee = f => new Function('window', fs.readFileSync(f, 'utf8'))(w);
lee('esquemas-datos/fuera-resumen-t5.js');
const REG = {
  3: [['TFUE', /funcionamiento|TFUE/i], ['TUE', /./]],
  5: [['EUR', /eurodac|2024\/1358|603\/2013/i], ['CV', /c[oó]digo de visados|810\/2009/i], ['VIS', /\bVIS\b|767\/2008|informaci[oó]n de visados/i], ['SIS', /./]],
  7: [['LOH', /1\/1982|honor|propia imagen/i], ['LOTC', /./]],
  8: [['LOPJ', /./]],
};
const norma = (t, q) => { for (const s of [q.apartado || '', (q.explicacion || '').replace(/<[^>]+>/g, ' '), q.pregunta]) for (const [n, r] of REG[t]) if (r.source !== '.' && r.test(s)) return n; return REG[t][REG[t].length - 1][0]; };
const artDe = q => { for (const s of [(q.explicacion || '').replace(/<[^>]+>/g, ' '), q.pregunta]) { const m = s.match(/(?:art(?:[ií]culos?|s?\.)|Art\.)\s*(\d+(?:\s*(?:bis|ter|qu[aá]ter|quinquies|sexies|septies|octies|nonies|decies|undecies|duodecies|terdecies|quindecies))?)/i); if (m) return m[1].toLowerCase().replace(/(\d)\s*([a-z])/, '$1 $2'); } return ''; };
const MP = 'esquemas-datos/mapa-preguntas.js';
for (const t of [3, 5, 7, 8]) {
  let mp = fs.readFileSync(MP, 'utf8');
  const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`; const mf = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {};
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {};
  const DS = `expres-subrayado/datos-t${t}.js`; let ds = fs.readFileSync(DS, 'utf8');
  lee(DS); const S = w.EXSUB[t], ids = new Set(S.piezas.map(p => p.id));
  const us = E.unidades(t); let nPar = 0, nPz = 0; const sin = [], nuevasPz = [];
  for (const q of E.F.cargarPreguntas(t)) {
    const tienePar = mp.includes('"' + q.id + '":'), tienePz = ids.has(S.preg[q.id]);
    if (tienePar && tienePz) continue;
    const n = norma(t, q), a = artDe(q), refs = [{ n, art: a }];
    let u = null;
    if (!tienePar) {
      const r = E.enlaza(t, q, a ? refs : [{ n, art: '' }], q.explicacion); u = r.u;
      mf[q.id] = r.par; mp = mp.replace('window.MAPA_PREG={', () => `window.MAPA_PREG={"${q.id}":"${t}-${r.par}",`); nPar++;
    } else { const m = mp.match(new RegExp('"' + q.id + '":"' + t + '-(\\d+)')); u = m && us.find(x => +x.pid.split('-')[1] === +m[1]); }
    if (tienePz || (t === 5 && w.FUERA_RESUMEN[q.id])) continue;
    const art = a || (u && [...u.arts][0]) || '';
    const pz = E.pieza(t, [{ n: (u && u.norma) || n, art }]) || E.pieza(t, [{ n, art }]);
    if (pz && ids.has(pz)) { nuevasPz.push([q.id, pz]); nPz++; } else sin.push(q.id);
  }
  const viejas = new Set(Object.keys(S.preg));
  const k = ds.indexOf('"preg":{');
  for (const [id, pz] of nuevasPz) { pe[id] = pz; if (viejas.has(id)) ds = ds.replace(new RegExp('"' + id + '":"[^"]*"'), `"${id}":"${pz}"`); else ds = ds.slice(0, k + 8) + `"${id}":"${pz}",` + ds.slice(k + 8); }
  fs.writeFileSync(MP, mp); fs.writeFileSync(MF, JSON.stringify(mf, null, 1)); fs.writeFileSync(PE, JSON.stringify(pe, null, 1)); fs.writeFileSync(DS, ds);
  console.log('T' + t + ': esquema +' + nPar + ' · subrayado +' + nPz + ' · sin pieza ' + sin.length + ' ' + sin.slice(0, 8).join(' '));
}
