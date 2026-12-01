// Cambia la pieza del subrayado de preguntas de los simulacros (datos-tN.js, tN-preg-extra.json y lote).
// Uso (desde la carpeta del proyecto): node prompts/herramientas/simulacros-reenlazar.js '{"1-820":"e-100"}'
//   o bien un fichero .json con ese mismo contenido.
const fs = require('fs');
const H = 'prompts/herramientas/';
const arg = process.argv[2];
const M = JSON.parse(arg.endsWith('.json') ? fs.readFileSync(arg, 'utf8') : arg);
const lotes = ['s30', 's31', 's32', 'carta'].map(l => H + `oficiales-simulacros-${l}.json`);
for (const [id, pz] of Object.entries(M)) {
  const t = +id.split('-')[0];
  const DS = `expres-subrayado/datos-t${t}.js`;
  let s = fs.readFileSync(DS, 'utf8');
  const w = {}; new Function('window', s)(w);
  if (!w.EXSUB[t].piezas.some(p => p.id === pz)) throw new Error('no existe la pieza ' + pz + ' en T' + t);
  const antes = w.EXSUB[t].preg[id];
  if (!antes) throw new Error(id + ' sin enlace previo');
  const viejo = `"${id}":"${antes}"`;
  if (!s.includes(viejo)) throw new Error('no encuentro ' + viejo);
  fs.writeFileSync(DS, s.split(viejo).join(`"${id}":"${pz}"`));
  const PE = `expres-subrayado/t${t}-preg-extra.json`;
  const pe = JSON.parse(fs.readFileSync(PE, 'utf8')); pe[id] = pz; fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
  let n = 0;
  for (const f of lotes) {
    const L = JSON.parse(fs.readFileSync(f, 'utf8'));
    const q = L.find(x => x.id === id);
    if (q) { q.pz = pz; fs.writeFileSync(f, JSON.stringify(L, null, 1)); n++; }
  }
  console.log(id, antes, '→', pz, n ? '' : '(no está en ningún lote)');
}
