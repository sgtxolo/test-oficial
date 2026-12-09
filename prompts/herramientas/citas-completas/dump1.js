// node dump1.js T N  -> vuelca N IA del tema T aún sin explicación por opciones
const {preguntas}=require('./lib.js');const T=+process.argv[2],N=+process.argv[3]||45;
const Q=preguntas(T).filter(x=>x.q.id.includes('ia')&&!/ex-opc/.test(x.q.explicacion));
console.error('pendientes',Q.length);
for(const {q} of Q.slice(0,N)){const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'').slice(0,300);
console.log(q.id.replace(/^\d+-ia-/,'')+' | '+q.pregunta.replace(/^.*?\. /,'').slice(0,230)+'\n'+q.opciones.map((o,i)=>'ABCD'[i]+(i===q.correcta?'*':'')+') '+o.slice(0,150)).join('\n')+'\nR: '+r+'\n')}
