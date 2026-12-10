// Pasada automática T5. node ap6.js [--ia] [--literal] [--frag] [--loose] [--muestra] [--todas] [--apply]
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma6.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par6.json','utf8'));
const NOM=['','Reglamento (UE) 2018/1861, del Parlamento Europeo y del Consejo, de 28 de noviembre de 2018, relativo al Sistema de Información de Schengen (SIS) en el ámbito de las inspecciones fronterizas','Reglamento (CE) n.º 767/2008, del Parlamento Europeo y del Consejo, de 9 de julio de 2008, sobre el Sistema de Información de Visados (VIS)','Reglamento (CE) n.º 810/2009, del Parlamento Europeo y del Consejo, de 13 de julio de 2009, por el que se establece un Código comunitario sobre visados (Código de visados)','Reglamento (UE) 2019/1155, del Parlamento Europeo y del Consejo, de 20 de junio de 2019, por el que se modifica el Reglamento (CE) n.º 810/2009 (Código de visados)','Reglamento (UE) n.º 977/2011 de la Comisión, de 3 de octubre de 2011, que modifica el Reglamento (CE) n.º 810/2009 (Código de visados)','Reglamento (UE) 2024/1358, del Parlamento Europeo y del Consejo, de 14 de mayo de 2024, sobre la creación del sistema «Eurodac»','Orden AEC/240/2011, de 4 de enero, por la que se crea el fichero de datos de carácter personal del Sistema de Información de Visados Nacional y de la Autoridad Nacional del VIS'];
exports.NOM=NOM;
exports.loc=p=>/^cons /.test(p.art)?'Considerando '+p.art.slice(5):/^anexo/.test(p.art)?'Anexo '+p.art.slice(6).toUpperCase().replace('ÚNICO','único'):'Art. '+p.art+(p.ap?'.'+p.ap:'');
if(require.main!==module)return;
P.forEach(p=>{p.n=' '+norm(p.txt)+' '});
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const A=a=>process.argv.includes(a);const IA=A('--ia'),LOOSE=A('--loose'),apply=A('--apply');
const Q=preguntas(5).filter(x=>x.q.id.includes('ia')===IA);
const rev=[],ok=[],sin=[],cambios=[];
const loc=exports.loc;
for(const o of Q){const q=o.q;const rr=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 if(/^«/.test(rr)&&!A('--redo'))continue;
 const nm=normaDe(q);if(!nm){sin.push(q.id);continue}
 const neg=/incorrect|falsa|no es correct|\bNO\b|excepto|salvo|no corresponde|no se (?:incluye|considera)/i.test(q.pregunta);
 const lit=norm(rr.replace(/^[«"“]|[»"”]$/g,'').replace(/([a-záéíóúñ])-s?([a-záéíóúñ])/g,'$1$2'));const op=norm(q.opciones[q.correcta]);
 const fr=t=>{const w=t.split(' ');return A('--frag')&&w.length>=9?[w.slice(0,8).join(' '),w.slice(-8).join(' ')]:[]};
 const cands=(neg?[lit].concat(fr(lit)):[op].concat(fr(op),[lit],fr(lit))).filter(x=>x.length>=18);
 let hits=[],how='';
 for(const c of cands){hits=P.map((p,i)=>p.nm===nm&&p.n.includes(' '+c+' ')?i:-1).filter(i=>i>=0);if(hits.length){how='literal';break}}
 const w=words(q.pregunta+' '+(neg?'':q.opciones[q.correcta])+' '+rr);
 const score=i=>w.filter(x=>P[i].n.includes(' '+x+' ')).length/(w.length||1);
 if(!hits.length&&!A('--literal')){const sc=P.map((p,i)=>[p.nm===nm?score(i):0,i]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=(LOOSE?0.6:0.75)&&sc[0][0]-sc[1][0]>=(LOOSE?0.04:0.1)){hits=[sc[0][1]];how='palabras'}}
 if(!hits.length){sin.push(q.id);continue}
 let best=hits[0];
 if(hits.length>1){const f=hits.filter(i=>!/^cons/.test(P[i].art));if(f.length&&!/considerando/i.test(q.pregunta+q.explicacion))hits=f;hits.sort((a,b)=>score(b)-score(a));best=hits[0];if(hits.length>1&&score(hits[0])-score(hits[1])<(LOOSE?0.03:0.08)){rev.push({id:q.id,hits});continue}}
 const p=P[best];if(p.txt.length>3200||p.txt.length<20){rev.push({id:q.id,hits:[best],largo:1});continue}
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push({id:q.id,hits:[best],fmt:1});continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');
 const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');
 tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const ex=mr[1]+'<span class="ref-norma">'+loc(p)+' · '+NOM[p.nm]+'</span><span class="ref-concepto">«'+p.txt.replace(/"/g,'\\"')+'»</span>'+tail;
 ok.push({id:q.id,how,loc:loc(p),q:q.pregunta.slice(0,90),c:q.opciones[q.correcta].slice(0,60),t:p.txt.slice(0,130)});cambios.push([o,ex]);
}
console.log({ok:ok.length,rev:rev.length,sin:sin.length});
if(A('--muestra'))ok.filter(x=>A('--todas')||x.how==='palabras').forEach(x=>console.log(x.id,x.how,x.loc,'|',x.q,'=>',x.c,' || ',x.t));
fs.writeFileSync(process.env.TEMP+'/rev6'+(IA?'ia':'')+'.json',JSON.stringify({rev,sin}));
if(apply){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
