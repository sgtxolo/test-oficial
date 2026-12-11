const fs=require('fs');const {norm,preguntas}=require('./lib.js');const {normaDe}=require('./norma2.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par2.json','utf8'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta segun entre sobre cual cuales siguientes sido sus mas pero sin son estan ser fue'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const ids=process.argv.slice(2);const MAN=JSON.parse(fs.readFileSync(__dirname+'/man2.json','utf8'));
for(const o of preguntas(2).filter(x=>ids.includes(x.q.id))){const q=o.q;const nm=MAN[q.id]?+MAN[q.id].split('|')[0]:normaDe(q);
 const w=words(q.opciones[q.correcta]),wq=words(q.pregunta.slice(-200));
 const sc=P.filter(p=>!nm||p.nm===nm).map(p=>[(w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1))*0.7+(wq.filter(x=>p.n.includes(' '+x+' ')).length/(wq.length||1))*0.3,p]).sort((a,b)=>b[0]-a[0]).slice(0,3);
 console.log('\n'+q.id+' nm='+nm+' | '+q.pregunta.slice(-100)+'\n  OK: '+q.opciones[q.correcta].slice(0,100)+'\n  actual: '+((q.explicacion.match(/ref-norma">([^<]*)/)||[])[1]||'').slice(0,40));
 for(const [s,p] of sc)console.log('   '+s.toFixed(2)+' '+p.art+' ap'+p.ap+' ('+p.txt.length+') '+p.txt.slice(0,110));}
