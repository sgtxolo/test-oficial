/* 4.5 Reglamento (UE) 2024/1349 (procedimiento fronterizo de retorno), páginas 296-305 del PDF del temario.
   Texto y colores/negritas leídos del escaneado (t4-palabras.json); sin preguntas ni R. Salida: t45-secciones.json */
const fs = require("fs");
const P = JSON.parse(fs.readFileSync("prompts/herramientas/clave-v5/t4-palabras.json", "utf8")).filter(w => w[3] >= 296 && w[3] <= 305);
const RUIDO = /academiaprefortia|academiayefortia|prefortia|^\[?C\]?$|^ASCENSO$|^OFICIAL$/i;
const CAB = new Set(["LA", "GESTIÓN", "DE", "FRONTERAS", "UNIÓN", "EUROPEA", "DELAS", "LAS"]);
/* 1. limpieza de ruido: cabeceras de página en mayúsculas y marcas de agua */
let T = [];
for (let i = 0; i < P.length; i++) {
  const [w, col, neg] = P[i];
  if (RUIDO.test(w)) continue;
  if (CAB.has(w) && w === w.toUpperCase() && w.length > 1 && neg) { /* cabecera "LA GESTIÓN DE LAS FRONTERAS DE LA UNIÓN EUROPEA" */ continue; }
  T.push({ w, c: col && col !== "k" && "vpoy".includes(col) ? col : null, n: !!neg });
}
/* 2. palabras partidas por guion de fin de línea */
const U = [];
for (let i = 0; i < T.length; i++) {
  const t = T[i], s = T[i + 1];
  if (s && /[a-záéíóúñ]-$/.test(t.w) && /^[a-záéíóúñ]/.test(s.w)) { U.push({ w: t.w.slice(0, -1) + s.w, c: t.c || s.c, n: t.n || s.n }); i++; } else U.push(t);
}
/* 3. párrafos: considerandos "(n)", artículos y apartados "n." */
const paras = []; let cur = null, sec = { titulo: "Considerandos (preámbulo)", ps: [] };
const secs = [sec];
const nuevoPar = (tag) => { cur = { tag, t: [] }; sec.ps.push(cur); };
nuevoPar("");
let enArt = false;
const MAY = w => /^[A-ZÁÉÍÓÚÑ0-9(),.:\/«»-]+$/.test(w) && /[A-ZÁÉÍÓÚÑ]{2,}/.test(w);
const CHICAS = new Set(["Y", "DE", "AL", "DEL", "LA", "LOS", "LAS", "EN", "EL", "A", "O", "(UE)"]);
for (let i = 0; i < U.length; i++) {
  const t = U[i], ant = U[i - 1];
  if (!enArt && /^ADOPTADO$/i.test(t.w) && U[i + 1] && /^EL$/i.test(U[i + 1].w)) { enArt = true; i += 3; continue; }
  /* en los artículos, los rótulos van en MAYÚSCULAS ("DEFINICIONES.", "PROCEDIMIENTO FRONTERIZO DE RETORNO") */
  if (enArt && MAY(t.w) && (t.w.length >= 4 || CHICAS.has(t.w)) && U[i + 1] && (MAY(U[i + 1].w) || CHICAS.has(U[i + 1].w)) && (!ant || /[.:;]$/.test(ant.w) || ant.w === ant.w.toUpperCase() || sec.ps.length === 1 && !cur.t.length)) {
    let j = i; const run = []; while (j < U.length && (MAY(U[j].w) || CHICAS.has(U[j].w))) { run.push(U[j].w); j++; }
    if (run.length >= 2) { const nom = run.join(" ").replace(/[.,:\s]+$/, "").toLowerCase().replace(/^./, c => c.toUpperCase()); sec = { titulo: nom, ps: [] }; secs.push(sec); nuevoPar(""); i = j - 1; continue; }
  }
  if (/^\(\d{1,3}\)$/.test(t.w) && (!ant || /[.:;]$/.test(ant.w) || !cur.t.length) && sec.titulo.startsWith("Considerandos")) { nuevoPar(t.w); continue; }
  if (/^\d{1,2}\.$/.test(t.w) && ant && /[.:;]$/.test(ant.w) && !sec.titulo.startsWith("Considerandos")) { nuevoPar(t.w); continue; }
  cur.t.push(t);
}
/* 4. frases (con color/negrita) de cada párrafo */
const esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const html = tokens => { let o = "", i = 0; while (i < tokens.length) { let j = i; while (j < tokens.length && tokens[j].c === tokens[i].c && tokens[j].n === tokens[i].n) j++; const x = esc(tokens.slice(i, j).map(t => t.w).join(" ")); o += (o ? " " : "") + (tokens[i].c ? '<b class="' + tokens[i].c + '">' + x + "</b>" : tokens[i].n ? "<b>" + x + "</b>" : x); i = j; } return o; };
const salida = [];
for (const s of secs) {
  const frases = [];
  for (const p of s.ps) {
    if (!p.t.length) continue;
    let ini = 0; const toks = p.t;
    const tramos = [];
    for (let i = 0; i < toks.length; i++) { const f = /[.;:]$/.test(toks[i].w) && toks[i + 1] && /^(?:[A-ZÁÉÍÓÚÑ«(]|[a-z]\)|[ivx]+\))/.test(toks[i + 1].w); if (f || i === toks.length - 1) { tramos.push(toks.slice(ini, i + 1)); ini = i + 1; } }
    tramos.forEach((tr, k) => {
      if (!tr.some(t => t.c || t.n)) return;   /* solo lo que lleva color o negrita en el temario */
      const pre = k === 0 && p.tag ? '<b class="num">' + p.tag + "</b> " : "";
      frases.push(pre + html(tr));
    });
  }
  if (frases.length) salida.push({ titulo: s.titulo, frases });
}
fs.writeFileSync("prompts/herramientas/clave-v5/t45-secciones.json", JSON.stringify(salida, null, 1));
console.log(salida.map(s => s.titulo + " (" + s.frases.length + ")").join(" | "));
