const fs=require('fs');
let o=fs.readFileSync('repaso-t5-prueba-esquemas.html','utf8');
const w={};new Function('window',fs.readFileSync('clave-tests/t5-esq.js','utf8'))(w);const E=w.CLAVE_ESQ[5];
const link=o.match(/#repasar=([^&"]*)/)[1].split(',');
const all=[...new Set([...E,...link])];
console.log('esq',E.length,'enlazadas',link.length,'union',all.length);
o=o.replace(/#repasar=[^&"]*/,'#repasar='+all.join(','))
 .replace(/Test del esquema \(\d+\)/,'Test del esquema ('+all.length+')')
 .replace('<title>Tema 5 · PRUEBA esquema clave</title>','<title>Tema 5 · Esquema clave</title>')
 .replace('<h1>PRUEBA · ','<h1>')
 .replace(/(de Forma\.)(<\/div>)/,'$1 El test y las preguntas y respuestas incluyen las '+all.length+' del tema.$2');
fs.writeFileSync('repaso-t5-esquema-clave-nuevo.html',o);
fs.writeFileSync('clave-tests/t5-esq.js','/* generado por prompts/herramientas/clave-v5/t5-hacer.js; no editar a mano */\n(window.CLAVE_ESQ=window.CLAVE_ESQ||{})[5]='+JSON.stringify(all)+';\n');
let s=fs.readFileSync('service-worker.js','utf8').replace('oposicion-cache-v1021','oposicion-cache-v1022');fs.writeFileSync('service-worker.js',s);
