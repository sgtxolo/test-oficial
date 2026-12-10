// node app7.js man7.json  {id:[nm,art,ap]}  -> rojo/lila manual
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');const {NOM,loc}=require('./ap7.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par7.json','utf8'));const M=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let s=src;const ch=[];
for(const o of preguntas(7)){const m=M[o.q.id];if(!m)continue;const p=P.find(x=>x.nm===m[0]&&x.art===String(m[1])&&x.ap===m[2]);if(!p){console.log('sin párrafo',o.q.id);continue}
 const q=o.q;const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');
 const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 ch.push([o,mr[1]+'<span class="ref-norma">'+loc(p)+' · '+NOM[p.nm]+'</span><span class="ref-concepto">«'+p.txt+'»</span>'+tail])}
for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q)+s.slice(o.j)}
fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicadas',ch.length);
