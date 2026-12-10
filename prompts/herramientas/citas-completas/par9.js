// Trocea temario limpio T9 -> %TEMP%/par9.json [{nm,art,ap,txt}]  nm: 1 LO 5/2005 (incl. exposición de motivos), 2 Directiva de Defensa Nacional 2020
const fs=require('fs');const {R}=require('./lib.js');const D=R+'prompts/temario-limpio/tema9/';
const rd=f=>fs.readFileSync(D+f,'utf8').replace(/[\x07\x00]/g,'').replace(/­/g,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
const P=[];
// Exposición de motivos
{const L=rd('temario.txt');const a=L.findIndex(l=>l==='EXPOSICIÓN DE MOTIVOS');const b=L.findIndex((l,i)=>i>a&&/^(TÍTULO PRELIMINAR|Artículo 1\.)/.test(l));
 L.slice(a+1,b).forEach((t,i)=>P.push({nm:1,art:'exp',ap:i+1,txt:t}))}
// LO 5/2005
{let art=null,aps=[];const close=()=>{if(art===null||!aps.length)return;if(aps.length===1&&aps[0].n===0)P.push({nm:1,art,ap:0,txt:aps[0].t});else aps.forEach(a=>P.push({nm:1,art,ap:a.n,txt:a.t}));aps=[]};
 for(const l of rd('lo5.txt')){let m;
  if(/^(TÍTULO|CAPÍTULO|Capítulo|Título)\b/.test(l)&&l.length<120&&!/^Artículo/.test(l))continue;
  if((m=l.match(/^Artículo (\d+)\.\s*(.*)$/))){close();art=m[1];aps=[];continue}
  if((m=l.match(/^Disposici[oó]n (.*?)\.\s/))&&/^Disposici/.test(l)&&l.length<160){close();art='disp '+m[1].replace(/\.$/,'');continue}
  if(art===null)continue;
  if((m=l.match(/^(\d{1,2})\.\s+(.*)$/))&&+m[1]===aps.filter(a=>a.n).length+1){aps.push({n:+m[1],t:m[2]});continue}
  if(!aps.length)aps.push({n:0,t:l});else aps[aps.length-1].t+=' '+l}
 close()}
// Directiva 2020
{let ap=null,k=0;for(const l of rd('ddn2020.txt')){const m=l.match(/^Apartado (\d+)\.\s*(.*)$/);if(m){ap=+m[1];k=0;continue}if(ap===null)continue;k++;P.push({nm:2,art:'ddn'+ap,ap:k,txt:l})}}
fs.writeFileSync(process.env.TEMP+'/par9.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('unidades',P.length,c);
