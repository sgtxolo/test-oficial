// Enlaza con su pieza del Exprés subrayado las preguntas OFICIALES que no la tienen: pieza más votada entre las ya enlazadas
// a la misma subunidad del mapa (unidad-sub); si no hay, entre las de la misma unidad. Idempotente. Uso: node ... 1 2 8 ...
const fs = require('fs'); process.chdir(__dirname + '/../..');
const app = fs.readFileSync('test-oficial-conocimiento.html', 'utf8');
const mp = {}; new Function('window', fs.readFileSync('esquemas-datos/mapa-preguntas.js', 'utf8'))(mp); const M = mp.MAPA_PREG;
for (const t of process.argv.slice(2).map(Number)) {
  const DS = `expres-subrayado/datos-t${t}.js`, s = fs.readFileSync(DS, 'utf8'), w = {}; new Function('window', s)(w); const E = w.EXSUB[t];
  const ids = [...new Set([...app.matchAll(new RegExp('\\{"id":"(' + t + '-(?:ia-)?\\d+)","pregunta"', 'g'))].map(m => m[1]))];
  const V1 = {}, V2 = {};
  for (const [id, pz] of Object.entries(E.preg)) { const p = (M[id] || '').split('-'); if (p.length < 2) continue; for (const [V, k] of [[V1, p.slice(0, 3).join('-')], [V2, p.slice(0, 2).join('-')]]) { (V[k] = V[k] || {})[pz] = (V[k][pz] || 0) + 1; } }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0][0];
  const add = {}, sin = [];
  for (const id of ids) { if (E.preg[id]) continue; const p = (M[id] || '').split('-'); const k1 = p.slice(0, 3).join('-'), k2 = p.slice(0, 2).join('-'); const pz = V1[k1] ? top(V1[k1]) : V2[k2] ? top(V2[k2]) : null; if (pz && E.piezas.some(x => x.id === pz)) add[id] = pz; else sin.push(id); }
  const txt = Object.entries(add).map(([i, z]) => `"${i}":"${z}",`).join('');
  if (txt) { const k = s.indexOf('"preg":{'); fs.writeFileSync(DS, s.slice(0, k + 8) + txt + s.slice(k + 8)); }
  const PE = `expres-subrayado/t${t}-preg-extra.json`, pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {}; Object.assign(pe, add); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
  console.log('T' + t, 'enlazadas', Object.keys(add).length, 'sin pieza', sin.length, sin.join(' '));
}
