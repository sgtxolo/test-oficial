/* Lista las preguntas del banco «oficial» que redactó Claude para marcas (✱, EXOF, fase 2): dan contenido al esquema clave pero no suman en «veces preguntado».
   Se saca del historial: ids oficiales añadidos en commits cuyo mensaje habla de ✱ / asteriscos / fase 2 / marcas (sin los de vídeos).
   Uso: node prompts/herramientas/clave-v4-propias.js  → clave-v4-propias.json */
const cp = require("child_process"), fs = require("fs"), path = require("path");
process.chdir(path.resolve(__dirname, "..", ".."));
const git = a => cp.execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 29 });
const ids = s => new Set([...s.matchAll(/\{"id":"(\d+-\d+)","pregunta"/g)].map(m => m[1]));
const commits = git(["log", "--format=%h|%s", "--", "test-oficial-conocimiento.html"]).split("\n").filter(Boolean)
  .map(l => [l.slice(0, l.indexOf("|")), l.slice(l.indexOf("|") + 1)]).filter(([, s]) => /✱|asterisco|fase 2|marcas|EXOF/i.test(s) && !/ser[áa]s|v[íi]deo/i.test(s));
const out = new Set(); const cache = {};
const de = ref => cache[ref] || (cache[ref] = ids(git(["show", ref + ":test-oficial-conocimiento.html"])));
for (const [h] of commits) { try { const antes = de(h + "~1"); for (const i of de(h)) if (!antes.has(i)) out.add(i); } catch (e) { } delete cache[h + "~1"]; delete cache[h]; }
fs.writeFileSync("prompts/herramientas/clave-v4-propias.json", JSON.stringify([...out]));
const t = {}; out.forEach(i => { const n = i.split("-")[0]; t[n] = (t[n] || 0) + 1; });
console.log("commits " + commits.length + " · preguntas propias " + out.size, JSON.stringify(t));
