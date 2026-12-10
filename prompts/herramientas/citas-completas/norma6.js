exports.normaDe=q=>{const l=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');const ap=q.apartado||'';
 const T=[[/AEC\/240|Orden AEC|VIS[- ]Nacional|Autoridad Nacional del VIS/i,7],[/977\/2011/i,5],[/2019\/1155/i,4],[/2024\/1358|Eurodac/i,6],[/2018\/1861|Sistema de Informaci[oó]n de Schengen|\bSIS\b/i,1],[/767\/2008|Reglamento VIS|Sistema de Informaci[oó]n de Visados|\bVIS\b/i,2],[/810\/2009|C[oó]digo (comunitario )?de visados|visado/i,3]];
 for(const s of [q.pregunta,l,ap])for(const [r,n] of T)if(r.test(s))return n;return 0};
