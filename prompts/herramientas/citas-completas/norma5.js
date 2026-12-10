exports.normaDe=q=>{const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');const t=q.pregunta+' '+l;
 const T=[[/2008\/615|Decisi[oó]n Pr[uü]m|Decisi[oó]n 2008/i,4],[/Convenio de Pr[uü]m|Tratado de Pr[uü]m|Convenio relativo a la profundizaci/i,3],[/2019\/1896|Guardia Europea|Frontex/i,2],[/2016\/399|C[oó]digo de fronteras|Schengen/i,1],[/Pr[uü]m/i,3]];
 for(const [r,n] of T)if(r.test(q.pregunta))return n;for(const [r,n] of T)if(r.test(l))return n;for(const [r,n] of T)if(r.test(t))return n;return 0};
