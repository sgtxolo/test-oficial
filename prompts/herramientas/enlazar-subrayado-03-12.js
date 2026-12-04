// Enlaza con el subrayado las oficiales de oficiales-seras-03-12-t*.json: pieza más votada entre las preguntas ya enlazadas a la misma unidad del esquema; si no hay, a-<artículo> si existe la pieza. Idempotente.
const fs = require('fs'); const H = 'prompts/herramientas/';
const lotes = fs.readdirSync(H).filter(f => /^oficiales-seras-03-12-t\d+[a-z]\.json$/.test(f));
const por = {}; for (const f of lotes) { const L = JSON.parse(fs.readFileSync(H + f, 'utf8')); for (const q of L) if (q.id) (por[q.t] = por[q.t] || []).push([f, q]); }
for (const t of Object.keys(por)) {
  const DS = `expres-subrayado/datos-t${t}.js`; if (!fs.existsSync(DS)) { console.log('T' + t, 'sin datos'); continue; }
  const s = fs.readFileSync(DS, 'utf8'); const w = {}; new Function('window', s)(w); const E = w.EXSUB[t];
  const P = new Set(E.piezas.map(p => p.id));
  const mf = JSON.parse(fs.readFileSync(`${H}tema${t}/mapa-fijo-t${t}.json`, 'utf8'));
  const votos = {};
  for (const [id, pz] of Object.entries(E.preg)) { const p = mf[id]; if (!p) continue; const u = p.split('-')[0]; (votos[u] = votos[u] || {})[pz] = (votos[u][pz] || 0) + 1; }
  const M = {}; let a = 0, b = 0, n = 0;
  for (const [f, q] of por[t]) {
    if (E.preg[q.id]) continue;
    let pz = null; const u = (q.par || '').split('-')[0];
    if (votos[u]) { pz = Object.entries(votos[u]).sort((x, y) => y[1] - x[1])[0][0]; a++; }
    else { const m = /Art(?:ículo|\.)?\s*(\d+)(?:\s*(bis|ter|quater))?/i.exec(q.lila || ''); if (m) { const c = 'a-' + m[1] + (m[2] ? '-' + m[2].toLowerCase() : ''); if (P.has(c)) { pz = c; b++; } } }
    if (pz) M[q.id] = pz; else n++;
  }
  const add = Object.entries(M).map(([id, pz]) => `"${id}":"${pz}",`).join('');
  if (add) { const k = s.indexOf('"preg":{'); fs.writeFileSync(DS, s.slice(0, k + 8) + add + s.slice(k + 8)); }
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {}; Object.assign(pe, M); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
  for (const f of new Set(por[t].map(x => x[0]))) { const Q = JSON.parse(fs.readFileSync(H + f, 'utf8')); Q.forEach(q => { if (M[q.id]) q.pz = M[q.id]; }); fs.writeFileSync(H + f, JSON.stringify(Q, null, 1)); }
  console.log('T' + t, 'por unidad', a, 'por artículo', b, 'sin pieza', n);
}
