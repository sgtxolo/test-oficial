/* T6 parte B: clasifica el rojo de cada pregunta frente a los apartados del temario limpio (parT6.json). Solo lee. */
const fs=require('fs');const {preguntas,norm}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/parT6.json','utf8')).map(p=>Object.assign(p,{n:norm(p.txt)}));
const out={ok:[],ext:[],multi:[],nf:[],sin:[]};
for(const o of preguntas(6)){const q=o.q;const e=q.explicacion||'';
 const r=((e.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'').replace(/^[«"\s]+|[»"\s]+$/g,'');
 const l=((e.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 if(!r){out.sin.push(q.id);continue}
 const segs=r.split(/\(…\)|…/).map(norm).filter(s=>s.length>12);
 const rn=norm(r);
 const hit=P.filter(p=>segs.length&&segs.every(s=>p.n.includes(s)));
 if(hit.length){const best=hit.sort((a,b)=>a.n.length-b.n.length)[0];const cov=rn.length/best.n.length;
  (cov>=0.9&&!/\(…\)/.test(r)?out.ok:out.ext).push({id:q.id,cov:+cov.toFixed(2),art:best.art,ap:best.ap,nm:best.nm,rl:r.length,al:best.txt.length,l:l.slice(0,50)});continue}
 const cont=P.filter(p=>rn.includes(p.n)&&p.n.length>40);
 if(cont.length){out.multi.push({id:q.id,rl:r.length,n:cont.length});continue}
 out.nf.push({id:q.id,rl:r.length,l:l.slice(0,60),r:r.slice(0,80)})}
fs.writeFileSync(process.env.TEMP+'/aud6b.json',JSON.stringify(out));
console.log('ok',out.ok.length,'extender',out.ext.length,'abarca varios apartados',out.multi.length,'no encontrado',out.nf.length,'sin rojo',out.sin.length);
