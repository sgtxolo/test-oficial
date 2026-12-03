// Primera pasada: tema de cada pregunta (por el banco) y cobertura de cada opción en el temario de ese tema.
// Uso: node ans.js rall.json [desde] [hasta]   -> imprime una ficha corta por pregunta
const fs = require('fs'), path = require('path');
const banco = require('./banco.js')();
const R = 'C:/Users/ruben/Desktop/HTML OFICIAL/prompts/temario-limpio/';
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
// prefijo -> tema (por mayoría en el banco)
const pref = q => norm(q.split(/[.:?]/)[0]).slice(0, 45);
const mapa = {};
for (const [t, a] of Object.entries(banco)) for (const q of a) { const p = pref(q.pregunta); if (p.length < 12) continue; (mapa[p] = mapa[p] || {})[t] = (mapa[p][t] || 0) + 1; }
function temaDe(en) { const p = pref(en); const m = mapa[p]; if (!m) { const k = Object.keys(mapa).find(x => x.slice(0, 30) === p.slice(0, 30)); if (!k) return null; return Object.entries(mapa[k]).sort((a, b) => b[1] - a[1])[0][0]; } return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; }
const corp = {};
const NUEVA = /^(\s{2,}\S|(Art[ií]culo|Art\.|T[ÍI]TULO|CAP[ÍI]TULO|SECCI[ÓO]N|DISPOSICI|=====)|\d{1,3}\.\s|\d{1,3}\.\d|[a-zñ]\)\s|[ivx]+\)\s|[-•·]\s)/;
function parrafos(txt) {
  const out = []; let cur = '';
  const L = txt.split(String.fromCharCode(10)).map(x => x.replace(String.fromCharCode(13), "").replace(/[\x00-\x08\x0b-\x1f\x7f]/g, "").replace(/^\s*R\d{1,2}\s+/, "").replace(/\b000\d{3}\b ?/g, ""));
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; if (!l.trim()) { if (cur) { out.push(cur); cur = ''; } continue; }
    const t = l.trim();
    const fin = /[.:;?»)]$/.test(cur.trim());
    if (cur && (NUEVA.test(l) || (fin && /^[A-ZÁÉÍÓÚ¿¡"«]/.test(t) && cur.length > 0 && !/^\s*[a-z]/.test(t) && NUEVA.test(l)))) { out.push(cur); cur = ''; }
    if (/-$/.test(cur) && /^[a-záéíóúñ]/.test(t)) cur = cur.slice(0, -1) + t; else cur += (cur ? ' ' : '') + t;
  }
  if (cur) out.push(cur);
  const m = []; for (const x of out) { const pr = m[m.length - 1]; if (pr && (/-$/.test(pr) && /^[a-záéíóúñ]/.test(x) || (!/[.:;?»)\]]$/.test(pr) && /^[a-záéíóúñ]/.test(x) && !/^[a-zñ]\)/.test(x)))) m[m.length - 1] = /-$/.test(pr) ? pr.slice(0, -1) + x : pr + ' ' + x; else m.push(x); }
  return m;
}
function corpus(t) {
  if (corp[t]) return corp[t];
  const d = R + 'tema' + t + '/'; const lines = [];
  for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) {
    if (!/\.txt$/.test(f) || /^(mio|ocr-)/.test(f)) continue;
    for (const p of parrafos(fs.readFileSync(d + f, 'utf8'))) if (p.length > 3) lines.push({ f, l: p, n: norm(p) });
  }
  { const vis = new Set(); for (let k = lines.length - 1; k >= 0; k--) {} const out = []; for (const x of lines) { if (x.n.length > 40 && vis.has(x.n)) continue; vis.add(x.n); out.push(x); } lines.length = 0; out.forEach(x => lines.push(x)); }
  const set = new Set(); const big = lines.map(x => x.n).join(' ').split(' ');
  for (let i = 0; i + 3 <= big.length; i++) set.add(big.slice(i, i + 3).join(' '));
  return corp[t] = { lines, set };
}
function cov(t, txt) { const C = corpus(t); const w = norm(txt).split(' '); if (w.length < 3) return 1; let h = 0, n = 0; for (let i = 0; i + 3 <= w.length; i++) { n++; if (C.set.has(w.slice(i, i + 3).join(' '))) h++; } return n ? h / n : 1; }
function mejorLinea(t, txt) { const C = corpus(t); const w = new Set(norm(txt).split(' ').filter(x => x.length > 3)); let b = null, bs = 0; for (const x of C.lines) { const ws = x.n.split(' '); let s = 0; for (const y of ws) if (w.has(y)) s++; const sc = s / Math.sqrt(ws.length + 1); if (sc > bs) { bs = sc; b = x; } } return b; }
module.exports = { temaDe, cov, mejorLinea, corpus, norm };
if (require.main === module) {
  const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const a = +process.argv[3] || 0, b = +process.argv[4] || 1e9;
  J.nuevas.forEach((q, i) => {
    if (i < a || i >= b) return;
    const t = temaDe(q.en); const inc = /incorrecta|\bNO\b|no es|falsa/i.test(q.en);
    if (!t) { console.log(`#${i} T? ${q.en.slice(0, 80)}`); return; }
    const c = q.op.map(o => cov(t, o));
    console.log(`#${i} T${t} ${inc ? 'INC' : 'COR'} ${c.map(x => x.toFixed(2)).join(' ')} | ${q.en.slice(0, 100)}`);
  });
}
