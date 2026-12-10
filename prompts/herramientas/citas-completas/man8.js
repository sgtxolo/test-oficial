const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}={normaDe:()=>1};
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par8.json','utf8'));
const NOM=['','Ley Orgánica 6/1985, de 1 de julio, del Poder Judicial'];

P.forEach(p=>{p.n=' '+norm(p.txt)+' '});
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const apply=process.argv.includes('--apply');const LOOSE=process.argv.includes('--loose');
const MAN=JSON.parse(fs.readFileSync(__dirname+'/man8.json','utf8'));const Q=preguntas(8).filter(x=>MAN[x.q.id.replace(/^8-/,'')]);
const rev=[],ok=[],sin=[];let nuevo=src;const cambios=[];
for(const o of Q){const q=o.q;const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 const OPM=process.argv.includes('--op');const opn=norm(q.opciones[q.correcta]);if(OPM){if(opn.length<30||!/^«/.test(r)||(' '+norm(r)+' ').includes(' '+opn+' '))continue}else if(r.length>=150&&/^«/.test(r))continue;
 const nm=normaDe(q);if(!nm){sin.push(q.id);continue}
 const NEG=/incorrect|falsa|no es correct|\bNO\b|excepto|salvo/i.test(q.pregunta);
 const lit=norm(r.replace(/^[«"]|[»"]$/g,'').replace(/([a-záéíóúñ])-s?([a-záéíóúñ])/g,'$1$2'));const op=norm(q.opciones[q.correcta]);
 const FR=process.argv.includes('--frag');const fr=t=>{const w=t.split(' ');return FR&&w.length>=9?[w.slice(0,8).join(' '),w.slice(-8).join(' ')]:[]};const cands=(NEG?[lit].concat(fr(lit)):OPM?[op]:[op].concat(fr(op),[lit],fr(lit))).filter(()=>false);
 const mencionaEM=/exposici[oó]n de motivos|pre[aá]mbulo/i.test(q.pregunta+q.explicacion);
 let hits=[],how='manual';{const m=MAN[q.id.replace(/^8-/,'')];const pi=P.findIndex(p=>p.art===m[0]&&p.ap==+m[1]);if(pi<0){sin.push(q.id);continue}hits=[pi]}
 for(const c of cands){hits=P.map((p,i)=>p.nm===nm&&p.n.includes(' '+c+' ')?i:-1).filter(i=>i>=0);if(hits.length){how='literal';break}}
 const w=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r);
 const score=i=>w.filter(x=>P[i].n.includes(' '+x+' ')).length/(w.length||1);
 if(!hits.length&&!NEG&&!process.argv.includes('--literal')){const sc=P.map((p,i)=>[p.nm===nm?score(i):0,i]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=(LOOSE?0.6:0.75)&&sc[0][0]-sc[1][0]>=(LOOSE?0.04:0.1)){hits=[sc[0][1]];how='palabras'}}
 if(!hits.length){sin.push(q.id);continue}
 if(hits.length>1&&!mencionaEM){const f=hits.filter(i=>!/^(Exposición|Preámbulo)/.test(P[i].art));if(f.length)hits=f}
 let best=hits[0];
 if(hits.length>1){hits.sort((a,b)=>score(b)-score(a));best=hits[0];if(score(hits[0])-score(hits[1])<(LOOSE?0.03:0.08)){rev.push({id:q.id,hits});continue}}
 const p=P[best];if(p.txt.length>9000||p.txt.length<20){rev.push({id:q.id,hits:[best],largo:1});continue}
 // construir explicación
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push({id:q.id,hits:[best],fmt:1});continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');
 const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');
 tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const ap=(p.txt.match(/^(\d{1,2})\. /)||[])[1];
 const loc=/^anexo/.test(p.art)?'Anexo '+p.art.slice(6).toUpperCase()+(ap?'.'+ap:''):'Art. '+p.art+(ap?'.'+ap:'');
 const nomb=NOM[nm];
 const ex=mr[1]+'<span class="ref-norma">'+loc+' · '+nomb+'</span><span class="ref-concepto">«'+p.txt.replace(/^\d{1,2}\. /,ap?ap+'. ':'').replace(/"/g,'\\"')+'»</span>'+tail;
 ok.push({id:q.id,how,loc,q:q.pregunta.slice(0,90),c:q.opciones[q.correcta].slice(0,60),t:p.txt.slice(0,130)});cambios.push([o,ex]);
}
console.log({ok:ok.length,rev:rev.length,sin:sin.length});if(process.argv.includes('--muestra'))ok.filter(x=>process.argv.includes('--todas')||x.how==='palabras').forEach(x=>console.log(x.id,x.how,x.loc,'|',x.q,'=>',x.c,' || ',x.t));
fs.writeFileSync(process.env.TEMP+'/rev8'+''+'.json',JSON.stringify({rev,sin}));
if(apply){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
