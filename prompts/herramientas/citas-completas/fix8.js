// node fix8.js id [id…] -> quita la explicación por opciones de esas IA para poder reaplicarla (apl-opc.js)
const fs=require('fs');const {R}=require('./lib.js');const F=R+'test-oficial-conocimiento.html';let s=fs.readFileSync(F,'utf8');
function fin(s,i){let d=0,str=false,e=false;const BS=String.fromCharCode(92);for(let j=i;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c===BS)e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d)return j+1}}}
for(const id of process.argv.slice(2)){const i=s.indexOf('{"id":"8-ia-'+id+'","pregunta"');const j=fin(s,i);const q=JSON.parse(s.slice(i,j));q.explicacion=q.explicacion.replace(/<span class="ex-opc">[\s\S]*?<\/span> /,'');s=s.slice(0,i)+JSON.stringify(q)+s.slice(j)}
fs.writeFileSync(F,s);console.log('quitadas',process.argv.length-2);
