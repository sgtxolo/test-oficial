// Trocea temario limpio T7 -> %TEMP%/par7.json  [{nm,art,ap,txt}]  nm: 1 LOTC (LO 2/1979), 2 LO 1/1982
const fs=require('fs');const {R}=require('./lib.js');const D=R+'prompts/temario-limpio/tema7/';
const U={'primero':1,'segundo':2,'tercero':3,'cuarto':4,'quinto':5,'sexto':6,'séptimo':7,'octavo':8,'noveno':9,'un':1,'uno':1,'dos':2,'tres':3,'cuatro':4,'cinco':5,'seis':6,'siete':7,'ocho':8,'nueve':9,'diez':10,'once':11,'doce':12,'trece':13,'catorce':14,'quince':15,'dieciséis':16,'diecisiete':17,'dieciocho':18,'diecinueve':19,'veinte':20,'veintiuno':21,'veintiún':21,'veintidós':22,'veintitrés':23,'veinticuatro':24,'veinticinco':25,'veintiséis':26,'veintisiete':27,'veintiocho':28,'veintinueve':29,'treinta':30,'cuarenta':40,'cincuenta':50,'sesenta':60,'setenta':70,'ochenta':80,'noventa':90,'cien':100,'ciento':100};
const num=w=>{w=w.toLowerCase().trim().replace(/\.$/,'');if(/^\d+$/.test(w))return +w;const p=w.split(/ y /);let n=0;for(const x of p){if(!(x in U))return 0;n+=U[x]}return n};
const P=[];const out={};
for(const [f,nm] of [['lotc.txt',1],['lo1982.txt',2]]){
 const L=fs.readFileSync(D+f,'utf8').replace(/[\x07\x00]/g,'').replace(/­/g,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 let art=nm===2?'pre':null,aps=[],cur=null,esp=0;
 const close=()=>{if(art&&aps.length){if(aps.length===1&&aps[0].n===0)P.push({nm,art,ap:0,txt:aps[0].t.trim()});else if(art==="pre")aps.forEach((a,i)=>P.push({nm,art,ap:i+1,txt:a.t.trim()}));else aps.forEach(a=>P.push({nm,art,ap:a.n,txt:(a.n?a.n+". ":"")+a.t.trim()}));(out[nm]=out[nm]||[]).push(art)}aps=[]};
 const push=(n,t)=>{aps.push({n,t})};
 const add=t=>{if(art==="pre"){push(0,t);return}if(!aps.length)push(0,t);else aps[aps.length-1].t+=' '+t};
 for(let l of L){
  if(/^\[\.\.\./.test(l)||/^(TEMA 7|Derechos y deberes|Ley Org|Título I \(|TÍTULO|CAPÍTULO|CAPITULO|Del Tribunal|Disposiciones generales|De la |Del recurso)/.test(l)&&l.length<140&&!/^Artículo/.test(l)){ if(/^DISPOSICI/.test(l))close(); continue}
  l=l.replace(/^Página \d+ À ?/,'');if(!l)continue;
  if(/^(DISPOSICI[OÓ]N|DISPOSICIONES)/.test(l)){close();art=/DEROG/.test(l)?'disp derogatoria':'disp transitoria';continue}
  let m=l.match(/^Art[ií]culo ([a-záéíóúñ ]+?|\d+)\.\s*(.*)$/i);
  if(m&&num(m[1])){close();art=String(num(m[1]));l=m[2];if(!l)continue}
  if(!art)continue;
  m=l.match(/^(Uno|Dos|Tres|Cuatro|Cinco|Seis|Siete|Ocho|Nueve|Diez|Once|Doce)\.\s*(.*)$/)||l.match(/^(\d{1,2})\.\s+(.*)$/);
  if(m){const n=num(m[1]);if(n&&n===(aps.filter(a=>a.n).length+1)){push(n,m[2]);continue}}
  if(nm===1&&/^\(Derogado\)/.test(l)){add(l);continue}
  add(l)}
 close()}
fs.writeFileSync(process.env.TEMP+'/par7.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('apartados',P.length,c);
for(const nm in out)console.log(nm,out[nm].length,out[nm].join(','));
if(process.argv[2]){const [n,a]=process.argv.slice(2);P.filter(p=>p.nm==n&&p.art===a).forEach(p=>console.log(p.art+'.'+p.ap+': '+p.txt.slice(0,300)))}
