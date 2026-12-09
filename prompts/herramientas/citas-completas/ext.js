// node ext.js [--apply] [--muestra]  -> rojo completo para preguntas del T1 cuyas normas no están en el temario limpio (fuentes en ext/*.json: BOE u otras)
const fs=require('fs');const path=require('path');const {norm,preguntas,R}=require('./lib.js');
const SRC=fs.readdirSync(path.join(__dirname,'ext')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(__dirname,'ext',f),'utf8')));
SRC.forEach(s=>{s.re=new RegExp(s.kw,'i');s.groups.forEach(g=>g.n=' '+norm(g.txt)+' ')});
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const apply=process.argv.includes('--apply');const EXCL=new Set(['1-9','1-forma-232','1-forma-164']);const cambios=[],no=[];
for(const o of preguntas(1)){const q=o.q;const m0=q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/);const r=m0?m0[1].replace(/<[^>]+>/g,''):'';
 if(!(r.length<150&&!/^«/.test(r)))continue;
 if(EXCL.has(q.id)){no.push(q.id);continue}
 const ln=(q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'';
 const s=SRC.find(s=>s.re.test(q.pregunta)||s.re.test(ln));if(!s){no.push(q.id);continue}
 const lit=norm(r.replace(/^[«"]|[»"]$/g,'').replace(/\([^)]*\)/g,'').replace(/([a-záéíóúñ])-\s?([a-záéíóúñ])/g,'$1$2'));const op=norm(q.opciones[q.correcta]);
 const ws=lit.split(' ');const cand=[];if(ws.length>=4)cand.push(lit,ws.slice(0,6).join(' '),ws.slice(-6).join(' '));if(op.length>=40)cand.push(op);
 let how='literal';let hits=[];for(const c of cand){hits=s.groups.map((g,i)=>g.n.includes(' '+c+' ')?i:-1).filter(i=>i>=0);if(hits.length)break}
 if(!hits.length){const w=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r);const sc=s.groups.map((g,i)=>[w.filter(x=>g.n.includes(' '+x+' ')).length/(w.length||1),i]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=0.7&&(!sc[1]||sc[0][0]-sc[1][0]>=0.08))hits=[sc[0][1]];how='palabras'}
 if(!hits.length){const la=(ln.match(/Art\. (\d+)/)||[])[1];if(la){const gi=s.groups.map((g,i)=>g.art===la?i:-1).filter(i=>i>=0);const w=words(q.pregunta+' '+q.opciones.join(' '));if(gi.length){const sc=gi.map(i=>[w.filter(x=>s.groups[i].n.includes(' '+x+' ')).length/(w.length||1),i]).sort((a,b)=>b[0]-a[0]);if(sc[0][0]>=0.5){hits=[sc[0][1]];how='lila'}}}}
 if(!hits.length){no.push(q.id);continue}
 if(hits.length>1){const w=words(q.pregunta);hits.sort((a,b)=>w.filter(x=>s.groups[b].n.includes(' '+x+' ')).length-w.filter(x=>s.groups[a].n.includes(' '+x+' ')).length)}
 if(/revisada/i.test(q.pregunta)&&/Carta Social/i.test(s.nombre)){no.push(q.id);continue}
 if(how==='palabras'){no.push(q.id);continue}
 {const la2=(ln.match(/Art\. (\d+)/)||[])[1];if(la2&&la2!==s.groups[hits[0]].art){no.push(q.id);continue}}
 const g=s.groups[hits[0]];if(g.txt.length>2600||/^Por cuanto/.test(g.txt)){no.push(q.id);continue}
 const ap=(g.txt.match(/^(\d{1,2})\. /)||[])[1];
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){no.push(q.id);continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const loc=g.art==='Preámbulo'?'Preámbulo':'Art. '+g.art+(ap&&!/Declaraci/.test(s.nombre)?'.'+ap:'');
 cambios.push([q.id,mr[1]+'<span class="ref-norma">'+loc+' · '+s.nombre+'</span><span class="ref-concepto">«'+g.txt.replace(/"/g,'\\"')+'»</span>'+tail,g.txt.length,q.pregunta.slice(0,70),q.opciones[q.correcta].slice(0,40)]);
}
console.log({ok:cambios.length,no:no.length,fuentes:SRC.map(s=>s.nombre.slice(0,25))});
if(process.argv.includes('--muestra'))cambios.forEach(c=>console.log(c[0],c[2],'|',c[3],'=>',c[4],'||',c[1].replace(/<[^>]+>/g,'|').replace(/^.*?\|\|\|/,'').slice(0,150)));
if(apply&&cambios.length){let s=fs.readFileSync(R+'test-oficial-conocimiento.html','utf8');const BS=String.fromCharCode(92);
 const fin=i=>{let d=0,str=false,e=false;for(let j=i;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c===BS)e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d)return j+1}}};
 const pos=cambios.map(c=>[s.indexOf('{"id":"'+c[0]+'","pregunta"'),c]).sort((a,b)=>b[0]-a[0]);
 for(const [i,c] of pos){const j=fin(i);const q=JSON.parse(s.slice(i,j));q.explicacion=c[1];s=s.slice(0,i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(j)}
 fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado');}
