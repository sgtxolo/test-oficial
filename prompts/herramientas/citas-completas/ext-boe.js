// node ext-boe.js <html> <salida.json> "<nombre de la norma>" "<regex palabras clave>"  -> grupos {art,txt} desde una norma del BOE (html de act.php)
const fs=require('fs');const [,,inp,out,nombre,kw]=process.argv;
const h=fs.readFileSync(inp,'utf8');
const ent={'&aacute;':'á','&eacute;':'é','&iacute;':'í','&oacute;':'ó','&uacute;':'ú','&ntilde;':'ñ','&amp;':'&','&quot;':'"','&laquo;':'«','&raquo;':'»','&nbsp;':' ','&Aacute;':'Á','&Eacute;':'É','&Iacute;':'Í','&Oacute;':'Ó','&Uacute;':'Ú','&uuml;':'ü','&ordm;':'º','&ordf;':'ª'};
const re=/<(p|h\d)[^>]*class="([a-z_0-9]+)"[^>]*>([\s\S]*?)<\/\1>/g;
const ps=[];let m;while((m=re.exec(h)))ps.push([m[2],m[3].replace(/<[^>]+>/g,'').replace(/&#?\w+;/g,x=>ent[x]||x).replace(/\s+/g,' ').trim()]);
let art='Preámbulo';const G=[];let ya=false;
for(const [c,t] of ps){if(!t||/^\[Bloque/.test(t))continue;
 if(/^ESTATUTO DE LA CORTE INTERNACIONAL/i.test(t)&&G.length>50)break;
 if((c==='seccion'&&/^art[ií]culo\s+\d+\s*$/i.test(t))||/^ARTICULO\s+\d+\s*$/.test(t)){const a=t.match(/(\d+)/);art=a[1];continue}
 if(c==='articulo'){const a=t.match(/Art[ií]culo (\d+)/i);if(a){art=a[1];ya=true}continue}
 if(c==='titulo'||c==='capitulo'||c==='capitulo_num'||c==='seccion'||c==='centro_redonda'||c==='centro_negrita'||c==='firma_rey'||c==='firma_ministro')continue;
 if(c!=='parrafo'&&c!=='parrafo_2')continue;
 const sub=/^([a-z]|[ivx]+)\) /.test(t);
 if(sub&&G.length&&G[G.length-1].art===art)G[G.length-1].txt+=' '+t;else G.push({art,txt:t});
}
fs.writeFileSync(out,JSON.stringify({nombre,kw,groups:G}));console.log(out,G.length,'arts',new Set(G.map(g=>g.art)).size);
