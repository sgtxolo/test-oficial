// lista pendientes: node rest6.js [--ia] DESDE HASTA
const fs=require('fs');const {preguntas}=require('./lib.js');const {normaDe}=require('./norma6.js');
const IA=process.argv.includes('--ia');const a=process.argv.filter(x=>!x.startsWith('--')).slice(2).map(Number);
const L=preguntas(5).filter(o=>o.q.id.includes('ia')===IA).filter(o=>{const r=((o.q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');return !/^«/.test(r)});
fs.writeFileSync(process.env.TEMP+'/rest6'+(IA?'ia':'')+'.json',JSON.stringify(L.map(o=>o.q.id)));
console.log('pendientes',L.length);
L.slice(a[0]||0,a[1]||50).forEach(o=>{const q=o.q;const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 console.log(q.id+' n'+normaDe(q)+' | '+q.pregunta.slice(-170)+' => '+q.correcta+')'+q.opciones[q.correcta].slice(0,90)+' | L:'+l.slice(0,50)+' | R:'+r.slice(0,110))});
