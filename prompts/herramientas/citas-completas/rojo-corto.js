// node rojo-corto.js N [--muestra] [--apply]  -> recorta rojo >MAX y subraya en amarillo la frase de la respuesta
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');
const T=+process.argv[2];const A=a=>process.argv.includes(a);const SOLO=A("--solo-amarillo");const MAX=SOLO?1e9:650,OBJ=420;
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
function marcar(txt,opt){const ws=[...txt.matchAll(/\S+/g)].map(m=>({s:m.index,e:m.index+m[0].length,n:norm(m[0])}));
 const ow=norm(opt).split(' ').filter(Boolean);if(ow.length<1)return txt;
 for(let L=Math.min(ow.length,14);L>=(ow.length===1?1:2);L--){
  for(let i=0;i+L<=ws.length;i++){const seg=ws.slice(i,i+L).map(w=>w.n).filter(Boolean);if(seg.length<L)continue;
   const j=ow.join(' ').indexOf(seg.join(' '));if(j<0)continue;if(L<3&&seg.join('').length<8)continue;
   return txt.slice(0,ws[i].s)+'<mark class="ex-key">'+txt.slice(ws[i].s,ws[i+L-1].e)+'</mark>'+txt.slice(ws[i+L-1].e)}}
 const cw=[...new Set(ow.filter(w=>w.length>3&&!sw.has(w)))];if(cw.length<1)return txt;
 const need=Math.max(1,Math.ceil(cw.length*0.6));const W=Math.min(ws.length,ow.length+5);let best=null;
 for(let i=0;i+1<=ws.length;i++){const e=Math.min(ws.length,i+W);let hit=0,first=-1,last=-1;const seen=new Set();
  for(let k=i;k<e;k++){const n=ws[k].n;if(cw.includes(n)&&!seen.has(n)){seen.add(n);hit++;if(first<0)first=k;last=k}}
  if(hit>=need&&(!best||hit>best.hit||(hit===best.hit&&last-first<best.last-best.first)))best={hit,first,last}}
 if(best&&(cw.length>1||ow.join('').length>5))return txt.slice(0,ws[best.first].s)+'<mark class="ex-key">'+txt.slice(ws[best.first].s,ws[best.last].e)+'</mark>'+txt.slice(ws[best.last].e);
 return txt}
function recortar(txt,q){const ws=words(q.opciones[q.correcta]+' '+q.pregunta.slice(-160));
 const fr=txt.split(/(?<=[.;:]) (?=[A-ZÁÉÍÓÚ0-9(«])/);const sc=fr.map((f,i)=>({i,f,s:ws.filter(w=>norm(f).split(' ').includes(w)).length}));
 let best=sc.slice().sort((a,b)=>b.s-a.s||a.i-b.i);const pick=[];let len=0;
 for(const b of best){if(len>0&&len+b.f.length>OBJ)continue;pick.push(b);len+=b.f.length;if(len>=OBJ)break}
 pick.sort((a,b)=>a.i-b.i);let out='';let prev=-2;
 for(const p of pick){out+=(prev<0?(p.i>0?'(…) ':''):(p.i===prev+1?' ':' (…) '))+p.f;prev=p.i}
 if(pick[pick.length-1].i<fr.length-1)out+=' (…)';return out}
let s=src,n=0,cut=0,mk=0;const cambios=[];
for(const o of preguntas(T)){const q=o.q;const m=q.explicacion.match(/<span class="ref-concepto">([\s\S]*?)<\/span>/);if(!m)continue;
 let r=m[1].replace(/<[^>]+>/g,'');const ab=r[0];if(ab!=='«'&&ab!=='"')continue;const cb=ab==='«'?'»':'"';
 let body=r.replace(/^[«"]|[»"]$/g,'').replace(/\\"/g,'"');let nuevo=body;
 if(body.length>MAX){nuevo=recortar(body,q);cut++}
 const neg=/incorrect|falsa|excepto|salvo/i.test(q.pregunta);const gen=/^(todas|todos|ambas|ninguna)/i.test(norm(q.opciones[q.correcta]));
 let h=nuevo;if(!neg&&!gen){h=marcar(nuevo,q.opciones[q.correcta]);if(h!==nuevo)mk++}
 if(h===body)continue;
 const html='<span class="ref-concepto">'+ab+h.replace(/"/g,'\\"')+cb+'</span>';
 const ex=q.explicacion.replace(m[0],()=>html);cambios.push([o,ex]);n++;
 if(A('--muestra')&&n%40===1)console.log(q.id,body.length,'->',nuevo.length,'|',q.opciones[q.correcta].slice(0,50),'\n  ',h.slice(0,420))}
console.log({cambios:n,recortadas:cut,subrayadas:mk});
if(A('--apply')){for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
