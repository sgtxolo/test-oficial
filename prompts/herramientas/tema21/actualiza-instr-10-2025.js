// Pasa la Instrucción de detención policial del T21 de la 1/2024 a la 10/2025 (temario del usuario, PDF págs. 244-316):
// esquema (T21.instr) y citas de las 58 preguntas de los vídeos T21.11. El anexo es el mismo; cambia la redacción
// («funcionarios» -> «personal policial / funcionario») y las instrucciones iniciales. Se puede volver a pasar.
// Uso (desde la carpeta del proyecto): node prompts/herramientas/tema21/actualiza-instr-10-2025.js
const fs = require('fs');
const BS = String.fromCharCode(92);
const PARES = [
  ['dotar a los funcionarios policiales de los', 'dotar al personal policial de los'],
  ['Los funcionarios policiales no harán recomendación', 'El personal policial no hará recomendación'],
  ['Penitenciarias o funcionarios del Servicio', 'Penitenciarias o personal funcionario del Servicio'],
  ['y la de los funcionarios policiales que ejercen', 'y del personal policial que ejercen'],
  ['con un mínimo de dos funcionarios o funcionarias policiales', 'con un mínimo de dos agentes policiales'],
  ['a la misma, o al funcionario responsable de su custodia', 'a la misma, o al personal funcionario responsable de su custodia'],
  ['La persona detenida o el funcionario receptor', 'La persona detenida o el personal policial receptor'],
  ['cuando los funcionarios policiales se vean obligados', 'cuando el personal policial se vea obligado'],
  ['los funcionarios que lo realizan observaran', 'el personal que lo realiza observara'],
  ['para los funcionarios policiales que realizan el registro', 'para el personal policial que realiza el registro'],
  ['del propio funcionario o funcionarios que le custodian', 'del propio personal funcionario que le custodia'],
  ['por el funcionario o la funcionaria responsable de la custodia', 'por el personal funcionario responsable de la custodia'],
  ['ante los funcionarios o funcionarias que asuman', 'ante el personal policial o funcionarias que asuman'],
  ['Autoridad judicial o funcionario que ordena', 'Autoridad judicial o personal funcionario que ordena'],
  ['cuando los funcionarios autonómicos no disponga', 'cuando el personal funcionario autonómico no disponga'],
  ['interpuestas contra los funcionarios policiales sobre', 'interpuestas contra el personal policial sobre'],
  ['con armas de fuego por parte de los funcionarios policiales', 'con armas de fuego por parte del personal policial'],
  ['Identificación de los funcionarios.', 'Identificación del funcionariado.'],
  ['La identificación de los funcionarios se hará', 'La identificación del personal funcionario se hará'],
  ['Se identificarán todos los funcionarios que intervengan', 'Se identificarán todo el personal funcionario que intervengan'],
  ['autoridades, funcionarios e instituciones', 'autoridades, personal funcionario e instituciones'],
  ['los funcionarios actuantes identificando', 'el personal policial actuante identificando'],
  ['la identificación de los funcionarios en cada actuación', 'la identificación del personal funcionario en cada actuación'],
  ['en que los funcionarios policiales conozcan o sospechen', 'en que el personal policial conozca o sospeche'],
  ['la comunicación a los funcionarios encargados de la custodia', 'la comunicación al personal policial encargado de la custodia'],
  ['cuando lo consideren oportuno los funcionarios de custodia', 'cuando lo consideren oportuno el personal policial de custodia'],
  ['Además, los funcionarios de custodia intensificarán', 'Además, el personal policial de custodia intensificarán'],
  ['para los funcionarios y las funcionarias policiales que realizan el registro', 'para el personal policial que realiza el registro'],
];
// sustituye en HTML conservando las etiquetas: solo cambia el tramo de texto que difiere
function sustituye(h, viejo, nuevo) {
  let n = 0;
  for (;;) {
    let plano = ''; const pos = [];
    for (let i = 0, tag = false; i < h.length; i++) { if (h[i] === '<') tag = true; if (!tag) { plano += h[i]; pos.push(i); } if (h[i] === '>') tag = false; }
    const k = plano.indexOf(viejo); if (k < 0) return [h, n];
    let a = 0; while (a < viejo.length && a < nuevo.length && viejo[a] === nuevo[a]) a++;
    let b = 0; while (b < viejo.length - a && b < nuevo.length - a && viejo[viejo.length - 1 - b] === nuevo[nuevo.length - 1 - b]) b++;
    // palabras completas
    while (a > 0 && viejo[a - 1] !== ' ') a--;
    while (b > 0 && viejo[viejo.length - b] !== ' ') b--;
    const quita = pos.slice(k + a, k + viejo.length - b), pon = nuevo.slice(a, nuevo.length - b);
    if (!quita.length) throw new Error('par sin cambio: ' + viejo);
    const borra = new Set(quita); let r = '';
    for (let i = 0; i < h.length; i++) { if (i === quita[0]) r += pon; if (!borra.has(i)) r += h[i]; }
    h = r; n++;
  }
}
const aplica = (h, cuenta) => { for (const [v, n] of PARES) { const [r, c] = sustituye(h, v, n); h = r; if (cuenta) cuenta[v] = (cuenta[v] || 0) + c; } return h; };

/* ---- esquema ---- */
const FE = 'esquemas-datos/t21.js';
let s = fs.readFileSync(FE, 'utf8');
const w = {}; new Function('window', s)(w);
const clave = 'T21.instr'; const antes = w.ESQ_TXT[clave];
const tit = 'INSTRUCCIÓN 10/2025 DE LA SECRETARÍA DE ESTADO DE SEGURIDAD POR LA QUE SE ACTUALIZA EL «PROCEDIMIENTO INTEGRAL DE LA DETENCIÓN POLICIAL»';
let h = antes.replace(/INSTRUCCIÓN 1\/2024 DE LA SECRETARÍA[^<]*/, tit);
const ficha = (cab, ps) => '<div class="articulo"><div class="articulo-head">' + cab + '</div><div class="articulo-body"><div class="txt">' + ps.map(p => '<p>' + p + '</p>').join('') + '</div></div></div>';
const parrafos = cab => { const i = h.indexOf('<div class="articulo-head">' + cab); const a = h.indexOf('<div class="txt">', i) + 17, b = h.indexOf('</div></div></div>', a); return [...h.slice(a, b).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1]); };
const ini = h.indexOf('<div class="articulo">'), q5 = h.indexOf('<div class="articulo-head">QUINTA.');
if (h.includes('SEGUNDA. PROTECCIÓN DE DATOS')) {
  let fin = q5; fin = h.indexOf('</div></div></div>', fin) + 18;
  const datos = parrafos('SEGUNDA. PROTECCIÓN'), forma = parrafos('TERCERA. FORMACIÓN'), rev = parrafos('CUARTA. REVISIÓN');
  const nuevas = ficha('PRIMERA. OBJETO', ['Mediante la presente instrucción se actualiza el “Procedimiento integral de la detención policial” que se incluye como anexo a la misma.'])
    + ficha('SEGUNDA. FORMACIÓN', forma) + ficha('TERCERA. REVISIÓN PERIÓDICA', rev) + ficha('CUARTA. PROTECCIÓN DE DATOS DE CARÁCTER PERSONAL', datos)
    + ficha('QUINTA. PUBLICACIÓN Y EFECTOS', [
      'La presente Instrucción será publicada en la Orden General de la Dirección General de la Policía y en el Boletín Oficial de la Guardia Civil, produciendo efectos desde el día siguiente a su publicación.',
      'Por las Delegaciones del Gobierno en las Comunidades Autónomas con Cuerpos de Policía propios, se dará traslado de la presente Instrucción a las personas titulares de las Consejerías o Departamentos de Interior o Seguridad, a los efectos que estimen oportunos.',
      'Así mismo, por parte de las FCSE, se procurará la mayor difusión de la citada Instrucción en las Juntas Locales de Seguridad de todo el territorio nacional.',
      'Queda sin efecto la Instrucción 1/2024 de 16 de enero, por la que se aprueba el “procedimiento de la detención policial”.']);
  // la ficha QUINTA antigua puede tener varios bloques: se sustituye entera
  let d = 0, j = h.lastIndexOf('<div class="articulo">', q5); const re = /<div\b|<\/div>/g; re.lastIndex = j; let m;
  while ((m = re.exec(h))) { d += m[0] === '</div>' ? -1 : 1; if (!d) { fin = m.index + 6; break; } }
  h = h.slice(0, ini) + nuevas + h.slice(fin);
}
const cuenta = {};
h = aplica(h, cuenta);
if ((h.match(/articulo-head/g) || []).length !== (antes.match(/articulo-head/g) || []).length) throw new Error('cambia el número de fichas');
const lit = JSON.stringify(antes); const i = s.indexOf(lit); if (i < 0) throw new Error('no localizo ' + clave + ' en el archivo');
s = s.slice(0, i) + JSON.stringify(h) + s.slice(i + lit.length);
if (h !== antes) fs.writeFileSync(FE, s);
console.log('esquema: sustituciones', Object.values(cuenta).reduce((a, b) => a + b, 0), '| pares sin uso:', PARES.filter(p => !cuenta[p[0]]).map(p => p[0]));

/* ---- citas ---- */
const NORMA = 'Instrucción 10/2025 de la Secretaría de Estado de Seguridad, por la que se actualiza el Procedimiento integral de la detención policial';
const VIEJA = /Instrucción 1\/2024 de la Secretaría de Estado de Seguridad, Procedimiento integral de la detención policial/g;
const FL = 'prompts/herramientas/oficiales-seras-1-12-t21.json';
const L = JSON.parse(fs.readFileSync(FL, 'utf8'));
const F = 'test-oficial-conocimiento.html';
let t = fs.readFileSync(F, 'utf8');
const fin = k => { let d = 0, str = false, e = false; for (let j = k; j < t.length; j++) { const c = t[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) return j + 1; } };
let nq = 0, texto = 0;
for (const q of L) {
  if (q.v !== 'v11' && q.v !== 'v12') continue;
  const a = t.indexOf('{"id":"' + q.id + '","pregunta"'); if (a < 0) throw new Error('sin ' + q.id);
  const e = fin(a); const o = JSON.parse(t.slice(a, e));
  const rojo = aplica(q.rojo); if (rojo !== q.rojo) texto++;
  q.rojo = rojo; q.lila = q.lila.replace(VIEJA, NORMA); q.apartado = q.apartado.replace(VIEJA, NORMA);
  o.explicacion = aplica(o.explicacion).replace(VIEJA, NORMA); o.apartado = o.apartado.replace(VIEJA, NORMA);
  t = t.slice(0, a) + JSON.stringify(o) + t.slice(e); nq++;
}
if (t !== fs.readFileSync(F, 'utf8')) fs.writeFileSync(F, t);
fs.writeFileSync(FL, JSON.stringify(L, null, 1));
console.log('preguntas actualizadas', nq, '· con cambio de redacción en la cita', texto);

/* ---- enlaces al esquema: las instrucciones iniciales cambian de orden (solo la primera vez) ---- */
const MP = 'esquemas-datos/mapa-preguntas.js', MF = 'prompts/herramientas/tema21/mapa-fijo-t21.json', HECHO = 'prompts/herramientas/tema21/actualiza-instr-10-2025.hecho';
if (!fs.existsSync(HECHO)) {
  const nueva = (f, p) => { if (f === '441') return '443-' + p; if (f === '442') return '441-' + p; if (f === '443') return '442-' + p; return f + '-' + (f === '444' && +p > 3 ? 3 : p); };
  let mp = fs.readFileSync(MP, 'utf8'), n = 0;
  mp = mp.replace(/"(21-(?:ia-)?\d+)":"21-(44[0-4])-(\d+)"/g, (m, id, f, p) => { const x = nueva(f, p); if (x !== f + '-' + p) n++; return '"' + id + '":"21-' + x + '"'; });
  fs.writeFileSync(MP, mp);
  const mf = JSON.parse(fs.readFileSync(MF, 'utf8'));
  for (const k in mf) { const m = String(mf[k]).match(/^(44[0-4])-(\d+)$/); if (m) mf[k] = nueva(m[1], m[2]); }
  fs.writeFileSync(MF, JSON.stringify(mf, null, 1)); fs.writeFileSync(HECHO, '');
  console.log('enlaces movidos', n);
}
const E = 'esquemas.html'; const eh = fs.readFileSync(E, 'utf8');
fs.writeFileSync(E, eh.replace('Instrucción 1/2024', 'Instrucción 10/2025'));
