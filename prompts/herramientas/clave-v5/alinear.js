module.exports = function alinear(arts, PAL, incl) {
  const nk = w => w.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const S = PAL.map(x => nk(x[0])); const idx = new Map();
  for (let i = 0; i + 2 < S.length; i++) { const k = S[i] + " " + S[i + 1] + " " + S[i + 2]; if (!idx.has(k)) idx.set(k, []); idx.get(k).push(i); }
  const en = p => p < 0 ? 0 : p; let ult = 0, tot = 0, ok = 0;
  for (const a of arts) for (const u of a.us) {
    if (!incl.has(u)) continue;
    const W = [...u.t.matchAll(/\S+/g)].map(m => ({ a: m.index, b: m.index + m[0].length, k: nk(m[0]) })).filter(w => w.k);
    const col = new Array(u.t.length).fill(null), neg = new Array(u.t.length).fill(0), hecho = new Array(W.length).fill(null);
    for (let i = 0; i < W.length; i++) {
      if (hecho[i] !== null || i + 2 >= W.length) continue;
      const c = idx.get(W[i].k + " " + W[i + 1].k + " " + W[i + 2].k); if (!c) continue;
      let p = c.reduce((m, x) => Math.abs(x - ult) < Math.abs(m - ult) ? x : m, c[0]);
      let j = i, q = p;
      while (j < W.length && q < S.length) {
        if (S[q] === W[j].k) { hecho[j] = q; j++; q++; }
        else if (S[q + 1] === W[j].k) q++; else if (S[q + 2] === W[j].k) q += 2;
        else if (j + 1 < W.length && S[q + 1] === W[j + 1].k) { j++; q++; }
        else if (j + 1 < W.length && S[q] === W[j + 1].k) j++;
        else if (S[q] && W[j].k.startsWith(S[q])) q++;
        else break;
      }
      ult = en(q);
    }
    W.forEach((w, i) => { tot++; const q = hecho[i]; if (q === null) return; ok++; for (let x = w.a; x < w.b; x++) { col[x] = PAL[q][1] || null; neg[x] = PAL[q][2]; } });
    for (let x = 1; x < u.t.length - 1; x++) if (u.t[x] === " ") { if (col[x - 1] && col[x - 1] === col[x + 1]) col[x] = col[x - 1]; if (neg[x - 1] && neg[x + 1]) neg[x] = 1; }
    /* si el escaneado no se ha podido emparejar, se queda el color que ya tenía el esquema */
    W.forEach((w, i) => { if (hecho[i] === null) for (let x = w.a; x < w.b; x++) col[x] = u.c[x]; });
    u.c = col; u.neg = neg;
  }
  console.log("palabras emparejadas con el escaneado:", ok, "de", tot, Math.round(100 * ok / tot) + " %");
};
