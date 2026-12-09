const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma1.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par1.json','utf8'));
const NOM=['','Ley Orgánica 18/2003, de 10 de diciembre, de Cooperación con la Corte Penal Internacional','Carta de los Derechos Fundamentales de la Unión Europea','Estatuto del Consejo de Europa, hecho en Londres el 5 de mayo de 1949','Convenio Europeo de Derechos Humanos','Estatuto de Roma de la Corte Penal Internacional, hecho en Roma el 17 de julio de 1998','Acuerdo sobre Privilegios e Inmunidades de la Corte Penal Internacional, hecho en Nueva York el 9 de septiembre de 2002'];
const PREF=['','Ley Orgánica 18/2003','Carta de los Derechos Fundamentales','Estatuto del Consejo de Europa','Convenio Europeo','Estatuto de Roma','Acuerdo sobre Privilegios'];
P.forEach(p=>{p.txt=p.txt.replace(/^(\d{1,2}\. )?[A-ZÁÉÍÓÚÑ0-9 ,\-–()\/«»]{4,}\.\s+(?=[A-ZÁÉÍÓÚ¿«"‘])/,'$1').trim();p.n=' '+norm(p.txt)+' ';p.nm=PREF.findIndex((x,i)=>i&&p.norma.startsWith(x))});
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const apply=process.argv.includes('--apply');const LOOSE=process.argv.includes('--loose');
const IA=process.argv.includes('--ia');const Q=preguntas(1).filter(x=>x.q.id.includes('ia')===IA);
const rev=[],ok=[],sin=[];let nuevo=src;const cambios=[];
for(const o of Q){const q=o.q;const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 if(r.length>=150&&P.every(p=>1)&&r.length>=150)continue;
 const nm=normaDe(q);if(!nm){sin.push(q.id);continue}
 const lit=norm(r.replace(/^[«"]|[»"]$/g,'').replace(/([a-záéíóúñ])-s?([a-záéíóúñ])/g,'$1$2'));const op=norm(q.opciones[q.correcta]);
 const cands=[lit,op].filter(x=>x.length>=18);
 const mencionaEM=/exposici[oó]n de motivos|pre[aá]mbulo/i.test(q.pregunta+q.explicacion);
 let hits=[],how='';
 for(const c of cands){hits=P.map((p,i)=>p.nm===nm&&p.n.includes(' '+c+' ')?i:-1).filter(i=>i>=0);if(hits.length){how='literal';break}}
 const w=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r);
 const score=i=>w.filter(x=>P[i].n.includes(' '+x+' ')).length/(w.length||1);
 if(!hits.length){const sc=P.map((p,i)=>[p.nm===nm?score(i):0,i]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=(LOOSE?0.6:0.75)&&sc[0][0]-sc[1][0]>=(LOOSE?0.04:0.1)){hits=[sc[0][1]];how='palabras'}}
 if(!hits.length){sin.push(q.id);continue}
 if(hits.length>1&&!mencionaEM){const f=hits.filter(i=>!/^(Exposición|Preámbulo)/.test(P[i].art));if(f.length)hits=f}
 let best=hits[0];
 if(hits.length>1){hits.sort((a,b)=>score(b)-score(a));best=hits[0];if(score(hits[0])-score(hits[1])<(LOOSE?0.03:0.08)){rev.push({id:q.id,hits});continue}}
 const p=P[best];if(p.txt.length>2600||p.txt.length<20){rev.push({id:q.id,hits:[best],largo:1});continue}
 // construir explicación
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push({id:q.id,hits:[best],fmt:1});continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');
 const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');
 tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const ap=(p.txt.match(/^(\d{1,2})\. /)||[])[1];
 const loc=/^(Exposición|Preámbulo)/.test(p.art)?p.art:'Art. '+p.art+(ap?'.'+ap:'');
 const nomb=(p.proto?p.proto+' al ':'')+NOM[nm].replace(/^Convenio Europeo/,p.proto?'Convenio Europeo':'Convenio Europeo');
 const ex=mr[1]+'<span class="ref-norma">'+loc+' · '+nomb+'</span><span class="ref-concepto">«'+p.txt.replace(/^\d{1,2}\. /,ap?ap+'. ':'').replace(/"/g,'\\"')+'»</span>'+tail;
 ok.push({id:q.id,how,loc,q:q.pregunta.slice(0,90),c:q.opciones[q.correcta].slice(0,60),t:p.txt.slice(0,130)});cambios.push([o,ex]);
}
console.log({ok:ok.length,rev:rev.length,sin:sin.length});if(process.argv.includes('--muestra'))ok.filter(x=>x.how==='palabras').forEach(x=>console.log(x.id,x.how,x.loc,'|',x.q,'=>',x.c,' || ',x.t));
fs.writeFileSync(process.env.TEMP+'/rev1'+(IA?'ia':'')+'.json',JSON.stringify({rev,sin}));
if(apply){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
