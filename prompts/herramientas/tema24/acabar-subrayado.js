// Tras aplicar-subrayado-pdf.js: quita marcas de las cabeceras y aplica lila-no-se-verbo + unir-subrayados SOLO al Tema 24
// (esas herramientas tocan todos los temas: se ejecutan sobre una copia temporal y se trae únicamente el bloque T24).
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const RAIZ = path.join(__dirname, '..', '..', '..'), H = path.join(__dirname, '..');
require('../esq-virtual.js');
const F = path.join(RAIZ, 'esquemas.html'), A = '/* T24_BEGIN */', B = '/* T24_END */';
const bloque = h => { const a = h.indexOf(A), b = h.indexOf(B, a); if (a < 0 || b < 0) throw new Error('sin bloque T24'); return [a, b + B.length]; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't24-')), th = path.join(tmp, 'prompts', 'herramientas');
fs.mkdirSync(th, { recursive: true }); fs.mkdirSync(path.join(tmp, 'expres'));
for (const f of ['esq-virtual.js', 'lila-no-se-verbo.js', 'unir-subrayados.js']) fs.copyFileSync(path.join(H, f), path.join(th, f));
let s = fs.readFileSync(F, 'utf8'); let [a, b] = bloque(s);
// las fichas tomadas del Extracto oficial no son su temario: van sin subrayado
const sinExt = t => t.split('<div class=\\"articulo\\">').map(f => f.includes('(del Extracto oficial)') ? f.replace(/<\/?(?:mark|u)(?: [^>]*)?>/g, '') : f).join('<div class=\\"articulo\\">');
const limpio = sinExt(s.slice(a, b)).replace(/(class=\\"(?:articulo-head|bloque-titulo)\\">)(.*?)(?=<\/div>)/g, (m, ab, t) => ab + t.replace(/<\/?(?:mark|u)[^>]*>/g, ''));
fs.writeFileSync(path.join(tmp, 'esquemas.html'), '<script>\n' + limpio + '\n</script>\n');
for (const f of ['lila-no-se-verbo.js', 'unir-subrayados.js']) console.log(cp.execFileSync('node', [path.join(th, f)], { cwd: tmp }).toString().trim().split('\n').slice(-1)[0]);
// leer el resultado expandido (puede haber quedado separado en esquemas-datos de la copia)
let r = fs.readFileSync(path.join(tmp, 'esquemas.html'), 'utf8');
r = r.replace(/^(\s*(?:\/\*[^*]*\*\/\s*)?)(T\d+\.\w+) = window\.ESQ_TXT\["([^"]+)"\];$/gm, (m, p, k, c) => {
  const l = fs.readFileSync(path.join(tmp, 'esquemas-datos', 't24.js'), 'utf8').split(/\r?\n/).find(x => x.startsWith('(window.ESQ_TXT=window.ESQ_TXT||{})["' + c + '"]='));
  return p + k + ' = ' + l.slice(l.indexOf('"]=') + 3, -1) + ';';
});
const [c, d] = bloque(r);
s = fs.readFileSync(F, 'utf8'); [a, b] = bloque(s);
fs.writeFileSync(F, s.slice(0, a) + r.slice(c, d) + s.slice(b));
console.log('T24 actualizado');
