const fs=require('fs');const R='C:/Users/ruben/Desktop/HTML OFICIAL/';
const BS=String.fromCharCode(92);
exports.R=R;
exports.src=fs.readFileSync(process.env.HTML_SRC||(R+'test-oficial-conocimiento.html'),'utf8');
const s=exports.src;
function fin(i){let d=0,str=false,e=false;for(let j=i;j<s.length;j++){const c=s[j];if(str){if(e)e=false;else if(c===BS)e=true;else if(c==='"')str=false;continue}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){if(!--d)return j+1}}}
exports.fin=fin;
exports.preguntas=function(t){const re=new RegExp('\{"id":"'+t+'-([^"]+)","pregunta"','g');let m;const Q=[];while((m=re.exec(s))){const j=fin(m.index);Q.push({i:m.index,j,q:JSON.parse(s.slice(m.index,j)),raw:s.slice(m.index,j)})}return Q};
exports.norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
