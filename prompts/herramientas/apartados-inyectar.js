// Copia apartados-reglas.js dentro de test-oficial-conocimiento.html (idempotente).
// Uso desde la carpeta del proyecto: node prompts/herramientas/apartados-inyectar.js
const fs = require('fs');
const F = 'test-oficial-conocimiento.html';
let s = fs.readFileSync(F, 'utf8');
const reglas = fs.readFileSync(__dirname + '/apartados-reglas.js', 'utf8').replace(/\r\n/g, '\n').trim();
const bloque = '/*AP-REGLAS-INI*/\n' + reglas + '\nconst PG_APARTADOS = window.PG_AP_REGLAS;\n/*AP-REGLAS-FIN*/';
const a = s.indexOf('/*AP-REGLAS-INI*/');
if (a >= 0) { const b = s.indexOf('/*AP-REGLAS-FIN*/', a) + '/*AP-REGLAS-FIN*/'.length; s = s.slice(0, a) + bloque + s.slice(b); }
else {
  const i = s.indexOf('const PG_APARTADOS = {'); if (i < 0) throw new Error('sin PG_APARTADOS');
  const j = s.indexOf('\n', i); s = s.slice(0, i) + bloque + s.slice(j);
}
// Desplegable: normas con preguntas (oficiales + IA + Forma) y su número
const viejo = 'PG_APARTADOS[String(configState.temaBase)]:null;if(lista&&lista.length){configState.apartado&&!lista.includes(configState.apartado)&&(configState.apartado=""),bloque.style.display="block";const sel=document.getElementById("select-apartado");sel.innerHTML=\'<option value="">Todos los apartados</option>\'+lista.map(a=>`<option value="${a}" ${configState.apartado===a?"selected":""}>${a}</option>`).join("")}';
const nuevo = 'apartadosDeTema(configState.temaBase,todasPreguntasDe(configState.temaBase)):null;if(lista&&lista.length){configState.apartado&&!lista.includes(configState.apartado)&&(configState.apartado=""),bloque.style.display="block";const sel=document.getElementById("select-apartado");const nAp={};todasPreguntasDe(configState.temaBase).forEach(q=>{const k=apartadoNorma(configState.temaBase,q);nAp[k]=(nAp[k]||0)+1});sel.innerHTML=\'<option value="">Todos los apartados</option>\'+lista.map(a=>`<option value="${a}" ${configState.apartado===a?"selected":""}>${a} (${nAp[a]||0})</option>`).join("")}';
if (s.includes(viejo)) s = s.replace(viejo, nuevo); else if (!s.includes(nuevo)) throw new Error('sin actualizarBloqueApartado');
// Filtro: compara la norma, no el texto exacto del apartado
const fv = 'configState.apartado&&(l=l.filter(q=>q.apartado===configState.apartado))';
const fn = 'configState.apartado&&(l=l.filter(q=>apartadoNorma(e,q)===configState.apartado))';
if (s.includes(fv)) s = s.split(fv).join(fn); else if (!s.includes(fn)) throw new Error('sin filtro');
fs.writeFileSync(F, s);
console.log('ok');
