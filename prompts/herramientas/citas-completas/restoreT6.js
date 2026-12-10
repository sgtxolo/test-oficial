// Rehace el rojo de las preguntas de T6 con «(…)» (recorte) usando el localizador del lila: apartado completo del temario limpio.
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/parT6.json','utf8'));
const NOM=['','Ley Orgánica 4/2000, de 11 de enero, sobre derechos y libertades de los extranjeros en España y su integración social','Ley 12/2009, de 30 de octubre, reguladora del derecho de asilo y de la protección subsidiaria'];
let s=src;const ch=[],sin=[];
for(const o of preguntas(6)){const q=o.q;const rr=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');if(!/\(…\)/.test(rr)||/^[«"]\(…\)/.test(rr)===false&&false)continue;
 const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 const m=l.match(/^[Aa]rt(?:ículo|\.) (\d+(?: (?:bis|ter|quater|quinquies|sexies|septies|octies|nonies))?)(?:\.(\d+))?/);
 if(!m){sin.push(q.id+' '+l.slice(0,40));continue}
 const nm=/12\/2009|asilo/i.test(l)?2:1;const art=m[1].toLowerCase(),ap=m[2]?+m[2]:0;
 let us=P.filter(p=>p.nm===nm&&p.art===art&&(ap?p.ap===ap:true));if(!us.length){sin.push(q.id+' '+l.slice(0,40));continue}
 const txt=us.map(u=>u.txt).join(' ');
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){sin.push(q.id+' fmt');continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail;
 const loc=l.split(' · ')[0].replace(/^art\./,'Art.');
 ch.push([o,mr[1]+'<span class="ref-norma">'+(/ · /.test(l)?l:loc+' · '+NOM[nm])+'</span><span class="ref-concepto">«'+txt+'»</span>'+tail])}
for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i))s=s.slice(0,o.i)+JSON.stringify(Object.assign({},o.q,{explicacion:ex}))+s.slice(o.j);
if(process.argv.includes('--apply'))fs.writeFileSync(R+'test-oficial-conocimiento.html',s);
console.log({rehechas:ch.length,sin});
