// Parche: quita 2-767 (norma no está en el temario) y pone el párrafo correcto en 2-766. Idempotente.
const fs = require('fs'); const F = 'test-oficial-conocimiento.html'; let s = fs.readFileSync(F, 'utf8');
const Q = '"';
const a = s.indexOf('{' + Q + 'id' + Q + ':' + Q + '2-767' + Q);
if (a > 0) { const b = s.indexOf('{' + Q + 'id' + Q + ':', a + 5); const nx = s.slice(b, b + 40); s = s.slice(0, a) + s.slice(b); console.log('quitada 2-767; sigue', nx); }
const k = s.indexOf('{' + Q + 'id' + Q + ':' + Q + '2-766' + Q); const e = s.indexOf('{' + Q + 'id' + Q + ':', k + 5);
let seg = s.slice(k, e);
if (seg.includes('MUY GRAVES 5 AÑOS')) { seg = seg.split('MUY GRAVES 5 AÑOS').join('1. Las infracciones muy graves prescribirán a los cinco años; las graves, a los tres años, y las leves, al año.'); s = s.slice(0, k) + seg + s.slice(e); console.log('parcheada 2-766'); }
fs.writeFileSync(F, s);
