// Genera expres-subrayado/datos-t24.js y mapa-t24.js a partir de las piezas recortadas (piezas24.json) y de mapa-fijo-t24.json.
// Uso: node prompts/herramientas/tema24/datos-t24-gen.js <piezas24.json>
require('../esq-virtual.js');
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..', '..', '..'));
const piezas = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).concat(JSON.parse(fs.readFileSync('prompts/herramientas/tema24/piezas-extracto.json', 'utf8')));
const mapa = JSON.parse(fs.readFileSync('prompts/herramientas/tema24/mapa-fijo-t24.json', 'utf8'));
const h = fs.readFileSync('esquemas.html', 'utf8');
const bl = h.slice(h.indexOf('/* T24_BEGIN */'), h.indexOf('/* T24_END */'));
// marcas por ficha (mismo orden de fichas que el mapa de preguntas)
const marcas = [], nombres = [];
for (const l of bl.split('\n')) {
  if (!/^\/\* T24_\w+ \*\/ /.test(l)) continue;
  for (const f of l.split('<div class=\\"articulo\\">').slice(1)) {
    const ex = [...f.matchAll(/data-ex=\\"([^"\\]*)/g)].map(m => m[1]), r = [...f.matchAll(/data-r=\\"R(\d+)/g)].map(m => +m[1]);
    const m = {}; if (ex.includes('EXAMEN')) m.exof = 1; if (ex.includes('EX')) m.ex = 1; if (r.length) m.r = [...new Set(r)];
    marcas.push(m);
    nombres.push(f.slice(f.indexOf('articulo-head\\">') + 16, f.indexOf('<\/div>')).replace(/&amp;/g, '&'));
  }
}
const porN = new Map(piezas.map(p => [p.nombre, p]));
const orden = nombres.map(n => { const p = porN.get(n); if (!p) throw new Error('ficha sin pieza: ' + n); return p; });
const preg = {};
for (const [id, v] of Object.entries(mapa)) { const p = orden[+v.split('-')[0]]; if (!p) throw new Error('sin pieza ' + id + ' ' + v); preg[id] = p.id; }
const salida = orden.map((p, k) => {
  const o = { id: p.id, nombre: p.nombre, img: p.img, wh: p.wh };
  const m = marcas[k]; if (m && Object.keys(m).length) o.m = m;
  const q1 = Object.keys(preg).find(q => /^24-\d+$/.test(q) && preg[q] === p.id); if (q1) o.q1 = q1;
  return o;
});
const datos = { titulo: 'Tema 24 · Estructuras orgánicas básicas', dir: 'expres-subrayado/img/t24/', piezas: salida, preg, cit: [], cob: { q: Object.keys(preg).length, e: Object.keys(preg).length } };
fs.writeFileSync('expres-subrayado/datos-t24.js', '(window.EXSUB=window.EXSUB||{})[24]=' + JSON.stringify(datos) + ';\n');
fs.writeFileSync('expres-subrayado/mapa-t24.js', '// Tema 24: cada pregunta → su pieza (prompts/herramientas/tema24/mapa-fijo-t24.json).\n(window.EXSUB_MAP = window.EXSUB_MAP || {})[24] = (function () {\n  var FIX = ' + JSON.stringify(preg) + ';\n  var f = function (tx, raw, id) { return (id && FIX[id]) || null; };\n  f.primero = true;\n  return f;\n})();\n');
console.log('piezas', salida.length, '· preguntas', Object.keys(preg).length, '· fichas con marca', marcas.filter(m => Object.keys(m).length).length, '/', marcas.length);
