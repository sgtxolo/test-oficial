/* Vuelca el texto de los párrafos que entran en el Esquema clave T4 (para redactar resumen.txt). */
const fs=require("fs"),path=require("path");let s=fs.readFileSync(path.join(__dirname,"hacer.js"),"utf8").replace(/\r/g,"");
s=s.replace('console.log("por marca", porMarca, "| por R", porR);`',()=>'fs.writeFileSync(process.env.DUMP, arts.map(a=>{const sel=a.us.filter(u=>incl.has(u));return sel.length?"@"+a.k+" "+a.cab+String.fromCharCode(10)+sel.map(u=>u.pid.split("-")[2]+(u.marcas.length?"["+u.marcas.join(",")+"]":"")+" "+u.t).join(String.fromCharCode(10)):""}).filter(Boolean).join(String.fromCharCode(10))); process.exit(0);`');
const m=new (require("module"))(path.join(__dirname,"hacer.js"));m.filename=m.id;m.paths=module.paths;m._compile(s,m.id);
