/* T6 parte B: rojo = apartado COMPLETO del temario limpio (parT6.json). Dry-run por defecto; --apply escribe test-oficial-conocimiento.html.
   Deja en %TEMP%/apT6b-rev.json las dudosas (varios apartados candidatos de distinto artículo, o ninguno). */
const fs=require('fs');const {preguntas,src,R,norm}=require('./lib.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/parT6.json','utf8')).map(p=>Object.assign(p,{n:norm(p.txt)}));
const NOM=['','Ley Orgánica 4/2000, de 11 de enero, sobre derechos y libertades de los extranjeros en España y su integración social','Ley 12/2009, de 30 de octubre, reguladora del derecho de asilo y de la protección subsidiaria'];
const MAN=fs.existsSync(__dirname+'/man6.json')?JSON.parse(fs.readFileSync(__dirname+'/man6.json','utf8')):{};
const cap=a=>a.replace(/qu[aá]ter/,'quáter');
let s=src;const ch=[],rev=[],ok=[],multi=[];
for(const o of preguntas(6)){const q=o.q;if(JSON.stringify(q)!==o.raw){rev.push([q.id,'json no reproduce']);continue}
 const e=q.explicacion||'';const mr=e.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push([q.id,'sin ex-resp']);continue}
 const rr=((e.match(/ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'').replace(/^[«"\s]+|[»"\s]+$/g,'');
 const l=((e.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 const lm=l.match(/^[Aa]rt(?:ículo|\.) (\d+(?: (?:bis|ter|qu[aá]ter|quinquies|sexies))?)(?:\.(\d+))?/);
 const lnm=/12\/2009|asilo/i.test(l)?2:1;
 let pick=null,why='';
 if(MAN[q.id]!==undefined){const m=MAN[q.id];if(m===null)continue;pick=P.find(p=>p.nm===m[2]&&p.art===String(m[0])&&p.ap===m[1]);if(!pick){rev.push([q.id,'man no existe']);continue}}
 else{
  const segs=rr.split(/\(…\)|…/).map(norm).filter(x=>x.length>12),rn=norm(rr);
  let hits=segs.length?P.filter(p=>segs.every(x=>p.n.includes(x))):[];
  if(!hits.length){if(P.filter(p=>rn.includes(p.n)&&p.n.length>40).length)multi.push(q.id);else rev.push([q.id,'no encontrado: '+l.slice(0,40)+' | '+rr.slice(0,60)]);continue}
  if(lm){const art=lm[1].toLowerCase().replace('á','a');const f=hits.filter(h=>h.nm===lnm&&h.art===art);if(f.length)hits=f;else{const f2=hits.filter(h=>h.nm===lnm);if(f2.length&&f2.length<hits.length)hits=f2}}
  else{const f2=hits.filter(h=>h.nm===lnm);if(f2.length)hits=f2}
  const keys=new Set(hits.map(h=>h.nm+'/'+h.art));
  if(keys.size>1){rev.push([q.id,'varios artículos: '+[...keys].join(',')+' | lila '+l.slice(0,40)]);continue}
  if(hits.length>1){const ap=lm&&lm[2]?+lm[2]:null;const f=ap?hits.filter(h=>h.ap===ap):[];pick=f.length?f[0]:hits.sort((a,b)=>a.n.length-b.n.length)[0]}else pick=hits[0]}
 const rn2=norm(rr);
 if(rn2.length>=pick.n.length*0.97&&!/\(…\)|…/.test(rr)){ok.push(q.id);continue}
 let tail=e.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail;
 const da=/^da /.test(pick.art);
 let loc=da?'Disposición '+pick.art.slice(3).replace(/^(\w+) /,'$1 '):'Art. '+cap(pick.art)+(pick.ap?'.'+pick.ap:'');
 if(!da&&lm&&lm[1].toLowerCase().replace('á','a')===pick.art){const mm=l.match(/^[Aa]rt(?:ículo|\.) \d+(?: (?:bis|ter|qu[aá]ter|quinquies|sexies))?((?:\.\d+(?:\.[a-z])?)?)/);if(mm&&mm[1]&&(!pick.ap||mm[1].startsWith('.'+pick.ap)))loc='Art. '+cap(pick.art)+mm[1]}
 ch.push([o,mr[1]+'<span class="ref-norma">'+loc+' · '+NOM[pick.nm]+'</span><span class="ref-concepto">«'+pick.txt+'»</span>'+tail,q.id,loc,pick.txt.length,rr.length])}
if(process.argv.includes('--apply')){for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i))s=s.slice(0,o.i)+JSON.stringify(Object.assign({},o.q,{explicacion:ex}))+s.slice(o.j);fs.writeFileSync(R+'test-oficial-conocimiento.html',s)}
fs.writeFileSync(process.env.TEMP+'/apT6b-rev.json',JSON.stringify(rev));
console.log({rehechas:ch.length,yaCompletas:ok.length,variosApartados:multi.length,dudosas:rev.length});
const sm=ch.filter((_,i)=>i%45===0).slice(0,14);for(const x of sm)console.log(x[2],x[3],'rojo',x[5],'->',x[4]);
