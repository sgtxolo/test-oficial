// node chk8.js lote.json [...]  -> comprueba que «Correcta» cae en la opción correcta de cada pregunta
const fs=require('fs');const {preguntas}=require('./lib.js');
const Q=Object.fromEntries(preguntas(8).map(x=>[x.q.id,x.q]));let mal=0,n=0;
for(const f of process.argv.slice(2)){const E=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const id in E){n++;const q=Q['8-ia-'+id];if(!q){console.log('sin pregunta',id);mal++;continue}
  const c=E[id].map((t,i)=>/^Correcta/.test(t)?i:-1).filter(i=>i>=0);
  if(c.length!==1||c[0]!==q.correcta){mal++;console.log('MAL',id,'correcta',q.correcta,'marcada',c)}}}
console.log('revisadas',n,'mal',mal);
