// Pone en cada pregunta del lote la cabecera de su ficha del esquema (la usa oficiales-seras-29-11-pieza-pdf.py). cwd = proyecto.
const fs = require('fs'); const E = require('./enlaces-t13-t16-lib.js');
const FL = process.argv[2]; const L = JSON.parse(fs.readFileSync(FL, 'utf8'));
for (const q of L) { if (!q.par) continue; const u = E.unidades(q.t).find(u => +u.pid.split('-')[1] === parseInt(q.par, 10)); if (u) q.head = u.cab; }
fs.writeFileSync(FL, JSON.stringify(L, null, 1));
