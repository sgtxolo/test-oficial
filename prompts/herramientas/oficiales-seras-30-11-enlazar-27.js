// Enlaza con el subrayado preguntas de los vídeos del 30/11/2026 (T19 y T20) que se habían quedado sin recorte. Idempotente.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/oficiales-seras-30-11-enlazar-27.js
const fs = require('fs'); const H = 'prompts/herramientas/';
const L = {
  19: { '19-425': 'a-140', '19-428': 'a-140', '19-430': 'a-238', '19-409': 'a-208', '19-368': 'a-156-bis', '19-375': 'a-156-bis', '19-459': 'a-557-bis', '19-389': 'a-225-bis' },
  20: { '20-369': 'a-266', '20-395': 'a-266', '20-382': 'a-271', '20-471': 'a-588-bis-k' }
};
for (const [t, M] of Object.entries(L)) {
  const DS = `expres-subrayado/datos-t${t}.js`; let s = fs.readFileSync(DS, 'utf8');
  const w = {}; new Function('window', s)(w); const E = w.EXSUB[t]; const P = new Set(E.piezas.map(p => p.id));
  for (const [id, pz] of Object.entries(M)) if (!P.has(pz)) throw new Error('no existe la pieza ' + pz);
  const add = Object.entries(M).filter(([id]) => !E.preg[id]).map(([id, pz]) => `"${id}":"${pz}",`).join('');
  const k = s.indexOf('"preg":{'); fs.writeFileSync(DS, s.slice(0, k + 8) + add + s.slice(k + 8));
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = JSON.parse(fs.readFileSync(PE, 'utf8')); Object.assign(pe, M); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
  for (const f of fs.readdirSync(H).filter(f => new RegExp(`^oficiales-seras-30-11-t${t}[abc]?\.json$`).test(f))) { const Q = JSON.parse(fs.readFileSync(H + f, 'utf8')); let n = 0; Q.forEach(q => { if (M[q.id] && q.pz !== M[q.id]) { q.pz = M[q.id]; n++; } }); if (n) fs.writeFileSync(H + f, JSON.stringify(Q, null, 1)); }
  const w2 = {}; new Function('window', fs.readFileSync(DS, 'utf8'))(w2);
  console.log('T' + t, Object.entries(M).filter(([id, pz]) => w2.EXSUB[t].preg[id] === pz).length, 'de', Object.keys(M).length, '| preg distintas:', Object.entries(M).filter(([id, pz]) => w2.EXSUB[t].preg[id] !== pz).map(x => x[0] + '=' + w2.EXSUB[t].preg[x[0]]).join());
}
