const {preguntas,norm}=require('./lib.js');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const w=x=>[...new Set(norm(x).split(' ').filter(t=>t.length>3&&!sw.has(t)))];
let mal=[],corto=0,n=0;
for(const o of preguntas(1)){const q=o.q;n++;const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 if(r.length<150)corto++;
 const ws=w(q.opciones[q.correcta]);if(!ws.length)continue;const nr=' '+norm(r)+' ';const hit=ws.filter(t=>nr.includes(' '+t+' ')).length/ws.length;
 if(hit<0.5)mal.push([q.id,hit.toFixed(2),r.length]);}
console.log('total',n,'rojo<150',corto,'dudosos',mal.length);
const ia=mal.filter(m=>m[0].includes('ia')).length;console.log('ia',ia,'of',mal.length-ia);
console.log(mal.slice(0,40).map(m=>m.join(':')).join(' '));
