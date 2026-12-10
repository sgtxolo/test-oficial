const fs=require('fs');const D='C:/Users/ruben/Desktop/HTML OFICIAL/';
const N=Object.assign({},...['r1','r2','r3'].map(f=>JSON.parse(fs.readFileSync(D+'prompts/herramientas/clave-v5/rapidas-t7/'+f+'.json','utf8'))));
N['7-235']=["Art. 7: ¿qué opción NO es intromisión ilegítima?","«Conocer» hechos de la vida privada y «apoderarse» de cartas (la ley dice divulgar, y revelar o publicar)",1];
const ids=JSON.parse(fs.readFileSync(process.env.TEMP+'/rap-ids.json','utf8'));
const falta=ids.filter(i=>!N[i]);console.log('nuevas',Object.keys(N).length,'faltan',falta.join(','));
for(const [k,v] of Object.entries(N)){if(v[0].length>150||v[1].length>150)console.log('largo',k,v[0].length,v[1].length)}
/* expres/q7.js */
const qf=D+'expres/q7.js';let s=fs.readFileSync(qf,'utf8');const i=s.indexOf(')[7]=')+5,j=s.lastIndexOf('};')+1;const Q=JSON.parse(s.slice(i,j));
for(const [k,v] of Object.entries(N)){const of=/-ia-/.test(k)?0:1;Q[k]=[v[0],v[1],of|(v[2]?2:0)]}
fs.writeFileSync(qf,s.slice(0,i)+JSON.stringify(Q)+s.slice(j));
/* páginas del esquema */
for(const f of ['repaso-t7-esquema-clave-nuevo.html','repaso-t7-prueba-colores.html']){let h=fs.readFileSync(D+f,'utf8');const m=h.match(/var QA=(\{.*?\}),SEC=/);const QA=JSON.parse(m[1]);let c=0;
 for(const [k,v] of Object.entries(N)){if(QA[k]){QA[k]=[v[0],v[1],v[2]?1:0,""];c++}}
 h=h.replace(m[0],()=>'var QA='+JSON.stringify(QA).replace(/</g,'\\u003c')+',SEC=');fs.writeFileSync(D+f,h);console.log(f,c)}
