// Pasada por localizador del lila viejo. node lila6.js [--ia] [--min 0.45] [--muestra] [--apply]
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma6.js');const {NOM,loc}=require('./ap6.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par6.json','utf8'));P.forEach(p=>{p.n=' '+norm(p.txt)+' '});
const A=a=>process.argv.includes(a);const IA=A('--ia');const MIN=+(process.argv[process.argv.indexOf('--min')+1]||0.45)||0.45;
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta senale opcion correcta incorrecta respecto segun reglamento articulo todas son correctas'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const ORD='bis ter quater quinquies sexies septies octies novies decies undecies duodecies terdecies quaterdecies quindecies sexdecies septdecies octodecies novodecies vicies'.split(' ');
const re=/(?:art(?:[ií]culo|\.)?|considerando|anexo)\s*(\d+|[IVX]+)(?:\s?(bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies|quindecies|sexdecies|septdecies|octodecies|novodecies|vicies))?(?:[.,]?\s*(?:apartado\s*)?(\d+))?/i;
const Q=preguntas(5).filter(x=>x.q.id.includes('ia')===IA);const ok=[],rev=[],cambios=[];
for(const o of Q){const q=o.q;const rr=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');if(/^«/.test(rr))continue;
 const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');const nm=normaDe(q);
 const m=l.match(re);if(!m||!nm){rev.push([q.id,'sin locator']);continue}
 let art=m[1].toLowerCase(),ap=m[3]?+m[3]:0;const cons=/considerando/i.test(l.slice(0,m.index+14));const anx=/anexo/i.test(l.slice(Math.max(0,m.index),m.index+8));
 const key=cons?'cons '+art:anx?'anexo '+m[1].toUpperCase():art+(m[2]?' '+m[2].toLowerCase():'');
 let C=P.map((p,i)=>i).filter(i=>P[i].nm===nm&&P[i].art===key);
 if(!C.length&&nm===3){C=P.map((p,i)=>i).filter(i=>P[i].nm===4&&P[i].art===key)}
 if(!C.length){rev.push([q.id,'art no está '+key+' n'+nm]);continue}
 const w=words(q.pregunta.replace(/^[^.]*\.\s*/,'')+' '+q.opciones.join(' ')+' '+rr+' '+q.opciones[q.correcta]);
 const sc=i=>w.filter(x=>P[i].n.includes(' '+x+' ')).length/(w.length||1);
 const gen=/^(todas|todos|ambas|ninguna|las dos|a y b|b y c|a y c)/i.test(norm(q.opciones[q.correcta]))||words(q.opciones[q.correcta]).length<2;const neg=/incorrect|falsa|NO|excepto|salvo/i.test(q.pregunta);
 const wA=words(q.opciones[q.correcta]+' '+rr);const sA=i=>wA.filter(x=>P[i].n.includes(' '+x+' ')).length/(wA.length||1);const useA=!gen&&!neg;const S=i=>useA?sA(i)+0.2*sc(i):sc(i);
 let best=C.slice().sort((a,b)=>S(b)-S(a))[0];
 const pref=C.find(i=>P[i].ap===ap&&ap);if(pref!==undefined&&S(pref)>=S(best)-0.1)best=pref;
 if((useA?sA(best)<0.6:sc(best)<Math.max(MIN,0.6))||P[best].txt.length>3500){rev.push([q.id,'score '+sc(best).toFixed(2)+' '+key]);continue}
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push([q.id,'fmt']);continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const p=P[best];const ex=mr[1]+'<span class="ref-norma">'+loc(p)+' · '+NOM[p.nm]+'</span><span class="ref-concepto">«'+p.txt.replace(/"/g,'\\"')+'»</span>'+tail;
 ok.push({id:q.id,loc:loc(p),sc:sc(best).toFixed(2),q:q.pregunta.slice(-80),c:q.opciones[q.correcta].slice(0,50),t:p.txt.slice(0,90)});cambios.push([o,ex])}
console.log({ok:ok.length,rev:rev.length});
if(A('--muestra'))ok.forEach(x=>console.log(x.id,x.loc,x.sc,'|',x.q,'=>',x.c,'||',x.t));
if(A('--rev'))rev.forEach(r=>console.log('REV',r.join(' ')));
if(A('--apply')){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
