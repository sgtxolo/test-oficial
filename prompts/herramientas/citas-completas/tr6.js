// Pasada con transcrito.txt: node tr6.js [--ia] [--muestra] [--apply]
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma6.js');const {NOM}=require('./ap6.js');
const T=fs.readFileSync(R+'prompts/temario-limpio/tema5/transcrito.txt','utf8').split(/\r?\n/).filter(l=>/^\[\d+\]/.test(l)).map(l=>{const m=l.match(/^\[(\d+)\]\s*(.*)$/);return {pg:+m[1],txt:m[2].trim()}});
T.forEach(p=>p.n=' '+norm(p.txt)+' ');
const A=a=>process.argv.includes(a);const IA=A('--ia');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta senale opcion correcta incorrecta respecto segun reglamento articulo todas son correctas'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const ORD='bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies|quindecies|sexdecies|septdecies|octodecies|novodecies|vicies';
const re=/art(?:[ií]culo|\.)?\s*(\d+)(?:\s?(bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies|quindecies|sexdecies|septdecies|octodecies|novodecies|vicies))?(?:[.,]?\s*(?:apartado\s*)?(\d+))?/i;
const Q=preguntas(5).filter(x=>x.q.id.includes('ia')===IA);const ok=[],cambios=[];console.log('transcrito',T.length);
for(const o of Q){const q=o.q;const rr=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');if(/^«/.test(rr))continue;
 const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');const nm=normaDe(q);if(nm!==2&&nm!==3)continue;
 const gen=/^(todas|todos|ambas|ninguna)/i.test(norm(q.opciones[q.correcta]));const neg=/incorrect|falsa|excepto|salvo/.test(q.pregunta);
 const wA=words((gen||neg?q.pregunta.slice(-120):q.opciones[q.correcta])+' '+rr);if(wA.length<4)continue;
 const sc=p=>wA.filter(x=>p.n.includes(' '+x+' ')).length/wA.length;
 const best=T.slice().sort((a,b)=>sc(b)-sc(a))[0];if(sc(best)<0.75)continue;if(!gen&&!neg&&!words(q.opciones[q.correcta]).every(x=>best.n.includes(' '+x+' ')))continue;
 const m=l.match(re);const art=m?m[1]+(m[2]?' '+m[2].toLowerCase():''):null;if(!art)continue;
 const mp=best.txt.match(/^(\d{1,2})[.)] /);const ap=(mp?mp[1]:'')||m[3]||'';const lnm=/767.2008|Reglamento VIS/i.test(l)?2:/810.2009|C.digo de visados/i.test(l)?3:nm;if(lnm!==nm)continue;
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr)continue;
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const locS='Art. '+art+(ap?'.'+ap:'');const body=best.txt.replace(/^\d{1,2}[.)] /,ap&&mp?ap+'. ':'');
 const ex=mr[1]+'<span class="ref-norma">'+locS+' · '+NOM[nm]+' (texto consolidado)</span><span class="ref-concepto">«'+body.replace(/"/g,'\\"')+'»</span>'+tail;
 ok.push({id:q.id,locS,sc:sc(best).toFixed(2),q:q.pregunta.slice(-70),c:q.opciones[q.correcta].slice(0,45),t:best.txt.slice(0,100)});cambios.push([o,ex])}
console.log({ok:ok.length});if(A('--muestra'))ok.forEach(x=>console.log(x.id,x.locS,x.sc,'|',x.q,'=>',x.c,'||',x.t));
if(A('--apply')){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
