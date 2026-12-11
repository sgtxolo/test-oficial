// T2 (11/12/2026) — correcciones puntuales de lila + rojo tras la auditoría (ver notas-t2-partB.md). node fix2b.js [--apply]
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
function marcar(txt,opt){const ws=[...txt.matchAll(/\S+/g)].map(m=>({s:m.index,e:m.index+m[0].length,n:norm(m[0])}));const ow=norm(opt).split(' ').filter(Boolean);if(ow.length<1)return txt;
 for(let L=Math.min(ow.length,14);L>=(ow.length===1?1:2);L--){for(let i=0;i+L<=ws.length;i++){const seg=ws.slice(i,i+L).map(w=>w.n).filter(Boolean);if(seg.length<L)continue;const j=ow.join(' ').indexOf(seg.join(' '));if(j<0)continue;if(L<3&&seg.join('').length<8)continue;
   return txt.slice(0,ws[i].s)+'<mark class="ex-key">'+txt.slice(ws[i].s,ws[i+L-1].e)+'</mark>'+txt.slice(ws[i+L-1].e)}}return txt}
const LILA='Ley 10/2010, de 28 de abril, de prevención del blanqueo de capitales y de la financiación del terrorismo';
const T=fs.readFileSync(R+'prompts/temario-limpio/tema2/temario.txt','utf8').split('\n');
const lim=s=>s.replace(/-\n/g,'').replace(/\n/g,' ').replace(/\b([A-ZÁÉÍÓÚ]) ([a-záéíóúñ]{2,})/g,(m,a,b)=>/^(?:La|El|Lo|Los|Las|En|Un|Una|Si|Se|Es|Al|De|Por|Con|Sin|Su|Y|A|O|E|U)$/.test(a+b)||false?m:m).replace(/\s+/g,' ').trim();
// Art. 14.7 (líneas 1320-1323 del temario limpio)
const r147=(T.slice(1318,1323).join(' ')).replace(/alle-\s*gados/,'allegados').replace(/co-\s*municación/,'comunicación').replace(/b\)\s+R ealizar/,'b) Realizar').replace(/^\s*7\.\s*/,'7. ').replace(/\s+/g,' ').trim();
const FIX={
 '2-ia-1514':{lila:'Art. 14.7 · '+LILA,rojo:r147},
 '2-751':{copia:'2-534',neg:true}
};
const Q=preguntas(2);const by=Object.fromEntries(Q.map(o=>[o.q.id,o]));const cambios=[];
for(const id in FIX){const o=by[id];if(!o)throw new Error('falta '+id);const f=FIX[id];let lila=f.lila,rojo=f.rojo;
 if(f.copia){const s=by[f.copia].q.explicacion;lila=(s.match(/<span class="ref-norma">([\s\S]*?)<\/span>/)||[])[1];rojo=(s.match(/<span class="ref-concepto">«([\s\S]*?)»<\/span>/)||[])[1].replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');}
 let h=esc(rojo);if(!f.neg)h=marcar(esc(rojo),o.q.opciones[o.q.correcta]);
 let ex=o.q.explicacion.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,()=>'<span class="ref-norma">'+lila+'</span>').replace(/<span class="ref-concepto">[\s\S]*?<\/span>/,()=>'<span class="ref-concepto">«'+h+'»</span>');
 cambios.push([o,ex]);console.log(id,'->',lila.slice(0,14),'|',rojo.slice(0,90),'… ('+rojo.length+')');}
if(process.argv.includes('--apply')){let s=fs.readFileSync(R+'test-oficial-conocimiento.html','utf8');
 for(const [o,ex] of cambios){const re='{"id":"'+o.q.id+'","pregunta"';const i=s.indexOf(re);if(i<0)throw new Error('no está '+o.q.id);const {fin}=require('./lib.js');let d=0,str=false,e=false,j=i;for(;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c==='\\')e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d){j++;break}}}
  const q=JSON.parse(s.slice(i,j));q.explicacion=ex;s=s.slice(0,i)+JSON.stringify(q)+s.slice(j);}
 fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado',cambios.length);}
