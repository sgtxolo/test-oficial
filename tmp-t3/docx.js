const fs=require("fs"),cp=require("child_process");const [d,out]=process.argv.slice(2);
const dir=process.env.TEMP+"/dx"+Date.now();fs.mkdirSync(dir,{recursive:true});fs.copyFileSync(d,dir+"/r.zip");
cp.execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${dir}/r.zip' -DestinationPath '${dir}/x' -Force"`);
const xml=fs.readFileSync(dir+"/x/word/document.xml","utf8");
const l=[...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(p=>[...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m=>m[1]).join("").replace(/\s+/g," ").trim()).filter(s=>s.length>3);
fs.writeFileSync(out,l.join("\n"));console.log(l.length);
