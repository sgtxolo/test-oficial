const fs=require('fs');const {norm,preguntas}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par2.json','utf8'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const out=[],sin=[];
for(const {q} of preguntas(2)){const ans=q.opciones[q.correcta];if(/^(todas|ninguna|las opciones|ambas)/i.test(ans.trim()))continue;
 const neg=/incorrect|falsa|no (es|se|forma|corresponde)|excepto|salvo/i.test(q.pregunta);
 const r=norm(((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,''));
 const wa=norm(ans).split(' ');if(wa.length<5)continue;const key=' '+wa.slice(0,Math.min(wa.length,7)).join(' ');
 const key2=' '+wa.slice(-6).join(' ')+' ';
 const enRojo=r.includes(key.trim())||r.includes(key2.trim());
 if(enRojo)continue;
 const hits=P.filter(p=>p.n.includes(key)||p.n.includes(key2));
 if(neg)continue;
 if(hits.length)out.push({id:q.id,hits:hits.map(p=>p.nm+'|'+p.art+'|'+p.ap).slice(0,3),act:(q.explicacion.match(/ref-norma">([^<]*)/)||[])[1].slice(0,18),a:ans.slice(0,70)});
 else sin.push({id:q.id,act:(q.explicacion.match(/ref-norma">([^<]*)/)||[])[1].slice(0,18),a:ans.slice(0,80),q:q.pregunta.slice(-70)});}
console.log('respuesta presente en otro párrafo del temario y no en el rojo:',out.length);out.forEach(x=>console.log(x.id,'| actual',x.act,'| candidatos',x.hits.join(' ; '),'|',x.a));
console.log('\nrespuesta no localizada literalmente en ningún párrafo (posible sin sitio o paráfrasis):',sin.length);
fs.writeFileSync(process.env.TEMP+'/sin2.json',JSON.stringify(sin));
