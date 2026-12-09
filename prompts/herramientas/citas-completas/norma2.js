const H=[[/trata de personas|protocolo.*trata|Protocolo de Palermo.*trata/i,5],[/migrantes/i,6],[/armas de fuego|fabricaci[oó]n y (el )?tr[aá]fico il[ií]citos/i,7],
[/Ley 10\/2010|blanqueo de capitales y de la financiaci[oó]n|\bSEPBLAC\b|Servicio Ejecutivo de la Comisi[oó]n/i,3],[/Ley 19\/2003|r[eé]gimen jur[ií]dico de los movimientos de capitales/i,1],
[/Convenio del Consejo de Europa|Varsovia|Convenio (n[º°.]+ ?)?196|prevenci[oó]n del terrorismo/i,2],[/Convenci[oó]n de (las )?Naciones Unidas|Palermo|delincuencia organizada transnacional/i,4]];
exports.H=H;
exports.normaDe=q=>{const lila=((q.explicacion.match(/ref-norma">([\s\S]*?)<\/span>/)||[])[1]||'');const t=q.pregunta;
 const t0=t.slice(0,170);for(const [r,n] of H)if(r.test(t0))return n;for(const [r,n] of H)if(r.test(lila))return n;for(const [r,n] of H)if(r.test(t))return n;return 0};
