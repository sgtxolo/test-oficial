// Trocea el temario limpio del Tema 2 en apartados -> %TEMP%/par2.json
const fs=require('fs');const {R}=require('./lib.js');const D=R+'prompts/temario-limpio/tema2/';
const rd=f=>fs.readFileSync(D+f,'utf8').replace(/[\x07\x00]/g,'').replace(/[\u2000-\u200a\u202f\u00a0]/g,' ').replace(/(^|\s)R\d{1,3}(?=\s)/g,'$1').split(/\r?\n/);
const bas=l=>{const t=l.trim();return /Todos los derechos reservados|^TOMO \d|^TEMARIO DE( ASCENSO)?$|^ASCENSO A OFICIAL$|^A OFICIAL$|^T2 TERRORISMO|^T2 ejemplo|^TEMARIO DE ASCENSO A OFICIAL|^SELLO |^\d{0,6}$|^ACTUALIZACI/.test(t)};
const NOM=['','Ley 19/2003, de 4 de julio, sobre régimen jurídico de los movimientos de capitales y de las transacciones económicas con el exterior','Convenio del Consejo de Europa para la prevención del terrorismo (Convenio n.º 196 del Consejo de Europa), hecho en Varsovia el 16 de mayo de 2005','Ley 10/2010, de 28 de abril, de prevención del blanqueo de capitales y de la financiación del terrorismo','Convención de las Naciones Unidas contra la Delincuencia Organizada Transnacional, hecha en Nueva York el 15 de noviembre de 2000','Protocolo para prevenir, reprimir y sancionar la trata de personas, especialmente mujeres y niños, que complementa la Convención de las Naciones Unidas contra la Delincuencia Organizada Transnacional, hecho en Nueva York el 15 de noviembre de 2000','Protocolo contra el tráfico ilícito de migrantes por tierra, mar y aire, que complementa la Convención de las Naciones Unidas contra la Delincuencia Organizada Transnacional, hecho en Nueva York el 15 de noviembre de 2000','Protocolo contra la fabricación y el tráfico ilícitos de armas de fuego, sus piezas y componentes y municiones, que complementa la Convención de las Naciones Unidas contra la Delincuencia Organizada Transnacional, Nueva York, 31 de mayo de 2001'];
exports.NOM=NOM;
const join=ls=>ls.reduce((a,l)=>a===''?l:/[a-záéíóúñ]-$/.test(a)&&/^[a-záéíóúñ]/.test(l)?a.slice(0,-1)+l:a+' '+l,'');
const TIT=[];
function parse(lines,sec0,fromLine){
 const A=[];let sec=sec0,art=null,body=[];const cierra=()=>{if(art&&body.length)A.push({nm:art.nm,art:art.n,txt:body});body=[]};
 lines.forEach((l,ix)=>{l=l.replace(/^s*d{5,7}s+(?=S)/,'');const t=l.trim();
  const sm=t.match(/^2\.(\d)\. [A-ZÁÉÍÓÚ]/);if(sm&&ix>=(fromLine||0)&&!/\.{4}/.test(t)){cierra();sec=+sm[1]-0;let tt=t;for(let j=ix+1;j<lines.length&&lines[j].trim()&&!/[a-záéíóúñ]/.test(lines[j])&&!/^(ARTÍCULO|PREÁMBULO)/.test(lines[j].trim());j++)tt+=' '+lines[j].trim();TIT.push({nm:sec,art:'Título',ap:0,txt:tt.replace(/^2[.][0-9][.] /,'')});art=(sec===2||sec===3||sec===5||sec===6)?{nm:sec,n:'Preámbulo'}:sec===7?{nm:sec,n:'Resolución de la Asamblea General'}:null;return}
  if(!sec)return;
  if(bas(l))return;
  if(/^(EN FE DE LO CUAL|T2 NOTAS|NOTAS TEMA)/.test(t)){cierra();art=null;return}
  if(art&&/^Exposición de motivos/.test(art.n)&&/^[IVX]+$/.test(t)){const base=art.n.replace(/ [(].*/,'');cierra();art={nm:sec,n:base+' ('+t+')'};return}
  const m=t.match(/^ARTÍCULO (\d+(?: BIS| TER| QUÁTER)?)\.?(.*)$/);
  if(m){cierra();art={nm:sec,n:'Art. '+m[1].replace(/ (BIS|TER|QUÁTER)/,(x,y)=>' '+y.toLowerCase())};if(m[2].trim())body.push(m[2].trim());return}
  if(/^PREÁMBULO$/.test(t)&&sec){cierra();art={nm:sec,n:'Preámbulo'};return}
  if(/^[IVX]+[.] [A-ZÁÉÍÓÚ ,]+[.]?$/.test(t)&&sec&&art&&/^Pre/.test(art.n)){cierra();art=null;return}
  const dm=t.match(/^(DISPOSICI[ÓO]N (ADICIONAL|TRANSITORIA|FINAL|DEROGATORIA)(?: [A-ZÁÉÍÓÚ]+)?)\.?(.*)$/)||t.match(/^(ANEXO)\.?(.*)$/)||t.match(/^(EXPOSICIÓN DE MOTIVOS)$/);
  if(dm&&!/^DISPOSICIONES/.test(t)){cierra();const nom=dm[1].toLowerCase();art={nm:sec,n:nom.charAt(0).toUpperCase()+nom.slice(1)};if(dm[3]&&dm[3].trim())body.push(dm[3].trim());else if(dm[2]&&!dm[3]&&false);return}
  if(/^(CAPÍTULO|SECCIÓN|TÍTULO|DISPOSICIONES) /.test(t)||/^SECCIÓN \d/.test(t)){cierra();art=null;return}
  if(art&&t&&!/[a-záéíóúñ]/.test(t)&&!/^\d/.test(t)&&t.length>3&&body.length===0)return; // continuación de título
  if(art&&t&&!/[a-záéíóúñ]/.test(t)&&t.length>6&&!/^[IVX]+$/.test(t)&&!/^\d/.test(t)&&/^[A-ZÁÉÍÓÚÑ ,.\-–()\/:;ºª0-9]+$/.test(t)&&body.length>0&&/^[A-ZÁÉÍÓÚÑ ,]+\.?$/.test(t)){if(/[.]$/.test(t))body[body.length-1]+='.';return}
  if(art)body.push(t);
 });cierra();return A}
const base=parse(rd('temario.txt'),0,30);
const up30=parse(rd('upd0330.txt'),3,0),up93=parse(rd('upd0930.txt'),3,0);
up93.forEach(a=>{if(a.art==='Art. 3'){const k=a.txt.findIndex(l=>/^a[)][ ]+Con car/.test(l));if(k>0)a.txt=a.txt.slice(0,k)}});
// corpus de palabras para arreglar capitulares
const all=base.concat(up30,up93).map(a=>a.txt.join(' ')).join(' ').toLowerCase();const freq={};(all.match(/[a-záéíóúñ]{3,}/g)||[]).forEach(w=>freq[w]=(freq[w]||0)+1);
const STOP=new Set('los las la el lo un una no se su sus es en de del al y o a que quien quienes cada efectos tal todo toda todos todas ese esa estos estas'.split(' '));
const fix=t=>t.replace(/(^|[\s(«"“¿])([A-ZÁÉÍÓÚÑ]) (?=([a-záéíóúñ]+))/g,(m,a,b,w)=>{if(/^[AEOUY]$/.test(b)){if(w.length<2)return a+b;if(STOP.has(w))return m;return (freq[(b+w).toLowerCase()]>=2)?a+b:m}return a+b});
const fix2=t=>fix(t).replace(/A quí/g,'Aquí').replace(/O rientar/g,'Orientar').replace(/E ntregar/g,'Entregar').replace(/E xigirán/g,'Exigirán').replace(/E xperiencias/g,'Experiencias');
const chunk=t=>{const fr=t.split(/(?<=[.;:] )(?=[A-ZÁÉÍÓÚ«])/);const out=[];let cur='';for(const f of fr){if(cur&&(cur+f).length>1100){out.push(cur.trim());cur=''}cur+=f}if(cur.trim())out.push(cur.trim());return out.map(x=>({n:0,t:x}))};
const ap=(a)=>{if(/^(Preámbulo|Resolución)/.test(a.art)){return chunk(fix2(join(a.txt)).replace(/[ \t]+/g,' ').trim())}
const t=fix2(join(a.txt)).replace(/\s+/g,' ').replace(/^[A-ZÁÉÍÓÚÑ0-9 ,\-–()\/«»:;ºª]{4,}?\.\s+(?=(\d{1,2}\. |[A-ZÁÉÍÓÚ¿«"“]))/,'').trim();
 const tt=' '+t;const re=/ (\d{1,2})\. (?=\S)/g;const m0=t.match(/^([0-9]{1,2})[.] /);let esp=m0?+m0[1]:1;const esp0=esp;let m;const pos=[];while((m=re.exec(tt))){if(+m[1]===esp){pos.push(m.index+1);esp++}}
 let partes=[];if(pos.length>=2||(pos.length===1&&tt.slice(1,pos[0]).trim().length<5)){if(pos[0]>2)partes.push({n:0,t:tt.slice(1,pos[0]).trim()});pos.forEach((p,i)=>partes.push({n:esp0+i,t:tt.slice(p,(pos[i+1]||tt.length+1)-1).trim()}))}else partes=[{n:0,t:t}];return partes};
const map={};const order=[];
const put=(a,over)=>{const k=a.nm+'|'+a.art;const ps=ap(a);if(!map[k]){map[k]={nm:a.nm,art:a.art,ps:[]};order.push(k)}
 if(!over){map[k].ps=ps;return}
 const cur=map[k].ps;for(const p of ps){const i=cur.findIndex(c=>c.n===p.n&&p.n>0);if(i>=0)cur[i]=p;else if(p.n===0)map[k].ps=ps;else{cur.push(p)}}};
base.forEach(a=>put(a,false));
up30.forEach(a=>{if(map['3|'+a.art])put(a,true);else put(a,false)});
up93.forEach(a=>{if(map['3|'+a.art])put(a,true);else put(a,false)});
const P=[];TIT.forEach(t=>P.push(t));for(const k of order){const e=map[k];e.ps.sort((a,b)=>a.n-b.n);for(const p of e.ps){if(p.t.length>5)P.push({nm:e.nm,art:e.art,ap:p.n,txt:p.t.replace(/\s+\d{1,3}\s*$/,'')})}}
fs.writeFileSync(process.env.TEMP+'/par2.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('arts',order.length,'párrafos',P.length,c);
if(process.argv[2]){const [n,a,x]=process.argv.slice(2);P.filter(p=>p.nm==n&&p.art===a&&(x===undefined||p.ap==x)).forEach(p=>console.log(p.art+'.'+p.ap+': '+p.txt.slice(0,+process.argv[5]||600)))}
