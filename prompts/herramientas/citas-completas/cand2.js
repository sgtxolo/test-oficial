// node cand2.js ini fin -> candidatos para las dudosas (rev+sin) de %TEMP%/rev2all.json
const fs=require('fs');const {norm,preguntas}=require('./lib.js');const {normaDe}=require('./norma2.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par2.json','utf8'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const J=JSON.parse(fs.readFileSync(process.env.TEMP+'/rev2all.json','utf8'));const by=Object.fromEntries(preguntas(2).map(o=>[o.q.id,o.q]));
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const L=J.rev.map(r=>r.id).concat(J.sin.map(s=>s.id));const [i0,i1]=[+process.argv[2]||0,+process.argv[3]||L.length];
for(const id of L.slice(i0,i1)){const q=by[id];const nm=normaDe(q);const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');const lila=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');
 const w=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r);const sc=P.filter(p=>p.nm===nm).map(p=>[w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1),p]).sort((a,b)=>b[0]-a[0]).slice(0,2);
 console.log('## '+id+' n'+nm+' L:'+lila.slice(0,40)+'\nQ: '+q.pregunta.replace(/^.*?\. /,'').slice(-120)+'\nOK: '+q.opciones[q.correcta].slice(0,100)+'\nR: '+r.slice(0,90));
 sc.forEach(([v,p])=>console.log('  '+v.toFixed(2)+' '+p.art+'.'+p.ap+' '+p.txt.slice(0,95)));}
