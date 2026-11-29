// Completa esquema (mapa-preguntas + mapa-fijo) y subrayado (datos-tN + preg-extra) de las preguntas de T11 y T12 que no los tengan (29/11/2026).
// Uso (desde la carpeta del proyecto): node prompts/herramientas/enlaces-t11-t12-resto.js. El preámbulo de la Ley 39/2015 no está en su temario subrayado.
// Idempotente. cwd = proyecto.
const fs = require('fs');
const E = require('./enlaces-t11-t12-lib.js');
const FUERA = '<b>Fuera de tu temario subrayado y fuera de tu temario esquemas.</b>';
const MP = 'esquemas-datos/mapa-preguntas.js';
for (const t of [11, 12]) {
  let mp = fs.readFileSync(MP, 'utf8');
  const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`; const mf = JSON.parse(fs.readFileSync(MF, 'utf8'));
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {};
  const DS = `expres-subrayado/datos-t${t}.js`; let ds = fs.readFileSync(DS, 'utf8');
  const S = E.piezas(t), ids = new Set(S.piezas.map(p => p.id));
  let nPar = 0, nPz = 0; const sin = [], flojas = [];
  for (const q of E.F.cargarPreguntas(t)) {
    const tienePar = mp.includes('"' + q.id + '":'), tienePz = ids.has(S.preg[q.id]);
    if (tienePar && tienePz) continue;
    const r = E.refDe(t, q);
    if (t === 11 && r.n === 'L39' && r.art === 'pre') { sin.push(q.id + ':L39pre'); continue; }   // el preámbulo de la Ley 39/2015 no está en su temario
    if (!tienePar) {
      const rojo = ((q.explicacion || '').match(/ref-concepto">([\s\S]*?)<\/span>/) || [])[1];
      const x = E.enlaza(t, q, r, rojo || q.explicacion); if (x.conf < 0.3) flojas.push(q.id + ':' + r.n + ' ' + r.art + ' ' + x.conf.toFixed(2));
      mf[q.id] = x.par; mp = mp.replace('window.MAPA_PREG={', () => `window.MAPA_PREG={"${q.id}":"${t}-${x.par}",`); nPar++;
    }
    if (!tienePz) {
      let pz = E.pieza(t, r);
      if (!pz) {   // sin artículo reconocible: la pieza de la ficha del esquema enlazada
        const m = mp.match(new RegExp('"' + q.id + '":"' + t + '-(\\d+)')); const u = m && E.unidades(t).find(u => +u.pid.split('-')[1] === +m[1]);
        const a = u && (u.cab.match(/^articulos? (\d+)/) || [])[1];
        const n = r.n || (u && u.norma);
        if (a && n) pz = E.pieza(t, { n, art: a });
        if (!pz && t === 12) pz = u && /disposici/.test(u.cab) ? 'a-fin' : (r.art === 'pre' ? 'a-pre' : null);
      }
      if (pz && ids.has(pz)) { pe[q.id] = pz; if (S.preg[q.id] !== undefined) ds = ds.replace(new RegExp('"' + q.id + '":"[^"]*"'), `"${q.id}":"${pz}"`); else { const k = ds.indexOf('"preg":{'); ds = ds.slice(0, k + 8) + `"${q.id}":"${pz}",` + ds.slice(k + 8); } nPz++; }
      else sin.push(q.id + ':' + r.n + ' ' + r.art);
    }
  }
  fs.writeFileSync(MP, mp); fs.writeFileSync(MF, JSON.stringify(mf, null, 1)); fs.writeFileSync(PE, JSON.stringify(pe, null, 1)); fs.writeFileSync(DS, ds);
  console.log('T' + t + ': esquema +' + nPar + ' · subrayado +' + nPz + ' · pendientes', sin.length, sin.join(' '));
  console.log('flojas', flojas.length, flojas.join(' | '));
}
