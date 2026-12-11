const {preguntas,norm}=require('./lib.js');const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const re=/incorrect|\bNO\b|excepto|falsa|todas|todos|ninguna|salvo|son correctas|es correcta/i;const bad=[];let n=0;
for(const {q} of preguntas(6)){const opt=q.opciones[q.correcta];if(re.test(q.pregunta)||re.test(opt))continue;n++;
 const r=norm(((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,''));
 const w=[...new Set(norm(opt).split(' ').filter(x=>x.length>3&&!sw.has(x)))];if(!w.length)continue;
 const f=w.filter(x=>r.includes(x.slice(0,Math.max(4,x.length-2)))).length/w.length;if(f<0.6)bad.push([q.id,+f.toFixed(2),opt.slice(0,90),((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'').slice(0,28)])}
console.log('auditadas',n,'fallan',bad.length);console.log(bad.map(x=>x.join(' | ')).join('\n'));
