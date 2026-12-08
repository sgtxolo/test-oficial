/* Resumen en esquema, cuadros del temario y botón al subrayado (se inyecta en clave-v4 desde hacer.js) */
module.exports = function PREPARA(fs, esc, N) {
  const R = {}; let a = null;
  for (const l of fs.readFileSync("prompts/herramientas/clave-v5/resumen-t4.txt", "utf8").split(/\r?\n/)) {
    let m;
    if ((m = l.match(/^@(\d+)/))) R[a = m[1]] = [];
    else if (!l.trim() || a === null) continue;
    else if (l.startsWith("## ")) R[a].push({ t: "h", x: l.slice(3) });
    else if (l.startsWith("= ")) R[a].push({ t: "=", x: l.slice(2).split("|") });
    else if ((m = l.match(/^([\d,]+)([|>#]) (.*)$/))) R[a].push({ t: m[2], p: m[1].split(","), x: m[3] });
    else throw new Error("línea mal: " + l);
  }
  const w = {}; new Function("window", fs.readFileSync("expres-subrayado/cuadros-t4.js", "utf8"))(w);
  new Function("window", fs.readFileSync("expres-subrayado/datos-t4.js", "utf8"))(w);
  const C = w.EXSUB_C[4], D = w.EXSUB[4];
  const tok = t => [...t.matchAll(/[A-Za-zÀ-ÿ0-9]+/g)].map(m => ({ i: m.index, f: m.index + m[0].length, w: m[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") }));
  /* color y negrita de cada palabra del resumen = los de la misma frase en los párrafos de origen */
  const pintaR = (x, us) => {
    const src = us.map(u => ({ u, k: tok(u.t) })), k = tok(x), col = [], neg = [];
    for (let i = 0; i < k.length;) {
      let best = 0, bs = null, bj = 0;
      for (const s of src) for (let j = 0; j < s.k.length; j++) { let n = 0; while (i + n < k.length && j + n < s.k.length && k[i + n].w === s.k[j + n].w) n++; if (n > best) { best = n; bs = s; bj = j; } }
      if (!best || (best === 1 && k[i].w.length < 4 && !/^\d+$/.test(k[i].w))) { i++; continue; }
      for (let n = 0; n < best; n++) {
        const o = bs.k[bj + n], d = k[i + n], seg = n < best - 1 ? bs.k[bj + n + 1].i : o.f, dseg = n < best - 1 ? k[i + n + 1].i : d.f;
        for (let c = d.i; c < dseg; c++) { const oc = Math.min(seg - 1, o.i + c - d.i); col[c] = bs.u.c[oc]; neg[c] = (bs.u.neg || [])[oc]; }
      }
      i += best;
    }
    let out = "";
    for (let i = 0; i < x.length;) { let j = i; while (j < x.length && col[j] === col[i] && !neg[j] === !neg[i]) j++; let s = esc(x.slice(i, j)); if (neg[i]) s = "<strong>" + s + "</strong>"; out += col[i] && col[i] !== "M" ? '<b class="' + col[i] + '">' + s + "</b>" : s; i = j; }
    return out;
  };
  const piezas = (a, ids, norma) => {
    const letra = { CFS: "a", GEFC: "b", PRUM: "c", DEC: "d" }[norma] || ids.map(i => (D.preg[i] || "").split("-")[0]).filter(Boolean)[0];
    const res = [], hay = p => D.piezas.some(z => z.id === p);
    const cab = a.cab.split("—")[0];
    if (/^Anexo/.test(cab)) { const r = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 }[(cab.match(/Anexo ([IVX]+)/) || [])[1]]; if (hay(letra + "-anexo" + r)) res.push(letra + "-anexo" + r); }
    else for (const m of cab.matchAll(/\d+/g)) if (hay(letra + "-" + m[0])) res.push(letra + "-" + m[0]);
    if (!res.length) { const v = {}; ids.forEach(i => { const p = D.preg[i]; if (p && p.startsWith(letra + "-")) v[p] = (v[p] || 0) + 1; }); const b = Object.keys(v).sort((x, y) => v[y] - v[x])[0]; if (b) res.push(b); }
    return [...new Set(res)];
  };
  const usados = new Set();
  const boton = (a, ids, norma) => { const ps = piezas(a, ids, norma); a.piezas = ps; return ' <span class="idas" id="a' + a.k + '">' + ps.map(p => '<a class="bt" target="_top" href="expres-subrayado.html#t=4&p=' + p + "&vc=a" + a.k + '">🖍 Art. ' + p.slice(2).replace("anexo", "anexo ") + "</a>").join(" ") + "</span>"; };
  const cuadros = a => (a.piezas || []).filter(p => C[p] && !usados.has(p)).map(p => { usados.add(p); return C[p].map(c => c.h.replace(/class="m-(autoridad|plazo|accion|destacable|personalizado)"/g, (_, c) => 'class="mc ' + ({ autoridad: "v", plazo: "n", accion: "p", destacable: "o", personalizado: "y" })[c] + '"')).join(""); }).join("\n");
  const resumen = (a, sel, insig, marca) => {
    const L = R[a.k]; if (!L) return null;
    const por = j => a.us.find(u => u.pid.endsWith("-" + a.k + "-" + j));
    const puestos = new Set(L.flatMap(l => (l.p || []).map(por))), resto = sel.filter(u => !puestos.has(u));
    const ult = L.filter(l => l.p).pop();
    const linea = (l, x) => { const us = l.p.map(por).filter(Boolean); if (l === ult && x === l.final) us.push(...resto); return us; };
    let h = "", ul = 0, tabla = false;
    const cierra = () => { while (ul) { h += "</ul>\n"; ul--; } if (tabla) { h += "</table>\n"; tabla = false; } };
    for (const l of L) {
      if (l.t === "h") { cierra(); h += "<h4>" + esc(l.x) + "</h4>\n"; continue; }
      if (l.t === "=") { cierra(); h += '<table class="esq"><tr>' + l.x.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr>\n"; tabla = l.x.length; continue; }
      const us = l.p.map(por).filter(Boolean), todos = l === ult ? us.concat(resto) : us, ins = marca(todos);
      if (l.t === "#") { const cs = l.x.split("|"); h += "<tr>" + cs.map((c, i) => "<td>" + (i ? "" : "<em>") + pintaR(c, us) + (i ? "" : "</em>") + (i === cs.length - 1 ? ins : "") + "</td>").join("") + "</tr>\n"; continue; }
      if (tabla) cierra();
      const nivel = l.t === ">" ? 2 : 1;
      while (ul < nivel) { h += "<ul>\n"; ul++; } while (ul > nivel) { h += "</ul>\n"; ul--; }
      h += "<li>" + pintaR(l.x, us) + ins + "</li>\n";
    }
    cierra(); return h;
  };
  return { resumen, boton, cuadros };
};
