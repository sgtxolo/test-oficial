// Aplica rojo completo a las preguntas T3 sin rojo en «»: auto (alta confianza) + manifiesto manual man5.json {id:[art,ap]} (ap 0 = artículo entero)
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma5.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par5.json','utf8'));P.forEach(p=>p.n=' '+norm(p.txt)+' ');
const NOM=['','Reglamento (UE) 2016/399, Código de fronteras Schengen','Reglamento (UE) 2019/1896, Guardia Europea de Fronteras y Costas','Tratado de Prüm','Decisión 2008/615/JAI'];
let MAN={};try{MAN=JSON.parse(fs.readFileSync(__dirname+'/man5.json','utf8'))}catch(e){}
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const AUTO=process.argv.includes('--auto'),APPLY=process.argv.includes('--apply');
const ids=new Set(JSON.parse(fs.readFileSync(process.env.TEMP+'/rest5.json','utf8')));
const Q=preguntas(4).filter(o=>ids.has(o.q.id));const cambios=[],pend=[];
for(const o of Q){const q=o.q;if(MAN[q.id]===null){pend.push(q.id);continue}const nm=normaDe(q);const r=((q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 let sel=null;
 if(MAN[q.id]){const [art,ap,nm2]=MAN[q.id];const n=nm2||nm;sel=P.filter(p=>p.nm===n&&p.art===String(art)&&(ap===0||p.ap===ap));sel=sel.filter((p,i)=>sel.findIndex(x=>x.txt===p.txt)===i)}
 else if(process.argv.includes('--sug')&&nm){const gen=/^(todas|ninguna|a y b|b y c|a y c|todos)/i.test(norm(q.opciones[q.correcta]))||q.pregunta.replace(/^[^.]*.s*/,'').length<25;const w=words(q.pregunta.replace(/^[^.]*.s*/,'')+' '+q.opciones.join(' '));const sc=P.map((p,i)=>[p.nm===nm?w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1):0,i]).sort((x,y)=>y[0]-x[0]);if(!gen&&sc[0][0]>=0.58&&sc[0][0]-sc[1][0]>=0.04&&P[sc[0][1]].txt.length<3500)sel=[P[sc[0][1]]]}
 else if(AUTO&&nm){const neg=/incorrect|falsa|\bNO\b|excepto|salvo/i.test(q.pregunta);
  const w=words(q.pregunta.replace(/^[^.]*\.\s*/,'')+' '+(neg?'':q.opciones[q.correcta])+' '+r);
  const sc=P.map((p,i)=>[p.nm===nm&&true?w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1):0,i]).sort((a,b)=>b[0]-a[0]);
  const LAX=process.argv.includes('--lax');if(sc[0][0]>=(LAX?0.55:0.75)&&sc[0][0]-sc[1][0]>=(LAX?0.05:0.08)&&!(LAX&&/^anexo/.test(P[sc[0][1]].art)))sel=[P[sc[0][1]]]}
 if(!sel||!sel.length){pend.push(q.id);continue}
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){pend.push(q.id);continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const p0=sel[0];const n0=p0.nm;const loc=(/^anexo/.test(p0.art)?'Anexo '+p0.art.slice(6).toUpperCase():'Art. '+p0.art)+(sel.length===1&&p0.ap?'.'+p0.ap:'');
 const txt=sel.map(p=>p.txt).join(' ').replace(/"/g,'\\"');
 const ex=mr[1]+'<span class="ref-norma">'+loc+' · '+NOM[n0]+'</span><span class="ref-concepto">«'+txt+'»</span>'+tail;
 cambios.push([o,ex,q.id+' '+loc+' | '+q.pregunta.slice(0,70)+' => '+q.opciones[q.correcta].slice(0,50)]);}
console.log({aplicables:cambios.length,pendientes:pend.length});
if(process.argv.includes('--ver'))cambios.forEach(c=>console.log(c[2]));
fs.writeFileSync(process.env.TEMP+'/pend5.json',JSON.stringify(pend));
if(APPLY){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado')}
