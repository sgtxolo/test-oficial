// node ext-wiki.js <html> <salida.json> "<nombre>" "<regex clave>"  -> una entrada por artículo (artículos cortos) desde wikisource
const fs=require('fs');const [,,inp,out,nombre,kw]=process.argv;
let h=fs.readFileSync(inp,'utf8');h=h.slice(h.indexOf('mw-parser-output'));
const ent={'&nbsp;':' ','&#160;':' ','&amp;':'&','&quot;':'"','&laquo;':'«','&raquo;':'»'};
const t=h.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<sup[\s\S]*?<\/sup>/g,'').replace(/<\/(p|div|li|h\d|dd)>/g,'\n').replace(/<[^>]+>/g,'').replace(/&#?\w+;/g,x=>ent[x]||x);
const lines=t.split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
const ORD={primero:1,primer:1,segundo:2,tercero:3,cuarto:4,quinto:5,sexto:6,séptimo:7,septimo:7,octavo:8,noveno:9,décimo:10,decimo:10};
const G=[];let cur=null;
for(const l of lines){const m=l.match(/^Art[ií]culo\s+(\d+|[a-záéíóú]+)\.?$/i);
 if(m){const n=/^\d+$/.test(m[1])?m[1]:String(ORD[m[1].toLowerCase()]||m[1]);cur={art:n,txt:''};G.push(cur);continue}
 if(cur&&!/^(Esta obra|Obtenido|Categor|Véase|Wikisource|Navegación|Esta página)/.test(l)&&cur.txt.length<3000)cur.txt+=(cur.txt?' ':'')+l}
const out2=G.filter(g=>g.txt.length>20&&g.txt.length<2500);
fs.writeFileSync(out,JSON.stringify({nombre,kw,groups:out2}));console.log(out,out2.length,out2.slice(0,2).map(g=>g.art+': '+g.txt.slice(0,50)),out2.slice(-1).map(g=>g.art+': '+g.txt.slice(0,50)));
