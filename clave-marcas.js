/* Marcas de estudio del ESQUEMA CLAVE (como «🖍 Marcas» de la app Esquemas): resaltar, subrayar, tachar, borrar, deshacer y borrar todo.
   Se carga desde clave-mejoras.js al terminar de montar la página. Se guardan en este navegador (localStorage «clave-marcas:tN»),
   ancladas por posición de texto (ignora botones, cajas de artículos, preguntas rápidas y audio, que son dinámicos). */
(function () {
  'use strict';
  var NT = (location.pathname.match(/repaso-t(\d+)-/) || [])[1]; if (!NT || window.__claveMarcas) return; window.__claveMarcas = 1;
  var KEY = 'clave-marcas:t' + NT, SK = '.cl-artbox,.cl-boxli,.cl-boxtr,.cl-noprint,.cq-bar,.cq-quiz,#aud,#btnQ,#rqbox,#cm-ui,#cm-pop,button,script,style,noscript,textarea,input,select';
  var COLS = [['#f4a261', 'Naranja · destacable'], ['#8fcf9d', 'Verde · autoridad'], ['#78bfe8', 'Azul · plazo / cifra'], ['#b99be8', 'Lila · acción'], ['#f3dc62', 'Amarillo · otro dato'], ['#e53935', 'Rojo (raya, cuadro, tachar)']];   // los mismos de Exprés subrayado
  var ORIG = 'b.o,b.v,b.n,b.p,b.y,li mark,td mark,.am', CLS_COL = { o: 0, v: 1, n: 2, p: 3, y: 4 };
  var TOOLS = [['hl', '🖍', 'Resaltar'], ['ul', 'U', 'Raya por debajo'], ['sq', '▭', 'Cuadrado'], ['st', 'S', 'Tachar'], ['er', '🧽', 'Borrar una marca (toca encima)']];
  var data = { n: 0, m: [] }, st = { on: false, tool: 'hl', color: COLS[4][0] }, ui, pop;
  try { var g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g && g.m) data = g; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  var rgba = function (h) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',.75)'; };

  var css = document.createElement('style'); css.id = 'cm-css';
  css.textContent = '#cm-fab{position:fixed;right:10px;top:10px;z-index:9000;padding:6px 10px;border:2px solid #2a9d6a;border-radius:20px;background:#fff;color:#14532d;font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.25)}' +
    '#cm-fab.on{background:#1c4d3c;color:#fff}' +
    '#cm-ui{position:fixed;right:10px;top:48px;z-index:9000;display:none;flex-wrap:wrap;gap:4px;max-width:260px;padding:6px;background:#fff;border:2px solid #2a9d6a;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.3);font:13px system-ui,sans-serif;color:#000}' +
    'body.cm-on #cm-ui{display:flex}' +
    '#cm-ui .cm-b{min-width:34px;height:34px;padding:0 6px;border:1px solid #888;border-radius:7px;background:#f4f4f4;color:#000;font-size:15px;cursor:pointer}' +
    '#cm-ui .cm-b.on{background:#14532d;color:#fff;border-color:#14532d}' +
    '#cm-ui .cm-c{width:28px;height:28px;border:2px solid #999;border-radius:50%;cursor:pointer;padding:0}' +
    '#cm-ui .cm-c.on{border:3px solid #000;box-shadow:0 0 0 2px #fff inset}' +
    '#cm-ui .cm-sep{flex-basis:100%;height:0}' +
    '.cm-m{border-radius:2px}.cm-hl{background:var(--cmc)!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.cm-ul{text-decoration:underline!important;text-decoration-color:var(--cmcs);text-decoration-thickness:3px;text-underline-offset:2px}' +
    '.cm-st{text-decoration:line-through!important;text-decoration-color:var(--cmcs);text-decoration-thickness:3px}' +
    '.cm-sq{box-shadow:0 0 0 2px var(--cmcs);-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
    '#cm-pop{position:fixed;z-index:9100;display:none;flex-wrap:wrap;gap:6px;width:236px;padding:8px;background:#fff;border:2px solid #17324d;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.35);font:700 13px system-ui,sans-serif;color:#000}' +
    '#cm-pop button{min-height:36px;min-width:36px;border:1.5px solid #888;border-radius:8px;background:#f4f4f4;color:#000;font:700 13px system-ui;cursor:pointer;padding:2px 8px}' +
    'body.cm-on b.o,body.cm-on b.v,body.cm-on b.n,body.cm-on b.p,body.cm-on b.y{cursor:pointer}' +
    'body.cm-er .cm-m{cursor:crosshair;outline:1px dashed rgba(0,0,0,.35)}' +
    '@media print{#cm-fab,#cm-ui,#cm-pop{display:none!important}.cm-hl{background:var(--cmc)!important}}';
  document.head.appendChild(css);

  /* ---------- texto: posiciones ---------- */
  function textNodes() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentElement; return (!p || p.closest(SK) || !n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), a = [], n;
    while ((n = w.nextNode())) a.push(n); return a;
  }
  function offsetOf(nodes, c, o) {
    var pr = document.createRange(); pr.setStart(c, o); pr.collapse(true); var acc = 0;
    for (var k = 0; k < nodes.length; k++) {
      var t = nodes[k], len = t.nodeValue.length;
      if (c === t) return acc + o;
      if (pr.comparePoint(t, len) < 0) acc += len; else return acc;
    }
    return acc;
  }
  function wrap(m, nodes) {
    nodes = nodes || textNodes(); var acc = 0, jobs = [];
    nodes.forEach(function (t) { var a = acc, b = acc + t.nodeValue.length; acc = b; var f = Math.max(m.s, a) - a, to = Math.min(m.e, b) - a; if (to > f && t.nodeValue.slice(f, to).trim() !== '') jobs.push([t, f, to]); });
    jobs.forEach(function (j) {
      var t = j[0], f = j[1], to = j[2], mid = t, rest = null, i0 = nodes.indexOf(t);
      if (f > 0) mid = t.splitText(f); if (to - f < mid.nodeValue.length) rest = mid.splitText(to - f);
      if (i0 >= 0) { var ins = []; if (mid !== t) ins.push(mid); if (rest) ins.push(rest); nodes.splice.apply(nodes, [i0 + 1, 0].concat(ins)); }   /* la lista de nodos sigue al día tras partir el texto */
      var s = document.createElement('span'); s.className = 'cm-m cm-' + m.k; s.setAttribute('data-cm', m.n);
      var sobreOrig = mid.parentNode.closest && mid.parentNode.closest(ORIG);   /* encima de un subrayado del temario el color va sólido para no mezclarse */
      s.style.setProperty('--cmc', sobreOrig ? m.c : rgba(m.c)); s.style.setProperty('--cmcs', m.c);
      mid.parentNode.replaceChild(s, mid); s.appendChild(mid);
    });
  }
  function unwrap(n) {
    Array.prototype.slice.call(document.querySelectorAll('.cm-m[data-cm="' + n + '"]')).forEach(function (s) { var p = s.parentNode; while (s.firstChild) p.insertBefore(s.firstChild, s); p.removeChild(s); p.normalize(); });
  }
  function aplicaTodas() { var nodes = textNodes(); data.m.forEach(function (m) { wrap(m, nodes); }); }
  function quitaTodas() {   /* quita todos los tramos marcados de una vez y junta el texto partido */
    var ps = [];
    Array.prototype.slice.call(document.querySelectorAll('.cm-m')).forEach(function (s) { var p = s.parentNode; if (!p) return; while (s.firstChild) p.insertBefore(s.firstChild, s); p.removeChild(s); if (ps.indexOf(p) < 0) ps.push(p); });
    ps.forEach(function (p) { p.normalize(); });
  }

  /* ---------- acciones ---------- */
  function marcaSeleccion() {
    var s = window.getSelection(); if (!st.on || st.tool === 'er' || !s || !s.rangeCount || s.isCollapsed) return;
    var r = s.getRangeAt(0); if (!document.body.contains(r.commonAncestorContainer)) return;
    var c = r.commonAncestorContainer; if (c.nodeType === 3) c = c.parentNode; if (c.closest && c.closest('#cm-ui,#cm-pop')) return;
    var nodes = textNodes(), a = offsetOf(nodes, r.startContainer, r.startOffset), b = offsetOf(nodes, r.endContainer, r.endOffset);
    if (a < 0 || b < 0 || b <= a) { s.removeAllRanges(); return; }
    var m = { n: ++data.n, k: st.tool, s: a, e: b, c: st.color };
    // un solo resaltado/subrayado/tachado del mismo tipo por tramo: lo que pise se quita (se conserva lo que quede fuera)
    data.m.slice().forEach(function (x) {
      if (x.k !== m.k || x.e <= a || x.s >= b) return;
      unwrap(x.n); data.m = data.m.filter(function (y) { return y !== x; });
      if (x.s < a) { var l = { n: ++data.n, k: x.k, s: x.s, e: a, c: x.c }; data.m.push(l); }
      if (x.e > b) { var rr = { n: ++data.n, k: x.k, s: b, e: x.e, c: x.c }; data.m.push(rr); }
    });
    s.removeAllRanges();
    data.m.push(m); save(); rehaz(); propaga(a, b, m.k, m.c);
  }
  /* un toque sobre una palabra sin marca: se marca esa palabra con la herramienta elegida */
  function marcaPalabra(e) {
    var n, o; if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(e.clientX, e.clientY); if (!r) return false; n = r.startContainer; o = r.startOffset; }
    else if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(e.clientX, e.clientY); if (!p) return false; n = p.offsetNode; o = p.offset; } else return false;
    if (n.nodeType !== 3 || !n.parentElement.closest('li,td,th') || n.parentElement.closest(SK)) return false;
    var t = n.nodeValue, a = o, b = o, L = /[0-9A-Za-zÀ-ÿ]/;
    while (a > 0 && L.test(t.charAt(a - 1))) a--; while (b < t.length && L.test(t.charAt(b))) b++;
    if (b <= a) return false;
    var rg = document.createRange(); rg.setStart(n, a); rg.setEnd(n, b); var caja = rg.getBoundingClientRect();
    if (e.clientX < caja.left - 3 || e.clientX > caja.right + 3 || e.clientY < caja.top - 3 || e.clientY > caja.bottom + 3) return false;
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(rg); marcaSeleccion(); return true;
  }
  function rehaz() { quitaTodas(); aplicaTodas(); }
  /* ---- mismo color para todas las coincidencias: una palabra o dos seguidas que se cambian de color se cambian en TODO el esquema ---- */
  var LET = /[0-9A-Za-zÀ-ÿ]/;
  function textoPlano() { return textNodes().map(function (t) { return t.nodeValue; }).join(''); }
  function propaga(a, b, k, c, tope) {
    if (k !== 'hl') return;
    var full = textoPlano(), txt = full.slice(a, b).replace(/\s+/g, ' ').trim(), pal = txt.split(' ');
    if (!txt || pal.length > 2 || txt.length < 2) return;
    var esc = txt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'), re = new RegExp('(?:^|[^0-9A-Za-zÀ-ÿ])(' + esc + ')(?![0-9A-Za-zÀ-ÿ])', 'gi'), hits = [], m;
    while ((m = re.exec(full))) { var s0 = m.index + m[0].length - m[1].length; hits.push([s0, s0 + m[1].length]); re.lastIndex = s0 + m[1].length; }
    /* sólo texto de líneas y cuadros (no títulos ni botones) */
    var nodes = textNodes(), pos = [], acc = 0; nodes.forEach(function (t) { pos.push([acc, acc + t.nodeValue.length, t]); acc += t.nodeValue.length; });
    var enLinea = function (p) { for (var i = 0; i < pos.length; i++) if (p >= pos[i][0] && p < pos[i][1]) return !!(pos[i][2].parentElement && pos[i][2].parentElement.closest('li,td,th')); return false; };
    hits = hits.filter(function (h) { return !(h[0] === a && h[1] === b) && enLinea(h[0]); });
    /* subrayados del temario con exactamente ese texto: se cambian ellos, no se les pone encima otra marca */
    var key = txt.toLowerCase(), igualesOrig = [];
    origs.forEach(function (o) { if (o.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === key) { igualesOrig.push(o); data.o[o.getAttribute('data-ok')] = { k: 'hl', c: c }; pintaOrig(o); } });
    var ok = [];
    hits.forEach(function (h) { var nd = null; for (var i = 0; i < pos.length; i++) if (h[0] >= pos[i][0] && h[0] < pos[i][1]) { nd = pos[i][2]; break; } var o = nd && nd.parentElement && nd.parentElement.closest(ORIG); if (o && igualesOrig.indexOf(o) >= 0) return; ok.push(h); });
    if (ok.length > (tope || 400) && !confirm('«' + txt + '» sale ' + ok.length + ' veces. ¿Cambiar el color en todas?')) return;
    var g = ++data.n;
    ok.forEach(function (h) {
      data.m.slice().forEach(function (x) {
        if (x.k !== 'hl' || x.e <= h[0] || x.s >= h[1]) return; data.m = data.m.filter(function (y) { return y !== x; });
        if (x.s < h[0]) data.m.push({ n: ++data.n, k: x.k, s: x.s, e: h[0], c: x.c }); if (x.e > h[1]) data.m.push({ n: ++data.n, k: x.k, s: h[1], e: x.e, c: x.c });
      });
      data.m.push({ n: ++data.n, k: 'hl', s: h[0], e: h[1], c: c, g: g });
    });
    save(); rehaz();
  }
  function borra(n) { data.m = data.m.filter(function (x) { return String(x.n) !== String(n); }); unwrap(n); save(); }
  function undo() { var u = data.m.pop(); if (!u) return; unwrap(u.n); if (u.g) { data.m = data.m.filter(function (x) { if (x.g === u.g) { unwrap(x.n); return false; } return true; }); } save(); }
  function clearAll() { if ((!data.m.length && !Object.keys(data.o).length) || !confirm('¿Borrar TODAS tus marcas y cambios de color de este esquema clave?')) return; data.m.forEach(function (m) { unwrap(m.n); }); data.m = []; data.o = {}; origs.forEach(pintaOrig); save(); }

  /* ---------- tocar un subrayado (del temario o tuyo) para cambiarlo ---------- */
  data.o = data.o || {};
  var origs = Array.prototype.slice.call(document.querySelectorAll(ORIG)), cuenta = {};
  origs.forEach(function (b) { var t = b.textContent.slice(0, 40); cuenta[t] = (cuenta[t] || 0) + 1; b.setAttribute('data-ok', t + '#' + cuenta[t]); });
  function pintaOrig(b) {
    var x = data.o[b.getAttribute('data-ok')]; b.style.cssText = ''; if (!x) return;
    var imp = function (p, v) { b.style.setProperty(p, v, 'important'); };
    if (x.k === 'hl') imp('background', rgba(x.c));
    else { imp('background', 'transparent'); if (x.k === 'ul') { imp('text-decoration', 'underline'); imp('text-decoration-color', x.c); imp('text-decoration-thickness', '3px'); } if (x.k === 'sq') imp('box-shadow', '0 0 0 2px ' + x.c); }
  }
  origs.forEach(pintaOrig);
  pop = document.createElement('div'); pop.id = 'cm-pop'; document.body.appendChild(pop);
  function cierra() { pop.style.display = 'none'; }
  function abre(ev, fn, quitar) {
    pop.innerHTML = '';
    var mk = function (html, title, f, fondo) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.title = title; if (fondo) b.style.background = fondo; b.onclick = function () { f(); cierra(); }; pop.appendChild(b); };
    COLS.slice(0, 5).forEach(function (c) { mk('', c[1], function () { fn('hl', c[0]); }, c[0]); });
    mk('<u>Raya</u>', 'Raya por debajo', function () { fn('ul', '#e53935'); }); mk('▭ Cuadrado', 'Cuadrado', function () { fn('sq', '#e53935'); });
    mk('✕ Quitar', 'Quitar el subrayado', quitar); mk('Cerrar', 'Cerrar', function () {});
    pop.style.display = 'flex'; var w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(6, Math.min(ev.clientX - w / 2, document.documentElement.clientWidth - w - 6)) + 'px';
    pop.style.top = Math.max(6, Math.min(ev.clientY + 14, innerHeight - h - 6)) + 'px';
  }
  document.addEventListener('click', function (e) {
    if (!st.on || st.tool === 'er' || !e.target.closest || e.target.closest('#cm-ui,#cm-fab,#cm-pop,button,a')) return;
    var s = window.getSelection(); if (s && !s.isCollapsed) return;
    var m = e.target.closest('.cm-m'), b = e.target.closest('[data-ok]'); if (!m && !b) { if (pop.style.display === 'flex') return cierra(); if (marcaPalabra(e)) { e.preventDefault(); e.stopPropagation(); } return; }
    e.preventDefault(); e.stopPropagation();
    if (m) { var n = m.getAttribute('data-cm'); abre(e, function (k, c) { data.m.forEach(function (x) { if (String(x.n) === n) { x.k = k; x.c = c; } }); save(); rehaz(); data.m.forEach(function (x) { if (String(x.n) === n) propaga(x.s, x.e, k, c); }); }, function () { borra(n); }); }
    else { var key = b.getAttribute('data-ok'); abre(e, function (k, c) { data.o[key] = { k: k, c: c }; save(); pintaOrig(b); var nd = textNodes(), rg = document.createRange(); rg.selectNodeContents(b); propaga(offsetOf(nd, rg.startContainer, rg.startOffset), offsetOf(nd, rg.endContainer, rg.endOffset), k, c); }, function () { data.o[key] = { k: 'no' }; save(); pintaOrig(b); }); }
  }, true);

  /* la barra sigue a la pantalla: dentro de la app el esquema va en un marco sin desplazamiento propio, y con zoom «fixed» se pierde */
  function sigue() {
    var y = 0;
    try { if (window.parent !== window && window.frameElement) y = Math.max(0, -window.frameElement.getBoundingClientRect().top + 50); else if (window.visualViewport) y = window.visualViewport.offsetTop; } catch (err) {}
    if (fab) { fab.style.top = (y + 10) + 'px'; ui.style.top = (y + 48) + 'px'; }
  }
  addEventListener('scroll', sigue, { passive: true });
  try { if (window.parent !== window) parent.addEventListener('scroll', sigue, { passive: true }); } catch (err) {}
  if (window.visualViewport) { visualViewport.addEventListener('scroll', sigue); visualViewport.addEventListener('resize', sigue); }
  setTimeout(sigue, 300);

  /* ---------- barra ---------- */
  var fab = document.createElement('button'); fab.id = 'cm-fab'; fab.type = 'button'; fab.textContent = '🖍 Marcas'; fab.title = 'Activar o quitar las herramientas de marcas (subrayar el esquema clave)';
  ui = document.createElement('div'); ui.id = 'cm-ui';
  document.body.appendChild(fab); document.body.appendChild(ui);
  function build() {
    ui.innerHTML = '';
    var mk = function (html, title, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; b.title = title; b.onclick = fn; ui.appendChild(b); return b; };
    TOOLS.forEach(function (t) { var b = mk(t[1], t[2], function () { st.tool = t[0]; document.body.classList.toggle('cm-er', t[0] === 'er'); build(); }, 'cm-b' + (st.tool === t[0] ? ' on' : '')); if (t[0] === 'ul') b.style.textDecoration = 'underline'; if (t[0] === 'st') b.style.textDecoration = 'line-through'; });
    mk('↶', 'Deshacer la última marca', undo, 'cm-b'); mk('🗑', 'Borrar todas las marcas', clearAll, 'cm-b');
    var sep = document.createElement('div'); sep.className = 'cm-sep'; ui.appendChild(sep);
    COLS.forEach(function (c) { var b = mk('', c[1], function () { st.color = c[0]; if (st.tool === 'er') { st.tool = 'hl'; document.body.classList.remove('cm-er'); } build(); }, 'cm-c' + (st.color === c[0] ? ' on' : '')); b.style.background = c[0]; });
  }
  fab.onclick = function () { st.on = !st.on; document.body.classList.toggle('cm-on', st.on); if (!st.on) document.body.classList.remove('cm-er'); else if (st.tool === 'er') document.body.classList.add('cm-er'); fab.classList.toggle('on', st.on); };
  build();
  /* la barra de «Marcas» de Exprés subrayado manda aquí cuando el esquema va dentro de la app */
  window.claveMarcas = function (on, tool, color) {
    st.on = !!on; if (tool) st.tool = tool; if (color) st.color = color; cierra();
    document.body.classList.toggle('cm-on', st.on); document.body.classList.toggle('cm-er', st.on && st.tool === 'er'); fab.classList.toggle('on', st.on); build();
  };
  window.claveMarcas.deshacer = undo;
  /* por mensajes: funciona también abriendo la app como archivo (file://) */
  addEventListener('message', function (ev) { var d = ev.data && ev.data.marcasBarra; if (!d || ev.source !== window.parent || window.parent === window) return; fab.style.display = 'none'; ui.style.display = 'none'; window.claveMarcas(d[0], d[1], d[2]); });
  if (window.parent !== window) parent.postMessage({ marcasListo: 1 }, '*');

  /* ---------- eventos ---------- */
  var tactil = false, tm;
  document.addEventListener('touchstart', function () { tactil = true; }, { passive: true });
  document.addEventListener('mousedown', function () { tactil = false; }, true);
  document.addEventListener('mouseup', function (e) { if (!st.on || tactil || e.target.closest('#cm-ui,#cm-fab')) return; setTimeout(marcaSeleccion, 10); });
  document.addEventListener('selectionchange', function () { if (!st.on || !tactil) return; clearTimeout(tm); tm = setTimeout(marcaSeleccion, 900); });   // en el móvil: al soltar la selección
  document.addEventListener('click', function (e) {
    if (!st.on || st.tool !== 'er') return; var m = e.target.closest && e.target.closest('.cm-m'); if (!m) return;
    e.preventDefault(); e.stopPropagation(); borra(m.getAttribute('data-cm'));
  }, true);

  /* «🖍 Art. N»: dentro de la app el enlace solo cambiaba la dirección de la misma página y no pasaba nada */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="expres-subrayado.html#"]'); if (!a || window.parent === window) return;
    e.preventDefault(); e.stopPropagation(); parent.postMessage({ irSubrayado: a.getAttribute('href').split('#')[1] }, '*');
  }, true);

  /* vuelta desde el subrayado: la app pide ir a ese artículo; se repite mientras cargan las capturas */
  addEventListener('message', function (ev) {
    var id = ev.data && ev.data.irArt; if (!id || ev.source !== window.parent || window.parent === window) return;
    var s = document.getElementById(id), el = s && (s.closest('h3') || s); if (!el) return;
    [200, 1200, 2500, 4000].forEach(function (t) { setTimeout(function () { parent.postMessage({ claveScroll: el.getBoundingClientRect().top + window.pageYOffset }, '*'); }, t); });
  });

  aplicaTodas();
})();


/* ===== FALLOS POR APARTADO (12/12/2026) =====
   Junto al botón «🎯 N» de cada apartado muestra cuánto fallas en las preguntas del banco enlazadas a él: % de respuestas falladas
   (suma de «falladas» / suma de «vistas» de localStorage «oficialAppState_v1» → qStats, lo mismo que cuenta el test de conocimientos).
   🔴 fallas mucho (≥35 %) · 🟠 fallas algo (15-35 %) · 🟢 fallas poco (<15 %) · ○ sin datos (menos de 3 respuestas). Se actualiza al volver a esta pestaña. */
(function () {
  'use strict';
  var KEY = 'oficialAppState_v1';
  var st = document.createElement('style');
  st.textContent = '.fl-bd{display:inline-block;margin-left:6px;padding:0 7px;border-radius:10px;font:600 11px/18px system-ui,sans-serif;vertical-align:middle;border:1px solid;white-space:nowrap}' +
    '.fl-bd.m{background:#fde8ea;color:#b00020;border-color:#e8a0a8}.fl-bd.a{background:#fff1df;color:#b45309;border-color:#f0c28a}.fl-bd.p{background:#e6f5ea;color:#1a7f37;border-color:#a8d8b4}.fl-bd.n{background:#f0f0f0;color:#777;border-color:#ccc;font-weight:500}';
  document.head.appendChild(st);
  function stats() { try { return (JSON.parse(localStorage.getItem(KEY) || '{}').qStats) || {}; } catch (e) { return {}; } }
  function pinta() {
    var S = stats();
    document.querySelectorAll('h2,h3').forEach(function (h) {
      var a = h.querySelector('a.bt[href*="#repasar="]'); if (!a) return;
      var l = decodeURIComponent(a.getAttribute('href').split('#repasar=')[1] || '').split(',').filter(Boolean); if (!l.length) return;
      var v = 0, f = 0, vis = 0, mal = 0;
      l.forEach(function (id) { var q = S[id]; if (q && q.vistas) { vis++; v += q.vistas; f += q.falladas || 0; if (q.ultimaCorrecta === false) mal++; } });
      var b = h.querySelector('.fl-bd');
      if (!b) { b = document.createElement('span'); b.className = 'fl-bd cl-noprint'; a.insertAdjacentElement('afterend', b); }
      var pc = v ? Math.round(100 * f / v) : 0, c, t;
      if (v < 3) { c = 'n'; t = '○ sin datos'; }
      else if (pc >= 35) { c = 'm'; t = '🔴 fallas mucho · ' + pc + ' %'; }
      else if (pc >= 15) { c = 'a'; t = '🟠 fallas algo · ' + pc + ' %'; }
      else { c = 'p'; t = '🟢 fallas poco · ' + pc + ' %'; }
      b.className = 'fl-bd cl-noprint ' + c; b.textContent = t;
      b.title = v ? ('Has respondido ' + v + ' veces a ' + vis + ' de las ' + l.length + ' preguntas de este apartado y has fallado ' + f + ' (' + pc + ' %). Falladas la última vez: ' + mal + '.') : ('Aún no has respondido ninguna de las ' + l.length + ' preguntas de este apartado.');
    });
  }
  [500, 2000, 5000].forEach(function (t) { setTimeout(pinta, t); });
  window.addEventListener('focus', pinta); window.addEventListener('storage', pinta);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pinta(); });
})();
