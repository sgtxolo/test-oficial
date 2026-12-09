// node apl-opc.js T fichero.json [fichero2.json …]  ({id:[a,b,c,d]})  sustituye la cola por la explicación opción por opción.
// Otras conversaciones reescriben el mismo HTML de 44 MB y pueden pisar lo escrito: tras escribir espera, comprueba y reaplica (hasta 4 veces).
const fs=require('fs');const {R}=require('./lib.js');
const T=+process.argv[2];const files=process.argv.slice(3);
const E={};for(const f of files)Object.assign(E,JSON.parse(fs.readFileSync(f,'utf8')));
const BS=String.fromCharCode(92);
function fin(s,i){let d=0,str=false,e=false;for(let j=i;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c===BS)e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d)return j+1}}}
const F=R+'test-oficial-conocimiento.html';
function pasada(){
  let s=fs.readFileSync(F,'utf8');let n=0;const pos=[];
  for(const id of Object.keys(E)){const k='{"id":"'+T+'-ia-'+id+'","pregunta"';const i=s.indexOf(k);if(i<0)throw new Error('sin '+id);pos.push([i,id])}
  pos.sort((a,b)=>b[0]-a[0]);
  for(const [i,id] of pos){const j=fin(s,i);const q=JSON.parse(s.slice(i,j));if(/ex-opc/.test(q.explicacion))continue;const ex=E[id];if(ex.length!==4)throw new Error('4 opciones '+id);
    const m=q.explicacion.match(/^([\s\S]*?<span class="ref-concepto">[\s\S]*?<\/span>)([\s\S]*)$/);if(!m)throw new Error('sin rojo '+id);
    const tag=(m[2].match(/<em style="color:var\(--texto-gris\)">[\s\S]*?<\/em>/)||['<em style="color:var(--texto-gris)">(Pregunta generada por IA)</em>'])[0];
    q.explicacion=m[1]+'<span class="ex-opc">'+ex.map((t,i)=>'<br><b>'+'ABCD'[i]+(i===q.correcta?' ✓':'')+')</b> '+t).join('')+'</span> '+tag;
    s=s.slice(0,i)+JSON.stringify(q).replace(/\u2028/g,'\u2028').replace(/\u2029/g,'\u2029')+s.slice(j);n++}
  if(n)fs.writeFileSync(F,s);return n}
const faltan=()=>{const s=fs.readFileSync(F,'utf8');return Object.keys(E).filter(id=>{const i=s.indexOf('{"id":"'+T+'-ia-'+id+'","pregunta"');const j=fin(s,i);return !/ex-opc/.test(s.slice(i,j))})};
(async()=>{let tot=pasada();console.log('aplicadas',tot);
 for(let k=0;k<4;k++){await new Promise(r=>setTimeout(r,12000));const f=faltan();if(!f.length){console.log('verificado: todas presentes');return}console.log('pisadas por otra conversación:',f.length,'→ reaplico');tot+=pasada()}
 console.log('AVISO: faltan',faltan().length)})();
