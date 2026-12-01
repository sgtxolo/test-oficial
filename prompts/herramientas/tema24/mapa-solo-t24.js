// Pone (o actualiza) en esquemas-datos/mapa-preguntas.js solo las entradas del Tema 24, sin regenerar el resto (mapa-fijo-t24.json).
// Uso: node prompts/herramientas/tema24/mapa-solo-t24.js [--indice]
//   --indice: además deja preparada en el índice de git la versión de HEAD + Tema 24 (sin los cambios ajenos sin commitear).
const fs = require('fs'), path = require('path'), cp = require('child_process');
process.chdir(path.join(__dirname, '..', '..', '..'));
const MP = 'esquemas-datos/mapa-preguntas.js';
const F = JSON.parse(fs.readFileSync('prompts/herramientas/tema24/mapa-fijo-t24.json', 'utf8'));
const pon = s => {
  s = s.replace(/"24-(?:ia-|forma-)?\d+":"24-[^"]*",?/g, '');
  const add = Object.entries(F).map(([id, kj]) => '"' + id + '":"24-' + kj + '",').join('');
  s = s.replace('window.MAPA_PREG={', () => 'window.MAPA_PREG={' + add).replace(/,\}/g, '}');
  const t = Object.keys(F).length;
  return s.replace(/window\.TOTAL_PREG=\{([^}]*)\}/, (m, c) => { const o = JSON.parse('{' + c + '}'); o[24] = t; return 'window.TOTAL_PREG=' + JSON.stringify(o); });
};
fs.writeFileSync(MP, pon(fs.readFileSync(MP, 'utf8')));
console.log('mapa de trabajo: ' + Object.keys(F).length + ' entradas del T24');
if (process.argv.includes('--indice')) {
  const head = cp.execSync('git show HEAD:' + MP, { maxBuffer: 1e8 }).toString();
  const h = cp.execSync('git hash-object -w --stdin --path=' + MP, { input: pon(head) }).toString().trim();
  cp.execSync('git update-index --cacheinfo 100644,' + h + ',' + MP);
  console.log('índice preparado');
}
