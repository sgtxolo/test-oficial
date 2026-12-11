// Trocea temario limpio T6 -> %TEMP%/parT6.json [{nm,art,ap,txt}]  nm 1 LO 4/2000 (lo4.txt), 2 Ley 12/2009 (l12.txt)
const fs=require('fs');const {R}=require('./lib.js');const D=R+'prompts/temario-limpio/tema6/';const P=[];const out={};
for(const [f,nm] of [['lo4.txt',1],['l12.txt',2]]){
 const L=fs.readFileSync(D+f,'utf8').replace(/[\x07\x00]/g,'').replace(/­/g,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 let art=null,aps=[];const close=()=>{if(art&&aps.length){if(aps.length===1&&aps[0].n===0)P.push({nm,art,ap:0,txt:aps[0].t.trim()});else aps.forEach(a=>P.push({nm,art,ap:a.n,txt:(a.n?a.n+'. ':'')+a.t.trim()}));(out[nm]=out[nm]||[]).push(art)}aps=[]};
 for(const l of L){
  let m=l.match(/^Art[ií]culo (\d+(?: (?:bis|ter|qu[aá]ter|quinquies|sexies|septies|octies|nonies|decies))?)\.\s*(.*)$/i);
  let d=l.match(/^Disposici[oó]n (adicional|transitoria|derogatoria|final) ((?:[a-zñáéíóú]+)(?: bis)?)\.\s*(.*)$/i);
  if(d){close();art='da '+d[1].toLowerCase()+' '+d[2].toLowerCase();continue}
  if(m){close();art=m[1].toLowerCase().replace('á','a');continue}
  if(!art)continue;
  m=l.match(/^(\d{1,2})\. (.*)$/);
  if(m&&+m[1]===aps.filter(a=>a.n).length+1){aps.push({n:+m[1],t:m[2]});continue}
  if(!aps.length)aps.push({n:0,t:l});else aps[aps.length-1].t+=' '+l}
 close()}
fs.writeFileSync(process.env.TEMP+'/parT6.json',JSON.stringify(P));
const c={};P.forEach(p=>c[p.nm]=(c[p.nm]||0)+1);console.log('apartados',P.length,c);for(const nm in out)console.log(nm,out[nm].length,out[nm].slice(0,8).join(','),'...',out[nm].slice(-4).join(','));
