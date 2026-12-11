/* T1: quita lila+rojo que apuntan a otra norma en las preguntas Forma de normas que NO están en el temario (queda solo ex-resp) */
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const ids=new Set(JSON.parse(fs.readFileSync(R+'tmp-t1/aud-out.json','utf8')).map(x=>x.id));
let s=src;const ch=[];
for(const o of preguntas(1)){if(!ids.has(o.q.id))continue;const e=o.q.explicacion||'';const m=e.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!m)continue;
 const cola=(e.match(/<em style="color:var\(--texto-gris\)">[\s\S]*?<\/em>\s*$/)||[''])[0];
 ch.push([o,m[1]+(cola?' '+cola:'')]);}
for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q)+s.slice(o.j)}
if(process.argv.includes('--apply')){fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicadas',ch.length)}else console.log('simulación',ch.length,'ej:',ch[0][1].slice(0,200));
