/* T6 IA: si la opción correcta es la más larga, alarga la falsa más larga con un inciso neutro (la correcta nunca la más larga). --apply escribe. */
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const FR=[' siempre',' en todo caso',' de forma general',' en cualquier caso',' con carácter general',' conforme a la normativa vigente'];
let s=src;const ch=[];
for(const o of preguntas(6)){const q=o.q;if(!/-ia-/.test(q.id)||JSON.stringify(q)!==o.raw)continue;
 const L=q.opciones.map(x=>x.length),c=L[q.correcta];const falsas=L.map((l,i)=>i).filter(i=>i!==q.correcta);
 const mx=Math.max(...falsas.map(i=>L[i]));if(c<=mx)continue;
 const i=falsas.sort((a,b)=>L[b]-L[a])[0],diff=c-L[i];const f=FR.find(x=>x.length>=diff);if(!f){ch.push([q.id,'sin frase para diff '+diff]);continue}
 const op=q.opciones[i];const m=op.match(/^([\s\S]*?)([.;]?)$/);const nuevo=m[1]+f+m[2];
 const opciones=q.opciones.slice();opciones[i]=nuevo;ch.push([q.id,i,op,nuevo,o,Object.assign({},q,{opciones})])}
const ok=ch.filter(x=>x.length>2);console.log('alargadas',ok.length,'sin',ch.filter(x=>x.length===2).map(x=>x.join(':')).join(','));
for(const x of ok.slice(0,6))console.log(x[0],'\n ',x[2],'\n ->',x[3]);
if(process.argv.includes('--apply')){for(const x of ok.sort((a,b)=>b[4].i-a[4].i))s=s.slice(0,x[4].i)+JSON.stringify(x[5])+s.slice(x[4].j);fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
