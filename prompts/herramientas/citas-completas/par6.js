// Trocea temario limpio T5 -> %TEMP%/par6.json  [{nm,art,ap,txt}]
// nm: 1 SIS 2018/1861 (sis), 2 VIS 767/2008 (vis), 3 Código de visados 810/2009 (cv), 4 Reg. 2019/1155 (2019), 5 Reg. 977/2011 (977), 6 Eurodac 2024/1358 (eur), 7 Orden AEC/240/2011 (aec)
// art: 'N' | 'N bis' | 'cons N' | 'anexo I'
const fs=require('fs');const {R}=require('./lib.js');
const D=R+'prompts/temario-limpio/tema5/';
const F=[['sis',1],['vis',2],['cv',3],['2019',4],['977',5],['eur',6],['aec',7]];
const BS=String.fromCharCode(92);
const ruido=t=>/^(ES|Diario Oficial de la Unión Europea|L \d+\/\d+|\d{1,2}\.\d{1,2}\.\d{4}|ELI:.*|DO L de .*|cve: .*|Núm\. \d+|BOLETÍN OFICIAL DEL ESTADO|(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo) \d+ de .*|Sec\. III\. Pág\. \d+|\d{0,6})$/.test(t)||/\bDO [LC]\b ?\d+/.test(t)||/^\(\d+\) (Posición|Dictamen|Decisión|Reglamento|Directiva|Convenio|Acto|Acuerdo|Resolución|Informe|Propuesta|Comunicación)\b.*(\bDO\b|Diario Oficial|pendiente|n\.o|n\.º)/.test(t)&&t.length<400;
const P=[];const arts={};
for(const [f,nm] of F){
 let L=fs.readFileSync(D+f+'.txt','utf8').replace(/[\x07\x00]/g,'').replace(/­ ?/g,'').replace(/[ -   ]/g,' ').split(/\r?\n/).map(l=>l.trim()).flatMap(l=>l.replace(/(\S)\s+(Art[ií]culo \d+(?: (?:bis|ter|quater|quáter))?)(?:\s+(?=[A-ZÁÉÍÓÚ«])|\s*$)/g,(m,a,b,off,str)=>/\b(el|del|al|en|los|las|este|dicho|y|o|de|con|por|a|el presente)\s*$/i.test(str.slice(0,off+1))?m:a+'\n'+b+' ').split('\n')).flatMap(x=>x.replace(/(:)\s+(?=1[.)] [«A-ZÁÉÍÓÚ])/,'$1\n').split('\n')).flatMap(x=>x.replace(/(\S)\s+(?=(?:CAPÍTULO|SECCIÓN) [IVXL]+\b)/,'$1\n').split('\n'));
 let anexo=false;
 // texto previo a HAN ADOPTADO / DISPONGO = considerandos; luego articulado
 let fase=f==='aec'?'art':'cons';let n=1;let cur=null,body=[];
 const cierra=()=>{if(cur&&body.length){const e=cur;let ls=body.slice();
   // título de artículo en línea propia
   if(/^(\d+|\d+ \w+)$/.test(e.art)){let k=0;while(k<3&&ls.length>1&&ls[0].length<140&&!/[.;:,]$/.test(ls[0])&&!/^(\d{1,2}[.)]|[a-z]\)) /.test(ls[0])){ls.shift();k++}const mm=ls[0]&&ls[0].match(/^[a-záéíóúñ][^.]{0,100}? (1\. [A-ZÁÉÍÓÚ].*)$/);if(mm)ls[0]=mm[1];else{const m2=ls[0]&&ls[0].match(/^[A-ZÁÉÍÓÚ][^.]{0,110}? (1. [A-ZÁÉÍÓÚ].*)$/);if(m2)ls[0]=m2[1]}}
   // apartados
   if(process.env.DBG&&nm==1&&e.art==="3")console.log("LS",JSON.stringify(ls.slice(0,4)).slice(0,500));const paras=[];let esp=1,pc=[];const flush=()=>{if(pc.length)paras.push(pc.join(' '));pc=[]};
   const ok=!/^anexo|^cons/.test(e.art);
   for(let l of ls){for(;;){const m=l.match(/^(\d{1,2})[.)] /);if(m&&+m[1]===esp&&ok){flush();esp++}
     const mm=ok&&l.match(new RegExp('^(.*?[;:.]) (?='+esp+'[.)] [«A-ZÁÉÍÓÚ])'));if(mm){pc.push(mm[1]);l=l.slice(mm[1].length+1);continue}
     pc.push(l);break}}flush();
   const unir=ls.join(' ').replace(/\s+/g,' ').trim();
   if(paras.length>=2&&esp>2){paras.forEach((t,i)=>{const tt=t.replace(/\s+/g,' ').trim();if(tt.length>3)P.push({nm,art:e.art,ap:/^\d{1,2}[.)] /.test(tt)?+tt.match(/^(\d{1,2})/)[1]:0,txt:tt})})}
   else P.push({nm,art:e.art,ap:0,txt:unir});
   (arts[nm]=arts[nm]||[]).push(e.art)}
   body=[];cur=null};
 for(let i=0;i<L.length;i++){let t=L[i];if(!t||ruido(t))continue;
  if(fase==='cons'){if(/HAN? ADOPTADO EL PRESENTE REGLAMENTO|^DISPONGO/.test(t)){cierra();fase='art';t=t.replace(/^.*?(REGLAMENTO|DISPONGO):?\s*/,'');if(!t)continue}
   else{const m=t.match(/^\((\d{1,3})\) (.*)$/);if(m&&+m[1]===n){cierra();cur={art:'cons '+n};n++;body.push(m[2]);continue}if(cur)body.push(t);continue}}
  if(/^(CAPÍTULO|SECCIÓN|TÍTULO) [IVXL0-9]+/.test(t)){cierra();if(L[i+1]&&L[i+1].length<160&&!/^Artículo/.test(L[i+1])&&!/^(CAPÍTULO|SECCIÓN)/.test(L[i+1]))i++;continue}
  if(/^ANEXO TABLA DE CORRESPONDENCIAS|^ANEXOS$/.test(t)){cierra();break}
  let m=t.match(/^Art[ií]culo (\d+)(?: (bis|ter|quater|quáter|quinquies|sexies))?\.?\s*(.*)$/i);
  if(!anexo&&m&&(f!=='aec'||true)&&!/^(del|de la|de los|y|,|apartado)/i.test(m[3])){cierra();cur={art:m[1]+(m[2]?' '+m[2].toLowerCase():'')};if(m[3]&&!/^[a-z]/.test(m[3]))body.push(m[3]);continue}
  m=t.match(/^ANEXO ?([IVX]*)\b(.*)$/);
  if(m&&(!cur||true)&&t===t.toUpperCase().slice(0,0)+t&&/^ANEXO/.test(t)&&t.length<200&&nm!==5){cierra();anexo=true;cur={art:'anexo '+(m[1]||'único')};body.push(t);continue}
  if(cur)body.push(t)}
 cierra()}
// --- consolidado.txt (selección literal del temario con (…)): solo lo que no está en el texto original ---
{const CL=fs.readFileSync(D+'consolidado.txt','utf8').replace(/[\x07\x00]/g,'').split(/\r?\n/).map(l=>l.trim());
 const normS=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const seen=new Set(P.map(p=>p.nm+'|'+p.art+'|'+p.ap));const base={};P.forEach(p=>{const k=p.nm+'|'+p.art+'|'+p.ap;base[k]=(base[k]||'')+' '+normS(p.txt)});
 let nm=0,cur=null,curAp=0,N=0;
 const MAPN={'5.1':1,'5.2':2,'5.3':3,'5.4':5,'5.5':6,'5.6':7};
 const add=(art,ap,txt)=>{txt=txt.trim();if(txt.length<12)return;const k=nm+'|'+art+'|'+ap;const sig=normS(txt.replace(/\(…\)/g,'')).slice(0,50);
   if(base[k]&&base[k].includes(sig))return;P.push({nm,art,ap,txt,c:1});N++};
 for(const t of CL){if(!t)continue;let m;
  if((m=t.match(/^#### (5\.\d) —/))){nm=MAPN[m[1]]||0;cur=null;continue}
  if(/^####/.test(t)){continue}
  if((m=t.match(/^## Art[ií]culo (\d+(?: [a-z]+)?)(?:\.(\d+))? —/))){cur=m[1];curAp=m[2]?+m[2]:0;continue}
  if(/^## /.test(t)){cur=null;continue}
  if(!nm)continue;
  if((m=t.match(/^Art\. (\d+(?: [a-z]+)?)(?:\.(\d+))?\.?(?:([a-z]\)|\d+\)))? ?(.*)$/))&&!(m[3]&&/^\d/.test(m[3])&&false)){const ap=m[2]?+m[2]:0;add(m[1],ap,(ap?ap+'. ':'')+(m[3]?m[3]+' ':'')+m[4]);continue}
  if(!cur)continue;
  if((m=t.match(/^(\d+)(?: (?:bis|ter))?\. (.*)$/))){add(cur,+m[1],m[1]+'. '+m[2]);continue}
  if((m=t.match(/^(\d+)\) (.*)$/))){add(cur,+m[1],t);continue}
  add(cur,curAp,t)}
 console.log('desde consolidado.txt añadidos',N)}
fs.writeFileSync(process.env.TEMP+'/par6.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('párrafos',P.length,c);
for(const nm in arts)console.log(nm,arts[nm].length,arts[nm].filter(x=>!/^cons/.test(x)).join(','));
if(process.argv[2]){const [n,a]=process.argv.slice(2);P.filter(p=>p.nm==n&&p.art===a).forEach(p=>console.log(p.art+'.'+p.ap+': '+p.txt.slice(0,400)))}
