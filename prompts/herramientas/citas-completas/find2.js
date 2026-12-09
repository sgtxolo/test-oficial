// node find2.js nm "palabras clave" -> párrafos de la norma que contienen todas las palabras (sin tildes)
const fs=require('fs');const {norm}=require('./lib.js');const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par2.json','utf8'));
const nm=+process.argv[2];const w=norm(process.argv[3]).split(' ').filter(x=>x.length>2);
const r=P.filter(p=>(!nm||p.nm===nm)).map(p=>{const n=' '+norm(p.txt)+' ';return [w.filter(x=>n.includes(' '+x+' ')).length/w.length,p]}).sort((a,b)=>b[0]-a[0]).slice(0,+process.argv[4]||3);
r.forEach(([v,p])=>console.log(v.toFixed(2),p.nm+'|'+p.art+'.'+p.ap,p.txt.slice(0,110)));
