// Completa el enlace al esquema (mapa-preguntas.js y mapa-fijo) y al temario subrayado de las preguntas de T21 y T23
// que no los tenían. Esquema: ficha de la norma y artículo citados; si no, el párrafo que mejor puntúa. Subrayado: pieza
// del artículo de esa ficha. Se puede repetir. Uso (cwd = proyecto): node prompts/herramientas/enlaces-t21-t23-resto.js [--ver]
const fs = require('fs'), path = require('path');
process.chdir(path.resolve(__dirname, '..', '..'));
const E = require('./enlaces-t13-t16-lib.js');
const ver = process.argv.includes('--ver');
const s = fs.readFileSync('test-oficial-conocimiento.html', 'utf8'), BS = String.fromCharCode(92);
const MP = 'esquemas-datos/mapa-preguntas.js';
let mp = fs.readFileSync(MP, 'utf8');
/* normas del T21 por rango de fichas del esquema: [desde, hasta, clave, patrón] */
const N21 = [[472, 999, 'v63', /1963|consular/i], [387, 439, 'v61', /1961|relaciones diplom/i], [440, 471, 'ins', /1\/2024|detenci[oó]n policial/i],
  [0, 9, 'a', /6\/1984|habeas/i], [10, 24, 'b', /2\/1989|procesal militar/i], [25, 32, 'c', /19\/1994|testigos y peritos/i], [33, 34, 'd', /3\/2003/i], [35, 43, 'e', /10\/2007|\bADN\b/i],
  [44, 67, 'f', /4\/1985|extradici[oó]n pasiva/i], [68, 85, 'g', /11\/2003|equipos? conjuntos?/i], [86, 103, 'h', /25\/2007|conservaci[oó]n de datos/i], [104, 341, 'i', /23\/2014|reconocimiento mutuo/i], [342, 386, 'j', /4\/2015|v[íi]ctima/i]];
const norma21 = q => {
  const ref = ((q.explicacion || '').match(/ref-norma">([^<]*)/) || [])[1] || '';
  for (const x of [ref, q.apartado || '', q.pregunta]) { const n = N21.find(n => n[3].test(x)); if (n) return n; }
  return null;
};
const ids = t => { const out = []; for (const m of s.matchAll(new RegExp('\\{"id":"(' + t + '-(?:ia-)?\\d+)","pregunta"', 'g'))) { let d = 0, str = false, e = false, j = m.index; for (; j < s.length; j++) { const c = s[j]; if (str) { if (e) e = false; else if (c === BS) e = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) break; } out.push(JSON.parse(s.slice(m.index, j + 1))); } return out; };
const ORD = { primero: 1, segundo: 2, tercero: 3, cuarto: 4, quinto: 5, sexto: 6, septimo: 7, octavo: 8, noveno: 9, decimo: 10, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22 };
for (const t of [21, 23]) {
  const us = E.F.unidades(E.ESQ[t - 1], t);
  const cab = {}; us.forEach(u => { const k = +u.pid.split('-')[1]; if (!(k in cab)) cab[k] = u.cab; });
  const MF = `prompts/herramientas/tema${t}/mapa-fijo-t${t}.json`;
  const mf = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {};
  const Q = ids(t); const nuevosE = [];
  for (const q of Q) {
    if (mp.includes('"' + q.id + '":')) continue;
    const ref = ((q.explicacion || '').match(/ref-norma">([^<]*)/) || [])[1] || String(q.explicacion || '').replace(/<[^>]+>/g, ' ');
    const a = (ref + ' ¦ ' + q.pregunta + ' ¦ ' + String(q.explicacion || '').replace(/<[^>]+>/g, ' ')).match(/(?:art(?:\.|[íi]culos?))\s*(\d+(?:\s*(?:bis|ter|quater|quáter))?)/i);
    const n = t === 21 ? norma21(q) : null;
    let cand = n ? us.filter(u => { const k = +u.pid.split('-')[1]; return k >= n[0] && k <= n[1]; }) : us;
    if (!cand.length) cand = us;
    if (a) { const num = a[1].toLowerCase().replace('á', 'a'); const c = cand.filter(u => u.cab === 'articulo ' + num || u.cab.startsWith('articulo ' + num + ' ') || ORD[(u.cab.match(/^articulo ([a-z]+)/) || [])[1]] === +num); if (c.length) cand = c; else if (n && n[2] === 'v63') continue; }
    let best = null, bs = -1e9, bm = -1;
    for (const u of cand) { const r = E.F.puntuar(q, u); if (r.s > bs) { bs = r.s; best = u; bm = r.mark; } }
    /* Convención de 1963: solo parte de sus artículos está en el esquema; sin artículo citado se enlaza únicamente si el texto está ahí */
    if (n && n[2] === 'v63' && !a) { const w3 = x => { const w = E.F.norm(x).split(' '); const g = []; for (let i = 0; i + 3 <= w.length; i++) g.push(w.slice(i, i + 3).join(' ')); return g; }; const g = w3(q.opciones[q.correcta]); const T = ' ' + us.filter(u => u.pid.split('-')[1] === best.pid.split('-')[1]).map(u => u.T).join(' ') + ' '; if (g.length < 3 || g.filter(x => T.includes(x)).length / g.length < 0.6) continue; }
    const par = best.pid.slice(String(t).length + 1) + (bm >= 0 ? '-' + bm : '');
    mf[q.id] = par; mp = mp.replace('window.MAPA_PREG={', () => `window.MAPA_PREG={"${q.id}":"${t}-${par}",`); nuevosE.push(q.id);
    if (ver) console.log(q.id, n && n[2], best.cab.slice(0, 50), '|', q.pregunta.slice(0, 90));
  }
  /* subrayado */
  const DS = `expres-subrayado/datos-t${t}.js`; const w = {}; new Function('window', fs.readFileSync(DS, 'utf8'))(w);
  const S = w.EXSUB[t], I = new Set(S.piezas.map(p => p.id));
  const pieza = (k) => {
    const c = cab[k] || '';
    const m = c.match(/^articulo (\d+|[a-z]+)/); const art = m ? (/^\d+$/.test(m[1]) ? m[1] : ORD[m[1]]) : null;
    if (t === 23) return art ? 'a-' + art : 'a-pre';
    const n = N21.find(x => k >= x[0] && k <= x[1])[2];
    if (n === 'ins') { const ap = c.match(/^apendice ([ivx]+)(?: (\d))?/); if (ap) return 'x-apendice' + (ap[2] ? 'i' + ap[2] : ap[1]) + 'instruccion120'; const num = (c.match(/^(\d+)/) || [])[1]; if (!num) return 'x-preambuloinstruccion120'; return num === '10' ? 'x-anexopunto101instruccion120' : 'x-anexopunto' + num + 'instruccion120'; }
    if (n === 'v61' || n === 'v63') return art ? 'x-art' + art + n : null;
    if (art) { const id = n + '-' + art; if (I.has(id)) return id; return [...I].find(x => x.startsWith('x-art' + art + { a: 'leyorganica619', b: 'leyorganica219', e: 'leyorganica102', f: 'ley41985', g: 'ley112003', i: 'ley232014' }[n])) || null; }
    if (k === 29) return 'x-disposicionadicionalprimeraley191994';
    if (k === 80) return 'x-disposicionadicionalprimeraley112003';
    const d = c.replace(/[^a-z]/g, ''); const norm = { a: 'leyorganica619', c: 'leyorganica191994', d: 'leyorganica320', e: 'leyorganica102', g: 'ley112003', h: 'ley252007', i: 'ley232014', j: 'ley42015', f: 'ley41985' }[n];
    return [...I].find(x => x.startsWith('x-' + d) && x.includes(norm)) || { c: 'c-4', d: 'x-artunico1leyorganica320', e: 'e-9', i: 'i-223', j: 'j-35', f: 'f-22', g: 'g-12', h: 'h-10', a: 'a-9', b: 'b-214' }[n];
  };
  const pon = {}, sin = [];
  for (const q of Q) {
    if (I.has(S.preg[q.id])) continue;
    const m = mp.match(new RegExp('"' + q.id + '":"' + t + '-(\\d+)')); if (!m) { sin.push(q.id + ' sin ficha'); continue; }
    const p = pieza(+m[1]);
    if (p && I.has(p)) pon[q.id] = p; else sin.push(q.id + ' ' + m[1] + ' ' + p);
  }
  console.log('T' + t, 'esquema nuevas', nuevosE.length, '· subrayado puestas', Object.keys(pon).length, '· sin', sin.length, sin.slice(0, 40).join(' | '));
  if (ver) continue;
  fs.writeFileSync(MF, JSON.stringify(mf, null, 1));
  let ds = fs.readFileSync(DS, 'utf8'); const nuevas = [];
  for (const [id, p] of Object.entries(pon)) { const re = new RegExp('"' + id + '":"[^"]*"'); const k = ds.indexOf('"preg":{'); const antes = ds.slice(0, k), r = ds.slice(k); if (re.test(r)) ds = antes + r.replace(re, () => '"' + id + '":"' + p + '"'); else nuevas.push('"' + id + '":"' + p + '",'); }
  const k = ds.indexOf('"preg":{'); ds = ds.slice(0, k + 8) + nuevas.join('') + ds.slice(k + 8); fs.writeFileSync(DS, ds);
  const PE = `expres-subrayado/t${t}-preg-extra.json`; const pe = fs.existsSync(PE) ? JSON.parse(fs.readFileSync(PE, 'utf8')) : {};
  Object.assign(pe, pon); fs.writeFileSync(PE, JSON.stringify(pe, null, 1));
}
if (!ver) fs.writeFileSync(MP, mp);
