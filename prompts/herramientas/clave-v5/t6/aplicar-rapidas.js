const fs=require('fs');const D='C:/Users/ruben/Desktop/HTML OFICIAL/';const R=D+'prompts/herramientas/clave-v5/t6/rapidas/';
const N=Object.assign({},...fs.readdirSync(R).filter(f=>/^r\d+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(R+f,'utf8'))));
const qf=D+'expres/q6.js';let s=fs.readFileSync(qf,'utf8');const i=s.indexOf(')[6]=')+5,j=s.lastIndexOf('};')+1;const Q=JSON.parse(s.slice(i,j));
for(const [k,v] of Object.entries(N)){const of=/-ia-|forma/.test(k)?0:1;Q[k]=[v[0],v[1],of|(v[2]?2:0)]}
fs.writeFileSync(qf,s.slice(0,i)+JSON.stringify(Q)+s.slice(j));
for(const f of ['repaso-t6-prueba-colores.html']){let h=fs.readFileSync(D+f,'utf8');const m=h.match(/var QA=(\{.*?\}),SEC=/);const QA=JSON.parse(m[1]);let c=0;
 for(const [k,v] of Object.entries(N)){if(QA[k]){QA[k]=[v[0],v[1],v[2]?1:0,""];c++}}
 h=h.replace(m[0],()=>'var QA='+JSON.stringify(QA).replace(/</g,'\\u003c')+',SEC=');fs.writeFileSync(D+f,h);console.log(f,c)}
console.log('aplicadas',Object.keys(N).length);
