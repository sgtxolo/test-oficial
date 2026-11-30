/* Pone pieza del subrayado a las preguntas de T14-T16 que no la tenían, según su ficha del esquema.
   Uso: node prompts/herramientas/subrayado-faltan-t13-t16.js [--ver]   (con --ver no escribe) */
const fs = require('fs'), path = require('path');
process.chdir(path.resolve(__dirname, '..', '..'));
const E = require('./enlaces-t13-t16-lib.js'); const { pieza } = require('./enlaces-t13-t16-piezas.js');
const ver = process.argv.includes('--ver');
const app = fs.readFileSync('test-oficial-conocimiento.html', 'utf8');
const MP = fs.readFileSync('esquemas-datos/mapa-preguntas.js', 'utf8');
/* apartados del Protocolo del T16 → pieza */
const PROT = [[/2 5 1/, 'b-p251'], [/2 5 2/, 'b-p252'], [/\b2 2\b|objetivos|ambito de aplicacion/, 'b-p22'], [/politica de prevencion 2 1\b|principios rectores/, 'b-p21'], [/\b2 3\b|garantias/, 'b-p23'], [/\b2 4\b|definiciones/, 'b-p24'],
  [/prevencion frente al acoso sexual y acoso/, 'b-p3'], [/\b4 [12]\b/, 'b-p4'], [/\b4 3\b/, 'b-p43'], [/\b4 4\b/, 'b-p44'], [/evaluacion y seguimiento|implantacion/, 'b-p56'],
  [/anexo vi\b/, 'b-a6'], [/anexo v\b/, 'b-a5'], [/anexo i{2,3}\b|anexo iv\b/, 'b-a2'], [/anexo i\b/, 'b-a1'], [/introduccion/, 'b-p1'], [/preambulo|real decreto 247/, 'b-pre']];
for (const t of [14, 15, 16]) {
  const S = E.piezas(t), I = new Set(S.piezas.map(p => p.id));
  const ids = [...new Set([...app.matchAll(new RegExp('\\{"id":"(' + t + '-(?:ia-)?\\d+)","pregunta"', 'g'))].map(m => m[1]))].filter(i => !I.has(S.preg[i]));
  const FICHA = {}; E.unidades(t).forEach(u => { const k = +u.pid.split('-')[1]; if (!FICHA[k]) FICHA[k] = u; });
  const pon = {}, sin = [];
  for (const id of ids) {
    const m = MP.match(new RegExp('"' + id + '":"' + t + '-(\\d+)')); if (!m) { sin.push(id + ' sin ficha'); continue; }
    const k = +m[1], u = FICHA[k]; const art = [...(u.arts || [])][0] || (u.cab.match(/^articulo (\d+(?: bis| ter| quater)?)/) || [])[1] || '';
    let p = null; const c = E.F.norm(u.cab);
    if (t === 14 && /^disposicion/.test(c)) p = (u.norma === 'RDP' ? 'b-' : 'a-') + (/transitoria/.test(c) ? 'dt' : /adicional/.test(c) ? 'da' : 'df');
    if (t === 15 && u.norma === 'REC' && /r1 a r7/.test(c)) p = 'f77';
    if (t === 15 && u.norma === 'NTF') { if (/^7 formacion/.test(c)) p = 'ntf-57'; else if (/^8 derogacion|^9 directrices/.test(c)) p = 'ntf-89'; else if (k === 285) p = 'ntf-an1'; }
    if (t === 16 && u.norma === 'REC') p = 'a-rec';
    if (!p && t === 16 && u.norma !== 'LO3') { const r = PROT.find(x => x[0].test(c)); if (r) p = r[1]; }
    if (p && !I.has(p)) p = null;
    if (!p && (t === 14 || u.norma === 'LO3' || u.norma === 'LO1') && art) p = pieza(t, [{ n: u.norma, art }], { par: String(k) });
    if (!p) p = pieza(t, [{ n: u.norma === 'REC' ? 'X' : 'OTRA', art: '' }], { par: String(k) });
    if (p && I.has(p)) { pon[id] = p; if (ver) console.log(id, u.norma, k, u.cab.slice(0, 60), '→', p); } else sin.push(id + ' ' + u.norma + ' ' + u.cab.slice(0, 50));
  }
  console.log('T' + t, 'faltaban', ids.length, 'puestas', Object.keys(pon).length, 'sin', sin.length, sin.join(' | '));
  if (ver || !Object.keys(pon).length) continue;
  const DS = `expres-subrayado/datos-t${t}.js`; let ds = fs.readFileSync(DS, 'utf8');
  const nuevas = [];
  for (const [id, p] of Object.entries(pon)) { const re = new RegExp('"' + id + '":"[^"]*"'); const k = ds.indexOf('"preg":{'); if (re.test(ds)) ds = ds.replace(re, () => '"' + id + '":"' + p + '"'); else nuevas.push('"' + id + '":"' + p + '",'); if (k < 0) throw new Error('sin preg'); }
  const k = ds.indexOf('"preg":{'); ds = ds.slice(0, k + 8) + nuevas.join('') + ds.slice(k + 8); fs.writeFileSync(DS, ds);
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {};
  Object.assign(pe, pon); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
}
