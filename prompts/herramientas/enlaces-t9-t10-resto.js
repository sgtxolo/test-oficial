// Completa los enlaces al esquema y al subrayado de las preguntas antiguas de T9 y T10 que no los tenían (29/11/2026).
// La norma y el artículo de cada una se han fijado a mano (no «por mayoría»). Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/enlaces-t9-t10-resto.js
const fs = require('fs');
const E = require('./enlaces-t3-t5-t7-t8-lib.js');
// id: [norma, artículo, pieza]; con '' no se toca esa parte
const MAN = {
  '9-1': ['L', '22', 'a-22'], '9-10': ['D', '3', 'd-3'], '9-17': ['L', 'df3', 'a-df3'], '9-32': ['L', '6', 'a-6'], '9-48': ['D', '2', 'd-2'],
  '9-60': ['', '', 'a-rec'], '9-67': ['L', '5', 'a-5'], '9-69': ['L', '1', 'a-1'], '9-119': ['D', '1', 'd-1'], '9-120': ['L', '19', 'a-19'],
  '9-122': ['L', '13', 'a-13'], '9-124': ['L', '25', 'a-25'], '9-146': ['L', '4', 'a-4'], '9-150': ['L', '13', 'a-13'], '9-153': ['D', '4', 'd-4'],
  '9-155': ['L', '5', 'a-5'], '9-186': ['L', '29', 'a-29'], '9-196': ['L', '13', 'a-13'], '9-200': ['L', '3', 'a-3'], '9-227': ['L', '20', 'a-20'],
  '9-235': ['L', '10', 'a-10'], '9-246': ['', '', 'a-rec'], '9-247': ['L', '6', 'a-6'], '9-249': ['L', '14', 'a-14'], '9-275': ['L', 'df1', 'a-df1'],
  '9-277': ['L', '20', 'a-20'],
  '9-ia-9001': ['', '', 'a-pre'], '9-ia-9002': ['', '', 'a-pre'], '9-ia-9003': ['', '', 'a-pre'], '9-ia-9004': ['', '', 'a-pre'], '9-ia-9005': ['', '', 'a-pre'],
  '9-ia-9077': ['', '', 'a-dd'], '9-ia-9078': ['', '', 'a-df2'], '9-ia-9079': ['', '', 'a-df3'], '9-ia-9152': ['', '', 'd-1'], '9-ia-9188': ['', '', 'd-4'],
  '10-82': ['', '', 'a-76'], '10-232': ['', '', 'a-242'], '10-ia-10309': ['', '', 'a-73'],
};
const ORD = { df1: 'primera', df2: 'segunda', df3: 'tercera' };
for (const t of [9, 10]) {
  const MP = 'esquemas-datos/mapa-preguntas.js'; let mp = fs.readFileSync(MP, 'utf8');
  const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`; const mf = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {};
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {};
  const DS = `expres-subrayado/datos-t${t}.js`; let ds = fs.readFileSync(DS, 'utf8');
  const w = {}; new Function('window', ds)(w); const S = w.EXSUB[t], ids = new Set(S.piezas.map(p => p.id));
  const us = E.F.unidades(E.ESQ[t - 1], t), banco = E.F.cargarPreguntas(t);
  let nPar = 0, nPz = 0;
  for (const [id, [n, art, pz]] of Object.entries(MAN)) {
    if (!id.startsWith(t + '-')) continue;
    const q = banco.find(x => x.id === id); if (!q) throw new Error('no está ' + id);
    if (art && !mp.includes('"' + id + '":')) {
      const cab = n === 'D' ? 'apartado ' + art + ' ' : ORD[art] ? 'disposicion final ' + ORD[art] : 'articulo ' + art + ' ';
      const c = us.filter(u => u.cab.startsWith(cab)); if (!c.length) throw new Error('sin ficha ' + cab);
      const texto = E.F.norm(q.opciones[q.correcta] + ' ' + q.pregunta).split(' ');
      const pts = u => { const s = new Set(E.F.norm(u.T).split(' ')); return texto.filter(x => x.length > 3 && s.has(x)).length / Math.sqrt(s.size + 5); };
      const u = c.reduce((a, b) => pts(b) > pts(a) ? b : a);
      const par = u.pid.slice(String(t).length + 1) + (u.marks.length ? '-0' : '');
      mf[id] = par; mp = mp.replace('window.MAPA_PREG={', () => `window.MAPA_PREG={"${id}":"${t}-${par}",`); nPar++;
    }
    if (pz) {
      if (!ids.has(pz)) throw new Error('sin pieza ' + pz);
      if (S.preg[id] !== pz && !ids.has(S.preg[id])) {
        pe[id] = pz; nPz++;
        if (S.preg[id] !== undefined) ds = ds.replace(new RegExp('"' + id + '":"[^"]*"'), `"${id}":"${pz}"`);
        else { const k = ds.indexOf('"preg":{'); ds = ds.slice(0, k + 8) + `"${id}":"${pz}",` + ds.slice(k + 8); }
      }
    }
  }
  fs.writeFileSync(MP, mp); fs.writeFileSync(MF, JSON.stringify(mf, null, 1)); fs.writeFileSync(PE, JSON.stringify(pe, null, 1)); fs.writeFileSync(DS, ds);
  console.log('T' + t + ': esquema +' + nPar + ' · subrayado +' + nPz);
}
// artículos que no están en su temario (112 y 183 del Código Civil): aviso al final de la explicación
const F = 'test-oficial-conocimiento.html'; let app = fs.readFileSync(F, 'utf8');
const AV = ' <b>Fuera de tu temario subrayado y fuera de tu temario esquemas.</b>';
for (const id of ['10-149', '10-270']) {
  const i = app.indexOf('{"id":"' + id + '","pregunta"'), j = app.indexOf('","apartado"', i);
  if (i < 0 || j < 0) throw new Error('no encuentro ' + id);
  if (!app.slice(i, j).includes('Fuera de tu temario')) app = app.slice(0, j) + JSON.stringify(AV).slice(1, -1) + app.slice(j);
}
fs.writeFileSync(F, app);
