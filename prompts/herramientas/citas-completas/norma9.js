exports.normaDe=q=>{const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');const ap=q.apartado||'';
 for(const s of [ap,l,q.pregunta.slice(0,200)]){if(/Directiva|DDN/i.test(s))return 2}
 return 1};
