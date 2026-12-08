module.exports = function alinear(arts, PAL, incl) {
  const nk = w => w.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const P = PAL.filter(x => nk(x[0]));
  const S = P.map(x => nk(x[0]));
  const idx = new Map();
  for (let i = 0; i + 1 < S.length; i++) { const k = S[i] + " " + S[i + 1]; if (!idx.has(k)) idx.set(k, []); idx.get(k).push(i); }
  const igual = (a, b) => { if (a === b) return true; if (a.length < 4 || Math.abs(a.length - b.length) > 2) return false; let n = 0; const L = Math.max(a.length, b.length); for (let i = 0, j = 0; i < a.length && j < b.length; i++, j++) { if (a[i] === b[j]) { n++; continue; } if (a[i + 1] === b[j]) { i++; n++; } else if (a[i] === b[j + 1]) { j++; n++; } } return n / L >= 0.7; };
  /* emparejado por subsecuencia común entre el párrafo y un trozo del escaneado */
  const lcs = (W, ini) => {
    const T = S.slice(ini, ini + Math.round(W.length * 2.2) + 40), n = W.length, m = T.length;
    const D = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = igual(W[i].k, T[j]) ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const par = new Array(n).fill(null);
    for (let i = 0, j = 0; i < n && j < m;) { if (igual(W[i].k, T[j]) && D[i][j] === D[i + 1][j + 1] + 1) { par[i] = ini + j; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
    return { n: D[0][0], par };
  };
  let tot = 0, ok = 0, ult = 0;
  for (const a of arts) for (const u of a.us) {
    if (!incl.has(u)) continue;
    const W = [...u.t.matchAll(/\S+/g)].map(m => ({ a: m.index, b: m.index + m[0].length, k: nk(m[0]) })).filter(w => w.k);
    const votos = new Map();
    for (let i = 0; i + 1 < W.length; i++) for (const p of (idx.get(W[i].k + " " + W[i + 1].k) || []).slice(0, 60)) { const z = Math.max(0, Math.round((p - i) / 6) * 6); votos.set(z, (votos.get(z) || 0) + 1); }
    const cand = [...votos].sort((x, y) => y[1] - x[1] || Math.abs(x[0] - ult) - Math.abs(y[0] - ult)).slice(0, 14);
    let mejor = null;
    for (const [z] of cand) { const r = lcs(W, Math.max(0, z - 6)); const marc = r.par.filter(q => q !== null && P[q][1]).length; r.v = r.n + 0.25 * marc; if (!mejor || r.v > mejor.v) mejor = r; }
    const par = mejor && mejor.n >= Math.min(3, W.length) ? mejor.par : new Array(W.length).fill(null);
    const at = par.map(q => q === null ? null : { c: P[q][1] || null, n: P[q][2], u: P[q][4] || 0 });
    /* palabra que el OCR no leyó: hereda de las dos de al lado si coinciden */
    for (let i = 1; i < at.length - 1; i++) if (!at[i]) { let j = i; while (j < at.length && !at[j]) j++; const x = at[i - 1], y = at[j]; if (x && y && j - i <= 3) for (let k = i; k < j; k++) at[k] = { c: x.c === y.c ? x.c : null, n: x.n && y.n ? 1 : 0, u: x.u && y.u ? x.u : 0 }; }
    /* negritas sueltas en palabras cortas = ruido */
    const neg = at.map((x, i) => x && x.n && (W[i].k.length > 3 || [at[i - 1], at[i + 1]].some((y, d) => y && y.n && W[i + (d ? 1 : -1)].k.length > 3)) ? 1 : 0);
    const col = new Array(u.t.length).fill(null), N = new Array(u.t.length).fill(0), U = new Array(u.t.length).fill(0);
    W.forEach((w, i) => { tot++; if (par[i] !== null) { ok++; ult = par[i]; } const x = at[i]; if (!x) return; const cuad = x.u === 3 || x.u === 2 && /^(no|sin|salvo|asi|como|siempre|solo|unicamente|excepto|inclui\w*|asimismo|y|o)$/.test(w.k); for (let c = w.a; c < w.b; c++) { col[c] = x.c; N[c] = neg[i]; U[c] = cuad ? 2 : x.u ? 1 : 0; } });
    for (let c = 1; c < u.t.length - 1; c++) if (u.t[c] === " ") { if (col[c - 1] === col[c + 1]) col[c] = col[c - 1]; N[c] = N[c - 1] && N[c + 1]; U[c] = U[c - 1] === 1 && U[c + 1] === 1 ? 1 : 0; }
    u.c = col; u.neg = N; u.und = U;
  }
  console.log("palabras emparejadas con el escaneado:", ok, "de", tot, Math.round(100 * ok / tot) + " %");
};
