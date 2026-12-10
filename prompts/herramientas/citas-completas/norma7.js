exports.normaDe=q=>{const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');const ap=q.apartado||'';
 const T=[[/1\/1982|honor|intimidad|propia imagen/i,2],[/2\/1979|LOTC|Tribunal Constitucional/i,1]];
 for(const s of [ap,q.pregunta.slice(0,200),l])for(const [r,n] of T)if(r.test(s))return n;return 0};
