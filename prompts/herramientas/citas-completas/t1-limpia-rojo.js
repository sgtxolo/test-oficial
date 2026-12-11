/* T1: limpia el rojo: quita cabeceras pegadas al final (PARTE V…, TÍTULO IV…, CAPÍTULO IX…), marcas impresas «R31» y números de nota al final */
const fs=require('fs');const {preguntas,src,R}=require('./lib.js');
const HEAD=/\s+(?:PARTE|TÍTULO|CAPÍTULOS?|DISPOSICIONES|ANEXO)\s+[IVXLC]+\b[^«»"]*?(?=[»"]?(?:<\/mark>)?$)/;
let s=src;const ch=[];let a=0,b=0,c=0;
for(const o of preguntas(1)){const e=o.q.explicacion||'';const m=e.match(/<span class="ref-concepto">([\s\S]*?)<\/span>/);if(!m)continue;let t=m[1];const t0=t;
 const cierre=(t.match(/([»"”])((?:<\/mark>)?)$/)||[])[0]||'';let cuerpo=cierre?t.slice(0,t.length-cierre.length):t;
 let nuevo=cuerpo;
 nuevo=nuevo.replace(/\s+R\d+(?:\s+R\d+)*\s*$/,()=>{c++;return''});
 nuevo=nuevo.replace(/\s+(?:PARTE|TÍTULO|CAPÍTULOS?|ANEXO)\s+[IVXLC]+\b[\s\S]*$/,()=>{a++;return''});
 nuevo=nuevo.replace(/\s+R\d+\s*$/,'');
 if(nuevo===cuerpo)continue;
 const e2=e.replace(m[0],()=>'<span class="ref-concepto">'+nuevo+cierre+'</span>');ch.push([o,e2]);}
for(const [o,ex] of ch.sort((x,y)=>y[0].i-x[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q)+s.slice(o.j)}
ch.slice(0,200).filter((_,i)=>i%11===0).forEach(([o,e])=>console.log(o.q.id,'…'+(e.match(/ref-concepto">([\s\S]*?)<\/span>/)||[,''])[1].replace(/<[^>]+>/g,'').slice(-90)));console.log('cabeceras quitadas',a,'| marcas R quitadas',c,'| preguntas',ch.length);
if(process.argv.includes('--apply')){fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicadas')}
