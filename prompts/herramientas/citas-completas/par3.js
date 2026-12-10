// Trocea temario limpio T3 (TUE=1, TFUE=2) -> %TEMP%/par3.json
const fs=require('fs');const {R}=require('./lib.js');
const L=fs.readFileSync(R+'prompts/temario-limpio/tema3/temario.txt','utf8').replace(/[\x07\x00]/g,'').replace(/[\u2000-\u200a\u202f\u00a0]/g,' ').replace(/(^|\s)R\d{1,3}(?=\s|$)/g,'$1').replace(/([.;:)]|\d) +(ARTÍCULO \d+)(?=\s|$)/g,'$1\n$2').split(/\r?\n/);
const bas=t=>/Todos los derechos reservados|^TOMO \d|^TEMARIO DE( ASCENSO)?$|^ASCENSO A OFICIAL$|^A OFICIAL$|^T3 TRATADOS|^TEMARIO DE ASCENSO|^A OFICIAL$|^SELLO |^\d{0,6}$|^SUBRAYADO M/.test(t.trim());
const join=ls=>ls.reduce((a,l)=>a===''?l:/[a-záéíóúñ]-$/.test(a)&&/^[a-záéíóúñ]/.test(l)?a.slice(0,-1)+l:a+' '+l,'');
let nm=1,art=null,body=[];const A=[];
const cierra=()=>{if(art&&body.length)A.push({nm:art.nm,art:art.n,txt:body});body=[]};
const i32=L.findIndex(l=>/^3\.2\.$/.test(l.trim()));
L.forEach((l,ix)=>{const t=l.trim();if(ix>=i32&&i32>0)nm=2;
 if(ix<40)return;if(bas(t))return;
 const m=t.match(/^ARTÍCULO (\d+)\.?(.*)$/);
 if(m){cierra();art={nm,n:m[1]};if(m[2].trim())body.push(m[2].trim());return}
 if(/^(TÍTULO|CAPÍTULO|SECCIÓN|TERCERA PARTE|SEXTA PARTE|3\.[12]\.)/.test(t)&&!/\.{4}/.test(t)){cierra();art=null;return}
 if(art)body.push(t)});cierra();
const all=A.map(a=>a.txt.join(' ')).join(' ').toLowerCase();const freq={};(all.match(/[a-záéíóúñ]{3,}/g)||[]).forEach(w=>freq[w]=(freq[w]||0)+1);
const STOP=new Set('los las la el lo un una no se su sus es en de del al y o a que quien quienes cada efectos tal todo toda todos todas ese esa estos estas'.split(' '));
const fix=t=>t.replace(/(^|[\s(«"“¿])([A-ZÁÉÍÓÚÑ]) (?=([a-záéíóúñ]+))/g,(m,a,b,w)=>{if(/^[AEOUY]$/.test(b)){if(w.length<2)return a+b;if(STOP.has(w))return m;return (freq[(b+w).toLowerCase()]>=2)?a+b:m}return a+b});
const P=[];
for(const a of A){let t=fix(join(a.txt)).replace(/\s+/g,' ').trim();
 // quitar título en mayúsculas pegado
 t=t.replace(/^[A-ZÁÉÍÓÚÑ0-9 ,\-–()\/«»:;ºª]{4,}?\.\s+(?=(\d{1,2}\. |[A-ZÁÉÍÓÚ¿«"“]))/,'');
 const tt=' '+t;const re=/ (\d{1,2})\. (?=\S)/g;let esp=1,m;const pos=[];while((m=re.exec(tt))){if(+m[1]===esp){pos.push(m.index+1);esp++}}
 if(pos.length>=2||(pos.length===1&&tt.slice(1,pos[0]).trim().length<5)){if(pos[0]>2&&tt.slice(1,pos[0]).trim().length>5)P.push({nm:a.nm,art:a.art,ap:0,txt:tt.slice(1,pos[0]).trim()});pos.forEach((p,i)=>P.push({nm:a.nm,art:a.art,ap:i+1,txt:tt.slice(p,pos[i+1]||tt.length).trim()}))}
 else P.push({nm:a.nm,art:a.art,ap:0,txt:t})}
fs.writeFileSync(process.env.TEMP+'/par3.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('arts',A.length,'párrafos',P.length,c);
if(process.argv[2]){const [n,a]=process.argv.slice(2);P.filter(p=>p.nm==n&&p.art===a).forEach(p=>console.log(p.art+'.'+p.ap+': '+p.txt.slice(0,300)))}
