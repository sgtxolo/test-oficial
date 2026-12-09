// node ap3.js [--apply]  -> para las que quedaron con rojo corto: busca el literal en el artículo entero y toma el trozo (≤1500 car.)
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma1.js');
const AR=JSON.parse(fs.readFileSync(process.env.TEMP+'/arts1.json','utf8'));
const PREF=['','Ley Orgánica 18/2003','Carta de los Derechos Fundamentales','Estatuto del Consejo de Europa','Convenio Europeo','Estatuto de Roma','Acuerdo sobre Privilegios'];
const NOM=['','Ley Orgánica 18/2003, de 10 de diciembre, de Cooperación con la Corte Penal Internacional','Carta de los Derechos Fundamentales de la Unión Europea','Estatuto del Consejo de Europa, hecho en Londres el 5 de mayo de 1949','Convenio Europeo de Derechos Humanos','Estatuto de Roma de la Corte Penal Internacional, hecho en Roma el 17 de julio de 1998','Acuerdo sobre Privilegios e Inmunidades de la Corte Penal Internacional, hecho en Nueva York el 9 de septiembre de 2002'];
AR.forEach(a=>{a.nm=PREF.findIndex((x,i)=>i&&a.norma.startsWith(x));a.n=' '+norm(a.txt)+' '});
const apply=process.argv.includes('--apply');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const Q=preguntas(1);const cambios=[];const no=[];
for(const o of Q){const q=o.q;const m0=q.explicacion.match(/ref-concepto">([\s\S]*?)<\/span>/);const r=m0?m0[1].replace(/<[^>]+>/g,''):'';
 if(!(r.length<150&&!/^«/.test(r)))continue;
 const nm=normaDe(q);if(!nm){no.push(q.id);continue}
 const lit=norm(r.replace(/^[«"]|[»"]$/g,'').replace(/\([^)]*\)/g,'').replace(/([a-záéíóúñ])-\s?([a-záéíóúñ])/g,'$1$2'));
 const op=norm(q.opciones[q.correcta]);
 const ws=lit.split(' ');const trozos=[];if(ws.length>=5){trozos.push(ws.join(' '));trozos.push(ws.slice(0,6).join(' '));trozos.push(ws.slice(-6).join(' '))}if(op.length>=14)trozos.push(op);
 let hits=[];for(const t of trozos){hits=AR.map((a,i)=>a.nm===nm&&a.n.includes(' '+t+' ')?i:-1).filter(i=>i>=0);if(hits.length)break}
 if(!hits.length){no.push(q.id);continue}
 if(hits.length>1){const w=words(q.pregunta);const f=hits.filter(i=>!/^(Exposición|Preámbulo)/.test(AR[i].art));if(f.length&&!/exposici|pre[aá]mbulo/i.test(q.pregunta))hits=f;hits.sort((a,b)=>words(q.pregunta).filter(x=>AR[b].n.includes(' '+x+' ')).length-words(q.pregunta).filter(x=>AR[a].n.includes(' '+x+' ')).length)}
 const a=AR[hits[0]];let txt=a.txt;
 if(txt.length>1500){ // ventana por frases
   const fr=txt.split(/(?<=[.;:»])\s+/);const key=(trozos[1]||trozos[0]||'');let ix=fr.findIndex(f=>norm(f).includes(key)||(trozos[2]&&norm(f).includes(trozos[2])));
   if(ix<0)ix=fr.findIndex(f=>words(q.opciones[q.correcta]).filter(x=>norm(f).includes(x)).length>=2);
   if(ix<0){no.push(q.id);continue}
   let i0=Math.max(0,ix-1),i1=ix;while(i1+1<fr.length&&fr.slice(i0,i1+2).join(' ').length<=1100)i1++;txt=fr.slice(i0,i1+1).join(' ');
 }
 {const base=lit.split(' ').length>=4?lit:op;const wb=[...new Set(base.split(' ').filter(w=>w.length>3&&!sw.has(w)))];const nt=' '+norm(txt)+' ';const cov=wb.length?wb.filter(w=>nt.includes(' '+w+' ')).length/wb.length:1;if(cov<0.8){no.push(q.id);continue}}
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){no.push(q.id);continue}
 let tail=q.explicacion.replace(/^[\s\S]*?<span class="ex-resp">[\s\S]*?<\/span>/,'');const mc=tail.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 tail=mc?tail.slice(tail.indexOf(mc[0])+mc[0].length):tail.replace(/<span class="ref-norma">[\s\S]*?<\/span>/,'');tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 const ap=(txt.match(/^(\d{1,2})\. /)||[])[1];const loc=/^(Exposición|Preámbulo)/.test(a.art)?a.art:'Art. '+a.art+(ap?'.'+ap:'');
 const nomb=(a.proto?a.proto+' al ':'')+NOM[nm];
 cambios.push([o,mr[1]+'<span class="ref-norma">'+loc+' · '+nomb+'</span><span class="ref-concepto">«'+txt.replace(/"/g,'\\"')+'»</span>'+tail,q.id,txt.length]);
}
console.log({ok:cambios.length,no:no.length});
if(process.argv.includes('--muestra'))cambios.filter(c=>/3722|3710|3719|3721|3645|3649/.test(c[2])).forEach(c=>console.log(c[2],c[3],c[1].replace(/<[^>]+>/g,'|').slice(60,330)));
if(apply){let s=fs.readFileSync(R+'test-oficial-conocimiento.html','utf8');
 const BS=String.fromCharCode(92);const fin=i=>{let d=0,str=false,e=false;for(let j=i;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c===BS)e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d)return j+1}}};
 const pos=cambios.map(c=>[s.indexOf('{"id":"'+c[2]+'","pregunta"'),c]).sort((a,b)=>b[0]-a[0]);
 for(const [i,c] of pos){const j=fin(i);const q=JSON.parse(s.slice(i,j));q.explicacion=c[1];s=s.slice(0,i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(j)}
 fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado');}
fs.writeFileSync(process.env.TEMP+'/no3.json',JSON.stringify(no));
