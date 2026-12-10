// Trocea temario limpio T8 (LOPJ) -> %TEMP%/par8.json  [{nm:1,art,ap,txt}]
const fs=require('fs');const {R}=require('./lib.js');
const L=fs.readFileSync(R+'prompts/temario-limpio/tema8/lopj.txt','utf8').replace(/[\u2000-\u200a\u202f\u00a0]/g,' ').split(/\r?\n/).map(x=>x.trim());
const P=[];let art=null,body=[],skip=0;
const cierra=()=>{if(art&&body.length){let ap=0,cur=null;const out=[];
 for(const l of body){const m=l.match(/^(\d{1,2})\. (?=\S)/);if(m&&+m[1]===ap+1){ap++;cur={nm:1,art,ap,txt:l};out.push(cur)}else if(cur)cur.txt+=' '+l;else{cur={nm:1,art,ap:0,txt:l};out.push(cur)}}
 if(out.length===1)out[0].ap=0;P.push(...out)}body=[]};
for(const l of L){if(!l)continue;
 if(skip){skip=0;if(!/^Artículo/.test(l)&&l.length<130&&!/[.:]$/.test(l)&&/^[A-ZÁÉÍÓÚ]/.test(l))continue}
 let m=l.match(/^Artículo (\d+(?: (?:bis|ter|quater|quinquies|sexies|septies|octies))?)\.?\s*(.*)$/);
 if(m&&(m[2]===''||/^[A-ZÁÉÍÓÚ¿"«(\d]/.test(m[2]))){cierra();art=m[1].toLowerCase();if(m[2])body.push(m[2]);continue}
 if(/^(TÍTULO|CAPÍTULO|LIBRO|SECCIÓN|Sección|Capítulo|Título|Libro)\b/.test(l)){cierra();art=null;skip=1;continue}
 if(art)body.push(l)}
cierra();
const nart=new Set(P.map(p=>p.art)).size;
fs.writeFileSync((process.env.TEMP||'C:/Users/ruben/AppData/Local/Temp')+'/par8.json',JSON.stringify(P));
console.log('arts',nart,'párrafos',P.length);
if(process.argv[2])P.filter(p=>p.art===process.argv[2]).forEach(p=>console.log(p.art+'.'+p.ap+': '+p.txt.slice(0,200)));
