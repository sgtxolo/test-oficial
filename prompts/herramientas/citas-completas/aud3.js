const {norm,preguntas}=require('./lib.js');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const bad=[];for(const o of preguntas(3)){const q=o.q;const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');if(!/^«/.test(r))continue;
 if(/incorrect|falsa|\bNO\b|excepto|salvo/i.test(q.pregunta))continue;const w=words(q.opciones[q.correcta]);if(w.length<2||/todas|ninguna|opciones/i.test(q.opciones[q.correcta]))continue;
 const n=' '+norm(r)+' ';const hit=w.filter(x=>n.includes(' '+x+' ')||n.includes(' '+x.slice(0,Math.max(4,x.length-2))));if(hit.length/w.length<0.6)bad.push(q.id)}
console.log(bad.length);require('fs').writeFileSync(process.env.TEMP+'/bad3.json',JSON.stringify(bad));console.log(bad.join(' '))
