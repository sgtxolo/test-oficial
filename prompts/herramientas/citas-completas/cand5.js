// uso: node cand3.js DESDE HASTA  -> candidatos para las preguntas sin rojo completo (rest5.json)
const fs=require('fs');const {norm,preguntas}=require('./lib.js');const {normaDe}=require('./norma5.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par5.json','utf8'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const ids=new Set(JSON.parse(fs.readFileSync(process.env.TEMP+'/rest5.json','utf8')));
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const Q=preguntas(4).filter(o=>ids.has(o.q.id));const [a,b]=[+process.argv[2]||0,+process.argv[3]||40];
Q.slice(a,b).forEach(o=>{const q=o.q;let nm=normaDe(q);const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 const w=words(q.pregunta.replace(/^[^.]*\.\s*/,'')+' '+q.opciones[q.correcta]+' '+r);
 const sc=P.map((p,i)=>[(nm?p.nm===nm:true)?w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1):0,i]).sort((x,y)=>y[0]-x[0]).slice(0,3);
 console.log(q.id+' n'+nm+' | '+q.pregunta.slice(0,150)+' => '+q.opciones[q.correcta].slice(0,90)+' | R:'+r.slice(0,70));
 sc.forEach(([s,i])=>console.log('   '+s.toFixed(2)+' '+P[i].nm+'|'+P[i].art+'.'+P[i].ap+': '+P[i].txt.slice(0,90)))});
