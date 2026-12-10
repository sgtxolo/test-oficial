exports.normaDe=q=>{const t=q.pregunta+' '+((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');
 const f=/Funcionamiento|TFUE/i,u=/Tratado de la Uni[oó]n Europea|\bTUE\b/i;
 if(/^Tratado de Funcionamiento/i.test(q.pregunta))return 2;if(/^Tratado de la Uni[oó]n Europea/i.test(q.pregunta))return 1;
 if(/Instituciones Internacionales/.test(t)&&!f.test(t)&&!u.test(t))return 0;
 if(f.test(q.pregunta))return 2;if(f.test(t))return 2;if(u.test(t))return 1;return 0};
