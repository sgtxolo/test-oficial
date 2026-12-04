const fs=require('fs');let s=fs.readFileSync('bl.js','utf8');
const a="const bs = refs.split('+').map(r => { if (r.startsWith('C:'))";
if(!s.includes(a)) throw new Error('no');
s=s.replace(a,"const bs = refs.split('+').map(r => { if (r.startsWith('L:')) { const [tx, ar] = r.slice(2).split('|'); return { t: 26, txt: tx.trim(), art: ar || '', f: 'mio' }; } if (r.startsWith('C:'))");
fs.writeFileSync('bl.js',s);console.log('ok');
