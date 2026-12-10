// node rojo-man7.js  -> sustituye el rojo de unas preguntas por un texto escrito a mano (literal recortado con (…))
const {preguntas,src,R}=require('./lib.js');const fs=require('fs');
const pre='1. El Tribunal en Pleno conoce de los siguientes asuntos: (…) ';
const T={'7-143':pre+'n) De cualquier otro asunto que sea competencia del Tribunal pero recabe para sí el Pleno, <mark class="ex-key">a propuesta del Presidente o de tres Magistrados</mark>, así como de los demás asuntos que le puedan ser atribuidos expresamente por una ley orgánica.',
'7-ia-7032':pre+'n) De cualquier otro asunto que sea competencia del Tribunal pero recabe para sí el Pleno, <mark class="ex-key">a propuesta del Presidente o de tres Magistrados</mark>, así como de los demás asuntos que le puedan ser atribuidos expresamente por una ley orgánica.',
'7-154':pre+'<mark class="ex-key">f) De los conflictos en defensa de la autonomía local. g) De los conflictos entre los órganos constitucionales del Estado.</mark> (…)',
'7-195':pre+'f) De los conflictos en defensa de la autonomía local. g) De los conflictos entre los órganos constitucionales del Estado. (…)',
'7-ia-7031':pre+'d) bis. <mark class="ex-key">De los recursos previos de inconstitucionalidad contra Proyectos de Estatutos de Autonomía y contra Propuestas de Reforma de los Estatutos de Autonomía.</mark> (…)'};
let s=src;const ch=[];
for(const o of preguntas(7)){const t=T[o.q.id];if(!t)continue;const ex=o.q.explicacion.replace(/<span class="ref-concepto">[\s\S]*?<\/span>/,()=>'<span class="ref-concepto">«'+t+'»</span>');ch.push([o,ex])}
for(const [o,ex] of ch.sort((a,b)=>b[0].i-a[0].i)){s=s.slice(0,o.i)+JSON.stringify(Object.assign({},o.q,{explicacion:ex}))+s.slice(o.j)}
fs.writeFileSync(R+'test-oficial-conocimiento.html',s);console.log('hechas',ch.length);
