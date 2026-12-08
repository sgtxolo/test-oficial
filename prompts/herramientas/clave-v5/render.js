/* Pinta un párrafo con el subrayado del escaneado, frase por frase en forma de esquema. Sin letra ni recuadros rojos. */
module.exports = function pintaEsq(u, esc) {
  const t = u.t, c = u.c, N = u.neg || [], U = u.und || [];
  const trozo = (a, b) => {
    let out = "";
    for (let i = a; i < b;) {
      let j = i; while (j < b && c[j] === c[i] && !N[j] === !N[i] && U[j] === U[i]) j++;
      let s = esc(t.slice(i, j));
      if (N[i]) s = "<strong>" + s + "</strong>";
      if (U[i]) s = '<span class="' + (U[i] === 2 ? "cua" : "ray") + '">' + s + "</span>";
      out += c[i] && c[i] !== "M" ? '<b class="' + c[i] + '">' + s + "</b>" : s; i = j;
    }
    return out;
  };
  /* cortes de frase: punto, punto y coma, dos puntos, y delante de cada letra o viñeta */
  const cortes = [0];
  for (const m of t.matchAll(/(?:(?<!\b(?:art|n|núm|arts|apdo|p))[.;:](?= (?:[A-ZÁÉÍÓÚÑ«¿]|[a-zñ]\) |[ivx]+\) |\d+\) |\(\d)))|(?: (?=(?:[a-zñ]\)|[ivx]{2,4}\)|•|O (?=los |las )) ))|(?:[,;] (?=(?:[a-zñ]|[ivx]{2,4})\) ))/g)) { const p = m.index + m[0].length; if (p - cortes[cortes.length - 1] > 12) cortes.push(p); }
  cortes.push(t.length);
  const fr = [];
  for (let i = 0; i < cortes.length - 1; i++) { let a = cortes[i], b = cortes[i + 1]; while (a < b && t[a] === " ") a++; while (b > a && t[b - 1] === " ") b--; if (b > a && !/^(…)[.;]?$/.test(t.slice(a, b))) fr.push([a, b]); }
  const marcada = ([a, b]) => { for (let i = a; i < b; i++) if ((c[i] && c[i] !== "M") || N[i] || U[i]) return true; return false; };
  const alguna = fr.some(marcada);
  const lineas = []; let hueco = false;
  fr.forEach((f, i) => { if (!alguna || i === 0 || marcada(f) || /:$/.test(t.slice(f[0], f[1]))) { lineas.push(trozo(f[0], f[1])); hueco = false; } else if (!hueco) { lineas.push('<span class="om">(…)</span>'); hueco = true; } });
  if (lineas.length < 2) return lineas.join("");
  return lineas[0] + '<ul class="fr">' + lineas.slice(1).map(l => "<li>" + l + "</li>").join("") + "</ul>";
};
/* quita los párrafos repetidos dentro de un artículo (el esquema trae a veces el artículo dos veces) */
module.exports.sinRepetidos = function (arts, incl) {
  const gr = s => { const w = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z0-9]+/g) || []; const g = []; for (let i = 0; i + 3 < w.length; i++) g.push(w.slice(i, i + 4).join(" ")); return g; };
  let fuera = 0;
  for (const a of arts) {
    const sel = a.us.filter(u => incl.has(u)).sort((x, y) => y.t.length - x.t.length), G = new Map(sel.map(u => [u, new Set(gr(u.t))]));
    for (let i = sel.length - 1; i > 0; i--) {
      const u = sel[i], g = gr(u.t); if (g.length < 3 || u.hijos.some(h => incl.has(h))) continue;
      const m = sel.slice(0, i).find(v => incl.has(v) && g.filter(x => G.get(v).has(x)).length / g.length >= 0.8);
      if (!m) continue;
      u.q.forEach(q => m.q.add(q)); m.marcas = m.marcas.concat(u.marcas); m.r = m.r.concat(u.r); incl.delete(u); fuera++;
    }
  }
  console.log("párrafos repetidos quitados", fuera);
};
