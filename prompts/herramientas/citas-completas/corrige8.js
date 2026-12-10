// T8: corrige a mano el apartado de preguntas concretas ({id:[art,ap]}): cambia lila y rojo completo. node corrige8.js
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par8.json','utf8'));
const M={'8-36':['61 ter',1],'8-395':['61 ter',1],'8-ia-8329':['61 ter',2],'8-251':['22 ter',5],'8-ia-8062':['22 ter',5],'8-ia-8063':['22 ter',5],'8-ia-8790':['93',1],'8-6':['88',1]};
let s=src;const ch=[];
for(const o of preguntas(8)){const m=M[o.q.id];if(!m)continue;const p=P.find(p=>p.art===m[0]&&p.ap===m[1]);if(!p){console.log('sin párrafo',o.q.id);continue}
 let ex=o.q.explicacion;const nl='Art. '+m[0]+'.'+m[1]+' · Ley Orgánica 6/1985, de 1 de julio, del Poder Judicial';
 ex=ex.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,()=>'<span class="ref-norma">'+nl+'</span>');
 ex=ex.replace(/<span class="ref-concepto">[\s\S]*?<\/span>/,()=>'<span class="ref-concepto">«'+p.txt.replace(/"/g,'\\"')+'»</span>');ch.push([o,ex])}
for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}
fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('corregidas',ch.length);
