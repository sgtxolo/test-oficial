// node ap2.js [--ia] [--all] [--apply]   -> reescribe lila + rojo (apartado completo) en T2
const fs=require('fs');const {norm,preguntas,src,R}=require('./lib.js');const {normaDe}=require('./norma2.js');const {NOM}=require('./par2.js');
const P=JSON.parse(fs.readFileSync(process.env.TEMP+'/par2.json','utf8'));
P.forEach((p,i)=>{p.i=i;p.n=' '+norm(p.txt)+' '});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const sw=new Set('de la el en los las un una y a que se por con del al es su para o lo como no sera seran este esta'.split(' '));
const words=x=>[...new Set(norm(x).split(' ').filter(w=>w.length>3&&!sw.has(w)))];
const grams=(x,k)=>{const w=x.split(' ');const g=[];for(let i=0;i+k<=w.length;i++)g.push(w.slice(i,i+k).join(' '));return g};
const cov=(c,p)=>{const g=grams(c,4);if(!g.length)return p.n.includes(' '+c+' ')?1:0;return g.filter(x=>p.n.includes(' '+x+' ')).length/g.length};
const hintArt=l=>{const t=l.toLowerCase();let m;
 if((m=t.match(/disposici[oó]n (adicional|transitoria|final|derogatoria)(?: (primera|segunda|tercera|cuarta|quinta|sexta|s[eé]ptima|octava|[uú]nica))?/)))return 'Disposición '+m[1]+(m[2]?' '+m[2].replace('é','é').replace('ú','ú'):'');
 if(/exposici[oó]n de motivos|pre[aá]mbulo/.test(t))return 'Exposición de motivos';
 if((m=t.match(/art(?:[íi]culo|\.)?\s*(\d+)(?:\s*(bis|ter))?/)))return 'Art. '+m[1]+(m[2]?' '+m[2]:'');return null};
const hintAp=l=>{const t=l.toLowerCase();const m=t.match(/art(?:[íi]culo|[.])?\s*(\d+)(?:\s*(bis|ter))?[.](\d+)/);return m?['Art. '+m[1]+(m[2]?' '+m[2]:''),+m[3]]:null};
const artEntero=(nm,art)=>{const ps=P.filter(p=>p.nm===nm&&p.art.toLowerCase()===art.toLowerCase());if(!ps.length)return null;return {nm,art:ps[0].art,ap:0,txt:ps.map(p=>p.txt).join(' '),entero:1}};
const loc=(p)=>{const a=p.art;const ap=p.ap>0?p.ap:0;if(/^Art\./.test(a))return a+(ap?'.'+ap:'');if(/^Exposición/.test(a))return a;return a+(ap?', apartado '+ap:'')};
const IA=process.argv.includes('--ia'),ALL=process.argv.includes('--all');
const Q=preguntas(2).filter(x=>ALL||x.q.id.includes('-ia-')===IA);
const rev=[],ok=[],sin=[],cambios=[];
const ORIG=JSON.parse(fs.readFileSync(process.env.TEMP+"/orig2.json","utf8"));
for(const o of Q){const q=Object.assign({},o.q,{explicacion:ORIG[o.q.id]||o.q.explicacion});
 const lila=(q.explicacion.match(/<span class="ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'';
 const r=((q.explicacion.match(/<span class="ref-concepto">([\s\S]*?)<\/span>/)||[])[1]||'').replace(/<[^>]+>/g,'');
 const MAN=fs.existsSync(__dirname+'/man2.json')?JSON.parse(fs.readFileSync(__dirname+'/man2.json','utf8')):{};
 let nm=MAN[q.id]?+MAN[q.id].split('|')[0]:normaDe(q);if(!nm){sin.push({id:q.id,why:'norma'});continue}
 const lit=norm(r.replace(/^[«"]|[»"]$/g,''));const op=norm(q.opciones[q.correcta]);
 const hint=hintArt(lila);
 let pool=P.filter(p=>p.nm===nm);
 let best=[],how='';
 if(MAN[q.id]){const [,ar,apn]=MAN[q.id].split('|');best=apn==='*'?[artEntero(nm,ar)]:pool.filter(p=>p.art===ar&&p.ap===+(apn||0));how='manual';if(!best.length)throw new Error('manual sin párrafo '+q.id+' '+MAN[q.id])}
 for(const c of best.length?[]:[lit,op].filter(x=>x.length>=18)){const sc=pool.map(p=>[cov(c,p),p]).filter(([v])=>v>=0.8).sort((a,b)=>b[0]-a[0]);if(sc.length){const top=sc[0][0];best=sc.filter(([v])=>v>=top-0.02).map(([,p])=>p);how='literal';break}}
 const w=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r);
 const score=p=>w.filter(x=>p.n.includes(' '+x+' ')).length/(w.length||1);
 if(!best.length){const sc=pool.map(p=>[score(p)+(hint&&p.art.toLowerCase().startsWith(hint.toLowerCase())?0.15:0),p]).sort((a,b)=>b[0]-a[0]);if(sc.length&&sc[0][0]>=0.8&&(sc.length<2||sc[0][0]-sc[1][0]>=0.1)){best=[sc[0][1]];how='palabras'}}
 if(!best.length){for(const c of [lit,op].filter(x=>x.length>=24)){const sc=P.map(p=>[cov(c,p),p]).filter(([v])=>v>=0.9).sort((x,y)=>y[0]-x[0]);if(sc.length){const top=sc.filter(([v])=>v>=sc[0][0]-0.02).map(([,p])=>p);if(new Set(top.map(p=>p.nm)).size===1){best=top;nm=top[0].nm;pool=P.filter(p=>p.nm===nm);how='xnorma';break}}}}
 const hap=hintAp(lila);if(!best.length&&hap){const c=pool.filter(p=>p.art.toLowerCase()===hap[0].toLowerCase()&&p.ap===hap[1]);if(c.length===1){best=c;how='pistaAp'}}
 if(!best.length&&hint){const cand=pool.filter(p=>p.art.toLowerCase()===hint.toLowerCase()||(hint==='Exposición de motivos'&&/^Exposición/.test(p.art)));if(cand.length===1){best=cand;how='pista'}else if(cand.length>1){const w2=words(q.pregunta+' '+q.opciones[q.correcta]+' '+r+' '+q.opciones[q.correcta]);const s2=p=>w2.filter(x=>p.n.includes(' '+x+' ')).length/(w2.length||1);const sc=cand.map(p=>[s2(p),p]).sort((x,y)=>y[0]-x[0]);if(sc[0][0]>=0.55&&sc[0][0]-sc[1][0]>=0.1){best=[sc[0][1]];how='pista'}}}
 if(!best.length&&hint&&/^Art/.test(hint)){const e=artEntero(nm,hint);if(e&&e.txt.length<=4200){best=[e];how='artEntero'}}
 if(!best.length){sin.push({id:q.id,why:'texto',nm,hint});continue}
 if(best.length>1){const h=hint&&best.filter(p=>p.art.toLowerCase()===hint.toLowerCase());if(h&&h.length)best=h}
 if(best.length>1&&hap){const h=best.filter(p=>p.art.toLowerCase()===hap[0].toLowerCase()&&p.ap===hap[1]);if(h.length===1){best=h;how+='+ap'}}
 // varios apartados del mismo artículo con el mismo literal: ambiguo
 if(best.length>1&&best.every(p=>p.art===best[0].art)&&hint&&/^Art/.test(hint)&&best[0].art.toLowerCase()===hint.toLowerCase()){const e=artEntero(nm,hint);if(e&&e.txt.length<=4200){best=[e];how='artEntero'}}
 if(best.length>1){const mismoArt=best.every(p=>p.art===best[0].art);best.sort((a,b)=>score(b)-score(a));if(!mismoArt||score(best[0])-score(best[1])<0.05){rev.push({id:q.id,nm,cands:best.map(p=>loc(p)),how});continue}}
 let p=best[0];
 if(how!=='manual'&&!p.entero&&!/^(todas|ninguna|las opciones|ambas)/i.test(q.opciones[q.correcta].trim())){const wo=words(q.opciones[q.correcta]);if(wo.length>=3){const fr=x=>wo.filter(w=>(x.n||' '+norm(x.txt)+' ').includes(' '+w+' ')).length/wo.length;const alts=pool.filter(a=>a.art===p.art&&a!==p).sort((x,y)=>fr(y)-fr(x));const b=alts[0];if(b&&fr(b)-fr(p)>=0.3&&fr(b)>=0.6){p=b;how+='+alt'}}}
 if(p.txt.length>7000){rev.push({id:q.id,nm,cands:[loc(p)],largo:p.txt.length,how});continue}
 const mr=q.explicacion.match(/^[\s\S]*?(<span class="ex-resp">[\s\S]*?<\/span>)/);if(!mr){rev.push({id:q.id,nm,fmt:1});continue}
 let after=q.explicacion.slice(q.explicacion.indexOf(mr[1])+mr[1].length);
 const mc=after.match(/<span class="ref-concepto">[\s\S]*?<\/span>/);
 let tail;if(mc)tail=after.slice(after.indexOf(mc[0])+mc[0].length);else{const ml=after.match(/<span class="ref-norma">[\s\S]*?<\/span>/);tail=ml?after.slice(after.indexOf(ml[0])+ml[0].length):after}
 {const cu=o.q.explicacion;const j=cu.indexOf('<span class="ex-opc">');if(j>=0)tail=cu.slice(j);}
 tail=tail.replace(/^[\s.:,]+/,'').replace(/^dispone:?\s*/i,'');
 let L=loc(p);
 const old=lila.match(/^(Art\. \d+(?: (?:bis|ter))?)(\.\d+)?(\.[a-z]\)(?:\.\d+)?)?/i);
 if(old&&old[2]&&p.ap>0&&('Art. '+old[1].slice(5)).toLowerCase()===p.art.toLowerCase()&&+old[2].slice(1)===p.ap&&old[3])L=old[0];
 const txt=p.entero?p.txt:p.txt.replace(/^[0-9]{1,2}[.] /,p.ap>0?p.ap+'. ':'');
 const ex=mr[1]+'<span class="ref-norma">'+L+' · '+NOM[nm]+'</span><span class="ref-concepto">«'+esc(txt)+'»</span>'+(tail?((IA||tail.startsWith('<span class="ex-opc"'))?'':' ')+tail:'');
 ok.push({id:q.id,how,loc:L,p});if(ex===q.explicacion){continue}
 cambios.push([o,ex,L,p]);
}
console.log({tot:Q.length,ok:ok.length,cambios:cambios.length,rev:rev.length,sin:sin.length});
fs.writeFileSync(process.env.TEMP+'/rev2'+(IA?'ia':ALL?'all':'')+'.json',JSON.stringify({rev,sin,muestra:cambios.map(([o,ex,L,p])=>({id:o.q.id,L,old:(o.q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]}))}));
if(process.argv.includes('--apply')){let s=src;for(const [o,ex] of cambios.sort((a,b)=>b[0].i-a[0].i)){const q=Object.assign({},o.q,{explicacion:ex});s=s.slice(0,o.i)+JSON.stringify(q)+s.slice(o.j)}fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('aplicado',cambios.length)}
if(process.argv.includes('--muestra')){const m=cambios.filter((_,i)=>i%Math.floor(cambios.length/22)===7).slice(0,22);for(const [o,ex,L,p] of m)console.log(o.q.id+' ['+L+'] '+o.q.pregunta.slice(0,90)+'\n   OK: '+o.q.opciones[o.q.correcta].slice(0,90)+'\n   P: '+p.txt.slice(0,140)+'\n')}
if(process.argv.includes('--pista')){const idsP=new Set(ok.filter(x=>x.how==='pista').map(x=>x.id));console.log('pista',idsP.size);for(const [o,ex,L,p] of cambios)if(idsP.has(o.q.id))console.log(o.q.id+' ['+L+'] '+o.q.pregunta.replace(/^.*?\. /,'').slice(-85)+' || OK: '+o.q.opciones[o.q.correcta].slice(0,70)+'\n    P: '+p.txt.slice(0,110))}
if(process.argv.includes('--audit')){let n=0;const bad=[];for(const [o,ex,L,p] of cambios.concat([])){}
 // audita TODOS los elegidos: recorre otra vez con la misma lógica guardada en 'ok'
}

if(process.argv.includes('--audit')){const byq=Object.fromEntries(Q.map(o=>[o.q.id,o.q]));const bad=[];for(const x of ok){const q=byq[x.id];if(/^(todas|ninguna|las opciones|ambas)/i.test(q.opciones[q.correcta].trim())||/opciones? (a|b|c|d)/i.test(q.opciones[q.correcta]))continue;const wo=words(q.opciones[q.correcta]);if(wo.length<3)continue;const f=wo.filter(w=>(x.p.n||' '+norm(x.p.txt)+' ').includes(' '+w+' ')).length/wo.length;if(f<0.5){const wq=words(q.pregunta+' '+q.opciones[q.correcta]);const alt=P.filter(p=>p.nm===x.p.nm).map(p=>[wo.filter(w=>p.n.includes(' '+w+' ')).length/wo.length+0.3*wq.filter(w=>p.n.includes(' '+w+' ')).length/(wq.length||1),p]).sort((u,v)=>v[0]-u[0])[0];bad.push([x.id,f.toFixed(2),x.loc,'-> '+alt[1].art+'.'+alt[1].ap+' '+alt[0].toFixed(2),q.opciones[q.correcta].slice(0,50)])}}console.log('sospechosas',bad.length);bad.forEach(b=>console.log(b.join(' | ')))}
