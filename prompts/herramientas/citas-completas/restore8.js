// T8: deshace el recorte del rojo: pone el apartado COMPLETO (par8.json) según el lila «Art. N.ap · …». node restore8.js [--apply]
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par8.json','utf8'));
let s=src,n=0,sin=[];const cambios=[];
for(const o of preguntas(8)){const q=o.q;const m=q.explicacion.match(/<span class="ref-concepto">([\s\S]*?)<\/span>/);if(!m)continue;
 const r=m[1].replace(/<[^>]+>/g,'');if(r[0]!=='«')continue;
 const l=(q.explicacion.match(/<span class="ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'';
 const x=l.match(/^Art\. (\d+(?: [a-z]+)?)(?:\.(\d+))? ·/);if(!x){sin.push(q.id);continue}
 const ap=+(x[2]||0);const p=P.find(p=>p.art===x[1]&&p.ap===ap)||(ap===1?P.find(p=>p.art===x[1]&&p.ap===0):null);if(!p){sin.push(q.id);continue}
 const txt=p.txt.replace(/^\d{1,2}\. /,ap?ap+'. ':'').replace(/"/g,'\\"');
 const html='<span class="ref-concepto">«'+txt+'»</span>';if(m[0]===html)continue;
 cambios.push([o,q.explicacion.replace(m[0],()=>html)]);n++}
console.log({restauradas:n,sinLocalizador:sin.length,sin:sin.join(',')});
if(process.argv.includes('--apply')){for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
