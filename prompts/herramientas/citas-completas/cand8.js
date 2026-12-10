// node cand8.js [desde] [n]  -> candidatos (art.ap) para las preguntas sin « (rest8.json)
const fs=require('fs');const {norm,preguntas}=require('./lib.js');const T=process.env.TEMP;
const P=JSON.parse(fs.readFileSync(T+'/par8.json'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const ids=new Set(JSON.parse(fs.readFileSync(T+'/rest8.json')));const Q=preguntas(8).filter(x=>ids.has(x.q.id));
const a=+process.argv[2]||0,n=+process.argv[3]||30;
for(const {q} of Q.slice(a,a+n)){const w=words(q.pregunta+' '+q.opciones.join(' '));
 const sc=P.map((p,i)=>[w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1),i]).sort((x,y)=>y[0]-x[0]).slice(0,3);
 console.log(q.id.replace(/^8-/,'')+' | '+q.pregunta.replace(/^.*?\. /,'').slice(0,140)+' => '+q.opciones[q.correcta].slice(0,70)+'\n   '+sc.map(([s,i])=>P[i].art+'.'+P[i].ap+'('+s.toFixed(2)+')').join('  '))}
