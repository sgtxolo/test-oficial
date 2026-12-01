require('../esq-virtual.js');
// Tema 24 · esquema LITERAL desde fuente-a/b/c/d.txt (texto transcrito del temario escaneado del usuario; las líneas «@norma:n» salen del OCR
// guardado en prompts/temario-limpio/tema24/). Deja /* T24_xxx */ para aplicar-subrayado-pdf.js. Idempotente: node esquema-t24.js
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..', '..'), F = path.join(RAIZ, 'esquemas.html'), D = path.join(RAIZ, 'prompts', 'temario-limpio', 'tema24');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const draft = {};
const lineas = k => draft[k] || (draft[k] = fs.readFileSync(path.join(D, 'ocr-' + k + '.txt'), 'utf8').replace(/\r/g, '').split('\n'));
const ERRATAS = [['asf como', 'así como'], ['que 10 requiera', 'que lo requiera'], [' drea ', ' área '], ['en 10 posible', 'en lo posible'], ['así 10 aconsejen', 'así lo aconsejen'], ['no 10 hubiera', 'no lo hubiera'],
  ['servicio operativo', 'servicio operativo.'], ['servicio operativo..', 'servicio operativo.'], ['(IPECGUCI)-', '(IPECGUCI).'], ['evalúaciones', 'evaluaciones'], ['adopcióh', 'adopción'], ['gestión de recur-', 'gestión de recursos materiales.'],
  ['proporcionandole', 'proporcionándole'], ['bajas de material,', 'bajas de material.'], ['erán las señaladas', 'serán las señaladas'], ['sserán', 'serán'], ['CERT de policía judicial para apoyo', 'CERT de policía judicial para apoyo (…)']];
const secciones = {};
for (const f of ['fuente-a.txt', 'fuente-b.txt', 'fuente-c.txt', 'fuente-d.txt']) {
  let sec = null;
  for (const l of fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue;
    if (l.startsWith('## ')) { sec = secciones[l.slice(3).trim()] = []; continue; }
    if (l.startsWith('T ')) { sec.push({ tit: l.slice(2) }); continue; }
    if (l.startsWith('F ')) { sec.push({ ficha: l.slice(2), ps: [] }); continue; }
    const ficha = sec[sec.length - 1]; if (!ficha || !ficha.ps) throw new Error('párrafo sin ficha: ' + l);
    let marca = null, t = l;
    const mm = t.match(/^\[(EX|EXAMEN|R\d+)\] /); if (mm) { marca = mm[1]; t = t.slice(mm[0].length); }
    const pre = t.match(/^(.*?)@(\w+):(\d+)(?:-(\d+))?((?:\{.*?=>.*?\})*)\s*$/);
    if (pre) {
      const [, delante, k, a, b, reps] = pre, R = [...reps.matchAll(/\{(.*?)=>(.*?)\}/g)];
      const usados = new Set();
      for (let n = +a; n <= +(b || a); n++) {
        let x = lineas(k)[n - 1]; if (x === undefined) throw new Error('no hay línea ' + k + ':' + n);
        if (x.startsWith('===')) continue;
        R.forEach((r, i) => { if (x.includes(r[1])) { x = x.split(r[1]).join(r[2]); usados.add(i); } });
        x = x.replace(/\b10 (?=que|cual|dispuesto|establecido|previsto|relativo)/g, 'lo ').trim();
        for (const [de, a_] of ERRATAS) x = x.split(de).join(a_);
        if (x) ficha.ps.push({ t: delante + x, marca });
      }
      R.forEach((r, i) => { if (!usados.has(i) && !process.env.CALLA) console.log('  sin usar', k + ':' + a, r[1]); });
    } else ficha.ps.push({ t, marca });
  }
}
for (const k in secciones) for (const f of secciones[k]) if (f.ps) f.ps = f.ps.reduce((o, p) => { if (o.length && /^[a-záéíóú]/.test(p.t) && !/^[a-zñ]\)/.test(p.t)) o[o.length - 1].t += ' ' + p.t; else o.push(p); return o; }, []);
// huecos del PDF escaneado rellenados con el Extracto oficial (fuente-e.txt, ver extracto-t24.py)
{ let sec = null, f = null; const porId = {};
  for (const l of fs.readFileSync(path.join(__dirname, 'fuente-e.txt'), 'utf8').replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue;
    if (l.startsWith('## ')) { sec = secciones[l.slice(3).trim()]; continue; }
    if (l.startsWith('F ')) { const [titulo, tras, pid] = l.slice(2).split(' ||| ');
      const ref = porId[tras] || sec.find(x => x.ficha && x.ficha.startsWith(tras)); if (!ref) throw new Error('sin ancla ' + tras);
      f = porId[pid] = { ficha: titulo, ps: [] }; sec.splice(sec.indexOf(ref) + 1, 0, f); continue; }
    f.ps.push({ t: l, marca: null });
  } }
const ORDEN = ['rd367', 'og23', 'og19', 'og25', 'rd207', 'cuadros', 'rd1009p', 'rd1009'];
let kF = 0;
const construye = k => secciones[k].map(x => {
  if (x.tit) return `<div class="bloque-titulo">${esc(x.tit.replace(/^T (\d)/, '$1'))}</div>`;
  const ps = x.ps.map(p => {
    const attr = p.marca ? (/^R/.test(p.marca) ? ` data-r="${p.marca}"` : ` data-ex="${p.marca}"`) : '';
    const m = p.t.match(/^(\d{1,2}\.(?:º|ª)?|[a-zñA-G]\))(?= )/);
    return `<p${attr}>${m ? '<b>' + esc(m[1]) + '</b>' + esc(p.t.slice(m[1].length)) : esc(p.t)}</p>`;
  }).join('');
  return `<div class="articulo"><div class="articulo-head">${esc(x.ficha)}</div><div class="articulo-body"><div class="txt">${ps}</div></div></div>`;
}).join('');
const H = {}; for (const k of ORDEN) H[k] = construye(k);
const bloque = `/* T24_BEGIN */
const T24 = {};
${ORDEN.map(k => `/* T24_${k.toUpperCase()} */ T24.${k} = ${JSON.stringify(H[k])};`).join('\n')}
(function(){
  const t = esquemas[23];
  t.titulo = "24 — Estructuras orgánicas básicas";
  t.html = leyenda()
    + trampa("Cómo está hecho este esquema", "Texto LITERAL de tu temario escaneado: RD 367/1997 (organización periférica), Órdenes Generales 23/1998, 19/2000 y 25/2023, RD 207/2024 (Ministerio del Interior) y RD 1009/2023 (departamentos ministeriales), con tu subrayado y tus marcas.")
    + trampa("Partes tomadas del Extracto oficial", "A tu temario escaneado le faltan la hoja 4/8 de la OG 25/2023, las páginas impresas 33-42, 45-52 y 61-66 del RD 207/2024 y el final del RD 1009/2023. Ese texto está en las fichas «(del Extracto oficial)», sin subrayado. Los cuadros del material complementario son de una versión anterior: en las fichas nuevas aparecen las Jefaturas de Cooperación Internacional y de Transformación Digital y Ciberseguridad.")
    + ${ORDEN.map(k => 'T24.' + k).join(' + ')};
})();
/* T24_END */`;
if (process.argv.includes('--seco')) { for (const k of ORDEN) console.log(k, (H[k].match(/class="articulo"/g) || []).length, 'fichas', (H[k].match(/<p[ >]/g) || []).length, 'párrafos'); process.exit(0); }
let s = fs.readFileSync(F, 'utf8');
const a = s.indexOf('/* T24_BEGIN */');
if (a >= 0) { const b = s.indexOf('/* T24_END */', a) + '/* T24_END */'.length; s = s.slice(0, a) + bloque + s.slice(b); }
else { const p = s.indexOf('/* T23_END */'); if (p < 0) throw new Error('sin ancla T23_END'); const q = p + '/* T23_END */'.length; s = s.slice(0, q) + '\n' + bloque + s.slice(q); }
fs.writeFileSync(F, s);
for (const k of ORDEN) console.log(k, 'fichas:', (H[k].match(/class="articulo"/g) || []).length);
