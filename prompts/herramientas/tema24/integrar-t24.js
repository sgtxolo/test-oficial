// Conecta el Tema 24 (esquema, temario subrayado y avisos «Fuera de tu temario») en las apps. Idempotente.
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..', '..', '..'));
function edita(f, pares) {
  let s = fs.readFileSync(f, 'utf8'); const ini = s;
  for (const [de, a, ya] of pares) {
    if (s.includes(ya)) continue;
    if (!s.includes(de)) throw new Error(f + ': no encuentro ' + de);
    s = s.replace(de, () => a);
  }
  if (s !== ini) fs.writeFileSync(f, s);
  console.log(f, s !== ini ? 'cambiado' : 'sin cambios');
}
const tag = n => '<script src="expres-subrayado/' + n + '.js"></script>';
// esquemas: «Mi subrayado» disponible en el T24
edita('esquemas.html', [['var TEMAS = [1, 3, 4, 7, 8, 9, 11, 12, 14, 6, 10, 2, 16, 13, 17, 15, 5, 18, 19, 20, 21, 22, 23, 25, 26, 27]', 'var TEMAS = [1, 3, 4, 7, 8, 9, 11, 12, 14, 6, 10, 2, 16, 13, 17, 15, 5, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]', '22, 23, 24, 25, 26, 27], cargados']]);
edita('expres-subrayado.html', [[tag('datos-t23'), tag('datos-t23') + '\n' + tag('datos-t24'), tag('datos-t24')]]);
edita('test-oficial-conocimiento.html', [
  [tag('datos-t23'), tag('datos-t23') + '\n' + tag('datos-t24'), tag('datos-t24')],
  [tag('mapa-t27'), tag('mapa-t27') + '\n' + tag('mapa-t24'), tag('mapa-t24')],
  ['window.ESQ_TEMAS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,25,26,27]', 'window.ESQ_TEMAS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]', '22,23,24,25,26,27];</script>'],
  ['if (id && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27].includes(+t)){', 'if (id && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].includes(+t)){', '22, 23, 24, 25, 26, 27].includes(+t)){'],
]);
// preguntas cuya respuesta está en las páginas que faltan: aviso al final de la explicación (regla del usuario)
const E = JSON.parse(fs.readFileSync('prompts/herramientas/tema24/enlaces-t24.json', 'utf8'));
const AVISO = '<b>Fuera de tu temario subrayado y fuera de tu temario esquemas.</b>';
let h = fs.readFileSync('test-oficial-conocimiento.html', 'utf8'), n = 0;
const B = String.fromCharCode(92);
for (const num of E.fuera) {
  const i = h.indexOf('{"id":"24-' + num + '","pregunta"'); if (i < 0) throw new Error('no está 24-' + num);
  const k = h.indexOf('"explicacion":"', i) + 15; let j = k;
  while (h[j] !== '"') j += h[j] === B ? 2 : 1;
  if (h.slice(k, j).includes('Fuera de tu temario')) continue;
  h = h.slice(0, j) + ' ' + AVISO + h.slice(j); n++;
}
if (n) fs.writeFileSync('test-oficial-conocimiento.html', h);
console.log('avisos añadidos:', n);
// Esquema clave y caché del service worker
edita('expres-subrayado/clave-fijos.js', [['  25: "repaso-t25-esquema-clave-nuevo.html",', '  24: "repaso-t24-esquema-clave-nuevo.html",   // 01/12/2026: Esquema clave T24 (marcas + banco oficial, clave-v4.js)\n  25: "repaso-t25-esquema-clave-nuevo.html",', '24: "repaso-t24-esquema-clave-nuevo.html"']]);
edita('service-worker.js', [
  ['  "./expres-subrayado/datos-t25.js",', '  "./expres-subrayado/datos-t24.js",\n  "./expres-subrayado/mapa-t24.js",\n  "./esquemas-datos/t24.js",\n  "./repaso-t24-esquema-clave-nuevo.html",\n  "./clave-tests/t24-esq.js",\n  "./expres-subrayado/datos-t25.js",', '"./expres-subrayado/datos-t24.js"'],
]);
