const fs=require("fs");const h=fs.readFileSync(process.argv[2],"utf8");const W=+process.argv[3]||110;let o="";
for (const t of h.split(/(?=<h3[ >]|<h2[ >]|<div class="qa" id="pyr")/)) {
  if (t.startsWith("<h2")) {o+="\n## "+t.replace(/<[^>]+>/g,"").slice(0,70)+"\n";continue}
  if (!t.startsWith("<h3")) continue;
  const fin=t.indexOf("</h3>");o+="@ "+t.slice(0,fin).replace(/<(a|button)[\s\S]*?<\/\1>|<[^>]+>/g,"").trim().slice(0,90)+"\n";
  for (const m of t.slice(fin).matchAll(/<div class="artl">([^<]*)<\/div>|<li( class="[^"]*")?>([\s\S]*?)<\/li>/g)){ if(m[1]){o+="  [Art] "+m[1]+"\n";continue}
   const x=m[3].replace(/<span class="(?:q|om)[^>]*>[^<]*<\/span>/g,"").replace(/<span class="(?:ex|as|e)">([^<]*)<\/span>/g,"[$1]").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
   o+="   "+(m[2]&&/cmp/.test(m[2])?(/dup/.test(m[2])?"C~ ":"C+ "):"- ")+x.slice(0,W)+"\n"}
}
fs.writeFileSync(process.argv[4]||"tmp-t3/vol.txt",o);console.log(o.length);
