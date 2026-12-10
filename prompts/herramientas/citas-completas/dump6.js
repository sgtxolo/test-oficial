const {preguntas}=require('./lib.js');const N=+process.argv[2]||30;
const Q=preguntas(5).filter(x=>x.q.id.includes('ia')&&!/ex-opc/.test(x.q.explicacion));
console.error('pendientes',Q.length);
for(const {q} of Q.slice(+process.argv[3]||0,(+process.argv[3]||0)+N)){const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'').slice(0,90);
console.log(q.id.replace(/^\d+-ia-/,'')+'|'+q.pregunta.replace(/^.*?\. /,'').slice(-160)+'\n'+q.opciones.map((o,i)=>'ABCD'[i]+(i===q.correcta?'*':'')+')'+o.slice(0,170)).join('\n')+'\nR:'+r)}
